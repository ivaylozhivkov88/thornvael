import { registerSW } from 'virtual:pwa-register';

/**
 * Update gate. A new worker takes over immediately (src/sw.ts calls skipWaiting on install and claims the
 * page on activate), so `onNeedRefresh` is not the only signal any more: the worker also posts
 * `THORNVAEL_UPDATED` on activate, and the page listens for `controllerchange`. Either one means "the code
 * under this page just changed" and the player is offered a reload.
 *
 * The reload itself is never forced in the middle of a fight: the banner asks, and it is applied
 * automatically once the tab is hidden (missions autosave every 60 s and on hide).
 */
let waiting = false;
let apply: (() => void) | null = null;
let subscribed = false;
const listeners = new Set<() => void>();

function markWaiting(): void {
  if (waiting) return;
  waiting = true;
  listeners.forEach((f) => f());
}

export function registerWorker(): void {
  if (apply) return;
  const update = registerSW({
    onNeedRefresh: markWaiting,
    onOfflineReady: () => {},
  });
  apply = () => void update(true);
  subscribeWorkerSignals();
}

/** Worker messages and controller swaps only exist in a browser, and only once a worker is registered. */
function subscribeWorkerSignals(): void {
  if (subscribed) return;
  if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
  subscribed = true;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('message', (event: MessageEvent) => {
    const data = (event as MessageEvent<{ type?: string }>).data;
    // A first install also announces itself; only a page that was already controlled is looking at old code.
    if (!hadController) return;
    if (data && data.type === 'THORNVAEL_UPDATED') markWaiting();
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // The first claim (no controller before) is just the first install, not an update.
    if (hadController) markWaiting();
  });
}

export const updateWaiting = (): boolean => waiting;
export const applyUpdate = (): void => apply?.();
export function onUpdateWaiting(f: () => void): void {
  listeners.add(f);
}
