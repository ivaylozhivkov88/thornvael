import { spawnSync } from 'node:child_process';

const tests = [
  'act1-world', 'boot-timeline', 'briefing-start', 'unit-mask-chunked',
  'loadingscreen', 'sw-contract', 'q149b-no-scroll-screens', 'q152-mobile-hud',
  'doll', 'shop-equip-paperdoll', 'save', 'q10-save-messages',
  'q10-all-map-reachability', 'q10-zone-reload', 'offline',
];
const run = spawnSync(process.execPath, [
  'node_modules/vitest/vitest.mjs', 'run', '--maxWorkers=1',
  ...tests.map(name => `tests/${name}.test.ts`),
], { stdio: 'inherit' });
if (run.error) throw run.error;
process.exitCode = run.status ?? 1;
