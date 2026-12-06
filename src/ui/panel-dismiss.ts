/**
 * Dismiss wiring for the centred `#panel` modal.
 *
 * `#panel` is shared by NPC talks, credits/install notes and the one-shot
 * zone-event card. A zone event is informational and can be opened in the
 * middle of a fight; before this controller existed it could only be closed by
 * clicking its Close button, so the card sat over the screen centre and ate
 * every left-click attack (playtest run 7, N1). The controller gives it the
 * three dismissals a player expects: Escape, a click outside the card and its
 * own button. It also closes a zone card when the hero walks into another
 * zone, so a missed card cannot follow them across the act.
 *
 * Kept DOM-free for unit tests: the panel only has to look like an element
 * with `hidden`, `dataset` and `contains`.
 */

export interface DismissiblePanel {
  /** HTMLElement.hidden is boolean | "until-found"; only truthiness matters. */
  hidden: unknown;
  dataset: Record<string, string | undefined>;
  contains(node: unknown): boolean;
}

export interface PanelDismisser {
  /** Mark the panel as the current zone's event card (cleared otherwise). */
  clear(): void;
  openZonePanel(zoneId: string | null): void;
  dismiss(): void;
  /** @returns true when Escape was consumed by the panel. */
  handleKeyDown(event: { key: string }): boolean;
  /** @returns true when an outside click dismissed the zone card. */
  handlePointerDown(event: { target: unknown }): boolean;
  /** @returns true when the card belonged to another zone and was closed. */
  closeIfZoneChanged(zoneId: string | null): boolean;
  isZonePanel(): boolean;
}

export function createPanelDismisser(
  panel: DismissiblePanel,
  close: () => void,
): PanelDismisser {
  const isOpen = (): boolean => !panel.hidden;
  return {
    clear() {
      delete panel.dataset.kind;
      delete panel.dataset.zone;
    },
    openZonePanel(zoneId) {
      panel.dataset.kind = 'zone-event';
      if (zoneId) panel.dataset.zone = zoneId;
      else delete panel.dataset.zone;
    },
    dismiss() {
      if (!isOpen()) return;
      panel.hidden = true;
      close();
    },
    handleKeyDown(event) {
      if (!isOpen() || event.key !== 'Escape') return false;
      panel.hidden = true;
      close();
      return true;
    },
    handlePointerDown(event) {
      if (!isOpen() || panel.dataset.kind !== 'zone-event') return false;
      if (panel.contains(event.target)) return false;
      panel.hidden = true;
      close();
      return true;
    },
    closeIfZoneChanged(zoneId) {
      if (!isOpen() || panel.dataset.kind !== 'zone-event') return false;
      const shownIn = panel.dataset.zone ?? '';
      if (shownIn === (zoneId ?? '')) return false;
      panel.hidden = true;
      close();
      return true;
    },
    isZonePanel() {
      return isOpen() && panel.dataset.kind === 'zone-event';
    },
  };
}
