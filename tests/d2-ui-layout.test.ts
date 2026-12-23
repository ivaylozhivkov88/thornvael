import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Minimap } from '../src/minimap';
import { Terrain, ObjectKind, type GameMap } from '../src/map';

const root = resolve(__dirname, '..');
const styleCss = readFileSync(resolve(root, 'src/style.css'), 'utf8');
const gothicHudCss = readFileSync(resolve(root, 'src/gothic-hud.css'), 'utf8');
const mainTs = readFileSync(resolve(root, 'src/main.ts'), 'utf8');
const heroUiTs = readFileSync(resolve(root, 'src/heroui.ts'), 'utf8');

/** Text of the last top-level `@media (min-width: 901px) { ... }` block holding the D2 split sheets. */
function d2DesktopBlock(): string {
  const marker = 'Q-UX: D2-style full-screen split hero screens';
  const at = styleCss.indexOf(marker);
  expect(at).toBeGreaterThan(-1);
  return styleCss.slice(at);
}

function cssRule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  const m = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  return m ? m[1] : '';
}

describe('D2-style split hero screens (desktop)', () => {
  it('makes Character Stats the full-height left half and Inventory & Equipment the full-height right half', () => {
    const block = d2DesktopBlock();
    const desktop = block.slice(block.indexOf('@media (min-width: 901px) {'));
    const charRule = cssRule(desktop, 'body #char-sheet.sheet');
    const invRule = cssRule(desktop, 'body #sheet.sheet');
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

  it('puts equipped slots, potions and pack in the left column and the large portrait in the right column', () => {
    const block = d2DesktopBlock();
    expect(block).toMatch(/\.hero-workspace\s*\{[^}]*display:\s*grid;[^}]*grid-template-areas:\s*"gear portrait"\s*"belt portrait"\s*"pack portrait";/s);
    expect(block).toMatch(/\.hero-loadout-panel\s*\{\s*grid-area:\s*gear;/);
    expect(block).toMatch(/\.hero-belt-panel\s*\{\s*grid-area:\s*belt;/);
    expect(block).toMatch(/\.hero-pack-panel\s*\{\s*grid-area:\s*pack;/);
    expect(block).toMatch(/\.hero-portrait-panel\s*\{[^}]*grid-area:\s*portrait;/);
    expect(block).toMatch(/\.hero-gear-board\.hero-gear-slots\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*var\(--slot-cell\)\);/);
    expect(block).toMatch(/\.hero-gear-board\.hero-gear-slots\s*\{[^}]*grid-template-rows:\s*repeat\(3,\s*var\(--slot-cell\)\);/);
    expect(block).toMatch(/\.hero-pack-grid\s*\{[^}]*grid-template-columns:\s*repeat\(6,\s*var\(--pack-cell\)\);/);
    expect(block).toMatch(/\.hero-pack-grid\s*\{[^}]*grid-template-rows:\s*repeat\(4,\s*var\(--pack-cell\)\);/);
    // DOM: 4 potion slots mirror the HUD belt categories; portrait is rendered as its own column.
    expect(heroUiTs).toContain("workspace.append(this.renderEquipment(h), this.renderBelt(h), this.renderPack(h), this.renderPortrait(h))");
    expect(heroUiTs).toContain("'hero-potion-row'");
    expect(heroUiTs).toContain('belt.heal');
    expect(heroUiTs).toContain('belt.mana');
    expect(heroUiTs).toContain('belt.greater');
    expect(heroUiTs).toContain('belt.buff');
    expect(heroUiTs).toContain("'hero-portrait-panel'");
  });

  it('keeps the paperdoll art at its native 597:800 aspect ratio without stretching', () => {
    const block = d2DesktopBlock();
    expect(block).toMatch(/\.hero-portrait-panel \.hero-figure\.hero-doll\s*\{[^}]*container-type:\s*size;/);
    expect(block).toMatch(/\.hero-doll \.doll-stack\s*\{[^}]*width:\s*min\(100cqw,\s*calc\(100cqh \* 597 \/ 800\)\);/);
    expect(block).toMatch(/\.hero-doll \.doll-stack\s*\{[^}]*aspect-ratio:\s*597 \/ 800;/);
    expect(block).toMatch(/\.hero-doll \.doll-stack > img:first-child\s*\{[^}]*object-fit:\s*contain;/);
  });

  it('splits Character Stats into Attributes+Skills (left) and Combat+Resistances (right) with a divider', () => {
    const block = d2DesktopBlock();
    expect(block).toMatch(/\.hero-char-cols\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*0\.82fr\)\s+minmax\(0,\s*1\.18fr\);/);
    expect(block).toMatch(/\.hero-char-left\s*\{[^}]*border-right:\s*1px solid/);
    expect(block).toMatch(/\.hero-char-left \.hero-skills-strip\s*\{[^}]*margin-top:\s*auto;/);
    expect(block).toMatch(/\.hero-char-right \.hero-res-section\s*\{[^}]*margin-top:/);
    expect(heroUiTs).toMatch(/right\.append\(combatList\);[\s\S]*right\.append\(resSec\);/);
    expect(heroUiTs).toMatch(/left\.append\(attrList\);[\s\S]*left\.append\(skillsStrip\);[\s\S]*left\.append\(treeDrawer\);[\s\S]*cols\.append\(left, right\);/);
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

  it('still lets the pause menu pause through userPause and the frame gate pauses any modal', () => {
    // RDY8 + 386eaaf6: the frame step gate pauses while Saves or any modal overlay is open.
    expect(mainTs).toContain('function isSimPaused(): boolean {');
    expect(mainTs).toMatch(/function isSimPaused\(\): boolean \{\s*return simulationPaused\(\{\s*hidden,\s*userPause,\s*savesOpen: saveUi\.open \|\| isAnyModalOpen\(\),/);
    expect(mainTs).toContain('userPause = true;');
  });
});

describe('D2-style transparent automap', () => {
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
