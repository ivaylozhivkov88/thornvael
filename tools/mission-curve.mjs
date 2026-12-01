// plan-14 item 4.1: per-mission reward / enemy table for Act I (m01-m11) -> CSV on stdout or --out file.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const dir = resolve(import.meta.dirname, '..', 'src', 'missions');
const EARLY = { 1: 'blood-at-the-ford', 2: 'whispers-in-the-fen', 3: 'nightfall-at-ravenwatch', 4: 'the-sunken-sanctum' };
const last = Number(process.argv.find((a) => a.startsWith('--to='))?.slice(5) ?? 11);
const out = process.argv.find((a) => a.startsWith('--out='))?.slice(6);
const rows = [['mission', 'name', 'w', 'h', 'enemy_units', 'neutral_units', 'gold_scripted', 'items_scripted', 'xp_scripted']];
for (let n = 1; n <= last; n++) {
  const f = EARLY[n] ? `${EARLY[n]}.map.json` : readdirSync(dir).find((x) => x.startsWith(`m${String(n).padStart(2, '0')}-`) && x.endsWith('.map.json'));
  const m = JSON.parse(readFileSync(resolve(dir, f), 'utf8'));
  let gold = 0, items = 0, xp = 0;
  for (const t of m.triggers ?? []) for (const a of t.acts ?? []) {
    if (a.k === 'giveMoney') gold += a.a[1]; else if (a.k === 'dropGold') gold += a.a[2];
    else if (a.k === 'addItem' || a.k === 'giveItem') items++; else if (a.k === 'giveXp') xp += a.a[1];
  }
  const u = m.units ?? [];
  rows.push([`m${String(n).padStart(2, '0')}`, m.name, m.w, m.h, u.filter((x) => x.team === 1).length, u.filter((x) => x.team === 2).length, gold, items, xp]);
}
const csv = rows.map((r) => r.map((c) => (String(c).includes(',') ? `"${c}"` : c)).join(',')).join('\n') + '\n';
if (out) writeFileSync(resolve(out), csv); else process.stdout.write(csv);
