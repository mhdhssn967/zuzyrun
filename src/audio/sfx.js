import { useGame } from '../store/useGame';

// Tiny WebAudio synth – zero asset downloads
let ctx;
const ac = () => {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
};

function tone(f1, f2, dur, type = 'sine', vol = 0.12, delay = 0) {
  if (useGame.getState().muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur);
}

export const sfx = {
  click: () => tone(520, 780, 0.08, 'triangle'),
  jump: () => tone(260, 640, 0.18),
  roll: () => tone(420, 160, 0.22, 'triangle'),
  gift: () => { tone(880, 1320, 0.12, 'sine', 0.1); tone(1320, 1760, 0.16, 'sine', 0.1, 0.08); },
  hit: () => sfx.playHit?.(),
  nitro: () => sfx.playNitro?.(),
  sleigh: () => sfx.playSleigh?.(),
  pop: () => sfx.playPop?.(),
  levelup: () => sfx.playLevelup?.(),
  reward: () => sfx.playReward?.(),
  gameover: () => sfx.playGameover?.(),
};

// Background music (/bgm.mp3) with 3s fade-out at end and 3s fade-in on loop
if (typeof window !== 'undefined') {
  const bgm = new Audio('/bgm.mp3');
  bgm.loop = true;
  bgm.volume = 0;
  const BASE_VOL = 0.45;
  let started = false;

  const powerup = new Audio('/sounds/powerup.mp3');
  powerup.volume = 0.75;

  let popBuffer = null;
  fetch('/sounds/pop.mp3')
    .then((r) => r.arrayBuffer())
    .then((b) => ac()?.decodeAudioData(b))
    .then((buf) => { if (buf) popBuffer = buf; })
    .catch(() => {});

  sfx.playPop = () => {
    if (useGame.getState().muted) return;
    const c = ac();
    if (c && popBuffer) {
      const src = c.createBufferSource();
      const g = c.createGain();
      src.buffer = popBuffer;
      g.gain.value = 0.6;
      src.connect(g).connect(c.destination);
      src.start();
    }
  };

  const hitAudio = new Audio('/sounds/hit.mp3');
  hitAudio.volume = 0.8;
  const deathAudio = new Audio('/sounds/death.ogg');
  deathAudio.volume = 0.8;
  sfx.playHit = () => {
    if (useGame.getState().muted) return;
    hitAudio.currentTime = 0;
    hitAudio.onended = () => {
      if (useGame.getState().muted) return;
      deathAudio.currentTime = 0;
      deathAudio.play().catch(() => {});
    };
    hitAudio.play().catch(() => {});
  };

  const rewardAudio = new Audio('/sounds/reward.mp3');
  rewardAudio.volume = 0.8;
  sfx.playReward = () => {
    if (useGame.getState().muted) return;
    rewardAudio.currentTime = 0;
    rewardAudio.play().catch(() => {});
  };

  const gameoverAudio = new Audio('/sounds/gameover.mp3');
  gameoverAudio.volume = 0.8;
  sfx.playGameover = () => {
    if (useGame.getState().muted) return;
    gameoverAudio.currentTime = 0;
    gameoverAudio.play().catch(() => {});
  };

  const levelupAudio = new Audio('/sounds/levelup.mp3');
  levelupAudio.volume = 0.75;
  sfx.playLevelup = () => {
    if (useGame.getState().muted) return;
    levelupAudio.currentTime = 0;
    levelupAudio.play().catch(() => {});
  };

  const nitro = new Audio('/sounds/nitro.mp3');
  nitro.loop = true;
  nitro.volume = 0;
  let nitroTimer = null;
  let nitroStart = 0;

  const playNitro = () => {
    if (useGame.getState().muted) return;
    powerup.currentTime = 0;
    powerup.play().catch(() => {});
    nitro.currentTime = 0;
    nitro.volume = 0;
    nitroStart = Date.now();
    nitro.play().catch(() => {});
    if (nitroTimer) clearInterval(nitroTimer);
    nitroTimer = setInterval(() => {
      if (useGame.getState().muted) { nitro.volume = 0; return; }
      const el = (Date.now() - nitroStart) / 1000;
      if (el >= 5) {
        clearInterval(nitroTimer);
        nitroTimer = null;
        nitro.pause();
        nitro.currentTime = 0;
        return;
      }
      if (el < 0.4) nitro.volume = 0.65 * (el / 0.4);
      else if (el > 3.8) nitro.volume = 0.65 * Math.max(0, (5 - el) / 1.2);
      else nitro.volume = 0.65;
    }, 40);
  };
  sfx.playNitro = playNitro;

  const updateVol = () => {
    if (!started) return;
    if (useGame.getState().muted || sleighTimer !== null) {
      bgm.volume = 0;
      return;
    }
    const d = bgm.duration;
    const t = bgm.currentTime;
    if (!d || !isFinite(d)) {
      bgm.volume = BASE_VOL;
      return;
    }
    if (t < 3) {
      bgm.volume = BASE_VOL * (t / 3);
    } else if (d - t < 3) {
      bgm.volume = BASE_VOL * Math.max(0, (d - t) / 3);
    } else {
      bgm.volume = BASE_VOL;
    }
  };

  setInterval(updateVol, 50);

  const startBgm = () => {
    if (started && !bgm.paused) return;
    started = true;
    bgm.play().catch(() => { started = false; });
  };
  const sleighAudio = new Audio('/sounds/christmas-energy-1_fcx6opea-converted.mp3');
  sleighAudio.loop = true;
  sleighAudio.volume = 0;
  let sleighTimer = null;
  let sleighStart = 0;

  sfx.playSleigh = () => {
    if (useGame.getState().muted) return;
    levelupAudio.currentTime = 0;
    levelupAudio.play().catch(() => {});
    sleighAudio.currentTime = 0;
    sleighAudio.volume = 0;
    sleighStart = Date.now();
    sleighAudio.play().catch(() => {});
    if (sleighTimer) clearInterval(sleighTimer);
    sleighTimer = setInterval(() => {
      if (useGame.getState().muted) { sleighAudio.volume = 0; return; }
      const el = (Date.now() - sleighStart) / 1000;
      if (el >= 12) {
        clearInterval(sleighTimer);
        sleighTimer = null;
        sleighAudio.pause();
        sleighAudio.currentTime = 0;
        return;
      }
      if (el < 0.5) sleighAudio.volume = 0.65 * (el / 0.5);
      else if (el > 10.0) sleighAudio.volume = 0.65 * Math.max(0, (12 - el) / 2.0);
      else sleighAudio.volume = 0.65;
    }, 40);
  };

  const stopBgm = () => {
    started = false;
    bgm.pause();
    bgm.currentTime = 0;
    if (nitroTimer) { clearInterval(nitroTimer); nitroTimer = null; }
    nitro.pause();
    nitro.currentTime = 0;
    if (sleighTimer) { clearInterval(sleighTimer); sleighTimer = null; }
    sleighAudio.pause();
    sleighAudio.currentTime = 0;
  };
  sfx.playBgm = startBgm;
  sfx.stopBgm = stopBgm;
}

export const playBgm = () => sfx.playBgm?.();
export const stopBgm = () => sfx.stopBgm?.();
