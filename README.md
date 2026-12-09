# ❄ Yule Run – Spirit Woods

Endless 3-lane Christmas runner. React + React Three Fiber + Zustand, built with Vite.

```bash
npm install
npm run dev        # http://localhost:5173 (also exposed on LAN for phone testing)
npm run build      # production bundle in dist/
```

**Controls** – Desktop: ←/→ or A/D lanes, ↑/W/Space jump, ↓/S roll, Esc pause. Mobile: swipe.

## Structure
```
src/
  config/     constants.js (gameplay tuning) · theme.js (colours, fog, lights, bloom)
  store/      useGame.js  – zustand: menu/playing/paused/over, score, settings (persisted)
  hooks/      useControls.js (keys + swipe) · input.js (queue)
  audio/      sfx.js      – WebAudio synth, no asset files
  game/       GameCanvas · Director (speed/score) · CameraRig · SkyDome · World + chunk.js
              (instanced forest chunks) · Obstacles (pooled spawner + collisions) · models.js
              Player (procedural run/jump/roll anim) · Snow
  ui/         MainMenu · HUD · Overlays (pause/game over) · Modals · Button · UI
  styles/     index.css
```

## Performance notes
- Per-frame state lives in `game/runtime.js` (not React) → no re-renders in the loop.
- Forest = 4 pre-built **InstancedMesh** chunks that leapfrog; obstacles are **pooled** (no allocs while playing).
- Shared geometries/materials, code-split 3D bundle, DPR caps, bloom/MSAA tiers (Low/Medium/High) with auto-downgrade via `PerformanceMonitor`.

## Tweak the look
Edit `src/config/theme.js` (fog, sky, light intensities, bloom, tree/light palettes) and `constants.js` (speed, jump, roll).
