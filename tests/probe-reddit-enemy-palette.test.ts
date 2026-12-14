import { describe, expect, it } from 'vitest';
import {
  BASELINE_ENEMY_TINT,
  enemyCssFilter,
  enemyFactionOf,
  enemyTint,
  enemyTintForFaction,
  enemyTintMatrix,
  enemyTintMatrixFor,
  IDENTITY_TINT_MATRIX,
  type EnemyFaction,
} from '../src/enemy-palette';

const KNOWN_IDS = [
  'briar-hound',
  'thorn-boar',
  'flintback',
  'mire-wisp',
  'ruin-mite',
  'fallen-shaman',
  'witch-doctor',
  'gloom-stag',
];

/** 20 finite numbers, the shape Pixi's ColorMatrixFilter expects. */
function expectMatrixShape(matrix: number[]): void {
  expect(matrix).toHaveLength(20);
  for (const v of matrix) expect(Number.isFinite(v)).toBe(true);
  expect(matrix.slice(15)).toEqual([0, 0, 0, 1, 0]);
}

describe('enemy palette with the probe off (baseline)', () => {
  it('returns the shipped white tint and `filter: none` for every id', () => {
    for (const id of [...KNOWN_IDS, 'unknown-thing', '', null, undefined]) {
      const tint = enemyTint(id);
      expect(tint.hue).toBe(0);
      expect(tint.saturate).toBe(1);
      expect(tint.brightness).toBe(1);
      expect(tint.cssFilter).toBe('none');
      expect(tint.swatch).toBe(0xffffff);
      expect(enemyCssFilter(id)).toBe('none');
    }
    expect(BASELINE_ENEMY_TINT.cssFilter).toBe('none');
    expect(enemyTint('briar-hound')).toEqual({ ...BASELINE_ENEMY_TINT, faction: 'beast' });
  });

  it('returns the exact identity colour matrix, byte for byte', () => {
    expect([...IDENTITY_TINT_MATRIX]).toEqual([
      1, 0, 0, 0, 0,
      0, 1, 0, 0, 0,
      0, 0, 1, 0, 0,
      0, 0, 0, 1, 0,
    ]);
    for (const id of KNOWN_IDS) {
      const matrix = enemyTintMatrixFor(id);
      expect(matrix).toEqual([...IDENTITY_TINT_MATRIX]);
      expectMatrixShape(matrix);
    }
  });

  it('is idempotent: repeated calls never drift', () => {
    const first = enemyTint('cinderling');
    for (let i = 0; i < 3; i++) expect(enemyTint('cinderling')).toEqual(first);
  });
});

describe('enemy palette with the probe on', () => {
  it('tints a known beast away from the baseline', () => {
    const tint = enemyTint('briar-hound', true);
    expect(tint.faction).toBe('beast');
    expect(tint.hue).not.toBe(0);
    expect(tint.cssFilter).toBe(`hue-rotate(${tint.hue}deg) saturate(${tint.saturate}) brightness(${tint.brightness})`);
    expect(tint.cssFilter).not.toBe('none');
    expect(tint.swatch).not.toBe(0xffffff);
  });

  it('gives every faction its own district look', () => {
    const factions: EnemyFaction[] = ['beast', 'human', 'undead', 'construct', 'elemental', 'swarm'];
    const filters = factions.map((f) => enemyTintForFaction(f, true).cssFilter);
    expect(new Set(filters).size).toBe(factions.length);
    const swatches = factions.map((f) => enemyTintForFaction(f, true).swatch);
    expect(new Set(swatches).size).toBe(factions.length);
  });

  it('leaves unknown ids alone even with the probe on', () => {
    expect(enemyTint('mystery-blob', true).cssFilter).toBe('none');
    expect(enemyTintMatrixFor('mystery-blob', true)).toEqual([...IDENTITY_TINT_MATRIX]);
  });

  it('builds a real colour matrix whose alpha row stays identity', () => {
    const matrix = enemyTintMatrixFor('fallen-shaman', true);
    expectMatrixShape(matrix);
    expect(matrix).not.toEqual([...IDENTITY_TINT_MATRIX]);
    expect(matrix[0]).not.toBe(1);
  });

  it('is deterministic and does not mutate the baseline constant', () => {
    const before = { ...BASELINE_ENEMY_TINT };
    const a = enemyTintMatrixFor('flintback', true);
    const b = enemyTintMatrixFor('flintback', true);
    expect(a).toEqual(b);
    expect(BASELINE_ENEMY_TINT).toEqual(before);
    expect(enemyTintMatrix(BASELINE_ENEMY_TINT)).toEqual([...IDENTITY_TINT_MATRIX]);
  });
});

describe('faction lookup', () => {
  it('recognises the authored ids the renderer ships', () => {
    expect(enemyFactionOf('briar-hound')).toBe('beast');
    expect(enemyFactionOf('flintback')).toBe('construct');
    expect(enemyFactionOf('mire-wisp')).toBe('elemental');
    expect(enemyFactionOf('fallen-shaman')).toBe('undead');
    expect(enemyFactionOf('ruin-mite')).toBe('swarm');
    expect(enemyFactionOf('witch-doctor')).toBe('human');
  });

  it('normalises case, folders and file extensions', () => {
    expect(enemyFactionOf('Gloom-Stag')).toBe('beast');
    expect(enemyFactionOf('enemies/flintback.png')).toBe('construct');
    expect(enemyFactionOf('sprites\\cinderling.webp')).toBe('elemental');
  });

  it('falls back to keywords, then to unknown', () => {
    expect(enemyFactionOf('bog-skeleton-archer')).toBe('undead');
    expect(enemyFactionOf('dire-wolf')).toBe('beast');
    expect(enemyFactionOf('stone-gargoyle')).toBe('construct');
    expect(enemyFactionOf('')).toBe('unknown');
    expect(enemyFactionOf(null)).toBe('unknown');
    expect(enemyFactionOf('mystery-blob')).toBe('unknown');
  });
});
