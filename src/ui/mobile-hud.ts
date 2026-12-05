/**
 * Compact phone HUD controller (Wild Rift pass).
 *
 * Adds `body.hud-compact` on phones / short screens (`(max-width: 900px), (max-height: 500px)`),
 * wires the `☰` top-bar button to the existing pause sheet and folds the nine utility
 * buttons into one `⋯` button that expands a compact 3×3 grid above the bottom HUD.
 *
 * All layout lives in style.css under `body.hud-compact`; this module only owns state.
 * Desktop never gets the class, so its HUD is untouched.
 */

export interface MobileHudOptions {
  /** Open the existing pause / ESC sheet. */
  onOpenMenu: () => void;
  /** Called when the compact mode flips (initial state included). */
  onCompactChange?: (compact: boolean) => void;
}

const COMPACT_QUERY = '(max-width: 900px), (max-height: 500px)';

export function initMobileHud(opts: MobileHudOptions): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  const body = document.body;
  const bar = document.querySelector<HTMLElement>('.bar');
  const gothicHud = document.getElementById('gothic-hud');
  const hudCenter = gothicHud?.querySelector<HTMLElement>('.hud-center') ?? null;
  const utility = document.getElementById('utility-buttons');

  // 1) ☰ top-bar button — opens the pause sheet (hidden on desktop by CSS).
  let menuBtn: HTMLButtonElement | null = null;
  if (bar) {
    menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'bar-menu-btn';
    menuBtn.textContent = '☰';
    menuBtn.title = 'Menu';
    menuBtn.setAttribute('aria-label', 'Open game menu');
    menuBtn.addEventListener('click', () => opts.onOpenMenu());
    bar.append(menuBtn);
  }

  // 2) ⋯ bottom-HUD button — one tap opens the utility grid, one tap closes it.
  let moreBtn: HTMLButtonElement | null = null;
  let closeGrid: () => void = () => {};

  if (hudCenter && utility) {
    const setGridOpen = (open: boolean): void => {
      utility.classList.toggle('is-open', open);
      if (moreBtn) {
        moreBtn.setAttribute('aria-expanded', String(open));
        moreBtn.textContent = open ? '✕' : '⋯';
        moreBtn.title = open ? 'Close actions' : 'More actions';
      }
    };
    closeGrid = () => setGridOpen(false);

    moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'hud-btn hud-more-btn';
    moreBtn.textContent = '⋯';
    moreBtn.title = 'More actions';
    moreBtn.setAttribute('aria-expanded', 'false');
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setGridOpen(!utility.classList.contains('is-open'));
    });
    hudCenter.append(moreBtn);

    // One tap on any action closes the grid (the action itself still fires).
    utility.addEventListener('click', (e) => {
      const btn = (e.target as Element | null)?.closest('button');
      if (btn && utility.classList.contains('is-open')) setTimeout(closeGrid, 0);
    });

    // Tapping the battlefield dismisses the grid.
    document.addEventListener('pointerdown', (e) => {
      if (!utility.classList.contains('is-open')) return;
      const target = e.target as Node | null;
      if (target && (utility.contains(target) || moreBtn?.contains(target))) return;
      setGridOpen(false);
    });
  }

  // 3) body.hud-compact toggle + one-shot compact transition hook.
  const mql = window.matchMedia(COMPACT_QUERY);
  let wasCompact = false;

  const apply = (): void => {
    const compact = mql.matches;
    body.classList.toggle('hud-compact', compact);
    if (compact === wasCompact) return;
    if (!compact) closeGrid();
    opts.onCompactChange?.(compact);
    wasCompact = compact;
    // --hud-top is measured from the bar rect; re-run after the class flips.
    window.dispatchEvent(new Event('resize'));
  };

  apply();

  const onChange = (): void => apply();
  if (typeof mql.addEventListener === 'function') mql.addEventListener('change', onChange);
  else mql.addListener(onChange);

  return () => {
    if (typeof mql.removeEventListener === 'function') mql.removeEventListener('change', onChange);
    else mql.removeListener(onChange);
  };
}
