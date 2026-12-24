#!/usr/bin/env node
// Claim 0: verify Ivan's original paket20 files against the manifest in paket20-049.md.
// Usage: node tools/paket20-002-verify-originals.mjs [originalsDir]
// Default dir: D:\downloads\_paket20-orig (never copied into the repo).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const originalsDir = process.argv[2] || 'D:\\downloads\\_paket20-orig';
const manifestName = 'paket20-049.md';
const manifestPath = join(originalsDir, manifestName);

const manifestText = readFileSync(manifestPath, 'utf8');
const rows = new Map();
for (const line of manifestText.split(/\r?\n/)) {
  if (!line.startsWith('| paket20-')) continue;
  const cells = line.split('|').map((c) => c.trim());
  const file = cells[1];
  const bytes = Number(cells[2]);
  const sha = (cells[3] || '').replace(/`/g, '');
  if (!file || !Number.isFinite(bytes) || !/^[0-9a-f]{64}$/.test(sha)) continue;
  rows.set(file, { bytes, sha });
}

const files = readdirSync(originalsDir)
  .filter((f) => statSync(join(originalsDir, f)).isFile())
  .sort();
const counts = { '.webp': 0, '.gif': 0, '.md': 0, '.jpg': 0 };
const mismatches = [];
const missing = [];
const extra = [];
const unlisted = [];
let matched = 0;

for (const f of files) {
  const ext = f.slice(f.lastIndexOf('.'));
  if (ext in counts) counts[ext]++;
  else extra.push(f);
  if (f === manifestName) continue;
  const row = rows.get(f);
  if (!row) {
    unlisted.push(f);
    extra.push(f);
    continue;
  }
  const buf = readFileSync(join(originalsDir, f));
  const sha = createHash('sha256').update(buf).digest('hex');
  if (buf.length !== row.bytes || sha !== row.sha) {
    mismatches.push({ file: f, gotBytes: buf.length, wantBytes: row.bytes, gotSha: sha, wantSha: row.sha });
  } else {
    matched++;
  }
}
for (const f of rows.keys()) {
  if (!existsSync(join(originalsDir, f))) missing.push(f);
}

const manifestSha = createHash('sha256').update(manifestText, 'utf8').digest('hex');
const manifestBytes = readFileSync(manifestPath).length;
const manifestPresent = existsSync(manifestPath);
// The manifest cannot contain its own SHA; it is counted as present/verified by name + byte size.
const totalFiles = files.length;
const verified = matched + (manifestPresent ? 1 : 0);
const ok =
  rows.size === 250 &&
  manifestPresent &&
  matched === rows.size &&
  matched === totalFiles - 1 &&
  mismatches.length === 0 &&
  missing.length === 0 &&
  extra.length === 0 &&
  counts['.webp'] === 114 &&
  counts['.gif'] === 76 &&
  counts['.md'] === 49 &&
  counts['.jpg'] === 12;

console.log(
  JSON.stringify(
    {
      originalsDir,
      manifest: { file: manifestName, bytes: manifestBytes, sha256: manifestSha, listedRows: rows.size },
      totalFiles,
      verified,
      listedMatched: matched,
      counts,
      ok,
      mismatches,
      missing,
      unlisted,
      extra,
    },
    null,
    2,
  ),
);
process.exit(ok ? 0 : 1);
