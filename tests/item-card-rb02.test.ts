import './setup';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { formatItemTooltip, itemAffixLines, renderItemTooltipDom } from '../src/heroui';
import { getItemDef, itemId, type ItemDef } from '../src/sim/items';

/**
 * RB-02 pins the card's hierarchy, not its data: one element for each stat name
 * and one for its tabular value, a dotted rule between every two sections, a
 * fixed section order, and an action footer.
 */

class MockNode {
  className = '';
  textContent = '';
  children: MockNode[] = [];
  parentElement: MockNode | null = null;
  dataset: Record<string, string> = {};
  style: Record<string, unknown> = {};
  title = '';

  classList = {
    contains: (c: string) => this.className.split(' ').includes(c),
  };

  setAttribute() {}

  hasChildNodes(): boolean {
    return this.children.length > 0;
  }

  append(...items: Array<MockNode | string>) {
    for (const item of items) {
      if (typeof item === 'string') {
        const text = new MockNode();
        text.textContent = item;
        text.parentElement = this;
        this.children.push(text);
        continue;
      }
      item.parentElement = this;
      this.children.push(item);
    }
  }

  querySelector(sel: string): MockNode | null {
    if (sel.startsWith('.')) {
      const cls = sel.slice(1);
      if (this.classList.contains(cls)) return this;
      for (const child of this.children) {
        const found = child.querySelector(sel);
        if (found) return found;
      }
    }
    return null;
  }

  querySelectorAll(sel: string): MockNode[] {
    const out: MockNode[] = [];
    if (sel.startsWith('.') && this.classList.contains(sel.slice(1))) out.push(this);
    for (const child of this.children) out.push(...child.querySelectorAll(sel));
    return out;
  }
}

(globalThis as unknown as { document: unknown }).document = {
  body: new MockNode(),
  createElement: () => new MockNode(),
  getElementById: () => new MockNode(),
};

// Normalise line endings: the CSS is checked out with CRLF on Windows, and the
// rarity assertions below compare multi-line rules literally.
const css = readFileSync(resolve(__dirname, '../src/townstyle.css'), 'utf8').replace(/\r\n/g, '\n');

function card(term: string): MockNode {
  const id = itemId(term);
  expect(id, `missing item ${term}`).toBeGreaterThanOrEqual(0);
  return renderItemTooltipDom(id) as unknown as MockNode;
}

function sections(dom: MockNode): MockNode[] {
  return dom.querySelectorAll('.item-card-section');
}

describe('RB-02 item card: typography and hierarchy', () => {
  it('renders the name, type line, affix sentences and action footer in a fixed order', () => {
    const dom = card('Plate Armor');
    const classes = sections(dom).map((s) => s.className);
    expect(classes[0]).toContain('item-section-head');
    expect(classes[1]).toContain('item-section-affixes');
    expect(classes.at(-1)).toContain('item-section-footer');

    expect(dom.querySelector('.item-title')?.textContent).toContain('Plate Armor');
    expect(dom.querySelector('.item-sub-meta')?.textContent).toContain('Armor');
    expect(dom.querySelector('.item-sub-meta')?.textContent).toContain('Item Level');
    expect(dom.querySelector('.item-action')?.textContent).toBe('Click to equip');
  });

  it('keeps the affix name and its value in separate elements', () => {
    const dom = card('Plate Armor');
    const rows = dom.querySelectorAll('.item-affix');
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const value = row.querySelector('.affix-value');
      const name = row.querySelector('.affix-name');
      expect(value, 'every affix has a value element').not.toBeNull();
      expect(name, 'every affix has a name element').not.toBeNull();
      expect(value!.textContent.length).toBeGreaterThan(0);
      expect(name!.textContent.length).toBeGreaterThan(0);
      expect(value).not.toBe(name);
    }
    // The value leads the sentence: "+14 Defence", not "Defence +14".
    const first = rows[0];
    expect(first.children[0].className).toBe('affix-value');
    expect(first.children[1].className).toBe('affix-name');
  });

  it('places exactly one dotted separator between every two sections', () => {
    const dom = card('Plate Armor');
    const count = sections(dom).length;
    expect(count).toBeGreaterThanOrEqual(3);
    expect(dom.querySelectorAll('.item-card-sep').length).toBe(count - 1);

    // A card with more sections (set / comparison / flavour) keeps the same invariant.
    const rich = card("Iron Warden's Visor");
    const richSections = sections(rich).length;
    expect(richSections).toBeGreaterThan(count);
    expect(rich.querySelectorAll('.item-card-sep').length).toBe(richSections - 1);
  });

  it('keeps the separators thin, dotted from text colour, never solid rules', () => {
    expect(css).toMatch(/\.item-card-sep\s*\{[^}]*height:\s*1px/);
    expect(css).toMatch(/\.item-card-sep\s*\{[^}]*repeating-linear-gradient\(90deg,\s*currentColor 0 6px,\s*transparent 6px 9px\)/);
    expect(css).toMatch(/\.item-card-sep\s*\{[^}]*opacity:\s*0\.38/);
  });

  it('keeps numbers in a tabular monospace face and the text roles in their colours', () => {
    expect(css).toMatch(/\.affix-value\s*\{[^}]*font-variant-numeric:\s*tabular-nums/);
    expect(css).toMatch(/\.affix-value\s*\{[^}]*font-family:\s*ui-monospace/);
    expect(css).toMatch(/\.relic-card\s*\{[^}]*width:\s*424px/);
    expect(css).toMatch(/\.relic-card\s*\{[^}]*font-size:\s*clamp\(12px/);
    expect(css).toMatch(/\.hero-floating-card-tooltip\s*\{[^}]*max-width:\s*min\(424px, calc\(100vw - 24px\)\)/);
  });

  it('never lets a long affix widen the card', () => {
    const def: ItemDef = {
      ...getItemDef(itemId('Plate Armor'))!,
      name: 'Very Long Named Cuirass Of The Endless Warden',
      attr: [999, 999, 999, 999],
    };
    const dom = renderItemTooltipDom(def) as unknown as MockNode;
    const names = dom.querySelectorAll('.affix-name').map((n) => n.textContent);
    expect(names).toContain('Body');
    // Wrapping is allowed, clipping/overflow is not: card and rows both wrap.
    expect(css).toMatch(/\.relic-card\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(css).toMatch(/\.item-affix\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(css).toMatch(/\.item-affix\s*\{[^}]*min-width:\s*0/);
  });

  it('uses our rarity palette (RARITY_COLORS), not the reference violet', () => {
    for (const [rarity, hex] of Object.entries({
      normal: '#d8d8d8',
      magic: '#4b7bec',
      rare: '#f7d748',
      set: '#2ecc71',
      unique: '#d48c3c',
    })) {
      expect(css).toContain(`.relic-card .item-title.rarity-${rarity} {\n  color: ${hex};`);
    }
    expect(css).not.toContain('#a9a2f5');
  });

  it('states requirements and the click action in the footer, in grey', () => {
    const dom = card('Plate Armor');
    const footer = dom.querySelector('.item-section-footer')!;
    expect(footer.querySelector('.item-req')?.textContent).toContain('Requires Body');
    expect(footer.querySelector('.item-action')?.textContent).toBe('Click to equip');
    expect(css).toMatch(/\.item-action\s*\{[^}]*color:\s*#a7a2ad/);
    expect(css).toMatch(/\.item-req\s*\{[^}]*color:\s*#a39faa/);
  });

  it('keeps the plain-text fallback in the same sentence order', () => {
    const id = itemId('Plate Armor');
    const def = getItemDef(id)!;
    const text = formatItemTooltip(id);
    for (const line of itemAffixLines(def)) {
      expect(text).toContain(`${line.value} ${line.name}`);
    }
  });
});
