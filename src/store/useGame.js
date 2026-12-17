import { create } from 'zustand';
import { calcScore } from '../game/runtime';
import { playBgm, stopBgm } from '../audio/sfx';
import { startSessionApi, finishSessionApi, fetchTokenStatus, claimGoldCoinApi } from '../api/mouzy';

const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches;
const load = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

const savedPlayer = load('mouzy_player', null);

export const useGame = create((set, get) => ({
  status: 'menu', // menu | playing | paused | over
  screen: 'loading', // loading | home | rewards | leaderboard | ready
  runId: 0,
  sessionId: null,
  clientStartTime: 0,
  scoreSaved: false,
  score: 0,
  gifts: 0,
  lastPickup: '',
  eggPop: 0,
  coinPop: 0,
  goldCoinWon: false,
  goldCoinCode: '',
  spawnGoldCoin: false,
  best: savedPlayer?.highScore ?? load('mouzy.best', 173),
  totalPoints: savedPlayer?.totalScore ?? load('mouzy.points', 2558),
  coupons: [],
  setCoupons: (coupons) => set({ coupons }),
  setTotalPoints: (totalPoints) => {
    save('mouzy.points', totalPoints);
    set({ totalPoints });
  },
  lives: 3,
  playerId: savedPlayer?.id || null,
  playerName: savedPlayer?.name || 'HUSSAIN',
  playerOutlet: savedPlayer?.homeOutletId || savedPlayer?.outlet || 'in-ke-parappa',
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
    const s = get();
    const clientStart = Date.now();
    const tokenId = new URLSearchParams(window.location.search).get('token') || undefined;
    try { sessionStorage.setItem('mouzy_client_start', String(clientStart)); } catch { /* ignore */ }
    set({ status: 'playing', screen: 'ready', runId: s.runId + 1, sessionId: null, clientStartTime: clientStart, scoreSaved: false, score: 0, gifts: 0, lastPickup: '', eggPop: 0, coinPop: 0, newBest: false, spawnGoldCoin: false, modal: null });

    if (s.playerPhone && tokenId !== 'testingToken') {
      startSessionApi({ phone: s.playerPhone, playerId: s.playerId, tokenId })
        .then((res) => {
          if (res.sessionId) set({ sessionId: res.sessionId, tokenExhausted: false, spawnGoldCoin: !!res.spawnGoldCoin });
          if (res.serverStartTime) {
            try { sessionStorage.setItem('mouzy_server_start', String(res.serverStartTime)); } catch { /* ignore */ }
          }
          if (typeof res.lives === 'number') set({ lives: res.lives });
        })
        .catch(() => {
          stopBgm();
          set({ status: 'menu', screen: 'home', lives: 0, tokenExhausted: true });
        });
    }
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
    const s = get();
    set({ coinPop: s.coinPop + 1 });
    if (s.sessionId && s.playerPhone) {
      claimGoldCoinApi({ sessionId: s.sessionId, phone: s.playerPhone, playerName: s.playerName })
        .then((res) => {
          if (res?.won) {
            set({ goldCoinWon: true, goldCoinCode: res.couponCode || 'MZ-GOLD' });
          }
        })
        .catch(() => {});
    }
  },
  die: () => {
    const s = get();
    if (s.status !== 'playing') return;
    stopBgm();
    const score = calcScore(s.gifts);
    const nb = score > s.best;
    const totalPoints = s.totalPoints + score;
    const lives = s.lives;
    if (nb) save('mouzy.best', score);
    save('mouzy.points', totalPoints);
    save('games_played', load('games_played', 0) + 1);
    try { window.dispatchEvent(new Event('game_ended')); } catch { /* ignore */ }

    const tokenId = new URLSearchParams(window.location.search).get('token') || undefined;
    const shouldSave = !s.scoreSaved && s.playerPhone && tokenId !== 'testingToken';
    set({ status: 'over', score, scoreSaved: true, newBest: nb, best: nb ? score : s.best, totalPoints, lives, tokenExhausted: lives <= 0 });

    if (shouldSave) {
      finishSessionApi({
        sessionId: s.sessionId,
        phone: s.playerPhone,
        playerId: s.playerId,
        score,
        tokenId,
        clientDuration: Date.now() - s.clientStartTime,
      })
        .then((res) => {
          if (res && (typeof res.highScore === 'number' || typeof res.totalScore === 'number')) {
            const nextBest = res.highScore ?? get().best;
            const nextTotal = res.totalScore ?? get().totalPoints;
            set({ best: nextBest, totalPoints: nextTotal });
            const cur = load('mouzy_player', null);
            if (cur) save('mouzy_player', { ...cur, highScore: nextBest, totalScore: nextTotal, dailyHighScore: res.dailyHighScore ?? cur.dailyHighScore });
          }
        })
        .catch(() => {});
    }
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
  registerPlayer: (user) => {
    save('mouzy_player', user);
    set({
      playerId: user.id || null,
      playerName: (user.name || 'PLAYER').toUpperCase(),
      playerOutlet: user.homeOutletId || user.outlet || 'in-ke-parappa',
      playerPhone: user.phone || '',
      best: user.highScore ?? get().best,
      totalPoints: user.totalScore ?? get().totalPoints,
      needsRegistration: false,
    });
  },
  setQuality: (quality) => { save('yule.quality', quality); set({ quality }); },
  downgrade: () => set((s) => {
    if (s.status !== 'playing') return s;
    const q = s.quality === 'high' ? 'medium' : 'low';
    return q === s.quality ? s : { quality: q };
  }),
  toggleMute: () => { const muted = !get().muted; save('yule.muted', muted); set({ muted }); },
}));

if (typeof window !== 'undefined') {
  const initialToken = new URLSearchParams(window.location.search).get('token');
  if (!initialToken) {
    useGame.setState({ lives: 0, tokenExhausted: true });
  } else if (initialToken !== 'testingToken') {
    fetchTokenStatus(initialToken)
      .then((res) => {
        if (typeof res?.lives === 'number') {
          useGame.setState({ lives: res.lives, tokenExhausted: res.lives <= 0 });
        }
      })
      .catch(() => {});
  }
}
