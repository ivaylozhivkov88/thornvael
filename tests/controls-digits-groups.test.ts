import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { potionKeyAllowed } from '../src/input-controller';

describe('digit keys 1-4: mouse mode control groups vs WASD belt potions', () => {
  it('mouse mode reserves Digit1-4 and Numpad1-4 for control groups', () => {
    for (const code of ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4']) {
      expect(potionKeyAllowed('mouse', code), code).toBe(false);
    }
  });

  it('WASD mode allows Digit1-4 and Numpad1-4 for belt potions', () => {
    for (const code of ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4']) {
      expect(potionKeyAllowed('wasd', code), code).toBe(true);
    }
  });

  it('non-digit potion bindings work in both modes', () => {
    for (const mode of ['mouse', 'wasd'] as const) {
      for (const code of ['KeyQ', 'KeyE', 'KeyR', 'F1', 'Digit5', 'Digit9', 'Numpad0']) {
        expect(potionKeyAllowed(mode, code), `${mode} ${code}`).toBe(true);
      }
    }
  });

  it('matchesPotion keeps the no-modifier and keybind checks', () => {
    const source = readFileSync(new URL('../src/input-controller.ts', import.meta.url), 'utf8');
    expect(source).toContain('noMod && keybindManager.matches(id, e.code, e.key) && potionKeyAllowed(controlMode, e.code)');
  });
});
