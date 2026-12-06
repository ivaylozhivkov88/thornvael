#!/usr/bin/env node
/**
 * A-12 `fps_stall` probe.
 *
 * Loads the real battle view (`?battle&playtest=1`) in headless Chromium, then
 * reports the three things that D4-A12's CDP profile blamed for stalls: Pixi
 * GL-program creation, long rAF frames (the same 250 ms rule the telemetry
 * watcher uses) and CPU self-time from a DevTools profile.
 *
 *   node tools/a12-stall-probe.mjs --minutes 4 --out .planning/a12-probe.json
 *
 * Reads the running Vite dev server (A12_URL, default http://127.0.0.1:5199/thornvael/).
 * No login, no build, no state written to the repo besides --out.
 */
import { chromium } from 'playwright';

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--'))
    args.set(a.slice(2), process.argv[i + 1]?.startsWith('--') ? true : (process.argv[++i] ?? true));
}
const minutes = Number(args.get('minutes') ?? 4);
const url = String(args.get('url') ?? process.env.A12_URL ?? 'http://127.0.0.1:5199/thornvael/?battle&playtest=1');
const profileFirstSec = Number(args.get('profile-first') ?? 30);
const profileLateSec = Number(args.get('profile-late') ?? 45);
const quality = args.has('quality') ? Number(args.get('quality')) : 2;
const out = args.get('out');

// Hooks installed before any app code runs. Pixi compiles its batcher, graphics,
// text and filter programs lazily on first use, so the count after the first
// rendered frame is exactly the warm-up work that shows up as a stall.
const INIT = (cfg) => {
  // SwiftShader classifies as a tier-0 device, so the game would start at Low
  // quality and skip the warm-up entirely. Pin the quality like a desktop
  // playtest so before/after runs measure the same code path.
  try {
    if (cfg && cfg.quality !== null) localStorage.setItem('thornvael.quality', String(cfg.quality));
    else localStorage.removeItem('thornvael.quality');
  } catch {}
  const state = (window.__a12 = {
    createdAt: performance.now(),
    firstFrameAt: 0,
    gameplayStartAt: 0,
    programs: [],
    links: 0,
    drawCalls: 0,
    firstUse: new Map(),
    getProgramParameter: 0,
    getExtension: 0,
    texImage2D: 0,
    texUploads: [],
    shaderSrc: new Map(),
    frames: [],
    longFrames: [],
  });
  // The loading overlay is removed only after the renderer and atlases are
  // ready; everything compiled before that is "warm-up", everything after is a
  // stall source.
  const watchLoading = () => {
    const el = document.getElementById('tv-loading-screen');
    if (!el) {
      if (!state.gameplayStartAt) state.gameplayStartAt = performance.now();
      return;
    }
    const obs = new MutationObserver(() => {
      if (!document.getElementById('tv-loading-screen')) {
        state.gameplayStartAt = performance.now();
        obs.disconnect();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchLoading);
  else watchLoading();
  const wrapCtor = (name) => {
    const C = window[name];
    if (!C) return;
    const { createProgram, linkProgram, getProgramParameter, getExtension, compileShader, texImage2D, useProgram } =
      C.prototype;
    C.prototype.createProgram = function () {
      const p = createProgram.call(this);
      const stack = (new Error().stack || '').split('\n').slice(2, 6).join(' | ');
      state.programs.push({ at: performance.now(), p, stack });
      return p;
    };
    C.prototype.compileShader = function (sh) {
      try {
        state.shaderSrc.set(sh, String(this.getShaderSource(sh)).slice(0, 300));
      } catch {}
      return compileShader.call(this, sh);
    };
    C.prototype.linkProgram = function (p) {
      state.links++;
      const rec = state.programs.find((r) => r.p === p);
      if (rec && !rec.sources) {
        try {
          rec.sources = this.getAttachedShaders(p).map((sh) => state.shaderSrc.get(sh) || '');
          const m = (rec.sources[0] || '').match(/#define SHADER_NAME (\S+)/);
          rec.name = m ? m[1] : '';
        } catch {}
      }
      return linkProgram.call(this, p);
    };
    C.prototype.useProgram = function (p) {
      state.drawCalls++;
      if (!state.firstUse.has(p)) {
        state.firstUse.set(p, {
          at: Math.round(performance.now() - state.createdAt),
          stack: (new Error().stack || '').split('\n').slice(2, 8).join(' | '),
        });
      }
      return useProgram.call(this, p);
    };
    C.prototype.getProgramParameter = function (...a) {
      state.getProgramParameter++;
      return getProgramParameter.apply(this, a);
    };
    C.prototype.getExtension = function (...a) {
      state.getExtension++;
      return getExtension.apply(this, a);
    };
    C.prototype.texImage2D = function (...a) {
      state.texImage2D++;
      const t0 = performance.now();
      const r = texImage2D.apply(this, a);
      const dt = performance.now() - t0;
      // arg shapes: (target, level, internalformat, w, h, border, format, type, pixels)
      const w = typeof a[3] === 'number' ? a[3] : 0;
      const h = typeof a[4] === 'number' ? a[4] : 0;
      state.texUploads.push({ at: Math.round(t0 - state.createdAt), w, h, ms: Math.round(dt) });
      return r;
    };
  };
  wrapCtor('WebGLRenderingContext');
  wrapCtor('WebGL2RenderingContext');
  const raf = window.requestAnimationFrame.bind(window);
  let last = -1;
  const tick = (now) => {
    if (!state.firstFrameAt) state.firstFrameAt = now;
    if (last >= 0) {
      const d = now - last;
      state.frames.push(d);
      if (d > 200) state.longFrames.push({ t: Math.round(now - state.createdAt), ms: Math.round(d) });
    }
    last = now;
    raf(tick);
  };
  raf(tick);
};

function summarizeProfile(profile) {
  const byId = new Map();
  for (const n of profile.nodes) byId.set(n.id, n);
  const self = new Map();
  const dt = profile.timeDeltas;
  for (let i = 0; i < profile.samples.length; i++) {
    const node = byId.get(profile.samples[i]);
    if (!node) continue;
    const name = node.callFrame.functionName || '(anonymous)';
    const url = node.callFrame.url || '';
    const key = `${name} @ ${url.split('/').pop()}`;
    self.set(key, (self.get(key) ?? 0) + (dt[i] ?? 0) / 1000);
  }
  return [...self.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([fn, ms]) => ({ fn, ms: Math.round(ms) }));
}

const browser = await chromium.launch({
  args: args.has('gpu')
    ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-gpu-vsync']
    : ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-gpu-vsync'],
});
const page = await browser.newPage({ viewport: { width: 900, height: 450 } });
await page.addInitScript(INIT, { quality });
const renderErrors = [];
page.on('console', (m) => {
  const text = m.text();
  if (text.includes('[a12]') || text.includes('[quality]'))
    console.log(`[console ${Math.round(Date.now() - t0)}] ${text}`);
  // A GPU-process reset makes Pixi fail shader compilation, and a failed atlas
  // fetch changes the load profile; those runs are not comparable, so flag them.
  if (/Could not initialize shader|context may be lost|WebGL context lost|Core atlas fallback/i.test(text))
    renderErrors.push(text.slice(0, 160));
});
const cdp = await page.context().newCDPSession(page);
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 200 });

const t0 = Date.now();
await page.goto(url, { waitUntil: 'domcontentloaded' });
const firstProfile = profileFirstSec > 0;
if (firstProfile) await cdp.send('Profiler.start');
await page.waitForTimeout(Math.max(1, profileFirstSec) * 1000);
let profileA = null;
if (firstProfile) profileA = (await cdp.send('Profiler.stop')).profile;

// Late window: catches the steady-state combat profile, where GC would show.
if (profileLateSec > 0) await cdp.send('Profiler.start');
const totalMs = minutes * 60_000;
const elapsed = Date.now() - t0;
const remain = Math.max(0, totalMs - elapsed - (profileLateSec > 0 ? profileLateSec * 1000 : 0));
if (remain > 0) await page.waitForTimeout(remain);
let profileB = null;
if (profileLateSec > 0) profileB = (await cdp.send('Profiler.stop')).profile;

const state = await page.evaluate(() => {
  const s = window.__a12;
  let events = [];
  try {
    events = JSON.parse(localStorage.getItem('thornvael:playtest') || '[]');
  } catch {}
  const stall = events.filter((e) => e.kind === 'fps_stall');
  return {
    elapsedMs: Math.round(performance.now() - s.createdAt),
    firstFrameAt: Math.round(s.firstFrameAt - s.createdAt),
    gameplayStartAt: Math.round(s.gameplayStartAt - s.createdAt),
    programs: s.programs.map((p) => Math.round(p.at - s.createdAt)),
    programDetail: s.programs.map((p) => ({
      at: Math.round(p.at - s.createdAt),
      name: p.name || '',
      firstUse: s.firstUse.get(p.p) || null,
      usedBeforeGameplay: s.firstUse.has(p.p) && s.firstUse.get(p.p).at < s.gameplayStartAt - s.createdAt,
      stack: p.stack,
      frag: (p.sources?.[0] || '').slice(0, 120).replace(/\s+/g, ' '),
    })),
    texImage2D: s.texImage2D,
    texUploads: s.texUploads,
    links: s.links,
    getProgramParameter: s.getProgramParameter,
    getExtension: s.getExtension,
    frames: s.frames.length,
    longFrames: s.longFrames,
    telemetryStalls: stall.map((e) => ({ t: e.t, ms: e.value })),
    eventKinds: events.reduce((acc, e) => ((acc[e.kind] = (acc[e.kind] ?? 0) + 1), acc), {}),
  };
});

const afterGameplay = state.programDetail.filter((p) => state.gameplayStartAt > 0 && p.at > state.gameplayStartAt);
const result = {
  url,
  minutes,
  elapsedMs: state.elapsedMs,
  firstFrameAt: state.firstFrameAt,
  gameplayStartAt: state.gameplayStartAt,
  texImage2D: state.texImage2D,
  texUploads: state.texUploads,
  frames: state.frames,
  longFrameCount: state.longFrames.length,
  longFrameMs: state.longFrames.reduce((a, f) => a + f.ms, 0),
  longFrames: state.longFrames,
  telemetryStalls: state.telemetryStalls,
  telemetryStallCount: state.telemetryStalls.length,
  telemetryStallMaxMs: state.telemetryStalls.reduce((a, e) => Math.max(a, e.ms), 0),
  programsTotal: state.programs.length,
  programsAfterGameplayStart: afterGameplay.length,
  programDetail: state.programDetail,
  drawCalls: state.drawCalls,
  programTimes: state.programs,
  links: state.links,
  getProgramParameter: state.getProgramParameter,
  getExtension: state.getExtension,
  topSelfA: profileA ? summarizeProfile(profileA) : null,
  topSelfB: profileB ? summarizeProfile(profileB) : null,
  eventKinds: state.eventKinds,
  renderErrors,
  invalid: renderErrors.length > 0,
};
console.log(JSON.stringify(result, null, 2));
if (out) {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(out, JSON.stringify(result, null, 2));
}
await browser.close();
