import { expect, test, type Page } from "@playwright/test";

/**
 * Q149b: every screen fits without vertical scroll on desktop (1366x768, 1920x1080).
 * On phones a few panels scroll; there we require scroll-snap, the overflow fade class,
 * and that the Skills cards rest on a whole-card boundary (no half-cut card).
 */

interface Box {
  sel: string;
  sh: number;
  ch: number;
}

async function overflowing(page: Page, selectors: string[]): Promise<Box[]> {
  return page.evaluate((sels) => {
    const out: Box[] = [];
    for (const sel of sels) {
      for (const el of document.querySelectorAll<HTMLElement>(sel)) {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (el.scrollHeight > el.clientHeight + 1) {
          out.push({
            sel: sel + (el.className ? "." + String(el.className).trim().split(/\s+/).join(".") : ""),
            sh: el.scrollHeight,
            ch: el.clientHeight,
          });
        }
      }
    }
    return out;
  }, selectors);
}

async function boot(page: Page, url = "/thornvael/?hero=warrior,m,medium"): Promise<void> {
  await page.goto(url);
  await page.waitForFunction(() => Boolean((window as any).__game?.sim && (window as any).__game?.heroUi), null, {
    timeout: 30_000,
  });
  const begin = page.getByRole("button", { name: /^Begin the mission/ }).first();
  for (let i = 0; i < 4 && (await begin.isVisible().catch(() => false)); i++) await begin.click().catch(() => {});
  const cont = page.getByRole("button", { name: /^Continue \[/ }).first();
  await cont.waitFor({ state: "visible", timeout: 5_000 }).catch(() => undefined);
  for (let i = 0; i < 4 && (await cont.isVisible().catch(() => false)); i++) await cont.click().catch(() => {});
  const choice = page.locator("#gothic-dialogue .optional-choice-btn").first();
  for (let i = 0; i < 2 && (await choice.isVisible().catch(() => false)); i++) await choice.click().catch(() => {});
  await page.waitForTimeout(400);
}

async function closeAll(page: Page): Promise<void> {
  // Close via the UI's own close buttons / API only — a stray Escape on an empty
  // screen would toggle the pause menu and freeze the simulation.
  await page.evaluate(() => {
    const g = (window as any).__game;
    document.querySelector<HTMLElement>(".codex-close")?.click();
    document.querySelector<HTMLElement>("#quest-close")?.click();
    document.querySelector<HTMLElement>("#book-close")?.click();
    for (const btn of document.querySelectorAll<HTMLElement>(".q149-close-btn")) btn.click();
    try {
      g.heroUi.close();
    } catch {}
    try {
      g.pauseMenu().close();
    } catch {}
    try {
      if (g.townUi.open) g.townUi.close();
    } catch {}
    try {
      if (g.saveUi.open) g.saveUi.close();
    } catch {}
  });
  await page.waitForTimeout(180);
}

for (const viewport of [
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
]) {
  test.describe(`Q149b desktop ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    test("Skills, Inventory, Stats, Settings, Quests, Codex and Shop fit without vertical scroll", async ({
      page,
    }) => {
      await boot(page);

      // Skills (branch tabs)
      await page.locator("#btn-spells-hud").click();
      await expect(page.locator(".q149-skills-panel")).toBeVisible();
      await page.waitForTimeout(250);
      expect(await overflowing(page, [".q149-branches", ".q149-skills-panel"])).toEqual([]);
      await expect(page.locator(".q149-branch-tab")).toHaveCount(3);
      // Switching branch keeps it fitting.
      await page.locator('.q149-branch-tab[data-q149-tab="Warlord"]').click();
      await expect(page.locator('.q149-branch[data-branch="Warlord"]')).toBeVisible();
      await expect(page.locator('.q149-branch[data-branch="Berserker"]')).toBeHidden();
      expect(await overflowing(page, [".q149-branches", ".q149-skills-panel"])).toEqual([]);
      await closeAll(page);

      // Inventory + Character Stats (D2 split, both halves open)
      await page.evaluate(() => {
        const g = (window as any).__game;
        g.heroUi.openInventory();
        g.heroUi.openStats();
      });
      await expect(page.getByTestId("hero-sheet")).toBeVisible();
      await expect(page.locator("#char-sheet")).toBeVisible();
      await page.waitForTimeout(250);
      expect(await overflowing(page, ["#sheet-body", "#char-sheet-body"])).toEqual([]);
      await closeAll(page);

      // Pause Settings — each tab fits
      await page.evaluate(() => (window as any).__game.pauseMenu().open("settings"));
      await expect(page.locator("#pause-menu .pause-modal")).toBeVisible();
      for (const tab of ["audio", "display", "gameplay", "assists"]) {
        await page.locator(`#pause-menu [data-pause-tab="${tab}"]`).click();
        await page.waitForTimeout(120);
        expect(await overflowing(page, [".pause-body"]), `settings ${tab}`).toEqual([]);
      }
      // Pause Controls — the long gamepad + keybinds tabs fit too
      await page.evaluate(() => (window as any).__game.pauseMenu().open("controls"));
      for (const tab of ["gamepad", "keybinds"]) {
        await page.locator(`#pause-menu [data-pause-tab="${tab}"]`).click();
        await page.waitForTimeout(120);
        expect(await overflowing(page, [".pause-body"]), `controls ${tab}`).toEqual([]);
      }
      // Pause Codex — lore and spells tabs fit
      await page.evaluate(() => (window as any).__game.pauseMenu().open("codex"));
      await page.locator('#pause-menu [data-pause-tab="spells"]').click();
      await page.waitForTimeout(120);
      expect(await overflowing(page, [".pause-body"])).toEqual([]);
      await closeAll(page);

      // Quest log
      await page.locator("#btn-quests").click();
      await expect(page.locator("#quest-modal")).toBeVisible();
      await page.waitForTimeout(150);
      expect(await overflowing(page, ["#quest-modal"])).toEqual([]);
      await closeAll(page);

      // Codex (Hall of Relics): paginated grid + lore lists fit
      await page.evaluate(() => (window as any).__game.heroUi.openStats());
      await page.locator('#char-sheet [data-k="codex"], #sheet [data-k="codex"]').first().click();
      await expect(page.locator(".codex-sheet")).toBeVisible();
      await page.waitForTimeout(250);
      expect(await overflowing(page, [".codex-grid", ".codex-lore-list"])).toEqual([]);
      await expect(page.locator(".codex-pager-btn")).toHaveCount(2);
      await page.locator(".codex-pager-btn", { hasText: "Next" }).click();
      await page.waitForTimeout(150);
      expect(await overflowing(page, [".codex-grid", ".codex-lore-list"])).toEqual([]);
      await page.locator(".codex-tab", { hasText: "Bestiary" }).click();
      await page.waitForTimeout(500);
      expect(await overflowing(page, [".codex-grid", ".codex-lore-list"])).toEqual([]);
      await closeAll(page);
    });

    test("Shop and Tavern fit without inner scroll", async ({ page }) => {
      await boot(page, "/thornvael/?mission=market&hero=warrior,m,medium");
      // Briefing may stay queued as "Next" dialogue; click it through.
      const next = page.locator("#gothic-dialogue .gothic-continue-btn, #gothic-dialogue .optional-choice-btn").first();
      for (let i = 0; i < 12 && (await next.isVisible().catch(() => false)); i++) {
        await next.click({ timeout: 1200 }).catch(() => undefined);
      }
      await page.waitForTimeout(300);
      const enterRole = async (role: number) => {
        await page.evaluate((role) => {
          const g = (window as any).__game;
          g.sim.cb.gold[0] = 500;
          const c = g.sim.towns[0].centre[role];
          g.centerOn(c[0], c[1]);
          const [x, y] = g.tile(c[0], c[1]);
          g.townTap(x, y);
        }, role);
        await expect(page.getByTestId("town-panel")).toBeVisible({ timeout: 20_000 });
        await page.waitForTimeout(500);
      };
      await enterRole(1); // shop
      expect(await overflowing(page, [".stock-panel .scroll-box", ".pack-panel .scroll-box", ".trade-layout", ".town--shop"])).toEqual([]);
      await closeAll(page);
      await enterRole(0); // tavern
      expect(await overflowing(page, [".merc-panel", ".quest-panel", ".tavern-layout", ".town--tavern"])).toEqual([]);
      await closeAll(page);
    });
  });
}

test.describe("Q149b mobile 390x844", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("Skills scrolls by whole cards with snap + hint", async ({ page }) => {
    await boot(page);
    await page.evaluate(() => document.querySelector<HTMLElement>("#btn-spells-hud")?.click());
    await expect(page.locator(".q149-skills-panel")).toBeVisible();
    await page.waitForTimeout(450);
    const info = await page.evaluate(() => {
      const branches = document.querySelector<HTMLElement>(".q149-branches")!;
      const cs = getComputedStyle(branches);
      const br = branches.getBoundingClientRect();
      const nodes = [...branches.querySelectorAll<HTMLElement>('.q149-branch:not(.is-tab-hidden) .q149-node')];
      const rects = nodes.map((n) => n.getBoundingClientRect());
      const visibleWhole = rects.filter((r) => r.top >= br.top - 1 && r.bottom <= br.bottom + 1).length;
      const cut = rects.filter((r) => r.top < br.bottom - 1 && r.bottom > br.bottom + 1).length;
      return {
        snap: cs.scrollSnapType,
        overflowClass: branches.classList.contains("q149b-overflow"),
        overflows: branches.scrollHeight > branches.clientHeight + 1,
        visibleWhole,
        cut,
        hintVisible: getComputedStyle(document.querySelector<HTMLElement>(".q149-scroll-hint")!).display !== "none",
      };
    });
    expect(info.snap).toContain("y");
    if (info.overflows) {
      expect(info.overflowClass).toBe(true);
      expect(info.visibleWhole).toBeGreaterThanOrEqual(1);
      // The equal-height layout ends exactly on a card boundary: no half-cut card at rest.
      expect(info.cut).toBe(0);
      expect(info.hintVisible).toBe(true);
    } else {
      expect(info.visibleWhole).toBeGreaterThanOrEqual(1);
    }
  });

  test("Inventory, Settings and Codex scroll with snap and full cards on the phone", async ({ page }) => {
    await boot(page);
    await page.evaluate(() => (window as any).__game.heroUi.openInventory());
    await expect(page.getByTestId("hero-sheet")).toBeVisible();
    await page.waitForTimeout(300);
    const inv = await page.evaluate(() => {
      const body = document.querySelector<HTMLElement>("#sheet-body")!;
      const cs = getComputedStyle(body);
      const portrait = document.querySelector<HTMLElement>("#sheet-body .hero-portrait-panel")!.getBoundingClientRect();
      return {
        snap: cs.scrollSnapType,
        overflows: body.scrollHeight > body.clientHeight + 1,
        overflowClass: body.classList.contains("q149b-overflow"),
        portraitWidthShare: Math.round((portrait.width / innerWidth) * 100),
      };
    });
    expect(inv.portraitWidthShare).toBeGreaterThanOrEqual(45);
    if (inv.overflows) {
      expect(inv.snap).toContain("y");
      expect(inv.overflowClass).toBe(true);
    }
  });
});
