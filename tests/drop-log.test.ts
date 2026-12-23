import { describe, expect, it } from 'vitest';
import { RARITY_COLORS } from '../src/fx/cursor-target';
import {
  DROP_LOG_FADE_MS,
  DROP_LOG_GOLD_COLOR,
  DROP_LOG_GRAIL_COLOR,
  DROP_LOG_MAX_ROWS,
  DROP_LOG_QUEST_COLOR,
  DROP_LOG_ROW_LIFETIME_MS,
  DropLogStack,
  goldLine,
  itemLine,
  itemUseAt,
  rarityColor,
} from '../src/ui/drop-log';

describe('drop log stack', () => {
  it('keeps at most four rows and shows the newest at the end', () => {
    const log = new DropLogStack();
    for (let i = 1; i <= 6; i++) {
      log.push({ kind: 'item', text: `row ${i}`, color: 0xffffff }, i);
    }
    expect(log.entries).toHaveLength(DROP_LOG_MAX_ROWS);
    expect(log.entries.map((r) => r.text)).toEqual(['row 3', 'row 4', 'row 5', 'row 6']);
    // Oldest first, so the DOM appends the newest at the bottom.
    expect(log.entries.at(-1)?.text).toBe('row 6');
  });

  it('holds full opacity, fades over the last 1.5 s and then leaves', () => {
    const log = new DropLogStack();
    const row = log.push({ kind: 'gold', text: '142 gold', color: 0xffffff }, 1000);
    const fadeStart = 1000 + DROP_LOG_ROW_LIFETIME_MS - DROP_LOG_FADE_MS;

    expect(log.opacityOf(row, 1000)).toBe(1);
    expect(log.opacityOf(row, fadeStart)).toBe(1);
    expect(log.opacityOf(row, fadeStart + DROP_LOG_FADE_MS / 2)).toBeCloseTo(0.5, 5);

    expect(log.tick(1000 + DROP_LOG_ROW_LIFETIME_MS - 1)).toEqual([]);
    expect(log.tick(1000 + DROP_LOG_ROW_LIFETIME_MS)).toEqual([row.id]);
    expect(log.entries).toHaveLength(0);
  });

  it('uses the single rarity palette for item rows', () => {
    const rarities = ['normal', 'magic', 'rare', 'set', 'unique'] as const;
    for (const rarity of rarities) {
      expect(rarityColor(rarity)).toBe(RARITY_COLORS[rarity]);
    }
  });

  it('keeps gold, quest and grail rows outside the rarity palette', () => {
    expect(goldLine(142)).toBe('142 gold');
    expect(goldLine(-3)).toBe('0 gold');
    // Gold is meta grey, never the rare yellow, so a drop stays the brightest row.
    expect(DROP_LOG_GOLD_COLOR).toBe(0xa39faa);
    expect(DROP_LOG_GOLD_COLOR).not.toBe(RARITY_COLORS.rare);
    expect(DROP_LOG_QUEST_COLOR).not.toBe(RARITY_COLORS.rare);
    expect(DROP_LOG_QUEST_COLOR).not.toBe(RARITY_COLORS.unique);
    expect(DROP_LOG_GRAIL_COLOR).toBe(0xffd76a);
    expect(DROP_LOG_GRAIL_COLOR).not.toBe(DROP_LOG_GOLD_COLOR);
  });

  it('accepts rare grail notices as their own gold-fed kind in the same capped stack', () => {
    const log = new DropLogStack();
    const row = log.push({ kind: 'grail', text: '🏆 NEW GRAIL: The Red Tithe', color: DROP_LOG_GRAIL_COLOR }, 10);
    expect(row.kind).toBe('grail');
    expect(row.color).toBe(DROP_LOG_GRAIL_COLOR);
    for (let i = 1; i <= DROP_LOG_MAX_ROWS; i++) {
      log.push({ kind: 'item', text: `row ${i}`, color: 0xffffff }, 10 + i);
    }
    expect(log.entries).toHaveLength(DROP_LOG_MAX_ROWS);
  });

  it('holds full brightness for 4 s and is gone by 5.5 s', () => {
    expect(DROP_LOG_ROW_LIFETIME_MS).toBe(5500);
    expect(DROP_LOG_FADE_MS).toBe(1500);
  });
});

describe('drop log lines', () => {
  it('writes only the name when the item has no use-at data', () => {
    expect(itemLine('The Red Tithe')).toBe('The Red Tithe');
    expect(itemLine('The Red Tithe', null)).toBe('The Red Tithe');
    expect(itemUseAt({})).toBeNull();
  });

  it('appends the hint only when the item actually carries one', () => {
    expect(itemUseAt({ useAt: '  the Hollow Stair ' })).toBe('the Hollow Stair');
    expect(itemLine('Ollstone II', 'the Hollow Stair')).toBe('Ollstone II (use it at the Hollow Stair)');
  });
});
