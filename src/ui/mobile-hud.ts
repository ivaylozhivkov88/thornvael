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

// Phone-only: a narrow desktop window keeps the full HUD (mouse targets are precise).
// The compact Wild-Rift HUD is for touch devices, where the corner controls need the space.
const COMPACT_QUERY =
  '(pointer: coarse) and ((max-width: 900px) or (max-height: 500px))';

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
      document.body.classList.toggle('hud-menu-open', open);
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

  // 3) Slim hp + mana bars for the compact HUD: the two 96px globes become one
  // horizontal strip (health next to mana) that sits above the belt, so the corners
  // of the screen stay free for the joystick and the map.
  let stopVitals: (() => void) | null = null;
  if (hudCenter) {
    const hpLiquid = document.getElementById('liquid-health');
    const manaLiquid = document.getElementById('liquid-mana');
    const hpText = document.querySelector<HTMLElement>('#globe-health .globe-text');
    const manaText = document.querySelector<HTMLElement>('#globe-mana .globe-text');
    if (hpLiquid && manaLiquid) {
      const strip = document.createElement('div');
      strip.id = 'compact-vitals';
      strip.className = 'compact-vitals';

      const makeBar = (cls: string, label: string, textEl: HTMLElement | null) => {
        const row = document.createElement('div');
        row.className = `vital ${cls}`;
        const fill = document.createElement('i');
        const name = document.createElement('b');
        name.textContent = label;
        const num = document.createElement('span');
        num.textContent = textEl?.textContent?.trim() ?? '';
        row.append(fill, name, num);
        strip.append(row);
        return { fill, num };
      };

      const hpBar = makeBar('vital-hp', 'HP', hpText);
      const manaBar = makeBar('vital-mana', 'MP', manaText);
      hudCenter.prepend(strip);

      const pct = (liquid: HTMLElement): number => {
        const raw = parseFloat(liquid.style.height || liquid.style.width || '100');
        return Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 100;
      };
      const copy = (from: HTMLElement | null, to: HTMLElement): void => {
        const text = from?.textContent?.trim();
        if (text && text !== to.textContent) to.textContent = text;
      };

      let last = 0;
      let raf = 0;
      const tick = (now: number): void => {
        raf = requestAnimationFrame(tick);
        if (!body.classList.contains('hud-compact') || now - last < 200) return;
        last = now;
        hpBar.fill.style.width = `${pct(hpLiquid)}%`;
        manaBar.fill.style.width = `${pct(manaLiquid)}%`;
        copy(hpText, hpBar.num);
        copy(manaText, manaBar.num);
      };
      raf = requestAnimationFrame(tick);
      stopVitals = () => {
        cancelAnimationFrame(raf);
        strip.remove();
      };
    }
  }

  // 4) body.hud-compact toggle + one-shot compact transition hook.
  const mql = window.matchMedia(COMPACT_QUERY);
  let wasCompact = false;

  const apply = (): void => {
    // `(pointer: coarse)` alone is not proof of a phone: headless Chromium (CI, Playwright)
    // reports a coarse pointer while having no touch points, which collapsed the desktop HUD
    // at 900x450 and hid `.squad-member.is-hero` behind `hidden`. Real phones report touch.
    const touch = (navigator.maxTouchPoints ?? 0) > 0;
    const compact = mql.matches && touch;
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
    stopVitals?.();
    if (typeof mql.removeEventListener === 'function') mql.removeEventListener('change', onChange);
    else mql.removeListener(onChange);
  };
}
