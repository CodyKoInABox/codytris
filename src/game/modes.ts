import type { GameModeId } from './types';

export interface GameModeDefinition {
  id: GameModeId;
  name: string;
  shortDescription: string;
  description: string;
  startingLevel: number;
  linesPerLevel: number;
  fixedGravityMs: number | null;
  holdEnabled: boolean;
}

export const GAME_MODES: readonly GameModeDefinition[] = [
  {
    id: 'regular',
    name: 'Regular',
    shortDescription: 'Classic curve',
    description: 'The original rules. Speed increases every 10 lines.',
    startingLevel: 1,
    linesPerLevel: 10,
    fixedGravityMs: null,
    holdEnabled: true,
  },
  {
    id: 'zen',
    name: 'Zen',
    shortDescription: 'Fixed tempo',
    description: 'Clear lines at your own pace. Gravity never speeds up.',
    startingLevel: 1,
    linesPerLevel: 10,
    fixedGravityMs: 900,
    holdEnabled: true,
  },
  {
    id: 'rush',
    name: 'Rush',
    shortDescription: 'Quick climb',
    description: 'A steeper challenge that speeds up every 5 lines.',
    startingLevel: 1,
    linesPerLevel: 5,
    fixedGravityMs: null,
    holdEnabled: true,
  },
  {
    id: 'survival',
    name: 'Survival',
    shortDescription: 'No safety net',
    description: 'Start at level 5 and survive without using hold.',
    startingLevel: 5,
    linesPerLevel: 10,
    fixedGravityMs: null,
    holdEnabled: false,
  },
] as const;

export function getGameMode(id: GameModeId): GameModeDefinition {
  return GAME_MODES.find((mode) => mode.id === id) ?? GAME_MODES[0];
}

export function levelForLines(modeId: GameModeId, lines: number): number {
  const mode = getGameMode(modeId);
  return mode.startingLevel + Math.floor(lines / mode.linesPerLevel);
}
