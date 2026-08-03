import { beforeEach, describe, expect, it } from 'vitest';
import {
  addGameProgress,
  readModeStats,
  recordGameStart,
  sanitizeLocalModeStats,
} from './storage';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => { values.delete(key); },
    setItem: (key, value) => { values.set(key, value); },
  };
}

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: memoryStorage(),
  });
});

describe('local statistics storage', () => {
  it('sanitizes missing, negative, and fractional counters', () => {
    expect(sanitizeLocalModeStats({ games: 2.9, totalScore: -10, totalLines: 14, quads: '3', bestLines: Infinity })).toEqual({
      games: 2,
      totalScore: 0,
      totalLines: 14,
      quads: 0,
      bestLines: 0,
    });
  });

  it('accumulates progress independently for each mode', () => {
    recordGameStart('regular');
    addGameProgress('regular', { score: 1200, lines: 8, quads: 1, bestLines: 8 });
    addGameProgress('regular', { score: 300, lines: 2, quads: 0, bestLines: 10 });
    recordGameStart('zen');

    expect(readModeStats('regular')).toEqual({
      games: 1,
      totalScore: 1500,
      totalLines: 10,
      quads: 1,
      bestLines: 10,
    });
    expect(readModeStats('zen').games).toBe(1);
    expect(readModeStats('zen').totalScore).toBe(0);
  });
});
