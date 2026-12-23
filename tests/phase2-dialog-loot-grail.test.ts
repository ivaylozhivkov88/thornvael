import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { discoverItem, isGrailDiscovered, resetCodex, resetGrail } from '../src/codex';
import { isGrailRareItem } from '../src/loot-overlay';
import { Ik, getItemDef, itemId } from '../src/sim/items';
import type { GrailEntry } from '../src/codex';
import { grailFeedLine } from '../src/ui/grail-feed';

const root = resolve(__dirname, '..');
const read = (p: string): string => readFileSync(resolve(root, p), 'utf8');
const styleCss = read('src/style.css');
const mainTs = read('src/main.ts');
const lootOverlayTs = read('src/loot-overlay.ts');
const dropLogTs = read('src/ui/drop-log.ts');

function cssRule(css: string, selectorStart: string): string {
  const idx = css.indexOf(selectorStart);
  expect(idx, `missing CSS block: ${selectorStart}`).toBeGreaterThanOrEqual(0);
  const open = css.indexOf('{', idx);
  let depth = 1;
  let pos = open + 1;
  while (pos < css.length && depth > 0) {
    if (css[pos] === '{') depth++;
    else if (css[pos] === '}') depth--;
    pos++;
  }
  return css.slice(idx, pos);
}

function entry(over: Partial<GrailEntry>): GrailEntry {
  return {
    key: 'unique:the-red-tithe',
    tome: 'uniques',
    name: 'The Red Tithe',
    discoveredAt: 1,
    rollPerfectionPct: 92,
    count: 1,
    ...over,
  };
}

describe('Phase 2: Grail only for truly rare items', () => {
  const baseGear = getItemDef(itemId('Thorn Blade'))!;
  const potion = getItemDef(itemId('Healing Draught'))!;
  const rune = getItemDef(itemId('Rune of Eldun'))!;
  const keyItem = getItemDef(itemId('Ford Ledger'))!;

  it('rejects potions, scrolls, common base gear (even tier 5), gems and quest key items', () => {
    expect(potion.kind).toBe(Ik.Potion);
    expect(isGrailRareItem(potion)).toBe(false);
    expect(baseGear.tier).toBe(5);
    expect(isGrailRareItem(baseGear)).toBe(false);
    expect(isGrailRareItem(keyItem)).toBe(false);
    const gem = getItemDef(itemId('Chipped Ruby'))!;
    expect(gem.kind).toBe(Ik.Gem);
    expect(isGrailRareItem(gem)).toBe(false);
  });

  it('accepts uniques, sets, runewords, runes and unidentified instance quality', () => {
    expect(isGrailRareItem({ ...baseGear, rarity: 'unique' })).toBe(true);
    expect(isGrailRareItem({ ...baseGear, rarity: 'set' })).toBe(true);
    expect(isGrailRareItem({ ...baseGear, set: 'Sigil of the Fen' })).toBe(true);
    expect(isGrailRareItem(rune)).toBe(true);
    expect(isGrailRareItem({ ...baseGear, rarity: 'normal' }, { quality: 'unique' })).toBe(true);
    expect(isGrailRareItem({ ...baseGear, rarity: 'normal' }, { quality: 'set' })).toBe(true);
    expect(isGrailRareItem(baseGear, { runeword: { name: 'Vex' } })).toBe(true);
    expect(isGrailRareItem(undefined)).toBe(false);
  });

  it('labels the in-world bag NEW GRAIL only when rare and undiscovered; never via z-index:100 or endless pulse', () => {
    const src = lootOverlayTs;
    expect(src).toContain('export function isGrailRareItem(');
    expect(src).toContain('if (isGrailRareItem(def, inst) && !isGrailDiscovered(itemId, sim)) {');
    expect(src).not.toContain('z-index: 100');
    expect(src).not.toMatch(/animation:\s*grailPulseBeam[^;]*infinite/);
    expect(src).toContain('animation: grailPulseBeam 1.6s ease-out 1 !important;');
  });

  it('feeds only rare Grail tomes into the bottom feed and stays silent for armory bases or repeats', () => {
    expect(
      grailFeedLine({
        isNew: true,
        isRollUpgrade: false,
        entry: entry({ tome: 'armory', key: 'armory:0', name: 'Healing Draught' }),
      }),
    ).toBeNull();
    const unique = grailFeedLine({ isNew: true, isRollUpgrade: false, entry: entry({}) });
    expect(unique).toEqual({ kind: 'new', text: 'NEW GRAIL: The Red Tithe' });
    expect(
      grailFeedLine({ isNew: true, isRollUpgrade: false, entry: entry({ tome: 'sets', name: 'Fenwalker Hood' }) })
        ?.text,
    ).toContain('NEW GRAIL: Fenwalker Hood');
    expect(
      grailFeedLine({ isNew: true, isRollUpgrade: false, entry: entry({ tome: 'runewords', name: 'Vex' }) })?.text,
    ).toContain('NEW GRAIL: Vex');
    expect(
      grailFeedLine({
        isNew: true,
        isRollUpgrade: false,
        entry: entry({ tome: 'trophies', name: 'Thornmaw the Ironroot' }),
      })?.text,
    ).toContain('NEW GRAIL: Thornmaw');
    // Repeat drops without a better roll never repeat the callout.
    expect(grailFeedLine({ isNew: false, isRollUpgrade: false, entry: entry({}) })).toBeNull();
    const upgraded = grailFeedLine({
      isNew: false,
      isRollUpgrade: true,
      prevPct: 84,
      newPct: 97,
      entry: entry({ rollPerfectionPct: 97 }),
    });
    expect(upgraded).toEqual({ kind: 'upgrade', text: 'GRAIL UPGRADE: The Red Tithe 84% → 97%' });
  });

  it('main wires onGrailDiscovery into the drop log (toast fallback on compact) instead of spamming the codex toast', () => {
    expect(mainTs).toContain('import { grailFeedLine } from "./ui/grail-feed";');
    expect(mainTs).toContain('import { discoverBossTrophy, discoverItem, onGrailDiscovery } from "./codex";');
    expect(mainTs).toContain('onGrailDiscovery((res) => {');
    expect(mainTs).toContain('dropLog.pushGrail(line.text)');
    expect(mainTs).toContain('else toast(line.text);');
    expect(mainTs).not.toContain('✨ Codex: Discovered');
    expect(dropLogTs).toContain("kind === 'grail' ? '✦' : '·'");
    expect(dropLogTs).toContain('DROP_LOG_GRAIL_COLOR = 0xffd76a');
  });

  it('keeps an undiscovered unique distinct from its already-discovered base in isGrailDiscovered', () => {
    resetCodex();
    resetGrail();
    const baseId = itemId('Thorn Blade');
    discoverItem(baseId);
    const dynId = 1500;
    const uniqDef = {
      ...getItemDef(baseId)!,
      name: 'Reliquary Test Relic',
      trueName: 'Reliquary Test Relic',
      rarity: 'unique',
    };
    const inst = { id: dynId, baseId, quality: 'unique', name: uniqDef.name, def: uniqDef };
    const mockSim = { instances: new Map([[dynId, inst]]), getItemDef: () => uniqDef } as never;
    expect(isGrailDiscovered(dynId, mockSim)).toBe(false);
    discoverItem(dynId, mockSim);
    expect(isGrailDiscovered(dynId, mockSim)).toBe(true);
    resetCodex();
    resetGrail();
  });
});

describe('Phase 2: bottom dialogue dock, grouped loot/grail feed and toast slot', () => {
  it('docks the dialogue overlay to the bottom above the HUD height variable instead of centering it', () => {
    const overlay = cssRule(styleCss, '.gothic-dialogue-overlay {');
    expect(overlay).toContain('align-items: flex-end;');
    expect(overlay).toContain('padding: 16px 16px calc(var(--hud-h, 114px) + 12px);');
    expect(overlay).not.toContain('align-items: center;');
    expect(overlay).toContain('z-index: 50;');

    const frame = cssRule(styleCss, '.gothic-dialogue-frame {');
    expect(frame).toContain('height: auto;');
    expect(frame).toContain('max-height: min(62dvh, 420px);');
    expect(frame).not.toContain('height: min(86vh, 580px);');
    expect(frame).not.toContain('max-height: min(88vh, 620px);');

    const portrait = cssRule(styleCss, '.gothic-portrait-wrapper {');
    expect(portrait).toContain('align-self: stretch;');
    expect(portrait).not.toContain('height: 100%;');
  });

  it('hides every HUD overlay (toast, feed, dispatch, tracker, loot labels) while a dialogue or modal is open', () => {
    for (const sel of [
      'body:has(.gothic-dialogue-overlay:not([hidden])) #toast',
      'body:has(.gothic-dialogue-overlay:not([hidden])) #drop-log',
      'body:has(.gothic-dialogue-overlay:not([hidden])) #mission-dispatch',
      'body:has(.gothic-dialogue-overlay:not([hidden])) #objectives',
      'body:has(.gothic-dialogue-overlay:not([hidden])) .gothic-hud-tracker',
      'body:has(.gothic-dialogue-overlay:not([hidden])) #quest-compass',
      'body:has(.gothic-dialogue-overlay:not([hidden])) #zone-banner',
      'body:has(.gothic-dialogue-overlay:not([hidden])) .squad-bar',
      'body:has(.gothic-dialogue-overlay:not([hidden])) #loot-overlay',
      'body:has(.sheet:not([hidden])) #loot-overlay',
      'body:has(#panel:not([hidden])) #loot-overlay',
      'body:has(#pause-menu:not([hidden])) #loot-overlay',
      'body:has(.gothic-journal-overlay:not([hidden])) #loot-overlay',
      'body:has(#quest-journal:not([hidden])) #loot-overlay',
      'body:has(#quest-modal:not([hidden])) #drop-log',
      'body:has(#spellbook-modal:not([hidden])) #drop-log',
      'body:has(#book:not([hidden])) #drop-log',
      'body:has(.death-revive-overlay:not([hidden])) #drop-log',
      'body:has(#pause-menu:not([hidden])) #drop-log',
      'body:has(.gothic-journal-overlay:not([hidden])) #drop-log',
      'body:has(#quest-journal:not([hidden])) #drop-log',
    ]) {
      expect(styleCss, sel).toContain(sel);
    }
  });

  it('groups the loot/drop log and grail rows bottom-left above the HUD, aligned left', () => {
    const feed = cssRule(styleCss, '#drop-log {');
    expect(feed).toContain('left: calc(14px + env(safe-area-inset-left));');
    expect(feed).toContain('right: auto;');
    expect(feed).toContain('bottom: calc(var(--hud-h, 114px) + 8px);');
    expect(feed).toContain('align-items: flex-start;');
    expect(feed).toContain('text-align: left;');
    expect(feed).toContain('z-index: 12;');

    const row = cssRule(styleCss, '#drop-log .drop-log__row {');
    expect(row).toContain('flex-direction: row;');
    expect(styleCss).toContain('#drop-log .drop-log__row[data-kind="grail"]');
    const grail = cssRule(styleCss, '#drop-log .drop-log__row[data-kind="grail"] {');
    expect(grail).toContain('font-weight: 700;');
    expect(styleCss).toContain('body.hud-compact #drop-log {\n  display: none;\n}');
  });

  it('keeps the toast in its own bottom-right slot above nothing, and compact toasts above the compact HUD', () => {
    const toast = cssRule(styleCss, '#toast {\n  z-index:');
    expect(toast).toContain('left: auto;');
    expect(toast).toContain('right: calc(14px + env(safe-area-inset-right));');
    expect(toast).toContain('bottom: calc(12px + env(safe-area-inset-bottom));');
    expect(Number(toast.match(/z-index:\s*(\d+)/)?.[1])).toBeLessThan(16);
    expect(styleCss).toContain('@media (max-width: 840px)');
    expect(cssRule(styleCss, 'body.hud-compact #toast {')).toContain('bottom: calc(var(--hud-h, 60px) + 8px);');
    expect(styleCss).toContain('bottom: calc(var(--hud-h, 60px) + 10px);');
  });

  it('publishes the live bottom HUD height as --hud-h from main.ts', () => {
    expect(mainTs).toContain('const hudEl = document.getElementById("gothic-hud");');
    expect(mainTs).toContain('"--hud-h"');
    expect(mainTs).toContain('if (hudEl) ro.observe(hudEl);');
  });

  it('keeps dialogue focus from scrolling the docked body away from its first line', () => {
    const missionUiTs = read('src/missionui.ts');
    expect(missionUiTs).toContain('firstChoice.focus({ preventScroll: true })');
    expect(missionUiTs).toContain('contBtn.focus({ preventScroll: true })');
  });
});
