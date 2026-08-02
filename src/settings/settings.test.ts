import { describe, expect, it } from 'vitest';
import {
  DEFAULT_KEY_BINDINGS,
  bindingFromKeyboardEvent,
  formatBinding,
  parseStoredSettings,
  rebindKey,
} from './settings';

describe('keyboard settings', () => {
  it('normalizes keyboard events into stable bindings', () => {
    expect(bindingFromKeyboardEvent({ altKey: false, code: 'KeyR', ctrlKey: false, metaKey: false, shiftKey: true })).toBe('Shift+KeyR');
    expect(bindingFromKeyboardEvent({ altKey: false, code: 'ShiftLeft', ctrlKey: false, metaKey: false, shiftKey: true })).toBeNull();
  });

  it('formats bindings for the controls UI', () => {
    expect(formatBinding('ArrowLeft')).toBe('←');
    expect(formatBinding('Shift+KeyR')).toBe('SHIFT + R');
    expect(formatBinding('Space')).toBe('SPACE');
  });

  it('swaps conflicting actions instead of leaving one unbound', () => {
    const rebound = rebindKey(DEFAULT_KEY_BINDINGS, 'moveLeft', 'ArrowRight');
    expect(rebound.moveLeft).toBe('ArrowRight');
    expect(rebound.moveRight).toBe('ArrowLeft');
  });

  it('merges valid stored preferences with current defaults', () => {
    const parsed = parseStoredSettings({ keyBindings: { hardDrop: 'Enter' }, showGhost: false });
    expect(parsed.keyBindings.hardDrop).toBe('Enter');
    expect(parsed.keyBindings.moveLeft).toBe(DEFAULT_KEY_BINDINGS.moveLeft);
    expect(parsed.showGhost).toBe(false);
    expect(parsed.motionEffects).toBe(true);
  });
});
