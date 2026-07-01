# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # install dependencies
npm run dev:all    # start both Vite (port 3000) and Express API (port 3001)
npm run dev        # Vite only (no backend — auth/scores won't work)
npm run build      # production build → ./build/
```

There is no lint command and no test suite configured.

## Architecture

This is a React + TypeScript app (Vite) with a Node.js/Express backend for auth and score storage.

**Frontend** (`src/App.tsx`): All game logic and UI in a single component. Shows an auth screen (`authMode === 'auth'`) on startup (sign up / sign in / guest), then the game screen (`authMode === 'game'`). On game end, saves the score to the backend if signed in and shows score history.

**Backend** (`server/`): Express server on port 3001. Uses `better-sqlite3` for a local SQLite database (`server/game.db`). The entire server is ESM (`"type": "module"` in `package.json`). Endpoints:
- `POST /api/auth/signup` — creates user, returns JWT
- `POST /api/auth/signin` — validates credentials, returns JWT
- `POST /api/scores` — saves score (requires `Authorization: Bearer <token>`)
- `GET /api/scores` — returns score history for authenticated user

Auth uses bcrypt for password hashing and JWT for sessions. The JWT secret is hardcoded in `server/index.js` as `'treasure-game-secret-key'`. The Vite dev server proxies `/api/*` to port 3001.

**Database schema** (`server/db.js`): Two tables — `users` (id, username UNIQUE, password_hash, created_at) and `scores` (id, user_id FK, score, played_at). Tables are created on first server start if they don't exist.

**Game mechanics** (`src/App.tsx`): Three treasure chests, one randomly assigned treasure. `openBox()` plays audio, updates `Box[]` state, and adjusts score (+$100 treasure, -$50 skeleton). Game ends when the treasure chest is found or all boxes are opened; final score is computed from the `updatedBoxes` snapshot inside the state updater (not from the `score` state variable, which may be stale).

**UI components** (`src/components/ui/`): Pre-built shadcn/ui components wrapping Radix UI primitives with Tailwind classes. These are thin wrappers — prefer composing them rather than modifying them.

**Assets**: Chest images in `src/assets/`, audio in `src/audios/`. The custom cursor on closed chests uses `key.png` as a CSS `url()` cursor (set via inline `style` on the `motion.div`).

**Animations**: Uses `motion/react` (Framer Motion) for chest flip (`rotateY`) and reveal animations.

**Path alias**: `@` resolves to `./src` — use it for all non-relative imports within `src/`.

**Build output**: `./build/` (not the default `dist/`).
