<p align="center">
  <img src="public/art/slides/slide_act1_thornwick_rain.jpg" alt="Thornvael — a rain-soaked watchtower on the border road" width="880">
</p>

<h1 align="center">THORNVAEL</h1>

<p align="center">
  A dark-fantasy tactical RPG in development: one hero who can hire mercenaries. Runs in the browser and installs as an app.<br>
  One continuous act map, a four-act campaign, and original art, music and writing throughout.
</p>

<p align="center">
  <a href="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/ci.yml"><img src="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/deploy.yml"><img src="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/licence-original%20work-c8a35a" alt="Original work">
</p>

<p align="center">
  <b>In development — not yet ready to play.</b>
</p>

---

## Screenshots

<p align="center">
  <img src="docs/media/gameplay.gif" alt="Real gameplay: Thornwick market and a gnoll skirmish in the outskirts" width="660"><br>
  <sub>Recorded in-game at 1280×720: the Thornwick market run, then a gnoll pack in the outskirts.</sub>
</p>

| | |
|---|---|
| ![Thornwick market](docs/media/shot-town.png) | ![Thornwick shop](docs/media/shot-shop.png) |
| **Thornwick** — the Act I hub, its market, guild NPCs and quest tracker. | **The shop** — enchanted wares, rerolls, identify, gamble and a live trade tray. |
| ![Combat in the outskirts](docs/media/shot-combat.png) | |
| **Combat** — a real-time pack fight in the Thornwick Outskirts. | |

## Features

- **One continuous act map.** Each act is a single stitched world of regions joined by roads and gates; every region is a real map with its own weather, terrain and encounters. Waypoints let you travel back.
- **A four-act campaign.** The Border Fords, the Redmarsh Wastes, the Iron Coast and the Obsidian Caldera, each with its own hub city, factions and act boss.
- **Four hero classes, eight archetypes.** Warrior, Mage, Archer and Necromancer, each with a male and a female hero, distinct stats, starting gear and voice.
- **Skill trees and synergies.** Class trees with ranked skills, elemental schools and synergy bonuses, plus a spellbook UI and rebindable hotkeys.
- **Loot with depth.** Affixes, rare and unique items, item sets with set bonuses, runes and gems, crafting recipes and a salvage loop.
- **Mercenaries.** Hire, equip and level companions in the tavern; they fight beside you, banter, and can be raised after death.
- **Town hubs.** Shop, tavern and school in every hub: enchanted stock and rerolls, rumours and bounty contracts, spell training and gambling.
- **Quests and dialogue.** A stepped quest system (talk, fetch, kill, escort, choice) with branching NPC dialogue, flags and journal entries.
- **Bosses with phases.** Multi-phase act bosses and super-uniques with their own barks, mechanics and tuning per difficulty.
- **Four difficulties**, from a forgiving first run to a hell-tier grind, with difficulty-aware loot, prices and enemy stats.
- **Installable and offline.** A PWA with a service worker, installable on desktop and mobile, playable offline after the first load.
- **Playtest telemetry.** The `?playtest=1` build exposes a small read-only snapshot/act bridge so a scripted bot can play the real game and record what happens.

## How to run

Requires **Node 20 or newer**.

```bash
npm ci
npm run dev        # local dev server
npm run build      # typecheck + production bundle (with the PWA service worker)
npm run preview    # serve the production build
```

Other useful scripts: `npm test` (Vitest), `npm run e2e` (Playwright), `npm run typecheck`, `npm run check:repo`, `npm run validate`.

## Controls

| Input | Action |
|---|---|
| **WASD** | Move the hero |
| **Left mouse** | Attack / interact; hold to keep attacking; click the ground to walk |
| **Right mouse** | Cast the selected skill |
| **1–4** | Drink belt potions |
| **Space** | Recenter the camera |
| **I / C / T / Q** | Inventory, character sheet, skills, quest journal |
| **M** | Toggle the minimap |
| **Esc** | Pause menu and options |

Hotkeys are rebindable from the pause menu, and gamepads are supported.

## Tech & docs

TypeScript with a deterministic fixed-timestep simulation (`src/sim/`), PixiJS v8 rendering, Preact + DOM for the UI shell, Vite for the build and `vite-plugin-pwa` for the offline app. Tests are Vitest (unit and headless simulation) and Playwright (end-to-end and PWA smoke).

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — the layered architecture and data formats
- [`docs/ART-BIBLE.md`](docs/ART-BIBLE.md) — the visual direction
- [`docs/MAP-FORMAT.md`](docs/MAP-FORMAT.md) — the map document format
- [`docs/DATA-FORMAT.md`](docs/DATA-FORMAT.md) — content and item data
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — how to work on the project
- [`THIRD_PARTY.md`](THIRD_PARTY.md) — third-party provenance

## Roadmap

- **Act I** — Thornwick, the border road, the fen, Ravenwatch and the Ashbrook retreat are connected. End-to-end playtesting is in progress.
- **Acts II–IV** — the Redmarsh Wastes, the Iron Coast and the Obsidian Caldera are in development (maps, hubs, quests and bosses in progress).
- **Polish** — balance, boss tuning, UI and performance work continue alongside the act builds. No dates promised.

## Feedback

Found a bug or have a suggestion? Please open an issue:
<https://github.com/ivaylozhivkov88/thornvael/issues>

A good report includes what happened, what you expected, the steps to reproduce it,
your browser and device, and a screenshot if you can. For save-related problems,
attach the file from **Saves → Export all saves** in the game — it carries the save
records needed to reproduce the problem. Issues are public; please don't paste
personal information into them.

## Credits and rights

Every asset in this repository — art, sprites, terrain, music, sound, text, maps and data — is original work made for Thornvael, or comes from the sources listed in [`THIRD_PARTY.md`](THIRD_PARTY.md). Names of other games, studios and their characters are never used. See [`NAMING_POLICY.md`](NAMING_POLICY.md).

---

<p align="center"><sub><b>Work in progress.</b> Built in the open — expect rough edges and changing balance.</sub></p>
