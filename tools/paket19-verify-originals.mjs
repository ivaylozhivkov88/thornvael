#!/usr/bin/env node
// Claim 0: verify Ivan's original paket19 files against docs/ivan-paket19/MANIFEST.md.
// Usage: node tools/paket19-verify-originals.mjs [originalsDir]
// Default dir: D:\downloads\_paket19-orig (never copied into the repo).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const originalsDir = process.argv[2] || 'D:\\downloads\\_paket19-orig';
const manifestPath = join(root, 'docs', 'ivan-paket19', 'MANIFEST.md');

const rows = new Map();
for (const line of readFileSync(manifestPath, 'utf8').split(/\r?\n/)) {
  if (!line.startsWith('| paket19-')) continue;
  const cells = line.split('|').map((c) => c.trim());
  // | file | origBytes | origSha | staging | stagingBytes | stagingSha | q |
  const file = cells[1];
  const bytes = Number(cells[2]);
  const sha = cells[3].replace(/`/g, '');
  const q = cells[7];
  if (!file || !sha) continue;
  rows.set(file, { bytes, sha, q });
}

const files = readdirSync(originalsDir).filter((f) => statSync(join(originalsDir, f)).isFile());
const counts = { '.webp': 0, '.md': 0, '.gif': 0 };
const mismatches = [];
const missing = [];
const extra = [];

for (const f of files) {
  const ext = f.slice(f.lastIndexOf('.'));
  if (ext in counts) counts[ext]++;
  else extra.push(f);
  const row = rows.get(f);
  if (!row) { missing.push(f); continue; }
  const buf = readFileSync(join(originalsDir, f));
  const sha = createHash('sha256').update(buf).digest('hex');
  if (buf.length !== row.bytes || sha !== row.sha) {
    mismatches.push({ file: f, gotBytes: buf.length, wantBytes: row.bytes, gotSha: sha, wantSha: row.sha });
  }
}
for (const f of rows.keys()) {
  if (!files.includes(f)) missing.push(`MISSING-IN-DIR:${f}`);
}

const ok = files.length === rows.size && mismatches.length === 0 && missing.length === 0 && extra.length === 0;
console.log(JSON.stringify({
  originalsDir,
  manifestRows: rows.size,
  checked: files.length,
  counts,
  ok,
  mismatches,
  missing,
  extra,
}, null, 2));
process.exit(ok ? 0 : 1);
