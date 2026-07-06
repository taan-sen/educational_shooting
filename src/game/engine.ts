import { boundsFromViewport, type GameBounds } from "./bounds";
import {
  ALIGNMENT_THRESHOLD,
  BLAST_DURATION_MS,
  CANNON_RADIUS,
  CANNON_ROTATION_SPEED,
  DESTRUCTION_DURATION_MS,
  FIREBALL_SPEED,
  HIT_THRESHOLD,
  MUZZLE_FLASH_DURATION_MS,
  MUZZLE_OFFSET,
  SOLDIER_RADIUS,
} from "./constants";
import { difficultyMultiplier, spawnInterval } from "./difficulty";
import { angleTo, distance, stepAngle } from "./physics";
import { randomEdgeSpawn, velocityToward } from "./spawning";
import { pickSymbol } from "./symbols";
import type {
  Blast,
  GamePhase,
  GameSnapshot,
  MuzzleFlash,
  Projectile,
  Settings,
  Soldier,
} from "./types";

let idCounter = 0;
const nextId = (prefix: string) => `${prefix}-${++idCounter}`;

export class GameEngine {
  phase: GamePhase = "playing";
  score = 0;
  reachedCount = 0;
  cannonAngle = -Math.PI / 2;
  targetSoldierId: string | null = null;

  soldiers: Soldier[] = [];
  projectiles: Projectile[] = [];
  blasts: Blast[] = [];
  muzzleFlash: MuzzleFlash | null = null;
  destructionStartTime: number | null = null;
  bounds: GameBounds = boundsFromViewport(window.innerWidth, window.innerHeight);

  elapsed = 0;
  private spawnTimer = 0.6;

  settings: Settings;

  constructor(settings: Settings) {
    this.settings = { ...settings };
  }

  setBounds(bounds: GameBounds) {
    this.bounds = bounds;
  }

  updateSettings(next: Settings) {
    this.settings = { ...next };
    if (
      this.reachedCount >= this.settings.maxReach &&
      this.phase !== "destroying" &&
      this.phase !== "gameOver"
    ) {
      this.beginDestruction(performance.now());
    }
  }

  reset(settings?: Settings) {
    if (settings) this.settings = { ...settings };
    this.phase = "playing";
    this.score = 0;
    this.reachedCount = 0;
    this.cannonAngle = -Math.PI / 2;
    this.targetSoldierId = null;
    this.soldiers = [];
    this.projectiles = [];
    this.blasts = [];
    this.muzzleFlash = null;
    this.destructionStartTime = null;
    this.elapsed = 0;
    this.spawnTimer = 0.6;
  }

  tryTarget(pressedKey: string): boolean {
    if (this.phase !== "playing" && this.phase !== "aiming" && this.phase !== "firing") {
      return false;
    }
    if (this.targetSoldierId !== null) return false;
    if (this.projectiles.length > 0) return false;

    const match = this.soldiers.find(
      (s) => s.state === "active" && s.symbolKey === pressedKey
    );
    if (!match) return false;
    this.targetSoldierId = match.id;
    this.phase = "aiming";
    return true;
  }

  update(dt: number, nowMs: number) {
    if (this.phase === "gameOver") {
      this.pruneBlasts(nowMs);
      return;
    }

    if (this.phase === "destroying") {
      this.pruneBlasts(nowMs);
      if (
        this.destructionStartTime !== null &&
        nowMs - this.destructionStartTime >= DESTRUCTION_DURATION_MS
      ) {
        this.phase = "gameOver";
      }
      return;
    }

    this.elapsed += dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.trySpawnSoldier();
      this.spawnTimer = spawnInterval(this.elapsed);
    }

    this.moveSoldiers(dt);
    this.updateCannon(dt, nowMs);
    this.moveProjectiles(dt);
    this.pruneBlasts(nowMs);
    this.updateMuzzleFlash(nowMs);

    if (this.reachedCount >= this.settings.maxReach) {
      this.beginDestruction(nowMs);
    }
  }

  private beginDestruction(nowMs: number) {
    if (this.phase === "destroying" || this.phase === "gameOver") return;
    this.phase = "destroying";
    this.destructionStartTime = nowMs;
    this.targetSoldierId = null;
    this.projectiles = [];
    this.soldiers = this.soldiers.filter((s) => s.state === "piled");
  }

  private trySpawnSoldier() {
    const used = new Set(
      this.soldiers.filter((s) => s.state === "active").map((s) => s.symbolKey)
    );
    const sym = pickSymbol(used);
    if (!sym) return;

    const { gameWidth, gameHeight, centerX, centerY } = this.bounds;
    const spawn = randomEdgeSpawn(gameWidth, gameHeight);
    const speed = this.settings.soldierSpeed * difficultyMultiplier(this.elapsed);
    const { vx, vy } = velocityToward(spawn, centerX, centerY, speed);
    this.soldiers.push({
      id: nextId("s"),
      x: spawn.x,
      y: spawn.y,
      vx,
      vy,
      speed,
      symbol: sym.display,
      symbolKey: sym.key,
      hue: Math.floor(Math.random() * 360),
      spawnTime: this.elapsed,
      state: "active",
      bobOffset: Math.random() * Math.PI * 2,
    });
  }

  private moveSoldiers(dt: number) {
    const { centerX, centerY } = this.bounds;
    for (const s of this.soldiers) {
      if (s.state !== "active") continue;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (
        distance(s.x, s.y, centerX, centerY) <
        CANNON_RADIUS + SOLDIER_RADIUS * 0.6
      ) {
        s.state = "piled";
        s.pileIndex = this.reachedCount;
        this.reachedCount += 1;
        if (this.targetSoldierId === s.id) {
          this.targetSoldierId = null;
          this.phase = "playing";
        }
      }
    }
  }

  private updateCannon(dt: number, nowMs: number) {
    const { centerX, centerY } = this.bounds;
    if (this.targetSoldierId === null) {
      if (this.phase === "aiming") this.phase = "playing";
      return;
    }
    const target = this.soldiers.find((s) => s.id === this.targetSoldierId);
    if (!target || target.state !== "active") {
      this.targetSoldierId = null;
      this.phase = "playing";
      return;
    }
    const desired = angleTo(centerX, centerY, target.x, target.y);
    const maxStep = CANNON_ROTATION_SPEED * dt;
    const { angle, aligned } = stepAngle(this.cannonAngle, desired, maxStep);
    this.cannonAngle = angle;
    if (aligned || Math.abs(angle - desired) <= ALIGNMENT_THRESHOLD) {
      this.fireAt(target, nowMs);
    }
  }

  private fireAt(target: Soldier, nowMs: number) {
    const { centerX, centerY } = this.bounds;
    const muzzleX = centerX + Math.cos(this.cannonAngle) * MUZZLE_OFFSET;
    const muzzleY = centerY + Math.sin(this.cannonAngle) * MUZZLE_OFFSET;
    const dx = target.x - muzzleX;
    const dy = target.y - muzzleY;
    const dist = Math.hypot(dx, dy) || 1;
    this.projectiles.push({
      id: nextId("p"),
      x: muzzleX,
      y: muzzleY,
      targetX: target.x,
      targetY: target.y,
      dirX: dx / dist,
      dirY: dy / dist,
      speed: FIREBALL_SPEED,
      targetSoldierId: target.id,
    });
    this.muzzleFlash = {
      startTime: nowMs,
      duration: MUZZLE_FLASH_DURATION_MS,
    };
    this.targetSoldierId = null;
    this.phase = "firing";
  }

  private moveProjectiles(dt: number) {
    const { gameWidth, gameHeight } = this.bounds;
    const remaining: Projectile[] = [];
    for (const p of this.projectiles) {
      p.x += p.dirX * p.speed * dt;
      p.y += p.dirY * p.speed * dt;

      let hit = false;
      for (const s of this.soldiers) {
        if (s.state !== "active") continue;
        if (distance(p.x, p.y, s.x, s.y) < HIT_THRESHOLD) {
          this.explodeAt(p.x, p.y);
          this.removeSoldier(s.id);
          this.score += 1;
          hit = true;
          break;
        }
      }
      if (hit) continue;

      const margin = 60;
      if (
        p.x < -margin ||
        p.x > gameWidth + margin ||
        p.y < -margin ||
        p.y > gameHeight + margin
      ) {
        continue;
      }
      remaining.push(p);
    }
    this.projectiles = remaining;
    if (this.projectiles.length === 0 && this.phase === "firing") {
      this.phase = "playing";
    }
  }

  private removeSoldier(id: string) {
    this.soldiers = this.soldiers.filter((s) => s.id !== id);
  }

  private explodeAt(x: number, y: number) {
    this.blasts.push({
      id: nextId("b"),
      x,
      y,
      startTime: performance.now(),
      duration: BLAST_DURATION_MS,
    });
  }

  private pruneBlasts(nowMs: number) {
    this.blasts = this.blasts.filter((b) => nowMs - b.startTime < b.duration);
  }

  private updateMuzzleFlash(nowMs: number) {
    if (this.muzzleFlash && nowMs - this.muzzleFlash.startTime > this.muzzleFlash.duration) {
      this.muzzleFlash = null;
    }
  }

  snapshot(): GameSnapshot {
    const destructionProgress =
      this.destructionStartTime !== null
        ? Math.min(
            1,
            (performance.now() - this.destructionStartTime) / DESTRUCTION_DURATION_MS
          )
        : 0;

    return {
      phase: this.phase,
      score: this.score,
      reachedCount: this.reachedCount,
      cannonAngle: this.cannonAngle,
      targetSoldierId: this.targetSoldierId,
      soldiers: this.soldiers,
      projectiles: this.projectiles,
      blasts: this.blasts,
      muzzleFlash: this.muzzleFlash,
      elapsed: this.elapsed,
      destructionStartTime: this.destructionStartTime,
      destructionProgress,
      bounds: this.bounds,
    };
  }
}
