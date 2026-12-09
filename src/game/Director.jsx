import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { GAME } from '../config/constants';
import { useGame } from '../store/useGame';
import { runtime, calcScore } from './runtime';

// Owns global speed/distance/score. Mounted FIRST so every other useFrame sees fresh runtime.v.
export default function Director() {
  const acc = useRef(0), last = useRef(-1);
  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    const g = useGame.getState();
    if (last.current !== g.runId) { last.current = g.runId; runtime.reset(); }
    switch (g.status) {
      case 'playing':
        runtime.speed = Math.min(GAME.maxSpeed, runtime.speed + GAME.accel * dt);
        runtime.v += (runtime.speed - runtime.v) * Math.min(1, dt * 3);
        runtime.distance += runtime.v * dt;
        acc.current += dt;
        if (acc.current > 0.1) { acc.current = 0; g.setScore(calcScore(g.gifts)); }
        break;
      case 'paused': runtime.v = 0; break;
      case 'over': runtime.v *= Math.exp(-dt * 3); break;
      default: runtime.v += (GAME.menuSpeed - runtime.v) * Math.min(1, dt * 2);
    }
  });
  return null;
}
