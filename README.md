# Cannon Defense

A fast-paced, keyboard-driven browser defense game. Soldiers march toward a cannon at the center of the screen, each carrying a symbol above their head. Press the matching key to aim, fire, and destroy them before they pile up and break your gun.

**Play live:** [https://taan-sen.github.io/educational_shooting/](https://taan-sen.github.io/educational_shooting/)

## How to Play

1. Soldiers spawn at the **edge of the screen** and walk toward the **cannon in the center**.
2. Each soldier displays a **symbol** above their head — a letter, digit, or punctuation mark.
3. Press the **matching keyboard key** to target that soldier.
4. The cannon **rotates** toward the soldier and **automatically fires** when aligned.
5. A hit destroys the soldier and adds **+1 to your score**.
6. If too many soldiers reach the cannon (default **5**), they pile up and **destroy the gun** — game over.
7. Difficulty increases over time: soldiers spawn faster and move faster.

### Tips

- Letter matching is **case-insensitive** (`a` matches `A`).
- Only **one aim/fire sequence** runs at a time; new keypresses are ignored while the cannon is rotating or a fireball is in flight.
- Watch the **Threat** meter in the HUD — it shows how many soldiers have reached the cannon.
- Open the **settings gear** (top-left) to adjust soldier speed and the defeat threshold (3–10 soldiers).

### Controls

| Input | Action |
|-------|--------|
| Keyboard keys | Target and fire at the soldier with the matching symbol |
| Settings (gear icon) | Change soldier speed and max soldiers before defeat |
| Restart | Start a new game after game over |

> **Note:** A physical keyboard is required. The game is designed for desktop browsers.

## Tech Stack

| Layer | Technology |
|-------|------------|
| UI framework | [React](https://react.dev/) 18 |
| Build tool | [Vite](https://vitejs.dev/) 5 |
| Language | TypeScript |
| Rendering | SVG components |
| Backend | None — 100% client-side |
| Hosting | GitHub Pages |

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm (included with Node.js)

## Build and Run

### Install dependencies

```bash
npm ci
```

### Development server

Runs locally at `http://localhost:5173` with hot reload:

```bash
npm run dev
```

### Production build

Outputs static files to the `dist/` folder:

```bash
npm run build
```

### Preview production build

Serve the built app locally at `http://localhost:4173`:

```bash
npm run preview
```

## Deployment

The project is configured for GitHub Pages at `/educational_shooting/`. Pushes to `main` trigger the [Deploy to GitHub Pages](.github/workflows/deploy.yml) workflow, which builds and publishes the site automatically.

To enable deployment in a new fork:

1. Go to **Settings → Pages** in the GitHub repository.
2. Set **Source** to **GitHub Actions**.

## Project Structure

```
src/
  components/   # SVG game entities (cannon, soldiers, effects, HUD)
  game/         # Engine, physics, spawning, difficulty
  hooks/        # Game loop, keyboard input, settings
  styles/       # Global CSS
```

For full game design and architecture details, see [gameplan.md](gameplan.md).

## License

This project is provided as-is for educational purposes.
