import { spawnSync } from 'node:child_process';

const accept = process.argv.includes('--accept');
const run = spawnSync(
  process.execPath,
  ['node_modules/vitest/vitest.mjs', 'run', 'tests/gs2-seeded-regression.test.ts', '--maxWorkers=1'],
  {
    stdio: 'inherit',
    env: { ...process.env, GS2_ACCEPT: accept ? '1' : '' },
  },
);
if (run.error) throw run.error;
process.exitCode = run.status ?? 1;
