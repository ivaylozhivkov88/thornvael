import { afterEach, describe, expect, it } from 'vitest';
import {
  clearActiveProbeRecorder,
  installRedditProbeRenderStats,
  probeRenderStats,
  PROBE_STATS_WINDOW,
  RenderStatsWindow,
} from '../src/probe-render-stats';
import {
  compositeDiagnostics,
  compositeSignature,
  createProbeUnitCompositor,
  UnitCompositeTracker,
} from '../src/probe-unit-composite';

afterEach(() => {
  clearActiveProbeRecorder();
});

function fakeGl() {
  const calls = { drawElements: 0, drawArrays: 0, bindTexture: 0 };
  const gl = {
    drawElements() { calls.drawElements++; },
    drawArrays() { calls.drawArrays++; },
    bindTexture() { calls.bindTexture++; },
  };
  return { gl, calls };
}

describe('reddit probe render stats', () => {
  it('is a no-op when the probe flag is off', () => {
    const { gl, calls } = fakeGl();
    const originalBind = gl.bindTexture;
    const app = { renderer: { gl } };
    expect(installRedditProbeRenderStats(app, false)).toBeNull();
    expect(installRedditProbeRenderStats(null, true)).toBeNull();
    expect(gl.bindTexture).toBe(originalBind);
    gl.bindTexture();
    gl.drawElements();
    expect(calls.bindTexture).toBe(1);
    expect(calls.drawElements).toBe(1);
    expect(probeRenderStats().samples).toBe(0);
  });

  it('counts draw calls and texture binds per frame when on', () => {
    const { gl, calls } = fakeGl();
    const app = { renderer: { gl } };
    const rec = installRedditProbeRenderStats(app, true);
    expect(rec).not.toBeNull();
    rec!.beginFrame();
    gl.bindTexture();
    gl.bindTexture();
    gl.drawElements();
    gl.drawArrays();
    rec!.endFrame(1000);
    rec!.beginFrame();
    gl.bindTexture();
    gl.drawElements();
    rec!.endFrame(1016);
    const s = rec!.stats();
    expect(s.samples).toBe(2);
    expect(s.drawCalls).toBe(1.5);
    expect(s.textureBinds).toBe(1.5);
    expect(s.fps).toBeCloseTo(1000 / 16, 1);
    expect(s.lastFrame.drawCalls).toBe(1);
    expect(calls).toEqual({ drawElements: 2, drawArrays: 1, bindTexture: 3 });
    // stats provider is live while on
    expect(probeRenderStats().samples).toBe(2);
  });

  it('keeps only the last N frames and averages them', () => {
    const w = new RenderStatsWindow(3);
    w.push({ drawCalls: 10, textureBinds: 5, at: 0 });
    w.push({ drawCalls: 2, textureBinds: 1, at: 10 });
    w.push({ drawCalls: 4, textureBinds: 3, at: 20 });
    w.push({ drawCalls: 6, textureBinds: 2, at: 30 });
    const s = w.snapshot();
    expect(s.samples).toBe(3);
    expect(s.drawCalls).toBe(4);
    expect(s.textureBinds).toBe(2);
    expect(s.fps).toBe(100);
    expect(PROBE_STATS_WINDOW).toBe(300);
  });
});

describe('reddit probe RenderTexture compositing', () => {
  it('creates no compositor / RenderTexture when the probe is off', () => {
    let renderCalls = 0;
    const renderer = { resolution: 1, render: () => { renderCalls++; } };
    expect(createProbeUnitCompositor(renderer, false)).toBeNull();
    expect(createProbeUnitCompositor(null, true)).toBeNull();
    expect(createProbeUnitCompositor({ resolution: 1 }, true)).toBeNull();
    expect(renderCalls).toBe(0);
    // no compositor means no diagnostics entry point either
    expect(compositeDiagnostics()).toBeNull();
  });

  it('builds a signature that changes with equipment tint and frame', () => {
    const base = {
      unit: 'hero',
      layers: [
        { texture: 1, tint: 0xffffff, sx: 1, sy: 1 },
        { texture: 2, tint: 0x1e40af, sx: 1, sy: 1 },
        { texture: 3, tint: 0x93816c, sx: 1, sy: 1 },
        { texture: 4, tint: 0xf59e0b, sx: 1, sy: 1 },
      ],
      equipment: 'hero',
    };
    const s0 = compositeSignature(base);
    expect(compositeSignature(base)).toBe(s0);
    // equipment swap: armour tint changes
    const armourSwapped = compositeSignature({
      ...base,
      layers: base.layers.map((l, i) => (i === 2 ? { ...l, tint: 0xd6dce8 } : l)),
    });
    expect(armourSwapped).not.toBe(s0);
    // frame change: layer texture changes
    const frameChanged = compositeSignature({
      ...base,
      layers: base.layers.map((l, i) => (i === 0 ? { ...l, texture: 99 } : l)),
    });
    expect(frameChanged).not.toBe(s0);
  });

  it('rebuilds only when the appearance signature changes', () => {
    const tracker = new UnitCompositeTracker();
    const stand = 'hero|hero|1:ffffff:1:1,2:1e40af:1:1,3:93816c:1:1,4:f59e0b:1:1';
    const plate = 'hero|hero|1:ffffff:1:1,2:1e40af:1:1,3:d6dce8:1:1,4:f59e0b:1:1';
    const walk = 'hero|hero|9:ffffff:1:1,2:1e40af:1:1,3:d6dce8:1:1,4:f59e0b:1:1';
    expect(tracker.needsBuild(0, stand)).toBe(true);
    expect(tracker.needsBuild(0, stand)).toBe(false);
    expect(tracker.needsBuild(0, stand)).toBe(false);
    expect(tracker.buildCount).toBe(1);
    // equipment change forces exactly one rebuild
    expect(tracker.needsBuild(0, plate)).toBe(true);
    expect(tracker.needsBuild(0, plate)).toBe(false);
    expect(tracker.buildCount).toBe(2);
    // animation frame is appearance too
    expect(tracker.needsBuild(0, walk)).toBe(true);
    expect(tracker.buildCount).toBe(3);
    // unrelated slot stays independent
    expect(tracker.needsBuild(1, stand)).toBe(true);
    expect(tracker.tracked).toBe(2);
    tracker.forget(0);
    expect(tracker.needsBuild(0, walk)).toBe(true);
  });
});
