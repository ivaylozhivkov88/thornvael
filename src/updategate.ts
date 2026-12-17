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
  apply = () => {
    void update(true);
    // sw.ts skipWaits on install, so the new worker may already control this page
    // before the banner is clicked: update(true) then only messages a waiting
    // worker that does not exist, and no further 'controlling' event will fire to
    // reload us (proven live in CB5: banner visible, click dead for 120 s). With
    // no waiting worker there is nothing to wait for — reload now; navigation is
    // network-first, so the fresh shell and its hashed assets come straight away.
    if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof window !== 'undefined') {
      void navigator.serviceWorker
        .getRegistration()
        .then((r) => {
          if (!r?.waiting) window.location.reload();
        })
        .catch(() => window.location.reload());
    }
  };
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
