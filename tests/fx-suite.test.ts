import { describe, expect, it } from 'vitest';
import {
  DAMAGE_FILL_MID,
  DAMAGE_NUMBER,
  DamageNumberStack,
  FX_PRESETS,
  FxEngine,
  FxPool,
  RARITY_COLORS,
  SPELL_SCHOOL_PALETTES,
  beamAlphaAt,
  createFxConfig,
  damageNumberCapPx,
  evaluateDamageNumberCurve,
  getDeathArchetype,
  getHitMaterialForFamily,
  getSpellSchoolPalette,
  lightenColor,
  resolveDamageNumberStyle,
  resolveFootstepSurface,
} from '../src/fx';

describe('FxPool (zero-allocation & strict cap)', () => {
  it('reuses pre-allocated objects and evicts oldest on overflow', () => {
    let allocations = 0;
    const pool = new FxPool<{ id: number }>(
      4,
      () => {
        allocations++;
        return { id: -1 };
      },
      (item) => {
        item.id = -1;
      },
    );

    expect(allocations).toBe(4);

    const a = pool.acquire()!;
    a.id = 1;
    const b = pool.acquire()!;
    b.id = 2;
    const c = pool.acquire()!;
    c.id = 3;
    const d = pool.acquire()!;
    d.id = 4;

    expect(pool.activeCount).toBe(4);

    // Overflowing should evict `a` (oldest) and reuse its exact object reference
    const e = pool.acquire()!;
    expect(pool.activeCount).toBe(4);
    expect(e).toBe(a);
    expect(allocations).toBe(4);
  });

  it('enforces dynamic setCap by evicting oldest active items', () => {
    const pool = new FxPool<{ val: number }>(
      10,
      () => ({ val: 0 }),
      (item) => {
        item.val = 0;
      },
    );

    for (let i = 1; i <= 6; i++) {
      const item = pool.acquire()!;
      item.val = i;
    }
    expect(pool.activeCount).toBe(6);

    pool.setCap(3);
    expect(pool.activeCount).toBe(3);

    const remaining: number[] = [];
    pool.forEachActive((item) => remaining.push(item.val));
    expect(remaining.sort((x, y) => x - y)).toEqual([4, 5, 6]);
  });
});

describe('FX Config & Accessibility (low-end & reducedMotion)', () => {
  it('applies strict mobile caps in low quality mode', () => {
    const cfg = createFxConfig({ quality: 'low', reducedMotion: false });
    expect(cfg.maxParticles).toBe(FX_PRESETS.low.maxParticles);
    expect(cfg.maxDecals).toBe(FX_PRESETS.low.maxDecals);
    expect(cfg.maxBeams).toBe(FX_PRESETS.low.maxBeams);
    expect(cfg.footstepsEnabled).toBe(false);
  });

  it('disables shake, hit-stop, slow-mo, and footsteps when reducedMotion is true', () => {
    const cfg = createFxConfig({ quality: 'high', reducedMotion: true });
    expect(cfg.hitStopEnabled).toBe(false);
    expect(cfg.hitStopMaxFrames).toBe(0);
    expect(cfg.shakeEnabled).toBe(false);
    expect(cfg.slowMoEnabled).toBe(false);
    expect(cfg.footstepsEnabled).toBe(false);
    expect(cfg.maxParticles).toBeLessThanOrEqual(48);
  });
});

describe('A1 — HitFeedbackSystem', () => {
  it('triggers 2-4 frame hit-stop on heavy/crit hits and 0 when reducedMotion', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    const critRes = engine.hitFeedback.onHit({
      x: 100,
      y: 100,
      damage: 40,
      maxHp: 100,
      isCrit: true,
      unitId: 7,
      family: 'briar-hound',
    });
    expect(critRes.hitStopFrames).toBeGreaterThanOrEqual(2);
    expect(critRes.hitStopFrames).toBeLessThanOrEqual(4);
    expect(engine.hitFeedback.stepHitStopFrame()).toBe(true);

    engine.setReducedMotion(true);
    const rmRes = engine.hitFeedback.onHit({
      x: 100,
      y: 100,
      damage: 80,
      maxHp: 100,
      isCrit: true,
      unitId: 7,
      family: 'briar-hound',
    });
    expect(rmRes.hitStopFrames).toBe(0);
    expect(engine.hitFeedback.getShake().trauma).toBe(0);
  });

  it('scales screen shake with damage, decays over time, and tracks white-flash timers', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    engine.hitFeedback.onHit({ x: 50, y: 50, damage: 50, maxHp: 100, unitId: 42 });

    const initialShake = engine.hitFeedback.getShake();
    expect(initialShake.trauma).toBeGreaterThan(0.2);
    expect(engine.hitFeedback.isFlashing(42)).toBe(true);
    expect(engine.hitFeedback.getFlashIntensity(42)).toBeGreaterThan(0.9);

    engine.update(16);
    const afterFrame = engine.hitFeedback.getShake();
    expect(Math.hypot(afterFrame.x, afterFrame.y)).toBeGreaterThan(0);

    engine.update(500);
    expect(engine.hitFeedback.getShake().trauma).toBeLessThan(initialShake.trauma);
    expect(engine.hitFeedback.isFlashing(42)).toBe(false);
  });

  it('emits distinct particle materials per enemy family and enforces particle cap', () => {
    expect(getHitMaterialForFamily('briar-hound')).toBe('blood');
    expect(getHitMaterialForFamily('hollow-knight')).toBe('bone');
    expect(getHitMaterialForFamily('cinderling')).toBe('ash');
    expect(getHitMaterialForFamily('basalt-brute')).toBe('spark');
    expect(getHitMaterialForFamily('dune-scarab')).toBe('ichor');
    expect(getHitMaterialForFamily('mire-wisp')).toBe('ectoplasm');

    const lowEngine = new FxEngine({ quality: 'low', reducedMotion: false });
    for (let i = 0; i < 40; i++) {
      lowEngine.hitFeedback.emitDirectionalBurst(10, 10, 1, 0, 'hollow-knight', 10);
    }
    expect(lowEngine.hitFeedback.particles.activeCount).toBeLessThanOrEqual(FX_PRESETS.low.maxParticles);
  });

  it('computes crit pop floater curve overshoot and flattens on reducedMotion', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    const pop = engine.hitFeedback.evaluateFloaterCurve(0.18, true);
    const normal = engine.hitFeedback.evaluateFloaterCurve(0.18, false);
    expect(pop.scale).toBeGreaterThan(1.3);
    expect(normal.scale).toBe(1);

    engine.setReducedMotion(true);
    const rmPop = engine.hitFeedback.evaluateFloaterCurve(0.18, true);
    expect(rmPop.scale).toBe(1);
  });
});

describe('RB-05 — Riteborn damage numbers', () => {
  it('sizes the cap to 20% of the sprite height and crits to 1.3x', () => {
    expect(damageNumberCapPx()).toBe(19); // 96 px unit -> ~19 px cap
    expect(damageNumberCapPx(48)).toBe(10);
    expect(damageNumberCapPx(144)).toBe(29);

    const normal = resolveDamageNumberStyle();
    const crit = resolveDamageNumberStyle({ isCrit: true });
    expect(normal.capPx).toBe(19);
    expect(crit.capPx).toBe(Math.round(19 * DAMAGE_NUMBER.critScale));
    expect(normal.stackOffsetPx).toBe(25); // 1.3 x cap
    expect(normal.lifeMs).toBeGreaterThanOrEqual(1000);
    expect(normal.lifeMs).toBeLessThanOrEqual(1300);
    expect(crit.lifeMs).toBeGreaterThanOrEqual(1000);
    expect(crit.lifeMs).toBeLessThanOrEqual(1300);
  });

  it('uses the warm cream fill, a 2 px dark outline, and a golden halo only on crit', () => {
    const normal = resolveDamageNumberStyle();
    expect(normal.fill).toBe(DAMAGE_FILL_MID);
    expect(normal.outlineColor).toBe(0x1d0c00);
    expect(normal.outlineWidth).toBe(2);
    expect(normal.halo).toBe(false);

    const crit = resolveDamageNumberStyle({ isCrit: true });
    expect(crit.halo).toBe(true);
    expect(crit.fill).toBe(normal.fill);
    expect(crit.haloColor).toBe(0xf0d48c);

    const lowCrit = resolveDamageNumberStyle({ isCrit: true, quality: 'low' });
    expect(lowCrit.halo).toBe(false);
    expect(lowCrit.maxConcurrent).toBe(DAMAGE_NUMBER.maxConcurrentLow);
  });

  it('tints school hits with a light variant of the school primary, never darker than the outline', () => {
    const fire = resolveDamageNumberStyle({ school: 'fire' });
    expect(fire.fill).toBe(lightenColor(SPELL_SCHOOL_PALETTES.fire.primary));
    expect(fire.fill).not.toBe(SPELL_SCHOOL_PALETTES.fire.primary);

    const luminance = (c: number) => ((c >> 16) & 0xff) * 0.299 + ((c >> 8) & 0xff) * 0.587 + (c & 0xff) * 0.114;
    for (const school of Object.keys(SPELL_SCHOOL_PALETTES) as (keyof typeof SPELL_SCHOOL_PALETTES)[]) {
      const style = resolveDamageNumberStyle({ school });
      expect(luminance(style.fill)).toBeGreaterThan(luminance(style.outlineColor));
      expect(luminance(style.fill)).toBeGreaterThan(160);
    }
  });

  it('stacks overlapping hits one 1.3x-cap step higher and evicts the oldest at the cap', () => {
    const stack = new DamageNumberStack();
    const a = stack.allocate('enemy-7', 19, 1000);
    const b = stack.allocate('enemy-7', 19, 1050);
    const c = stack.allocate('enemy-7', 19, 1100);
    expect(a.offsetY).toBe(0);
    expect(b.offsetY).toBe(-25);
    expect(c.offsetY).toBe(-50);
    expect(stack.activeCount('enemy-7', 1100)).toBe(3);

    // A different target gets its own column.
    expect(stack.allocate('enemy-8', 19, 1100).offsetY).toBe(0);
  });

  it('reserves each number its own height so mixed crit/normal stacks never overlap', () => {
    const stack = new DamageNumberStack();
    const normal = stack.allocate('enemy-9', 19, 1000);
    const crit = stack.allocate('enemy-9', 25, 1010);
    const normalAgain = stack.allocate('enemy-9', 19, 1020);
    expect(normal.offsetY).toBe(0);
    expect(crit.offsetY).toBe(-25); // clears the 19 px normal
    expect(normalAgain.offsetY).toBe(-25 - Math.round(25 * DAMAGE_NUMBER.stackRatio));
  });

  it('caps simultaneous numbers and evicts the oldest, recycling slots after expiry', () => {
    const stack = new DamageNumberStack();
    const placed = [];
    for (let i = 0; i < 9; i++) placed.push(stack.allocate('enemy-1', 19, 1000 + i));
    expect(placed[8].evictedId).toBe(placed[0].id);
    expect(stack.activeCount('enemy-1', 1010)).toBeLessThanOrEqual(DAMAGE_NUMBER.maxConcurrent);
    expect(placed[8].slot).toBe(DAMAGE_NUMBER.maxConcurrent - 1);

    // Once the lifetime window passes, old slots free up again.
    expect(stack.allocate('enemy-1', 19, 5000).offsetY).toBe(0);
  });

  it('rises ~40 px ease-out over the life and fades only in the last 30%', () => {
    const start = evaluateDamageNumberCurve(0, false);
    const mid = evaluateDamageNumberCurve(0.5, false);
    const end = evaluateDamageNumberCurve(1, false);
    expect(start.offsetY).toBe(0);
    expect(start.alpha).toBe(1);
    expect(mid.offsetY).toBeLessThan(0);
    expect(Math.abs(end.offsetY)).toBeGreaterThanOrEqual(39);
    expect(Math.abs(end.offsetY)).toBeLessThanOrEqual(41);

    expect(evaluateDamageNumberCurve(0.69, false).alpha).toBe(1);
    expect(evaluateDamageNumberCurve(0.85, false).alpha).toBeLessThan(1);
    expect(evaluateDamageNumberCurve(0.85, false).alpha).toBeGreaterThan(0);
    expect(evaluateDamageNumberCurve(1, false).alpha).toBe(0);
  });
});

describe('A2 — DeathFxSystem', () => {
  it('routes skeleton, beast, caster, and boss deaths to distinct archetypes', () => {
    expect(getDeathArchetype('hollow-knight')).toBe('skeleton');
    expect(getDeathArchetype('briar-hound')).toBe('beast');
    expect(getDeathArchetype('witch-doctor')).toBe('caster');
    expect(getDeathArchetype('morvessa')).toBe('boss');

    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    engine.deathFx.onUnitDeath(100, 100, 'hollow-knight');
    expect(engine.deathFx.bones.activeCount).toBeGreaterThan(0);

    engine.deathFx.onUnitDeath(120, 120, 'witch-doctor');
    expect(engine.deathFx.motes.activeCount).toBeGreaterThan(0);

    const boss = engine.deathFx.onUnitDeath(200, 200, 'ashkarath', true);
    expect(boss.bossResult?.slowMoActive).toBe(true);
    expect(boss.bossResult?.timeScale).toBeLessThan(1);
    expect(boss.bossResult?.fountain.length).toBeGreaterThan(0);
    expect(engine.hitFeedback.getShake().trauma).toBeGreaterThan(0.5);
  });

  it('caps corpse decals on low quality and fades them out over time', () => {
    const engine = new FxEngine({ quality: 'low', reducedMotion: false });
    for (let i = 0; i < 50; i++) {
      engine.deathFx.onUnitDeath(i * 10, 50, 'briar-hound');
    }
    expect(engine.deathFx.decals.activeCount).toBe(FX_PRESETS.low.maxDecals);

    // Advance past fadeAfterMs + fadeDurationMs (5000 + 2000)
    engine.update(7500);
    expect(engine.deathFx.decals.activeCount).toBe(0);
  });
});

describe('A3 — FootstepSystem', () => {
  it('emits surface-specific footsteps by stride distance and suppresses in low/reducedMotion', () => {
    expect(resolveFootstepSurface('desert')).toBe('sand');
    expect(resolveFootstepSurface('highlands')).toBe('snow');
    expect(resolveFootstepSurface('marsh')).toBe('marsh');
    expect(resolveFootstepSurface('volcanic')).toBe('volcanic');
    expect(resolveFootstepSurface('crypt')).toBe('crypt');

    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    expect(engine.footsteps.recordMove(1, 0, 0, 10, 0, 'desert')).toBe(false);
    expect(engine.footsteps.recordMove(1, 25, 0, 15, 0, 'desert')).toBe(true);
    expect(engine.footsteps.footsteps.activeCount).toBe(1);

    let kind = '';
    engine.footsteps.footsteps.forEachActive((f) => {
      kind = f.kind;
    });
    expect(kind).toBe('puff');

    engine.setQuality('low');
    expect(engine.footsteps.recordMove(1, 60, 0, 30, 0, 'volcanic')).toBe(false);
  });
});

describe('A4 — SpellVfxSystem', () => {
  it('provides distinct school palettes, additive glows, and transient ground light bursts', () => {
    const fire = getSpellSchoolPalette('fire');
    const frost = getSpellSchoolPalette('frost');
    const arcane = getSpellSchoolPalette('arcane');
    const shadow = getSpellSchoolPalette('shadow');
    const holy = getSpellSchoolPalette('holy');

    expect(fire.primary).toBe(SPELL_SCHOOL_PALETTES.fire.primary);
    expect(frost.primary).toBe(SPELL_SCHOOL_PALETTES.frost.primary);
    expect(arcane.primary).toBe(SPELL_SCHOOL_PALETTES.arcane.primary);
    expect(shadow.primary).toBe(SPELL_SCHOOL_PALETTES.shadow.primary);
    expect(holy.primary).toBe(SPELL_SCHOOL_PALETTES.holy.primary);
    expect(getSpellSchoolPalette(1).school).toBe('fire');
    expect(getSpellSchoolPalette(2).school).toBe('frost');

    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    const glow = engine.spellVfx.createGlowDescriptor(100, 120, 'arcane', 32);
    expect(glow.blendMode).toBe('add');
    expect(glow.color).toBe(arcane.glow);

    const burst = engine.spellVfx.emitGroundLightBurst(100, 120, 'fire', 60, 250);
    expect(burst).not.toBeNull();
    engine.update(100);
    expect(burst!.currentRadius).toBeGreaterThan(burst!.startRadius);
    engine.update(200);
    expect(engine.spellVfx.lightBursts.activeCount).toBe(0);
  });
});

describe('A9 — CursorTargetSystem', () => {
  it('transitions cursor states, emits click ripples, and colors hover outlines by rarity', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });

    expect(engine.cursorTarget.updateHover({ kind: 'enemy', unitId: 5, enemyRank: 'boss' }).state).toBe('attack');
    expect(engine.cursorTarget.getHoverOutline()?.thickness).toBe(3);

    expect(engine.cursorTarget.updateHover({ kind: 'loot', lootId: 'b1', rarity: 'unique' }).state).toBe('pickup');
    expect(engine.cursorTarget.getHoverOutline()?.color).toBe(RARITY_COLORS.unique);

    expect(engine.cursorTarget.updateHover({ kind: 'npc', unitId: 9 }).state).toBe('talk');
    expect(engine.cursorTarget.updateHover({ kind: 'blocked' }).state).toBe('blocked');

    const ripple = engine.cursorTarget.emitClickRipple(200, 300, 'move');
    expect(ripple).not.toBeNull();
    expect(engine.cursorTarget.ripples.activeCount).toBe(1);
    engine.update(400);
    expect(engine.cursorTarget.ripples.activeCount).toBe(0);
  });
});

describe('A10 — LootDropSystem', () => {
  it('solves parabolic bounce arcs, spawns beams only for rare/set/unique, emits pings, and filters', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });

    const normalDrop = engine.lootDrop.spawnDrop('n1', 100, 100, 'normal');
    const uniqueDrop = engine.lootDrop.spawnDrop('u1', 120, 120, 'unique');

    expect(engine.lootDrop.beams.activeCount).toBe(1);
    const pings = engine.lootDrop.drainPingEvents();
    expect(pings.length).toBe(1);
    expect(pings[0].id).toBe('u1');
    expect(pings[0].rarity).toBe('unique');

    // Step simulation to verify parabolic rise, bounce, and eventual settle
    engine.update(50);
    expect(uniqueDrop.z).toBeGreaterThan(6);

    for (let i = 0; i < 60; i++) {
      engine.update(33);
    }
    expect(normalDrop.settled).toBe(true);
    expect(uniqueDrop.settled).toBe(true);
    expect(uniqueDrop.z).toBe(0);
    expect(uniqueDrop.bounceCount).toBeGreaterThanOrEqual(1);

    // Loot filter toggle
    expect(engine.lootDrop.getFilter()).toBe('all');
    expect(engine.lootDrop.isRarityVisible('normal')).toBe(true);
    engine.lootDrop.toggleFilter('rare+');
    expect(engine.lootDrop.isRarityVisible('normal')).toBe(false);
    expect(engine.lootDrop.isRarityVisible('magic')).toBe(false);
    expect(engine.lootDrop.isRarityVisible('rare')).toBe(true);
    expect(engine.lootDrop.isRarityVisible('unique')).toBe(true);
  });
});

describe('RB-01 - loot beam art pass', () => {
  it('defaults the beam ramp to magic+ without touching the drop filter', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    expect(engine.lootDrop.getBeamFilter()).toBe('magic+');
    expect(engine.lootDrop.getFilter()).toBe('all');
    expect(engine.lootDrop.isRarityVisible('normal')).toBe(true);
    expect(engine.lootDrop.isBeamVisible('normal')).toBe(false);
    expect(engine.lootDrop.isBeamVisible('magic')).toBe(true);
    engine.lootDrop.spawnDrop('n1', 0, 0, 'normal');
    engine.lootDrop.spawnDrop('m1', 10, 10, 'magic');
    expect(engine.lootDrop.getBeam('n1')).toBeUndefined();
    expect(engine.lootDrop.getBeam('m1')).toBeDefined();
  });

  it('caps simultaneous beams at 12 and evicts by rarity priority', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    for (let i = 0; i < 12; i++) engine.lootDrop.spawnDrop(`r${i}`, i, 0, 'rare');
    expect(engine.lootDrop.beams.activeCount).toBe(12);

    engine.lootDrop.spawnDrop('magic', 0, 20, 'magic');
    expect(engine.lootDrop.beams.activeCount).toBe(12);
    expect(engine.lootDrop.getBeam('magic')).toBeUndefined();

    engine.lootDrop.spawnDrop('unique', 20, 20, 'unique');
    expect(engine.lootDrop.beams.activeCount).toBe(12);
    expect(engine.lootDrop.getBeam('unique')).toBeDefined();
    let rareCount = 0;
    engine.lootDrop.beams.forEachActive((b) => {
      if (b.rarity === 'rare') rareCount++;
    });
    expect(rareCount).toBe(11);
  });

  it('uses ~2.2x unit height, thin core and wide halo with a ground fade', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    engine.lootDrop.spawnDrop('r1', 100, 100, 'rare');
    const beam = engine.lootDrop.getBeam('r1');
    expect(beam).toBeDefined();
    if (!beam) return;
    expect(beam.height).toBeCloseTo(64 * 2.2, 3);
    expect(beam.height / 64).toBeGreaterThanOrEqual(2.0);
    expect(beam.height / 64).toBeLessThanOrEqual(2.4);
    expect(beam.coreWidth).toBe(2);
    expect(beam.haloWidth).toBeGreaterThanOrEqual(6);
    expect(beam.haloWidth).toBeLessThanOrEqual(7);
    expect(beam.spotWidth).toBe(14);
    expect(beam.spotHeight).toBe(6);
    expect(beamAlphaAt(beam, 0)).toBe(1);
    expect(beamAlphaAt(beam, 0.5)).toBeCloseTo(0.5, 5);
    expect(beamAlphaAt(beam, 1)).toBe(0);
  });

  it('pulses only unique beams within +/-15% brightness', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    engine.lootDrop.spawnDrop('u1', 0, 0, 'unique');
    engine.lootDrop.spawnDrop('r1', 10, 0, 'rare');
    const unique = engine.lootDrop.getBeam('u1');
    const rare = engine.lootDrop.getBeam('r1');
    expect(unique?.brightness).toBe(1);
    if (!unique || !rare) return;
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < 80; i++) {
      engine.update(50);
      min = Math.min(min, unique.brightness);
      max = Math.max(max, unique.brightness);
      expect(rare.brightness).toBe(1);
    }
    expect(min).toBeGreaterThanOrEqual(0.85 - 1e-6);
    expect(max).toBeLessThanOrEqual(1.15 + 1e-6);
    expect(max - min).toBeGreaterThan(0.2);
  });

  it('drops halo, ground spot, pulse and caps at 6 beams on low quality', () => {
    const engine = new FxEngine({ quality: 'low', reducedMotion: false });
    for (let i = 0; i < 8; i++) engine.lootDrop.spawnDrop(`u${i}`, i, 0, 'unique');
    expect(engine.lootDrop.beams.activeCount).toBe(6);
    const beam = engine.lootDrop.getBeam('u0');
    expect(beam).toBeDefined();
    if (!beam) return;
    expect(beam.haloWidth).toBe(0);
    expect(beam.spotAlpha).toBe(0);
    engine.update(120);
    expect(beam.brightness).toBe(1);
  });
});
