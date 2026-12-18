#!/usr/bin/env python3
"""Upsert provenance entries in assets.json for Kokoro-generated missing speech clips.

Usage: python tools/add-kokoro-provenance.py [--assets assets.json] [--only LISTFILE]
Updates only entries for public/audio/voices/<file> listed in tools/kokoro-missing-voices.json whose
.m4a exists on disk (>512 bytes); every other entry is preserved as-is.
"""
from __future__ import annotations

import argparse
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIST_JSON = os.path.join(ROOT, 'tools', 'kokoro-missing-voices.json')
VOICES_DIR = os.path.join(ROOT, 'public', 'audio', 'voices')
SOURCE = 'Kokoro-82M local TTS (tools/generate-missing-voices.py) 2026-12-18'


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--assets', default=os.path.join(ROOT, 'assets.json'))
    ap.add_argument('--only', default='', help='Optional JSON report; restrict to its generated+skippedExisting names')
    args = ap.parse_args()
    rows = json.load(open(LIST_JSON, encoding='utf-8'))['rows']
    allowed = None
    if args.only:
        rep = json.load(open(args.only, encoding='utf-8'))
        allowed = set(rep.get('generated', [])) | set(rep.get('skippedExisting', []))
    manifest = json.load(open(args.assets, encoding='utf-8'))
    assets = manifest.get('assets', [])
    by_path = {a.get('path'): i for i, a in enumerate(assets) if isinstance(a, dict)}
    added = updated = 0
    for r in rows:
        name = r['file']
        if allowed is not None and name not in allowed:
            continue
        if not os.path.exists(os.path.join(VOICES_DIR, name)) or os.path.getsize(os.path.join(VOICES_DIR, name)) <= 512:
            continue
        rel = f'public/audio/voices/{name}'
        entry = {
            'path': rel,
            'license': 'own',
            'source': SOURCE,
            'note': f"{r['section']} {r['speaker']} · Kokoro {r['voice']} {r['speed']}x · {r['text'][:90]}",
        }
        if rel in by_path:
            assets[by_path[rel]] = entry
            updated += 1
        else:
            by_path[rel] = len(assets)
            assets.append(entry)
            added += 1
    manifest['assets'] = assets
    with open(args.assets, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f'{args.assets}: added={added} updated={updated} total={len(assets)}')


if __name__ == '__main__':
    main()
