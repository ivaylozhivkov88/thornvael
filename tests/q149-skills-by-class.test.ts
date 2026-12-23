import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUILT_IN, createMission } from '../src/mission';
import { loadDoc } from '../src/mapdoc';
import {
  canAllocateSkill,
  computePassiveBonuses,
  createSkillTreeState,
  skillClassForHero,
} from '../src/skills/engine';
import {
  LEGACY_TRACK_ICONS,
  SKILL_ATLAS,
  SKILL_ATLAS_CLASS_BASE,
  SKILL_CLASS_META,
  SKILL_ICON_FRAME,
  frameToRect,
  skillIconSpanAt,
  skillNodeIconRect,
} from '../src/skills/icons';
import { ALL_SKILL_NODES, getSkillNode, getSkillTreeForClass } from '../src/skills/trees';
import type { SkillClass } from '../src/skills/types';
import { ClassSkillsUi, buildClassSkillsView, buildHeroClassSkillsView, renderClassSkillsHtml } from '../src/skillsscreen';
import type { Command } from '../src/sim/sim';
import { addHeroXp, createHero, derive, heroCommand, type HeroState } from '../src/sim/hero';
import { applyCarryover, extractCarryover } from '../src/carryover';

const ROOT = resolve(__dirname, '..');
const readJson = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;

interface AtlasJson {
  frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
  meta: { size: { w: number; h: number }; cell: [number, number]; image: string };
}

const atlas = readJson<AtlasJson>('public/skillicons/skillicons.json');
const CLASSES: readonly SkillClass[] = ['warrior', 'mage', 'archer', 'necromancer'];
const BRANCHES: Record<SkillClass, readonly string[]> = {
  warrior: ['Berserker', 'Guardian', 'Warlord'],
  mage: ['Pyromancer', 'Cryomancer', 'Shadowcaller'],
  archer: ['Marksmanship', 'Trapper', 'Windrunner'],
  necromancer: ['Ossuary', 'Plaguecraft', 'Threshold'],
};
const FOREIGN_SPHERE_TEXT = /5 Magic Spheres|Grimoire of Thornvael|Sphere of |Mysticism|Aeromancy|Geomancy|school-tab|sphere-tab/i;
const LEGACY_SKILLS: Record<SkillClass, readonly string[]> = {
  warrior: ['whirlwind', 'shield_charge', 'iron_bulwark'],
  mage: ['chain_lightning', 'frost_nova', 'teleport'],
  archer: ['barbed_volley', 'weir_snares', 'gale_pin'],
  necromancer: ['grave_chill', 'quicklime_cloud', 'bone_splinter'],
};

describe('Q149: atlas wiring for every class tree node', () => {
  it('matches the shipped skillicons atlas layout (16 x 3 cells of 64px = 1024x192, 48 frames)', () => {
    expect(atlas.meta.size).toEqual({ w: SKILL_ATLAS.width, h: SKILL_ATLAS.height });
    expect(atlas.meta.cell).toEqual([SKILL_ATLAS.cell, SKILL_ATLAS.cell]);
    expect(atlas.meta.image).toBe('skillicons.png');
    expect(atlas.frames['archer/00'].frame).toMatchObject({ x: 0, y: 0, w: 64, h: 64 });
    expect(atlas.frames['mage/00'].frame).toMatchObject({ x: 12 * 64, y: 0, w: 64, h: 64 });
    expect(atlas.frames['necromancer/00'].frame).toMatchObject({ x: 8 * 64, y: 64, w: 64, h: 64 });
    expect(atlas.frames['warrior/00'].frame).toMatchObject({ x: 4 * 64, y: 128, w: 64, h: 64 });
  });

  it('maps each atlas frame to the exact rectangle in skillicons.json', () => {
    for (const cls of CLASSES) {
      for (let i = 0; i < 12; i++) {
        const key = `${cls}/${String(i).padStart(2, '0')}`;
        const rect = frameToRect(key)!;
        expect(rect, key).not.toBeNull();
        expect(rect.cls).toBe(cls);
        expect({ x: rect.x, y: rect.y, w: rect.w, h: rect.h }, key).toEqual(atlas.frames[key].frame);
        expect(SKILL_ATLAS_CLASS_BASE[cls] + i).toBeLessThan(SKILL_ATLAS.cols * 3);
      }
    }
    expect(frameToRect('warrior/12')).toBeNull();
    expect(frameToRect('bogus/00')).toBeNull();
  });

  it('gives every node of every class tree its own class icon frame, and each class uses all 12 frames', () => {
    const usedByClass = new Map<SkillClass, Set<string>>();
    for (const node of ALL_SKILL_NODES) {
      const frame = SKILL_ICON_FRAME[node.id];
      expect(frame, `${node.id} frame`).toBeDefined();
      expect(frame.startsWith(`${node.cls}/`), `${node.id} owns frame ${frame}`).toBe(true);
      const rect = skillNodeIconRect(node.id)!;
      expect(rect.frame).toBe(frame);
      expect(rect).toMatchObject({ cls: node.cls });
      expect(rect.x).toBeLessThan(SKILL_ATLAS.width);
      expect(rect.y + rect.h).toBeLessThanOrEqual(SKILL_ATLAS.height);
      if (!usedByClass.has(node.cls)) usedByClass.set(node.cls, new Set());
      usedByClass.get(node.cls)!.add(frame);
    }
    expect(Object.keys(SKILL_ICON_FRAME).sort()).toEqual(ALL_SKILL_NODES.map((n) => n.id).sort());
    for (const cls of CLASSES) {
      expect(usedByClass.get(cls)!.size, `${cls} uses all 12 atlas frames`).toBe(12);
    }
  });

  it('filters legacy Blade/Guard/Sorcery chips per class with own-class atlas icons', () => {
    for (const cls of CLASSES) {
      const tracks = SKILL_CLASS_META[cls].legacyTracks;
      expect(tracks.length, cls).toBeGreaterThan(0);
      expect(tracks.length, cls).toBeLessThan(3); // no class shows all three generic tracks
      for (const k of tracks) {
        const frame = LEGACY_TRACK_ICONS[cls][k];
        expect(frame, `${cls} track ${k}`).toBeDefined();
        expect(frame.startsWith(`${cls}/`)).toBe(true);
        expect(frameToRect(frame)).not.toBeNull();
      }
    }
    expect(Object.keys(LEGACY_TRACK_ICONS.warrior).map(Number).sort()).toEqual([0, 1]);
    expect(Object.keys(LEGACY_TRACK_ICONS.mage).map(Number)).toEqual([2]);
    expect(Object.keys(LEGACY_TRACK_ICONS.necromancer).map(Number)).toEqual([2]);
    expect(Object.keys(LEGACY_TRACK_ICONS.archer).map(Number).sort()).toEqual([0, 2]);
  });

  it('scales the sprite span to any size while keeping the 64px atlas geometry', () => {
    const big = skillIconSpanAt('warrior/06', 64);
    expect(big).toContain("background-image:url('");
    expect(big).toContain('skillicons/skillicons.png');
    expect(big).toContain('width:64px;height:64px');
    expect(big).toContain('background-size:1024px 192px');
    expect(big).toContain('background-position:-640px -128px'); // warrior/06 = base 36 + 6 = 42 -> col 10, row 2
    const small = skillIconSpanAt('warrior/06', 20);
    expect(small).toContain('width:20px;height:20px');
    expect(small).toContain('background-size:320px 60px');
    expect(small).toContain('background-position:-200px -40px');
    expect(skillIconSpanAt('bad/frame', 20)).toBe('');
  });
});

describe('Q149: every class gets its own Skills screen with only its own skills', () => {
  for (const cls of CLASSES) {
    it(`${cls}: only ${cls} branches/nodes, atlas icons, requirements, rank and cost`, () => {
      const hero: Pick<HeroState, 'cls' | 'level' | 'skillPoints' | 'classSkills'> = {
        cls: CLASSES.indexOf(cls),
        level: 8,
        skillPoints: 2,
        classSkills: {},
      };
      const view = buildHeroClassSkillsView(hero as HeroState)!;
      expect(view.cls).toBe(cls);
      expect(view.label).toBe(SKILL_CLASS_META[cls].label);
      expect(view.points).toBe(2);
      expect(view.spent).toBe(0);
      expect(view.branches.map((b) => b.name)).toEqual(BRANCHES[cls]);

      const tree = getSkillTreeForClass(cls);
      const viewNodes = view.branches.flatMap((b) => b.nodes);
      expect(viewNodes.map((n) => n.id).sort()).toEqual(tree.map((n) => n.id).sort());
      for (const n of viewNodes) {
        expect(n.branch).toBe(BRANCHES[cls].find((b) => getSkillTreeForClass(cls).some((x) => x.id === n.id && x.branch === b)));
        expect(n.frame.startsWith(`${cls}/`), `${n.id} frame ${n.frame}`).toBe(true);
        expect(n.costPoints).toBe(1);
        expect(n.desc.length).toBeGreaterThan(0);
        expect(n.maxRank).toBeGreaterThan(0);
        expect(n.reqText.length).toBeGreaterThan(0);
      }
      // No node id from any other class leaks in.
      const foreignIds = ALL_SKILL_NODES.filter((n) => n.cls !== cls).map((n) => n.id);
      const html = renderClassSkillsHtml(view, { baseUrl: '/thornvael/' });
      for (const fid of foreignIds) expect(html, `${cls} screen must not show ${fid}`).not.toContain(fid);
      for (const other of CLASSES.filter((c) => c !== cls)) {
        for (const b of BRANCHES[other]) expect(html, `${cls} screen must not name ${b}`).not.toContain(`>${b}<`);
        for (const node of getSkillTreeForClass(other)) expect(html, `${cls} screen must not name ${node.name} as a node`).not.toContain(`data-skill-id="${node.id}"`);
      }
      // No shared 5-sphere grimoire content on any class Skills screen.
      expect(html).not.toMatch(FOREIGN_SPHERE_TEXT);
      expect(html).toContain(`data-cls="${cls}"`);
      expect(html).toContain(`${SKILL_CLASS_META[cls].label} Skills`);
      expect(html).toContain(`Only ${SKILL_CLASS_META[cls].label} skills`);
      expect(html).toContain(`/thornvael/skillicons/skillicons.png`);
      // Every node renders an atlas icon (never a blank/placeholder glyph) and its rank/cost/requirements.
      const nodeBlocks = html.match(/<article class="q149-node[\s\S]*?<\/article>/g) ?? [];
      expect(nodeBlocks.length).toBe(tree.length);
      for (const block of nodeBlocks) {
        expect(block).toMatch(/class="q149-skill-icon"/);
        expect(block).toMatch(/data-frame="(warrior|mage|archer|necromancer)\/\d{2}"/);
        expect(block).toContain('Rank 0/');
        expect(block).toContain('Cost: 1 skill point');
        expect(block).toContain('Requires:');
        expect(block).toContain('data-skill-node="');
        expect(block).not.toContain('>?<');
      }
      // Spellbook shortcut only for the two caster classes.
      const withBook = renderClassSkillsHtml(view, { baseUrl: '/thornvael/', showSpellbook: true });
      expect(withBook.includes('data-q149-spellbook')).toBe(cls === 'mage' || cls === 'necromancer');
      void foreignIds;
    });
  }

  it('tiers are gated by hero level and requirements, and canRank matches canAllocateSkill', () => {
    for (const cls of CLASSES) {
      const tree = getSkillTreeForClass(cls);
      const low = { ...createSkillTreeState(cls, 1, {}), availablePoints: 3 };
      const lowView = buildClassSkillsView(low);
      const lowNodes = lowView.branches.flatMap((b) => b.nodes);
      for (const n of lowNodes) {
        expect(n.canRank, `${cls} ${n.id} at lv1`).toBe(canAllocateSkill(low, n.id).ok);
        if (n.tier === 1 && n.reqs.length === 0) expect(n.canRank).toBe(true);
        else expect(n.canRank).toBe(false);
      }
      const tier2 = lowNodes.find((n) => n.tier === 2)!;
      expect(tier2.reason).toMatch(/hero level/i);
      expect(tier2.reqText).toContain('Hero Lv 6');

      const high = { ...createSkillTreeState(cls, 24, { [tree[0].id]: 1 }), availablePoints: 3 };
      const highView = buildClassSkillsView(high);
      const highNodes = highView.branches.flatMap((b) => b.nodes);
      for (const n of highNodes) {
        expect(n.canRank, `${cls} ${n.id} at lv24`).toBe(canAllocateSkill(high, n.id).ok);
      }
      const html = renderClassSkillsHtml(highView);
      const enabled = (html.match(/<button type="button" class="q149-rank-btn is-ready"/g) ?? []).length;
      expect(enabled).toBe(highNodes.filter((n) => n.canRank).length);
      const disabled = (html.match(/data-skill-node="[a-z0-9_]+"[^>]*disabled/g) ?? []).length;
      expect(disabled).toBe(highNodes.filter((n) => !n.canRank).length);
      // A locked button disables and says why.
      expect(html).toMatch(/data-status="locked">(Requires|No skill points|Skill is already|Requires hero level|Requires )/);

      // No points: nothing can rank, status says no points.
      const broke = { ...createSkillTreeState(cls, 24, { [tree[0].id]: 1 }), availablePoints: 0 };
      const brokeNodes = buildClassSkillsView(broke).branches.flatMap((b) => b.nodes);
      expect(brokeNodes.some((n) => n.canRank)).toBe(false);
      expect(brokeNodes.find((n) => n.id === tree[1].id)!.reason).toMatch(/No skill points/i);
    }
  });

  it('foreign-class nodes are refused by the engine and every class legacy skill is a node of that class tree', () => {
    for (const cls of CLASSES) {
      const state = { ...createSkillTreeState(cls, 30, {}), availablePoints: 5 };
      for (const other of CLASSES.filter((c) => c !== cls)) {
        const foreign = getSkillTreeForClass(other)[0];
        const res = canAllocateSkill(state, foreign.id);
        expect(res.ok, `${cls} cannot buy ${foreign.id}`).toBe(false);
        expect(res.reason).toMatch(/another class/i);
      }
      const legacyInTree = getSkillTreeForClass(cls).filter((n) => n.legacyId).map((n) => n.legacyId!);
      expect([...legacyInTree].sort()).toEqual([...LEGACY_SKILLS[cls]].sort());
      for (const id of LEGACY_SKILLS[cls]) {
        expect(getSkillNode(getSkillTreeForClass(cls).find((n) => n.legacyId === id)!.id)!.cls).toBe(cls);
      }
    }
  });

  it('active nodes without a cast path are honestly labelled synergy-only, castable ones are marked Castable', () => {
    const view = buildHeroClassSkillsView({ cls: 0, level: 24, skillPoints: 5, classSkills: {} } as HeroState)!;
    const nodes = view.branches.flatMap((b) => b.nodes);
    const castable = nodes.find((n) => n.id === 'war_ber_4')!; // Whirlwind (legacyId)
    expect(castable.castNote).toBe('Castable');
    expect(castable.synergyOnly).toBe(false);
    const noPath = nodes.find((n) => n.id === 'war_ber_5')!; // Executioner's Blow (no legacyId)
    expect(noPath.castNote).toBe('Synergy-only — not castable');
    expect(noPath.synergyOnly).toBe(true);
    const passive = nodes.find((n) => n.id === 'war_ber_1')!;
    expect(passive.castNote).toBeNull();
    const html = renderClassSkillsHtml(view);
    expect(html).toContain('>Castable<');
    expect(html).toContain('>Synergy-only — not castable<');
    expect(html).toContain('Synergy-only');
    // Spent synergy-only ranks offer a free refund button.
    const withRank = buildHeroClassSkillsView({ cls: 0, level: 24, skillPoints: 5, classSkills: { war_ber_5: 2 } } as unknown as HeroState)!;
    const htmlRanked = renderClassSkillsHtml(withRank);
    expect(htmlRanked).toContain('data-refund-node="war_ber_5"');
    expect(htmlRanked).toContain('Refund 2 pts');
  });
});

describe('Q149: ranking up in the live sim spends points, applies passives and persists', () => {
  for (const cls of CLASSES) {
    const clsIdx = CLASSES.indexOf(cls);
    it(`${cls}: class_skill command through the sim, then carryover round-trip`, () => {
      const g = createMission(loadDoc(BUILT_IN.fen), 149 + clsIdx);
      const sim = g.sim;
      const hero = createHero(sim, 0, clsIdx, false, 1);
      expect(skillClassForHero(hero.cls)).toBe(cls);
      // Real level-up path grants 1 skill point per level.
      addHeroXp(sim, 100000);
      expect(hero.level).toBeGreaterThanOrEqual(6);
      const ptsBefore = hero.skillPoints ?? 0;
      expect(ptsBefore).toBeGreaterThanOrEqual(2);
      const tree = getSkillTreeForClass(cls);
      const first = tree.find((n) => n.tier === 1 && n.requires.length === 0 && n.type === 'passive')!;
      const nextT1 = tree.find((n) => n.id !== first.id && n.tier === 1 && n.requires.length === 0)!;

      const viewBefore = buildHeroClassSkillsView(hero)!;
      const nodeBefore = viewBefore.branches.flatMap((b) => b.nodes).find((n) => n.id === first.id)!;
      expect(nodeBefore.canRank).toBe(true);
      expect(nodeBefore.rank).toBe(0);

      heroCommand(sim, { type: 'hero', op: 'class_skill', skillId: first.id });
      expect(hero.classSkills?.[first.id]).toBe(1);
      expect(hero.skillPoints).toBe(ptsBefore - 1);
      // Passive wiring: rank 1 changes the derived passive totals.
      const passives = computePassiveBonuses(createSkillTreeState(cls, hero.level ?? 1, hero.classSkills ?? {}));
      expect(Object.values(passives).some((v) => v > 0)).toBe(true);

      const viewAfter = buildHeroClassSkillsView(hero)!;
      expect(viewAfter.points).toBe((hero.skillPoints ?? 0));
      expect(viewAfter.spent).toBe(1);
      const ranked = viewAfter.branches.flatMap((b) => b.nodes).find((n) => n.id === first.id)!;
      expect(ranked.rank).toBe(1);
      expect(viewAfter.branches.flatMap((b) => b.nodes).find((n) => n.id === nextT1.id)!.canRank).toBe(true);
      const html = renderClassSkillsHtml(viewAfter);
      expect(html).toContain(`data-skill-id="${first.id}"`);
      expect(html).toContain('Rank 1/');
      expect(html).toContain('is-learned');

      // Spending on a locked tier-2 node before its prerequisite is refused: no rank, no spent point.
      const locked = viewAfter.branches.flatMap((b) => b.nodes).find((n) => !n.canRank)!;
      const pointsNow = hero.skillPoints;
      heroCommand(sim, { type: 'hero', op: 'class_skill', skillId: locked.id });
      expect(hero.skillPoints).toBe(pointsNow);

      // Persistence: plain-JSON carryover (save file format) -> fresh mission keeps rank, points and derived stats.
      const derivedBefore = derive(hero);
      const raw = JSON.stringify(extractCarryover(sim, { act: 1 } as never, 1));
      const co = JSON.parse(raw);
      const g2 = createMission(loadDoc(BUILT_IN.fen), 999 + clsIdx);
      applyCarryover(g2.sim, co);
      const restored = g2.sim.hero!;
      expect(restored.cls).toBe(clsIdx);
      expect(restored.classSkills).toEqual({ [first.id]: 1 });
      expect(restored.skillPoints).toBe(hero.skillPoints);
      const derivedAfter = derive(restored);
      expect(derivedAfter.hpMax).toBe(derivedBefore.hpMax);
      expect(derivedAfter.manaMax).toBe(derivedBefore.manaMax);
      const restoredView = buildHeroClassSkillsView(restored)!;
      expect(restoredView.branches.flatMap((b) => b.nodes).find((n) => n.id === first.id)!.rank).toBe(1);
    });
  }
});

// Minimal DOM mock: enough for ClassSkillsUi (constructor, open/close, click delegation).
class MockEl {
  id = '';
  className = '';
  hidden = true;
  innerHTML = '';
  textContent = '';
  dataset: Record<string, string> = {};
  style: Record<string, string> = {};
  children: MockEl[] = [];
  parentElement: MockEl | null = null;
  onclick: ((ev: unknown) => void) | null = null;
  setAttribute(): void {}
  append(...items: MockEl[]): void {
    for (const it of items) {
      it.parentElement = this;
      this.children.push(it);
    }
  }
  querySelector(): MockEl | null {
    return null;
  }
}

describe('Q149: ClassSkillsUi wiring', () => {
  function makeUi(hero: HeroState) {
    const created: MockEl[] = [];
    const body = new MockEl();
    (globalThis as unknown as { document: unknown }).document = {
      getElementById: () => null,
      createElement: () => {
        const el = new MockEl();
        created.push(el);
        return el;
      },
      body,
    };
    const queued: Command[] = [];
    const toasts: string[] = [];
    const ui = new ClassSkillsUi({
      sim: () => ({ hero } as never),
      queue: (c) => queued.push(c),
      toast: (m) => toasts.push(m),
      openSpellbook: () => {},
    });
    const modal = created[0];
    return { ui, modal, queued, toasts };
  }

  it('opens the class screen with the hero class, renders class-only nodes and queues real class_skill commands', () => {
    const hero = { id: 0, cls: 2, level: 3, skillPoints: 2, classSkills: {} } as unknown as HeroState;
    const { ui, modal, queued, toasts } = makeUi(hero);
    expect(ui.isOpen).toBe(false);
    ui.open();
    expect(ui.isOpen).toBe(true);
    expect(modal.hidden).toBe(false);
    expect(modal.innerHTML).toContain('Archer Skills');
    expect(modal.innerHTML).toContain('data-cls="archer"');
    expect(modal.innerHTML).not.toContain('Berserker');
    expect(modal.innerHTML).not.toMatch(FOREIGN_SPHERE_TEXT);

    // Click a ready Tier-1 node -> real queued hero command + toast.
    const readyBtn = { disabled: false, dataset: { skillNode: 'arc_mrk_1' } };
    const readyTarget = { closest: (sel: string) => (sel.includes('data-skill-node') ? readyBtn : null) };
    modal.onclick?.({ target: readyTarget });
    expect(queued).toEqual([{ type: 'hero', op: 'class_skill', skillId: 'arc_mrk_1' }]);
    expect(toasts[0]).toContain('Yew Tension');
    expect(toasts[0]).toContain('1/5');

    // A locked button never queues (disabled or not yet purchasable).
    queued.length = 0;
    const lockedBtn = { disabled: false, dataset: { skillNode: 'arc_mrk_3' } };
    const lockedTarget = { closest: (sel: string) => (sel.includes('data-skill-node') ? lockedBtn : null) };
    modal.onclick?.({ target: lockedTarget });
    expect(queued).toEqual([]);

    // Disabled button is ignored too.
    const disBtn = { disabled: true, dataset: { skillNode: 'arc_mrk_2' } };
    modal.onclick?.({ target: { closest: (sel: string) => (sel.includes('data-skill-node') ? disBtn : null) } });
    expect(queued).toEqual([]);

    // Close button hides the modal.
    const closeTarget = { closest: (sel: string) => (sel === '[data-q149-close]' ? {} : null) };
    modal.onclick?.({ target: closeTarget });
    expect(ui.isOpen).toBe(false);
    expect(modal.hidden).toBe(true);
  });

  it('toggles open/closed through the HUD handler and survives refresh()', () => {
    const hero = { id: 0, cls: 3, level: 1, skillPoints: 0, classSkills: {} } as unknown as HeroState;
    const { ui, modal } = makeUi(hero);
    ui.toggle();
    expect(ui.isOpen).toBe(true);
    expect(modal.innerHTML).toContain('Necromancer Skills');
    expect(modal.innerHTML).toContain('data-status="locked"');
    ui.refresh();
    expect(ui.isOpen).toBe(true);
    ui.toggle();
    expect(ui.isOpen).toBe(false);
  });
});
