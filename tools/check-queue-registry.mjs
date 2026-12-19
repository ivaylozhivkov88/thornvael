// GS4 queue-registry protection report (report-only by default, exit 0).
//
// Compares the live task register in docs/AGENT-QUEUE.md (sections "Активни
// задачи" and "Готови") against a previous revision and warns on:
//   - DELETED      — a task row disappeared from both tables
//   - RENUMBERED   — the same task text now carries a different ID
//   - REUSED-ID    — the same ID now carries a different task text
//   - BROKEN-ROW   — a table row lost cells (the historical Q52 breakage) or
//                    has an empty ID / status
//   - DONE-MISSING-EVIDENCE — a new/changed DONE row lacks a commit hash and
//                    green CI + Deploy evidence on one HEAD
//
// Unchanged legacy rows predating the rule are summarised, not warned:
//   - old DONE rows without CI/Deploy evidence
//   - old "Готови" rows with an extra trailing note column
// Usage: node tools/check-queue-registry.mjs [--file path] [--base-file path]
//        [--base <git-rev>] [--strict]
// See docs/QUEUE-REGISTRY.md.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}
const has = (name) => process.argv.includes(name);

const file = arg('--file', 'docs/AGENT-QUEUE.md');
const baseFile = arg('--base-file');
const baseRev = arg('--base', 'HEAD~1');
const strict = has('--strict');

const ACTIVE = 'Активни задачи';
const DONE = 'Готови';
const ACTIVE_COLS = 5;

function sectionRange(lines, heading) {
  const start = lines.findIndex((l) => new RegExp(`^##\\s+${heading}(?:\\s|\\(|$)`).test(l));
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return [start, end];
}

function normalize(s) {
  return s.replace(/\s+/g, ' ').trim().toLowerCase();
}
function taskKey(text) {
  return normalize(text).replace(/[`*_]/g, '').slice(0, 60);
}

function parseQueue(text) {
  const lines = text.split(/\r?\n/);
  const rows = new Map();
  const broken = [];
  let legacyDoneExtraCols = 0;
  for (const heading of [ACTIVE, DONE]) {
    const range = sectionRange(lines, heading);
    if (!range) {
      broken.push({ id: `(section ${heading})`, reason: `section "## ${heading}" is missing` });
      continue;
    }
    const [start, end] = range;
    for (let i = start + 1; i < end; i++) {
      const line = lines[i];
      if (!line.startsWith('|')) continue;
      if (/^\|\s*:?-+/.test(line)) continue;
      if (/^\|\s*(№|ID)\s*\|/.test(line)) continue; // header
      const cells = line.split('|');
      // A well-formed row starts and ends with a pipe: ['', ...cells, ''].
      const hasTrailingPipe = /\|\s*$/.test(line);
      const body = (hasTrailingPipe ? cells.slice(1, -1) : cells.slice(1)).map((c) => c.trim());
      const id = body[0] ?? '';
      const isDoneTable = heading === DONE;
      if (body.length < ACTIVE_COLS || (!isDoneTable && body.length !== ACTIVE_COLS) || !hasTrailingPipe) {
        broken.push({
          id: id || `(line ${i + 1})`,
          reason: `row has ${body.length} cells${hasTrailingPipe ? '' : ' and no closing pipe'}, expected ${ACTIVE_COLS}${id ? '' : ' (no ID)'}`,
        });
        continue;
      }
      if (isDoneTable && body.length > ACTIVE_COLS) legacyDoneExtraCols++;
      if (!id) {
        broken.push({ id: `(line ${i + 1})`, reason: 'empty task ID' });
        continue;
      }
      const status = isDoneTable ? 'DONE' : (body[3] ?? '');
      if (!status) broken.push({ id, reason: 'empty status cell' });
      const row = {
        id,
        task: body[1] ?? '',
        agent: body[2] ?? '',
        status,
        raw: line,
        table: heading,
      };
      // Keep the first occurrence (active before done in the file).
      if (!rows.has(id)) rows.set(id, row);
      else if (heading === ACTIVE) rows.set(id, row);
    }
  }
  return { rows, broken, legacyDoneExtraCols };
}

function readBase() {
  if (baseFile) return existsSync(baseFile) ? readFileSync(baseFile, 'utf8') : null;
  try {
    return execFileSync('git', ['show', `${baseRev}:docs/AGENT-QUEUE.md`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
}

function hasCommit(text) {
  return /\b[0-9a-f]{7,40}\b/.test(text);
}
function hasGreenEvidence(text) {
  return /\bCI\b/.test(text) && /\bDeploy\b/.test(text) && /(success|успеш|зелен|green)/i.test(text);
}

const currentText = readFileSync(file, 'utf8');
const current = parseQueue(currentText);
const warnings = [];
const brokenIds = new Set(current.broken.map((b) => b.id));

for (const b of current.broken) warnings.push(`BROKEN-ROW ${b.id}: ${b.reason}`);

const baseText = readBase();
const base = baseText === null ? null : parseQueue(baseText);

let legacyDone = 0;
let changedDone = 0;

if (base) {
  // Task text -> IDs currently used, to detect renumbering of the same task.
  const currentByTask = new Map();
  for (const row of current.rows.values()) {
    const k = taskKey(row.task);
    if (!k) continue;
    if (!currentByTask.has(k)) currentByTask.set(k, []);
    currentByTask.get(k).push(row.id);
  }

  for (const old of base.rows.values()) {
    const now = current.rows.get(old.id);
    if (!now) {
      if (brokenIds.has(old.id)) continue; // already reported as BROKEN-ROW
      const candidates = currentByTask.get(taskKey(old.task)) ?? [];
      if (candidates.length) warnings.push(`RENUMBERED ${old.id} -> ${candidates.join(', ')} (same task text)`);
      else warnings.push(`DELETED ${old.id}: "${old.task.slice(0, 70)}"`);
      continue;
    }
    if (taskKey(old.task) && taskKey(now.task) && taskKey(old.task) !== taskKey(now.task)) {
      warnings.push(
        `REUSED-ID ${old.id}: task text changed ("${old.task.slice(0, 35)}..." -> "${now.task.slice(0, 35)}...")`,
      );
    }
  }

  for (const row of current.rows.values()) {
    if (!/^DONE\b/.test(row.status)) continue;
    const old = base.rows.get(row.id);
    const isNewOrChanged = !old || normalize(old.raw) !== normalize(row.raw);
    if (!isNewOrChanged) {
      if (!hasCommit(row.raw) || !hasGreenEvidence(row.raw)) legacyDone++;
      continue;
    }
    changedDone++;
    const problems = [];
    if (!hasCommit(row.raw)) problems.push('no commit hash');
    if (!hasGreenEvidence(row.raw)) problems.push('no green CI + Deploy on one HEAD');
    if (problems.length) warnings.push(`DONE-MISSING-EVIDENCE ${row.id}: ${problems.join('; ')}`);
  }
}

console.log(
  `GS4 queue registry report for ${file}${base ? ` (base: ${baseFile ? baseFile : baseRev})` : ' (no base revision — current file only)'}`,
);
console.log(
  `Rows: ${current.rows.size} (active+done); broken rows: ${current.broken.length}; legacy done extra-column rows: ${current.legacyDoneExtraCols}`,
);
if (base) {
  console.log(
    `New/changed DONE rows checked: ${changedDone}; legacy DONE rows without CI/Deploy evidence (not blocked): ${legacyDone}`,
  );
}
console.log(`Warnings: ${warnings.length}`);
for (const w of warnings) console.log(` - ${w}`);
if (strict && warnings.length) process.exit(1);
