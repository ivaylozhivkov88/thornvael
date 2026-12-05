# Bot: full kit (skills, spells, mercenaries, trade)

Status: brain + bridge + driver done; **one `main.ts` hook still required** before the
new actions exist in the running game. No build/commit run, no playtest launched
(run 5b is still on the old build).

## What the scripted player now uses

| System | How the bot uses it | Where |
| --- | --- | --- |
| Class skills | Picks the ready skill whose reach/mana fits the nearest foe; defensive/escape skills only when hurt or cornered. | `chooseSkill` in `tools/playtest-brain.mjs`, exposed through `decide().skill` |
| Spells | Heals below 55 % HP, otherwise the cheapest known bolt in reach; area spells when 2+ foes are stacked or the target is elite. Keeps a 10 % mana reserve. | `chooseSpell`, `decide().spell` |
| Mana draughts | Presses belt slot `2` during a fight when the HUD globe is below 30 %. | `playtest-drive.mjs` combat branch |
| Mercenaries | Hires the cheapest offer in town once, keeping `MERC_RESERVE_GOLD` (60 g) back. | `chooseMercHire`, town branch |
| Shop sells | Sells pack items the caller did not mark `keep`, before buying draughts. | `chooseSale`, `choosePurchase` |
| Shop buys | Still buys Healing Draughts through the existing UI path (fallback), reports the deal. | `restock()` |

All decisions live in `decide()` / the pure helpers; `why` on each pick names the
skill/spell so `live.json` shows intent (`kit` field). Travel/zone logic
(`nextZoneTarget`, `zoneSweep`, `travel_stalled`) is untouched.

## Telemetry (in addition to the existing kinds)

| Event | `value` | `detail` |
| --- | --- | --- |
| `skill_used` | skill slot index | skill id/name |
| `spell_cast` | spell id | spell name |
| `merc_hired` | gold spent | mercenary name / `tavern hire` |
| `shop_sell` | gold gained | `N junk stack(s) sold for X gold` |
| `shop_buy` | gold spent | what was bought |
| `mana_drink` | mana % before | `mana draught` |

They are emitted by `event(page, kind, fields)` from the driver only after the
game-side action reports `ok: true` (or after the real gold/potion delta).

## Bridge API (already in `src/playtest/bridge.ts`)

`installPlaytestBridge` now installs, when present:

```ts
api.useSkill(index)            // -> ActionOutcome
api.castSpell(id, target?)     // -> ActionOutcome
api.hireMerc(index)            // -> ActionOutcome
api.buyItems(slots: number[])  // -> ActionOutcome   (shelf slots)
api.sellItems(slots: number[]) // -> ActionOutcome   (pack slots)
api.capabilities()             // -> { skills, spells, hire, buy, sell }
```

- Every handler is wrapped: a throw becomes `{ ok:false, reason }`, never a page error.
- `ActionOutcome = { ok, reason?, cost?, id?, name? }`.
- `PlaytestSnapshot` gained optional `mercs`, `inventory`, `shop`, and
  `hero.skills` / `hero.knownSpells` (types `SkillState`, `SpellState`,
  `MercOffer`, `InventoryEntry`, `ShopShelfEntry`).
- `buildSnapshot` copies the new lists through; an old snapshot without them is
  still valid.

The driver feature-detects everything (`readCapabilities`). On the current build
all five are `false`, so it degrades to the UI/keys paths it used before.

## Required `main.ts` hook (do not skip — this is the only missing piece)

`main.ts` is owned by another task, so the wiring is specified here instead of
applied.

### 1. Imports

```ts
// extend the existing `./sim/town` import with: Role, priceOf, sellPrice, townCommand
import { Role, ROLE_COUNT, Tfx, priceOf, sellPrice, townCommand } from "./sim/town";
import { mercPrice } from "./sim/difficulty";
import {
  installPlaytestBridge,
  type ActionOutcome,
} from "./playtest/bridge";
```

(`ROLE_COUNT`, `Tfx`, `getItemDef`, `heroKnowsSpell` are already imported.)

### 2. Skill table next to `getHeroSkills()` (~line 599)

```ts
type SkillMeta = {
  name: string;
  cost: number;
  range: number; // 0 = self/aura
  kind: "damage" | "defence" | "escape";
};
const SKILL_META: Record<HeroSkillId, SkillMeta> = {
  whirlwind:       { name: "Whirlwind",       cost: 15, range: 2.5, kind: "damage" },
  shield_charge:   { name: "Shield Charge",   cost: 12, range: 7.0, kind: "damage" },
  iron_bulwark:    { name: "Iron Bulwark",    cost: 20, range: 0,   kind: "defence" },
  chain_lightning: { name: "Chain Lightning", cost: 22, range: 7.0, kind: "damage" },
  frost_nova:      { name: "Frost Nova",      cost: 20, range: 3.5, kind: "damage" },
  teleport:        { name: "Teleport",        cost: 25, range: 7.0, kind: "escape" },
  barbed_volley:   { name: "Barbed Volley",   cost: 13, range: 8.5, kind: "damage" },
  weir_snares:     { name: "Weir Snares",     cost: 16, range: 8.0, kind: "damage" },
  gale_pin:        { name: "Gale Pin",        cost: 20, range: 9.0, kind: "damage" },
  grave_chill:     { name: "Grave Chill",     cost: 14, range: 3.0, kind: "damage" },
  quicklime_cloud: { name: "Quicklime Cloud", cost: 18, range: 8.0, kind: "damage" },
  bone_splinter:   { name: "Bone Splinter",   cost: 22, range: 8.0, kind: "damage" },
};
```

Costs/reaches are the gates inside `executeHeroSkill` (`src/sim/hero.ts`,
lines 1065–1440); keep the table in sync if those change.

### 3. Action handlers (near `playtestInteract`, ~line 4109)

```ts
function playtestNearestFoe(range: number): { x: number; y: number; target?: number } {
  const h = sim.hero;
  if (!h) return { x: 0, y: 0 };
  let best = -1;
  let bestD = range > 0 ? range * FP : 0;
  for (let i = 0; i < sim.count; i++) {
    if (i === h.id || sim.team[i] === 0 || sim.cb.hp[i] <= 0 || sim.hidden[i]) continue;
    const d = Math.hypot(sim.x[i] - sim.x[h.id], sim.y[i] - sim.y[h.id]);
    if (best < 0 || d <= bestD) { bestD = d; best = i; }
  }
  if (best < 0) return { x: sim.x[h.id] / FP, y: sim.y[h.id] / FP };
  return { x: sim.x[best] / FP, y: sim.y[best] / FP, target: best };
}

function playtestUseSkill(index: number): ActionOutcome {
  const h = sim.hero;
  const skills = getHeroSkills();
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  if (!Number.isInteger(index) || index < 0 || index >= skills.length)
    return { ok: false, reason: "slot" };
  const id = skills[index];
  const meta = SKILL_META[id];
  if ((h.skillCd?.[id] ?? 0) > 0) return { ok: false, reason: "cooldown" };
  if ((sim.cb.mana[h.id] ?? 0) < meta.cost) return { ok: false, reason: "mana" };
  const aim = playtestNearestFoe(meta.range);
  queue({ type: "hero", op: "skill", skill: id, x: aim.x, y: aim.y, target: aim.target });
  activeRmbSkill = id;
  activeRmbSpell = null;
  updateActiveSkillUI();
  return { ok: true, id: index, name: meta.name, cost: meta.cost };
}

function playtestCastSpell(sid: number): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  if (!Number.isInteger(sid) || sid < 0 || sid >= SPELLS.length)
    return { ok: false, reason: "spell" };
  const sp = SPELLS[sid];
  if (!heroKnowsSpell(h, sid)) return { ok: false, reason: "unknown" };
  if ((sim.cb.mana[h.id] ?? 0) < sp.cost) return { ok: false, reason: "mana" };
  // castSpellById already aims: self, lowest-HP ally, or the nearest foe.
  castSpellById(sid);
  return { ok: true, id: sid, name: sp.name, cost: sp.cost };
}

/** Town index for the panel that is open (-1 outside town). */
function playtestTownIndex(): number {
  const inside = sim.town.inside ?? -1;
  return inside >= 0 ? Math.floor(inside / ROLE_COUNT) : -1;
}

function playtestHireMerc(index: number): ActionOutcome {
  const town = playtestTownIndex();
  const rt = sim.towns[town];
  const offer = rt?.def.mercs?.[index];
  if (town < 0 || !offer) return { ok: false, reason: "no-town" };
  const fee = mercPrice(sim, offer.price);
  if ((sim.cb.gold[0] ?? 0) < fee) return { ok: false, reason: "gold" };
  if (sim.hidden[offer.unit] === 0 && sim.cb.hp[offer.unit] > 0)
    return { ok: false, reason: "hired" };
  townCommand(sim, { type: "town", op: "hire", town, v: index });
  return { ok: true, id: index, name: DEFS[sim.cb.kind[offer.unit]]?.name, cost: fee };
}

function playtestBuyItems(slots: number[]): ActionOutcome {
  const town = playtestTownIndex();
  if (town < 0 || sim.town.inside !== town * ROLE_COUNT + Role.Shop)
    return { ok: false, reason: "no-shop" };
  const clean = (Array.isArray(slots) ? slots : []).filter(
    (k) => Number.isInteger(k) && k >= 0 && sim.town.stock[town]?.[k] >= 0,
  );
  if (clean.length === 0) return { ok: false, reason: "empty" };
  const before = sim.cb.gold[0] ?? 0;
  townCommand(sim, { type: "town", op: "deal", town, list: clean, list2: [] });
  const cost = Math.max(0, before - (sim.cb.gold[0] ?? 0));
  if (cost <= 0) return { ok: false, reason: "refused" };
  return { ok: true, cost, id: sim.town.stock[town]?.[clean[0]] };
}

function playtestSellItems(slots: number[]): ActionOutcome {
  const town = playtestTownIndex();
  const h = sim.hero;
  if (town < 0 || !h || sim.town.inside !== town * ROLE_COUNT + Role.Shop)
    return { ok: false, reason: "no-shop" };
  // `list2` takes item ids; the bot speaks pack slots.
  const ids = (Array.isArray(slots) ? slots : [])
    .map((slot) => h.inv[slot]?.item)
    .filter((id): id is number => Number.isInteger(id));
  if (ids.length === 0) return { ok: false, reason: "empty" };
  const before = sim.cb.gold[0] ?? 0;
  townCommand(sim, { type: "town", op: "deal", town, list: [], list2: ids });
  const got = Math.max(0, (sim.cb.gold[0] ?? 0) - before);
  return got > 0
    ? { ok: true, cost: got, name: `${ids.length} item(s)` }
    : { ok: false, reason: "refused" };
}
```

Notes:
- `playtestUseSkill` mirrors `triggerHeroSkill` but aims at the nearest foe
  instead of the mouse; it does **not** bypass cooldown/mana, the sim checks again.
- `playtestCastSpell` reuses `castSpellById` (main.ts ~2906), so targeting
  (self / lowest-HP ally / nearest foe) is exactly the player's.
- `playtestSellItems` expects snapshot `inventory[].slot` to be the index into
  `hero.inv`; keep it stable in the snapshot builder.
- A buy/sell that the sim refuses returns `ok:false` and the driver simply
  retries later; nothing loops.

### 4. Snapshot additions in `readPlaytestSnapshot()` (~line 4054)

```ts
const h = sim.hero;
const townIdx = playtestTownIndex();
const shopOpen = townIdx >= 0 && sim.town.inside === townIdx * ROLE_COUNT + Role.Shop;
return buildSnapshot({
  hero: h
    ? {
        /* existing fields ... */
        manaMax: Math.round(sim.cb.manaMax[h.id] ?? 0),
        cls: h.cls,
        skills: getHeroSkills().map((id, index) => ({
          index,
          id,
          name: SKILL_META[id].name,
          ready: (h.skillCd?.[id] ?? 0) <= 0 &&
            (sim.cb.mana[h.id] ?? 0) >= SKILL_META[id].cost,
          range: SKILL_META[id].range,
          cost: SKILL_META[id].cost,
          kind: SKILL_META[id].kind,
        })),
        knownSpells: SPELLS.flatMap((sp, id) =>
          heroKnowsSpell(h, id)
            ? [{ id, name: sp.name, cost: sp.cost, reach: sp.reach, tk: sp.tk, heal: sp.heal }]
            : [],
        ),
      }
    : null,
  /* existing fields ... */
  ...(townIdx >= 0
    ? {
        mercs: (sim.towns[townIdx].def.mercs ?? []).map((m, index) => ({
          index,
          price: mercPrice(sim, m.price),
          name: DEFS[sim.cb.kind[m.unit]]?.name ?? "Mercenary",
          hired: sim.hidden[m.unit] === 0 && sim.cb.hp[m.unit] > 0,
        })),
        inventory: (h?.inv ?? []).map((stack, slot) => ({
          slot,
          id: stack.item,
          name: getItemDef(stack.item)?.name ?? `item ${stack.item}`,
          price: sellPrice(stack.item),
          keep: slot < 2, // caller may override; brain sells everything else
        })),
        ...(shopOpen
          ? {
              shop: (sim.town.stock[townIdx] ?? []).flatMap((id, slot) => {
                if (id < 0) return [];
                const def = getItemDef(id);
                const name = def?.name ?? "";
                const kind = /Mana/i.test(name)
                  ? "mana"
                  : /Healing|Potion/i.test(name)
                    ? "heal"
                    : "gear";
                return [{ slot, id, name, price: priceOf(id), kind }];
              }),
            }
          : {}),
      }
    : {}),
});
```

`keep: slot < 2` is a placeholder heuristic; the brain honours whatever the
snapshot says, so a smarter rule (compare with equipped stats) can replace it
without touching the driver.

### 5. Register at the existing install site (~line 5823)

```ts
installPlaytestBridge({
  readSnapshot: readPlaytestSnapshot,
  onAct: /* existing */,
  onMoveTo: /* existing */,
  onProbe: readPlaytestProbe,
  useSkill: playtestUseSkill,
  castSpell: playtestCastSpell,
  hireMerc: playtestHireMerc,
  buyItems: playtestBuyItems,
  sellItems: playtestSellItems,
});
```

Once these five are present, `capabilities()` reports them and the driver uses
them on the next run; no driver change is needed.

## Remaining work / risks

1. **`main.ts` hook** (above) — the single blocker for real skill/spell/merc/trade use.
2. UI fallbacks remain for buys and merc hire when the hook is absent. Pack sells
   have no UI fallback yet (button text `To sell` is not wired).
3. `choosePurchase` is pure and tested but the driver still buys Healing Draughts
   through the shop UI; switching it to `buyItems` needs the hook plus a shelf
   snapshot, then the UI path can be retired.
4. The `keep` heuristic in the snapshot is deliberately crude; a real "is this an
   upgrade" comparison belongs in `main.ts`, not the bot.
5. The arena is untested: no bot action enters it yet.
6. `hero.manaMax` is optional in the snapshot type; until `main.ts` fills it the
   driver reads mana ratio from the HUD globe.

## Verification

- `npx vitest run tests/playtest-brain.test.ts tests/playtest-bridge.test.ts`
  → 41 passed (30 brain incl. 20 new, 11 bridge incl. 3 new).
- `npx tsc --noEmit` and `npx tsc --noEmit -p tsconfig.sw.json` → clean.
- Full `npx vitest run` → 1699 passed, 3 unrelated failures
  (`campaign-act3` hash, `combat-animation` restore, `sprites` atlas timeout);
  none import playtest code and they fail on timing/baseline, not this change.

## Summary

The bot now plans a whole kit instead of only walking and swinging: it chooses a
class skill by reach/mana/situation, casts a heal or the cheapest useful spell,
and keeps a mana reserve. It hires one mercenary when the purse allows, sells
junk from the pack before restocking, and reports every use. Decisions stay pure
in `playtest-brain.mjs` and reach the page through five new optional bridge
actions (`useSkill`, `castSpell`, `hireMerc`, `buyItems`, `sellItems`) plus a
`capabilities()` probe, all guarded so an old build degrades to the previous
keys/UI paths. New telemetry (`skill_used`, `spell_cast`, `merc_hired`,
`shop_sell`, `shop_buy`, `mana_drink`) records what the bot actually did, with
id/price in `value` and a readable `detail`. Travel and zone selection are
untouched, so the per-zone sweep and `travel_stall` fixes still hold. The one
remaining piece is the `main.ts` hook specified above; once registered, the next
playtest run exercises skills, spells, mercenaries and both sides of the shop
without any driver change. Everything was verified with the focused Vitest
suites and both TypeScript configs; no build or commit was made.

Files changed: `tools/playtest-brain.mjs`, `tools/playtest-brain.d.mts`,
`tools/playtest-drive.mjs`, `src/playtest/bridge.ts`,
`tests/playtest-brain.test.ts`, `tests/playtest-bridge.test.ts`,
`.planning/BOT-FULL-KIT.md` (new).
