import type { SkillClass } from './types';

/**
 * Q149: class identity + skill-icon atlas wiring for the class Skills screens.
 *
 * The atlas `public/skillicons/skillicons.png` (with `skillicons.json`) is a
 * 16x3 grid of 64x64 cells, 12 frames per class laid out sequentially.
 */
export const SKILL_ATLAS = {
  src: 'skillicons/skillicons.png',
  cell: 64,
  cols: 16,
  width: 1024,
  height: 192,
} as const;

/** Row-major frame index of `<class>/00` inside the 16-column atlas. */
export const SKILL_ATLAS_CLASS_BASE: Record<SkillClass, number> = {
  archer: 0,
  mage: 12,
  necromancer: 24,
  warrior: 36,
};

/** Class presentation used by the Skills screen and the Character Stats sheet. */
export const SKILL_CLASS_META: Record<
  SkillClass,
  { readonly label: string; readonly tagline: string; readonly legacyTracks: readonly number[] }
> = {
  warrior: {
    label: 'Warrior',
    tagline: 'Berserker · Guardian · Warlord',
    legacyTracks: [0, 1], // Blade, Guard
  },
  mage: {
    label: 'Mage',
    tagline: 'Pyromancer · Cryomancer · Shadowcaller',
    legacyTracks: [2], // Sorcery
  },
  archer: {
    label: 'Archer',
    tagline: 'Marksmanship · Trapper · Windrunner',
    legacyTracks: [0, 2], // Blade, Sorcery
  },
  necromancer: {
    label: 'Necromancer',
    tagline: 'Ossuary · Plaguecraft · Threshold',
    legacyTracks: [2], // Sorcery
  },
};

/**
 * Every node in `src/skills/trees.ts` mapped to one frame of the class's own
 * 12-icon row (`<cls>/00` .. `<cls>/11`). Each class only ever uses its own
 * frames; 12 frames cover 15-16 nodes, so capstone nodes reuse the closest
 * thematic frame of the same branch.
 */
export const SKILL_ICON_FRAME: Readonly<Record<string, string>> = {
  // Warrior
  war_ber_1: 'warrior/06', // Heavy Edge - axe
  war_ber_2: 'warrior/00', // Cleaving Arc - sword slash
  war_ber_3: 'warrior/03', // Bloodlust - red skull
  war_ber_4: 'warrior/01', // Whirlwind - swirl
  war_ber_5: 'warrior/07', // Executioner's Blow - crossed swords
  war_ber_6: 'warrior/08', // Ironheart Reckoning - horned helm
  war_grd_1: 'warrior/04', // Riveted Plate - plate armor
  war_grd_2: 'warrior/05', // Shield Charge - ramming shield
  war_grd_3: 'warrior/02', // Brace the Line - shield
  war_grd_4: 'warrior/10', // Iron Bulwark - ornate armor
  war_grd_5: 'warrior/04', // Unbreakable - plate armor
  war_wrl_1: 'warrior/09', // Battle Cry - war horn
  war_wrl_2: 'warrior/07', // Commander's Presence - crossed swords
  war_wrl_3: 'warrior/11', // War Banner - banner
  war_wrl_4: 'warrior/08', // Rallying Roar - horned helm

  // Mage
  mag_pyr_1: 'mage/10', // Kindled Mastery - flaming blade
  mag_pyr_2: 'mage/00', // Cinder Bolt - fire orb
  mag_pyr_3: 'mage/01', // Searing Heat - flames
  mag_pyr_4: 'mage/07', // Fireball Volley - explosive fire orb
  mag_pyr_5: 'mage/01', // Meteor Shower - flames
  mag_pyr_6: 'mage/07', // Caldera Conduit - fiery orb
  mag_cry_1: 'mage/02', // Permafrost - ice shard
  mag_cry_2: 'mage/03', // Frost Nova - frost burst
  mag_cry_3: 'mage/06', // Ice Armor - frost rune shield
  mag_cry_4: 'mage/02', // Glacial Spike - ice lance
  mag_cry_5: 'mage/03', // Shatter Mastery - frost burst
  mag_shd_1: 'mage/08', // Astral Conduit - blue swirl
  mag_shd_2: 'mage/05', // Phase Blink - purple vortex
  mag_shd_3: 'mage/11', // Soul Siphon - arcane rune
  mag_shd_4: 'mage/04', // Chain Arc - lightning
  mag_shd_5: 'mage/09', // Shade Pact - lightning web

  // Archer
  arc_mrk_1: 'archer/00', // Yew Tension - drawn bow
  arc_mrk_2: 'archer/01', // Barbed Volley - arrow fan
  arc_mrk_4: 'archer/07', // Steady Draw - eagle eye
  arc_mrk_5: 'archer/02', // Piercing Longshot - pierce armor
  arc_mrk_3: 'archer/04', // Heartseeker Volley - burning arrow
  arc_trp_2: 'archer/09', // Fieldcraft - hooded ranger
  arc_trp_3: 'archer/05', // Snare Line - ground trap
  arc_trp_1: 'archer/03', // Weir Snares - barbed green snare
  arc_trp_4: 'archer/08', // Caltrop Volley - arrow rain
  arc_trp_5: 'archer/05', // Deadfall Cage - ground trap
  arc_wnd_2: 'archer/06', // Light Step - running scout
  arc_wnd_3: 'archer/10', // Windcut Bolt - frosty wind arrow
  arc_wnd_4: 'archer/11', // Tailwind - eagle
  arc_wnd_1: 'archer/11', // Gale Pin - eagle
  arc_wnd_5: 'archer/08', // Tempest Fusillade - arrow rain

  // Necromancer
  nec_oss_1: 'necromancer/06', // Marrow Binding - bone spiral
  nec_oss_2: 'necromancer/09', // Grave Chill - skull
  nec_oss_3: 'necromancer/07', // Bone Lattice - bone golem
  nec_oss_4: 'necromancer/01', // Osseous Lance - bone spear
  nec_oss_5: 'necromancer/00', // Ossuary Vault - skeleton
  nec_plg_2: 'necromancer/08', // Miasma Graft - bloody hand
  nec_plg_3: 'necromancer/02', // Blight Bolt - green plague
  nec_plg_1: 'necromancer/02', // Quicklime Cloud - green cloud
  nec_plg_4: 'necromancer/04', // Rot Bloom - crimson tendrils
  nec_plg_5: 'necromancer/03', // Plague of Tithes - ash burst
  nec_thr_3: 'necromancer/05', // Grave Poise - spectral armor
  nec_thr_4: 'necromancer/10', // Threshold Toll - ghostly scythe
  nec_thr_5: 'necromancer/11', // Cold Ledger - lich
  nec_thr_1: 'necromancer/01', // Bone Splinter - bone shard
  nec_thr_2: 'necromancer/03', // Rite of Ash - ash burst
};

export interface SkillIconRect {
  readonly frame: string;
  readonly cls: SkillClass;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly atlasW: number;
  readonly atlasH: number;
}

/** Frame key (`<cls>/NN`) to atlas rectangle. Returns null for malformed keys. */
export function frameToRect(frame: string): SkillIconRect | null {
  const m = /^(warrior|mage|archer|necromancer)\/(\d{2})$/.exec(frame);
  if (!m) return null;
  const cls = m[1] as SkillClass;
  const local = Number(m[2]);
  if (local < 0 || local > 11) return null;
  const idx = SKILL_ATLAS_CLASS_BASE[cls] + local;
  if (idx < 0 || idx >= SKILL_ATLAS.cols * 3) return null;
  const cell = SKILL_ATLAS.cell;
  return {
    frame,
    cls,
    x: (idx % SKILL_ATLAS.cols) * cell,
    y: Math.floor(idx / SKILL_ATLAS.cols) * cell,
    w: cell,
    h: cell,
    atlasW: SKILL_ATLAS.width,
    atlasH: SKILL_ATLAS.height,
  };
}

/** Atlas rectangle for a tree node; null when the node has no icon mapping. */
export function skillNodeIconRect(nodeId: string): SkillIconRect | null {
  const frame = SKILL_ICON_FRAME[nodeId];
  return frame ? frameToRect(frame) : null;
}

/**
 * Legacy Blade/Guard/Sorcery track chips shown on the Character Stats sheet,
 * filtered per class (no foreign tracks) with a matching atlas icon.
 */
export const LEGACY_TRACK_ICONS: Record<SkillClass, Readonly<Record<number, string>>> = {
  warrior: { 0: 'warrior/00', 1: 'warrior/02' },
  mage: { 2: 'mage/11' },
  archer: { 0: 'archer/00', 2: 'archer/04' },
  necromancer: { 2: 'necromancer/03' },
};

function baseAssetUrl(): string {
  return typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : './';
}

/**
 * Scaled atlas sprite span: the inline position is computed for `size` px so
 * the 64px atlas cells stay aligned at any render size (64 main, 20 in chips).
 */
export function skillIconSpanAt(
  frame: string,
  size: number,
  extraClass = '',
  base = baseAssetUrl(),
): string {
  const rect = frame ? frameToRect(frame) : null;
  if (!rect) return '';
  const k = size / SKILL_ATLAS.cell;
  const bgW = Math.round(SKILL_ATLAS.width * k * 100) / 100;
  const bgH = Math.round(SKILL_ATLAS.height * k * 100) / 100;
  const bx = Math.round(rect.x * k * 100) / 100;
  const by = Math.round(rect.y * k * 100) / 100;
  const url = `${base}${SKILL_ATLAS.src}`;
  return `<span class="q149-skill-icon${extraClass ? ` ${extraClass}` : ''}" data-frame="${rect.frame}" aria-hidden="true" style="width:${size}px;height:${size}px;background-image:url('${url}');background-size:${bgW}px ${bgH}px;background-position:-${bx}px -${by}px"></span>`;
}
