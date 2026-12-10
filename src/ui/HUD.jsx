import { useGame } from '../store/useGame';
import { calcScore } from '../game/runtime';

export default function HUD() {
  const { status, screen, playerName, lives, gifts, eggPop, coinPop, start, home } = useGame();
  const score = calcScore(gifts);

  return (
    <>
      <div className="mz-hud">
        <div className="mz-hud-pill" style={{ paddingLeft: 4, paddingRight: 16 }}>
          <div style={{
            width: 42, height: 42, borderRadius: '50%', background: '#FEF301',
            border: '2.5px solid #1A6B1A', boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
          }}>
            <img src="/images/head.webp" alt={playerName} style={{ width: '92%', height: '92%', objectFit: 'contain' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div className="font-display" style={{ fontSize: 15, lineHeight: 1, color: '#FEF301', textShadow: '0 1.5px 0 rgba(0,0,0,0.35)' }}>
              {playerName}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              {[0, 1, 2].map((i) => (
                <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i < lives ? '#ff3b5c' : 'rgba(255,255,255,0.25)'}>
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <div className="mz-hud-pill" style={{ padding: '4px 16px 4px 5px' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', background: '#FEF301',
              border: '2px solid #D4A800', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9.5" cy="14.5" r="5" fill="#ff9f1c" stroke="#1A6B1A" strokeWidth="1.6" />
                <path d="M9.5 9.5c0-2 1.5-3.5 3.5-3.5" stroke="#1A6B1A" strokeWidth="1.8" />
                <path d="M11 7c1.5-1.5 3.5-1.5 4.5 0-1 1.5-3 1.5-4.5 0z" fill="#2A8C2A" stroke="#1A6B1A" strokeWidth="1.2" />
                <circle cx="16.5" cy="15.5" r="3.5" fill="#e63946" stroke="#1A6B1A" strokeWidth="1.5" />
                <circle cx="14.5" cy="12" r="2" fill="#4361ee" stroke="#1A6B1A" strokeWidth="1.3" />
              </svg>
            </div>
            <span className="font-display" style={{ fontSize: 22, color: '#FEF301', textShadow: '0 2px 0 rgba(0,0,0,0.3)' }}>{score}</span>
          </div>
          {status === 'playing' && eggPop > 0 && (
            <div key={`egg-${eggPop}`} className="egg-pop font-display">+10</div>
          )}
          {status === 'playing' && coinPop > 0 && (
            <div key={`coin-${coinPop}`} className="coin-pop font-display">
              CONGRATS!
            </div>
          )}
        </div>
      </div>

      {status === 'menu' && screen === 'ready' && (
        <div style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 14,
          padding: '24px 24px 56px',
          pointerEvents: 'none',
        }}>
          <div style={{ width: '100%', maxWidth: 260, display: 'flex', flexDirection: 'column', gap: 12, pointerEvents: 'auto' }}>
            <button className="mz-btn mz-btn-green mz-btn-lg" onClick={start}>
              PLAY
            </button>
            <button className="mz-btn mz-btn-yellow mz-btn-md" onClick={home}>
              BACK TO HOME
            </button>
          </div>
        </div>
      )}
    </>
  );
}
