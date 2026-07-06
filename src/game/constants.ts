export const GAME_BASE = 1000;

export const CANNON_RADIUS = 70;
export const SOLDIER_SCALE = 1.5;
export const SOLDIER_RADIUS = 22 * SOLDIER_SCALE;
export const HIT_THRESHOLD = 28 * SOLDIER_SCALE;
export const SYMBOL_FONT_SIZE = 28;

export const CANNON_ROTATION_SPEED = 6;
export const ALIGNMENT_THRESHOLD = 0.05;
export const FIREBALL_SPEED = 900;
export const MUZZLE_OFFSET = 90;

export const SPAWN_INTERVAL_BASE = 2.2;
export const SPAWN_INTERVAL_MIN = 0.55;
export const DIFFICULTY_RATE = 0.025;
export const DIFFICULTY_CAP = 2.6;

export const BLAST_DURATION_MS = 420;
export const MUZZLE_FLASH_DURATION_MS = 110;
export const DESTRUCTION_DURATION_MS = 2500;

export const DEFAULT_SOLDIER_SPEED = 80;
export const DEFAULT_MAX_REACH = 5;
export const SPEED_MIN = 40;
export const SPEED_MAX = 200;
export const MAX_REACH_MIN = 3;
export const MAX_REACH_MAX = 10;

export const PILE_RADIUS = CANNON_RADIUS + 18;

export const SYMBOL_POOL: string[] = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
  ..."0123456789".split(""),
  ".",
  ",",
  "[",
  "]",
  "\\",
];
