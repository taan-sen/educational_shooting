import { SOLDIER_SCALE, SYMBOL_FONT_SIZE } from "../game/constants";
import type { Soldier as SoldierT } from "../game/types";

interface Props {
  soldier: SoldierT;
  time: number;
  highlighted: boolean;
}

export function Soldier({ soldier, time, highlighted }: Props) {
  const bob = Math.sin(time * 6 + soldier.bobOffset) * 2.4;
  const legSway = Math.sin(time * 7 + soldier.bobOffset) * 6;
  const bodyColor = `hsl(${soldier.hue}, 55%, 42%)`;
  const bodyDark = `hsl(${soldier.hue}, 55%, 28%)`;
  const helmetColor = `hsl(${soldier.hue}, 25%, 22%)`;

  const pillW = 52;
  const pillH = 44;

  return (
    <g transform={`translate(${soldier.x} ${soldier.y + bob})`} pointerEvents="none">
      <g transform={`scale(${SOLDIER_SCALE})`}>
        <ellipse cx={0} cy={26} rx={14} ry={4} fill="#000" opacity={0.35} />

        <g transform="translate(-8 8)">
          <rect
            x={0}
            y={0}
            width={6}
            height={14}
            rx={2}
            fill={bodyDark}
            transform={`rotate(${legSway} 3 0)`}
          />
        </g>
        <g transform="translate(2 8)">
          <rect
            x={0}
            y={0}
            width={6}
            height={14}
            rx={2}
            fill={bodyDark}
            transform={`rotate(${-legSway} 3 0)`}
          />
        </g>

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
        <rect
          x={-11}
          y={-8}
          width={22}
          height={6}
          rx={5}
          fill={bodyDark}
          opacity={0.6}
        />
        <rect
          x={-14}
          y={-4}
          width={5}
          height={12}
          rx={2.5}
          fill={bodyDark}
          transform={`rotate(${-legSway * 0.6} -11 0)`}
        />
        <rect
          x={9}
          y={-4}
          width={5}
          height={12}
          rx={2.5}
          fill={bodyDark}
          transform={`rotate(${legSway * 0.6} 11 0)`}
        />

        <circle cx={0} cy={-14} r={7.5} fill="#f0d0a4" stroke="#0b0e15" strokeWidth={1.1} />
        <path
          d="M -9 -14 A 9 9 0 0 1 9 -14 L 8 -11 L -8 -11 Z"
          fill={helmetColor}
          stroke="#0b0e15"
          strokeWidth={1.2}
        />
        <rect x={-9.5} y={-12.5} width={19} height={2.4} rx={1} fill="#0b0e15" opacity={0.7} />
      </g>

      <g transform={`translate(0 ${-34 * SOLDIER_SCALE})`}>
        {highlighted && (
          <rect
            x={-pillW / 2 - 4}
            y={-pillH / 2 - 4}
            width={pillW + 8}
            height={pillH + 8}
            rx={10}
            fill="none"
            stroke="#10b981"
            strokeWidth={2.5}
            opacity={0.9}
          />
        )}
        <rect
          x={-pillW / 2}
          y={-pillH / 2}
          width={pillW}
          height={pillH}
          rx={8}
          fill="#0f1219"
          stroke={highlighted ? "#10b981" : "#3a4356"}
          strokeWidth={1.6}
        />
        <text
          x={0}
          y={2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={SYMBOL_FONT_SIZE}
          fontWeight={700}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fill="#fefefe"
        >
          {soldier.symbol}
        </text>
      </g>
    </g>
  );
}
