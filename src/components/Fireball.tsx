import type { Projectile } from "../game/types";

interface Props {
  projectile: Projectile;
}

export function Fireball({ projectile }: Props) {
  const trailX = projectile.x - projectile.dirX * 22;
  const trailY = projectile.y - projectile.dirY * 22;
  const trail2X = projectile.x - projectile.dirX * 40;
  const trail2Y = projectile.y - projectile.dirY * 40;

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`fbCore-${projectile.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#fff5b0" />
          <stop offset="65%" stopColor="#ff8a1f" />
          <stop offset="100%" stopColor="#c0392b" stopOpacity="0" />
        </radialGradient>
        <filter id={`fbGlow-${projectile.id}`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <circle cx={trail2X} cy={trail2Y} r={5} fill="#ff8a1f" opacity={0.35} />
      <circle cx={trailX} cy={trailY} r={8} fill="#ffb547" opacity={0.6} />
      <circle
        cx={projectile.x}
        cy={projectile.y}
        r={14}
        fill={`url(#fbCore-${projectile.id})`}
        filter={`url(#fbGlow-${projectile.id})`}
      />
      <circle
        cx={projectile.x}
        cy={projectile.y}
        r={5}
        fill="#fff9d6"
      />
    </g>
  );
}
