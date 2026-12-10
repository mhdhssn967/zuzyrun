import { GAME } from '../config/constants';

// Mutable per-frame state. Kept OUT of React/zustand so the render loop never triggers re-renders.
export const runtime = {
  speed: GAME.baseSpeed, // progression speed
  v: 0,                  // effective world speed this frame (0 when paused)
  distance: 0,
  sleighTime: 0,
  shieldTime: 0,
  boostTime: 0,
  boostMult: 1,
  bonusPoints: 0,
  tripCount: 0,
  tripUntil: 0,
  tripResetAt: 0,
  player: { x: 0, y: 0, rolling: false },
  reset() {
    this.speed = GAME.baseSpeed;
    this.distance = 0;
    this.sleighTime = 0;
    this.shieldTime = 0;
    this.boostTime = 0;
    this.boostMult = 1;
    this.bonusPoints = 0;
    this.tripCount = 0;
    this.tripUntil = 0;
    this.tripResetAt = 0;
  },
};

export const calcScore = (gifts) => gifts + runtime.bonusPoints;
