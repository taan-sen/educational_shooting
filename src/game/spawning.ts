export interface SpawnPoint {
  x: number;
  y: number;
}

export function randomEdgeSpawn(
  width: number,
  height: number,
  margin = 20
): SpawnPoint {
  const perimeter = 2 * (width + height);
  let t = Math.random() * perimeter;

  if (t < width) return { x: t, y: -margin };
  t -= width;
  if (t < height) return { x: width + margin, y: t };
  t -= height;
  if (t < width) return { x: width - t, y: height + margin };
  return { x: -margin, y: height - t };
}

export function velocityToward(
  from: SpawnPoint,
  centerX: number,
  centerY: number,
  speed: number
): { vx: number; vy: number } {
  const dx = centerX - from.x;
  const dy = centerY - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  return { vx: (dx / dist) * speed, vy: (dy / dist) * speed };
}
