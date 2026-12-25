#!/usr/bin/env node
// Register provenance in assets.json for every .webp added to public/art/paket21,
// public/art/paket22, and public/art/paket23 (idempotent).
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const ASSETS_PATH = join(ROOT, 'assets.json');

function walkWebp(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkWebp(full));
    else if (entry.name.endsWith('.webp')) out.push(full);
  }
  return out.sort();
}

function entryFor(rel) {
  if (rel.startsWith('public/art/paket21/')) {
    return {
      path: rel,
      license: 'own',
      source: 'Ivan paket21 originals (D:\\downloads\\_paket21-orig) via tools/paket21-23-build.mjs / tools/paket19-keying.mjs',
      note: 'Paket 21 keyed RGBA WebP asset (Tier 1 walk/attack hero layers, boss closure rows, or Voss/Gorrathul special)',
    };
  }
  if (rel.startsWith('public/art/paket22/')) {
    return {
      path: rel,
      license: 'own',
      source: 'Ivan paket22 originals (D:\\downloads\\_paket22-orig) via tools/paket21-23-build.mjs / tools/paket19-keying.mjs',
      note: 'Paket 22 keyed RGBA WebP asset (fixed 300 run layers, spear layers, or base tintable item icon; Tier 2 excluded)',
    };
  }
  return {
    path: rel,
    license: 'own',
    source: 'Ivan paket23 originals (D:\\downloads\\_paket23-orig) via tools/paket21-23-build.mjs / tools/paket19-keying.mjs',
    note: 'Paket 23 keyed RGBA WebP asset (fixed task 022 staff icon or blacksmith forge UI asset; Tier 3 excluded)',
  };
}

const doc = JSON.parse(readFileSync(ASSETS_PATH, 'utf8'));
const existing = new Set(doc.assets.map((a) => a.path));
let added = 0;

for (const folder of ['public/art/paket21', 'public/art/paket22', 'public/art/paket23']) {
  for (const abs of walkWebp(join(ROOT, folder))) {
    const rel = abs.slice(ROOT.length + 1).replace(/\\/g, '/');
    if (existing.has(rel)) continue;
    doc.assets.push(entryFor(rel));
    existing.add(rel);
    added++;
  }
}

doc.assets.sort((a, b) => a.path.localeCompare(b.path));
writeFileSync(ASSETS_PATH, `${JSON.stringify(doc, null, 2)}\n`);
console.log(`assets.json: added ${added} provenance entries (total ${doc.assets.length}).`);
