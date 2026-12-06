import { describe, expect, it } from 'vitest';
import { RARITY_COLORS } from '../src/fx/cursor-target';
import {
  DROP_LOG_FADE_MS,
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

  it('keeps gold and quest rows outside the rarity palette', () => {
    expect(goldLine(142)).toBe('142 gold');
    expect(goldLine(-3)).toBe('0 gold');
    expect(DROP_LOG_QUEST_COLOR).not.toBe(RARITY_COLORS.rare);
    expect(DROP_LOG_QUEST_COLOR).not.toBe(RARITY_COLORS.unique);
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
    expect(itemLine('Ollstone II', 'the Hollow Stair')).toBe(
      'Ollstone II (use it at the Hollow Stair)',
    );
  });
});
