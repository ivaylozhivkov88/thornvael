# AT7 — Audio / Voice / Asset Manifest Integrity Audit

Дата: 2026-12-22
Агент: Antigravity
Обхват: Read-only одит на `assets.json`, всички `public/audio/**/manifest.json` и оставащите `.b64` файлове в `public/audio/` и `public/art/`. Без промени по код, арт, аудио или карти.

## 1. Обобщение

- `assets.json` (`assets` масив): **10 177** записа, **10 177** уникални пътя, **0** дублирани пътя, **0** липсващи файла.
- `public/audio/**/manifest.json`: намерени **8** манифеста (**592** записа общо), **0** дублирани имена на файлове във всеки манифест.
  - **4 манифеста (473 записа)** са 100% налични като `.b64` в същата директория (`ambient`, `realistic452`, `themes`, `ui-sounds`).
  - **4 манифеста (119 записа)** нямат нито raw файл, нито `<file>.b64` в същата директория (`korekcii`: 63, `monster-voices`: 16, `music`: 6, `paket10`: 34).
- Оставащи `.b64` файлове:
  - `public/audio/`: **1 016** файла, **127 696 401** байта (**121.78 MiB**)
  - `public/art/`: **1 383** файла, **584 976 302** байта (**557.88 MiB**)
  - **Общо**: **2 399** `.b64` файла, **712 672 703** байта (**679.66 MiB**)

## 2. Проверка на манифестите в `public/audio/`

| Манифест | Записи | Raw налични | `.b64` налични | Липсващи (в директорията) | Дубликати |
|---|---:|---:|---:|---:|---:|
| `public/audio/ambient/manifest.json` | 4 | 0 | 4 | 0 | 0 |
| `public/audio/korekcii/manifest.json` | 63 | 0 | 0 | 63 | 0 |
| `public/audio/monster-voices/manifest.json` | 16 | 0 | 0 | 16 | 0 |
| `public/audio/music/manifest.json` | 6 | 0 | 0 | 6 | 0 |
| `public/audio/paket10/manifest.json` | 34 | 0 | 0 | 34 | 0 |
| `public/audio/realistic452/manifest.json` | 452 | 0 | 452 | 0 | 0 |
| `public/audio/themes/manifest.json` | 5 | 0 | 5 | 0 | 0 |
| `public/audio/ui-sounds/manifest.json` | 12 | 0 | 12 | 0 | 0 |
| **Общо** | **592** | **0** | **473** | **119** | **0** |

### Примери на липсващи записи в 4-те манифеста
- `public/audio/korekcii/manifest.json` (63): `korekcii-009.webp`, `korekcii-010a.webp`, `korekcii-010b.webp`, `korekcii-011a.webp`, `korekcii-011b.webp` (+ 58).
- `public/audio/monster-voices/manifest.json` (16): `voice_briar-hound.mp3`, `voice_cinderling.mp3`, `voice_claw-viper.mp3`, `voice_fallen-shaman.mp3`, `voice_gloom-stag.mp3` (+ 11).
- `public/audio/music/manifest.json` (6): `menu-theme.mp3`, `town-thornwick.mp3`, `town-ravenwatch.mp3`, `combat-act1.mp3`, `dungeon-ambient.mp3` (+ 1).
- `public/audio/paket10/manifest.json` (34): `paket10-070-hit_stone_1.mp3`, `paket10-070-magic2_poison-cast.mp3`, `paket10-070-magic_dark-cast.mp3`, `paket10-070-magic_earth-cast.mp3`, `paket10-070-magic_lightning-hit.mp3` (+ 29).

## 3. Проверка на `assets.json`

- `assets.json` → `assets`: **10 177** записа
- Уникални пътища: **10 177**
- Дублирани пътища: **0**
- Липсващи файлове (относително спрямо корена или `public/`): **0**

## 4. Оставащи `.b64` файлове

| Директория | Брой `.b64` | Размер (байтове) | Размер (MiB) |
|---|---:|---:|---:|
| `public/audio/` | 1 016 | 127 696 401 | 121.78 |
| `public/art/` | 1 383 | 584 976 302 | 557.88 |
| **Общо** | **2 399** | **712 672 703** | **679.66** |

## 5. Препоръки

1. Да се провери дали 119-те записа в `korekcii`, `monster-voices`, `music` и `paket10` са преместени/конвертирани в други директории или подлежат на премахване от манифестите.
2. За размер на статичния хостинг/PWA: 2 399 `.b64` файла заемат ~679.66 MiB в репото; препоръчително е дългосрочно да се заменят с директни бинарни файлове (`.webp`/`.m4a`/`.mp3`) извън base64 overhead (~33%).
