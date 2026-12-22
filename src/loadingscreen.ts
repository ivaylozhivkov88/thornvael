import { loadingScreenUrl } from './art-catalog';
import { detectReducedMotion } from './fx/config';
import { BUNDLED_LOADING_TIPS, getLoadingTip, hydrateCuratedTips } from './tips';

export interface LoadingScene {
  src: string;
  title: string;
  subtitle: string;
}

export const LOADING_SCENES: readonly LoadingScene[] = [
  {
    src: 'art/slides/slide_intro_village.jpg',
    title: 'Thornvael',
    subtitle: 'A Realm of Oath, Ash & Iron',
  },
  {
    src: 'art/slides/slide_act1_thornwick_rain.jpg',
    title: 'Thornwick in the Rain',
    subtitle: 'The Last Market Town Before the Wilds',
  },
  {
    src: 'art/slides/slide_act1_ashbrook_gate.jpg',
    title: 'Vanguard of Iron & Oath',
    subtitle: 'Steel holds the line where banners fall',
  },
  {
    src: 'art/slides/slide_act2_dry_cistern.jpg',
    title: 'Arcanist of the Telluric Order',
    subtitle: 'Bind flame, frost, and storm to your command',
  },
  {
    src: 'art/slides/slide_act2_redmarsh_stilts.jpg',
    title: 'The Redmarsh Wastes',
    subtitle: 'Stilts, mist and sunken cisterns',
  },
  {
    src: 'art/slides/slide_act3_burning_harbor.jpg',
    title: 'The Ashen Court',
    subtitle: 'Ancient wards stir beneath the caldera ash',
  },
  {
    src: 'art/slides/slide_act3_oakhaven_cliffs.jpg',
    title: 'The Drowned Coast',
    subtitle: 'Oakhaven cliffs & storm reefs',
  },
  {
    src: 'art/slides/slide_act4_highcrest_spire.jpg',
    title: 'The Highcrest Spire',
    subtitle: 'Act IV — Crown and Ember',
  },
  {
    src: 'art/slides/slide_act4_threshold.jpg',
    title: 'The Threshold',
    subtitle: 'Where every oath is weighed',
  },
  {
    src: 'art/slides/slide_ending_a_purging.jpg',
    title: 'The Purging Dawn',
    subtitle: 'A realm cleansed in fire',
  },
  {
    src: loadingScreenUrl('loading-thornwick', '')?.replace(/^\//, '') ?? 'art/loading-screens/loading-thornwick.webp',
    title: 'Thornwick Market',
    subtitle: 'Act I — Timber, rain and the border watch',
  },
  {
    src: loadingScreenUrl('loading-ravenwatch', '')?.replace(/^\//, '') ?? 'art/loading-screens/loading-ravenwatch.webp',
    title: 'Ravenwatch',
    subtitle: 'Act I — Lanterns over the wet stone',
  },
  {
    src: loadingScreenUrl(2, '')?.replace(/^\//, '') ?? 'art/loading-screens/loading-act2.webp',
    title: 'The Redmarsh',
    subtitle: 'Act II — Flooded roads and forgotten bells',
  },
  {
    src: loadingScreenUrl(3, '')?.replace(/^\//, '') ?? 'art/loading-screens/loading-act3.webp',
    title: 'Oakhaven Coast',
    subtitle: 'Act III — Sea salt and sunken vaults',
  },
  {
    src: loadingScreenUrl(4, '')?.replace(/^\//, '') ?? 'art/loading-screens/loading-act4.webp',
    title: 'Ironcamp Caldera',
    subtitle: 'Act IV — Ash, steel and the Cinder King',
  },
  {
    src: 'art/slides/slide_ending_a_dawn.jpg',
    title: 'A New Dawn',
    subtitle: 'The chronicle endures',
  },
  {
    src: 'art/slides/slide_ending_b_sovereign.jpg',
    title: 'The Sovereign',
    subtitle: 'Crown and ember united',
  },
];

/** Index in LOADING_SCENES for each early scene id used by pickInitialScene. */
const SLIDE_INDEX = {
  intro: 0,
  act1Thornwick: 1,
  act1Ashbrook: 2,
  act2Cistern: 3,
  act2Redmarsh: 4,
  act3Burning: 5,
  act3Oakhaven: 6,
  act4Highcrest: 7,
  act4Threshold: 8,
} as const;

const DEFAULT_STATUS_LINES = [
  'Forging terrain...',
  'Summoning cohort...',
  'Preparing spells...',
  'Binding arcane wards...',
] as const;

export interface LoadingScreenOptions {
  mission?: string | null;
  campaign?: string | null;
  biome?: string | null;
  baseUrl?: string;
}

function pickInitialScene(opts: LoadingScreenOptions): number {
  const c = (opts.campaign ?? '').toLowerCase();
  const m = (opts.mission ?? '').toLowerCase();
  const b = (opts.biome ?? '').toLowerCase();
  if (c.includes('map2') || c.includes('redmarsh') || c.includes('town-redmarsh') || m.includes('act2') || m.includes('redmarsh') || b === 'marsh' || b === 'desert')
    return SLIDE_INDEX.act2Redmarsh;
  if (c.includes('map3') || c.includes('coast') || c.includes('town-oakhaven') || m.includes('act3') || b === 'oasis')
    return SLIDE_INDEX.act3Oakhaven;
  if (c.includes('map4') || c.includes('caldera') || c.includes('town-highcrest') || m.includes('act4') || b === 'volcanic')
    return SLIDE_INDEX.act4Highcrest;
  if (c.includes('town-thornwick') || c.includes('m01') || m.includes('act1') || m.includes('ford'))
    return SLIDE_INDEX.act1Thornwick;
  if (m.includes('mage')) return SLIDE_INDEX.act2Cistern;
  return SLIDE_INDEX.intro;
}

/**
 * Full-viewport atmospheric loading overlay shown immediately on mission/skirmish load
 * while assets, terrain atlases, and PixiJS renderer initialize.
 */
export class LoadingScreen {
  readonly el: HTMLElement;
  private readonly imgA: HTMLImageElement;
  private readonly imgB: HTMLImageElement;
  private readonly sceneTitleEl: HTMLElement;
  private readonly sceneSubEl: HTMLElement;
  private readonly statusEl: HTMLElement;
  private readonly tipEl: HTMLElement;
  private readonly barFillEl: HTMLElement;
  private readonly errBoxEl: HTMLElement;
  private readonly baseUrl: string;
  private sceneIdx: number;
  private activeLayer: 0 | 1 = 0;
  private statusIdx = 0;
  private customStatus = false;
  private sceneTimer: ReturnType<typeof setInterval> | null = null;
  private tipTimer: ReturnType<typeof setInterval> | null = null;
  private statusTimer: ReturnType<typeof setInterval> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private hidden = false;

  constructor(opts: LoadingScreenOptions = {}) {
    this.baseUrl = opts.baseUrl ?? (import.meta.env.BASE_URL ?? '/thornvael/');
    this.sceneIdx = pickInitialScene(opts);

    this.el = document.createElement('div');
    this.el.id = 'tv-loading-screen';
    this.el.className = 'tv-loading-screen';
    this.el.setAttribute('role', 'status');
    this.el.setAttribute('aria-live', 'polite');

    const backdrop = document.createElement('div');
    backdrop.className = 'tv-loading-backdrop';

    this.imgA = document.createElement('img');
    this.imgA.className = 'tv-loading-bg-img is-visible';
    this.imgA.alt = '';
    this.imgB = document.createElement('img');
    this.imgB.className = 'tv-loading-bg-img';
    this.imgB.alt = '';
    const vignette = document.createElement('div');
    vignette.className = 'tv-loading-vignette';
    backdrop.append(this.imgA, this.imgB, vignette);
    if (!detectReducedMotion()) {
      for (const img of [this.imgA, this.imgB]) {
        if (typeof img.animate === 'function') {
          img.animate(
            [
              { transform: 'scale(1.03)' },
              { transform: 'scale(1.12) translate3d(-1.2%, -1%, 0)' },
            ],
            { duration: 18000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
          );
        }
      }
    }

    const panel = document.createElement('div');
    panel.className = 'tv-loading-panel';

    const header = document.createElement('div');
    header.className = 'tv-loading-header';
    const crest = document.createElement('div');
    crest.className = 'tv-loading-crest';
    crest.textContent = '✦ THORNVAEL ✦';
    this.sceneTitleEl = document.createElement('h1');
    this.sceneTitleEl.className = 'tv-loading-title';
    this.sceneSubEl = document.createElement('div');
    this.sceneSubEl.className = 'tv-loading-subtitle';
    header.append(crest, this.sceneTitleEl, this.sceneSubEl);

    const stage = document.createElement('div');
    stage.className = 'tv-loading-progress-wrap';
    const statusRow = document.createElement('div');
    statusRow.className = 'tv-loading-status-row';
    const spinner = document.createElement('span');
    spinner.className = 'tv-loading-rune-spinner';
    spinner.setAttribute('aria-hidden', 'true');
    this.statusEl = document.createElement('span');
    this.statusEl.className = 'tv-loading-status';
    this.statusEl.textContent = DEFAULT_STATUS_LINES[0];
    statusRow.append(spinner, this.statusEl);

    const barTrack = document.createElement('div');
    barTrack.className = 'tv-loading-bar-track';
    this.barFillEl = document.createElement('div');
    this.barFillEl.className = 'tv-loading-bar-fill';
    this.barFillEl.style.width = '18%';
    barTrack.append(this.barFillEl);
    stage.append(statusRow, barTrack);

    this.errBoxEl = document.createElement('div');
    this.errBoxEl.className = 'tv-loading-error';
    this.errBoxEl.hidden = true;

    const tipWrap = document.createElement('div');
    tipWrap.className = 'tv-loading-tip-box';
    const tipLabel = document.createElement('div');
    tipLabel.className = 'tv-loading-tip-label';
    tipLabel.textContent = '✦ FIELD CHRONICLE & HINT ✦';
    this.tipEl = document.createElement('p');
    this.tipEl.className = 'tv-loading-tip';
    this.tipEl.textContent = this.nextTipText();
    tipWrap.append(tipLabel, this.tipEl);

    panel.append(header, stage, this.errBoxEl, tipWrap);
    this.el.append(backdrop, panel);

    this.applyScene(this.sceneIdx, true);

    if (typeof document !== 'undefined' && document.body) {
      document.body.append(this.el);
    }

    void hydrateCuratedTips(this.baseUrl);
    this.startTimers();
  }

  private nextTipText(): string {
    const idx = Math.floor(Math.random() * BUNDLED_LOADING_TIPS.length);
    return getLoadingTip() || BUNDLED_LOADING_TIPS[idx]?.text || BUNDLED_LOADING_TIPS[0].text;
  }

  private applyScene(index: number, immediate = false): void {
    const scene = LOADING_SCENES[index % LOADING_SCENES.length];
    const url = `${this.baseUrl}${scene.src}`;
    this.sceneTitleEl.textContent = scene.title;
    this.sceneSubEl.textContent = scene.subtitle;
    if (immediate) {
      this.imgA.src = url;
      this.imgA.classList.add('is-visible');
      this.imgB.classList.remove('is-visible');
      this.activeLayer = 0;
      return;
    }
    const incoming = this.activeLayer === 0 ? this.imgB : this.imgA;
    const outgoing = this.activeLayer === 0 ? this.imgA : this.imgB;
    incoming.src = url;
    incoming.classList.add('is-visible');
    outgoing.classList.remove('is-visible');
    this.activeLayer = this.activeLayer === 0 ? 1 : 0;
  }

  private startTimers(): void {
    this.sceneTimer = setInterval(() => {
      if (this.hidden) return;
      this.sceneIdx = (this.sceneIdx + 1) % LOADING_SCENES.length;
      this.applyScene(this.sceneIdx);
    }, 2800);

    this.tipTimer = setInterval(() => {
      if (this.hidden) return;
      this.tipEl.textContent = this.nextTipText();
    }, 4200);

    this.statusTimer = setInterval(() => {
      if (this.hidden || this.customStatus) return;
      this.statusIdx = (this.statusIdx + 1) % DEFAULT_STATUS_LINES.length;
      this.statusEl.textContent = DEFAULT_STATUS_LINES[this.statusIdx];
    }, 1500);
  }

  private stopTimers(): void {
    if (this.sceneTimer !== null) {
      clearInterval(this.sceneTimer);
      this.sceneTimer = null;
    }
    if (this.tipTimer !== null) {
      clearInterval(this.tipTimer);
      this.tipTimer = null;
    }
    if (this.statusTimer !== null) {
      clearInterval(this.statusTimer);
      this.statusTimer = null;
    }
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  /** Update progress status text and bar percentage (0..100). */
  setStatus(text: string, progressPct?: number): void {
    if (this.hidden) return;
    this.customStatus = true;
    this.statusEl.textContent = text;
    if (typeof progressPct === 'number' && Number.isFinite(progressPct)) {
      const clamped = Math.max(8, Math.min(100, Math.round(progressPct)));
      this.barFillEl.style.width = `${clamped}%`;
    }
  }

  /** Display a recoverable load error instead of leaving the screen blank/black. */
  showError(message: string): void {
    this.stopTimers();
    this.el.classList.remove('is-hiding');
    this.el.hidden = false;
    this.el.style.display = '';
    this.hidden = false;
    this.statusEl.textContent = 'Failed to unseal region';
    this.barFillEl.style.width = '100%';
    this.barFillEl.classList.add('is-error');
    this.errBoxEl.hidden = false;
    this.errBoxEl.replaceChildren();

    const msgP = document.createElement('p');
    msgP.className = 'tv-loading-err-msg';
    msgP.textContent = message || 'An unexpected error occurred while initializing the renderer or map assets.';

    const actions = document.createElement('div');
    actions.className = 'tv-loading-err-actions';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'tv-loading-btn tv-loading-btn-primary tv-loading-retry-btn';
    retryBtn.textContent = 'Retry';
    retryBtn.onclick = () => location.reload();

    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'tv-loading-btn';
    menuBtn.textContent = 'Return to Menu';
    menuBtn.onclick = () => location.assign('./?menu=1');

    actions.append(retryBtn, menuBtn);
    this.errBoxEl.append(msgP, actions);
  }

  /** Wait until the current loading art has decoded (with a bounded timeout so a bad file never stalls boot). */
  waitForArt(timeoutMs = 4000): Promise<void> {
    const src = this.imgA.getAttribute("src");
    if (!src) return Promise.resolve();
    return new Promise<void>((resolve) => {
      let done = false;
      const finish = (): void => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(finish, timeoutMs);
      const probe = new Image();
      probe.onload = () => {
        if (typeof probe.decode === "function") void probe.decode().then(finish, finish);
        else finish();
      };
      probe.onerror = finish;
      probe.src = src;
    });
  }

  /** Smoothly fade out and remove the loading screen once the world is rendered. */
  hide(): void {
    if (this.hidden) return;
    this.hidden = true;
    this.stopTimers();
    this.barFillEl.style.width = '100%';
    this.el.classList.add('is-hiding');
    this.el.hidden = true;
    this.el.style.display = 'none';
    this.hideTimer = setTimeout(() => {
      this.hideTimer = null;
      this.el.remove();
    }, 360);
  }
}
