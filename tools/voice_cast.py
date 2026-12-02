"""Per-character Kokoro casting: every character gets a unique (voice, semitone shift) pair."""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
CAST_JSON = os.path.join(HERE, 'voice-cast.json')

# (regex on lowercased speaker, character id). Order matters.
CANON = [
    (r'morvessa|morwyn', 'morvessa'), (r'gorrathul', 'gorrathul'), (r'ashkarath', 'ashkarath'),
    (r'vorak', 'vorak'), (r'korrath', 'korrath'), (r'malrik', 'malrik'), (r'juggernaut', 'juggernaut'),
    (r'korvus', 'korvus'), (r'vesperion', 'vesperion'), (r'grok', 'groktar'),
    (r'sapper hale|hale sapper', 'sapper_hale'),
    (r'warden.?hale|^hale$|field-warden-hale', 'hale'),
    (r'garrick|garrik', 'garrick'), (r'marlow|^reeve$', 'marlow'), (r'aldric|^bailiff$', 'aldric'), (r'vance', 'vance'),
    (r'rowan', 'rowan'), (r'draven', 'draven'), (r'isolde|ysolde', 'isolde'), (r'lyra', 'lyra'),
    (r'veyra|commander vey|^vey$', 'veyra'), (r'elowen', 'elowen'), (r'orla', 'orla'),
    (r'\bsera\b|^sera$', 'sera'),
    (r'zahra', 'zahra'), (r'marta', 'marta'), (r'wren', 'wren'), (r'tessa', 'tessa'), (r'\balda\b', 'alda'),
    (r'linna', 'linna'), (r'elda', 'elda'), (r'bren', 'bren'),
    (r'bram', 'bram'), (r'orson', 'orson'), (r'merrick', 'merrick'),
    (r'master corin|barkeep|innkeeper', 'corin'),
    (r'courier corin|scout corin|outrider corin|^corin', 'corin_scout'),
    (r'bridgewright hal|hal bridgewright|sergeant hal|^hal$', 'hal'),
    (r'toren', 'toren'), (r'lorn', 'lorn'), (r'\btoma\b', 'toma'), (r'tull', 'tull'), (r'hobb', 'hobb'),
    (r'\bvok\b|vok$', 'vok'),
    (r'fenwick|ferryman', 'fenwick'), (r'kors|shipwright', 'kors'), (r'tavin|harbor.?master', 'tavin'),
    (r'elias', 'elias'), (r'aldren', 'aldren'), (r'quillon', 'quillon'), (r'vaelen', 'vaelen'),
    (r'orlen', 'orlen'),
    (r'sabik', 'sabik'), (r'\bkael\b|huntsman', 'kael'), (r'tomas', 'tomas'), (r'pip|mudlark', 'pip'),
    (r'brecht', 'brecht'), (r'\bvane\b', 'vane'), (r'herald', 'herald'),
    (r'^hero$|^commander$|expeditionary', 'hero'),
    (r'narrator', 'narrator'),
]


def canon(speaker: str) -> str:
    s = re.sub(r'^npc-', '', speaker.lower().strip()).replace('_', ' ').replace('-', ' ')
    for rx, cid in CANON:
        if re.search(rx, s):
            return cid
    return 'misc_' + re.sub(r'[^a-z0-9]+', '_', s).strip('_')


BOSS_FX = 'aecho=0.8:0.6:70|140:0.35|0.2,lowpass=f=6500'
# id: (voice, semitone shift, speed, extra fx)
FIXED = {
    'narrator': ('bm_george', 0, 0.95, ''), 'hero': ('am_michael', 0, 1.0, ''),
    'hale': ('bm_lewis', -1, 0.92, ''), 'garrick': ('am_adam', -1, 0.93, ''),
    'marlow': ('am_michael', -3, 0.93, ''),
    'aldric': ('bm_daniel', -2, 0.95, ''), 'vance': ('am_liam', -2, 0.95, ''),
    'rowan': ('am_liam', 2, 1.0, ''),
    'isolde': ('af_bella', 0, 1.02, ''), 'lyra': ('af_alloy', 0, 1.0, ''),
    'veyra': ('af_nova', -1, 0.98, ''),
    'elowen': ('bf_lily', 0, 0.97, ''), 'orla': ('bf_alice', -2, 0.93, ''), 'sera': ('af_heart', 0, 0.98, ''),
    'zahra': ('af_aoede', 0, 0.97, ''), 'marta': ('af_nicole', 0, 0.97, ''),
    'wren': ('af_jessica', 1, 1.04, ''),
    'tessa': ('af_river', 1, 1.02, ''), 'alda': ('bf_emma', 0, 0.95, ''), 'linna': ('af_sarah', 0, 1.0, ''),
    'pip': ('af_sky', 4, 1.08, ''),
    'morvessa': ('bf_isabella', -2, 0.88, 'aecho=0.8:0.5:60:0.25'),
    'gorrathul': ('am_onyx', -4, 0.82, BOSS_FX), 'ashkarath': ('am_fenrir', -4, 0.84, BOSS_FX),
    'vorak': ('am_onyx', -2, 0.8, BOSS_FX + ',tremolo=f=5:d=0.2'), 'korrath': ('bm_lewis', -4, 0.82, BOSS_FX),
    'malrik': ('bm_fable', -3, 0.85, BOSS_FX), 'juggernaut': ('am_onyx', -6, 0.78, BOSS_FX),
    'korvus': ('am_eric', -4, 0.85, BOSS_FX), 'vesperion': ('bm_george', -4, 0.82, BOSS_FX),
    'groktar': ('am_puck', -3, 0.88, BOSS_FX),
}
MALE = ['am_adam', 'am_echo', 'am_eric', 'am_fenrir', 'am_liam', 'am_michael', 'am_puck', 'am_santa',
        'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis']
FEMALE = ['af_alloy', 'af_aoede', 'af_bella', 'af_heart', 'af_jessica', 'af_kore', 'af_nicole', 'af_nova',
          'af_river', 'af_sarah', 'af_sky', 'bf_alice', 'bf_emma', 'bf_isabella', 'bf_lily']
FEMALE_IDS = {'isolde', 'lyra', 'veyra', 'elowen', 'orla', 'sera', 'zahra', 'marta', 'wren', 'tessa', 'alda',
              'linna', 'elda', 'pip', 'morvessa', 'misc_lady_selene', 'misc_matriarch_voss',
              'misc_high_tide_oracle'}
SHIFTS = [0, 2, -2, 3, -3, 1, -1, 4]


def build(char_ids):
    cast = {k: {'voice': v[0], 'shift': v[1], 'speed': v[2], 'fx': v[3]} for k, v in FIXED.items()}
    used = {(v[0], v[1]) for v in FIXED.values()}
    idx = {'m': 0, 'f': 0}
    for cid in sorted(set(char_ids) - set(cast)):
        key = 'f' if cid in FEMALE_IDS else 'm'
        pool = FEMALE if key == 'f' else MALE
        for _ in range(len(pool) * len(SHIFTS)):
            i = idx[key]
            idx[key] += 1
            voice = pool[i % len(pool)]
            shift = SHIFTS[(i // len(pool)) % len(SHIFTS)]
            if (voice, shift) not in used:
                used.add((voice, shift))
                speed = round(0.93 + (sum(map(ord, cid)) % 12) / 100, 2)
                cast[cid] = {'voice': voice, 'shift': shift, 'speed': speed, 'fx': ''}
                break
    return cast


def load():
    with open(CAST_JSON, encoding='utf8') as f:
        return json.load(f)


def fx_for(entry):
    parts = []
    if entry['shift']:
        r = 2 ** (entry['shift'] / 12)
        parts.append(f'asetrate=24000*{r:.4f},aresample=24000,atempo={1 / r:.4f}')
    if entry.get('fx'):
        parts.append(entry['fx'])
    return ','.join(parts)
