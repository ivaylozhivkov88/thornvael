/**
 * Generates `public/wiki/drop-calculator.html` from the shipped drop code.
 *
 * Run: `node tools/drop-calculator.mjs`
 *
 * Every percentage on the page comes from `src/sim/hero.ts` through `tools/drop-model.mjs`
 * (the same functions `tools/drop-table.mjs` writes into `.planning/DROP-RATES.md`), and the
 * enemy list comes from the authored map, so the page needs no network and no dependencies.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { RANKS, RANK_LABELS, TRASH_DROP_CHANCE, rankOdds, trashDropChance } from './drop-model.mjs';

const MF_STEPS = [0, 100, 300, 500];
const TIERS = [1, 2, 3, 4, 5];

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const round = (v, d = 4) => Number((v * 100).toFixed(d));

function titleCase(id) {
  return id
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

async function main() {
  const map = JSON.parse(
    readFileSync('src/worlds/act1-world.map.json', 'utf8'),
  );

  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const hero = await server.ssrLoadModule('/src/sim/hero.ts');
    const su = await server.ssrLoadModule('/src/sim/super-uniques.ts');
    const affixes = await server.ssrLoadModule('/src/sim/affixes.ts');
    const items = await server.ssrLoadModule('/src/sim/items.ts');

    /** Mirrors `getMonsterRank` for authored map units (minions only exist at runtime). */
    const rankOf = (unit) => {
      if (su.getSuperUniqueById(unit.family)) return 'superUnique';
      const mods = unit.bossMods ?? [];
      if (mods.includes('boss')) return 'boss';
      if (mods.includes('champion') || mods.length === 1) return 'champion';
      if (mods.length >= 2) return 'elite';
      return 'normal';
    };
    const zoneOf = (unit) =>
      map.zones.find(
        (z) =>
          unit.x >= z.x &&
          unit.x < z.x + z.w &&
          unit.y >= z.y &&
          unit.y < z.y + z.h,
      );

    const byKey = new Map();
    for (const unit of map.units) {
      if (unit.team !== 1 || !unit.family) continue;
      const rank = rankOf(unit);
      const tier = unit.tier ?? 3;
      const zone = zoneOf(unit);
      const key = `${unit.family}|${rank}|${tier}`;
      if (!byKey.has(key)) {
        byKey.set(key, {
          family: unit.family,
          name: titleCase(unit.family),
          rank,
          tier,
          kind: unit.kind,
          zone: zone?.name ?? 'Act I',
          zoneId: zone?.id ?? '',
        });
      }
    }
    const enemies = [...byKey.values()].sort(
      (a, b) =>
        a.tier - b.tier || a.name.localeCompare(b.name) || a.rank.localeCompare(b.rank),
    );
    // Ranks that only exist at runtime (act bosses, Super-Unique retinue) still get an honest
    // generic row: the odds below are the real ones, they just have no authored spawn point.
    for (const rank of RANKS) {
      if (!enemies.some((e) => e.rank === rank)) {
        enemies.push({
          family: `__${rank}`,
          name: `${RANK_LABELS[rank]} (generic)`,
          rank,
          tier: 3,
          zone: 'Any Act I zone',
          zoneId: '',
          generic: true,
          kind: 0,
        });
      }
    }

    const drops = {};
    for (const rank of RANKS) {
      drops[rank] = {};
      for (const tier of TIERS) {
        drops[rank][tier] = {};
        for (const mf of MF_STEPS) {
          const o = rankOdds(hero, rank, mf, tier);
          drops[rank][tier][mf] = {
            nothing: round(o.nothing),
            unique: round(o.unique),
            set: round(o.set),
            rare: round(o.rare),
            magic: round(o.magic),
            normal: round(o.normal),
            potions: o.potionsPerKill,
            gold: o.goldPerKill,
            items: Number(o.itemsPerKill.toFixed(3)),
          };
        }
      }
    }

    /**
     * The page shows the live NoDrop of the selected family (authored kinds differ), while the
     * rank reference above keeps the 37.5% model used in `.planning/DROP-RATES.md`.
     */
    const enemyDrops = {};
    for (const e of enemies) {
      const chance =
        e.rank === 'normal' || e.rank === 'minion'
          ? trashDropChance(hero, items, e.kind)
          : 1;
      enemyDrops[`${e.family}|${e.rank}|${e.tier}`] = {
        dropChance: round(chance, 2),
        rows: {},
      };
      for (const mf of MF_STEPS) {
        const o = rankOdds(hero, e.rank, mf, e.tier, chance);
        enemyDrops[`${e.family}|${e.rank}|${e.tier}`].rows[mf] = {
          nothing: round(o.nothing),
          unique: round(o.unique),
          set: round(o.set),
          rare: round(o.rare),
          magic: round(o.magic),
          normal: round(o.normal),
          potions: o.potionsPerKill,
          gold: o.goldPerKill,
          items: Number(o.itemsPerKill.toFixed(3)),
        };
      }
    }

    const uniques = affixes.ALL_UNIQUE_ARTIFACTS.map((a) => ({
      name: a.name,
      slot: items.SLOT_NAMES[a.slot] ?? `Slot ${a.slot}`,
      tier: a.tier,
      cls: a.cls,
    })).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));

    const data = {
      ranks: RANKS,
      rankLabels: RANK_LABELS,
      mfSteps: MF_STEPS,
      tiers: TIERS,
      trashDropChance: TRASH_DROP_CHANCE,
      maxDrops: hero.MAX_DROPS_PER_KILL,
      drops,
      enemyDrops,
      enemies,
      uniques,
    };

    const slotOptions = [...new Set(uniques.map((u) => u.slot))].sort();

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Drop Calculator — Thornvael</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #0c0d10;
    --panel: #14161b;
    --panel2: #1b1e25;
    --edge: #2b2f3a;
    --text: #d8d5cc;
    --dim: #8d8a80;
    --gold: #d8b56a;
    --blood: #a63d40;
    --unique: #c8a04a;
    --set: #4fa46a;
    --rare: #d8c95a;
    --magic: #6a8fd8;
    --normal: #b9b6ad;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: radial-gradient(1200px 600px at 50% -10%, #191b22 0%, var(--bg) 60%);
    color: var(--text);
    font: 15px/1.5 "Segoe UI", system-ui, sans-serif;
    min-height: 100vh;
  }
  header {
    border-bottom: 1px solid var(--edge);
    padding: 28px 20px 20px;
    text-align: center;
    background: linear-gradient(180deg, #171a20, transparent);
  }
  h1 {
    margin: 0 0 6px;
    font: 600 26px/1.2 Georgia, "Times New Roman", serif;
    letter-spacing: .08em;
    color: var(--gold);
    text-transform: uppercase;
  }
  header p { margin: 0; color: var(--dim); font-size: 13px; }
  main { max-width: 1120px; margin: 0 auto; padding: 24px 20px 64px; }
  .panel {
    background: var(--panel);
    border: 1px solid var(--edge);
    border-radius: 6px;
    padding: 18px;
    margin-bottom: 22px;
  }
  label { display: block; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--dim); margin-bottom: 6px; }
  input, select {
    width: 100%;
    background: var(--panel2);
    color: var(--text);
    border: 1px solid var(--edge);
    border-radius: 4px;
    padding: 10px 12px;
    font: inherit;
  }
  input:focus, select:focus { outline: none; border-color: var(--gold); }
  .grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 18px; }
  .enemy-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .badge {
    border: 1px solid var(--edge);
    background: var(--panel2);
    border-radius: 999px;
    padding: 3px 10px;
    font-size: 12px;
    color: var(--dim);
  }
  .badge b { color: var(--text); font-weight: 600; }
  h2 {
    font: 600 18px/1.3 Georgia, serif;
    color: var(--gold);
    margin: 0 0 12px;
    letter-spacing: .04em;
  }
  h3 {
    font: 600 13px/1.3 "Segoe UI", sans-serif;
    color: var(--dim);
    text-transform: uppercase;
    letter-spacing: .1em;
    margin: 22px 0 10px;
  }
  table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
  th, td { padding: 8px 8px; border-bottom: 1px solid var(--edge); text-align: right; }
  th:first-child, td:first-child { text-align: left; }
  th { color: var(--dim); font-weight: 600; font-size: 12px; letter-spacing: .04em; }
  .q-unique { color: var(--unique); font-weight: 600; }
  .q-set { color: var(--set); font-weight: 600; }
  .q-rare { color: var(--rare); font-weight: 600; }
  .q-magic { color: var(--magic); font-weight: 600; }
  .q-normal { color: var(--normal); }
  .muted { color: var(--dim); }
  .uniques { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px; margin-top: 10px; }
  .card {
    background: var(--panel2);
    border: 1px solid var(--edge);
    border-left: 3px solid var(--unique);
    border-radius: 4px;
    padding: 8px 10px;
    font-size: 13px;
  }
  .card .meta { color: var(--dim); font-size: 11px; letter-spacing: .05em; text-transform: uppercase; }
  .note { color: var(--dim); font-size: 12px; margin-top: 14px; }
  .note code { color: var(--text); }
  .sum { font-size: 12px; color: var(--dim); margin-top: 8px; }
  @media (max-width: 760px) {
    .grid { grid-template-columns: 1fr; }
    th, td { padding: 7px 4px; font-size: 12px; }
  }
</style>
</head>
<body>
<header>
  <h1>Drop Calculator</h1>
  <p>Act I · classic treasure-class odds, straight from the game code</p>
</header>
<main>
  <section class="panel">
    <div class="grid">
      <div>
        <label for="search">Find an enemy</label>
        <input id="search" type="search" placeholder="Search family, zone, rank…" autocomplete="off">
      </div>
      <div>
        <label for="enemy">Enemy</label>
        <select id="enemy"></select>
      </div>
    </div>
    <div class="enemy-meta" id="meta"></div>
  </section>

  <section class="panel">
    <h2>Odds per kill by Magic Find</h2>
    <table>
      <thead>
        <tr>
          <th>MF</th><th>Nothing</th><th class="q-unique">Unique</th><th class="q-set">Set</th>
          <th class="q-rare">Rare</th><th class="q-magic">Magic</th><th class="q-normal">Normal</th>
          <th>Potions/kill</th><th>Gold/kill</th><th>Items/kill</th>
        </tr>
      </thead>
      <tbody id="rows"></tbody>
    </table>
    <div class="sum" id="sum"></div>
    <p class="note">
      Quality is rolled after a drop, so Nothing + Unique + Set + Rare + Magic + Normal is 100%.
      Champions, elites, Super-Uniques and bosses always roll (drop chance 100%); ordinary
      monsters and minions use their authored family NoDrop (20–85% in Act I, shown above), which
      is why the drop chance badge varies by enemy. Magic Find has diminishing returns on rare and
      better (factors 250 unique / 500 set / 600 rare, magic uncapped). At most
      ${hero.MAX_DROPS_PER_KILL} item, potion and gold drops per kill. The rank reference rows used
      by <code>.planning/DROP-RATES.md</code> assume the classic ${TRASH_DROP_CHANCE}% ordinary drop
      chance; the per-enemy table here uses the live value.
    </p>
  </section>

  <section class="panel">
    <h2>Possible unique items</h2>
    <div class="grid">
      <div>
        <label for="slot">Slot</label>
        <select id="slot">
          <option value="">All slots</option>
          ${slotOptions.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('\n          ')}
        </select>
      </div>
      <div>
        <label>Filter</label>
        <div class="badge" id="uniqueCount"></div>
      </div>
    </div>
    <div class="uniques" id="uniques"></div>
    <p class="note">
      Only uniques at or below the selected enemy's tier can drop. Tier parity
      (monster level = item level) is assumed for the odds above; a higher monster level than the
      item level lowers the divisor and improves the odds.
    </p>
  </section>
</main>
<script id="drop-data" type="application/json">${JSON.stringify(data).replaceAll('</', '<\\/')}</script>
<script>
(function () {
  'use strict';
  var DATA = JSON.parse(document.getElementById('drop-data').textContent);
  var search = document.getElementById('search');
  var enemySelect = document.getElementById('enemy');
  var meta = document.getElementById('meta');
  var rows = document.getElementById('rows');
  var sumEl = document.getElementById('sum');
  var slotSelect = document.getElementById('slot');
  var uniquesEl = document.getElementById('uniques');
  var uniqueCount = document.getElementById('uniqueCount');
  var current = DATA.enemies[0];

  function fmt(v, d) { return v.toFixed(d === undefined ? 2 : d) + '%'; }
  function fillEnemies() {
    var q = search.value.trim().toLowerCase();
    var list = DATA.enemies.filter(function (e) {
      if (!q) return true;
      return (e.name + ' ' + e.family + ' ' + e.zone + ' ' + e.rank + ' ' + e.tier).toLowerCase().indexOf(q) >= 0;
    });
    enemySelect.innerHTML = list.map(function (e) {
      return '<option value="' + e.family + '|' + e.rank + '|' + e.tier + '">' +
        e.name + ' · ' + DATA.rankLabels[e.rank] + ' · tier ' + e.tier + '</option>';
    }).join('');
    var key = current.family + '|' + current.rank + '|' + current.tier;
    var found = list.some(function (e) { return (e.family + '|' + e.rank + '|' + e.tier) === key; });
    if (!found && list.length) current = list[0];
    if (list.length) enemySelect.value = current.family + '|' + current.rank + '|' + current.tier;
    render();
  }
  function render() {
    var key = current.family + '|' + current.rank + '|' + current.tier;
    var entry = DATA.enemyDrops[key] || { dropChance: 100, rows: DATA.drops[current.rank][current.tier] };
    var row = entry.rows;
    meta.innerHTML =
      '<span class="badge"><b>' + current.name + '</b></span>' +
      '<span class="badge">' + DATA.rankLabels[current.rank] + '</span>' +
      '<span class="badge">Tier <b>' + current.tier + '</b></span>' +
      '<span class="badge">' + current.zone + '</span>' +
      '<span class="badge">Drop chance <b>' + entry.dropChance.toFixed(1) + '%</b></span>';
    rows.innerHTML = DATA.mfSteps.map(function (mf) {
      var r = row[mf];
      return '<tr><td>' + mf + '</td>' +
        '<td class="muted">' + fmt(r.nothing, 2) + '</td>' +
        '<td class="q-unique">' + fmt(r.unique, 4) + '</td>' +
        '<td class="q-set">' + fmt(r.set, 4) + '</td>' +
        '<td class="q-rare">' + fmt(r.rare, 3) + '</td>' +
        '<td class="q-magic">' + fmt(r.magic, 3) + '</td>' +
        '<td class="q-normal">' + fmt(r.normal, 2) + '</td>' +
        '<td>' + r.potions.toFixed(1) + '</td>' +
        '<td>' + r.gold.toFixed(1) + '</td>' +
        '<td>' + r.items.toFixed(3) + '</td></tr>';
    }).join('');
    var check = DATA.mfSteps.map(function (mf) {
      var r = row[mf];
      var total = r.nothing + r.unique + r.set + r.rare + r.magic + r.normal;
      return mf + ' MF → ' + total.toFixed(3) + '%';
    }).join(' · ');
    sumEl.textContent = 'Row check: ' + check + ' (rounding may leave ±0.01).';
    renderUniques();
  }
  function renderUniques() {
    var slot = slotSelect.value;
    var list = DATA.uniques.filter(function (u) {
      return u.tier <= current.tier && (!slot || u.slot === slot);
    });
    uniqueCount.textContent = list.length + ' unique' + (list.length === 1 ? '' : 's') + ' available';
    uniquesEl.innerHTML = list.map(function (u) {
      return '<div class="card"><div>' + u.name + '</div>' +
        '<div class="meta">' + u.slot + ' · tier ' + u.tier + '</div></div>';
    }).join('');
    if (!list.length) {
      uniquesEl.innerHTML = '<div class="note">No uniques at or below this tier for that slot.</div>';
    }
  }
  search.addEventListener('input', fillEnemies);
  enemySelect.addEventListener('change', function () {
    var parts = enemySelect.value.split('|');
    var match = DATA.enemies.find(function (e) {
      return e.family === parts[0] && e.rank === parts[1] && e.tier === Number(parts[2]);
    });
    if (match) current = match;
    render();
  });
  slotSelect.addEventListener('change', renderUniques);
  fillEnemies();
})();
</script>
</body>
</html>
`;

    mkdirSync('public/wiki', { recursive: true });
    writeFileSync('public/wiki/drop-calculator.html', html, 'utf8');
    console.log(
      `Wrote public/wiki/drop-calculator.html (${enemies.length} enemy entries, ${uniques.length} uniques)`,
    );
  } finally {
    await server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
