/**
 * Startup device classification for automatic graphics quality.
 *
 * The game picks a quality once from the hardware, form factor and network, then
 * the main loop can still lower or raise it at runtime. Everything here is
 * defensive: missing browser APIs (SSR, tests, headless, privacy modes) fall back
 * to safe defaults instead of throwing.
 */

export type DeviceForm = 'desktop' | 'tablet' | 'phone';
export type DeviceOs = 'ios' | 'android' | 'other-mobile' | 'desktop';
export type QualityTier = 0 | 1 | 2;
export type NetworkClass = 'slow' | 'ok' | 'fast' | 'unknown';

export interface DeviceProfile {
  form: DeviceForm;
  os: DeviceOs;
  gpu: string;
  tier: QualityTier;
  score: number;
  reasons: string[];
  network: NetworkClass;
  /** `prefers-reduced-motion: reduce`; runtime effect layers also read it live. */
  reducedMotion: boolean;
}

export interface NetworkConnectionLike {
  effectiveType?: string;
  downlink?: number;
  saveData?: boolean;
  type?: string;
}

export interface NavigatorLike {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  connection?: NetworkConnectionLike;
  userAgentData?: { mobile?: boolean; platform?: string };
}

export interface MediaQueryLike {
  matches: boolean;
}

export interface DetectEnv {
  /** Pass `null` to simulate a missing navigator (SSR). */
  navigator?: NavigatorLike | null;
  matchMedia?: ((query: string) => MediaQueryLike | null | undefined) | null;
  screen?: { width?: number; height?: number } | null;
  devicePixelRatio?: number;
  /** Overrides `navigator.connection`. */
  connection?: NetworkConnectionLike | null;
  /** Overrides the throwaway WebGL probe (unit tests, blocked contexts). */
  webglRenderer?: (() => string | null) | null;
}

export interface GpuClass {
  tier: QualityTier;
  score: number;
  reasons: string[];
}

interface GpuRule {
  readonly test: RegExp;
  readonly tier: QualityTier;
  readonly score: number;
  readonly label: string;
}

// Ordered: the first matching rule wins. Software rasterizers come first because
// their strings often also contain a real vendor name.
const GPU_RULES: readonly GpuRule[] = [
  { test: /swiftshader|llvmpipe|software|basic render/, tier: 0, score: 5, label: 'software renderer' },
  { test: /nvidia|geforce|quadro|rtx|gtx/, tier: 2, score: 88, label: 'desktop NVIDIA' },
  { test: /radeon|amd|rx \d|vega/, tier: 2, score: 84, label: 'desktop AMD' },
  { test: /intel.*arc/, tier: 2, score: 82, label: 'Intel Arc' },
  { test: /apple/, tier: 2, score: 90, label: 'Apple GPU' },
  { test: /adreno[^\d]*[789]\d{2}/, tier: 2, score: 84, label: 'Adreno 7xx/8xx/9xx' },
  { test: /mali-g(7|9|1\d)\d/, tier: 2, score: 78, label: 'Mali-G7x/G9x' },
  { test: /immortalis/, tier: 2, score: 82, label: 'Immortalis' },
  { test: /xclipse/, tier: 2, score: 80, label: 'Xclipse' },
  { test: /adreno[^\d]*6\d{2}/, tier: 1, score: 48, label: 'Adreno 6xx' },
  { test: /mali-g(5|6)\d/, tier: 1, score: 46, label: 'Mali-G5x/G6x' },
  { test: /intel.*(uhd|iris|hd graphics)/, tier: 1, score: 45, label: 'Intel UHD/Iris' },
  { test: /adreno[^\d]*[1-5]\d{2}/, tier: 0, score: 25, label: 'Adreno 5xx or older' },
  { test: /mali[- ]?(4|t)/, tier: 0, score: 22, label: 'Mali-4xx/T-series' },
  { test: /powervr/, tier: 0, score: 20, label: 'PowerVR' },
  { test: /vivante|videocore|broadcom/, tier: 0, score: 22, label: 'legacy mobile GPU' },
];

const HIGH_SCORE = 72;
const LOW_SCORE = 42;

/** Classify a raw WebGL renderer string into a GPU tier and a base score. */
export function classifyGpu(rendererString: string): GpuClass {
  const name = (rendererString ?? '').trim();
  const lower = name.toLowerCase();
  if (lower.length === 0) {
    return { tier: 1, score: 50, reasons: ['gpu: unknown (tier 1)'] };
  }
  for (const rule of GPU_RULES) {
    if (rule.test.test(lower)) {
      return { tier: rule.tier, score: rule.score, reasons: [`gpu: ${rule.label} "${name}" (tier ${rule.tier})`] };
    }
  }
  return { tier: 1, score: 50, reasons: [`gpu: unknown "${name}" (tier 1)`] };
}

function readWebglRenderer(): string | null {
  try {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') as WebGLRenderingContext | null;
    if (!gl) return null;
    let renderer: string | null = null;
    try {
      const info = gl.getExtension('WEBGL_debug_renderer_info') as { UNMASKED_RENDERER_WEBGL: number } | null;
      if (info) {
        const value: unknown = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
        if (typeof value === 'string' && value.length > 0) renderer = value;
      }
      if (!renderer) {
        const value: unknown = gl.getParameter(gl.RENDERER);
        if (typeof value === 'string' && value.length > 0) renderer = value;
      }
    } finally {
      const lose = gl.getExtension('WEBGL_lose_context') as { loseContext?: () => void } | null;
      if (lose && typeof lose.loseContext === 'function') lose.loseContext();
    }
    return renderer;
  } catch {
    return null;
  }
}

function resolveNavigator(env: DetectEnv): NavigatorLike | null {
  if (env.navigator !== undefined) return env.navigator;
  try {
    if (typeof navigator === 'undefined') return null;
    return navigator;
  } catch {
    return null;
  }
}

function resolveMatchMedia(env: DetectEnv): ((query: string) => boolean) | null {
  if (env.matchMedia !== undefined) {
    if (!env.matchMedia) return null;
    const fn = env.matchMedia;
    return (query: string): boolean => {
      try {
        return Boolean(fn(query)?.matches);
      } catch {
        return false;
      }
    };
  }
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
    return (query: string): boolean => {
      try {
        return window.matchMedia(query).matches;
      } catch {
        return false;
      }
    };
  } catch {
    return null;
  }
}

function resolveScreen(env: DetectEnv): { width: number; height: number } {
  if (env.screen !== undefined) {
    const w = typeof env.screen?.width === 'number' ? env.screen.width : 0;
    const h = typeof env.screen?.height === 'number' ? env.screen.height : 0;
    return { width: w, height: h };
  }
  try {
    if (typeof screen === 'undefined') return { width: 0, height: 0 };
    const w = typeof screen.width === 'number' ? screen.width : 0;
    const h = typeof screen.height === 'number' ? screen.height : 0;
    return { width: w, height: h };
  } catch {
    return { width: 0, height: 0 };
  }
}

function resolveDpr(env: DetectEnv): number {
  if (typeof env.devicePixelRatio === 'number' && env.devicePixelRatio > 0) return env.devicePixelRatio;
  try {
    if (typeof devicePixelRatio === 'number' && devicePixelRatio > 0) return devicePixelRatio;
  } catch {
    // ignore
  }
  return 1;
}

function classifyNetwork(conn: NetworkConnectionLike | null | undefined): { network: NetworkClass; reason: string } {
  if (!conn) return { network: 'unknown', reason: 'network: unknown (no connection API)' };
  if (conn.saveData === true) return { network: 'slow', reason: 'network: slow (saveData)' };

  const type = typeof conn.effectiveType === 'string' ? conn.effectiveType.toLowerCase() : '';
  const downlink =
    typeof conn.downlink === 'number' && Number.isFinite(conn.downlink) && conn.downlink >= 0 ? conn.downlink : null;

  if (type === 'slow-2g' || type === '2g' || type === '3g') {
    return { network: 'slow', reason: `network: slow (${type})` };
  }
  if (downlink !== null && downlink < 0.8) {
    return { network: 'slow', reason: `network: slow (downlink ${downlink} Mbps)` };
  }
  if (type === '4g' && downlink !== null && downlink >= 2) {
    return { network: 'fast', reason: `network: fast (4g, ${downlink} Mbps)` };
  }
  if (type === '4g' || (downlink !== null && downlink >= 2)) {
    return { network: 'ok', reason: `network: ok (${type || `${downlink} Mbps`})` };
  }
  if (type === '' && downlink === null) {
    return { network: 'unknown', reason: 'network: unknown (no effectiveType/downlink)' };
  }
  return { network: 'ok', reason: `network: ok (${type || `${downlink} Mbps`})` };
}

function tierFromScore(score: number): QualityTier {
  if (score >= HIGH_SCORE) return 2;
  if (score <= LOW_SCORE) return 0;
  return 1;
}

/** Inspect the environment and produce a deterministic quality profile. */
export function detectDeviceProfile(env: DetectEnv = {}): DeviceProfile {
  const nav = resolveNavigator(env);
  const mm = resolveMatchMedia(env);
  const screenSize = resolveScreen(env);
  const dpr = resolveDpr(env);

  const reasons: string[] = [];
  const ua = typeof nav?.userAgent === 'string' ? nav.userAgent : '';
  const uaLower = ua.toLowerCase();
  const platform = typeof nav?.platform === 'string' ? nav.platform : '';
  const maxTouchPoints = typeof nav?.maxTouchPoints === 'number' ? nav.maxTouchPoints : 0;

  const isIosUa = /iphone|ipad|ipod/.test(uaLower);
  const isIpadOsAsMac = platform === 'MacIntel' && maxTouchPoints > 1;
  const isAndroid = /android/.test(uaLower);
  const isOtherMobile = /mobile|windows phone|blackberry|opera mini/.test(uaLower);

  let os: DeviceOs = 'desktop';
  let form: DeviceForm = 'desktop';
  if (isIosUa || isIpadOsAsMac) {
    os = 'ios';
    if (/ipad/.test(uaLower) || isIpadOsAsMac) form = 'tablet';
    else form = 'phone';
    reasons.push(isIpadOsAsMac && !/(ipad|iphone)/.test(uaLower) ? 'ua: iPadOS desktop mode' : 'ua: iOS');
  } else if (isAndroid) {
    os = 'android';
    form = /mobile/.test(uaLower) ? 'phone' : 'tablet';
    reasons.push('ua: Android');
  } else if (isOtherMobile) {
    os = 'other-mobile';
    form = 'phone';
    reasons.push('ua: mobile');
  } else {
    reasons.push(nav ? 'ua: desktop' : 'no navigator (safe defaults)');
  }

  // Chrome on Android can spoof a desktop UA; userAgentData still reports mobile.
  if (form === 'desktop' && nav?.userAgentData?.mobile === true) {
    form = 'phone';
    if (os === 'desktop') os = isAndroid ? 'android' : 'other-mobile';
    reasons.push('ua: userAgentData.mobile');
  }

  const coarse = mm ? mm('(pointer: coarse)') : false;
  const noHover = mm ? mm('(hover: none)') : false;
  if (form === 'desktop' && coarse && noHover) {
    const shortSide = Math.min(screenSize.width, screenSize.height);
    form = shortSide > 0 && shortSide <= 600 ? 'phone' : 'tablet';
    if (os === 'desktop') os = 'other-mobile';
    reasons.push('pointer: coarse, no hover');
  }

  const probe = env.webglRenderer;
  const rendererString = probe !== undefined ? (probe ? probe() : null) : readWebglRenderer();
  const gpu = classifyGpu(rendererString ?? '');
  reasons.push(...gpu.reasons);

  let score = gpu.score;
  const add = (delta: number, reason: string): void => {
    score += delta;
    reasons.push(`${reason} (${delta >= 0 ? '+' : ''}${delta})`);
  };

  if (form === 'phone') add(-3, 'form: phone');
  else if (form === 'tablet') add(-1, 'form: tablet');
  else add(4, 'form: desktop');

  const cores = typeof nav?.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 0;
  if (cores >= 8) add(6, `cores: ${cores}`);
  else if (cores >= 6) add(3, `cores: ${cores}`);
  else if (cores > 0 && cores <= 2) add(-12, `cores: ${cores}`);
  else if (cores > 0) reasons.push(`cores: ${cores}`);

  const rawMemory = typeof nav?.deviceMemory === 'number' ? nav.deviceMemory : 0;
  const memory = rawMemory > 0 ? Math.min(8, rawMemory) : 0;
  if (memory >= 8) add(4, 'memory: 8 GB');
  else if (memory >= 6) add(3, `memory: ${memory} GB`);
  else if (memory >= 4) add(1, `memory: ${memory} GB`);
  else if (memory > 0 && memory <= 2) add(-10, `memory: ${memory} GB`);

  if (dpr >= 3) add(-4, `dpr: ${dpr}`);
  else if (dpr >= 2) add(-2, `dpr: ${dpr}`);
  else if (dpr < 1.5) add(2, `dpr: ${dpr}`);

  if (form === 'desktop' && screenSize.width >= 1600) add(2, `screen: ${screenSize.width}x${screenSize.height}`);

  const connection = env.connection !== undefined ? env.connection : (nav?.connection ?? null);
  const net = classifyNetwork(connection);
  reasons.push(net.reason);

  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const tier = tierFromScore(clamped);
  reasons.push(`score: ${clamped} → tier ${tier}`);

  const reducedMotion = mm ? mm('(prefers-reduced-motion: reduce)') : false;
  if (reducedMotion) reasons.push('prefers-reduced-motion: reduce');

  return {
    form,
    os,
    gpu: rendererString ?? 'unknown',
    tier,
    score: clamped,
    reasons,
    network: net.network,
    reducedMotion,
  };
}

/** Pick the initial quality. A slow network always starts low; score decides the rest. */
export function pickInitialQuality(profile: DeviceProfile): QualityTier {
  if (profile.network === 'slow') return 0;
  return profile.tier;
}

let cachedProfile: DeviceProfile | null = null;

/** Memoized profile for startup; safe to call from anywhere. */
export function getDeviceProfile(env?: DetectEnv): DeviceProfile {
  if (!cachedProfile) cachedProfile = detectDeviceProfile(env);
  return cachedProfile;
}

/** Test hook: clear the memoized profile so the next call re-detects. */
export function resetDeviceProfileCache(): void {
  cachedProfile = null;
}
