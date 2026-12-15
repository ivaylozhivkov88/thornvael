import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { CampaignRecord } from "../src/flow";
import type { SaveFile } from "../src/save";

// Read the constant off the source instead of importing it: src/save.ts pulls a JSON module that
// Playwright's loader cannot evaluate, and a hardcoded number drifts the moment the format bumps.
const SAVE_VERSION = Number(
  /export const SAVE_VERSION = (\d+)/.exec(readFileSync("src/save.ts", "utf8"))?.[1],
);

const start = "m01-blood-at-the-ford";
const town = "town-thornwick";
const fen = "m02-whispers-in-the-fen";

// Real IndexedDB, with transaction completion awaited. No application storage mocks.
async function storage(
  page: Page,
  campaign?: CampaignRecord,
): Promise<Record<string, SaveFile | CampaignRecord>> {
  return page.evaluate(
    (record) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open("thornvael", 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("saves", record ? "readwrite" : "readonly");
          const store = tx.objectStore("saves");
          if (record) store.put(record, "campaign");
          const keys = store.getAllKeys();
          const values = store.getAll();
          tx.oncomplete = () => {
            db.close();
            resolve(
              Object.fromEntries(
                keys.result.map((key, i) => [String(key), values.result[i]]),
              ),
            );
          };
          tx.onabort = tx.onerror = () => {
            db.close();
            reject(tx.error);
          };
        };
      }),
    campaign,
  );
}

async function newCampaign(page: Page, mage: boolean): Promise<CampaignRecord> {
  await page
    .getByRole("button", { name: "Single Player", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Create New Hero", exact: true })
    .click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page
    .getByRole("button", { name: mage ? "🔮 Mage" : "⚔ Warrior", exact: true })
    .click();
  await page
    .getByRole("button", { name: mage ? "♀ Female" : "♂ Male", exact: true })
    .click();
  await page
    .getByRole("button", { name: mage ? "Hard" : "Easy", exact: true })
    .click();
  await page
    .getByRole("button", { name: "BEGIN CAMPAIGN", exact: true })
    .click();
  const skipBtn = page.getByRole("button", { name: /^Skip/i });
  await expect(skipBtn).toBeVisible();
  await skipBtn.click();
  await page.waitForFunction(() =>
    Boolean((window as unknown as { __game?: unknown }).__game),
  );
  await page.goto("/thornvael/?menu=map");
  await expect(page.locator(".sh-map")).toBeVisible();
  return (await storage(page)).campaign as CampaignRecord;
}

async function finishDialogue(page: Page): Promise<void> {
  const dialogue = page.locator("#gothic-dialogue");
  const contBtn = dialogue.locator(".gothic-continue-btn, .optional-choice-btn").first();
  for (let i = 0; i < 16; i++) {
    if (!(await dialogue.isVisible().catch(() => false))) return;
    if (await contBtn.isVisible().catch(() => false)) {
      await contBtn.click();
      await page.waitForTimeout(40);
    } else {
      await page.waitForTimeout(80);
    }
  }
  await expect(dialogue).toBeHidden();
}

/**
 * The town visit legitimately discovers waypoints in the continuous world, so waypoints are
 * compared separately (they may only be added); everything else must survive the round trip.
 */
function withoutQuestAndWaypointState(record: CampaignRecord): CampaignRecord {
  const progress = { ...record.progress };
  delete progress.quests;
  delete progress.waypoints;
  delete progress.flags;
  return { ...record, progress };
}

function waypointsOf(record: CampaignRecord): string[] {
  return record.progress.waypoints ?? [];
}

function advanceToTown(record: CampaignRecord): CampaignRecord {
  return {
    ...record,
    progress: {
      ...record.progress,
      node: town,
      completed: [start],
      unlocked: [start, town, fen],
      townVisits: 3,
    },
  };
}

test("actual campaign save capture → New Game B → load A restores A and exits its town safely", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/thornvael/");
  const a = advanceToTown(await newCampaign(page, true));
  // Seed earned map progress only; capture and loading run through the actual production UI.
  await storage(page, a);
  // Act I is one connected world, so the town has no map node; open its own address, as waypoint travel does.
  await page.goto(
    "/thornvael/?mission=thornwick-market&campaign=town-thornwick",
  );
  await page.waitForFunction(() => window.__game);
  await finishDialogue(page);
  // A returning town visit waives the opening purse/dialogue; handle either opening flow.
  await page.waitForFunction(
    () =>
      window.__game!.sim.tick >= 8 ||
      (window.__game!.sim.tick > 0 &&
        !document.getElementById("gothic-dialogue")!.hidden),
  );
  for (
    let i = 0;
    i < 6 && (await page.locator("#gothic-dialogue").isVisible());
    i++
  ) {
    await page.locator("#gothic-dialogue .gothic-continue-btn, #gothic-dialogue .optional-choice-btn").first().click();
  }
  await expect(page.locator("#gothic-dialogue")).toBeHidden();
  await page.locator("#btn-saves").click();
  await page.locator(".saves input[type=text]").fill("Campaign A");
  await page
    .getByRole("button", { name: "Save as new slot", exact: true })
    .click();
  await expect
    .poll(
      async () =>
        Object.values(await storage(page)).filter(
          (v) => "name" in v && v.name === "Campaign A",
        ).length,
    )
    .toBe(1);
  const entries = Object.entries(await storage(page));
  const [id, raw] = entries.find(
    ([, value]) => "name" in value && value.name === "Campaign A",
  )!;
  const captured = raw as SaveFile;
  expect(captured.saveVersion).toBe(SAVE_VERSION);
  expect(captured.state.node).toBe(town);
  expect(waypointsOf(captured.state.campaign!)).toEqual(
    expect.arrayContaining(waypointsOf(a)),
  );
  // The first town visit legitimately adds its arrival flag to the record.
  const capturedFlags = captured.state.campaign!.progress.flags ?? {};
  expect(capturedFlags).toMatchObject(a.progress.flags ?? {});
  expect(
    Object.keys(capturedFlags).filter(
      (key) => !(key in (a.progress.flags ?? {})),
    ),
  ).toEqual(["town-thornwick-arrival"]);
  expect(withoutQuestAndWaypointState(captured.state.campaign!)).toEqual(
    withoutQuestAndWaypointState(a),
  );
  expect(captured.state.campaign!.progress.quests).toBeDefined();

  await page.goto("/thornvael/");
  const b = await newCampaign(page, false);
  expect(b.progress.unlocked).toEqual([start]);
  await expect(page.locator(".sh-act1-atlas")).toContainText("Progress: 0 /");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page
    .getByRole("button", { name: "Load / Export Save", exact: true })
    .click();
  await page.getByRole("button", { name: /^Load: Campaign A/ }).click();
  await page.waitForURL((url) => url.searchParams.get("load") === id);
  await page.waitForFunction(() => window.__game);
  // The running mission writes its quest state into the record; everything else must match A.
  const restored = (await storage(page)).campaign as CampaignRecord;
  expect(waypointsOf(restored)).toEqual(expect.arrayContaining(waypointsOf(a)));
  expect(withoutQuestAndWaypointState(restored)).toEqual(
    withoutQuestAndWaypointState(a),
  );
  expect(restored.progress.quests).toBeDefined();
  const restoredPose = await page.evaluate(() =>
    (
      window as unknown as {
        __game: {
          animation(id: number): { clip: string; unresolved: boolean };
        };
      }
    ).__game.animation(0),
  );
  expect(["stand", "walk"]).toContain(restoredPose.clip);
  expect(restoredPose.unresolved).toBe(false);
  // Act I is one continuous world, so the town no longer has a map node: Save & Exit still
  // returns to the hub, and it must work on the restored record without touching the earlier save.
  await page.locator("#btn-save-exit").click();
  await page.locator("#confirm-dialog .confirm-btn-ok").click();
  await page.waitForURL(/\?menu=hub/);
  await expect(
    page.getByRole("button", { name: "New Game", exact: true }),
  ).toBeVisible();
  const afterTown = (await storage(page)).campaign as CampaignRecord;
  expect(afterTown.hero).toEqual(a.hero);
  expect(afterTown.progress.difficulty).toBe(2);
  expect(afterTown.progress.completed).toEqual([start]);
  expect(afterTown.progress.townVisits).toBe(a.progress.townVisits);
  expect(afterTown.carry?.hero.cls).toBe(1);
  expect(errors).toEqual([]);
});

test("campaign-only Export All → fresh browser context → import UI restores map progress", async ({
  page,
  browser,
}) => {
  await page.goto("/thornvael/");
  const a = advanceToTown(await newCampaign(page, true));
  await storage(page, a);
  await page.reload();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page
    .getByRole("button", { name: "Storage & Offline", exact: true })
    .click();
  const downloading = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export all saves", exact: true })
    .click();
  const download = await downloading;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const backup = Buffer.concat(chunks);
  const bundle = JSON.parse(backup.toString("utf8"));
  expect(bundle).toMatchObject({ thornvaelBundle: 3, saves: [], campaign: a });

  const fresh = await browser.newContext({
    viewport: { width: 900, height: 450 },
  });
  try {
    const restoredPage = await fresh.newPage();
    const errors: string[] = [];
    restoredPage.on("pageerror", (e) => errors.push(e.message));
    await restoredPage.goto(new URL("/thornvael/", page.url()).href);
    await restoredPage
      .getByRole("button", { name: "Settings", exact: true })
      .click();
    await restoredPage
      .getByRole("button", { name: "Back", exact: true })
      .click();
    await expect(
      restoredPage.getByRole("button", { name: "New Game", exact: true }),
    ).toBeVisible();
    expect(await storage(restoredPage)).toEqual({});
    await restoredPage
      .getByRole("button", { name: "Load / Export Save", exact: true })
      .click();
    const oldImportButton = await restoredPage
      .getByRole("button", { name: "Import a save file", exact: true })
      .elementHandle();
    const choosing = restoredPage.waitForEvent("filechooser");
    await restoredPage
      .getByRole("button", { name: "Import a save file", exact: true })
      .click();
    await (
      await choosing
    ).setFiles({
      name: "thornvael-all-saves.json",
      mimeType: "application/json",
      buffer: backup,
    });
    // The replaced button proves the async import has refreshed the shell's in-memory record too.
    await expect
      .poll(() => oldImportButton!.evaluate((button) => button.isConnected))
      .toBe(false);
    await expect
      .poll(async () => (await storage(restoredPage)).campaign)
      .toEqual(a);
    expect(Object.keys(await storage(restoredPage))).toEqual([
      "campaign",
      "characters",
    ]);
    await restoredPage
      .getByRole("button", { name: "Back", exact: true })
      .click();
    await restoredPage
      .getByRole("button", { name: "Continue", exact: true })
      .click();
    // Act I is one connected world: Continue launches straight into it, on the first open mission.
    await restoredPage.waitForURL(
      (url) =>
        url.searchParams.get("mission") === "act1-world" &&
        url.searchParams.get("campaign") === fen,
    );
    await restoredPage.waitForFunction(() =>
      Boolean((window as unknown as { __game?: unknown }).__game),
    );
    expect(errors).toEqual([]);
  } finally {
    await fresh.close();
  }
});
