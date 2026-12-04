import type { ConfirmDialog } from './confirm-dialog';

export interface SaveExitConfirmStrings {
  message: string;
  confirm: string;
  cancel: string;
}

/**
 * One guard for every Save & Exit entry point (pause menu, HUD button, mobile). A misclick asks
 * first; the dialog itself refuses to stack, and `beforeExit` lets the pause menu close only when
 * the player confirms.
 */
export function createSaveExitConfirmer(
  dialog: ConfirmDialog,
  saveAndExit: () => void,
  strings: SaveExitConfirmStrings,
): (beforeExit?: () => void) => void {
  return (beforeExit?: () => void) => {
    if (dialog.isOpen) return;
    dialog.open({
      title: strings.confirm,
      message: strings.message,
      confirmLabel: strings.confirm,
      cancelLabel: strings.cancel,
      onConfirm: () => {
        beforeExit?.();
        saveAndExit();
      },
    });
  };
}
