const HIGH_SCORE_KEY = 'codytris-high-score-v1';

export function readHighScore(): number {
  try {
    const value = Number.parseInt(localStorage.getItem(HIGH_SCORE_KEY) ?? '0', 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function writeHighScore(score: number): void {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // Storage can be unavailable in private browsing; gameplay should continue.
  }
}
