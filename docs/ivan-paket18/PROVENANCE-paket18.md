# Paket 18 provenance (Muse staging, 2026-12-24)

Ivan packet 18 "living world", 64/64 tasks, uploaded by Ivaylo in 7 zip parts and verified by Muse before staging.
- Files: 146 = 64 reports .md (docs/ivan-paket18/) + 69 art sheets .webp + 13 contact sheets .webp (public/art/paket18/ as .webp.b64 staging, same model as packets 12-17).
- SHA-256 manifest: paket18-064.md section 8 lists 145 files; all 145 size+SHA verified locally, 0 mismatches. paket18-064.md itself: 27219 bytes, SHA-256 5718bb38c25581ff789242cc82c755227f95d68b185ba27b9a7d3c8cc52f3815.
- Banned-name scan (tools/check-repo.mjs list) over all 64 reports and filenames: 0 hits.
- All 82 webp decode; art sheets 46x 1600x1600 + 23x 2048x2048 (4x4, modal #FF00FF, 1104/1104 cells non-empty per paket18-064).
- Nothing wired into the engine. Wiring is DeepSeek, phase by phase, after Ivaylo approves mechanics one by one.

## Next step for DeepSeek (decode, same as packets 12-17)
1. Decode every public/art/paket18/*.webp.b64 to .webp, verify SHA-256 against paket18-064.md manifest, remove the .b64 files in the same commit.
2. Register provenance rows for all 82 webp in assets.json (license own, source Ivan paket18) so check:repo passes.
3. Three sheets exceed the check:repo 3 MiB binary limit and must be recompressed under it without changing content/models: paket18-016-act1-roofs-roads.webp (3703636 B), paket18-016-act1-trees-grass.webp (3172732 B), paket18-047-1-act-boss-phases.webp (3461464 B). Record recompressed SHA in provenance.
4. Green CI+Deploy pair on the decode commit, then stop: no wiring without Ivaylo's yes per mechanic (see cross-block conflicts in paket18-064 section 3).
