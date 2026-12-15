import { expect, test } from '@playwright/test';

type Game = {
  sim: { tick: number };
  paused(): boolean;
  mission?: { isDialogueOpen(): boolean; advanceDialogue(): void; dispatchPending?(): number };
};

/**
 * T-045: the new player must move before the story arrives. Act I opens with the
 * command briefing and one scene beat as modal dialogue; everything else streams
 * as non-blocking dispatch cards, and the game is running once those two close.
 */
test('Act I start gives control after two modal lines and streams the rest', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('/thornvael/?mission=act1-world&campaign=m01-blood-at-the-ford&hero=warrior,m,medium');
  await page.waitForFunction(() => Boolean((window as unknown as { __game?: Game }).__game));
  const dialogue = page.locator('#gothic-dialogue');

  let modals = 0;
  for (let i = 0; i < 8; i++) {
    // An optional field choice is a decision modal, not a story page.
    const choice = dialogue.locator('.optional-choice-btn');
    if (await choice.first().isVisible().catch(() => false)) {
      await choice.first().click();
      await page.waitForTimeout(220);
      continue;
    }
    const open = await page.evaluate(
      () => Boolean((window as unknown as { __game: Game }).__game.mission?.isDialogueOpen()),
    );
    if (!open) break;
    modals++;
    // First press finishes the typewriter, second closes the page.
    await page.evaluate(() => (window as unknown as { __game: Game }).__game.mission?.advanceDialogue());
    await page.waitForTimeout(60);
    await page.evaluate(() => (window as unknown as { __game: Game }).__game.mission?.advanceDialogue());
    await page.waitForTimeout(220);
  }

  expect(modals).toBeLessThanOrEqual(2);
  await expect(dialogue).toBeHidden();

  // The mission clock runs immediately after the short intro...
  await page.waitForFunction(
    () => (window as unknown as { __game: Game }).__game.sim.tick > 0,
    null,
    { timeout: 15_000 },
  );
  expect(await page.evaluate(() => (window as unknown as { __game: Game }).__game.paused())).toBe(false);

  // ...and the remaining orders arrive over the world instead of another modal.
  await expect(page.locator('.mission-dispatch-card').first()).toBeVisible({ timeout: 10_000 });
  expect(await page.evaluate(() => (window as unknown as { __game: Game }).__game.mission?.dispatchPending?.() ?? 0))
    .toBeGreaterThan(0);

  // No scripted message may reopen the dialogue wall while the opening feed plays.
  await page.waitForTimeout(2000);
  const reopened = await page.evaluate(
    () => Boolean((window as unknown as { __game: Game }).__game.mission?.isDialogueOpen()),
  );
  expect(reopened).toBe(false);
  expect(errors).toEqual([]);
});
