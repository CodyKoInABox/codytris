import { describe, expect, it } from 'vitest';
import {
  clearCompletedLines,
  collides,
  createEmptyBoard,
  createGame,
  gravityInterval,
  hardDrop,
  holdPiece,
  lockActive,
  movePiece,
  rotatePiece,
  scoreForLines,
  spawnPiece,
} from './engine';
import { getGameMode, levelForLines } from './modes';
import { shuffledBag } from './randomizer';
import { getPieceCells, PIECE_TYPES } from './tetrominoes';

describe('collision and movement', () => {
  it('detects walls, floor, and occupied cells', () => {
    const board = createEmptyBoard();
    board[5][4] = 'Z';

    expect(collides(board, { type: 'O', rotation: 0, x: -2, y: 2 })).toBe(true);
    expect(collides(board, { type: 'O', rotation: 0, x: 8, y: 2 })).toBe(true);
    expect(collides(board, { type: 'O', rotation: 0, x: 3, y: 4 })).toBe(true);
    expect(collides(board, { type: 'I', rotation: 0, x: 3, y: 18 })).toBe(false);
    expect(collides(board, { type: 'I', rotation: 0, x: 3, y: 19 })).toBe(true);
  });

  it('spawns every piece centered with a valid orientation', () => {
    for (const type of PIECE_TYPES) {
      const piece = spawnPiece(type);
      expect(piece).toMatchObject({ type, rotation: 0, x: 3, y: 0 });
      expect(getPieceCells(piece)).toHaveLength(4);
      expect(collides(createEmptyBoard(), piece)).toBe(false);
    }
  });

  it('does not move beyond the left or right boundary', () => {
    let state = createGame(11);
    state = { ...state, active: spawnPiece('O') };
    for (let index = 0; index < 20; index += 1) state = movePiece(state, -1);
    expect(Math.min(...getPieceCells(state.active!).map(({ x }) => x))).toBe(0);

    for (let index = 0; index < 20; index += 1) state = movePiece(state, 1);
    expect(Math.max(...getPieceCells(state.active!).map(({ x }) => x))).toBe(9);
  });

  it('uses a wall kick when rotation would otherwise cross a boundary', () => {
    const state = {
      ...createGame(12),
      active: { type: 'T' as const, rotation: 1 as const, x: -1, y: 4 },
    };
    const rotated = rotatePiece(state, 1);

    expect(rotated.active?.rotation).toBe(2);
    expect(rotated.active?.x).toBe(0);
    expect(collides(rotated.board, rotated.active!)).toBe(false);
  });
});

describe('line clearing and scoring', () => {
  it('removes complete rows and preserves incomplete rows', () => {
    const board = createEmptyBoard();
    board[18] = Array(10).fill('I');
    board[19][0] = 'T';
    const result = clearCompletedLines(board);

    expect(result.rows).toEqual([18]);
    expect(result.board).toHaveLength(20);
    expect(result.board[19][0]).toBe('T');
    expect(result.board[0].every((cell) => cell === null)).toBe(true);
  });

  it('awards classic line points at the current level', () => {
    expect(scoreForLines(1, 1)).toBe(100);
    expect(scoreForLines(2, 3)).toBe(900);
    expect(scoreForLines(3, 2)).toBe(1000);
    expect(scoreForLines(4, 5)).toBe(4000);
  });

  it('clears a locked line and advances the level every ten lines', () => {
    const board = createEmptyBoard();
    board[19] = Array.from({ length: 10 }, (_, index) => index >= 3 && index <= 6 ? null : 'J');
    const state = {
      ...createGame(20),
      board,
      lines: 9,
      level: 1,
      active: { type: 'I' as const, rotation: 0 as const, x: 3, y: 18 },
    };
    const locked = lockActive(state);

    expect(locked.lines).toBe(10);
    expect(locked.level).toBe(2);
    expect(locked.score).toBe(100);
    expect(locked.lastEvent?.clearedRows).toEqual([19]);
    expect(locked.lastEvent?.levelUp).toBe(true);
  });

  it('tracks four-line clears for local statistics', () => {
    const board = createEmptyBoard();
    for (let row = 16; row < 20; row += 1) {
      board[row] = Array.from({ length: 10 }, (_, column) => column === 5 ? null : 'T');
    }
    const state = {
      ...createGame(21),
      board,
      active: { type: 'I' as const, rotation: 1 as const, x: 3, y: 16 },
    };
    const locked = lockActive(state);

    expect(locked.lines).toBe(4);
    expect(locked.quads).toBe(1);
    expect(locked.lastEvent?.clearedRows).toEqual([16, 17, 18, 19]);
  });
});

describe('piece lifecycle', () => {
  it('produces all seven unique pieces per deterministic bag', () => {
    const first = shuffledBag(12345);
    const repeated = shuffledBag(12345);

    expect(new Set(first.bag)).toEqual(new Set(PIECE_TYPES));
    expect(first.bag).toHaveLength(7);
    expect(first).toEqual(repeated);
  });

  it('holds once per lock and swaps without consuming the queue', () => {
    const state = createGame(30);
    const originalType = state.active!.type;
    const firstQueued = state.queue[0];
    const held = holdPiece(state);

    expect(held.held).toBe(originalType);
    expect(held.active?.type).toBe(firstQueued);
    expect(held.canHold).toBe(false);
    expect(holdPiece(held)).toBe(held);

    const afterLock = hardDrop(held);
    const queueBeforeSwap = [...afterLock.queue];
    const swapped = holdPiece(afterLock);
    expect(swapped.active?.type).toBe(originalType);
    expect(swapped.queue).toEqual(queueBeforeSwap);
  });

  it('hard drops to the floor, awards distance points, and locks immediately', () => {
    const state = { ...createGame(40), active: spawnPiece('O') };
    const dropped = hardDrop(state);
    const lockedCells = dropped.board.flat().filter(Boolean);

    expect(lockedCells).toHaveLength(4);
    expect(dropped.score).toBe(36);
    expect(dropped.active?.type).not.toBeNull();
    expect(dropped.lastEvent?.kind).toBe('hardDrop');
    expect(dropped.lastEvent?.dropDistance).toBe(18);
  });

  it('enters game over when a piece locks above the visible board', () => {
    const state = {
      ...createGame(50),
      active: { type: 'T' as const, rotation: 0 as const, x: 3, y: -1 },
    };
    const ended = lockActive(state);

    expect(ended.status).toBe('gameOver');
    expect(ended.active).toBeNull();
    expect(ended.lastEvent?.kind).toBe('gameOver');
  });
});

describe('game modes', () => {
  it('keeps Regular mode on the original progression curve', () => {
    const game = createGame(60);

    expect(game.mode).toBe('regular');
    expect(game.level).toBe(1);
    expect(levelForLines('regular', 9)).toBe(1);
    expect(levelForLines('regular', 10)).toBe(2);
  });

  it('keeps Zen gravity fixed as levels increase', () => {
    expect(gravityInterval(1, 'zen')).toBe(900);
    expect(gravityInterval(20, 'zen')).toBe(900);
    expect(gravityInterval(20, 'regular')).toBeLessThan(900);
  });

  it('levels Rush mode every five cleared lines', () => {
    expect(levelForLines('rush', 4)).toBe(1);
    expect(levelForLines('rush', 5)).toBe(2);
    expect(levelForLines('rush', 20)).toBe(5);
  });

  it('starts Survival at level five and disables hold', () => {
    const game = createGame(61, 'playing', 'survival');

    expect(game.level).toBe(5);
    expect(game.canHold).toBe(false);
    expect(holdPiece(game)).toBe(game);
  });

  it('removes landing and queue assists in Fog mode', () => {
    const mode = getGameMode('fog');

    expect(mode.ghostEnabled).toBe(false);
    expect(mode.previewCount).toBe(0);
    expect(mode.holdEnabled).toBe(true);
  });

  it('starts Overdrive at level three and advances every three lines', () => {
    const game = createGame(62, 'playing', 'overdrive');

    expect(game.level).toBe(3);
    expect(levelForLines('overdrive', 2)).toBe(3);
    expect(levelForLines('overdrive', 3)).toBe(4);
    expect(levelForLines('overdrive', 12)).toBe(7);
  });

  it('locks Turbo to a fast level-seven gravity pace', () => {
    const game = createGame(63, 'playing', 'turbo');

    expect(game.level).toBe(7);
    expect(gravityInterval(7, 'turbo')).toBe(275);
    expect(gravityInterval(20, 'turbo')).toBe(275);
  });

  it('limits Draft to one preview and disables hold', () => {
    const mode = getGameMode('draft');
    const game = createGame(64, 'playing', 'draft');

    expect(mode.previewCount).toBe(1);
    expect(game.canHold).toBe(false);
    expect(holdPiece(game)).toBe(game);
  });

  it('scores only matching line counts in Contract mode', () => {
    const board = createEmptyBoard();
    board[19] = Array.from({ length: 10 }, (_, index) => index >= 3 && index <= 6 ? null : 'J');
    const active = { type: 'I' as const, rotation: 0 as const, x: 3, y: 18 };
    const hit = lockActive({ ...createGame(65, 'playing', 'contract'), board, active });

    expect(hit.lines).toBe(1);
    expect(hit.score).toBe(300);
    expect(hit.lineTarget).toBe(2);
    expect(hit.lastEvent?.targetMet).toBe(true);

    const miss = lockActive({
      ...createGame(66, 'playing', 'contract'),
      board,
      active,
      lineTarget: 2,
    });
    expect(miss.lines).toBe(1);
    expect(miss.score).toBe(0);
    expect(miss.lineTarget).toBe(2);
    expect(miss.lastEvent?.targetMet).toBe(false);
  });

  it('disables automatic gravity in Zero-G mode', () => {
    const game = createGame(67, 'playing', 'zeroG');

    expect(game.level).toBe(1);
    expect(getGameMode('zeroG').gravityEnabled).toBe(false);
    expect(gravityInterval(1, 'zeroG')).toBe(Number.POSITIVE_INFINITY);
    expect(gravityInterval(20, 'zeroG')).toBe(Number.POSITIVE_INFINITY);
  });
});
