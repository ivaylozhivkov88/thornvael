import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from '../src/ui/confirm-dialog';
import { createSaveExitConfirmer } from '../src/ui/save-exit-confirm';

// Minimal DOM mock for the Node Vitest environment (same style as pausemenu/squad-bar tests).
class MockElement {
  id = '';
  className = '';
  hidden = false;
  textContent = '';
  type = '';
  children: MockElement[] = [];
  parentElement: MockElement | null = null;
  attrs: Record<string, string> = {};
  listeners: Record<string, Array<(e?: unknown) => void>> = {};
  onclick: ((e?: unknown) => void) | null = null;
  focused = false;

  constructor(readonly tagName = 'DIV') {}

  setAttribute(k: string, v: string): void {
    this.attrs[k] = v;
    if (k === 'id') this.id = v;
    if (k === 'class') this.className = v;
  }

  addEventListener(type: string, fn: (e?: unknown) => void): void {
    (this.listeners[type] ??= []).push(fn);
  }

  dispatchEvent(type: string, event?: unknown): void {
    for (const fn of this.listeners[type] ?? []) fn(event);
  }

  append(...items: MockElement[]): void {
    for (const item of items) {
      item.parentElement = this;
      this.children.push(item);
    }
  }

  replaceChildren(...items: MockElement[]): void {
    this.children = [];
    this.append(...items);
  }

  focus(): void {
    this.focused = true;
  }

  querySelectorAll(sel: string): MockElement[] {
    const out: MockElement[] = [];
    const match = (node: MockElement): boolean => {
      if (sel.startsWith('.')) return node.className.split(' ').includes(sel.slice(1));
      if (sel.startsWith('#')) return node.id === sel.slice(1);
      return node.tagName.toLowerCase() === sel.toLowerCase();
    };
    const visit = (node: MockElement): void => {
      for (const child of node.children) {
        if (match(child)) out.push(child);
        visit(child);
      }
    };
    visit(this);
    return out;
  }
}

const documentListeners: Record<string, Array<(e?: unknown) => void>> = {};

if (typeof document === 'undefined') {
  (globalThis as unknown as { document: unknown }).document = {
    createElement: (tag: string) => new MockElement(tag.toUpperCase()),
    addEventListener: (type: string, fn: (e?: unknown) => void) => {
      (documentListeners[type] ??= []).push(fn);
    },
    removeEventListener: (type: string, fn: (e?: unknown) => void) => {
      documentListeners[type] = (documentListeners[type] ?? []).filter((h) => h !== fn);
    },
  };
}

function pressKey(key: string): void {
  for (const fn of [...(documentListeners.keydown ?? [])]) fn({ key, preventDefault: vi.fn() });
}

const strings = {
  message: 'Save & exit to the hub?',
  confirm: 'Save & Exit',
  cancel: 'Cancel',
};

describe('Save & Exit confirmation (P2-5)', () => {
  let root: MockElement;

  beforeEach(() => {
    root = new MockElement('DIV');
    documentListeners.keydown = [];
    documentListeners.keyup = [];
  });

  it('does not exit on the button click, and a double click does not stack dialogs', () => {
    const dialog = new ConfirmDialog(root as unknown as HTMLElement);
    const saveAndExit = vi.fn();
    const onButtonClick = createSaveExitConfirmer(dialog, saveAndExit, strings);

    onButtonClick();
    onButtonClick(); // double click

    expect(saveAndExit).not.toHaveBeenCalled();
    expect(dialog.isOpen).toBe(true);
    expect(root.children.length).toBe(1);
    expect(root.querySelectorAll('.confirm-dialog').length).toBe(1);
    expect(root.querySelectorAll('.confirm-message')[0].textContent).toBe('Save & exit to the hub?');
  });

  it('Cancel and Escape keep the game running and do not exit', () => {
    const dialog = new ConfirmDialog(root as unknown as HTMLElement);
    const saveAndExit = vi.fn();
    const request = createSaveExitConfirmer(dialog, saveAndExit, strings);

    request();
    root.querySelectorAll('.confirm-btn-cancel')[0].onclick?.();
    expect(saveAndExit).not.toHaveBeenCalled();
    expect(dialog.isOpen).toBe(false);

    request();
    pressKey('Escape');
    expect(saveAndExit).not.toHaveBeenCalled();
    expect(dialog.isOpen).toBe(false);
  });

  it('clicking the backdrop cancels without exiting', () => {
    const dialog = new ConfirmDialog(root as unknown as HTMLElement);
    const saveAndExit = vi.fn();
    createSaveExitConfirmer(dialog, saveAndExit, strings)();

    root.dispatchEvent('pointerdown', { target: root });
    expect(saveAndExit).not.toHaveBeenCalled();
    expect(dialog.isOpen).toBe(false);
  });

  it('Enter or the confirm button calls the exit path exactly once', () => {
    const dialog = new ConfirmDialog(root as unknown as HTMLElement);
    const saveAndExit = vi.fn();
    const request = createSaveExitConfirmer(dialog, saveAndExit, strings);

    request();
    const confirm = root.querySelectorAll('.confirm-btn-ok')[0] as MockElement;
    expect(confirm.focused).toBe(true);
    pressKey('Enter');
    expect(saveAndExit).toHaveBeenCalledTimes(1);
    expect(dialog.isOpen).toBe(false);

    // A late click on the (now detached) button cannot fire the exit again.
    confirm.onclick?.();
    expect(saveAndExit).toHaveBeenCalledTimes(1);

    request();
    root.querySelectorAll('.confirm-btn-ok')[0].onclick?.();
    expect(saveAndExit).toHaveBeenCalledTimes(2);
  });

  it('runs the pause-menu cleanup only after confirmation', () => {
    const dialog = new ConfirmDialog(root as unknown as HTMLElement);
    const saveAndExit = vi.fn();
    const closePause = vi.fn();
    const request = createSaveExitConfirmer(dialog, saveAndExit, strings);

    request(closePause);
    expect(closePause).not.toHaveBeenCalled();
    pressKey('Escape');
    expect(closePause).not.toHaveBeenCalled();

    request(closePause);
    pressKey('Enter');
    expect(closePause).toHaveBeenCalledTimes(1);
    expect(saveAndExit).toHaveBeenCalledTimes(1);
  });
});
