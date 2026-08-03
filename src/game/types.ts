export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const PREVIEW_COUNT = 5;

export type TetrominoType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';
export type Rotation = 0 | 1 | 2 | 3;
export type Cell = TetrominoType | null;
export type Board = Cell[][];
export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameOver';
export type PauseReason = 'manual' | 'focus' | null;
export type GameModeId = 'regular' | 'zen' | 'rush' | 'survival' | 'fog' | 'overdrive' | 'turbo' | 'draft' | 'contract' | 'zeroG';
export type LineTarget = 1 | 2 | 3 | 4;

export interface Coordinate {
  x: number;
  y: number;
}

export interface ActivePiece {
  type: TetrominoType;
  rotation: Rotation;
  x: number;
  y: number;
}

export interface GameEvent {
  id: number;
  kind: 'gravity' | 'hardDrop' | 'hold' | 'lineClear' | 'gameOver';
  clearedRows: number[];
  dropDistance: number;
  levelUp: boolean;
  targetMet: boolean;
}

export interface GameState {
  mode: GameModeId;
  board: Board;
  active: ActivePiece | null;
  queue: TetrominoType[];
  bag: TetrominoType[];
  held: TetrominoType | null;
  canHold: boolean;
  score: number;
  lines: number;
  quads: number;
  level: number;
  lineTarget: LineTarget;
  status: GameStatus;
  pauseReason: PauseReason;
  rngSeed: number;
  eventId: number;
  lastEvent: GameEvent | null;
}
