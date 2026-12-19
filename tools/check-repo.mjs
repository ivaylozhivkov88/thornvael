// Repo guards (REPO-01..05). Run in CI before the build; exits non-zero on any violation.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { checkAtlasFiles } from './check-atlases.mjs';

const errors = [];
const fail = (m) => errors.push(m);

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
  .filter((f) => existsSync(f));

// REPO-01: original-format files and oversized binaries
const FORBIDDEN_EXT = new Set(['.res', '.alm', '.256', '.smk', '.pak', '.bik']);
const MAX_BINARY = 3 * 1024 * 1024; // 3 MB (96px hero atlases)
const TEXT_EXT = new Set(['.ts', '.js', '.mjs', '.json', '.md', '.html', '.css', '.yml', '.yaml', '.svg', '.txt', '.webmanifest']);
const BINARY_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.m4a', '.mp3', '.ogg', '.woff', '.woff2', '.ttf', '.otf']);

for (const f of files) {
  const ext = extname(f).toLowerCase();
  if (FORBIDDEN_EXT.has(ext)) fail(`${f}: original-format file type ${ext} is not allowed`);
  if (BINARY_EXT.has(ext) && statSync(f).size > MAX_BINARY) fail(`${f}: binary larger than 3 MB`);
}

// REPO-03: provenance manifest
const manifest = JSON.parse(readFileSync('assets.json', 'utf8'));
const ALLOWED = new Set(['own', 'CC0', 'OFL-1.1']);
const listed = new Map();
for (const a of manifest.assets) {
  if (!ALLOWED.has(a.license)) fail(`assets.json: ${a.path} has license "${a.license}" outside the allow-list`);
  if (!a.source) fail(`assets.json: ${a.path} has no source`);
  if (!existsSync(a.path)) fail(`assets.json: ${a.path} listed but missing (check letter case)`);
  listed.set(a.path, a);
}
for (const f of files) {
  // Planning evidence (playtest screenshots, contact sheets) is documentation,
  // not shipped art: it never reaches the build, so it needs no asset manifest row.
  if (f.startsWith('.planning/')) continue;
  if (BINARY_EXT.has(extname(f).toLowerCase()) && !listed.has(f)) fail(`${f}: no provenance entry in assets.json`);
}
const third = readFileSync('THIRD_PARTY.md', 'utf8');
for (const a of manifest.assets) {
  if (a.license !== 'own' && !third.includes(a.path)) fail(`THIRD_PARTY.md does not mention ${a.path}`);
}

// REPO-02/04: third-party / original names must not appear in any text file (words are built from parts so this file passes)
const banned = [
  ['Rage of', ' Mages'],
  ['Allo', 'ds'],
  ['Niva', 'l'],
  ['Necromancer', "'s Rage"],
  ['Dia', 'blo'],
  ['Kur', 'ast'],
  ['Tal Ra', 'sha'],
  ['Bishi', 'bosh'],
  ['Raka', 'nishu'],
  ['Rada', 'ment'],
  ['Heph', 'asto'],
  ['Izu', 'al'],
  ['Endu', 'gu'],
  ['De ', 'Seis'],
  ['Hora', 'dri'],
  ['Coun', 'tess'],
  ['Wind', 'force'],
  ['RoM', '2'],
  ['Pala', 'din'],
  ['d2', 'Name'],
  ['Max', 'roll'],
  ['Magic', 'Prefix'],
  ['Magic', 'Suffix'],
].map(([a, b]) => new RegExp(a + b, 'i'));
for (const f of files) {
  if (f === 'package-lock.json' || !TEXT_EXT.has(extname(f).toLowerCase())) continue;
  const text = readFileSync(f, 'utf8');
  for (const re of banned) if (re.test(text)) fail(`${f}: contains a forbidden original name (${re.source})`);
}

// REPO-05: letter case. Case-insensitive duplicates, and manifest/index references must match the real path exactly.
const seen = new Map();
for (const f of files) {
  const k = f.toLowerCase();
  if (seen.has(k) && seen.get(k) !== f) fail(`${f} and ${seen.get(k)} differ only by letter case`);
  seen.set(k, f);
}
const tracked = new Set(files);
for (const f of files.filter((x) => /\.(html|css|ts|webmanifest)$/.test(x))) {
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(/(?:src|href)="\.\/([^"#?]+)"|['"]\/?(icons\/[\w.-]+)['"]/g)) {
    const ref = m[1] ?? m[2];
    const candidates = [ref, `public/${ref}`];
    if (!candidates.some((c) => tracked.has(c))) fail(`${f}: reference "${ref}" matches no file with that exact letter case`);
  }
}

errors.push(...checkAtlasFiles());

// REPO-06: every tracked tool script must parse. A tool that throws a ReferenceError
// halfway through a 45-minute playtest looks exactly like a game regression (run 7's
// undeclared `blindTicks`), so syntax is checked before anything measures with it.
for (const f of files.filter((x) => x.startsWith('tools/') && /\.(mjs|js)$/.test(x))) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (e) {
    fail(`${f}: does not parse (${String(e.stderr || e.message).split('\n')[0].trim()})`);
  }
}

// REPO-07 (GS1): the handoff-card contract must stay intact — every DONE claim
// ends with built/missing/broken/not assessed per criterion, commit + green
// Deploy on one HEAD, and the honest "Not yet played by a person" line.
{
  const cardPath = 'docs/HANDOFF-CARD.md';
  if (!existsSync(cardPath)) {
    fail(`${cardPath}: missing — the GS1 handoff-card template is required`);
  } else {
    const card = readFileSync(cardPath, 'utf8');
    for (const marker of ['built', 'missing', 'broken', 'not assessed', 'Not yet played by a person']) {
      if (!card.includes(marker)) fail(`${cardPath}: missing required handoff marker "${marker}"`);
    }
    if (!/^## Пример/m.test(card)) fail(`${cardPath}: missing the filled worked example (## Пример)`);
  }
}

// REPO-08 (GS3): the task-artifact rule must stay documented — every task
// ends with a written artifact; a stopped task leaves a timestamped
// continuation point in its queue row (docs/TASK-ARTIFACT.md).
{
  const docPath = 'docs/TASK-ARTIFACT.md';
  if (!existsSync(docPath)) {
    fail(`${docPath}: missing — the GS3 task-artifact rule is required`);
  } else {
    const doc = readFileSync(docPath, 'utf8');
    for (const marker of ['точка за продължаване', 'IN PROGRESS', 'check-task-artifacts.mjs']) {
      if (!doc.includes(marker)) fail(`${docPath}: missing required artifact marker "${marker}"`);
    }
  }
}

// REPO-09 (GS4): the queue-registry rule must stay documented and the
// check-queue-registry.mjs report script must exist (docs/QUEUE-REGISTRY.md).
{
  const docPath = 'docs/QUEUE-REGISTRY.md';
  const scriptPath = 'tools/check-queue-registry.mjs';
  if (!existsSync(docPath)) {
    fail(`${docPath}: missing — the GS4 queue-registry rule is required`);
  } else {
    const doc = readFileSync(docPath, 'utf8');
    for (const marker of ['DONE-MISSING-EVIDENCE', 'BROKEN-ROW', 'RENUMBERED', 'check-queue-registry.mjs']) {
      if (!doc.includes(marker)) fail(`${docPath}: missing required queue-registry marker "${marker}"`);
    }
  }
  if (!existsSync(scriptPath)) fail(`${scriptPath}: missing — the GS4 queue-registry check script is required`);
}
// REPO-10 (GS5): the testing.strict-by-type contract must stay documented —
// visual tasks block without live-game screenshot evidence on a new build,
// combat/paperdoll use the full standard, the rest only warns.
{
  const docPath = 'docs/TESTING-STRICT.md';
  if (!existsSync(docPath)) {
    fail(`${docPath}: missing — the GS5 testing.strict contract is required`);
  } else {
    const doc = readFileSync(docPath, 'utf8');
    for (const marker of ['Блокиращо', 'Пълен стандарт', 'check-testing-strict.mjs']) {
      if (!doc.includes(marker)) fail(`${docPath}: missing required testing.strict marker "${marker}"`);
    }
  }
}

if (errors.length) {
  console.error('Repo check FAILED:\n' + errors.map((e) => ' - ' + e).join('\n'));
  process.exit(1);
}
console.log(`Repo check passed (${files.length} files).`);
