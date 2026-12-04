# One map per act — the `flow.ts` patch the main session must apply

`src/flow.ts` and `src/render.ts` are owned by the main session, so this worktree does not edit them.
Everything else already plays Acts II–IV on the stitched act worlds; `flow.ts` is the last switch that
still sends a campaign node to its per-mission map key.

## The change

`src/flow.ts`, lines 41–46, replace the current `worldMapOf` with:

```ts
/** Every campaign node plays on its act's stitched world; only Act I's town keeps its standalone market. */
const worldMapOf = (n: CampaignNode): string => (
  n.id === 'town-thornwick' ? 'thornwick-market' : `act${actOf(n)}-world`
);
```

and update the doc comment above it to:

```ts
/** The page address that starts a node: the engine reads `mission` for the map and `campaign` for the node. */
```

## Why this exact form

- `n.map` still holds the legacy registry keys (`m12-128`, `m24-192`, …, and the town map names). Those
  keys stay registered, but `src/mission.ts` / `src/mission-runtime.ts` now alias every Act II–IV mission
  key to `act2-world` / `act3-world` / `act4-world`, so nothing loads a per-mission file any more.
- Returning the world name directly (instead of relying on the alias) makes the URL honest and keeps
  `?mission=act2-world` stable for the service worker and share links.
- Town nodes resolve to their act world too: each world has exactly one `town` zone, `src/world-zones.ts`
  spawns the hero at the town centre, and the world's `towns` entry carries the same shop / school /
  tavern / mercenary data as the standalone town map.
- `town-thornwick` keeps `thornwick-market` because Act I's town unification is owned by the Act I agent.
  When that lands, this special case goes away and the line becomes
  `` `act${actOf(n)}-world` `` for every node.

## Already in place in this branch (no flow change needed)

- `src/world-zones.ts`: `worldMapFor(act)`, `zoneIdForNode`, `nodePlacement`, `spawnTileForZone`,
  `spawnTileForNode`, `missionZoneIds`; spawn is the town centre or the zone's town-side door, nudged to
  the nearest walkable tile.
- `src/main.ts` spawns the hero on that tile when the page was opened for a campaign node (explicit
  `?spawnX/?spawnY` and a resumed save still win) and keys mission content by `campaignId ?? missionName`.
- `src/mission.ts` / `src/mission-runtime.ts`: Act II–IV mission keys alias the act world; Act I maps,
  towns, standalone bosses and skirmish maps are untouched.
- `tests/one-map-per-act.test.ts`: gate that every campaign node resolves to `act<act>-world`, the
  registry serves the world for every Act II–IV key, no source file imports a per-mission Act II–IV map,
  and no such file is left on disk.

## Verification after the patch

`npm run typecheck && npx vitest run && npm run validate && npm run check:repo`
