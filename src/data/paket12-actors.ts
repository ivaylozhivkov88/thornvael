/**
 * Phase 3 — actor roster for the 16-direction sheets in public/art/paket12 (units 001-119),
 * with the curated paket13/14/15 replacement clips baked into public/art/paket12/anim.json.
 *
 * Pure data + resolvers (no DOM) so both the renderer and node tests can use it.
 * Boss canon: Vesperion Act 3, Ashkarath Act 4 (Vorak is a phase/overlord of Act 4, not a second act boss).
 */
import npcsRaw from '../../public/data/content/npcs.json' with { type: 'json' };
import fieldNpcsRaw from '../../public/data/content/field-npcs.json' with { type: 'json' };

export type Paket12ActorKind = 'boss' | 'enemy' | 'merc' | 'townnpc' | 'fieldnpc';

export interface Paket12ActorDef {
  /** Sheet unit key, e.g. paket12-001. */
  unit: string;
  kind: Paket12ActorKind;
  /** Data id (boss id / family id / mercenary id / npc id). */
  id: string;
  name: string;
}

/** Bosses 001-016 in the exact order of paket12-162 §2 / paket12-001..016 reports. */
export const PAKET12_BOSS_ORDER = [
  'morvessa', 'gorrathul', 'vesperion', 'ashkarath', 'velen', 'grok-tar', 'mordred-the-ashen',
  'krag-ironhide', 'lady-selene', 'matriarch-voss', 'elder-juggernaut', 'lord-captain-korvus',
  'arch-mage-malrik', 'arch-warden-korrath', 'ember-overlord-vorak', 'baron-vane',
] as const;

/** Bosses whose bosses.json entry uses a shared monster family; only the vip/boss unit maps to the boss art. */
export const PAKET12_BOSS_FAMILY_OVERRIDES: Readonly<Record<string, string>> = {
  'witch-doctor': 'lady-selene',
  'maggot-swarm': 'matriarch-voss',
};

/** Enemy families with a full 16-dir sheet set (017 bog-leech, 018 cultist-warden). */
export const PAKET12_ENEMIES: ReadonlyArray<{ unit: string; family: string; name: string }> = [
  { unit: 'paket12-017', family: 'bog-leech', name: 'Bog Leech' },
  { unit: 'paket12-018', family: 'cultist-warden', name: 'Cultist Warden' },
];

/** Units that exist in public/art/paket12 but are NOT single-actor 16-dir sprites (documented BLOCKED). */
export const PAKET12_NON_ACTOR_UNITS: Readonly<Record<string, string>> = {
  'paket12-019': 'elite affix sheet: one cell per affix (16 affixes), not 16 directions of one actor; the 16 elite affixes are applied to many families by the sim',
  'paket12-020': 'super-unique sheet: one cell per named super-unique (4 per act), not 16 directions of one actor',
  'paket12-120': 'hero pieces 120-160 are hero-only (part B)',
};

/** 24 mercenary names (paket12-162 §1 / paket13-044), spec class, art unit 021-044, mapped mercenary record id. */
export interface Paket12MercDef {
  unit: string;
  name: string;
  /** Spec class (Warrior / Archer / Mage / Necromancer). */
  className: 'Warrior' | 'Archer' | 'Mage' | 'Necromancer';
  classHint: 'warrior' | 'archer' | 'mage' | 'necromancer';
  /** Existing mercenaries.json id (ids and portraits stay unchanged — save/ID contract). */
  mercId: string;
}

export const PAKET12_MERCS: readonly Paket12MercDef[] = [
  { unit: 'paket12-021', name: 'Bram Tolliver', className: 'Warrior', classHint: 'warrior', mercId: 'merc-thornwick-levyman' },
  { unit: 'paket12-022', name: 'Sella Marrow', className: 'Necromancer', classHint: 'necromancer', mercId: 'merc-parish-sexton' },
  { unit: 'paket12-023', name: 'Odo Fenwick', className: 'Archer', classHint: 'archer', mercId: 'merc-alder-poacher' },
  { unit: 'paket12-024', name: 'Marta Quill', className: 'Mage', classHint: 'mage', mercId: 'merc-hedge-leech' },
  { unit: 'paket12-025', name: 'Henric Voss', className: 'Warrior', classHint: 'warrior', mercId: 'merc-greywood-chopper' },
  { unit: 'paket12-026', name: 'Pella Rusk', className: 'Archer', classHint: 'archer', mercId: 'merc-redmarsh-slinger' },
  { unit: 'paket12-027', name: 'Corvin Ash', className: 'Mage', classHint: 'mage', mercId: 'merc-lantern-novice' },
  { unit: 'paket12-028', name: 'Dunstan Hale', className: 'Warrior', classHint: 'warrior', mercId: 'merc-salt-mercenary' },
  { unit: 'paket12-029', name: 'Ivo Silt', className: 'Necromancer', classHint: 'necromancer', mercId: 'merc-tomb-notary' },
  { unit: 'paket12-030', name: 'Agnes Thorne', className: 'Archer', classHint: 'archer', mercId: 'merc-dune-houndmaster' },
  { unit: 'paket12-031', name: 'Pell Durn', className: 'Warrior', classHint: 'warrior', mercId: 'merc-quarry-sapper' },
  { unit: 'paket12-032', name: 'Ysolde Marr', className: 'Mage', classHint: 'mage', mercId: 'merc-cistern-acolyte' },
  { unit: 'paket12-033', name: 'Tam Wick', className: 'Archer', classHint: 'archer', mercId: 'merc-harbor-arbalest' },
  { unit: 'paket12-034', name: 'Rook Sallow', className: 'Necromancer', classHint: 'necromancer', mercId: 'merc-drowned-arbiter' },
  { unit: 'paket12-035', name: 'Edda Karg', className: 'Warrior', classHint: 'warrior', mercId: 'merc-oakhaven-marine' },
  { unit: 'paket12-036', name: 'Silas Pence', className: 'Mage', classHint: 'mage', mercId: 'merc-storm-channeler' },
  { unit: 'paket12-037', name: 'Wren Hallow', className: 'Archer', classHint: 'archer', mercId: 'merc-slag-hound-sniper' },
  { unit: 'paket12-038', name: 'Berric Stone', className: 'Warrior', classHint: 'warrior', mercId: 'merc-ironclad-turncoat' },
  { unit: 'paket12-039', name: 'Odile Fenn', className: 'Necromancer', classHint: 'necromancer', mercId: 'merc-catacomb-bailiff' },
  { unit: 'paket12-040', name: 'Casper Lint', className: 'Archer', classHint: 'archer', mercId: 'merc-obsidian-sapper' },
  { unit: 'paket12-041', name: 'Hulda Brask', className: 'Mage', classHint: 'mage', mercId: 'merc-ash-battlemage' },
  { unit: 'paket12-042', name: "Fenwick's Nephew", className: 'Warrior', classHint: 'warrior', mercId: 'merc-ironcamp-halberdier' },
  { unit: 'paket12-043', name: 'Maren Quist', className: 'Necromancer', classHint: 'necromancer', mercId: 'merc-triage-surgeon' },
  { unit: 'paket12-044', name: 'Aldo Pruitt', className: 'Archer', classHint: 'archer', mercId: 'merc-penitent-flagellant' },
];

const MERC_BY_ID = new Map(PAKET12_MERCS.map((m) => [m.mercId, m]));
const MERC_BY_UNIT = new Map(PAKET12_MERCS.map((m) => [m.unit, m]));

export function paket12MercByMercId(id: string | undefined | null): Paket12MercDef | undefined {
  return id ? MERC_BY_ID.get(id) : undefined;
}
export function paket12MercByUnit(unit: string | undefined | null): Paket12MercDef | undefined {
  return unit ? MERC_BY_UNIT.get(unit) : undefined;
}

interface NpcLike { id: string; name: string }

/** Town NPCs 045-073 in npcs.json order (29 NPCs; 069-073 = Mara, Rolf, Aldric, Elowen, Toren verified against paket12-069..073). */
const TOWN_IDS: readonly string[] = (npcsRaw as NpcLike[]).map((n) => n.id);
/** Field NPCs 074-119 in field-npcs.json order (46 NPCs; 092/093/096/099/105/109 carry the paket13/15 variants). */
const FIELD_IDS: readonly string[] = (fieldNpcsRaw as NpcLike[]).map((n) => n.id);
const NPC_NAME = new Map<string, string>(
  [...(npcsRaw as NpcLike[]), ...(fieldNpcsRaw as NpcLike[])].map((n) => [n.id, n.name]),
);

export const PAKET12_ACTORS: readonly Paket12ActorDef[] = [
  ...PAKET12_BOSS_ORDER.map((id, i) => ({ unit: `paket12-${String(i + 1).padStart(3, '0')}`, kind: 'boss' as const, id, name: id })),
  ...PAKET12_ENEMIES.map((e) => ({ unit: e.unit, kind: 'enemy' as const, id: e.family, name: e.name })),
  ...PAKET12_MERCS.map((m) => ({ unit: m.unit, kind: 'merc' as const, id: m.mercId, name: m.name })),
  ...TOWN_IDS.map((id, i) => ({ unit: `paket12-${String(45 + i).padStart(3, '0')}`, kind: 'townnpc' as const, id, name: NPC_NAME.get(id) ?? id })),
  ...FIELD_IDS.map((id, i) => ({ unit: `paket12-${String(74 + i).padStart(3, '0')}`, kind: 'fieldnpc' as const, id, name: NPC_NAME.get(id) ?? id })),
];

const BY_UNIT = new Map(PAKET12_ACTORS.map((a) => [a.unit, a]));
const BY_ID = new Map<string, Paket12ActorDef>();
for (const a of PAKET12_ACTORS) BY_ID.set(`${a.kind}:${a.id}`, a);
const NPC_BY_ID = new Map<string, Paket12ActorDef>();
for (const a of PAKET12_ACTORS) if (a.kind === 'townnpc' || a.kind === 'fieldnpc') NPC_BY_ID.set(a.id, a);
const BOSS_BY_ID = new Map<string, Paket12ActorDef>();
for (const a of PAKET12_ACTORS) if (a.kind === 'boss') BOSS_BY_ID.set(a.id, a);
const ENEMY_BY_FAMILY = new Map<string, Paket12ActorDef>();
for (const a of PAKET12_ACTORS) if (a.kind === 'enemy') ENEMY_BY_FAMILY.set(a.id, a);

export function paket12ActorByUnit(unit: string): Paket12ActorDef | undefined {
  return BY_UNIT.get(unit);
}
export function paket12ActorForNpcId(npcId: string | undefined | null): Paket12ActorDef | undefined {
  return npcId ? NPC_BY_ID.get(npcId) : undefined;
}
export function paket12ActorForFamily(family: string | undefined | null): Paket12ActorDef | undefined {
  if (!family) return undefined;
  return BOSS_BY_ID.get(family) ?? ENEMY_BY_FAMILY.get(family);
}
/**
 * Resolve a sim unit to a paket12 actor: bosses (family === boss id, or the shared family
 * 'witch-doctor' / 'maggot-swarm' when the unit carries the 'boss' bossMod), enemies
 * (bog-leech, cultist-warden), and tavern mercenaries by their unit id.
 */
export function paket12ActorForSimUnit(
  family: string | undefined,
  bossMods: readonly string[] | undefined,
  kind: 'boss-or-enemy' | 'other' = 'boss-or-enemy',
): Paket12ActorDef | undefined {
  if (!family) return undefined;
  const direct = paket12ActorForFamily(family);
  if (direct) return direct;
  if (kind === 'boss-or-enemy' && bossMods?.includes('boss')) {
    const override = PAKET12_BOSS_FAMILY_OVERRIDES[family];
    if (override) return BOSS_BY_ID.get(override);
  }
  return undefined;
}

export const PAKET12_TOWN_NPC_IDS: readonly string[] = TOWN_IDS;
export const PAKET12_FIELD_NPC_IDS: readonly string[] = FIELD_IDS;

/** Six field NPC variants chosen for Phase 3 (paket13 block C 022-027 + paket15-004 completions). */
export const PAKET12_VARIANT_NPC_IDS: readonly string[] = [
  'field-threshold-penitent', // 092 Penitent Sola (male variant)
  'field-foundry-stoker', // 093 Stoker Brann (no shirt per data)
  'field-willow-deserter', // 096 Corporal Vane (torn insignia, single boot)
  'field-bridge-tinker', // 099 Tinker Pip (youth variant)
  'field-marsh-flagellant', // 105 Penitent Garr (bare scarred shoulders)
  'field-cliff-falconer', // 109 Warden Mirella (bow + falcon variant)
];
