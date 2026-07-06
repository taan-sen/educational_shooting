export const GAME_BASE = 1000;

export interface GameBounds {
  gameWidth: number;
  gameHeight: number;
  centerX: number;
  centerY: number;
}

export function boundsFromViewport(
  viewportWidth: number,
  viewportHeight: number
): GameBounds {
  const aspect = viewportWidth / viewportHeight;
  const gameHeight = aspect >= 1 ? GAME_BASE : GAME_BASE / aspect;
  const gameWidth = aspect >= 1 ? GAME_BASE * aspect : GAME_BASE;
  return {
    gameWidth,
    gameHeight,
    centerX: gameWidth / 2,
    centerY: gameHeight / 2,
  };
}
