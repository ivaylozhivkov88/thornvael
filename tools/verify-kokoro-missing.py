#!/usr/bin/env python3
"""Verify Kokoro-generated missing voice clips: existence, size, AAC/duration (ffprobe), and runtime index coverage for A.1-A.6."""
from __future__ import annotations

import collections
import concurrent.futures
import importlib.util
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
VOICES = os.path.join(ROOT, 'public', 'audio', 'voices')


def probe(name: str) -> tuple[str, bool, float, str]:
    path = os.path.join(VOICES, name)
    if not os.path.exists(path):
        return name, False, 0.0, 'missing'
    if os.path.getsize(path) <= 512:
        return name, False, 0.0, 'too-small'
    r = subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,channels:format=duration', '-of', 'json', path],
        capture_output=True, text=True,
    )
    try:
        j = json.loads(r.stdout)
        st = j['streams'][0]
        dur = float(j['format']['duration'])
        ok = st.get('codec_name') == 'aac' and st.get('sample_rate') == '24000' and st.get('channels') == 1 and dur > 0.05
        return name, ok, dur, '' if ok else f"bad-stream {st} dur={dur}"
    except Exception as e:  # noqa: BLE001
        return name, False, 0.0, f'probe-error {e}'


def main() -> None:
    rows = json.load(open(os.path.join(ROOT, 'tools', 'kokoro-missing-voices.json'), encoding='utf-8'))['rows']
    spec = importlib.util.spec_from_file_location('ga', os.path.join(ROOT, 'tools', 'generate-all-voices.py'))
    ga = importlib.util.module_from_spec(spec)
    sys.modules['ga'] = ga
    spec.loader.exec_module(ga)
    clips, mi, bi, ti = ga.collect_clips()
    by_sec = collections.Counter()
    present = collections.Counter()
    sizes = []
    durations = []
    for r in rows:
        grp = r['section'].split('.')[0]
        by_sec[grp] += 1
        p = os.path.join(VOICES, r['file'])
        if os.path.exists(p) and os.path.getsize(p) > 512:
            present[grp] += 1
            sizes.append(os.path.getsize(p))
    # A hash/index coverage
    a_ids = {r['file'][:-4] for r in rows if r['section'].startswith('A')}
    a_mapped = 0
    a_resolve = 0
    a_issues = []
    for r in rows:
        if not r['section'].startswith('A'):
            continue
        cid = r['file'][:-4]
        if cid in clips:
            a_mapped += 1
        if r['section'] == 'A.1':
            ok = cid in clips and any(v == cid for v in mi.values())
            if ok:
                a_resolve += 1
            else:
                a_issues.append((cid, 'not in map_index'))
        else:
            got = ti.get(ga.normalize_voice_hash_key(r['text']))
            if got == cid:
                a_resolve += 1
            elif got and os.path.exists(os.path.join(VOICES, got + '.m4a')):
                a_resolve += 1  # identical line text collides to twin node whose file exists
                a_issues.append((cid, f'text-collision->{got} (same text, file exists)'))
            else:
                a_issues.append((cid, f'hash->{got}'))
    names = [r['file'] for r in rows]
    bad = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        for name, ok, dur, err in ex.map(probe, names, chunksize=8):
            if ok:
                durations.append(dur)
            elif err != 'missing':
                bad.append((name, err))
    out = {
        'totalRows': len(rows),
        'A_rows': by_sec['A'], 'B_rows': by_sec['B'],
        'present': dict(present),
        'missing': {k: by_sec[k] - present[k] for k in by_sec},
        'probeBad': len(bad), 'probeBadSamples': bad[:10],
        'minSize': min(sizes) if sizes else 0, 'avgSize': round(sum(sizes) / len(sizes)) if sizes else 0,
        'minDur': round(min(durations), 2) if durations else 0, 'avgDur': round(sum(durations) / len(durations), 2) if durations else 0,
        'A_in_clips': a_mapped, 'A_hash_or_map_resolve': a_resolve, 'A_issues': a_issues[:12], 'A_issues_count': len(a_issues),
    }
    print(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
