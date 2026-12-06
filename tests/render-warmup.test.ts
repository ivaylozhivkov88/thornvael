import { describe, expect, it, vi } from 'vitest';
import { generateMap } from '../src/map';
import { Renderer } from '../src/render';

const canvas = {
  addEventListener: () => {},
  removeEventListener: () => {},
} as unknown as HTMLCanvasElement;

interface WarmupHooks {
  quality: number;
  app: unknown;
  extraAtlases: unknown;
  warmupGpuUploads: () => Promise<void>;
}

function makeRenderer(quality: number) {
  const renderer = new Renderer(canvas, generateMap(7));
  const upload = vi.fn(async () => {});
  const initSource = vi.fn();
  const hooks = renderer as unknown as WarmupHooks;
  hooks.quality = quality;
  hooks.app = {
    renderer: { prepare: { upload }, texture: { initSource } },
    stage: {},
  };
  hooks.extraAtlases = {
    projectiles: { baseTexture: { source: { id: 'projectiles' } } },
    townnpcs: null,
  };
  return { hooks, upload, initSource };
}

describe('Renderer A-12 GPU warm-up', () => {
  it('uploads the assembled stage and the lazily-bound extra atlases before gameplay', async () => {
    const { hooks, upload, initSource } = makeRenderer(2);
    await hooks.warmupGpuUploads();
    expect(upload).toHaveBeenCalledTimes(1);
    expect(initSource).toHaveBeenCalledTimes(1);
    expect(initSource).toHaveBeenCalledWith({ id: 'projectiles' });
  });

  it('does no extra GPU work on Low quality', async () => {
    const { hooks, upload, initSource } = makeRenderer(0);
    await hooks.warmupGpuUploads();
    expect(upload).not.toHaveBeenCalled();
    expect(initSource).not.toHaveBeenCalled();
  });

  it('still warms the stage when the extra atlases failed to load', async () => {
    const { hooks, upload, initSource } = makeRenderer(1);
    hooks.extraAtlases = null;
    await hooks.warmupGpuUploads();
    expect(upload).toHaveBeenCalledTimes(1);
    expect(initSource).not.toHaveBeenCalled();
  });

  it('survives a renderer without the optional prepare plugin', async () => {
    const { hooks, initSource } = makeRenderer(2);
    hooks.app = { renderer: { texture: { initSource } }, stage: {} };
    await expect(hooks.warmupGpuUploads()).resolves.toBeUndefined();
    expect(initSource).toHaveBeenCalledTimes(1);
  });
});
