import type { GameModeId } from './types';

const LEGACY_HIGH_SCORE_KEY = 'codytris-high-score-v1';
const HIGH_SCORE_KEY_PREFIX = 'codytris-high-score-v2';

export function readHighScore(mode: GameModeId = 'regular'): number {
  try {
    const stored = localStorage.getItem(`${HIGH_SCORE_KEY_PREFIX}:${mode}`)
      ?? (mode === 'regular' ? localStorage.getItem(LEGACY_HIGH_SCORE_KEY) : null)
      ?? '0';
    const value = Number.parseInt(stored, 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function writeHighScore(score: number, mode: GameModeId = 'regular'): void {
  try {
    localStorage.setItem(`${HIGH_SCORE_KEY_PREFIX}:${mode}`, String(score));
  } catch {
    // Storage can be unavailable in private browsing; gameplay should continue.
  }
}
