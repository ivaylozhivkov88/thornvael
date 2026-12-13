#!/usr/bin/env node
/**
 * T-044 boot probe: how long the Act I start really takes and where the time goes.
 *
 * Loads the real game start in headless Chromium and records, relative to
 * navigation start:
 *   - every loading-screen status change (text + bar width) and when it happened
 *   - when the loading screen was removed
 *   - when the debug bridge (window.__game) appeared, i.e. the first playable frame
 *   - rAF gaps over 250 ms between the first frame and the end of the window
 *   - window.__tvBoot marks, when the app publishes them
 *
 *   node tools/boot-probe.mjs --url "http://127.0.0.1:5176/thornvael/?mission=ford&hero=warrior,m,medium" --out .planning/t-044-boot.json --runs 3
 *
 * Reads a running Vite dev server (or any origin) and writes only --out.
 */
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith("--"))
    args.set(
      a.slice(2),
      process.argv[i + 1]?.startsWith("--")
        ? true
        : (process.argv[++i] ?? true),
    );
}
const url = String(
  args.get("url") ??
    process.env.BOOT_URL ??
    "http://127.0.0.1:5176/thornvael/?mission=ford&hero=warrior,m,medium",
);
const runs = Math.max(1, Number(args.get("runs") ?? 1));
const settleMs = Math.max(0, Number(args.get("settle") ?? 2500));
const out = args.get("out");
const channel = process.env.PW_CHANNEL || undefined;

const INIT = () => {
  const s = (window.__probe = {
    t0: performance.now(),
    stages: [],
    hiddenAt: 0,
    gameAt: 0,
    firstFrameAt: 0,
    longFrames: [],
    longTasks: [],
    resources: [],
    boot: [],
  });
  const watchStatus = () => {
    const root = document.getElementById("tv-loading-screen");
    if (!root) return false;
    const statusEl = root.querySelector(".tv-loading-status");
    const barEl = root.querySelector(".tv-loading-bar-fill");
    let last = "";
    const sample = () => {
      const text = statusEl?.textContent ?? "";
      const width = barEl?.style.width ?? "";
      const key = `${text}|${width}`;
      if (key !== last) {
        last = key;
        s.stages.push({ t: Math.round(performance.now() - s.t0), text, width });
      }
    };
    sample();
    new MutationObserver(sample).observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["style"],
    });
    new MutationObserver(() => {
      const el = document.getElementById("tv-loading-screen");
      if (!s.hiddenAt && (!el || el.hidden || el.style.display === "none"))
        s.hiddenAt = Math.round(performance.now() - s.t0);
      if (!s.gameAt && window.__game)
        s.gameAt = Math.round(performance.now() - s.t0);
    }).observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["hidden", "style"],
    });
    return true;
  };
  const watchRoot = () => {
    if (watchStatus()) return;
    const root = document.documentElement ?? document;
    const boot = new MutationObserver(() => {
      if (watchStatus()) boot.disconnect();
    });
    boot.observe(root, { childList: true, subtree: true });
  };
  if (document.documentElement) watchRoot();
  else document.addEventListener("DOMContentLoaded", watchRoot, { once: true });
  let lastFrame = 0;
  const tick = () => {
    const now = performance.now();
    if (!s.firstFrameAt) s.firstFrameAt = Math.round(now - s.t0);
    else if (lastFrame && now - lastFrame > 250)
      s.longFrames.push({
        t: Math.round(now - s.t0),
        ms: Math.round(now - lastFrame),
      });
    lastFrame = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // Long tasks (>50 ms main-thread blocks) and slow resource fetches, so the
  // boot can be attributed without editing the renderer.
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        s.longTasks.push({
          t: Math.round(e.startTime - s.t0),
          ms: Math.round(e.duration),
        });
    }).observe({ type: "longtask", buffered: true });
  } catch {}
  try {
    const res = () => {
      s.resources = performance
        .getEntriesByType("resource")
        .map((r) => ({
          name: r.name.split("/").slice(-2).join("/"),
          start: Math.round(r.startTime),
          dur: Math.round(r.duration),
          size: r.transferSize,
        }))
        .filter((r) => r.dur > 40 || r.size > 200_000)
        .sort((a, b) => b.dur - a.dur)
        .slice(0, 12);
    };
    if (document.readyState === "complete") res();
    else addEventListener("load", () => setTimeout(res, 1500), { once: true });
  } catch {}
};

const browser = await chromium.launch({ channel });
const results = [];
for (let run = 0; run < runs; run++) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(INIT);
  const started = Date.now();
  await page.goto(url, { waitUntil: "commit" });
  await page
    .waitForFunction(() => window.__game, null, { timeout: 180_000 })
    .catch(() => undefined);
  const gameAt = Date.now() - started;
  await page.waitForTimeout(settleMs);
  const probe = await page.evaluate(() => {
    const p = window.__probe;
    return p ? { ...p, boot: window.__tvBoot ?? [] } : null;
  });
  results.push({
    run: run + 1,
    wallGameReadyMs: gameAt,
    errors,
    ...(probe ?? {}),
  });
  await page.close();
}
await browser.close();

const summary = results.map((r) => ({
  run: r.run,
  gameReadyMs: r.gameAt || r.wallGameReadyMs,
  screenGoneMs: r.hiddenAt,
  firstFrameMs: r.firstFrameAt,
  longFrames: r.longFrames?.length ?? 0,
  stages: r.stages,
}));
console.log(JSON.stringify(summary, null, 2));
if (results.some((r) => r.errors.length))
  console.error(
    JSON.stringify(
      results.map((r) => r.errors),
      null,
      2,
    ),
  );
if (out) writeFileSync(out, JSON.stringify({ url, results }, null, 2));
