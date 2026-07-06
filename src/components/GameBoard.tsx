import { MUZZLE_FLASH_DURATION_MS } from "../game/constants";
import type { GameSnapshot } from "../game/types";
import { BlastEffect } from "./BlastEffect";
import { Cannon } from "./Cannon";
import { CannonDestruction } from "./CannonDestruction";
import { Fireball } from "./Fireball";
import { PiledSoldiers } from "./PiledSoldiers";
import { Soldier } from "./Soldier";

interface Props {
  snapshot: GameSnapshot;
  nowMs: number;
  maxReach: number;
}

export function GameBoard({ snapshot, nowMs, maxReach }: Props) {
  const { gameWidth, gameHeight, centerX, centerY } = snapshot.bounds;
  const flashIntensity = snapshot.muzzleFlash
    ? Math.max(
        0,
        1 - (nowMs - snapshot.muzzleFlash.startTime) / MUZZLE_FLASH_DURATION_MS
      )
    : 0;

  const active = snapshot.soldiers.filter((s) => s.state === "active");
  const piled = snapshot.soldiers.filter((s) => s.state === "piled");
  const isDestroying = snapshot.phase === "destroying";

  return (
    <svg
      className="game-board"
      viewBox={`0 0 ${gameWidth} ${gameHeight}`}
      preserveAspectRatio="xMidYMid meet"
      aria-label="Cannon Defense game area"
    >
      <defs>
        <radialGradient id="arenaGrad" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#1a1e2a" />
          <stop offset="70%" stopColor="#0d1017" />
          <stop offset="100%" stopColor="#05070c" />
        </radialGradient>
        <pattern
          id="arenaGrid"
          width={40}
          height={40}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="#1a2030"
            strokeWidth={0.7}
            opacity={0.6}
          />
        </pattern>
      </defs>

      <rect x={0} y={0} width={gameWidth} height={gameHeight} fill="url(#arenaGrad)" />
      <rect x={0} y={0} width={gameWidth} height={gameHeight} fill="url(#arenaGrid)" />

      <circle
        cx={centerX}
        cy={centerY}
        r={140}
        fill="none"
        stroke="#1e2636"
        strokeWidth={1.5}
        strokeDasharray="6 8"
        opacity={0.5}
      />
      <circle
        cx={centerX}
        cy={centerY}
        r={260}
        fill="none"
        stroke="#1e2636"
        strokeWidth={1.2}
        strokeDasharray="4 10"
        opacity={0.35}
      />

      <PiledSoldiers
        piled={isDestroying ? [] : piled}
        maxReach={maxReach}
        centerX={centerX}
        centerY={centerY}
      />

      {isDestroying ? (
        <CannonDestruction
          piled={piled}
          maxReach={maxReach}
          progress={snapshot.destructionProgress}
          cannonAngle={snapshot.cannonAngle}
          centerX={centerX}
          centerY={centerY}
        />
      ) : (
        <Cannon
          angle={snapshot.cannonAngle}
          flashIntensity={flashIntensity}
          centerX={centerX}
          centerY={centerY}
        />
      )}

      {active.map((s) => (
        <Soldier
          key={s.id}
          soldier={s}
          time={snapshot.elapsed}
          highlighted={snapshot.targetSoldierId === s.id}
        />
      ))}

      {snapshot.projectiles.map((p) => (
        <Fireball key={p.id} projectile={p} />
      ))}

      {snapshot.blasts.map((b) => (
        <BlastEffect key={b.id} blast={b} nowMs={nowMs} />
      ))}
    </svg>
  );
}
