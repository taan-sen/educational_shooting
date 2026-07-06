export function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

export function angleTo(fromX: number, fromY: number, toX: number, toY: number): number {
  return Math.atan2(toY - fromY, toX - fromX);
}

export function shortestAngleDelta(from: number, to: number): number {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

export function stepAngle(
  current: number,
  target: number,
  maxStep: number
): { angle: number; aligned: boolean } {
  const delta = shortestAngleDelta(current, target);
  if (Math.abs(delta) <= maxStep) {
    return { angle: target, aligned: true };
  }
  return { angle: current + Math.sign(delta) * maxStep, aligned: false };
}
