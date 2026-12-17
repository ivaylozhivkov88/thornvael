/**
 * Q149b: scroll affordance for small screens.
 *
 * Screens are designed to fit without vertical scroll on desktop (>= 1366x768,
 * 1280x720 and 1024x768). On phones / very short windows a few panels still
 * scroll; for those we mark the live scroll region with `q149b-overflow`
 * (bottom fade mask + thin scrollbar) and `q149b-at-end` once scrolled to the
 * bottom, so there is a clear visual hint that more content exists. CSS adds
 * `scroll-snap-type: y proximity` + `scroll-snap-align: start` on cards/rows.
 */

const REGION_SELECTOR = [
  '.q149-branches',
  '#sheet-body',
  '#char-sheet-body',
  '.pause-body',
  '.codex-grid',
  '.codex-lore-list',
  '.codex-spells-grid',
  '.grimoire-page',
  '.town .scroll-box',
  '.town .quest-panel',
  '.town .merc-panel',
  '.town .trade-actions',
  '.town .trade-layout',
  '.town .tavern-layout',
  '.sheet.saves .saves-list',
  '#quest-modal',
  '[data-scroll-region]',
].join(',');

/** Pure state helper (unit-tested): does the region overflow, and is it scrolled to the end? */
export function scrollAffordanceState(el: { scrollHeight: number; clientHeight: number; scrollTop: number }): {
  overflows: boolean;
  atEnd: boolean;
} {
  const overflows = el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 1;
  const atEnd = overflows && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
  return { overflows, atEnd };
}

function refresh(el: HTMLElement): void {
  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
  if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) {
    el.classList.remove('q149b-overflow', 'q149b-at-end');
    return;
  }
  const { overflows: overflowing, atEnd } = scrollAffordanceState(el);
  el.classList.toggle('q149b-overflow', overflowing);
  el.classList.toggle('q149b-at-end', atEnd);
  if (overflowing) {
    const snap = cs?.scrollSnapType;
    if (!snap || snap === 'none') el.classList.add('q149b-snap');
  } else {
    el.classList.remove('q149b-snap');
  }
}

const bound = new WeakSet<HTMLElement>();
let observer: MutationObserver | null = null;
let scheduled = false;

function refreshAll(): void {
  scheduled = false;
  if (typeof document === 'undefined') return;
  for (const el of document.querySelectorAll<HTMLElement>(REGION_SELECTOR)) {
    if (!bound.has(el)) {
      bound.add(el);
      el.addEventListener('scroll', () => refresh(el), { passive: true });
    }
    refresh(el);
  }
}

function schedule(): void {
  if (scheduled) return;
  scheduled = true;
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(refreshAll);
  else setTimeout(refreshAll, 16);
}

/** Start observing scroll regions (idempotent). Cheap: rAF-coalesced. */
export function installScrollAffordance(): void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  if (observer) return;
  observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('orientationchange', schedule, { passive: true });
  document.addEventListener('scroll', schedule, { capture: true, passive: true });
  // Clicking a tab / opening any panel usually mutates the DOM; schedule a couple of
  // follow-up passes for CSS transitions / async renders.
  for (const ms of [60, 250, 700]) setTimeout(schedule, ms);
  schedule();
}
