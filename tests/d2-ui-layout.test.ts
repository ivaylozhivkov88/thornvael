import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Minimap } from '../src/minimap';
import { Terrain, ObjectKind, type GameMap } from '../src/map';

const root = resolve(__dirname, '..');
const styleCss = readFileSync(resolve(root, 'src/style.css'), 'utf8');
const gothicHudCss = readFileSync(resolve(root, 'src/gothic-hud.css'), 'utf8');
const mainTs = readFileSync(resolve(root, 'src/main.ts'), 'utf8');

/** Text of the last top-level `@media (min-width: 901px) { ... }` block holding the D2 split sheets. */
function d2DesktopBlock(): string {
  const marker = 'Q-UX: Diablo II-style full-screen split hero screens';
  const at = styleCss.indexOf(marker);
  expect(at).toBeGreaterThan(-1);
  return styleCss.slice(at);
}

function cssRule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  const m = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  return m ? m[1] : '';
}

describe('Diablo II-style split hero screens (desktop)', () => {
  it('makes Character Stats the full-height left half and Inventory & Equipment the full-height right half', () => {
    const block = d2DesktopBlock();
    const charRule = cssRule(block, 'body #char-sheet.sheet');
    const invRule = cssRule(block, 'body #sheet.sheet');
    expect(charRule).toMatch(/left:\s*0;/);
    expect(charRule).toMatch(/right:\s*auto;/);
    expect(charRule).toMatch(/width:\s*50vw;/);
    expect(charRule).toMatch(/max-width:\s*50vw;/);
    expect(charRule).toMatch(/top:\s*0;/);
    expect(charRule).toMatch(/bottom:\s*0;/);
    expect(charRule).toMatch(/height:\s*100dvh;/);
    expect(charRule).toMatch(/max-height:\s*100dvh;/);
    expect(charRule).toMatch(/flex-direction:\s*column;/);

    expect(invRule).toMatch(/right:\s*0;/);
    expect(invRule).toMatch(/left:\s*auto;/);
    expect(invRule).toMatch(/width:\s*50vw;/);
    expect(invRule).toMatch(/max-width:\s*50vw;/);
    expect(invRule).toMatch(/top:\s*0;/);
    expect(invRule).toMatch(/bottom:\s*0;/);
    expect(invRule).toMatch(/height:\s*100dvh;/);
    expect(invRule).toMatch(/max-height:\s*100dvh;/);
    expect(invRule).toMatch(/flex-direction:\s*column;/);
  });

  it('keeps the large paperdoll on top and an 8x3 pack grid below on the right half', () => {
    const block = d2DesktopBlock();
    expect(block).toMatch(/\.hero-workspace\s*\{[^}]*flex-direction:\s*column;/);
    expect(block).toMatch(/\.hero-gear-board\.with-doll\s*\{[^}]*grid-template-columns:\s*var\(--eq-cell\)\s+minmax\(0,\s*1fr\)\s+var\(--eq-cell\);/);
    expect(block).toMatch(/\.hero-pack-grid\s*\{[^}]*grid-template-columns:\s*repeat\(8,\s*var\(--pack-cell\)\);/);
    expect(block).toMatch(/\.hero-pack-grid\s*\{[^}]*grid-template-rows:\s*repeat\(3,\s*var\(--pack-cell\)\);/);
  });
});

describe('Hero sheets do not pause the game', () => {
  it('does not treat the open hero sheets as a blocking modal in isAnyModalOpen', () => {
    const start = mainTs.indexOf('function isAnyModalOpen(): boolean {');
    expect(start).toBeGreaterThan(-1);
    const end = mainTs.indexOf('\n}', start);
    const body = mainTs.slice(start, end);
    expect(body).not.toContain('heroUi.isOpen');
    expect(body).toContain('pmOpen');
  });

  it('still lets the pause menu pause through userPause', () => {
    expect(mainTs).toMatch(/if \(!hidden && !userPause\) \{/);
    expect(mainTs).toContain('userPause = true;');
  });
});

describe('Diablo II-style transparent automap', () => {
  it('never paints an opaque black panel background in CSS', () => {
    const rule = cssRule(gothicHudCss, '#minimap');
    expect(rule).toMatch(/background:\s*radial-gradient/);
    expect(rule).not.toMatch(/#000\b/);
    expect(rule).not.toMatch(/rgb\(0,\s*0,\s*0\)/);
    expect(rule).toMatch(/pointer-events:\s*none;/);
    expect(rule).toMatch(/z-index:\s*14;/);
    expect(rule).toMatch(/inset:\s*0;/);
  });

  it('clears the canvas transparently and sketches only translucent light overlays', () => {
    const calls: string[] = [];
    const styles: string[] = [];
    const ctx: Record<string, unknown> = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      imageSmoothingEnabled: true,
      lineCap: 'round',
      lineJoin: 'round',
      setTransform: (...args: unknown[]) => calls.push(`setTransform:${args.join(',')}`),
      clearRect: (...args: unknown[]) => calls.push(`clearRect:${args.join(',')}`),
      save: () => {},
      restore: () => {},
      translate: () => {},
      beginPath: () => {},
      closePath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      arc: () => {},
      fill: () => {
        styles.push(String(ctx.fillStyle));
      },
      stroke: () => {
        styles.push(String(ctx.strokeStyle));
      },
      fillRect: () => {
        styles.push(String(ctx.fillStyle));
      },
      strokeRect: () => {
        styles.push(String(ctx.strokeStyle));
      },
    };
    const canvas = {
      width: 0,
      height: 0,
      clientWidth: 640,
      clientHeight: 360,
      classList: { contains: () => false },
      getContext: () => ctx,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 360 }),
    } as unknown as HTMLCanvasElement;

    const w = 8;
    const h = 8;
    const map: GameMap = {
      w,
      h,
      terrain: new Uint8Array(w * h).fill(Terrain.Grass),
      height: new Uint8Array(w * h),
      blocked: new Uint8Array(w * h),
      objects: [{ kind: ObjectKind.Tree, x: 3, y: 3 }, { kind: ObjectKind.House, x: 5, y: 2 }],
      light: new Uint8Array(w * h).fill(255),
    };
    map.terrain[2 * w + 2] = Terrain.Water;
    map.blocked[2 * w + 2] = 1;
    map.terrain[4 * w + 4] = Terrain.Rock;
    map.blocked[4 * w + 4] = 1;

    const sim = {
      fogVersion: 1,
      explored: new Uint8Array(w * h).fill(1),
      visible: new Uint8Array(w * h).fill(1),
      shrines: [{ x: 1, y: 1 }],
      count: 3,
      team: new Uint8Array([0, 0, 1]),
      x: new Int32Array([4 * 256, 3 * 256, 6 * 256]),
      y: new Int32Array([4 * 256, 4 * 256, 2 * 256]),
      hidden: new Uint8Array(3),
      cb: { hp: new Int32Array([100, 100, 100]) },
      hero: { id: 0 },
    };
    const minimap = new Minimap(canvas, map);
    minimap.setQuestGoal(6, 6);
    minimap.draw(sim as never, { x0: 0, y0: 0, x1: 20, y1: 11.25 }, new Set([0]));

    expect(calls.some((c) => c.startsWith('clearRect:'))).toBe(true);
    expect(styles.length).toBeGreaterThan(0);
    // No opaque background or opaque black fills anywhere in the sketch.
    for (const s of styles) {
      expect(s).not.toMatch(/^#000(000)?$/i);
      expect(s).not.toMatch(/rgb\(0,\s*0,\s*0\)/);
      const rgba = /^rgba\([^)]*,\s*([0-9.]+)\)$/.exec(s);
      if (rgba) expect(Number(rgba[1])).toBeLessThan(1);
    }
    // Terrain washes and light outlines are present, including the hero marker.
    expect(styles.some((s) => /^rgba\(160,\s*214,\s*255/.test(s))).toBe(true);
    expect(styles.some((s) => /^rgba\(255,\s*224,\s*130/.test(s))).toBe(true);
    expect(styles.some((s) => s === '#ffe066')).toBe(true);
  });
});
