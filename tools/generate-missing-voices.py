#!/usr/bin/env python3
"""Generate the missing speech clips listed in tools/kokoro-missing-voices.json (extracted from
docs/KOKORO-VOICE-AUDIT.md) with local Kokoro-82M TTS -> public/audio/voices/<file>.m4a.

Usage:
  python tools/generate-missing-voices.py                 # all 1655, skip existing
  python tools/generate-missing-voices.py --sections A    # only A.1-A.6 (runtime-required)
  python tools/generate-missing-voices.py --workers 4 --force --limit 10
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import voice_cast  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIST_JSON = os.path.join(ROOT, 'tools', 'kokoro-missing-voices.json')
OUT_DIR = os.path.join(ROOT, 'public', 'audio', 'voices')
KDIR = os.path.join(ROOT, 'tools', 'kokoro')

_spec = importlib.util.spec_from_file_location('gen_all_voices', os.path.join(ROOT, 'tools', 'generate-all-voices.py'))
_ga = importlib.util.module_from_spec(_spec)
sys.modules['gen_all_voices'] = _ga
_spec.loader.exec_module(_ga)
KOKORO_CAST = _ga.KOKORO_CAST
BOSS_FX = _ga.BOSS_FX
CAST = voice_cast.load() if os.path.exists(voice_cast.CAST_JSON) else {}

_KOK = None


def _kok():
    global _KOK
    if _KOK is None:
        import onnxruntime as rt
        from kokoro_onnx import Kokoro
        th = int(os.environ.get('KOKORO_THREADS', '3'))
        so = rt.SessionOptions()
        so.intra_op_num_threads = th
        so.inter_op_num_threads = 1
        sess = rt.InferenceSession(os.path.join(KDIR, 'kokoro-v1.0.onnx'), sess_options=so, providers=['CPUExecutionProvider'])
        _KOK = Kokoro.from_session(sess, os.path.join(KDIR, 'voices-v1.0.bin'))
    return _KOK


def _shift_fx(shift: int) -> str:
    if not shift:
        return ''
    r = 2 ** (shift / 12)
    return f'asetrate=24000*{r:.4f},aresample=24000,atempo={1 / r:.4f}'


def resolve_voice(row: dict) -> tuple[str, float, str]:
    """Pick (voice, speed, fx). Prefer the existing cast tables when they agree with the audit row."""
    audio = _kok()
    voice, speed = row['voice'], float(row['speed'])
    entry = CAST.get(voice_cast.canon(row['speaker']))
    if entry and entry['voice'] == voice and abs(entry['speed'] - speed) < 1e-9:
        fx = voice_cast.fx_for(entry)
    elif row.get('profile') in KOKORO_CAST:
        kv, ks, kfx = KOKORO_CAST[row['profile']]
        if kv == voice and abs(ks - speed) < 1e-9:
            fx = kfx
        else:
            fx = ''
    else:
        fx = ''
    if not fx and row.get('shift'):
        fx = _shift_fx(row['shift'])
    if row.get('bossFx') and 'aecho' not in fx:
        fx = ','.join(p for p in (fx, BOSS_FX) if p)
    if voice not in audio.get_voices():
        raise ValueError(f'voice not in voices-v1.0.bin: {voice}')
    return voice, speed, fx


def split_text(text: str, max_len: int = 280) -> list[str]:
    text = re.sub(r'\s+', ' ', text).strip()
    if len(text) <= max_len:
        return [text] if text else []
    parts = re.split(r'(?<=[.!?;:])\s+', text)
    chunks, cur = [], ''
    for p in parts:
        if cur and len(cur) + 1 + len(p) > max_len:
            chunks.append(cur)
            cur = p
        else:
            cur = f'{cur} {p}'.strip()
    if cur:
        chunks.append(cur)
    out = []
    for c in chunks:
        if len(c) <= max_len * 1.5:
            out.append(c)
        else:
            words, w = [], ''
            for word in c.split():
                if w and len(w) + 1 + len(word) > max_len:
                    words.append(w)
                    w = word
                else:
                    w = f'{w} {word}'.strip()
            if w:
                words.append(w)
            out.extend(words)
    return out


def synth_one(task: tuple[dict, str]) -> tuple[str, str]:
    row, out_dir = task
    import numpy as np
    import soundfile as sf
    name = row['file']
    stem = name[:-4] if name.endswith('.m4a') else name
    m4a = os.path.join(out_dir, f'{stem}.m4a')
    tmp = tempfile.mkdtemp(prefix='kokoro-')
    try:
        voice, speed, fx = resolve_voice(row)
        chunks = split_text(row['text'])
        if not chunks:
            return name, 'empty-text'
        lang = 'en-gb' if voice[0] == 'b' else 'en-us'
        kok = _kok()
        wav = os.path.join(tmp, 'in.wav')
        if len(chunks) == 1:
            samples, sr = kok.create(chunks[0], voice=voice, speed=speed, lang=lang)
            sf.write(wav, np.asarray(samples), sr)
        else:
            all_samples, sr = [], 24000
            for ch in chunks:
                s, sr = kok.create(ch, voice=voice, speed=speed, lang=lang)
                all_samples.append(np.asarray(s))
            sf.write(wav, np.concatenate(all_samples), sr)
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', wav]
        if fx:
            cmd += ['-af', fx]
        tmp_m4a = os.path.join(tmp, 'out.m4a')
        cmd += ['-c:a', 'aac', '-b:a', '56k', '-ac', '1', '-ar', '24000', tmp_m4a]
        subprocess.run(cmd, capture_output=True, check=True)
        os.makedirs(out_dir, exist_ok=True)
        shutil.move(tmp_m4a, m4a)
        if os.path.getsize(m4a) < 512:
            return name, 'too-small'
        return name, 'ok'
    except Exception as e:  # noqa: BLE001
        return name, f'error: {type(e).__name__}: {e}'
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--sections', default='', help='Comma-separated prefixes to include, e.g. "A" or "A.1,B.4"')
    ap.add_argument('--force-sections', default='', help='Comma-separated prefixes to regenerate even if the file exists')
    ap.add_argument('--workers', type=int, default=4)
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--shard', default='', help='Generate only shard i/n of the todo list, e.g. "0/5"')
    ap.add_argument('--out-dir', default=OUT_DIR)
    ap.add_argument('--report', default='', help='Write JSON report of generated/skipped/failed')
    args = ap.parse_args()

    data = json.load(open(LIST_JSON, encoding='utf-8'))
    rows = data['rows']
    if args.sections:
        prefs = [s.strip() for s in args.sections.split(',') if s.strip()]
        rows = [r for r in rows if any(r['section'] == p or r['section'].startswith(p + '.') for p in prefs)]

    force_prefs = [s.strip() for s in args.force_sections.split(',') if s.strip()]
    todo, skipped = [], []
    for r in rows:
        path = os.path.join(args.out_dir, r['file'])
        forced = args.force or any(r['section'] == p or r['section'].startswith(p + '.') for p in force_prefs)
        if not forced and os.path.exists(path) and os.path.getsize(path) > 512:
            skipped.append(r['file'])
        else:
            todo.append(r)
    if args.shard:
        shard_i, shard_n = (int(x) for x in args.shard.split('/'))
        todo = todo[shard_i::shard_n]
    if args.limit:
        todo = todo[:args.limit]
    print(f'Kokoro missing-voices: {len(rows)} in scope, {len(skipped)} already exist, {len(todo)} to synthesize (workers={args.workers})', flush=True)

    t0 = time.time()
    done, failed = [], []
    tasks = [(r, args.out_dir) for r in todo]
    if args.workers > 1 and len(tasks) > 1:
        import multiprocessing as mp
        with mp.Pool(args.workers) as pool:
            it = pool.imap_unordered(synth_one, tasks, chunksize=2)
            for i, (name, status) in enumerate(it, 1):
                if status == 'ok':
                    done.append(name)
                else:
                    failed.append((name, status))
                if i % 25 == 0 or i == len(tasks):
                    el = time.time() - t0
                    eta = el / i * (len(tasks) - i)
                    print(f'  {i}/{len(tasks)} ok={len(done)} fail={len(failed)} elapsed={el:.0f}s eta={eta:.0f}s', flush=True)
    else:
        for i, t in enumerate(tasks, 1):
            name, status = synth_one(t)
            if status == 'ok':
                done.append(name)
            else:
                failed.append((name, status))
            if i % 25 == 0 or i == len(tasks):
                el = time.time() - t0
                eta = el / i * (len(tasks) - i)
                print(f'  {i}/{len(tasks)} ok={len(done)} fail={len(failed)} elapsed={el:.0f}s eta={eta:.0f}s', flush=True)
    print(f'DONE in {time.time() - t0:.0f}s: generated={len(done)} skipped_existing={len(skipped)} failed={len(failed)}', flush=True)
    for n, s in failed[:20]:
        print('FAIL', n, s, flush=True)
    if args.report:
        with open(args.report, 'w', encoding='utf-8', newline='\n') as f:
            json.dump({'scope': len(rows), 'generated': done, 'skippedExisting': skipped, 'failed': failed}, f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
