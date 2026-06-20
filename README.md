# ⚡ Neon Space Blaster

![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.1-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-98%20passing-4CAF50?logo=vitest)
![Build](https://img.shields.io/badge/build-passing-4CAF50)
![License](https://img.shields.io/badge/license-MIT-blue)
![Docker](https://img.shields.io/badge/docker-ready-2496ED?logo=docker&logoColor=white)

> **Survive infinite waves of alien fighters — dodge, blast, collect power-ups, and face epic bosses for blazing high scores.**

---

## Problem Statement

Arcade space shooters defined a generation of gaming — Galaga, Space Invaders, R-Type. Their appeal is timeless: pure, escalating tension against waves of enemies with moment-to-moment decisions around positioning, firepower, and resource management. Yet most modern browser games are either too lightweight (no real gameplay depth) or too heavy (massive download, framework dependencies).

**Neon Space Blaster** is a fully self-contained, zero-dependency arcade space shooter that runs in any modern browser with no installation. It captures the addictive feel of classic arcade shooters while adding modern visual polish: neon glow aesthetics, procedurally generated enemy formations, 6 power-up types, boss battles with multi-phase attack patterns, screen shake, and Web Audio API generated sound effects.

The game is built as a pure TypeScript + Canvas 2D application with zero runtime dependencies — just the browser APIs. This makes it lightning-fast to load (~13 KB gzipped), impossible to break from dependency churn, and trivial to host anywhere.

---

## Features

- **Wave-based combat** — Infinite escalating waves with procedurally varied formations (V-shape, grid, diamond, flanking pincer)
- **5 enemy types** — Drone (suicidal), Fighter (skilled shooter), Bomber (tanky area-denial), Stealth (cloaking), Elite (high-value threat)
- **Epic boss battles** — Every 5 waves a multi-phase boss appears with 3 attack patterns: spread, circle burst, and spiral+aimed hybrid
- **6 power-ups** — Triple Shot, Shield, Speed Boost, Bomb, Health Pack, and Laser Beam, each with a timer bar
- **Smart bomb** — Screen-clearing weapon that damages all enemies simultaneously with massive particle explosion
- **Asteroid field** — Procedural asteroids appear from wave 3, splittable into smaller fragments for bonus score
- **Web Audio synthesis** — Every sound effect (shoot, explosion, power-up jingle, boss warning) is synthesized via Web Audio API — no audio files required
- **Screen shake** — Context-sensitive shake intensity: gentle on enemy kills, intense on bomb detonation
- **High score leaderboard** — Top 10 scores persisted in localStorage with wave number, name entry on new record
- **Full mobile support** — Touch controls with drag-to-move and tap-to-fire; automatic canvas scaling for any screen ratio
- **Pause / resume** — Press P or ESC to freeze the game mid-wave

---

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| **TypeScript 5.3** | Application language | Strict typing catches bugs at compile time; zero runtime cost |
| **Vite 5** | Build tool & dev server | Sub-second HMR, native ESM, optimal production bundling |
| **HTML5 Canvas 2D** | Rendering engine | Direct GPU-backed raster API; no WebGL complexity needed for 2D |
| **Web Audio API** | Sound synthesis | No audio file assets; synthesize all SFX procedurally in the browser |
| **Vitest** | Test runner | Native ESM support, Vite integration, fast parallel execution |
| **jsdom** | Test environment | DOM simulation for unit tests without a real browser |
| **Nginx (Alpine)** | Production server | Minimal Docker image (~23 MB), serves static files with gzip + cache headers |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        index.html                                │
│                     (Canvas + loading UI)                        │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                         src/main.ts
                    (resize, init, RAF loop)
                              │
                    ┌─────────▼─────────┐
                    │    Game.ts        │
                    │  (game loop,      │
                    │   state machine,  │
                    │   collision det.) │
                    └──┬──┬──┬──┬──┬───┘
                       │  │  │  │  │
           ┌───────────┘  │  │  │  └────────────────┐
           │              │  │  └──────────┐         │
     Entities         Systems            UI         Utils
   ┌──────────┐    ┌──────────┐    ┌──────────┐  ┌────────┐
   │ Player   │    │ Input    │    │ HUD      │  │ math   │
   │ Enemy    │    │ Audio    │    │ Menu     │  │storage │
   │ Boss     │    │ Wave     │    └──────────┘  └────────┘
   │ Bullet   │    │ StarField│
   │ Particle │    └──────────┘
   │ PowerUp  │
   │ Asteroid │
   └──────────┘

State Machine:
  menu ──[fire]──► playing ──[P/ESC]──► paused ──[P/ESC]──► playing
                      │                                         │
                 [wave clear]                              [lives=0]
                      │                                         │
                 [boss wave]                               gameover
                      │
                  bosswarn ──[2s]──► playing (with boss)
```

---

## Project Structure

```
neon-space-blaster/
├── src/
│   ├── main.ts              # Entry point: canvas sizing, RAF, game init
│   ├── types/
│   │   └── index.ts         # All TypeScript interfaces and union types
│   ├── utils/
│   │   ├── math.ts          # Vector math, collision helpers, easing, random utils
│   │   └── storage.ts       # localStorage high score persistence
│   ├── entities/
│   │   ├── Player.ts        # Player ship: movement, shooting, power-up state
│   │   ├── Enemy.ts         # 5 enemy types with formation/dive AI
│   │   ├── Boss.ts          # Multi-phase boss with 3 attack patterns
│   │   ├── Bullet.ts        # BulletSystem: spawn, move, kill, compact
│   │   ├── Particle.ts      # ParticleSystem: emit, update, render
│   │   ├── PowerUp.ts       # 6 power-up types with weighted random drop
│   │   └── Asteroid.ts      # Splittable asteroids with procedural shapes
│   ├── systems/
│   │   ├── InputSystem.ts   # Keyboard, mouse, touch unified input abstraction
│   │   ├── AudioSystem.ts   # Web Audio API sound synthesis
│   │   ├── WaveSystem.ts    # Formation generation, wave progression logic
│   │   └── StarField.ts     # Parallax scrolling star background
│   ├── game/
│   │   └── Game.ts          # Main game loop, state machine, collision detection
│   └── ui/
│       ├── HUD.ts           # Score, lives, power-up bars, wave announce overlay
│       └── Menu.ts          # Main menu, pause screen, game over, name entry
├── tests/
│   ├── math.test.ts         # 31 tests: all vector math and geometry utils
│   ├── player.test.ts       # 22 tests: movement, power-ups, shooting, damage
│   ├── bullet.test.ts       # 11 tests: spawn, movement, collision, cleanup
│   ├── enemy.test.ts        # 10 tests: types, damage, AI behaviors
│   ├── wave.test.ts         # 10 tests: wave progression, formations, scaling
│   ├── storage.test.ts      # 8 tests: score persistence, sorting, formatting
│   └── powerup.test.ts      # 6 tests: types, drop rates, lifecycle
├── index.html               # Single-page shell with loading screen
├── Dockerfile               # Multi-stage: deps → build → nginx:alpine
├── docker-compose.yml       # Production: port 3000 → nginx
├── docker-compose.dev.yml   # Development: hot reload on port 3000
├── nginx.conf               # Gzip, cache headers, SPA routing
├── vite.config.ts           # Build config, path aliases
├── vitest.config.ts         # Test config with jsdom environment
├── tsconfig.json            # Strict TypeScript configuration
├── .eslintrc.cjs            # ESLint with TypeScript strict rules
├── .prettierrc              # Code formatting rules
└── .env.example             # Environment variable documentation
```

---

## Quick Start (Docker)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-06-20-neon-space-blaster.git
cd project-2026-06-20-neon-space-blaster
docker-compose up -d
```

Open → **http://localhost:3000**

---

## Local Development Setup

### Prerequisites
- Node.js 20+
- npm 9+

### Install

```bash
git clone https://github.com/AgastyaTeja1/project-2026-06-20-neon-space-blaster.git
cd project-2026-06-20-neon-space-blaster
npm install
```

### Configure

```bash
cp .env.example .env
# No actual configuration needed — the game is fully client-side
```

### Run

```bash
npm run dev
# Open http://localhost:3000
```

### Test

```bash
npm test
# 98 tests across 7 suites, ~4 seconds
```

### Build

```bash
npm run build
# Output in dist/ (~45 KB JS, 13 KB gzipped)
```

### Lint

```bash
npm run lint
npm run format
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_APP_TITLE` | No | `Neon Space Blaster` | Browser tab title | `My Space Game` |

No server-side environment variables required. All game state is stored in browser `localStorage`.

---

## Game Controls

| Action | Keyboard | Mouse | Touch |
|---|---|---|---|
| Move | WASD / Arrow Keys | Move mouse | Drag finger |
| Fire | Space / Z / Enter | Left Click | Tap anywhere |
| Bomb | X / Shift | Right Click | Two-finger tap |
| Pause | P / Escape | — | — |

---

## Game Systems

### Enemy AI

Enemies spawn off-screen and follow a three-phase state machine:
1. **Entry** — Fly down at fixed speed to formation position
2. **Formation** — Hold formation while weaving side-to-side; formation drifts down slowly
3. **Dive** — After a timeout or reaching the bottom, dive toward the player

Enemy type properties:

| Type | Health | Speed | Score | Shoots | Special |
|---|---|---|---|---|---|
| Drone | 1 | 1.5 | 100 | Never | Suicidal ram |
| Fighter | 2 | 2.0 | 200 | 2.5s | Balanced |
| Bomber | 4 | 1.0 | 300 | 1.8s | Tanky + spread |
| Stealth | 2 | 2.8 | 400 | 3.0s | Cloaks in formation |
| Elite | 6 | 2.2 | 600 | 1.2s | Fast firing hexagon |

### Boss System

Bosses appear every 5 waves and have 3 progressive phases triggered by health thresholds:

| Phase | HP Threshold | Bullet Pattern | Speed |
|---|---|---|---|
| Phase 1 | 100% → 70% | 5-way spread | 1.5× |
| Phase 2 | 70% → 40% | 12-bullet ring | 2.0× |
| Phase 3 | 40% → 0% | Spiral + aimed | 2.5× |

Boss health scales: `30 + bossIndex × 20` HP (Boss 1 = 30 HP, Boss 2 = 50 HP, Boss 3 = 70 HP...)

### Wave Formations

| Wave | Formation |
|---|---|
| 1 | V-shape (5 drones) |
| 2 | 4×2 Grid (drones) |
| 3 | V + V (drones + fighters) |
| 4 | Diamond (9 enemies) |
| 5, 10, 15… | Boss wave |
| 6+ | Difficulty-scaled mixed formations |

### Power-Up System

Power-ups drop from killed enemies with a base 20% chance (+1% per wave, capped at 35%).

| Power-Up | Duration | Effect |
|---|---|---|
| Triple Shot | 8s | Fires 3 simultaneous bullets |
| Shield | 8s | Absorbs one hit completely |
| Speed Boost | 8s | Increases movement speed 56% |
| Smart Bomb | Instant | +1 bomb charge (max 5) |
| Health Pack | Instant | +1 HP (max 3) |
| Laser Beam | 8s | Wide, high-damage shots; 2× faster fire rate |

---

## API Documentation

This is a client-side-only game with no HTTP API. The only external interface is `localStorage`.

### localStorage API

**Key:** `nsb_highscores`

**Format:**
```json
[
  {
    "name": "PILOT",
    "score": 12450,
    "wave": 7,
    "date": "2026-06-20"
  }
]
```

**Operations:**

| Function | Signature | Description |
|---|---|---|
| `getHighScores()` | `() => ScoreEntry[]` | Returns sorted top-10 scores |
| `saveScore(entry)` | `(ScoreEntry) => ScoreEntry[]` | Saves score, returns updated leaderboard |
| `isHighScore(score)` | `(number) => boolean` | Whether score qualifies for leaderboard |
| `formatScore(score)` | `(number) => string` | Zero-pads to 7 digits |

---

## Design System

### Color Palette

| Role | Color | Usage |
|---|---|---|
| Primary Cyan | `#00f5ff` | Player ship, UI accents, score |
| Alert Red | `#ff4444` | Enemy bullets, health display |
| Boss Orange | `#ff4400` | Boss enemies, warning messages |
| Power Yellow | `#ffff00` | Score popups, high score text |
| Stealth Green | `#00ff88` | Speed power-up, stealth enemies |
| Laser Magenta | `#ff00ff` | Laser beam, power-up indicator |
| Space Dark | `#0a0a1a` | Background base color |

### Visual Effects Implemented

1. **Neon Glow** — Every element uses `ctx.shadowBlur` + `ctx.shadowColor` to create neon bloom effects. Glow intensity pulses with `Math.sin(time)` for living, breathing visuals.

2. **Particle System** — A pooled `ParticleSystem` with configurable count, speed, lifetime, gravity, and color. Used for: explosion debris, thrust trails, bullet trail fade, power-up collection sparkles.

3. **Screen Shake** — Intensity-controlled screen shake via canvas translate offset using `Math.random() * intensity` per axis, decaying over time at 8× rate. Triggered by bombs (1.5×), player damage (0.8×), boss death (2.5×).

4. **Ship Tilt** — Player ship tilts up to ±15° when moving horizontally, lerped at 15% per frame for organic motion feel.

5. **Engine Glow Animation** — Engine nozzles pulse with `0.7 + Math.sin(time * 20) * 0.3` alpha, creating a realistic engine fire effect.

6. **Enemy Flash** — Enemies flash white for 0.1 seconds when hit, giving clear damage feedback without stopping gameplay.

7. **Star Parallax** — 180 stars at 3 speed tiers scroll at different rates to create depth perception in the scrolling field.

8. **Boss Phase Rings** — Decorative orbital rings appear at health thresholds, visually communicating boss phase transitions.

---

## Performance

### Rendering Optimizations
- **Object pooling** — `BulletSystem` uses an array compacted only when dead-ratio exceeds 30%
- **Selective shadow blur** — `shadowBlur` reset to 0 between draw calls to avoid GPU state switches
- **Canvas `save()`/`restore()`** — Each entity manages its own context state to prevent bleed
- **RAF-bounded delta time** — `dt` clamped to 50ms max to prevent physics tunneling on tab switch

### Bundle Size
- **Total JS:** 44.9 KB (12.9 KB gzipped)
- **Zero runtime dependencies** — no React, no Three.js, no physics engine
- **No audio assets** — all sound effects synthesized via Web Audio API

### Target Performance
- 60 FPS on any device with a modern browser (2018+)
- Mobile-optimized: touch events, canvas scaling, no hover-dependent gameplay

---

## Security

| Concern | Mitigation |
|---|---|
| Score tampering | Scores are client-side (localStorage) — no backend to attack. Cheating only affects oneself. |
| Canvas injection | No user-supplied HTML is rendered; only numeric/string data from `localStorage` is displayed via Canvas text API |
| Input sanitization | Player name entry strips non-alphanumeric characters via `.replace(/[^A-Z0-9]/g, '')` |
| Content Security | Nginx headers: `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection` |
| Dependency exposure | Zero runtime NPM dependencies in the final bundle |

---

## Deployment

### Docker (Recommended)

```bash
docker-compose up -d   # Production build on port 3000
```

### Railway

```bash
railway init
railway up
```

Railway auto-detects the Dockerfile.

### Fly.io

```toml
# fly.toml
app = "neon-space-blaster"
[build]
  dockerfile = "Dockerfile"
[[services]]
  internal_port = 80
  [[services.ports]]
    port = 443
    handlers = ["tls", "http"]
```

```bash
fly launch
fly deploy
```

### Vercel / Netlify (Static)

```bash
npm run build
# Upload the dist/ folder to Vercel, Netlify, or any static host
```

### VPS (nginx)

```bash
npm run build
scp -r dist/* user@server:/var/www/neon-space-blaster/
# Configure nginx to serve /var/www/neon-space-blaster/
```

---

## Known Limitations

1. **No multiplayer** — Local single-player only; adding multiplayer would require a WebSocket server
2. **No save states** — Progress is not saved between browser sessions (only high scores)
3. **No mobile haptics** — Web Vibration API not implemented for damage feedback
4. **Audio requires user interaction** — Web Audio context must be unlocked by a tap/click first (browser requirement)
5. **No fullscreen API** — Game scales to fill viewport but doesn't use the Fullscreen API
6. **localStorage-only scores** — Clearing browser data clears high scores

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/new-enemy-type`
3. Follow TypeScript strict mode — no `any`, no unused variables
4. Add tests for new game logic in `tests/`
5. Ensure `npm run build` and `npm test` both pass
6. Open a Pull Request with a clear description of the change

### Coding Standards
- TypeScript strict mode (`noImplicitAny`, `noUnusedLocals`, `exactOptionalPropertyTypes`)
- All exported functions have explicit return types
- Entity classes are self-contained (update + render) following a simple ECS-lite pattern
- No global mutable state outside of `Game.ts`

---

## License

MIT © 2026 Daily Project Builder
