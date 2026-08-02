import type { GameState } from '../game/types';

interface GameOverlayProps {
  game: GameState;
  highScore: number;
  onStart: () => void;
  onResume: () => void;
}

export function GameOverlay({ game, highScore, onStart, onResume }: GameOverlayProps) {
  if (game.status === 'playing') return null;

  if (game.status === 'idle') {
    return (
      <div className="game-overlay game-overlay--start">
        <span className="overlay-kicker">Codytris</span>
        <h2>Start a new game.</h2>
        <p>Arrange falling pieces, clear lines, and set a new high score.</p>
        <button type="button" className="primary-button" onClick={onStart}>Start game <span aria-hidden="true">→</span></button>
      </div>
    );
  }

  if (game.status === 'paused') {
    return (
      <div className="game-overlay">
        <span className="overlay-kicker">Paused</span>
        <h2>Game paused.</h2>
        <p>{game.pauseReason === 'focus' ? 'The game paused automatically when the window lost focus.' : 'Resume when you are ready.'}</p>
        <button type="button" className="primary-button" onClick={onResume}>Resume</button>
      </div>
    );
  }

  return (
    <div className="game-overlay game-overlay--over">
      <span className="overlay-kicker">Final score</span>
      <h2>Game over.</h2>
      <div className="overlay-score"><span>Score</span><strong>{game.score.toLocaleString()}</strong></div>
      {game.score > 0 && game.score >= highScore && <p className="new-record">New personal best.</p>}
      <button type="button" className="primary-button" onClick={onStart}>Play again</button>
    </div>
  );
}
