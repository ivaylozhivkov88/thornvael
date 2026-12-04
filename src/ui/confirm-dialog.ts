/** Small gothic confirmation modal, shared by destructive/exit actions. Plain DOM buttons, so touch, mouse and keyboard agree. */

export interface ConfirmDialogOptions {
  /** Dialog heading. */
  title?: string;
  /** Body question, e.g. "Save & exit to the hub?". */
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

export class ConfirmDialog {
  private readonly root: HTMLElement | null;
  private opts: ConfirmDialogOptions | null = null;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(rootEl?: HTMLElement) {
    if (typeof document === 'undefined') {
      this.root = rootEl ?? null;
      return;
    }
    let el = rootEl ?? document.getElementById('confirm-dialog');
    if (!el) {
      el = document.createElement('div');
      el.id = 'confirm-dialog';
      document.body.append(el);
    }
    this.root = el;
    this.root.className = 'waypoint-modal-backdrop confirm-backdrop';
    this.root.hidden = true;
    this.root.addEventListener('pointerdown', (e) => {
      if (e.target === this.root) this.cancel();
    });
  }

  get isOpen(): boolean {
    return this.root ? !this.root.hidden : false;
  }

  open(opts: ConfirmDialogOptions): void {
    if (!this.root || typeof document === 'undefined') {
      // Headless: no UI to ask with, so honour the action immediately.
      opts.onConfirm();
      return;
    }
    if (this.isOpen) return; // never stack a second dialog on a double click
    this.opts = opts;
    this.root.replaceChildren();
    this.root.hidden = false;

    const dialog = document.createElement('div');
    dialog.className = 'waypoint-modal-dialog gothic-modal confirm-dialog';
    dialog.setAttribute('role', 'alertdialog');
    dialog.setAttribute('aria-modal', 'true');

    const title = document.createElement('h3');
    title.className = 'waypoint-modal-title confirm-title';
    title.textContent = opts.title ?? opts.confirmLabel ?? 'Confirm';

    const message = document.createElement('p');
    message.className = 'waypoint-modal-desc confirm-message';
    message.textContent = opts.message;

    const actions = document.createElement('div');
    actions.className = 'confirm-actions';

    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'confirm-btn confirm-btn-cancel';
    cancel.textContent = opts.cancelLabel ?? 'Cancel';
    cancel.onclick = () => this.cancel();

    const confirm = document.createElement('button');
    confirm.type = 'button';
    confirm.className = 'confirm-btn confirm-btn-ok';
    confirm.textContent = opts.confirmLabel ?? 'Confirm';
    confirm.onclick = () => this.confirm();

    actions.append(cancel, confirm);
    dialog.append(title, message, actions);
    this.root.append(dialog);

    this.keyHandler = (e: KeyboardEvent) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault?.();
        this.cancel();
      } else if (e.key === 'Enter') {
        e.preventDefault?.();
        this.confirm();
      }
    };
    document.addEventListener('keydown', this.keyHandler);
    confirm.focus?.();
  }

  /** Confirm is answered once: the dialog closes before the callback runs. */
  confirm(): void {
    const opts = this.opts;
    if (!opts) return;
    this.close();
    opts.onConfirm();
  }

  /** Backdrop, Escape and Cancel all land here; the game keeps running. */
  cancel(): void {
    const opts = this.opts;
    if (!opts) return;
    this.close();
    opts.onCancel?.();
  }

  close(): void {
    this.opts = null;
    if (this.keyHandler && typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.keyHandler);
    }
    this.keyHandler = null;
    if (this.root) {
      this.root.hidden = true;
      this.root.replaceChildren();
    }
  }
}
