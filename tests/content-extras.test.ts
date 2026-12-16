import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EXTRA_CONTENT_KEYS } from '../src/content-extras';

const CONTENT_DIR = resolve(__dirname, '..', 'public', 'data', 'content');

describe('Supplementary Content Packs (A9)', () => {
  it('verifies all 14 extra content JSON packs parse cleanly and are non-empty', () => {
    // 14, not 16: 'vendor-stock' was dropped (Q4) — shops are rolled from map town tiers
    // (rollStock), and the preloaded vendor-stock cache was never read anywhere.
    // 'class-skill-data' was dropped (Q6): a byte-identical duplicate of 'skill-data'.
    expect(EXTRA_CONTENT_KEYS).toHaveLength(14);
    expect(EXTRA_CONTENT_KEYS).not.toContain('vendor-stock');
    expect(EXTRA_CONTENT_KEYS).not.toContain('class-skill-data');
    for (const key of EXTRA_CONTENT_KEYS) {
      const data = JSON.parse(readFileSync(resolve(CONTENT_DIR, `${key}.json`), 'utf8')) as unknown;
      expect(data).toBeDefined();
      if (Array.isArray(data)) {
        expect(data.length).toBeGreaterThan(0);
      } else {
        expect(Object.keys(data as Record<string, unknown>).length).toBeGreaterThan(0);
      }
    }
  });

  it('skill-data carries no needs_mechanic promises (Q6: 24 of 32 values had no handler anywhere)', () => {
    // Mechanics that exist are expressed through the numeric/status fields the spell
    // engine reads (status/dur/radius/count); needs_mechanic was a label nothing consumed.
    const data = JSON.parse(readFileSync(resolve(CONTENT_DIR, 'skill-data.json'), 'utf8')) as Array<Record<string, unknown>>;
    expect(data.length).toBe(40);
    for (const e of data) expect(e).not.toHaveProperty('needs_mechanic');
  });
});
