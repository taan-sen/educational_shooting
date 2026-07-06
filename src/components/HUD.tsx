interface Props {
  score: number;
  reached: number;
  maxReach: number;
}

export function HUD({ score, reached, maxReach }: Props) {
  const ratio = reached / maxReach;
  const critical = ratio >= 0.8;
  return (
    <div className="hud">
      <div className="chip">
        <span className="label">Score</span>
        <span className="value">{score}</span>
      </div>
      <div className={`chip threat${critical ? " critical" : ""}`}>
        <span className="label">Threat</span>
        <span className="value">
          {reached}/{maxReach}
        </span>
      </div>
    </div>
  );
}
