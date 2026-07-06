interface Props {
  angle: number;
  flashIntensity: number;
  centerX: number;
  centerY: number;
}

export function Cannon({ angle, flashIntensity, centerX, centerY }: Props) {
  const deg = (angle * 180) / Math.PI;
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id="baseGrad" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#5a6478" />
          <stop offset="60%" stopColor="#2f3648" />
          <stop offset="100%" stopColor="#141821" />
        </radialGradient>
        <linearGradient id="barrelGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#98a4bb" />
          <stop offset="40%" stopColor="#586377" />
          <stop offset="100%" stopColor="#252a37" />
        </linearGradient>
        <radialGradient id="muzzleFlash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff5cf" stopOpacity="1" />
          <stop offset="35%" stopColor="#ffb547" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#ff5a1f" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ff2400" stopOpacity="0" />
        </radialGradient>
        <filter id="cannonShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="6"
            stdDeviation="8"
            floodColor="#000"
            floodOpacity="0.55"
          />
        </filter>
      </defs>

      <g filter="url(#cannonShadow)">
        <circle
          cx={centerX}
          cy={centerY + 8}
          r={82}
          fill="#000"
          opacity={0.35}
        />
        <circle cx={centerX} cy={centerY} r={78} fill="url(#baseGrad)" />
        <circle
          cx={centerX}
          cy={centerY}
          r={78}
          fill="none"
          stroke="#0b0e15"
          strokeWidth={3}
        />
        <circle
          cx={centerX}
          cy={centerY}
          r={62}
          fill="none"
          stroke="#8b96af"
          strokeWidth={1.2}
          opacity={0.35}
        />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const rx = centerX + Math.cos(a) * 66;
          const ry = centerY + Math.sin(a) * 66;
          return (
            <circle key={i} cx={rx} cy={ry} r={3} fill="#0b0e15" opacity={0.85} />
          );
        })}
      </g>

      <g transform={`rotate(${deg} ${centerX} ${centerY})`}>
        <rect
          x={centerX - 12}
          y={centerY - 22}
          width={110}
          height={44}
          rx={8}
          fill="url(#barrelGrad)"
          stroke="#0b0e15"
          strokeWidth={2}
        />
        <rect
          x={centerX + 14}
          y={centerY - 26}
          width={10}
          height={52}
          rx={2}
          fill="#3a4356"
          stroke="#0b0e15"
          strokeWidth={1.5}
        />
        <rect
          x={centerX + 44}
          y={centerY - 26}
          width={10}
          height={52}
          rx={2}
          fill="#3a4356"
          stroke="#0b0e15"
          strokeWidth={1.5}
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
        <line
          x1={centerX + 4}
          y1={centerY - 8}
          x2={centerX + 90}
          y2={centerY - 8}
          stroke="#c0c8db"
          strokeWidth={1.2}
          opacity={0.6}
        />
        {flashIntensity > 0 && (
          <g opacity={flashIntensity}>
            <circle
              cx={centerX + 108}
              cy={centerY}
              r={38}
              fill="url(#muzzleFlash)"
            />
            {Array.from({ length: 6 }).map((_, i) => {
              const spread = (i / 5 - 0.5) * 0.6;
              return (
                <line
                  key={i}
                  x1={centerX + 100}
                  y1={centerY}
                  x2={centerX + 108 + Math.cos(spread) * 48}
                  y2={centerY + Math.sin(spread) * 48}
                  stroke="#ffd27a"
                  strokeWidth={2}
                  strokeLinecap="round"
                  opacity={0.85}
                />
              );
            })}
          </g>
        )}
        <circle cx={centerX} cy={centerY} r={16} fill="#232937" stroke="#0b0e15" strokeWidth={2} />
        <circle cx={centerX} cy={centerY} r={5} fill="#8b96af" />
      </g>
    </g>
  );
}
