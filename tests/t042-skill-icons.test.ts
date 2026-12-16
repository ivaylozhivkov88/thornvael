import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
interface Img { src: string; atlas?: { x: number; y: number; w: number; h: number; sw: number; sh: number } }
interface Skill { id: string; tags: { cls?: string }; img?: Img }
const skills = read<Skill[]>('src/wiki/data/skills.json');
const atlas = read<{ frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>; meta: { size: { w: number; h: number } } }>(
  'public/skillicons/skillicons.json',
);
const frames = Object.keys(atlas.frames);

describe('T-042 piece 8: all 48 skill icons from the skillicons atlas are wired to the skill pages', () => {
  it('ships 48 atlas frames (4 classes x 3 trees x 4 tiers) and the atlas image', () => {
    expect(frames).toHaveLength(48);
    expect(frames.filter((f) => f.startsWith('warrior/'))).toHaveLength(12);
    expect(frames.filter((f) => f.startsWith('mage/'))).toHaveLength(12);
    expect(frames.filter((f) => f.startsWith('archer/'))).toHaveLength(12);
    expect(frames.filter((f) => f.startsWith('necromancer/'))).toHaveLength(12);
    expect(existsSync(resolve(ROOT, 'public/skillicons/skillicons.png'))).toBe(true);
  });

  it('every skill page uses the atlas and all 48 frames are referenced', () => {
    const used = new Set<string>();
    for (const s of skills) {
      expect(s.img?.src, s.id).toBe('skillicons/skillicons.png');
      const a = s.img!.atlas!;
      expect(a, s.id).toBeDefined();
      expect(a.sw, s.id).toBe(atlas.meta.size.w);
      expect(a.sh, s.id).toBe(atlas.meta.size.h);
      expect(a.x + a.w, s.id).toBeLessThanOrEqual(a.sw);
      expect(a.y + a.h, s.id).toBeLessThanOrEqual(a.sh);
      const match = Object.entries(atlas.frames).find(
        ([, f]) => f.frame.x === a.x && f.frame.y === a.y && f.frame.w === a.w && f.frame.h === a.h,
      );
      expect(match, `${s.id} frame match`).toBeDefined();
      expect(match![0].startsWith(`${s.tags.cls}/`), `${s.id} class frame`).toBe(true);
      used.add(match![0]);
    }
    expect(skills).toHaveLength(96);
    expect(used.size).toBe(48);
  });
});
