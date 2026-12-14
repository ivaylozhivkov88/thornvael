#!/usr/bin/env node
/**
 * Serve a production build locally without the deployed base path.
 *
 * The app is built for `/thornvael/` (see `vite.config.ts`). `vite preview` then
 * serves it under `/thornvael/`, so a build made with the default base cannot be
 * opened at `/assets/...` — every chunk 404s and the page renders unstyled
 * (default 21px buttons, no HUD layout). That is not a game defect, it is a
 * serving mistake, and it already produced two misleading playtest reports.
 *
 * This script builds with `SITE_BASE=/` and previews with `--base /`, so a local
 * run always matches the shipped code with the correct asset paths.
 *
 *   npm run preview:local            # build + serve on http://localhost:4173/
 *   npm run preview:local -- 4180    # custom port
 */
import { spawn } from 'node:child_process';

const port = process.argv[2] ?? '4173';
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const run = (cmd, args, env) =>
  new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit', env: { ...process.env, ...env }, shell: false });
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))));
    child.on('error', reject);
  });

try {
  console.log('[preview:local] building with SITE_BASE=/ ...');
  await run(npm, ['run', 'build'], { SITE_BASE: '/' });
  console.log(`[preview:local] serving build at http://localhost:${port}/`);
  await run(npx, ['vite', 'preview', '--base', '/', '--port', port, '--strictPort'], {});
} catch (err) {
  console.error('[preview:local]', err instanceof Error ? err.message : err);
  process.exit(1);
}
