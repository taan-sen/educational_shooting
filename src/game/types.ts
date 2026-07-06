import type { GameBounds } from "./bounds";

export type GamePhase = "playing" | "aiming" | "firing" | "destroying" | "gameOver";

export type SoldierState = "active" | "piled";

export interface Soldier {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  symbol: string;
  symbolKey: string;
  hue: number;
  spawnTime: number;
  state: SoldierState;
  pileIndex?: number;
  bobOffset: number;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  dirX: number;
  dirY: number;
  speed: number;
  targetSoldierId: string;
}

export interface Blast {
  id: string;
  x: number;
  y: number;
  startTime: number;
  duration: number;
}

export interface MuzzleFlash {
  startTime: number;
  duration: number;
}

export interface Settings {
  soldierSpeed: number;
  maxReach: number;
}

export interface GameSnapshot {
  phase: GamePhase;
  score: number;
  reachedCount: number;
  cannonAngle: number;
  targetSoldierId: string | null;
  soldiers: Soldier[];
  projectiles: Projectile[];
  blasts: Blast[];
  muzzleFlash: MuzzleFlash | null;
  elapsed: number;
  destructionStartTime: number | null;
  destructionProgress: number;
  bounds: GameBounds;
}
