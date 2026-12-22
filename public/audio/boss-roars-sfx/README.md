# Boss roars + weapon SFX (drafts)

22 files from Ivan (external), procedurally synthesized DRAFTS for
Ivaylo's approval - not final sound. DeepSeek wires them only after
Ivaylo approves. Files are base64 text in b64/*.b64 (connector is
UTF-8 only). Decode once:

    python public/audio/boss-roars-sfx/decode_roars_sfx.py

In the wiring commit include decoded MP3 and remove .b64 files.

## Boss roars (12)

| File | Boss | Duration |
|---|---|---|
| roar_arch-mage.mp3 | arch-mage | 3.0s |
| roar_arch-warden.mp3 | arch-warden | 2.8s |
| roar_captain-draven.mp3 | captain-draven | 3.2s |
| roar_elder-juggernaut.mp3 | elder-juggernaut | 4.0s |
| roar_ember-overlord.mp3 | ember-overlord | 3.5s |
| roar_high-tide-oracle.mp3 | high-tide-oracle | 3.4s |
| roar_inquisitor.mp3 | inquisitor | 2.6s |
| roar_ironclad-leviathan.mp3 | ironclad-leviathan | 3.8s |
| roar_krag-ironhide.mp3 | krag-ironhide | 3.0s |
| roar_lady-selene.mp3 | lady-selene | 2.8s |
| roar_malakor.mp3 | malakor | 3.8s |
| roar_matriarch-voss.mp3 | matriarch-voss | 2.4s |

## Weapon SFX (10)

| File | Sound | Duration |
|---|---|---|
| sfx_sword-swing.mp3 | sword swing | 0.85s |
| sfx_sword-hit.mp3 | sword hit | 0.90s |
| sfx_axe-swing.mp3 | axe swing | 1.05s |
| sfx_axe-hit.mp3 | axe hit | 0.95s |
| sfx_mace-swing.mp3 | mace swing | 0.95s |
| sfx_mace-hit.mp3 | mace hit | 0.90s |
| sfx_dagger-swing.mp3 | dagger swing | 0.60s |
| sfx_bow-release.mp3 | bow release | 0.90s |
| sfx_crossbow-release.mp3 | crossbow release | 0.95s |
| sfx_staff-cast.mp3 | staff cast | 1.25s |

All 22 sha256 hashes are distinct; same-size pairs
(arch-mage/krag-ironhide, arch-warden/lady-selene,
ironclad-leviathan/malakor) have different content.

## Wiring status (Slice C, 22.12.2026)

- All 22 mp3 files are decoded next to this README and registered in `assets.json`;
  `b64/` was removed.
- The **12 boss roars** are wired to their bosses (intro/aggro + phase-2 roar) through
  `src/audio-catalog.ts` (`PAKET6_BOSS_ROARS`, `getBossRoarSfx`), fetched from
  `audio/boss-roars-sfx/roar_<boss>.mp3`.
- The **10 weapon SFX drafts** are decoded and registered only; their live wiring is
  deferred to Slice F (and the paket 6 small procedural sounds are rejected per the
  22.12 11:10 correction — not wired).

## Prompt for DeepSeek (after Ivaylo approves the drafts)

Wire each roar to its boss (intro/aggro/death as fitting) and each
weapon SFX to its weapon swing/hit. Do not jump wiring slices A-F
or RDY8 -> Q10 -> TP1 without Ivaylo ordering. Proof: targeted
tests green with real output, commit + green CI/Deploy pair with
run IDs, report which boss/weapon plays which file, otherwise
honest BLOCKED.
