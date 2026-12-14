/**
 * Reddit palette probe boot (step 1). Loaded as its own entry from index.html so
 * no game module is imported by, or imports, the experiment.
 *
 * With the probe off this file does nothing at all: no DOM writes, no globals,
 * no filters. With `?probe=reddit-palette` it grades the scene canvas with the
 * enemy palette (a preview of the tint math on live art) and shows a small,
 * pointer-transparent card with the per-faction tints and the clamped mercenary
 * slots. Everything is additive and reversible; deleting the script tag undoes it.
 */
import { enemyTint, enemyTintMatrix } from './enemy-palette';
import { clampMercenaryCount, describeSlots, mercenarySlotLimit } from './mercenary-slots';
import { isRedditProbeEnabled } from './probe-flags';
import { probeRenderStats, type RenderStatsSnapshot } from './probe-render-stats';
import { compositeDiagnostics } from './probe-unit-composite';

/** Enemies the ford and the fen actually spawn; the first one grades the scene. */
const SAMPLE_ENEMIES = ['briar-hound', 'thorn-boar', 'fallen-shaman', 'flintback', 'mire-wisp', 'ruin-mite'] as const;

/** A hire roster asking for more bodies than the mode allows. */
const DEMO_ROSTER = [101, 102, 103, 104] as const;

const NEUTRAL_SWATCH = '#c8a06a';

export interface RedditProbeState {
  readonly enabled: true;
  readonly sceneFilter: string;
  readonly mercenaries: { limit: number; requested: number; allowed: number; label: string };
  readonly enemies: { id: string; faction: string; cssFilter: string; matrix: number[] }[];
  /** Last-300-frame renderer counters (step 2a); zeroes until the renderer arms them. */
  stats(): RenderStatsSnapshot;
  /** Baked-unit RenderTexture diagnostics (step 2a), null until the renderer arms them. */
  composite(): { slots: number; builds: number } | null;
}

function card(doc: Document): HTMLElement {
  const el = doc.createElement('div');
  el.id = 'reddit-probe-card';
  el.setAttribute('role', 'status');
  el.style.cssText = [
    'position:fixed', 'right:8px', 'bottom:96px', 'z-index:2147483000',
    'pointer-events:none', 'user-select:none',
    'background:rgba(16,12,8,.86)', 'border:1px solid #7a5a2a', 'border-radius:6px',
    'padding:6px 8px', 'color:#e8dcc0', 'font:11px/1.35 ui-monospace,monospace',
    'max-width:260px', 'box-shadow:0 4px 14px rgba(0,0,0,.5)',
  ].join(';');
  return el;
}

function row(doc: Document, tint: ReturnType<typeof enemyTint>, id: string): HTMLElement {
  const line = doc.createElement('div');
  line.style.cssText = 'display:flex;align-items:center;gap:6px';
  const box = doc.createElement('span');
  box.style.cssText = `width:12px;height:12px;flex:0 0 auto;background:${NEUTRAL_SWATCH};border:1px solid #0008;filter:${tint.cssFilter}`;
  const text = doc.createElement('span');
  text.textContent = `${tint.faction.padEnd(9)} ${id}`;
  line.append(box, text);
  return line;
}

/** Applies the probe to an already-booting page. Idempotent. */
export function installRedditProbe(doc: Document = document): RedditProbeState | null {
  if (!isRedditProbeEnabled()) return null;
  const existing = doc.getElementById('reddit-probe-card');
  if (existing) return (doc.defaultView as (Window & { __redditProbe?: RedditProbeState }) | null)?.__redditProbe ?? null;

  const scene = enemyTint(SAMPLE_ENEMIES[0], true);
  const canvas = doc.getElementById('game');
  if (typeof HTMLCanvasElement !== 'undefined' && canvas instanceof HTMLCanvasElement) canvas.style.filter = scene.cssFilter;

  const limit = mercenarySlotLimit(true);
  const allowed = clampMercenaryCount(DEMO_ROSTER.length, true);
  const slots = describeSlots(DEMO_ROSTER.length, true);

  const el = card(doc);
  const title = doc.createElement('div');
  title.textContent = 'Reddit probe: enemy palette + mercenary slots';
  title.style.cssText = 'font-weight:600;margin-bottom:4px;color:#f0d9a8';
  const sceneLine = doc.createElement('div');
  sceneLine.textContent = `scene filter: ${scene.cssFilter}`;
  sceneLine.style.cssText = 'margin-bottom:4px;opacity:.85';
  const mercLine = doc.createElement('div');
  mercLine.id = 'reddit-probe-mercs';
  mercLine.textContent = `mercenaries ${slots.label} (${DEMO_ROSTER.length} asked, limit ${limit})`;
  mercLine.style.cssText = 'margin:4px 0 2px;color:#cfe3b0';
  el.append(title, sceneLine, ...SAMPLE_ENEMIES.map((id) => row(doc, enemyTint(id, true), id)), mercLine);
  doc.body.append(el);

  doc.documentElement.dataset.redditProbe = 'on';
  const state: RedditProbeState = {
    enabled: true,
    sceneFilter: scene.cssFilter,
    mercenaries: { limit, requested: DEMO_ROSTER.length, allowed, label: slots.label },
    enemies: SAMPLE_ENEMIES.map((id) => {
      const tint = enemyTint(id, true);
      return { id, faction: tint.faction, cssFilter: tint.cssFilter, matrix: enemyTintMatrix(tint) };
    }),
    stats: () => probeRenderStats(),
    composite: () => compositeDiagnostics(),
  };
  if (doc.defaultView) (doc.defaultView as Window & { __redditProbe?: RedditProbeState }).__redditProbe = state;
  return state;
}
