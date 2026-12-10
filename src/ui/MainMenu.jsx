import { useState } from 'react';
import { useGame } from '../store/useGame';
import { sfx } from '../audio/sfx';

const CONFETTI_COLORS = ['#ffd700', '#ff3b5c', '#22c55e', '#3b82f6', '#a855f7', '#ff9f1c'];

export default function MainMenu() {
  const { playerName, globalRank, best, totalPoints, lives, goldCoinWon, goldCoinCode, setScreen, setModal } = useGame();
  const [coinModal, setCoinModal] = useState(false);

  return (
    <div className="mz-home-bg">
      <div className="mz-shell home-container">
      {/* Top Hero Cover */}
      <div className="cover-image">
        <img
          src="/images/coverchirstmas.webp"
          alt="Cover"
        />
        <div className="cover-top-bar">
          <div className="token-pill">
            <span>TESTINGTOKEN</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.9 }}>
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
          </div>
          <button className="mz-icon-circle" onClick={() => setModal('settings')} aria-label="Settings">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Smooth Wave Divider into #FCF354 */}
      <div className="wave-divider">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 28 }}>
          <path
            fill="#FCF354"
            d="M0,32 C320,90 640,0 960,48 C1180,80 1340,40 1440,20 L1440,90 L0,90 Z"
          />
        </svg>
      </div>

      {/* Yellow Home Body */}
      <div className="home-body">
        <div className="mz-logo-badge" style={{ padding: 4, overflow: 'hidden' }}>
          <img src="/images/logo.webp" alt="Mouzy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#5f6f3b', letterSpacing: '0.06em', fontFamily: 'Nunito, sans-serif' }}>
            WELCOME,
          </div>
          <div className="font-display" style={{
            fontSize: 30,
            color: '#1A6B1A',
            textShadow: '-2px -2px 0 #fff, 2px -2px 0 #fff, -2px 2px 0 #fff, 2px 2px 0 #fff, 0 3px 0 #0F4A0F',
          }}>
            {playerName}
          </div>
        </div>

        <div className="home-stats-preview">
          <div className="stat-box">
            <div className="mz-stat-label">GLOBAL RANK</div>
            <div className="mz-stat-val">#{globalRank}</div>
          </div>
          <div className="stat-box">
            <div className="mz-stat-label">BEST</div>
            <div className="mz-stat-val">{best}</div>
          </div>
          <div className="stat-box highlight">
            <div className="mz-stat-label">TOTAL POINTS</div>
            <div className="mz-stat-val">{totalPoints.toLocaleString()}</div>
          </div>
        </div>

        <div className="mz-lives-row">
          <div className="mz-lives-pill">
            <span>LIVES</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              {[0, 1, 2].map((i) => (
                <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i < lives ? '#ff3b5c' : '#e2e8f0'} stroke={i < lives ? '#e11d48' : '#cbd5e1'} strokeWidth="1.5">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              ))}
            </span>
          </div>
          <button className="mz-icon-circle" onClick={() => setModal('help')} aria-label="How to play">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
          </button>
        </div>

        <div style={{ width: '100%', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {goldCoinWon && (
            <button
              className="mz-coin-banner"
              onClick={() => {
                sfx.reward();
                setCoinModal(true);
              }}
            >
              <img src="/images/coin.webp" alt="Gold Coin" className="mz-coin-spin" style={{ width: 34, height: 34, objectFit: 'contain' }} />
              <div style={{ textAlign: 'left', flex: 1 }}>
                <div className="font-display" style={{ fontSize: 14, color: '#78350f', lineHeight: 1.1 }}>
                  CONGRATS! YOU WON A GOLD COIN!
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#92400e', fontFamily: 'Nunito, sans-serif' }}>
                  Tap here to claim your gift
                </div>
              </div>
              <span style={{ fontSize: 18, color: '#78350f' }}>›</span>
            </button>
          )}
          <button
            className="mz-btn mz-btn-green mz-btn-lg mz-btn-play"
            onClick={() => {
              const el = document.documentElement;
              const req = el.requestFullscreen || el.webkitRequestFullscreen;
              if (req && !document.fullscreenElement) req.call(el).catch?.(() => {});
              setScreen('ready');
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>PLAY NOW</span>
          </button>

          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="mz-btn mz-btn-yellow mz-btn-md" onClick={() => setScreen('rewards')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="8" width="18" height="4" rx="1" />
                <path d="M12 8v13" />
                <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
              </svg>
              <span>REWARDS</span>
            </button>
            <button className="mz-btn mz-btn-yellow mz-btn-md" onClick={() => setScreen('leaderboard')}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              <span>LEADERBOARD</span>
            </button>
          </div>

          <div className="mz-info-banner">
            <div style={{
              width: 38, height: 38, borderRadius: 12, background: '#e0f4e0', color: '#1A6B1A',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <div style={{ fontFamily: 'Nunito, sans-serif' }}>
              Run through tropical trails, collect fruits &amp; beat the leaderboard!
            </div>
          </div>
        </div>

        <div style={{ marginTop: 'auto', paddingBottom: 10, textAlign: 'center', fontSize: 10, fontWeight: 700, color: '#2b3d12', fontFamily: 'Nunito, sans-serif' }}>
          <div style={{ opacity: 0.75 }}>Crafted by</div>
          <div className="font-display" style={{ fontSize: 13 }}>GAME FAKTORY</div>
        </div>
      </div>
    </div>
    {coinModal && (
      <div className="mz-coin-modal-bg" onClick={() => setCoinModal(false)}>
        {Array.from({ length: 28 }, (_, i) => (
          <div
            key={i}
            className="mz-ui-confetti"
            style={{
              left: `${(i * 37) % 100}%`,
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${(i % 7) * 0.08}s`,
              animationDuration: `${1.8 + (i % 4) * 0.35}s`,
            }}
          />
        ))}
        <div className="mz-coin-modal" onClick={(e) => e.stopPropagation()}>
          <div className="mz-coin-emblem mz-stagger-1">
            <img src="/images/coin.webp" alt="Gold Coin" style={{ width: '92%', height: '92%', objectFit: 'contain' }} />
          </div>
          <div className="font-display mz-stagger-2" style={{ fontSize: 28, color: '#FEF301', textShadow: '0 3px 0 #78350f', lineHeight: 1.05 }}>
            CONGRATS {playerName}!
          </div>
          <div className="mz-stagger-3" style={{ fontSize: 14, fontWeight: 800, color: '#ffffff', fontFamily: 'Nunito, sans-serif' }}>
            You have won a <span style={{ color: '#FEF301' }}>GOLD COIN</span>!
          </div>
          <div className="mz-coin-code-box mz-stagger-4">
            <div style={{ fontSize: 10, fontWeight: 800, color: '#fef08a', letterSpacing: 1, fontFamily: 'Nunito, sans-serif' }}>
              REDEEM CODE
            </div>
            <div className="font-display" style={{ fontSize: 24, color: '#ffffff', letterSpacing: 2, marginTop: 2 }}>
              {goldCoinCode}
            </div>
          </div>
          <div className="mz-stagger-4" style={{ fontSize: 12, fontWeight: 700, color: '#fef9c3', fontFamily: 'Nunito, sans-serif', lineHeight: 1.35 }}>
            Show this at the Mouzy counter to redeem your gift!
          </div>
          <button className="mz-btn mz-btn-yellow mz-btn-lg mz-stagger-5" onClick={() => setCoinModal(false)}>
            AWESOME!
          </button>
        </div>
      </div>
    )}
    </div>
  );
}
