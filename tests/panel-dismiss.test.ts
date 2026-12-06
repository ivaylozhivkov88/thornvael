import { describe, expect, it, vi } from 'vitest';
import { createPanelDismisser } from '../src/ui/panel-dismiss';

function fakePanel() {
  return {
    hidden: false,
    dataset: {} as Record<string, string | undefined>,
    contains: (node: unknown) => node === 'inside',
  };
}

describe('zone-event panel dismissals', () => {
  it('closes with its own Close button', () => {
    const panel = fakePanel();
    const close = vi.fn();
    const dismisser = createPanelDismisser(panel, close);

    dismisser.dismiss();

    expect(panel.hidden).toBe(true);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape while open, and leaves other keys alone', () => {
    const panel = fakePanel();
    const close = vi.fn();
    const dismisser = createPanelDismisser(panel, close);

    expect(dismisser.handleKeyDown({ key: 'Enter' })).toBe(false);
    expect(panel.hidden).toBe(false);

    expect(dismisser.handleKeyDown({ key: 'Escape' })).toBe(true);
    expect(panel.hidden).toBe(true);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('closes a zone card on a click outside it, but not on the card itself', () => {
    const panel = fakePanel();
    const close = vi.fn();
    const dismisser = createPanelDismisser(panel, close);
    dismisser.openZonePanel('m01-ford');

    expect(dismisser.handlePointerDown({ target: 'inside' })).toBe(false);
    expect(panel.hidden).toBe(false);

    expect(dismisser.handlePointerDown({ target: 'canvas' })).toBe(true);
    expect(panel.hidden).toBe(true);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('does not let a click outside swallow quest dialogues', () => {
    const panel = fakePanel();
    const close = vi.fn();
    const dismisser = createPanelDismisser(panel, close);
    dismisser.clear();

    expect(dismisser.handlePointerDown({ target: 'canvas' })).toBe(false);
    expect(panel.hidden).toBe(false);
    expect(close).not.toHaveBeenCalled();
  });

  it('closes a zone card when the hero enters another zone', () => {
    const panel = fakePanel();
    const close = vi.fn();
    const dismisser = createPanelDismisser(panel, close);
    dismisser.openZonePanel('m01-ford');

    expect(dismisser.closeIfZoneChanged('m01-ford')).toBe(false);
    expect(panel.hidden).toBe(false);

    expect(dismisser.closeIfZoneChanged('m01-willows')).toBe(true);
    expect(panel.hidden).toBe(true);
    expect(close).toHaveBeenCalledTimes(1);
  });
});
