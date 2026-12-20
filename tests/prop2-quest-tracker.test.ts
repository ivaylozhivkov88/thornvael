import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadDoc } from '../src/mapdoc';
import { scatterFoes } from '../src/scatter';
import { zoneTasks } from '../src/missionui';

/**
 * PROP2 (Prophecia lesson 2): the folded HUD quest tracker must show the whole next step.
 * Before: the collapsed row was capped at 320px with nowrap/ellipsis, so the Act 1 m01 step
 * "Clear Thornwick Outskirts: Slay Briar Matron and take the Ford Ledger" (475-512px live)
 * was cut to "Clear Thornwick Outskirts: Slay Briar Mat...". After: wrapping up to 2 lines
 * with a 560px cap on desktop and the full width with 4-line clamp on compact phones.
 */

const root = resolve(__dirname, '..');
const styleCss = readFileSync(resolve(root, 'src/style.css'), 'utf8');
const missionUiSrc = readFileSync(resolve(root, 'src/missionui.ts'), 'utf8');
const raw = JSON.parse(
  readFileSync(new URL('../src/worlds/act1-world.map.json', import.meta.url), 'utf8'),
);

function cssBlock(selector: string): string {
  const start = styleCss.indexOf(`${selector} {`);
  expect(start, `missing CSS block: ${selector}`).toBeGreaterThanOrEqual(0);
  const end = styleCss.indexOf('}', start);
  return styleCss.slice(start, end + 1);
}

describe('PROP2: quest tracker readability', () => {
  it('shots the full Act 1 m01 next step text in zoneTasks', () => {
    const world = scatterFoes(loadDoc(raw).doc, 1234567, 1);
    const tasks = zoneTasks(world, () => true);
    const next = tasks.find((t) => !t.completed);
    expect(next?.text).toBe(
      'Clear Thornwick Outskirts: Slay Briar Matron and take the Ford Ledger',
    );
    expect(next?.text.length).toBe(69);
  });

  it('collapsed tracker renders the next incomplete objective, not just the quest title', () => {
    expect(missionUiSrc).toContain('const next = quest.objectives.find((o) => !o.completed);');
    expect(missionUiSrc).toContain('header.querySelector(".tracker-title-text")!.textContent = next.text;');
    expect(missionUiSrc).toContain('Quests [Q] (${completed}/${quest.objectives.length})');
  });

  it('desktop collapsed row wraps the step with a wide cap instead of clipping at 320px', () => {
    const block = cssBlock('.tracker-collapsed-row .tracker-title-text');
    expect(block).toMatch(/max-width:\s*min\(\s*560px,/);
    expect(block).toContain('white-space: normal;');
    expect(block).toContain('-webkit-line-clamp: 2;');
    expect(block).toContain('overflow-wrap: anywhere;');
    expect(block).not.toContain('white-space: nowrap');
    expect(block).not.toContain('text-overflow: ellipsis');
    expect(styleCss).not.toContain('min(320px, calc(100vw - clamp(140px, 18vw, 200px) - 80px))');
  });

  it('compact phones let the folded step use the full strip width and clamp to 4 lines', () => {
    const parent = cssBlock('body.hud-compact #objectives.collapsed');
    expect(parent).toMatch(/max-width:\s*calc\(\s*100vw - 16px/);
    const child = cssBlock(
      'body.hud-compact #objectives .tracker-collapsed-row .tracker-title-text',
    );
    expect(child).toMatch(/max-width:\s*calc\(\s*100vw - 60px/);
    expect(child).toContain('-webkit-line-clamp: 4;');
  });
});
