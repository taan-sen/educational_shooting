import type { Blast } from "../game/types";

interface Props {
  blast: Blast;
  nowMs: number;
}

export function BlastEffect({ blast, nowMs }: Props) {
  const t = Math.min(1, (nowMs - blast.startTime) / blast.duration);
  const ringR = 8 + t * 46;
  const ringOpacity = 0.9 * (1 - t);
  const shardLen = 10 + t * 40;
  const shardOpacity = 1 - t;
  const coreR = 12 * (1 - t * 0.9);
  const coreOpacity = 0.95 * (1 - t);
  const shards = 10;

  return (
    <g pointerEvents="none" transform={`translate(${blast.x} ${blast.y})`}>
      <circle
        cx={0}
        cy={0}
        r={ringR}
        fill="none"
        stroke="#ffb547"
        strokeWidth={2.5}
        opacity={ringOpacity}
      />
      <circle
        cx={0}
        cy={0}
        r={ringR * 0.7}
        fill="none"
        stroke="#fff5b0"
        strokeWidth={1.5}
        opacity={ringOpacity * 0.7}
      />
      <circle cx={0} cy={0} r={coreR} fill="#fff5b0" opacity={coreOpacity} />
      {Array.from({ length: shards }).map((_, i) => {
        const a = (i / shards) * Math.PI * 2;
        const x1 = Math.cos(a) * (shardLen * 0.4);
        const y1 = Math.sin(a) * (shardLen * 0.4);
        const x2 = Math.cos(a) * shardLen;
        const y2 = Math.sin(a) * shardLen;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#ff8a1f"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={shardOpacity}
          />
        );
      })}
    </g>
  );
}
