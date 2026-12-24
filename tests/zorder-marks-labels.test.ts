import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Z-order guard: NPC/building name labels live in `setMarks`'s marks container.
 * It used to be inserted at world index 2 (`addChildAt(layer, 2)`), which put it
 * below `atlasOverlay.groundLayer` and the ground art, hiding the names of
 * Oakhaven/Highcrest field NPCs behind buildings, paving and props.
 * The marks layer must be appended on top of the world (`addChild`) and the
 * quest markers are appended right after, so quest marks stay above the labels.
 */

const root = resolve(__dirname, '..');
const renderSrc = readFileSync(resolve(root, 'src/render.ts'), 'utf8');

function setMarksBody(): string {
  const start = renderSrc.indexOf('setMarks(');
  expect(start).toBeGreaterThan(-1);
  // Skip the inline object type in the parameter list; the method body opens after `): void`.
  const sigEnd = renderSrc.indexOf('): void {', start);
  expect(sigEnd).toBeGreaterThan(start);
  const open = renderSrc.indexOf('{', sigEnd);
  expect(open).toBeGreaterThan(-1);
  let depth = 0;
  for (let i = open; i < renderSrc.length; i++) {
    const ch = renderSrc[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return renderSrc.slice(open, i + 1);
    }
  }
  throw new Error('setMarks body not terminated');
}

describe('Z-order: marks/labels layer above groundLayer', () => {
  it('setMarks appends the marks layer on top of the world instead of pinning it at index 2', () => {
    const body = setMarksBody();
    expect(body).not.toContain('addChildAt(layer, 2)');
    expect(body).toContain('this.world.addChild(layer)');
    expect(body).toMatch(/this\.world\.addChild\(layer\);[\s\S]*this\.world\.addChild\(quests\);/);
  });

  it('init adds atlasOverlay.groundLayer to the world so a top-appended marks layer renders above it', () => {
    expect(renderSrc).toContain('this.world.addChild(');
    expect(renderSrc).toMatch(/this\.world\.addChild\([\s\S]*atlasOverlay\.groundLayer/);
  });
});
