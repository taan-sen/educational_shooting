import { PILE_RADIUS, SOLDIER_SCALE } from "../game/constants";
import type { Soldier as SoldierT } from "../game/types";

interface Props {
  piled: SoldierT[];
  maxReach: number;
  progress: number;
  cannonAngle: number;
  centerX: number;
  centerY: number;
}

function kickAngle(progress: number, index: number, total: number): number {
  const stagger = index / Math.max(total, 1);
  const kickStart = stagger * 0.55;
  const kickEnd = kickStart + 0.22;
  if (progress < kickStart) return 0;
  if (progress > kickEnd) return 0;
  const t = (progress - kickStart) / (kickEnd - kickStart);
  return Math.sin(t * Math.PI) * 42;
}

export function CannonDestruction({
  piled,
  maxReach,
  progress,
  cannonAngle,
  centerX,
  centerY,
}: Props) {
  const shake =
    progress < 0.75
      ? Math.sin(progress * 40) * (4 + progress * 10)
      : Math.sin(progress * 20) * 2;
  const barrelTilt = progress < 0.45 ? 0 : Math.min(1, (progress - 0.45) / 0.35) * 38;
  const barrelDrop = progress < 0.55 ? 0 : Math.min(1, (progress - 0.55) / 0.3) * 28;
  const barrelOpacity = progress < 0.7 ? 1 : Math.max(0, 1 - (progress - 0.7) / 0.2);
  const crackOpacity = progress < 0.25 ? 0 : Math.min(1, (progress - 0.25) / 0.2);
  const smokeOpacity = progress < 0.6 ? 0 : Math.min(0.7, (progress - 0.6) / 0.25);
  const deg = (cannonAngle * 180) / Math.PI;

  return (
    <g pointerEvents="none">
      <g transform={`translate(${shake} ${shake * 0.5})`}>
        <circle cx={centerX} cy={centerY + 8} r={82} fill="#000" opacity={0.35} />
        <circle cx={centerX} cy={centerY} r={78} fill="#3a3f4d" stroke="#0b0e15" strokeWidth={3} />
        <circle
          cx={centerX}
          cy={centerY}
          r={62}
          fill="none"
          stroke="#6b7280"
          strokeWidth={1.2}
          opacity={0.35}
        />

        {crackOpacity > 0 && (
          <g opacity={crackOpacity}>
            <path
              d={`M ${centerX - 20} ${centerY - 10} L ${centerX - 5} ${centerY + 8} L ${centerX + 12} ${centerY - 4}`}
              fill="none"
              stroke="#1a1a1a"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <path
              d={`M ${centerX + 18} ${centerY + 6} L ${centerX + 30} ${centerY + 22}`}
              fill="none"
              stroke="#1a1a1a"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <path
              d={`M ${centerX - 30} ${centerY + 14} L ${centerX - 18} ${centerY + 28}`}
              fill="none"
              stroke="#1a1a1a"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </g>
        )}

        <g transform={`rotate(${deg} ${centerX} ${centerY})`} opacity={barrelOpacity}>
          <g
            transform={`rotate(${barrelTilt} ${centerX + 50} ${centerY}) translate(0 ${barrelDrop})`}
          >
            <rect
              x={centerX - 12}
              y={centerY - 22}
              width={110}
              height={44}
              rx={8}
              fill="#586377"
              stroke="#0b0e15"
              strokeWidth={2}
            />
            <rect
              x={centerX + 92}
              y={centerY - 28}
              width={14}
              height={56}
              rx={3}
              fill="#2b3241"
              stroke="#0b0e15"
              strokeWidth={2}
            />
            {progress > 0.5 && (
              <line
                x1={centerX + 60}
                y1={centerY - 18}
                x2={centerX + 75}
                y2={centerY + 20}
                stroke="#1a1a1a"
                strokeWidth={3}
                strokeLinecap="round"
              />
            )}
          </g>
          <circle cx={centerX} cy={centerY} r={16} fill="#232937" stroke="#0b0e15" strokeWidth={2} />
        </g>

        {progress > 0.72 && (
          <g opacity={Math.min(1, (progress - 0.72) / 0.15)}>
            <rect
              x={centerX + 55}
              y={centerY + 10}
              width={48}
              height={14}
              rx={4}
              fill="#3a4356"
              stroke="#0b0e15"
              strokeWidth={1.5}
              transform={`rotate(${25 + barrelTilt} ${centerX + 55} ${centerY + 17})`}
            />
            <circle
              cx={centerX + 88}
              cy={centerY + 28}
              r={8}
              fill="#2b3241"
              stroke="#0b0e15"
              strokeWidth={1.2}
            />
          </g>
        )}

        {smokeOpacity > 0 && (
          <g opacity={smokeOpacity}>
            <circle cx={centerX - 20} cy={centerY - 30} r={18} fill="#555" opacity={0.5} />
            <circle cx={centerX + 10} cy={centerY - 40} r={24} fill="#666" opacity={0.4} />
            <circle cx={centerX + 35} cy={centerY - 25} r={14} fill="#555" opacity={0.45} />
          </g>
        )}
      </g>

      {piled.map((s, i) => {
        const angle = ((s.pileIndex ?? i) / maxReach) * Math.PI * 2 - Math.PI / 2;
        const baseX = centerX + Math.cos(angle) * (PILE_RADIUS + 8);
        const baseY = centerY + Math.sin(angle) * (PILE_RADIUS + 8);
        const rot = (angle * 180) / Math.PI + 90;
        const kick = kickAngle(progress, i, piled.length);
        const lunge = kick > 0 ? kick * 0.12 : 0;
        const lx = baseX + Math.cos(angle) * lunge;
        const ly = baseY + Math.sin(angle) * lunge;
        const bodyColor = `hsl(${s.hue}, 55%, 42%)`;
        const bodyDark = `hsl(${s.hue}, 55%, 28%)`;
        const helmetColor = `hsl(${s.hue}, 25%, 22%)`;

        return (
          <g
            key={s.id}
            transform={`translate(${lx} ${ly}) rotate(${rot}) scale(${SOLDIER_SCALE})`}
          >
            <ellipse cx={0} cy={26} rx={14} ry={4} fill="#000" opacity={0.35} />
            <g transform="translate(-8 8)">
              <rect
                x={0}
                y={0}
                width={6}
                height={14}
                rx={2}
                fill={bodyDark}
                transform={`rotate(${-kick} 3 14)`}
              />
            </g>
            <g transform="translate(2 8)">
              <rect x={0} y={0} width={6} height={14} rx={2} fill={bodyDark} />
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
            <circle cx={0} cy={-14} r={7.5} fill="#f0d0a4" stroke="#0b0e15" strokeWidth={1.1} />
            <path
              d="M -9 -14 A 9 9 0 0 1 9 -14 L 8 -11 L -8 -11 Z"
              fill={helmetColor}
              stroke="#0b0e15"
              strokeWidth={1.2}
            />
            {kick > 20 && (
              <text
                x={0}
                y={-28}
                textAnchor="middle"
                fontSize={16}
                fontWeight={800}
                fill="#ff6b35"
                opacity={0.9}
              >
                !
              </text>
            )}
          </g>
        );
      })}

      {progress > 0.15 && (
        <g>
          {Array.from({ length: 6 }).map((_, i) => {
            const sparkProgress = Math.min(1, (progress - 0.15 - i * 0.08) / 0.2);
            if (sparkProgress <= 0 || sparkProgress >= 1) return null;
            const a = (i / 6) * Math.PI * 2 + progress * 2;
            const r = 30 + sparkProgress * 40;
            return (
              <circle
                key={i}
                cx={centerX + Math.cos(a) * r}
                cy={centerY + Math.sin(a) * r}
                r={4 * (1 - sparkProgress)}
                fill="#ffb547"
                opacity={0.8 * (1 - sparkProgress)}
              />
            );
          })}
        </g>
      )}
    </g>
  );
}
