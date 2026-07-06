interface Props {
  score: number;
  onRestart: () => void;
}

export function GameOverOverlay({ score, onRestart }: Props) {
  return (
    <div className="game-over-overlay">
      <div className="game-over-card">
        <h1>Gun Destroyed!</h1>
        <p>The soldiers overwhelmed your position.</p>
        <div className="score">{score}</div>
        <button onClick={onRestart} autoFocus>
          Restart
        </button>
      </div>
    </div>
  );
}
