"""Build tools/voice-cast.json from every speaker found in the game. Prints duplicates and misc speakers."""
import collections
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import voice_cast as vc  # noqa: E402

spec = importlib.util.spec_from_file_location('gav', os.path.join(HERE, 'generate-all-voices.py'))
gav = importlib.util.module_from_spec(spec)
sys.modules['gav'] = gav
spec.loader.exec_module(gav)

clips = gav.collect_clips()[0]
ids = [vc.canon(c.speaker) for c in clips.values()]
cast = vc.build(ids)
cnt = collections.Counter(ids)
cast = {k: v for k, v in cast.items() if k in cnt}
with open(vc.CAST_JSON, 'w', encoding='utf8') as f:
    json.dump(cast, f, indent=1)
pairs = collections.Counter((v['voice'], v['shift']) for v in cast.values())
dups = [p for p, n in pairs.items() if n > 1]
print('characters', len(cast), 'clips', len(clips), 'duplicate voice triples', dups)
print('misc:', sorted(k for k in cnt if k.startswith('misc_')))
