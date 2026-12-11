// Writes public/chapter1-manifest.json: Chapter 1 data, audio (including audio/voices/**),
// sprites, portraits, doll layers, loadscreens, story slides, and icons.
//
// The manifest describes what a *commit* contains, not what happens to be on disk. Both the
// file list and the sizes come from the git index (the staged blobs), so a dirty working tree
// - edited art, a deleted PNG, an untracked scratch directory - can never leak into the
// manifest and break tests/offline.test.ts in CI. `npm run manifest` therefore reflects what
// you are about to commit: run it after `git add`, not before.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const root = join(repoRoot, 'public');
const MAX_BUFFER = 64 * 1024 * 1024;

// Which tracked paths belong in the chapter download, and with which extensions. `townart/`
// also covers its portraits/ and doll/ subdirectories, which is why it is a plain prefix.
const RULES = [
  ['data/', ['.json']],
  ['audio/', ['.m4a']],
  ['sprites/', ['.png', '.json']],
  ['townart/', ['.png', '.jpg', '.webp']],
  ['loadscreens/', ['.png', '.jpg', '.webp']],
  ['itemicons/', ['.png']],
  ['spellicons/', ['.png', '.json']],
  ['terrain/', ['.png', '.json']],
];

function wants(rel) {
  return RULES.some(([prefix, exts]) => rel.startsWith(prefix) && exts.some((ext) => rel.endsWith(ext)));
}

// Blob sizes straight from the index. JSON is stored LF-normalised (.gitattributes eol=lf),
// so the blob byte count is what the offline test compares against after normalising.
function fromIndex() {
  const listing = execFileSync('git', ['ls-files', '-s', '-z', '--', 'public'], {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: MAX_BUFFER,
  });

  const entries = [];
  for (const record of listing.split('\0')) {
    if (!record) continue;
    const tab = record.indexOf('\t');
    const sha = record.slice(0, tab).split(' ')[1];
    const path = record.slice(tab + 1);
    if (!path.startsWith('public/')) continue;
    const rel = path.slice('public/'.length);
    if (wants(rel)) entries.push({ path: rel, sha });
  }

  const shas = [...new Set(entries.map((e) => e.sha))];
  const batch = execFileSync(
    'git',
    ['cat-file', '--batch-check=%(objectname) %(objectsize) %(objecttype)'],
    { cwd: repoRoot, input: shas.map((s) => `${s}\n`).join(''), encoding: 'utf8', maxBuffer: MAX_BUFFER },
  );
  const sizeOfSha = new Map();
  for (const line of batch.split('\n')) {
    const [sha, size, type] = line.split(' ');
    if (sha && type === 'blob') sizeOfSha.set(sha, Number(size));
  }

  return entries
    .map(({ path, sha }) => ({ path, size: sizeOfSha.get(sha) }))
    .filter((f) => Number.isFinite(f.size));
}

// Fallback for a checkout without git (a zip of the built game): walk the disk.
function fromDisk() {
  const files = [];
  function walk(relDir) {
    const abs = join(root, relDir);
    if (!existsSync(abs)) return;
    for (const entry of readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const rel = posix.join(relDir, entry.name);
      if (entry.isDirectory()) {
        walk(rel);
      } else if (wants(rel)) {
        const fullPath = join(root, rel);
        const size = entry.name.endsWith('.json')
          ? Buffer.byteLength(readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n'), 'utf8')
          : statSync(fullPath).size;
        files.push({ path: rel, size });
      }
    }
  }
  for (const [prefix] of RULES) walk(prefix.replace(/\/$/, ''));
  return files;
}

let files;
let source = 'git index';
try {
  files = fromIndex();
  if (!files.length) throw new Error('git index listed no manifest files');
} catch (err) {
  if (err?.code !== 'ENOENT' && !/not a git repository/i.test(String(err?.stderr ?? err?.message))) throw err;
  files = fromDisk();
  source = 'disk (no git checkout)';
}

const uniq = new Map();
for (const f of files) uniq.set(f.path, f);
const sorted = [...uniq.values()].sort((a, b) => a.path.localeCompare(b.path));
const manifest = { id: 'ch1', cache: 'thornvael-ch1-v1', total: sorted.reduce((a, f) => a + f.size, 0), files: sorted };
writeFileSync(join(root, 'chapter1-manifest.json'), `${JSON.stringify(manifest, null, 1)}\n`);

const missing = sorted.filter((f) => !existsSync(join(root, f.path)));
if (missing.length) {
  console.warn(
    `warning: ${missing.length} tracked file(s) are missing from the working tree ` +
      `(the index still lists them, so they stay in the manifest): ${missing.slice(0, 5).map((f) => f.path).join(', ')}`,
  );
}
console.log(`chapter1-manifest.json: ${sorted.length} files, ${manifest.total} bytes (from the ${source})`);
