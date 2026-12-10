import { create } from 'zustand';
import { calcScore } from '../game/runtime';
import { playBgm, stopBgm } from '../audio/sfx';

const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches;
const load = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

const savedPlayer = load('mouzy_player', null);

export const useGame = create((set, get) => ({
  status: 'menu', // menu | playing | paused | over
  screen: 'loading', // loading | home | rewards | leaderboard | ready
  runId: 0,
  score: 0,
  gifts: 0,
  lastPickup: '',
  eggPop: 0,
  coinPop: 0,
  goldCoinWon: false,
  goldCoinCode: '',
  best: load('mouzy.best', 173),
  totalPoints: load('mouzy.points', 2558),
  lives: 3,
  playerName: savedPlayer?.name || 'HUSSAIN',
  playerOutlet: savedPlayer?.outlet || 'PALAKKAD TOWN',
  playerPhone: savedPlayer?.phone || '',
  needsRegistration: !savedPlayer,
  globalRank: 4994,
  redeemed: load('mouzy.redeemed', []),
  newBest: false,
  quality: load('yule.quality', coarse ? 'medium' : 'high'),
  muted: load('yule.muted', false),
  modal: null, // null | help | settings

  setScreen: (screen) => set({ screen, status: 'menu', modal: null }),
  start: () => {
    playBgm();
    set((s) => ({ status: 'playing', screen: 'ready', runId: s.runId + 1, score: 0, gifts: 0, lastPickup: '', eggPop: 0, coinPop: 0, newBest: false, modal: null }));
  },
  pause: () => get().status === 'playing' && set({ status: 'paused' }),
  resume: () => get().status === 'paused' && set({ status: 'playing' }),
  home: () => { stopBgm(); set({ status: 'menu', screen: 'home', modal: null }); },
  setScore: (score) => set({ score }),
  addGift: () => set((s) => ({ gifts: s.gifts + 1 })),
  setLastPickup: (lastPickup) => set({ lastPickup }),
  popEgg: () => set((s) => ({ eggPop: s.eggPop + 1 })),
  popCoin: () => set((s) => ({ coinPop: s.coinPop + 1 })),
  winGoldCoin: () => {
    const code = get().goldCoinCode || ('MZ-GOLD-' + Math.random().toString(36).substring(2, 6).toUpperCase());
    set((s) => ({ coinPop: s.coinPop + 1, goldCoinWon: true, goldCoinCode: code }));
  },
  die: () => {
    const s = get();
    if (s.status !== 'playing') return;
    stopBgm();
    const score = calcScore(s.gifts);
    const nb = score > s.best;
    const totalPoints = s.totalPoints + score;
    const lives = Math.max(0, s.lives - 1);
    if (nb) save('mouzy.best', score);
    save('mouzy.points', totalPoints);
    set({ status: 'over', score, newBest: nb, best: nb ? score : s.best, totalPoints, lives });
  },
  redeemReward: (id, cost) => {
    const s = get();
    if (s.totalPoints < cost || s.redeemed.includes(id)) return;
    const totalPoints = s.totalPoints - cost;
    const redeemed = [...s.redeemed, id];
    save('mouzy.points', totalPoints);
    save('mouzy.redeemed', redeemed);
    set({ totalPoints, redeemed });
  },
  setModal: (modal) => set({ modal }),
  registerPlayer: (player) => {
    save('mouzy_player', player);
    set({ playerName: player.name, playerOutlet: player.outlet, playerPhone: player.phone, needsRegistration: false });
  },
  setQuality: (quality) => { save('yule.quality', quality); set({ quality }); },
  downgrade: () => set((s) => {
    if (s.status !== 'playing') return s;
    const q = s.quality === 'high' ? 'medium' : 'low';
    return q === s.quality ? s : { quality: q };
  }),
  toggleMute: () => { const muted = !get().muted; save('yule.muted', muted); set({ muted }); },
}));
