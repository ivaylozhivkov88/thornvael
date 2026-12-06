/**
 * Generates `.planning/DROP-RATES.md` from the shipped drop code.
 *
 * Run: `node tools/drop-table.mjs`
 *
 * The TypeScript sim is loaded through Vite's SSR loader (no extra dependency, works offline),
 * so the percentages in the document are the ones the game actually rolls.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { RANKS, RANK_LABELS, TRASH_DROP_CHANCE, rankOdds } from './drop-model.mjs';

const MF_STEPS = [0, 100, 300, 500];
const KILLS = 100_000;

function field(w, h) {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

const pct = (v, digits = 3) => `${(v * 100).toFixed(digits)}%`;
const num = (v, digits = 3) => v.toFixed(digits);
const pad = (v, n) => String(v).padEnd(n);

async function main() {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const hero = await server.ssrLoadModule('/src/sim/hero.ts');
    const { Sim } = await server.ssrLoadModule('/src/sim/sim.ts');
    const { Kind } = await server.ssrLoadModule('/src/sim/combat.ts');
    const su = await server.ssrLoadModule('/src/sim/super-uniques.ts');
    const items = await server.ssrLoadModule('/src/sim/items.ts');
    const { installData } = await server.ssrLoadModule('/src/sim/data.ts');

    // The sim expects the real item table installed before it can resolve drop ids.
    const readJson = (name) =>
      JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'));
    installData({
      items: readJson('items'),
      spells: readJson('spells'),
      monsters: readJson('monsters'),
    });

    /** One enemy setup per rank; `target` is the corpse we roll. */
    function makeSim(rank, seed) {
      const foes =
        rank === 'normal'
          ? [{ kind: Kind.Gnoll, bossMods: [] }]
          : rank === 'champion'
            ? [{ kind: Kind.Gnoll, bossMods: ['extra_fast'] }]
            : rank === 'elite'
              ? [{ kind: Kind.Golem, bossMods: ['fire_enchanted', 'stone_skin'] }]
              : rank === 'boss'
                ? [{ kind: Kind.Golem, bossMods: ['boss'] }]
                : [
                    { kind: Kind.Golem, bossMods: [] },
                    { kind: Kind.Gnoll, bossMods: [] },
                  ];
      const sim = new Sim(
        field(48, 36),
        seed,
        [0, ...foes.map(() => 1)],
        {
          kinds: [Kind.Hero, ...foes.map((f) => f.kind)],
          tiers: [1, ...foes.map(() => 3)],
          bossMods: [[], ...foes.map((f) => f.bossMods)],
          combat: true,
        },
      );
      sim.place(0, 5, 5);
      foes.forEach((_, i) => sim.place(i + 1, 12 + i * 2, 10));
      hero.createHero(sim, 0, 0, false, 1);
      let target = 1;
      if (rank === 'superUnique' || rank === 'minion') {
        const def = su.getSuperUniquesForAct(1)[0];
        const spawned = su.spawnSuperUniqueInPack(sim, [1, 2], def.id);
        if (!spawned) throw new Error(`could not spawn ${rank}`);
        target = rank === 'superUnique' ? spawned.leaderId : spawned.retinueIds[0];
      }
      return { sim, target };
    }

    function simulate(rank, mf) {
      const { sim, target } = makeSim(rank, 987_654 + RANKS.indexOf(rank));
      sim.hero.mf = mf;
      const cb = sim.cb;
      const counts = {
        kills: KILLS,
        zero: 0,
        itemBags: 0,
        potions: 0,
        gold: 0,
        maxDrops: 0,
        quality: { unique: 0, set: 0, rare: 0, magic: 0, normal: 0 },
      };
      for (let k = 0; k < KILLS; k++) {
        for (let b = 0; b < cb.bI.length; b++) {
          if (cb.bI[b]) {
            const id = cb.bI[b] - 1;
            if (id >= items.DYNAMIC_ITEM_OFFSET) sim.destroyItemInstance(id);
            cb.bI[b] = 0;
          }
        }
        cb.sG.fill(0);
        hero.dropLoot(sim, target);

        let bags = 0;
        let potions = 0;
        let gold = 0;
        for (let b = 0; b < cb.bI.length; b++) {
          if (!cb.bI[b]) continue;
          bags += 1;
          const id = cb.bI[b] - 1;
          const base = items.getItemDef(id);
          if (base?.kind === items.Ik.Potion) {
            potions += 1;
            continue;
          }
          const inst = sim.instances.get(id);
          const quality = inst?.quality ?? base?.rarity ?? 'normal';
          counts.quality[quality] = (counts.quality[quality] ?? 0) + 1;
        }
        for (let s = 0; s < cb.sG.length; s++) if (cb.sG[s] > 0) gold += 1;
        counts.itemBags += bags - potions;
        counts.potions += potions;
        counts.gold += gold;
        counts.maxDrops = Math.max(counts.maxDrops, bags + gold);
        if (bags + gold === 0) counts.zero += 1;
      }
      return counts;
    }

    const lines = [];
    lines.push('# Generated drop rates');
    lines.push('');
    lines.push(
      '> Generated by `node tools/drop-table.mjs` from `src/sim/hero.ts`. Do not edit by hand;',
    );
    lines.push(
      '> re-run the tool after any drop-rule change. Classic ARPG treasure-class model, Normal difficulty, tier parity.',
    );
    lines.push('');
    lines.push('## How to read this');
    lines.push('');
    lines.push(
      `- **Ordinary / minion** reference rows use a 37.5% drop chance (62.5% NoDrop), the classic TC1 at Normal. Authored families carry their own NoDrop (20–85% drop chance); the wiki calculator shows each family's live value.`,
    );
    lines.push(
      '- **Champion / elite / Super-Unique / boss** never drop nothing: their treasure class always rolls.',
    );
    lines.push(
      '- Quality is a second roll (unique → set → rare → magic), so the quality columns are conditional on a drop and add up with **Nothing** to 100%.',
    );
    lines.push(
      '- Magic Find uses the classic diminishing returns: unique factor 250, set 500, rare 600, magic uncapped.',
    );
    lines.push('- At most 6 item/potion/gold drops per kill (classic cap).');
    lines.push('');

    lines.push('## Per-rank odds (exact, tier parity)');
    lines.push('');
    for (const rank of RANKS) {
      lines.push(`### ${RANK_LABELS[rank]}`);
      lines.push('');
      lines.push(
        '| MF | Nothing | Unique | Set | Rare | Magic | Normal | Potions/kill | Gold/kill | Items/kill |',
      );
      lines.push('| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
      for (const mf of MF_STEPS) {
        const o = rankOdds(hero, rank, mf);
        lines.push(
          `| ${mf} | ${pct(o.nothing)} | ${pct(o.unique, 4)} | ${pct(o.set, 4)} | ${pct(o.rare, 3)} | ${pct(o.magic, 3)} | ${pct(o.normal, 2)} | ${num(o.potionsPerKill, 1)} | ${num(o.goldPerKill, 1)} | ${num(o.itemsPerKill, 3)} |`,
        );
      }
      lines.push('');
    }

    lines.push(`## ${KILLS.toLocaleString('en-US')} simulated kills per rank`);
    lines.push('');
    lines.push('Measured by calling the real `dropLoot()` on a live `Sim`:');
    lines.push('');
    lines.push(
      '- **Item bags** exclude potions; **potions** include both the guaranteed rank potions and random potion rolls from item picks.',
    );
    lines.push(
      '- **Magic** includes the champion/boss relic roll that turns a normal pick into a rune or gem, so it reads higher than the pre-roll quality odds above.',
    );
    lines.push('');
    lines.push('');
    lines.push(
      '| Rank | Nothing | Item bags/kill | Potions/kill | Gold piles/kill | Max drops | Unique | Set | Rare | Magic | Normal |',
    );
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
    const measured = {};
    for (const rank of RANKS) {
      const c = simulate(rank, 0);
      measured[rank] = c;
      const itemsTotal =
        c.quality.unique + c.quality.set + c.quality.rare + c.quality.magic + c.quality.normal || 1;
      lines.push(
        `| ${rank} | ${pct(c.zero / c.kills, 2)} | ${num(c.itemBags / c.kills)} | ${num(c.potions / c.kills)} | ${num(c.gold / c.kills)} | ${c.maxDrops} | ${pct(c.quality.unique / itemsTotal, 3)} | ${pct(c.quality.set / itemsTotal, 3)} | ${pct(c.quality.rare / itemsTotal, 2)} | ${pct(c.quality.magic / itemsTotal, 2)} | ${pct(c.quality.normal / itemsTotal, 2)} |`,
      );
    }
    lines.push('');
    lines.push('## Acceptance checks');
    lines.push('');
    const trash = measured.normal;
    lines.push(
      `- Ordinary monsters: nothing ${pct(trash.zero / trash.kills, 2)} (37.5% model reference is 62.5% NoDrop; live families vary), ${num(trash.itemBags / trash.kills)} items and ${num(trash.potions / trash.kills)} potions per kill.`,
    );
    for (const rank of ['champion', 'elite', 'superUnique', 'boss']) {
      const c = measured[rank];
      lines.push(
        `- ${RANK_LABELS[rank]}: ${c.zero === 0 ? 'never nothing' : `**${pct(c.zero / c.kills, 3)} empty kills**`}, ${num(c.potions / c.kills, 2)} potions/kill, max ${c.maxDrops} drops (cap 6).`,
      );
    }
    lines.push('');
    lines.push('---');
    lines.push('');
    lines.push('Generated from the same code the playtest client runs; the wiki calculator imports these functions too.');
    lines.push('');

    writeFileSync('.planning/DROP-RATES.md', lines.join('\n'), 'utf8');

    // Console summary for the terminal (the file above is the deliverable).
    for (const rank of RANKS) {
      const o = rankOdds(hero, rank, 0);
      const c = measured[rank];
      console.log(
        `${pad(rank, 12)} nothing ${pad(pct(o.nothing, 2), 8)} unique ${pad(pct(o.unique, 4), 8)} items/kill ${num(c.itemBags / c.kills)} potions/kill ${num(c.potions / c.kills, 2)} max ${c.maxDrops}`,
      );
    }
    console.log('Wrote .planning/DROP-RATES.md');
  } finally {
    await server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
