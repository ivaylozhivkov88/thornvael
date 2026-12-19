import { expect, test } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * GS2 — live seeded regression playtest.
 *
 * Fixed scenario + fixed seed in the real browser build: load Act I's stitched
 * world directly in Thornwick with the same seed and hero, confirm the clock runs,
 * the hero is not paused (the A1FIX "frozen in Thornwick Market" regression), and
 * a real moveTo order actually moves the hero. The stable check summary is written
 * to docs/playtest-regression/live-latest.json and diffed against live-baseline.json.
 */
const SCENARIO = 'live-thornwick-arrival';
const SEED = 20261219;

interface GameBridge {
  sim: { tick: number };
  paused(): boolean;
  posTiles(i: number): [number, number];
  mission?: { isDialogueOpen(): boolean; advanceDialogue(): void };
}

interface PlaytestBridge {
  snapshot(): { hero?: { x: number; y: number } };
  moveTo(x: number, y: number): void;
}

interface LiveSnapshot {
  scenario: string;
  seed: number;
  checks: {
    loaded: boolean;
    tickAdvanced: boolean;
    notPaused: boolean;
    heroMoved: boolean;
    noPageErrors: boolean;
  };
  heroStart: [number, number];
}

function diffChecks(base: LiveSnapshot, latest: LiveSnapshot): string[] {
  const rows: string[] = [];
  for (const key of Object.keys(latest.checks) as Array<keyof LiveSnapshot['checks']>) {
    if (base.checks[key] !== latest.checks[key]) rows.push(`${key}: ${base.checks[key]} -> ${latest.checks[key]}`);
  }
  return rows;
}

test('GS2 live seeded regression: Thornwick arrival is not frozen, ticks and walks', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(
    `/thornvael/?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&session=${SEED}&playtest=1&quality=low`,
  );
  await page.waitForFunction(
    () => {
      const w = window as unknown as { __game?: GameBridge; __playtest?: PlaytestBridge };
      return Boolean(w.__game && w.__playtest);
    },
    null,
    { timeout: 120_000 },
  );
  await page.waitForFunction(
    () => Boolean((window as unknown as { __playtest?: PlaytestBridge }).__playtest?.snapshot?.().hero),
    null,
    { timeout: 30_000 },
  );

  // Dismiss any opening dialogue page so the hero is under player control.
  const dialogue = page.locator('#gothic-dialogue');
  const deadline = Date.now() + 25_000;
  while (Date.now() < deadline) {
    const choice = dialogue.locator('.optional-choice-btn').first();
    if (await choice.isVisible().catch(() => false)) {
      await choice.click().catch(() => {});
      await page.waitForTimeout(150);
      continue;
    }
    const open = await page.evaluate(
      () => Boolean((window as unknown as { __game: GameBridge }).__game.mission?.isDialogueOpen()),
    );
    if (!open) break;
    await page.evaluate(() => (window as unknown as { __game: GameBridge }).__game.mission?.advanceDialogue());
    await page.waitForTimeout(70);
  }

  const before = await page.evaluate(() => {
    const w = window as unknown as { __game: GameBridge; __playtest: PlaytestBridge };
    const pos = w.__game.posTiles(0);
    const hero = w.__playtest.snapshot().hero;
    return { tick: w.__game.sim.tick, paused: w.__game.paused(), pos, hero };
  });
  await page.waitForTimeout(1200);
  const afterTick = await page.evaluate(() => {
    const g = (window as unknown as { __game: GameBridge }).__game;
    return { tick: g.sim.tick, paused: g.paused() };
  });

  // Real path-found move order in the town; sample until the hero actually moves.
  const target: [number, number] = [Math.round(before.pos[0] + 5), Math.round(before.pos[1] + 4)];
  await page.evaluate(
    ([x, y]) => (window as unknown as { __playtest: PlaytestBridge }).__playtest.moveTo(x, y),
    target,
  );
  const startX = before.hero?.x ?? before.pos[0];
  const startY = before.hero?.y ?? before.pos[1];
  let movedTiles = 0;
  const moveDeadline = Date.now() + 25_000;
  while (Date.now() < moveDeadline) {
    await page.waitForTimeout(250);
    const pos = await page.evaluate(() => {
      const w = window as unknown as { __game: GameBridge; __playtest: PlaytestBridge };
      const h = w.__playtest.snapshot().hero;
      return h ? ([h.x, h.y] as [number, number]) : null;
    });
    if (!pos) continue;
    movedTiles = Math.max(movedTiles, Math.hypot(pos[0] - startX, pos[1] - startY));
    if (movedTiles >= 1.5) break;
  }
  const finalPaused = await page.evaluate(() => (window as unknown as { __game: GameBridge }).__game.paused());

  const snapshot: LiveSnapshot = {
    scenario: SCENARIO,
    seed: SEED,
    checks: {
      loaded: Boolean(before.hero),
      tickAdvanced: afterTick.tick > before.tick,
      notPaused: before.paused === false && afterTick.paused === false && finalPaused === false,
      heroMoved: movedTiles >= 1.0,
      noPageErrors: errors.length === 0,
    },
    heroStart: [Math.round(startX * 100) / 100, Math.round(startY * 100) / 100],
  };

  const dir = join(process.cwd(), 'docs', 'playtest-regression');
  mkdirSync(dir, { recursive: true });
  const basePath = join(dir, 'live-baseline.json');
  const baseExists = existsSync(basePath);
  const base = baseExists ? (JSON.parse(readFileSync(basePath, 'utf8')) as LiveSnapshot) : null;
  const diff = base ? diffChecks(base, snapshot) : [];
  const lines = [
    '# GS2 live seeded regression - diff',
    '',
    `- Scenario: \`${SCENARIO}\``,
    `- Seed: \`${SEED}\``,
    `- Baseline: \`docs/playtest-regression/live-baseline.json\` (${baseExists ? 'exists' : 'missing'})`,
    `- Status: ${!baseExists ? 'baseline created' : diff.length === 0 ? 'IDENTICAL' : `CHANGED (${diff.length})`}`,
    '',
    '## Checks',
    '',
    '| check | value |',
    '|---|---|',
    ...Object.entries(snapshot.checks).map(([k, v]) => `| ${k} | ${v ? 'pass' : 'FAIL'} |`),
    '',
    'Hero moveTo threshold: >= 1.0 tile',
    '',
    '## Diff vs baseline',
    '',
    ...(diff.length === 0 ? ['No differences.'] : diff.map((d) => `- ${d}`)),
    '',
  ];
  writeFileSync(join(dir, 'live-latest.json'), `${JSON.stringify(snapshot, null, 2)}\n`);
  writeFileSync(join(dir, 'live-DIFF.md'), lines.join('\n'));
  if (!baseExists) writeFileSync(basePath, `${JSON.stringify(snapshot, null, 2)}\n`);

  expect(errors, 'page errors').toEqual([]);
  expect(snapshot.checks, 'live seeded regression checks').toEqual({
    loaded: true,
    tickAdvanced: true,
    notPaused: true,
    heroMoved: true,
    noPageErrors: true,
  });
});
