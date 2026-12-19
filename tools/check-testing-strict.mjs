// GS5 testing.strict by task type: visual changes block without a live
// screenshot in the same commit range; combat/sim changes block without a
// test in the range; everything else only warns (docs/TESTING-STRICT.md).
// Usage: node tools/check-testing-strict.mjs [<from> <to>]
// Test hook: GT_FILES="path/a.ts,path/b.png" overrides the changed-file list.
import { execFileSync } from 'node:child_process';

const VISUAL_RE = [
  /^src\/sprites\//,
  /^src\/vfx\.ts$/,
  /^src\/erosion-filter\.ts$/,
  /^src\/unit-shadows\.ts$/,
  /^src\/render/,
  /doll|paperdoll/i,
  /^public\//,
];
const COMBAT_RE = [/^src\/sim\//];
const TEST_RE = /^tests\/.*\.test\.ts$/;
const SHOT_RE = /^docs\/screenshots\/.*\.png$/;

function changedFiles() {
  if (process.env.GT_FILES) return process.env.GT_FILES.split(',').filter(Boolean);
  const [from, to] = [process.argv[2] || 'HEAD~1', process.argv[3] || 'HEAD'];
  const out = execFileSync('git', ['diff', '--name-only', `${from}..${to}`], { encoding: 'utf8' });
  return out.split('\n').filter(Boolean);
}

const files = changedFiles();
const visual = files.filter((f) => VISUAL_RE.some((re) => re.test(f)));
const combat = files.filter((f) => COMBAT_RE.some((re) => re.test(f)));
const hasShot = files.some((f) => SHOT_RE.test(f));
const hasTest = files.some((f) => TEST_RE.test(f));

let blocked = false;
if (visual.length && !hasShot) {
  blocked = true;
  console.error(`BLOCK visual-without-live-screenshot: ${visual.join(', ')}`);
  console.error('  -> add docs/screenshots/*.png from the live game on a new build (+ assets.json row), then rerun');
}
if (combat.length && !hasTest) {
  blocked = true;
  console.error(`BLOCK combat-without-test: ${combat.join(', ')}`);
  console.error('  -> add/touch a tests/*.test.ts for the combat change, then rerun');
}
if (!visual.length && !combat.length) {
  console.log(`WARN non-visual change (${files.length} files): screenshot/test evidence is advisory only`);
}
if (blocked) process.exit(1);
console.log(`testing.strict OK: ${files.length} files, visual=${visual.length}, combat=${combat.length}, screenshot=${hasShot}, test=${hasTest}`);
