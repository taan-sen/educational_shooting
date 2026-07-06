# Cannon Defense — Game Specification & Development Guide

> **Purpose:** This document is the single source of truth for how the Cannon Defense browser game works, how it is built, and how to extend or rebuild it. Any developer or AI agent should be able to implement the full game from this file alone.

---

## 1. Game Overview

**Cannon Defense** is a fast-paced, keyboard-driven browser game. A large cannon sits at the center of the screen. Soldiers continuously spawn at random positions along the viewport edge and march toward the cannon. Each soldier carries a **symbol** above their head (a keyboard character). The player presses the matching key to command the cannon to rotate, fire a fireball, and destroy that soldier.

If too many soldiers reach the cannon before being destroyed, they pile up and **destroy the gun** — game over.

| Attribute | Value |
|---|---|
| Genre | Arcade / typing defense |
| Platform | Desktop browser (keyboard required) |
| Rendering | SVG (hand-crafted components) |
| Stack | React 18, Vite 5, TypeScript |
| Backend | None — 100% client-side |
| Deployment | GitHub Pages, GitLab CI → Azure Container Apps (nginx) |

---

## 2. How to Play

1. Soldiers appear at the **edge of the screen** and walk toward the **center cannon**.
2. Each soldier has a **symbol floating above their head** (letter, digit, or punctuation).
3. Press the **matching keyboard key** to target that soldier.
4. The cannon **smoothly rotates** toward the soldier, then **automatically fires** a fireball when aligned.
5. The fireball travels to the soldier; on impact a **blast animation** plays and the soldier disappears. **+1 score**.
6. If **N soldiers** (default 5) reach the cannon without being killed, they pile up and **destroy the gun** — a **2.5 second kick-and-break animation** plays, then **game over**.
7. Difficulty **increases over time** — soldiers spawn faster and move faster.
8. Open the **settings gear** (top-left) to adjust soldier speed and the defeat threshold.

---

## 3. Confirmed Design Rules

These decisions were made during planning and must not be changed without explicit approval:

| Rule | Detail |
|---|---|
| **Unique symbols** | No two soldiers on screen may share the same symbol at the same time |
| **Letter case** | Letters display in random upper or lower case; keypress is **case-insensitive** (`a` matches `A` and vice versa) |
| **Symbol pool** | `A–Z`, `0–9`, `.` `,` `[` `]` `\` (39 characters total) |
| **Cannon aiming** | Smooth rotation toward target; auto-fire when barrel is within **~3°** of target |
| **One shot chain** | Only one aim/fire sequence active at a time; ignore new keypresses while rotating or projectile in flight |
| **Scoring** | Score = number of soldiers destroyed |
| **Defeat** | When `reachedCount >= maxReach` (default 5, configurable 3–10) |
| **Defeat animation** | 2.5s `destroying` phase: piled soldiers kick cannon, cracks appear, barrel breaks, smoke — then game-over overlay |
| **Game over UX** | Full-screen overlay after destruction animation: "Gun Destroyed!", final score, **Restart** button |
| **Soldier size** | Body rendered at **1.5×** base scale (`SOLDIER_SCALE`); symbol pill/font at **2×** (28px) |
| **Progression** | Spawn interval decreases and speed multiplier increases over elapsed time |
| **Responsive** | Play area **fills entire viewport** — dynamic aspect-ratio bounds, no side letterboxing on widescreen |
| **Settings persist** | Soldier speed and max reach saved to `localStorage` |
| **Touch UI** | No on-screen touch keyboard (desktop keyboard primary) |

---

## 4. Game Flow (State Machine)

```mermaid
stateDiagram-v2
  [*] --> Playing: Start / Restart
  Playing --> Aiming: Matching key pressed
  Aiming --> Firing: Cannon aligned within 3deg
  Firing --> Playing: Fireball hits soldier
  Firing --> Playing: Fireball misses or leaves screen
  Playing --> Destroying: reachedCount >= maxReach
  Destroying --> GameOver: After 2.5s animation
  GameOver --> Playing: Restart clicked
```

### Phases

| Phase | Description |
|---|---|
| `playing` | Soldiers spawn and move; player can press keys |
| `aiming` | Cannon rotating toward targeted soldier; new keys ignored |
| `firing` | Fireball in flight toward target position at fire time |
| `destroying` | Defeat triggered; kick/break animation plays for 2.5s; input disabled; spawning stopped |
| `gameOver` | Gun destroyed; overlay shown; game frozen |

---

## 5. Entity Definitions

### 5.1 Cannon

- **Position:** Always at viewport center `(centerX, centerY)`.
- **Rotation:** Angle in radians, 0 = pointing right. Rotates with capped angular velocity toward target.
- **Visual:** SVG component with platform base + rotating barrel group. Brief muzzle flash SVG overlay on fire.
- **Hit radius:** Used for "soldier reached center" detection (~60–80 game units).

### 5.2 Soldier (active)

```typescript
interface Soldier {
  id: string;           // uuid
  x: number;            // game-space position
  y: number;
  symbol: string;       // display character (random case for letters)
  symbolKey: string;    // normalized key for matching (lowercase for letters)
  speed: number;        // px/s in game-space
  vx: number;           // velocity components (precomputed)
  vy: number;
  state: 'active' | 'piled';
  pileIndex?: number;
  hue: number;
  bobOffset: number;
}
```

- **Spawn:** Random point on **rectangular viewport perimeter** (uniform along total perimeter length; uses dynamic `gameWidth` × `gameHeight`).
- **Movement:** `x += vx * dt`, `y += vy * dt` where velocity points toward center, magnitude = `baseSpeed × difficultyMultiplier`.
- **Reached center:** When `distance(soldier, center) < cannonRadius + soldierRadius` → transition to `piled`, increment `reachedCount`.

### 5.3 Soldier (piled)

- No longer moves.
- Rendered at a fixed angle around cannon base (evenly distributed: `angle = (index / maxReach) × 2π`).
- Visually smaller, semi-transparent, tilted — encroaching pile effect.

### 5.4 Fireball (projectile)

```typescript
interface Projectile {
  id: string;
  x: number;
  y: number;
  targetX: number;      // position at fire time
  targetY: number;
  dirX: number;
  dirY: number;
  speed: number;        // 900 game units/s
  targetSoldierId: string;
}
```

- Travels in straight line from muzzle toward `(targetX, targetY)`.
- **Hit:** `distance(projectile, soldier) < hitThreshold` → spawn blast, remove soldier, `score++`, return to `playing`.
- **Miss:** Projectile leaves viewport bounds → remove, return to `playing`.

### 5.5 Blast Effect

```typescript
interface Blast {
  id: string;
  x: number;
  y: number;
  startTime: number;    // performance.now()
  duration: number;     // ~400ms
}
```

- SVG expanding ring + radial shards.
- Removed when `now - startTime > duration` (~420ms).

### 5.6 Gun Destruction Sequence

Triggered when `reachedCount >= maxReach`. Engine enters `destroying` phase for `DESTRUCTION_DURATION_MS` (2500ms) before `gameOver`.

| Timeline | Visual |
|---|---|
| 0–0.5s | Piled soldiers kick cannon in staggered waves (leg swing + lunge) |
| 0.25–0.6s | Cracks spread across cannon base; impact sparks |
| 0.45–0.8s | Barrel tilts and drops; muzzle piece breaks off |
| 0.6–1.0s | Smoke rises; cannon sits broken |
| After 2.5s | Game-over overlay appears |

Rendered by `CannonDestruction.tsx`. Active soldiers are cleared; only piled soldiers remain for the animation. Keyboard input disabled during this phase.

```typescript
export type GamePhase = 'playing' | 'aiming' | 'firing' | 'destroying' | 'gameOver';

interface GameSnapshot {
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
  destructionProgress: number;   // 0–1 during destroying phase
  bounds: GameBounds;            // dynamic viewport-sized coordinate space
}
```

---

## 6. Symbol System

### Pool (39 characters)

```
A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
0 1 2 3 4 5 6 7 8 9
. , [ ] \
```

### Assignment algorithm

1. Collect `usedKeys` from all active soldiers' `symbolKey`.
2. `available = pool.filter(s => !usedKeys.includes(normalize(s)))`.
3. If `available` is empty, skip spawn this tick.
4. Pick random from `available`.
5. For letters: display with `Math.random() < 0.5 ? upper : lower`; store `symbolKey = lower`.

### Matching algorithm

```typescript
function normalizeKey(key: string): string {
  return key.length === 1 && /[a-zA-Z]/.test(key) ? key.toLowerCase() : key;
}

function findSoldierByKey(soldiers: Soldier[], pressedKey: string): Soldier | null {
  const normalized = normalizeKey(pressedKey);
  return soldiers.find(s => s.state === 'active' && s.symbolKey === normalized) ?? null;
}
```

### Special key handling

| Key | `event.key` value | Notes |
|---|---|---|
| `.` | `.` | Direct match |
| `,` | `,` | Direct match |
| `[` | `[` or `BracketLeft` | Map both |
| `]` | `]` or `BracketRight` | Map both |
| `\` | `\` or `Backslash` | Map both |

---

## 7. Difficulty Scaling

```typescript
// Elapsed seconds since game start (or restart)
const multiplier = Math.min(1 + elapsedSeconds * 0.025, 2.6);  // cap at 2.6×

// Spawn interval (seconds)
const baseInterval = 2.2;
const minInterval = 0.55;
const interval = Math.max(minInterval, baseInterval / multiplier);

// Soldier speed
const speed = settings.soldierSpeed * multiplier;
```

Difficulty resets on restart. Settings `soldierSpeed` is the base before multiplier.

---

## 8. Settings

| Setting | UI Control | Range | Default | Storage key |
|---|---|---|---|---|
| Soldier speed | Slider | 40 – 200 px/s | 80 | `cannon-defense-speed` |
| Max reach (defeat threshold) | Slider | 3 – 10 | 5 | `cannon-defense-max-reach` |

- Gear icon: **top-left corner**.
- While settings panel is open: **keyboard input disabled** for gameplay.
- Speed changes apply to **newly spawned** soldiers only.
- Max reach changes apply **immediately** to defeat check.

---

## 9. UI Layout

```
┌─────────────────────────────────────────────────────┐
│ [⚙ Settings]                    Score: 12  Threat: 2/5 │
│                                                     │
│              S(a)                                     │
│                         S(k)                        │
│                                                     │
│         S(3)      ╔═══════════╗      S(])            │
│                   ║   CANNON  ║                     │
│                   ╚═══════════╝                     │
│                                                     │
│     S(B)                              S(,)          │
│                                                     │
└─────────────────────────────────────────────────────┘
```

- **HUD** (top area): Score (kills), Threat (`reached / maxReach`).
- **GameBoard**: Full-viewport SVG with **dynamic `viewBox`** matching screen aspect ratio; all game entities rendered inside.
- **GameOverOverlay**: Centered modal over dimmed game; appears **after** destruction animation completes.

---

## 10. SVG Component Specifications

### `Cannon.tsx`

- **Position:** Receives `centerX`, `centerY` from dynamic bounds (not a fixed constant).
- **Size:** ~120×120 game units at center.
- **Structure:**
  - `<g id="cannon-base">` — fixed, non-rotating platform (stone/metal gradient, rivets).
  - `<g id="cannon-barrel" transform="rotate(angle, cx, cy)">` — barrel tube, reinforcement rings, flared muzzle.
- **Colors:** Dark steel `#4a5568`, highlights `#a0aec0`, accents `#2d3748`.
- **Muzzle flash:** `<circle>` with radial gradient, visible for ~100ms on fire.

### `Soldier.tsx`

- **Body size:** **1.5×** base scale via `SOLDIER_SCALE` transform on figure group.
- **Symbol size:** **2×** original — 28px font (`SYMBOL_FONT_SIZE`), 52×44 pill badge.
- **Structure:**
  - Helmet (rounded rect or path)
  - Head, torso, legs (simple but recognizable humanoid silhouette)
  - `<text>` symbol above helmet inside a rounded pill `<rect>` background
- **Animation:** Subtle leg sway via `sin(time * 8) * 2` degrees on leg groups.
- **Colors:** Random hue per soldier (HSL: `h=random(0,360), s=60%, l=45%`).

### `Fireball.tsx`

- **Size:** 16px radius core + glow filter.
- **Filter:** `feGaussianBlur` stdDeviation=4 for glow.
- **Gradient:** `#fff7ae` → `#ff6b35` → `#c0392b`.

### `BlastEffect.tsx`

- Duration: 400ms.
- Frame 0: scale 0.2, opacity 1.
- Frame end: scale 2.0, opacity 0.
- 8–12 `<line>` shards radiating from center + expanding `<circle>` ring.

### `PiledSoldiers.tsx`

- Renders all `state === 'piled'` soldiers (hidden during `destroying` phase — `CannonDestruction` takes over).
- Position: `centerX + cos(angle) * pileRadius`, same for Y.
- `transform="rotate(angle + 90)"` — facing cannon.
- `opacity: 0.75`, `scale: SOLDIER_SCALE * 0.85`.

### `CannonDestruction.tsx`

- Renders only during `destroying` phase.
- Broken cannon with shake, cracks, tilting barrel, smoke, and kicking piled soldiers.
- Driven by `destructionProgress` (0–1) from engine snapshot.
- Receives `centerX`, `centerY`, `cannonAngle`, piled soldiers list.

---

## 11. Technical Architecture

### Why React + refs for game state?

Game entities update 60 times per second. Storing them in `useRef` (mutable engine object) avoids React reconciliation on every entity every frame. A single `tick` state integer increments each frame to trigger re-render.

```typescript
// Pattern
const engineRef = useRef<GameEngine>(new GameEngine());
const [, setTick] = useState(0);

useGameLoop((dt) => {
  engineRef.current.update(dt);
  setTick(t => t + 1);
});
```

### Game coordinate system

The play area **fills the entire browser viewport** with no side letterboxing on widescreen displays.

- **Base unit:** `GAME_BASE = 1000` on the shorter viewport axis.
- **Dynamic bounds** computed from viewport aspect ratio via `boundsFromViewport()`:

```typescript
// src/game/bounds.ts
const aspect = viewportWidth / viewportHeight;
const gameHeight = aspect >= 1 ? GAME_BASE : GAME_BASE / aspect;
const gameWidth  = aspect >= 1 ? GAME_BASE * aspect : GAME_BASE;
// centerX = gameWidth / 2, centerY = gameHeight / 2
```

- Example: 1920×1080 screen → game space **1778 × 1000**; cannon at **(889, 500)**.
- SVG `viewBox="0 0 {gameWidth} {gameHeight}"` with `preserveAspectRatio="xMidYMid meet"` — fills viewport exactly because aspect ratios match.
- `useGameBounds` hook listens to `window.resize` and calls `engine.setBounds()` on change.
- Soldiers spawn along the **full rectangular perimeter**, not a square.

### Key files and responsibilities

| File | Responsibility |
|---|---|
| `src/game/engine.ts` | `GameEngine` class: update loop, state machine, spawn timer, destruction phase |
| `src/game/bounds.ts` | `boundsFromViewport()`, `GameBounds` type |
| `src/game/symbols.ts` | Pool, normalize, assign, match |
| `src/game/spawning.ts` | Rectangular perimeter spawn point math |
| `src/game/physics.ts` | Movement, hit detection, reach detection |
| `src/game/difficulty.ts` | Multiplier and interval calculations |
| `src/game/constants.ts` | All magic numbers in one place |
| `src/hooks/useGameLoop.ts` | `requestAnimationFrame` with delta time |
| `src/hooks/useGameBounds.ts` | Viewport resize → dynamic game bounds |
| `src/hooks/useKeyboard.ts` | `keydown` listener, repeat guard, settings/destroying guard |
| `src/hooks/useSettings.ts` | Read/write localStorage |
| `src/components/GameBoard.tsx` | SVG root with dynamic viewBox, renders all entities |
| `src/components/CannonDestruction.tsx` | Gun defeat kick/break animation |

---

## 12. Project Structure

```
flash/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── gameplan.md                 ← this file
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── components/
│   │   ├── GameBoard.tsx
│   │   ├── Cannon.tsx
│   │   ├── Soldier.tsx
│   │   ├── Fireball.tsx
│   │   ├── BlastEffect.tsx
│   │   ├── PiledSoldiers.tsx
│   │   ├── CannonDestruction.tsx
│   │   ├── HUD.tsx
│   │   ├── SettingsPanel.tsx
│   │   └── GameOverOverlay.tsx
│   ├── hooks/
│   │   ├── useGameLoop.ts
│   │   ├── useGameBounds.ts
│   │   ├── useKeyboard.ts
│   │   └── useSettings.ts
│   ├── game/
│   │   ├── engine.ts
│   │   ├── bounds.ts
│   │   ├── types.ts
│   │   ├── symbols.ts
│   │   ├── spawning.ts
│   │   ├── physics.ts
│   │   ├── difficulty.ts
│   │   └── constants.ts
│   └── styles/
│       └── global.css
├── docker/
│   └── Dockerfile              ← multi-stage: node build → nginx
├── .gitlab-ci.yml
└── README.md
```

---

## 13. Build & Deployment

### Local development

```bash
npm install
npm run dev        # http://localhost:5173
```

### Production build

```bash
npm run build      # outputs to dist/
npm run preview    # local preview of production build
```

### GitHub Pages

`vite.config.ts`:

```typescript
export default defineConfig({
  base: '/flash/',   // replace with your GitHub repo name
  plugins: [react()],
});
```

Deploy `dist/` to `gh-pages` branch or via GitHub Actions.

### GitLab / Azure (existing hackathon pipeline)

Multi-stage `docker/Dockerfile`:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

GitLab CI builds and pushes the Docker image tagged with **commit SHA** (`IMAGE_TAG`), then deploys via ARM template with `imageTag` parameter and `revisionSuffix` so Azure Container Apps always pulls the new image and creates a fresh revision.

---

## 14. Implementation Status

All core phases are **implemented**:

1. Scaffold — Vite + React + TS, GameBoard SVG, dark background
2. SVG assets — Cannon, Soldier, Fireball, Blast, PiledSoldiers, CannonDestruction
3. Game engine — `GameEngine`, `useGameLoop`, spawn + move soldiers
4. Symbols — Unique assignment, random case display
5. Keyboard + combat — Key match → aim → fire → hit → blast → score
6. Reach + pile-up — Soldiers reaching center, pile visual, threat counter
7. Gun destruction — 2.5s kick/break animation before game-over overlay
8. Settings — Panel, sliders, localStorage persistence
9. Difficulty — Escalating spawn rate and speed
10. Responsive viewport — Dynamic aspect-ratio bounds, full-screen play area
11. Deploy — Multi-stage Dockerfile, GitLab CI with unique image tags

---

## 15. Edge Cases & Expected Behavior

| Scenario | Expected behavior |
|---|---|
| Browser resized mid-game | `useGameBounds` recalculates `gameWidth`/`gameHeight`; SVG viewBox updates; play area fills viewport |
| Widescreen display | No side letterboxing — arena stretches to full width |
| Key held down (`event.repeat`) | Ignored while aiming or projectile active |
| Key pressed with no matching soldier | No action |
| Key pressed while settings open | Ignored |
| Key pressed during destroying phase | Ignored |
| All 39 symbols on screen simultaneously | Spawn paused until a soldier is killed |
| Soldier killed while fireball in flight | Fireball still resolves; if soldier gone, treat as miss |
| maxReach lowered below current reachedCount | Immediate destruction animation if `reached >= newMax` |
| Page reload | Settings restored from localStorage; game starts fresh |

---

## 16. Constants Reference

```typescript
// src/game/constants.ts
export const GAME_BASE = 1000;

export const CANNON_RADIUS = 70;
export const SOLDIER_SCALE = 1.5;
export const SOLDIER_RADIUS = 22 * SOLDIER_SCALE;   // 33
export const HIT_THRESHOLD = 28 * SOLDIER_SCALE;    // 42
export const SYMBOL_FONT_SIZE = 28;

export const CANNON_ROTATION_SPEED = 6;           // radians per second
export const ALIGNMENT_THRESHOLD = 0.05;          // radians (~3°)
export const FIREBALL_SPEED = 900;                // game units per second
export const MUZZLE_OFFSET = 90;

export const SPAWN_INTERVAL_BASE = 2.2;         // seconds
export const SPAWN_INTERVAL_MIN = 0.55;         // seconds
export const DIFFICULTY_RATE = 0.025;           // multiplier growth per second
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
```

```typescript
// src/game/bounds.ts — computed at runtime from viewport
export interface GameBounds {
  gameWidth: number;
  gameHeight: number;
  centerX: number;
  centerY: number;
}
```

---

## 17. Out of Scope (v1)

- On-screen virtual keyboard / touch controls
- Sound effects and music
- Multiplayer or leaderboard API
- Mobile-first UX without physical keyboard
- Power-ups, wave breaks, or boss enemies

---

## 18. Testing Checklist

- [ ] `npm run dev` — game loads, soldiers spawn and walk toward center
- [ ] Play area fills entire viewport on widescreen (no side gaps)
- [ ] No duplicate symbols visible at any time
- [ ] Pressing `a` destroys soldier showing `A` or `a`
- [ ] Special keys `.` `,` `[` `]` `\` work correctly
- [ ] Cannon rotates smoothly (not instant snap) then fires
- [ ] Blast animation plays; soldier removed; score increments
- [ ] Soldiers reaching center pile up visually; threat counter updates
- [ ] Gun destruction animation plays for ~2.5s before game-over overlay
- [ ] Game over at configured max reach; restart resets everything
- [ ] Settings persist after page reload
- [ ] Browser resize keeps game playable and fills viewport
- [ ] Soldiers are visibly larger (1.5× body, 2× symbol text)
- [ ] `npm run build` succeeds with zero TypeScript errors
- [ ] Docker build serves game correctly on port 80
- [ ] GitHub Pages serves assets with correct base path (no 404 on JS/CSS)
- [ ] GitLab CI deploys with unique commit-SHA image tag

---

## 19. Glossary

| Term | Meaning |
|---|---|
| **Symbol** | Character displayed above a soldier's head |
| **Symbol key** | Normalized form used for keyboard matching |
| **Piled** | Soldier state after reaching the cannon alive |
| **Destroying** | 2.5s defeat animation phase before game-over overlay |
| **Threat** | Ratio of piled soldiers to max reach |
| **Game space** | Dynamic coordinate system sized to viewport aspect ratio (`GAME_BASE` = 1000 on shorter axis) |
| **Game bounds** | `{ gameWidth, gameHeight, centerX, centerY }` from `boundsFromViewport()` |
| **Multiplier** | Time-based difficulty factor applied to speed and spawn rate |
| **Shot chain** | Aim → fire → resolve sequence; only one at a time |
