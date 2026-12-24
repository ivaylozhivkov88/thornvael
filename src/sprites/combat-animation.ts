import type { Sim } from '../sim/sim';
import { KNOWN_HI, SPELLS, maskHas } from '../sim/spelldata';
import {
  ATTACK_TIMELINE,
  WALK_FRAME_DISTANCE_FP,
  attackClipFrame,
  attackClipPhase,
  isWindupCooldown,
  walkFrameForDistance,
  type AttackPhase,
} from './combat-smoothness';

export type Clip = 'stand' | 'walk' | 'attack' | 'cast' | 'hurt' | 'block' | 'die';

export interface AnimationPose {
  clip: Clip;
  frame: number;
  /** Simulation ticks since the selected clip began. */
  age: number;
  finished: boolean;
  /** A recent cooldown edge could be a cast, but its source was not confirmed. */
  unresolved: boolean;
  /** Attack sub-phase (render layer); absent for non-attack clips. */
  attackPhase?: AttackPhase;
  /** Distance walked this locomotion run, fixed-point tiles (256 = 1 tile). */
  walkDist?: number;
}

const COUNTS: Record<Clip, number> = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, block: 4, die: 4 };
const TICKS: Record<Clip, number> = { stand: 10, walk: 3, attack: 2, cast: 2, hurt: 3, block: 2, die: 3 };
const NONE = -1;
/** Attack frame 02 is the impact frame; it must show on the tick damage lands. */
export const ATTACK_IMPACT_FRAME = ATTACK_TIMELINE.impactFrame;
export { WALK_FRAME_DISTANCE_FP };

/** Presentation only. Observe immediately after EVERY step, before Fx consumers clear
 * the list. Call clearedFx after clearing; call reset after an in-place load.
 * Repeated observations/draws at one tick are inert. No Sim state is written.
 * Net HP loss and id-less/capped Fx cannot reconstruct every semantic event.
 */
export class CombatAnimation {
  private sim!: Sim;
  private hpRef!: Int16Array;
  private cdRef!: Uint16Array;
  private xRef!: Int32Array;
  private yRef!: Int32Array;
  private tick = 0;
  private fxCursor = 0;
  private hp = new Int16Array(0);
  private cd = new Uint16Array(0);
  private x = new Int32Array(0);
  private y = new Int32Array(0);
  private action = new Uint8Array(0); // 1 attack, 2 cast, 3 unresolved
  private edge = new Uint8Array(0); // scratch, reused each observed step
  private actionAt = new Float64Array(0);
  private hurtAt = new Float64Array(0);
  private blockAt = new Float64Array(0);
  private deathAt = new Float64Array(0);
  private moving = new Uint8Array(0);
  private moveAt = new Float64Array(0);
  /** Distance walked during the current moving run (fixed-point tiles). */
  private walkDist = new Float64Array(0);

  constructor(sim: Sim) { this.reset(sim); }

  reset(sim: Sim): void {
    const n = sim.count;
    if (this.hp.length !== n) {
      this.hp = new Int16Array(n); this.cd = new Uint16Array(n);
      this.x = new Int32Array(n); this.y = new Int32Array(n);
      this.action = new Uint8Array(n); this.edge = new Uint8Array(n);
      this.actionAt = new Float64Array(n); this.hurtAt = new Float64Array(n); this.blockAt = new Float64Array(n);
      this.deathAt = new Float64Array(n); this.moving = new Uint8Array(n);
      this.moveAt = new Float64Array(n); this.walkDist = new Float64Array(n);
    }
    this.sim = sim;
    this.hpRef = sim.cb.hp; this.cdRef = sim.cb.cd;
    this.xRef = sim.x; this.yRef = sim.y;
    this.hp.set(sim.cb.hp); this.cd.set(sim.cb.cd);
    this.x.set(sim.x); this.y.set(sim.y);
    this.moving.set(sim.moving); this.moveAt.fill(sim.tick);
    this.walkDist.fill(0);
    this.action.fill(0); this.edge.fill(0);
    this.actionAt.fill(NONE); this.hurtAt.fill(NONE); this.blockAt.fill(NONE); this.deathAt.fill(NONE);
    for (let i = 0; i < n; i++) {
      // Existing corpses start on their terminal frame, rather than dying again.
      if (sim.cb.hp[i] <= 0) this.deathAt[i] = sim.tick - 12;
    }
    this.tick = sim.tick;
    this.fxCursor = sim.cb.fx.length;
  }

  clearedFx(): void { this.fxCursor = 0; }

  observe(sim: Sim): void {
    if (sim !== this.sim || sim.cb.hp !== this.hpRef || sim.cb.cd !== this.cdRef ||
        sim.x !== this.xRef || sim.y !== this.yRef || sim.count !== this.hp.length ||
        sim.tick < this.tick || sim.tick > this.tick + 1) {
      this.reset(sim);
      return;
    }
    if (sim.tick === this.tick) return;
    const cb = sim.cb;
    this.edge.fill(0);
    for (let i = 0; i < sim.count; i++) {
      if (!sim.combat || sim.hidden[i] || this.hp[i] <= 0 || cb.cd[i] <= Math.max(0, this.cd[i] - 1)) continue;
      this.edge[i] = 1;
      // Without fresh confirming Fx, any known spell with this cooldown remains
      // plausible. In particular Mage ordinary attacks collide with Fireball.
      for (let sid = 0; sid < SPELLS.length; sid++) {
        if (maskHas(cb.known[i], cb.knownHi, i * KNOWN_HI, sid) && cb.cd[i] === SPELLS[sid].cd) {
          this.edge[i] = 3;
          break;
        }
      }
    }
    if (this.fxCursor > cb.fx.length) this.fxCursor = 0;
    for (let f = this.fxCursor; f < cb.fx.length; f++) {
      const fx = cb.fx[f];
      // fx type 11 = a shield turned a blow aside (combat.ts heroBlocks): play the block pose.
      if (fx.type === 11) {
        for (let i = 0; i < sim.count; i++) {
          if (sim.team[i] === 0 && cb.hp[i] > 0 && sim.x[i] === fx.x && sim.y[i] === fx.y) this.blockAt[i] = sim.tick;
        }
        continue;
      }
      if (fx.type !== 9 || !SPELLS[fx.v]) continue;
      let candidate = -1, count = 0;
      // Do NOT spatially filter before counting: a script teleport followed by
      // separation can make the real source match neither stored position.
      for (let i = 0; i < sim.count; i++) {
        if (!this.edge[i] || !maskHas(cb.known[i], cb.knownHi, i * KNOWN_HI, fx.v) || cb.cd[i] !== SPELLS[fx.v].cd) continue;
        candidate = i;
        count++;
      }
      if (count !== 1) continue;
      const i = candidate;
      if ((fx.x === this.x[i] && fx.y === this.y[i]) || (fx.x === sim.x[i] && fx.y === sim.y[i])) this.edge[i] = 2;
    }
    for (let i = 0; i < sim.count; i++) {
      if (sim.moving[i]) {
        if (!this.moving[i]) this.walkDist[i] = 0;
        this.walkDist[i] = (this.walkDist[i] ?? 0) + Math.hypot(sim.x[i] - this.x[i], sim.y[i] - this.y[i]);
      } else {
        this.walkDist[i] = 0;
      }
      if (cb.hp[i] <= 0) {
        if (this.hp[i] > 0) this.deathAt[i] = sim.tick;
        this.action[i] = 0; this.hurtAt[i] = NONE; this.blockAt[i] = NONE;
      } else if (this.hp[i] <= 0) {
        this.deathAt[i] = NONE; this.hurtAt[i] = NONE; this.blockAt[i] = NONE; this.action[i] = 0;
        this.moveAt[i] = sim.tick;
      } else {
        if (cb.hp[i] < this.hp[i]) this.hurtAt[i] = sim.tick;
        if (this.edge[i]) { this.action[i] = this.edge[i]; this.actionAt[i] = sim.tick; }
      }
      if (this.moving[i] !== sim.moving[i]) this.moveAt[i] = sim.tick;
    }
    this.hp.set(cb.hp); this.cd.set(cb.cd);
    this.x.set(sim.x); this.y.set(sim.y); this.moving.set(sim.moving);
    this.tick = sim.tick;
    this.fxCursor = cb.fx.length;
  }

  /** Writes only out; never allocates. Dead/expired bodies still request die:
   * rendering must use cb.corp and its existing corpse marker/visibility rules.
   */
  sample(sim: Sim, id: number, out: AnimationPose): void {
    const cb = sim.cb;
    let clip: Clip = sim.moving[id] ? 'walk' : 'stand';
    let age = Math.max(0, sim.tick - this.moveAt[id]);
    const actionAge = sim.tick - this.actionAt[id];
    const unresolved = this.action[id] === 3 && actionAge >= 0 && actionAge < 8;
    let windup = false;
    if (cb.hp[id] <= 0) {
      clip = 'die'; age = Math.max(0, sim.tick - this.deathAt[id]);
    } else if (this.action[id] > 0 && this.action[id] < 3 && actionAge >= 0 && actionAge < ATTACK_TIMELINE.clipTicks
      && !(sim.moving[id] && this.action[id] === 1)) {
      // A move order during attack/recovery is never delayed: locomotion wins.
      clip = this.action[id] === 2 ? 'cast' : 'attack'; age = actionAge;
    } else if (this.hurtAt[id] !== NONE && sim.tick - this.hurtAt[id] < 6) {
      clip = 'hurt'; age = Math.max(0, sim.tick - this.hurtAt[id]);
    } else if (this.blockAt[id] !== NONE && sim.tick - this.blockAt[id] < 8) {
      clip = 'block'; age = Math.max(0, sim.tick - this.blockAt[id]);
    } else if (!sim.moving[id] && sim.combat && isWindupCooldown(cb.cd[id]) && cb.tgt[id] >= 0) {
      // Pre-impact windup: raise the weapon during the last two cooldown ticks
      // before the next blow, then the impact frame lands on the strike tick.
      const t = cb.tgt[id]!;
      if (t < sim.count && cb.hp[t] > 0 && !sim.hidden[t]) {
        clip = 'attack';
        windup = true;
        age = -Math.max(1, Math.min(ATTACK_TIMELINE.windupTicks, cb.cd[id]));
      }
    }
    const count = COUNTS[clip], tpf = TICKS[clip];
    out.clip = clip;
    out.age = age;
    out.finished = clip === 'die' && age >= count * tpf;
    out.unresolved = unresolved;
    out.attackPhase = undefined;
    out.walkDist = undefined;
    if (clip === 'attack') {
      if (windup) {
        out.attackPhase = 'windup';
        out.frame = ATTACK_TIMELINE.windupTicks - Math.max(1, Math.min(ATTACK_TIMELINE.windupTicks, cb.cd[id]));
      } else {
        out.attackPhase = attackClipPhase(age);
        out.frame = attackClipFrame(age);
      }
    } else if (clip === 'walk') {
      out.walkDist = this.walkDist[id] ?? 0;
      out.frame = walkFrameForDistance(out.walkDist, count);
    } else if (clip === 'die') {
      out.frame = Math.min(count - 1, Math.floor(age / tpf));
    } else {
      out.frame = Math.floor(age / tpf) % count;
    }
  }
}
