/**
 * Enemy / faction palette variants for the Reddit palette probe (step 1).
 *
 * Tinting only: no new art, no atlas reads or writes, no PNG access. A caller
 * hands in an authored enemy id (or a faction) and gets back a tint it can put
 * on an already-loaded texture - either as CSS filter text or as a 4x5 colour
 * matrix for a Pixi `ColorMatrixFilter`.
 *
 * While the probe is off every lookup returns `BASELINE_ENEMY_TINT`
 * (`cssFilter: 'none'`, identity matrix), i.e. today's untouched texture.
 * Pure functions only: no DOM, no module state, no side effects.
 */

export type EnemyFaction = 'beast' | 'human' | 'undead' | 'construct' | 'elemental' | 'swarm' | 'unknown';

export interface EnemyTint {
  /** Faction the tint was picked for. */
  readonly faction: EnemyFaction;
  /** Hue rotation in degrees, -180..180. 0 = untouched. */
  readonly hue: number;
  /** Saturation multiplier. 1 = untouched. */
  readonly saturate: number;
  /** Brightness multiplier. 1 = untouched. */
  readonly brightness: number;
  /** Ready-to-use CSS `filter` text; `none` when the probe is off. */
  readonly cssFilter: string;
  /** Representative 0xRRGGBB colour, for probe swatches only. */
  readonly swatch: number;
  /** 0xRRGGBB multiply tint for a Pixi `sprite.tint` / layer tint; white = untouched (step 3b). */
  readonly tint: number;
}

/** The exact look the game ships today: no tint at all. */
export const BASELINE_ENEMY_TINT: EnemyTint = Object.freeze({
  faction: 'unknown',
  hue: 0,
  saturate: 1,
  brightness: 1,
  cssFilter: 'none',
  swatch: 0xffffff,
  tint: 0xffffff,
});

/** 4x5 identity colour matrix (Pixi `ColorMatrixFilter` order, row-major). */
export const IDENTITY_TINT_MATRIX: readonly number[] = Object.freeze([
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 1, 0,
]);

interface FactionLook {
  readonly hue: number;
  readonly saturate: number;
  readonly brightness: number;
  readonly swatch: number;
  readonly tint: number;
}

/** Probe palette. Deliberately readable at a glance: each faction reads as one colour family. */
const FACTION_LOOKS: Record<Exclude<EnemyFaction, 'unknown'>, FactionLook> = {
  beast: { hue: 18, saturate: 1.35, brightness: 0.92, swatch: 0x9c7a3c, tint: 0xffd2a6 },
  human: { hue: -12, saturate: 1.12, brightness: 1.04, swatch: 0x8f5c4a, tint: 0xffc4b4 },
  undead: { hue: 46, saturate: 0.72, brightness: 1.08, swatch: 0x7fa3a8, tint: 0xb8e6e0 },
  construct: { hue: -28, saturate: 0.85, brightness: 1.12, swatch: 0x9aa2ad, tint: 0xc8d4e6 },
  elemental: { hue: 128, saturate: 1.45, brightness: 1.02, swatch: 0xd06a2a, tint: 0xffb070 },
  swarm: { hue: 78, saturate: 1.25, brightness: 0.96, swatch: 0x8fae4a, tint: 0xd6f08a },
};

/** Channel-wise 0xRRGGBB multiply, the same math Pixi applies for `sprite.tint`. White is a no-op. */
export function multiplyTint(base: number, tint: number): number {
  if (tint === 0xffffff) return base & 0xffffff;
  if (base === 0xffffff) return tint & 0xffffff;
  const r = Math.round((((base >> 16) & 255) * ((tint >> 16) & 255)) / 255);
  const g = Math.round((((base >> 8) & 255) * ((tint >> 8) & 255)) / 255);
  const b = Math.round(((base & 255) * (tint & 255)) / 255);
  return (r << 16) | (g << 8) | b;
}

/** Authored enemy ids that already exist in the renderer's look table. */
const ID_FACTIONS: Record<string, Exclude<EnemyFaction, 'unknown'>> = {
  'briar-hound': 'beast',
  'thorn-boar': 'beast',
  'gloom-stag': 'beast',
  'salt-crab': 'beast',
  'rootbound': 'beast',
  'flintback': 'construct',
  'ruin-mite': 'swarm',
  'quill-fiend': 'swarm',
  'fetish-blowdart': 'swarm',
  'mire-wisp': 'elemental',
  'glasswing': 'elemental',
  'cinderling': 'elemental',
  'fallen-shaman': 'undead',
  'witch-doctor': 'human',
  gnoll: 'beast',
  golem: 'construct',
  imp: 'elemental',
};

/** Keyword fallback for ids the table does not know yet; first match wins. */
const FACTION_KEYWORDS: readonly (readonly [string, Exclude<EnemyFaction, 'unknown'>])[] = [
  ['hound', 'beast'],
  ['wolf', 'beast'],
  ['bear', 'beast'],
  ['boar', 'beast'],
  ['stag', 'beast'],
  ['crab', 'beast'],
  ['root', 'beast'],
  ['flint', 'construct'],
  ['golem', 'construct'],
  ['gargoyle', 'construct'],
  ['sentinel', 'construct'],
  ['skeleton', 'undead'],
  ['bone', 'undead'],
  ['grave', 'undead'],
  ['ghost', 'undead'],
  ['revenant', 'undead'],
  ['shaman', 'undead'],
  ['wisp', 'elemental'],
  ['ember', 'elemental'],
  ['cinder', 'elemental'],
  ['flame', 'elemental'],
  ['frost', 'elemental'],
  ['storm', 'elemental'],
  ['mite', 'swarm'],
  ['spider', 'swarm'],
  ['bat', 'swarm'],
  ['rat', 'swarm'],
  ['swarm', 'swarm'],
  ['bandit', 'human'],
  ['brigand', 'human'],
  ['raider', 'human'],
  ['soldier', 'human'],
  ['archer', 'human'],
  ['mage', 'human'],
];

/** Lowercase, path- and prefix-free id; `null`/empty stays empty. */
function normaliseId(id: string | null | undefined): string {
  if (!id) return '';
  const last = id.split(/[\\/]/).pop() ?? '';
  return last.trim().toLowerCase().replace(/^enemy[-_ ]/, '').replace(/\.(png|webp|json)$/i, '');
}

/** Which faction an authored enemy id belongs to; `unknown` when nothing matches. */
export function enemyFactionOf(id: string | null | undefined): EnemyFaction {
  const key = normaliseId(id);
  if (!key) return 'unknown';
  const exact = ID_FACTIONS[key];
  if (exact) return exact;
  for (const [needle, faction] of FACTION_KEYWORDS) {
    if (key.includes(needle)) return faction;
  }
  return 'unknown';
}

function lookOf(faction: EnemyFaction): FactionLook | null {
  return faction === 'unknown' ? null : FACTION_LOOKS[faction];
}

function cssFilterOf(look: FactionLook | null): string {
  if (!look) return 'none';
  const parts: string[] = [];
  if (look.hue !== 0) parts.push(`hue-rotate(${round(look.hue)}deg)`);
  if (look.saturate !== 1) parts.push(`saturate(${round(look.saturate)})`);
  if (look.brightness !== 1) parts.push(`brightness(${round(look.brightness)})`);
  return parts.length ? parts.join(' ') : 'none';
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** Tint for a faction. Off = the shipped look, byte for byte. */
export function enemyTintForFaction(faction: EnemyFaction, probeEnabled = false): EnemyTint {
  const look = probeEnabled ? lookOf(faction) : null;
  if (!look) return { ...BASELINE_ENEMY_TINT, faction };
  return {
    faction,
    hue: look.hue,
    saturate: look.saturate,
    brightness: look.brightness,
    cssFilter: cssFilterOf(look),
    swatch: look.swatch,
    tint: look.tint,
  };
}

/** Multiply tint colour for an authored enemy id. Off = white (no visible change). */
export function enemyTintColor(id: string | null | undefined, probeEnabled = false): number {
  return enemyTint(id, probeEnabled).tint;
}

/** Tint for an authored enemy id. Off = the shipped look, byte for byte. */
export function enemyTint(id: string | null | undefined, probeEnabled = false): EnemyTint {
  return enemyTintForFaction(enemyFactionOf(id), probeEnabled);
}

/** CSS `filter` text for an id (handy for `style.filter`). */
export function enemyCssFilter(id: string | null | undefined, probeEnabled = false): string {
  return enemyTint(id, probeEnabled).cssFilter;
}

function multiply(a: readonly number[], b: readonly number[]): number[] {
  const out = new Array<number>(9).fill(0);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      let sum = 0;
      for (let k = 0; k < 3; k++) sum += a[row * 3 + k]! * b[k * 3 + col]!;
      out[row * 3 + col] = sum;
    }
  }
  return out;
}

/** SVG-style hue rotation, saturation and brightness, composed as brightness x saturation x hue. */
export function enemyTintMatrix(tint: EnemyTint): number[] {
  if (tint.hue === 0 && tint.saturate === 1 && tint.brightness === 1) return [...IDENTITY_TINT_MATRIX];
  const angle = (tint.hue * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const hue = [
    0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715, 0.072 - cos * 0.072 + sin * 0.928,
    0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.140, 0.072 - cos * 0.072 - sin * 0.283,
    0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715, 0.072 + cos * 0.928 + sin * 0.072,
  ];
  const s = tint.saturate;
  const sat = [
    0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
  ];
  const b = tint.brightness;
  const rgb = multiply([b, 0, 0, 0, b, 0, 0, 0, b], multiply(sat, hue));
  return [
    round(rgb[0]!), round(rgb[1]!), round(rgb[2]!), 0, 0,
    round(rgb[3]!), round(rgb[4]!), round(rgb[5]!), 0, 0,
    round(rgb[6]!), round(rgb[7]!), round(rgb[8]!), 0, 0,
    0, 0, 0, 1, 0,
  ];
}

/** Colour matrix for an authored enemy id. Off = the identity matrix. */
export function enemyTintMatrixFor(id: string | null | undefined, probeEnabled = false): number[] {
  return enemyTintMatrix(enemyTint(id, probeEnabled));
}
