import {
  audioAssetSrc,
  getBossMusic,
  getEndingMusic,
  getMusicForAct,
  getMusicForSkirmish,
  MENU_ORACLE_THEME_ID,
  MUSIC_MENU,
  trackPlaybackRate,
} from './audio-catalog';

export type AudioBus = 'music' | 'sfx' | 'ambient' | 'ui';
export type MusicContextMode =
  | 'menu'
  | 'char_select'
  | 'hub'
  | 'explore'
  | 'battle'
  | 'boss'
  | 'skirmish'
  | 'ending'
  | 'special';
export type DuckReason = 'dialogue' | 'boss_roar' | 'cutscene';

export interface AdaptiveMusicConfig {
  fadeDurationMs: number;
  hysteresisMs: number;
  dialogueDuckGain: number;
  roarDuckGain: number;
  baseUrl: string;
  initialAct?: number;
}

export const DEFAULT_ADAPTIVE_CONFIG: AdaptiveMusicConfig = {
  fadeDurationMs: 1200,
  hysteresisMs: 6000,
  dialogueDuckGain: 0.35,
  roarDuckGain: 0.25,
  baseUrl: '/thornvael/',
};

export interface StreamingTrackHandle {
  src: string;
  loop: boolean;
  volume: number;
  paused: boolean;
  /** Optional playback rate; boss themes stream at 0.8x (22.12.2026 correction). */
  playbackRate?: number;
  play(): Promise<void> | void;
  pause(): void;
  applyTrackFade?(fadeGain: number, effectiveMusicVolume: number): void;
  dispose?(): void;
}

export type TrackFactory = (url: string, loop: boolean) => StreamingTrackHandle;

function defaultTrackFactory(url: string, loop: boolean): StreamingTrackHandle {
  const el = new Audio(url);
  el.loop = loop;
  el.preload = 'auto';
  el.volume = 0;
  try { (el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true; } catch { /* ignore */ }
  return {
    get src() { return el.src; },
    get loop() { return el.loop; },
    set loop(v: boolean) { el.loop = v; },
    get volume() { return el.volume; },
    set volume(v: number) { el.volume = Math.max(0, Math.min(1, v)); },
    get playbackRate() { return el.playbackRate; },
    set playbackRate(v: number) {
      try {
        el.playbackRate = Math.max(0.25, Math.min(4, v));
        (el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
      } catch { /* ignore */ }
    },
    get paused() { return el.paused; },
    play: () => {
      try {
        return Promise.resolve(el.play()).catch(() => undefined);
      } catch {
        return Promise.resolve();
      }
    },
    pause: () => {
      try { el.pause(); } catch { /* ignore */ }
    },
  };
}

export interface SpatialAudioResult {
  /** Normalized stereo pan in [-1, +1] where -1 is left edge, 0 is center, +1 is right edge. */
  pan: number;
  /** Distance-attenuated gain in [0, 1]. */
  gain: number;
}

/**
 * Computes stereo pan by normalized screen X (-1..+1) and distance attenuation.
 * Sources inside the viewport have full gain (1); sources outside fall off linearly to 0
 * at one viewport extent away.
 */
export function computeSpatialAudio(
  screenX: number,
  screenY: number,
  viewWidth: number,
  viewHeight: number,
): SpatialAudioResult {
  const w = Math.max(1, viewWidth);
  const h = Math.max(1, viewHeight);
  const normX = (screenX / w) * 2 - 1;
  const pan = Math.max(-1, Math.min(1, normX));

  const dx = screenX < 0 ? -screenX : screenX > w ? screenX - w : 0;
  const dy = screenY < 0 ? -screenY : screenY > h ? screenY - h : 0;
  const distNorm = Math.hypot(dx / w, dy / h);
  const gain = distNorm >= 1 ? 0 : Math.max(0, 1 - distNorm);
  return { pan, gain };
}

export interface ActiveBusVoice {
  id: string;
  bus: AudioBus;
  priority: number;
  startedAt: number;
  endsAt: number;
}

export const DEFAULT_BUS_CAPS: Readonly<Record<AudioBus, number>> = {
  music: 2,
  sfx: 12,
  ambient: 4,
  ui: 6,
};

/** Per-bus voice cap with priority stealing and expiration. */
export class BusVoiceCap {
  private readonly pools: Record<AudioBus, ActiveBusVoice[]> = {
    music: [],
    sfx: [],
    ambient: [],
    ui: [],
  };

  constructor(private readonly caps: Readonly<Record<AudioBus, number>> = DEFAULT_BUS_CAPS) {}

  activeCount(bus: AudioBus): number {
    return this.pools[bus].length;
  }

  prune(nowMs: number): void {
    for (const bus of Object.keys(this.pools) as AudioBus[]) {
      this.pools[bus] = this.pools[bus].filter((v) => v.endsAt > nowMs);
    }
  }

  request(
    bus: AudioBus,
    id: string,
    priority: number,
    nowMs: number,
    durationMs: number,
  ): { allowed: boolean; stolen?: ActiveBusVoice } {
    this.prune(nowMs);
    const pool = this.pools[bus];
    const cap = this.caps[bus];
    if (pool.length < cap) {
      pool.push({ id, bus, priority, startedAt: nowMs, endsAt: nowMs + Math.max(1, durationMs) });
      return { allowed: true };
    }
    let victimIdx = 0;
    for (let i = 1; i < pool.length; i++) {
      const a = pool[i];
      const b = pool[victimIdx];
      if (a.priority < b.priority || (a.priority === b.priority && a.startedAt < b.startedAt)) {
        victimIdx = i;
      }
    }
    const victim = pool[victimIdx];
    if (victim.priority > priority) {
      return { allowed: false };
    }
    pool.splice(victimIdx, 1);
    pool.push({ id, bus, priority, startedAt: nowMs, endsAt: nowMs + Math.max(1, durationMs) });
    return { allowed: true, stolen: victim };
  }
}

export interface BusVolumes {
  music: number;
  sfx: number;
  ambient: number;
  ui: number;
}

export interface CrossfadeSnapshot {
  outgoingTrackId: string | null;
  incomingTrackId: string;
  progress: number; // 0..1
  outgoingGain: number;
  incomingGain: number;
}

/**
 * Streaming <audio> music director with exploration <-> combat crossfade,
 * hysteresis cooldown, boss phase stingers, hub-to-field transitions,
 * automatic ducking, bus volumes, and mute-on-blur support.
 *
 * Music tracks are ALWAYS streamed via HTMLAudioElement (never decodeAudioData).
 */
export class AdaptiveAudioDirector {
  private readonly cfg: AdaptiveMusicConfig;
  private readonly factory: TrackFactory;
  private readonly busVolumes: BusVolumes = {
    music: 1,
    sfx: 1,
    ambient: 1,
    ui: 1,
  };
  private readonly duckReasons = new Set<DuckReason>();

  private mode: MusicContextMode = 'menu';
  private act = 1;
  private regionIndex = 0;
  private skirmishBiome: string | null = null;
  private specialTrackId: string | null = null;
  private paused = false;
  private lastEnemySeenMs = -1e9;

  private currentTrackId: string | null = null;
  private currentHandle: StreamingTrackHandle | null = null;
  private outgoingTrackId: string | null = null;
  private outgoingHandle: StreamingTrackHandle | null = null;
  private fadeStartMs = 0;
  private fadeProgress = 1;

  private muteOnBlur = true;
  private blurred = false;
  private stingerHistory: string[] = [];

  constructor(config: Partial<AdaptiveMusicConfig> = {}, factory?: TrackFactory) {
    this.cfg = { ...DEFAULT_ADAPTIVE_CONFIG, ...config };
    if (typeof config.initialAct === 'number') {
      this.act = config.initialAct >= 1 && config.initialAct <= 4 ? config.initialAct : 0;
    }
    this.factory = factory ?? defaultTrackFactory;
  }

  getMode(): MusicContextMode {
    return this.mode;
  }

  getAct(): number {
    return this.act;
  }

  setAct(act: number): void {
    this.act = act >= 1 && act <= 4 ? act : 0;
  }

  getRegionIndex(): number {
    return this.regionIndex;
  }

  getSpecialTrackId(): string | null {
    return this.specialTrackId;
  }

  isPaused(): boolean {
    return this.paused;
  }

  /** True while a crossfade (including the first-track fade-in) still has gain left to ramp. */
  isFading(): boolean {
    return this.fadeProgress < 1;
  }

  getCurrentTrackId(): string | null {
    return this.currentTrackId;
  }

  getOutgoingTrackId(): string | null {
    return this.outgoingTrackId;
  }

  getStingerHistory(): readonly string[] {
    return this.stingerHistory;
  }

  getActiveHandle(): StreamingTrackHandle | null {
    return this.currentHandle;
  }

  getOutgoingHandle(): StreamingTrackHandle | null {
    return this.outgoingHandle;
  }

  setBusVolume(bus: AudioBus, volume: number): void {
    this.busVolumes[bus] = Math.max(0, Math.min(1, volume));
    this.applyTrackVolumes();
  }

  getBusVolume(bus: AudioBus): number {
    return this.busVolumes[bus];
  }

  getAllBusVolumes(): Readonly<BusVolumes> {
    return { ...this.busVolumes };
  }

  setDucking(reason: DuckReason, active: boolean): void {
    if (active) this.duckReasons.add(reason);
    else this.duckReasons.delete(reason);
    this.applyTrackVolumes();
  }

  isDucked(): boolean {
    return this.duckReasons.size > 0;
  }

  getDuckMultiplier(): number {
    if (this.duckReasons.has('boss_roar')) return this.cfg.roarDuckGain;
    if (this.duckReasons.has('dialogue') || this.duckReasons.has('cutscene')) return this.cfg.dialogueDuckGain;
    return 1;
  }

  getEffectiveMusicVolume(): number {
    if (this.muteOnBlur && this.blurred) return 0;
    return this.busVolumes.music * this.getDuckMultiplier();
  }

  setMuteOnBlur(enabled: boolean): void {
    this.muteOnBlur = enabled;
    this.applyTrackVolumes();
  }

  isMutedOnBlur(): boolean {
    return this.muteOnBlur;
  }

  handleVisibilityChange(hidden: boolean): void {
    this.blurred = hidden;
    this.applyTrackVolumes();
  }

  attachVisibilityListener(doc: Pick<Document, 'hidden' | 'addEventListener' | 'removeEventListener'>): () => void {
    const onVis = () => this.handleVisibilityChange(Boolean(doc.hidden));
    doc.addEventListener('visibilitychange', onVis);
    onVis();
    return () => doc.removeEventListener('visibilitychange', onVis);
  }

  /**
   * Title screen: High-Tide Oracle theme (paket 6, per the 22.12.2026 order) instead of the
   * old synth bed. `fadeIn` ramps a cold start over fadeDurationMs instead of snapping to
   * full volume; every other track keeps its previous instant start.
   */
  setMenu(nowMs = 0): void {
    this.mode = 'menu';
    this.skirmishBiome = null;
    this.specialTrackId = null;
    this.crossfadeTo(MENU_ORACLE_THEME_ID, true, nowMs, true);
  }

  setCharSelect(nowMs = 0): void {
    this.mode = 'char_select';
    this.skirmishBiome = null;
    this.specialTrackId = null;
    this.crossfadeTo(MUSIC_MENU.charSelect, true, nowMs);
  }

  transitionFieldToHub(act: number, nowMs = 0): void {
    this.act = act >= 1 && act <= 4 ? act : 0;
    this.mode = 'hub';
    this.skirmishBiome = null;
    this.specialTrackId = null;
    this.crossfadeTo(getMusicForAct(this.act, 'town'), true, nowMs);
  }

  transitionHubToField(act: number, regionIndex = 0, nowMs = 0): void {
    this.act = act >= 1 && act <= 4 ? act : 0;
    this.regionIndex = regionIndex;
    this.mode = 'explore';
    this.skirmishBiome = null;
    this.specialTrackId = null;
    this.crossfadeTo(getMusicForAct(this.act, 'explore', regionIndex), true, nowMs);
  }

  setModeWithAct(mode: 'explore' | 'battle' | 'hub', act: number, regionIndex = this.regionIndex, nowMs = 0): void {
    this.act = act >= 1 && act <= 4 ? act : 0;
    this.regionIndex = regionIndex;
    this.mode = mode;
    this.skirmishBiome = null;
    this.specialTrackId = null;
    this.crossfadeTo(getMusicForAct(this.act, mode === 'hub' ? 'town' : mode, regionIndex), true, nowMs);
  }

  startSkirmish(biome: string, nowMs = 0): void {
    this.skirmishBiome = biome;
    this.mode = 'skirmish';
    this.specialTrackId = null;
    this.crossfadeTo(getMusicForSkirmish(biome), true, nowMs);
  }

  triggerBossPhase(bossId: string, phase: 1 | 2 = 1, stingerId?: string, nowMs = 0): void {
    this.mode = 'boss';
    if (stingerId) {
      this.stingerHistory.push(stingerId);
    }
    const track = getBossMusic(bossId, phase);
    this.specialTrackId = track;
    this.crossfadeTo(track, true, nowMs);
  }

  setSpecialTrack(trackId: string | null, loop = true, nowMs = 0): void {
    this.specialTrackId = trackId;
    if (trackId) {
      if (trackId.startsWith('music_boss_')) this.mode = 'boss';
      else if (trackId.startsWith('music_ending_')) this.mode = 'ending';
      else this.mode = 'special';
      this.crossfadeTo(trackId, loop, nowMs);
      return;
    }
    if (this.skirmishBiome) {
      this.mode = 'skirmish';
      this.crossfadeTo(getMusicForSkirmish(this.skirmishBiome), true, nowMs);
    } else if (this.mode === 'hub') {
      this.crossfadeTo(getMusicForAct(this.act, 'town'), true, nowMs);
    } else if (this.mode === 'battle') {
      this.crossfadeTo(getMusicForAct(this.act, 'battle'), true, nowMs);
    } else {
      this.mode = 'explore';
      this.crossfadeTo(getMusicForAct(this.act, 'explore', this.regionIndex), true, nowMs);
    }
  }

  playEnding(ending: 'crown' | 'ember' | 'a' | 'b', nowMs = 0): void {
    const trackId = getEndingMusic(ending);
    this.specialTrackId = trackId;
    this.mode = 'ending';
    this.crossfadeTo(trackId, true, nowMs);
  }

  pauseAll(): void {
    this.paused = true;
    this.currentHandle?.pause();
    if (this.outgoingHandle) {
      this.outgoingHandle.pause();
      this.outgoingHandle.dispose?.();
      this.outgoingHandle = null;
      this.outgoingTrackId = null;
    }
    this.fadeProgress = 1;
  }

  stopAll(): void {
    this.pauseAll();
    this.currentHandle?.dispose?.();
    this.currentHandle = null;
    this.currentTrackId = null;
  }

  resumeCurrent(): void {
    this.paused = false;
    this.applyTrackVolumes();
    if (this.currentHandle) {
      try {
        void Promise.resolve(this.currentHandle.play()).catch(() => undefined);
      } catch {
        // silent fallback when offline or blocked on iOS Safari
      }
    }
  }

  resetHandles(): void {
    this.currentHandle?.pause();
    this.currentHandle?.dispose?.();
    this.outgoingHandle?.pause();
    this.outgoingHandle?.dispose?.();
    this.currentHandle = null;
    this.currentTrackId = null;
    this.outgoingHandle = null;
    this.outgoingTrackId = null;
    this.fadeProgress = 1;
    this.paused = false;
  }

  /**
   * Updates exploration <-> combat state with hysteresis cooldown.
   * Returns the resolved mode.
   */
  updateCombat(enemyInView: boolean, nowMs: number): MusicContextMode {
    if (
      this.mode === 'boss' ||
      this.mode === 'hub' ||
      this.mode === 'menu' ||
      this.mode === 'char_select' ||
      this.mode === 'ending' ||
      this.mode === 'special'
    ) {
      return this.mode;
    }
    if (enemyInView) {
      this.lastEnemySeenMs = nowMs;
      if (this.mode !== 'battle') {
        this.mode = 'battle';
        const track = this.skirmishBiome
          ? getMusicForAct(0, 'battle')
          : getMusicForAct(this.act, 'battle');
        this.crossfadeTo(track, true, nowMs);
      }
      return this.mode;
    }

    if (this.mode === 'battle' && nowMs - this.lastEnemySeenMs >= this.cfg.hysteresisMs) {
      if (this.skirmishBiome) {
        this.mode = 'skirmish';
        this.crossfadeTo(getMusicForSkirmish(this.skirmishBiome), true, nowMs);
      } else {
        this.mode = 'explore';
        this.crossfadeTo(getMusicForAct(this.act, 'explore', this.regionIndex), true, nowMs);
      }
    }
    return this.mode;
  }

  /**
   * Advances active crossfade by timestamp `nowMs`.
   * Returns a snapshot of current fade gains for testing/inspection.
   */
  tick(nowMs: number): CrossfadeSnapshot | null {
    if (!this.currentTrackId) return null;
    if (this.fadeProgress < 1) {
      const elapsed = Math.max(0, nowMs - this.fadeStartMs);
      this.fadeProgress = this.cfg.fadeDurationMs <= 0 ? 1 : Math.min(1, elapsed / this.cfg.fadeDurationMs);
      this.applyTrackVolumes();
      if (this.fadeProgress >= 1 && this.outgoingHandle) {
        this.outgoingHandle.pause();
        this.outgoingHandle.dispose?.();
        this.outgoingHandle = null;
        this.outgoingTrackId = null;
      }
    }
    const eff = this.getEffectiveMusicVolume();
    return {
      outgoingTrackId: this.outgoingTrackId,
      incomingTrackId: this.currentTrackId,
      progress: this.fadeProgress,
      outgoingGain: (1 - this.fadeProgress) * eff,
      incomingGain: this.fadeProgress * eff,
    };
  }

  private crossfadeTo(trackId: string, loop: boolean, nowMs: number, fadeIn = false): void {
    if (this.currentTrackId === trackId && this.currentHandle) {
      this.currentHandle.loop = loop;
      if (this.paused) {
        this.paused = false;
        this.applyTrackVolumes();
        try {
          void Promise.resolve(this.currentHandle.play()).catch(() => undefined);
        } catch {
          // silent fallback
        }
      }
      return;
    }
    this.paused = false;
    if (this.outgoingHandle) {
      this.outgoingHandle.pause();
      this.outgoingHandle.dispose?.();
    }
    this.outgoingHandle = this.currentHandle;
    this.outgoingTrackId = this.currentTrackId;

    this.currentTrackId = trackId;
    const url = audioAssetSrc(trackId, this.cfg.baseUrl);
    const handle = this.factory(url, loop);
    // Boss themes play at 0.8x rate (22.12.2026 correction); every other track stays 1.0x.
    handle.playbackRate = trackPlaybackRate(trackId);
    this.currentHandle = handle;
    this.fadeStartMs = nowMs;
    // A replaced track always fades; a cold start only when the caller asks (title theme).
    this.fadeProgress = this.outgoingHandle || fadeIn ? 0 : 1;
    this.applyTrackVolumes();
    try {
      void Promise.resolve(handle.play()).catch(() => undefined);
    } catch {
      // silent fallback
    }
  }

  private applyTrackVolumes(): void {
    const eff = this.getEffectiveMusicVolume();
    if (this.currentHandle) {
      if (this.currentHandle.applyTrackFade) {
        this.currentHandle.applyTrackFade(this.fadeProgress, eff);
      } else {
        this.currentHandle.volume = this.fadeProgress * eff;
      }
    }
    if (this.outgoingHandle) {
      if (this.outgoingHandle.applyTrackFade) {
        this.outgoingHandle.applyTrackFade(1 - this.fadeProgress, eff);
      } else {
        this.outgoingHandle.volume = (1 - this.fadeProgress) * eff;
      }
    }
  }
}
