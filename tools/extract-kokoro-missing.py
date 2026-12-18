#!/usr/bin/env python3
"""Extract the missing-voice tables from docs/KOKORO-VOICE-AUDIT.md into tools/kokoro-missing-voices.json."""
from __future__ import annotations

import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIT = os.path.join(ROOT, 'docs', 'KOKORO-VOICE-AUDIT.md')
OUT = os.path.join(ROOT, 'tools', 'kokoro-missing-voices.json')


def main() -> None:
    lines = open(AUDIT, encoding='utf-8').read().splitlines()
    sec = None
    rows = []
    bad = []
    for i, line in enumerate(lines, 1):
        m = re.match(r'^### ([AB]\.\d+)', line)
        if m:
            sec = m.group(1)
            continue
        if line.startswith('## C'):
            sec = None
        if not sec or not line.startswith('| `'):
            continue
        parts = [p.strip() for p in re.split(r'(?<!\\)\|', line)[1:-1]]
        if len(parts) != 4:
            bad.append((i, len(parts), line[:120]))
            continue
        rows.append({
            'section': sec,
            'file': parts[0].strip('`'),
            'speaker': parts[1],
            'voiceRaw': parts[2],
            'text': parts[3].replace('\\|', '|'),
        })
    for r in rows:
        m = re.search(r'`([a-z]{2}_[a-z]+)`\s*·\s*([\d.]+)×(.*)', r['voiceRaw'])
        if m:
            r['voice'] = m.group(1)
            r['speed'] = float(m.group(2))
            tail = m.group(3)
            prof = re.search(r'профил `([a-z_]+)`', tail)
            r['profile'] = prof.group(1) if prof else None
            sh = re.search(r'shift\s*([+-]\d+)', tail)
            r['shift'] = int(sh.group(1)) if sh else 0
            r['bossFx'] = ('бос FX' in tail) or ('ехо' in tail)
        else:
            r['voice'] = None
            r['speed'] = None
            r['profile'] = None
            r['shift'] = 0
            r['bossFx'] = False
    extra_path = os.path.join(ROOT, 'tools', 'kokoro-extra-a3.json')
    extra = json.load(open(extra_path, encoding='utf-8'))['rows'] if os.path.exists(extra_path) else []
    have = {r['file'] for r in rows}
    rows.extend(r for r in extra if r['file'] not in have)
    data = {'source': 'docs/KOKORO-VOICE-AUDIT.md + tools/kokoro-extra-a3.json', 'count': len(rows), 'rows': rows}
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'Extracted {len(rows)} rows -> {OUT}; bad={len(bad)}')
    for b in bad[:20]:
        print('BAD', b)
    import collections
    print(collections.Counter(r['section'] for r in rows))
    nomatch = [r for r in rows if not r['voice']]
    print('no-voice-regex:', len(nomatch))
    for r in nomatch[:10]:
        print('NOMATCH', r['file'], r['voiceRaw'][:120])
    print('profiles:', collections.Counter(r['profile'] for r in rows))


if __name__ == '__main__':
    main()
