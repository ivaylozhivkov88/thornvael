<p align="center">
  <img src="public/art/slides/slide_act1_thornwick_rain.jpg" alt="Thornvael — a rain-soaked watchtower on the border road" width="880">
</p>

<h1 align="center">THORNVAEL</h1>

<p align="center">
  <b>Every account comes due.</b><br>
  A dark-fantasy tactical RPG about debt, hired swords, and towns that write everything down.
</p>

<p align="center">
  You play one hero. You do not travel with chosen companions — you hire mercenaries,
  pay them, command them in battle, and live with the cost when they fall.
</p>

<p align="center">
  <a href="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/ci.yml"><img src="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/deploy.yml"><img src="https://github.com/ivaylozhivkov88/thornvael/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PixiJS-v8-e72264" alt="PixiJS v8">
  <img src="https://img.shields.io/badge/licence-original%20work-c8a35a" alt="Original work">
</p>

<p align="center">
  <b>In development — not yet ready to play.</b><br>
  <sub>Original art, music and writing throughout. Runs in the browser, installs as an app.</sub>
</p>

---

<p align="center">
  <img src="docs/media/gameplay.gif" alt="Real gameplay: Thornwick market and a gnoll skirmish in the outskirts" width="760"><br>
  <sub>Recorded in-game at 1280×720: the Thornwick market run, then a gnoll pack in the outskirts.</sub>
</p>

| | |
|---|---|
| ![Thornwick market](docs/media/shot-town.png) | ![Thornwick shop](docs/media/shot-shop.png) |
| **Thornwick** — the Act I hub, its market, guild NPCs and quest tracker. | **The shop** — enchanted wares, rerolls, identify, gamble and a live trade tray. |
| ![Combat in the outskirts](docs/media/shot-combat.png) | |
| **Combat** — a real-time pack fight in the Thornwick Outskirts. | |

## What it is

Thornvael is a browser dark-fantasy tactical RPG/RTS built around one idea:
**your party is a payroll.** Other RPGs give you destined companions.
Thornvael gives you a ledger — contracts, wages, debts, and a company of
hired swords who fight where you stand them and die when you stand them wrong.

- **One hero, hired company.** Hire, equip and command mercenaries;
  positioning matters as much as damage.
- **One continuous act map.** Each act is a single stitched world of regions
  joined by roads and gates, with waypoints back.
- **Paperdoll heroes.** Equipment shows on the portrait and the sprite —
  weapon, armour, helm, shield and boots combine by slot.
- **Loot with depth.** Affixes, rare and unique items, sets, runes and gems,
  crafting and salvage.
- **Towns that keep accounts.** Shop, tavern and school in every hub:
  enchanted stock, rumours, bounty contracts, spell training, gambling.

## The four acts

| Act | Land | Hub |
|---|---|---|
| I | The Border Fords — Thornwick, the fen, Ravenwatch, Ashbrook | Thornwick |
| II | The Redmarsh Wastes — desert and swamp | in development |
| III | The Iron Coast — citadel and shore | in development |
| IV | The Obsidian Caldera — lava and ash | in development |

Act I currently holds **11 main quests and 13 side quests** in the data,
with end-to-end playtesting in progress. Acts II–IV are in development:
maps, hubs, quests and bosses in progress.

## Classes

| Class | How they lead |
|---|---|
| **Warrior** | From the front — the most forgiving first hero. |
| **Mage** | Ends arguments at range; less room for mistakes. |
| **Archer** | Picks the moment; a wider spellbook than it first looks. |
| **Necromancer** | The uncomfortable one — death magic, and Mage spells besides. |

Each class has a male and a female hero. The spellbook holds **50 spells**;
the skill trees hold **61 nodes** across the four classes, with ranked
skills, elemental schools and synergies. Balance work is ongoing — not
every active node is castable yet, and the game says so on screen.

## Status

Honest status, December 2026:

- **Act I** is connected and being playtested end to end as a new player.
- **Art and audio** — hero sprites in 16 directions, enemies, bosses,
  townsfolk, props, icons, portraits, boss themes, roars and effects —
  are produced and being wired into the live build slice by slice.
- **Known blockers** from playtesting (navigation, save/Continue identity,
  skill execution) are queued and fixed in order, with screenshots as proof.
- **Not yet ready to play.** No release date is promised here.

## How to run

Requires **Node 20 or newer**.

```bash
npm ci
npm run dev        # local dev server
npm run build      # typecheck + production bundle (with the PWA service worker)
npm run preview    # serve the production build
```

Other scripts: `npm test` (Vitest), `npm run e2e` (Playwright),
`npm run typecheck`, `npm run check:repo`, `npm run validate`.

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

Hotkeys are rebindable from the pause menu. Gamepads are supported.
On touch devices a joystick appears; on desktop it is click only.

## Tech

TypeScript with a deterministic fixed-timestep simulation (`src/sim/`),
PixiJS v8 rendering, Preact + DOM for the UI shell, Vite for the build and
`vite-plugin-pwa` for the offline app. Tests are Vitest (unit and headless
simulation) and Playwright (end-to-end and PWA smoke). Deployed with
GitHub Pages.

## Docs and development

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — layered architecture and data formats
- [`docs/ART-BIBLE.md`](docs/ART-BIBLE.md) — visual direction
- [`docs/MAP-FORMAT.md`](docs/MAP-FORMAT.md) — map document format
- [`docs/DATA-FORMAT.md`](docs/DATA-FORMAT.md) — content and item data
- [`docs/AGENT-QUEUE.md`](docs/AGENT-QUEUE.md) — the shared agent work queue
- [`QUESTS.md`](QUESTS.md) and [`DECISIONS.md`](DECISIONS.md) — design record
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — how to work on the project
- [`THIRD_PARTY.md`](THIRD_PARTY.md) — third-party provenance

Development is coordinated through repo files: a claim queue, status
reports, and corrections — every "done" means seen in the game on a new
build, with the commit named.

## Credits

- **Ivaylo Zhivkov / IZ Studio** — design, direction, art approval, code.
- **Ivan** — external playtesting, audits, texts, art sheets, music and sound drafts.
- Agent team — implementation, verification and queue work, coordinated in-repo.

<p align="center">
  <sub>Read what you sign. Pay your company. Check your pack.</sub>
</p>
