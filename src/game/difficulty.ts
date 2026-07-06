import {
  DIFFICULTY_CAP,
  DIFFICULTY_RATE,
  SPAWN_INTERVAL_BASE,
  SPAWN_INTERVAL_MIN,
} from "./constants";

export function difficultyMultiplier(elapsedSeconds: number): number {
  return Math.min(1 + elapsedSeconds * DIFFICULTY_RATE, DIFFICULTY_CAP);
}

export function spawnInterval(elapsedSeconds: number): number {
  const m = difficultyMultiplier(elapsedSeconds);
  return Math.max(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_BASE / m);
}
