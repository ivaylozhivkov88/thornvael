import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SPELL_ANIM_CLIPS,
  SPELL_STATIC_EFFECTS,
  elementForSchool,
  resolveAreaStatic,
  resolveSpellAura,
  resolveSpellClip,
} from '../src/sprites/spell-vfx-atlas';

const ROOT = resolve(__dirname, '..');
const read = <T>(rel: string): T => JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8')) as T;

interface Sheet {
  frames: Record<string, unknown>;
  animations?: Record<string, string[]>;
  meta: { cell: [number, number] };
}

const spellAtlas = read<Sheet>('public/vfx/spells.json');
const staticAtlas = read<Sheet>('public/vfx/static.json');
const spells = read<{ spells: { name: string; school: string; heal?: boolean }[] }>('public/data/spells.json').spells;

describe('spell VFX atlas covers every authored spell', () => {
  it('resolves each spell in public/data/spells.json to a staged 8-frame clip', () => {
    for (const spell of spells) {
      const clip = resolveSpellClip(spell.name, elementForSchool(spell.school));
      expect(SPELL_ANIM_CLIPS, spell.name).toContain(clip);
      expect(spellAtlas.animations?.[clip], `${spell.name} -> ${clip}`).toHaveLength(8);
    }
  });

  it('falls back to the element for a spell the map does not know', () => {
    expect(resolveSpellClip('Brand New Spell', 1)).toBe('fireball_explosion');
    expect(resolveSpellClip('Brand New Spell', 2)).toBe('ice_shard');
    expect(resolveSpellClip('Brand New Spell', 3)).toBe('static_field');
    expect(resolveSpellClip('Brand New Spell', 4)).toBe('poison_nova');
    expect(resolveSpellClip('Brand New Spell', 5)).toBe('arcane_shield');
    expect(resolveSpellClip(undefined, 0)).toBe('bone_spear');
    // Unknown element index still yields a real clip rather than nothing.
    expect(resolveSpellClip(undefined, 99)).toBe('static_field');
  });

  it('every clip in the list has its eight frames in the packed atlas', () => {
    for (const clip of SPELL_ANIM_CLIPS) {
      const frames = spellAtlas.animations?.[clip];
      expect(frames, clip).toHaveLength(8);
      for (const key of frames!) expect(spellAtlas.frames[key], key).toBeDefined();
    }
    expect(spellAtlas.meta.cell).toEqual([128, 128]);
  });
});

describe('static aura sheets', () => {
  it('packs every aura the resolver can name', () => {
    for (const effect of SPELL_STATIC_EFFECTS) {
      expect(staticAtlas.frames[effect], effect).toBeDefined();
    }
    expect(staticAtlas.meta.cell).toEqual([256, 256]);
  });

  it('gives heal spells the healing ring and other spells no aura unless named', () => {
    expect(resolveSpellAura('Healing', true)).toBe('healing-wave');
    expect(resolveSpellAura('Healing Rain', true)).toBe('healing-wave');
    expect(resolveSpellAura('Fireball', false)).toBeNull();
    expect(resolveSpellAura('Wind Ward', false)).toBe('arcane-shield');
    expect(resolveSpellAura('Time Warp', false)).toBe('cast-ring');
    expect(resolveSpellAura(undefined, true)).toBe('healing-wave');
    expect(resolveSpellAura(undefined, false)).toBeNull();
  });

  it('maps each element to a static impact sheet', () => {
    for (let el = 0; el <= 5; el++) {
      expect(SPELL_STATIC_EFFECTS).toContain(resolveAreaStatic(el));
    }
    expect(resolveAreaStatic(1)).toBe('fire-explosion');
    expect(resolveAreaStatic(2)).toBe('frost-nova');
    expect(resolveAreaStatic(99)).toBe('shock-impact');
  });
});
