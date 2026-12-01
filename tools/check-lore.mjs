// plan-14 area 6: Act I chronicle <-> game data cross-check.
// Pulls proper names (bold) and item-like titles (italic, Title Case) out of the chronicle and
// verifies each appears in the game data. Usage: node tools/check-lore.mjs [chronicle.md] [--strict]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const chroniclePath = process.argv.find((a, i) => i > 1 && a.endsWith('.md')) ?? resolve(root, '..', 'ACT-1-COMPLETE-CHRONICLE.md');
const strict = process.argv.includes('--strict');
if (!existsSync(chroniclePath)) { console.error('chronicle not found: ' + chroniclePath); process.exit(2); }

// Names that are section labels or generic phrases, not data entities.
const IGNORE = new Set(['ACT I COMPLETE']);
const text = readFileSync(chroniclePath, 'utf8');
const names = new Set();
for (const m of text.matchAll(/\*\*([A-Z][A-Za-z'’ -]{3,40})\*\*/g)) names.add(m[1].trim());
for (const m of text.matchAll(/(?<![*\w])\*([A-Z][A-Za-z'’]+(?: [A-Za-z'’]+){1,4})\*(?![*\w])/g)) names.add(m[1].trim());
for (const n of IGNORE) names.delete(n);

const norm = (s) => s.toLowerCase().replace(/[’`]/g, "'");
let corpus = '';
function walk(dir) {
  for (const f of readdirSync(dir)) {
    if (f === 'node_modules' || f === 'dist' || f.startsWith('.')) continue;
    const p = join(dir, f);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(json|ts)$/.test(f) && st.size < 8_000_000) corpus += '\n' + readFileSync(p, 'utf8');
  }
}
walk(resolve(root, 'src'));
walk(resolve(root, 'public', 'data'));
corpus = norm(corpus);

const missing = [...names].filter((n) => !corpus.includes(norm(n)));
console.log(`lore check: ${names.size} names/items from chronicle, ${missing.length} not found in data`);
for (const n of missing) console.log('  MISSING: ' + n);
process.exit(strict && missing.length ? 1 : 0);
