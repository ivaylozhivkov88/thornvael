import { applyUpdate, onUpdateWaiting, updateWaiting } from './updategate';
import { UPDATE_BANNER_ACTION, UPDATE_BANNER_TEXT, canAutoApply } from './updatebanner-rules';

/**
 * Small in-game "new version" banner. The menu and map already carry an update line (src/shell.ts), but a
 * player spends almost all of their time inside a mission, which is exactly where the old build used to be
 * served indefinitely. The banner never interrupts: it asks, and the update is applied by itself once the
 * tab is hidden.
 */
export { UPDATE_BANNER_ACTION, UPDATE_BANNER_TEXT, canAutoApply };

export function mountUpdateBanner(doc: Document = document): () => void {
  if (!doc.body) return () => undefined;
  const existing = doc.getElementById('update-banner');
  if (existing) existing.remove();

  const host = doc.createElement('div');
  host.id = 'update-banner';
  host.hidden = true;
  host.setAttribute('role', 'status');
  host.style.cssText = [
    'position:fixed',
    'left:50%',
    // Below the top bar, not over the hotbar or the compass pill at the bottom of the screen.
    'top:72px',
    'transform:translateX(-50%)',
    'z-index:60',
    'display:flex',
    'align-items:center',
    'gap:10px',
    'padding:8px 12px',
    'border-radius:8px',
    'background:rgba(20,14,9,0.94)',
    'border:1px solid #d4af37',
    'color:#ffe799',
    'font:600 13px/1.2 Georgia,serif',
    'box-shadow:0 2px 12px rgba(0,0,0,0.8)',
    'max-width:calc(100vw - 24px)',
  ].join(';');

  const label = doc.createElement('span');
  label.textContent = UPDATE_BANNER_TEXT;

  const action = doc.createElement('button');
  action.type = 'button';
  action.textContent = UPDATE_BANNER_ACTION;
  action.style.cssText = [
    'min-height:44px',
    'min-width:44px',
    'padding:0 14px',
    'border-radius:6px',
    'border:1px solid #957550',
    'background:#2a1d10',
    'color:#ffe799',
    'font:600 13px/1 Georgia,serif',
    'cursor:pointer',
  ].join(';');
  action.onclick = () => applyUpdate();

  host.append(label, action);
  doc.body.append(host);

  const sync = (): void => {
    host.hidden = !updateWaiting();
  };
  onUpdateWaiting(sync);

  const onVisibility = (): void => {
    if (canAutoApply(doc.hidden) && updateWaiting()) applyUpdate();
  };
  doc.addEventListener('visibilitychange', onVisibility);
  sync();

  return () => {
    doc.removeEventListener('visibilitychange', onVisibility);
    host.remove();
  };
}
