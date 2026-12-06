import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    __installTest: {
      calls: number;
      offer(): void;
      choose(): void;
      mode(value: boolean): void;
    };
  }
}

/** The install controller's source of truth. It always updates these attributes,
 *  even when the compact HUD hides the desktop button with `display: none`. */
const installState = (page: Page) =>
  page.evaluate(() => {
    const b = document.getElementById('btn-install') as HTMLButtonElement;
    return { disabled: b.disabled, hidden: b.hidden, busy: b.getAttribute('aria-busy') };
  });

/** Real phone path: the folded HUD exposes install from the pause sheet, which
 *  `extraItems` only builds while `body.hud-compact` is set. */
async function openPauseSheet(page: Page): Promise<void> {
  await page.locator('.bar-menu-btn').click();
  await expect(page.locator('#pause-menu')).toBeVisible();
}

async function closePauseSheet(page: Page): Promise<void> {
  const sheet = page.locator('#pause-menu');
  if (await sheet.isVisible().catch(() => false)) {
    await page.locator('#pause-menu .pause-close-btn').click();
  }
  await expect(sheet).toBeHidden();
}

async function tapInstallFromPause(page: Page): Promise<void> {
  await openPauseSheet(page);
  const item = page.locator('#pause-menu .pause-btn', { hasText: 'Install App' });
  await expect(item).toHaveCount(1);
  // The pause sheet scales down to fit short viewports (transform ~0.985 at 844x390),
  // so measure the logical touch target, not the transformed box.
  const minHeight = await item.evaluate((el) => parseFloat(getComputedStyle(el).minHeight));
  expect(minHeight).toBeGreaterThanOrEqual(44);
  await item.click();
  await expect(page.locator('#pause-menu')).toBeHidden();
}

async function closePanelIfOpen(page: Page): Promise<void> {
  const panel = page.locator('#panel');
  if (await panel.isVisible().catch(() => false)) {
    await page.locator('#panel-close').click();
    await expect(panel).toBeHidden();
  }
}

// Synthetic events test our UI wiring; they do not test Chrome's native install UI.
for (const viewport of [{ width: 844, height: 390 }, { width: 1180, height: 820 }]) {
  // Below the phone breakpoint the compact HUD hides #btn-install with CSS; the
  // user reaches install from the pause sheet instead. Above it the button is on screen.
  const compact = viewport.width <= 900 || viewport.height <= 500;
  test.describe(`install wiring ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true });
    test('one-shot prompt, busy choice, fallback, display mode and appinstalled', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.stack ?? error.message));
      await page.addInitScript(() => {
        const original = window.matchMedia.bind(window);
        const media = Object.assign(new EventTarget(), { matches: false });
        window.matchMedia = (query) => query === '(display-mode: standalone)' ? media as unknown as MediaQueryList : original(query);
        let choose: () => void = () => {};
        window.__installTest = {
          calls: 0,
          offer() {
            const event = new Event('beforeinstallprompt', { cancelable: true });
            Object.assign(event, {
              prompt: async () => { window.__installTest.calls++; },
              userChoice: new Promise((resolve) => { choose = () => resolve({ outcome: 'dismissed' }); }),
            });
            window.dispatchEvent(event);
          },
          choose: () => choose(),
          mode(value) { media.matches = value; media.dispatchEvent(new Event('change')); },
        };
      });
      await page.goto('/thornvael/?hero=warrior,m,medium');
      await page.waitForFunction(() => window.__game);
      const button = page.locator('#btn-install');

      if (!compact) {
        await expect(button).toBeVisible();
        const box = (await button.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      }

      await page.evaluate(() => window.__installTest.offer());

      // First activation: the prompt runs and the affordance goes busy.
      if (compact) await tapInstallFromPause(page);
      else await button.tap();
      await expect.poll(async () => (await installState(page)).disabled).toBe(true);
      expect(await page.evaluate(() => window.__installTest.calls)).toBe(1);
      await page.evaluate(() => window.__installTest.choose());
      await expect.poll(async () => (await installState(page)).disabled).toBe(false);

      // Second activation falls back to the instructions panel, not a second prompt.
      if (compact) await closePanelIfOpen(page);
      if (compact) await tapInstallFromPause(page);
      else await button.tap();
      await expect(page.locator('#panel')).toBeVisible();
      expect(await page.evaluate(() => window.__installTest.calls)).toBe(1);
      await page.locator('#panel-close').click();
      await expect(page.locator('#panel')).toBeHidden();

      // Standalone mode hides the affordance. On the compact HUD the visible signal
      // is the pause-sheet item disappearing, not the off-screen button's CSS.
      await page.evaluate(() => window.__installTest.mode(true));
      await expect.poll(async () => (await installState(page)).hidden).toBe(true);
      if (compact) {
        await openPauseSheet(page);
        await expect(page.locator('#pause-menu .pause-btn', { hasText: 'Install App' })).toHaveCount(0);
        await closePauseSheet(page);
      } else {
        await expect(button).toBeHidden();
      }

      await page.evaluate(() => window.__installTest.mode(false));
      await expect.poll(async () => (await installState(page)).hidden).toBe(false);
      if (compact) {
        await openPauseSheet(page);
        await expect(page.locator('#pause-menu .pause-btn', { hasText: 'Install App' })).toHaveCount(1);
        await closePauseSheet(page);
      } else {
        await expect(button).toBeVisible();
      }

      // appinstalled hides it permanently, even if another prompt arrives.
      await page.evaluate(() => window.__installTest.offer());
      if (compact) await tapInstallFromPause(page);
      else await button.tap();
      await page.evaluate(() => {
        window.dispatchEvent(new Event('appinstalled'));
        window.__installTest.choose();
      });
      await expect.poll(async () => (await installState(page)).hidden).toBe(true);
      expect(await page.evaluate(() => window.__installTest.calls)).toBe(2);
      expect(errors).toEqual([]);
    });
  });
}
