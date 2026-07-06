import { PILE_RADIUS, SOLDIER_SCALE } from "../game/constants";
import type { Soldier as SoldierT } from "../game/types";

interface Props {
  piled: SoldierT[];
  maxReach: number;
  centerX: number;
  centerY: number;
}

export function PiledSoldiers({ piled, maxReach, centerX, centerY }: Props) {
  if (piled.length === 0) return null;
  const pileScale = SOLDIER_SCALE * 0.85;
  return (
    <g pointerEvents="none">
      {piled.map((s, i) => {
        const angle = ((s.pileIndex ?? i) / maxReach) * Math.PI * 2 - Math.PI / 2;
        const px = centerX + Math.cos(angle) * PILE_RADIUS;
        const py = centerY + Math.sin(angle) * PILE_RADIUS;
        const rot = (angle * 180) / Math.PI + 90;
        const bodyColor = `hsl(${s.hue}, 40%, 32%)`;
        const bodyDark = `hsl(${s.hue}, 40%, 20%)`;
        const helmetColor = `hsl(${s.hue}, 20%, 18%)`;
        return (
          <g
            key={s.id}
            transform={`translate(${px} ${py}) rotate(${rot}) scale(${pileScale})`}
            opacity={0.75}
          >
            <ellipse cx={0} cy={16} rx={14} ry={4} fill="#000" opacity={0.4} />
            <rect
              x={-11}
              y={-8}
              width={22}
              height={20}
              rx={5}
              fill={bodyColor}
              stroke="#0b0e15"
              strokeWidth={1.2}
            />
            <rect x={-11} y={-8} width={22} height={6} rx={5} fill={bodyDark} opacity={0.6} />
            <circle cx={0} cy={-14} r={7.5} fill="#c9a780" stroke="#0b0e15" strokeWidth={1.1} />
            <path
              d="M -9 -14 A 9 9 0 0 1 9 -14 L 8 -11 L -8 -11 Z"
              fill={helmetColor}
              stroke="#0b0e15"
              strokeWidth={1.2}
            />
          </g>
        );
      })}
    </g>
  );
}
