import { useEffect, useState } from 'react';
import { useGame } from '../store/useGame';
import { sfx } from '../audio/sfx';

export function PauseMenu() {
  const { resume, start, home } = useGame();
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        width: '100%', maxWidth: 320, background: 'var(--mz-yellow)',
        border: '3px solid var(--mz-green-dark)', borderRadius: 24, padding: 22,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
      }}>
        <div className="font-display" style={{ fontSize: 32, color: 'var(--mz-green)' }}>PAUSED</div>
        <button className="mz-btn mz-btn-green mz-btn-lg" onClick={resume}>RESUME</button>
        <button className="mz-btn mz-btn-yellow mz-btn-md" style={{ width: '100%' }} onClick={start}>RESTART</button>
        <button className="mz-btn mz-btn-yellow mz-btn-md" style={{ width: '100%' }} onClick={home}>GO TO HOME</button>
      </div>
    </div>
  );
}

export function GameOver() {
  const { score, lives, goldCoinWon, start, home } = useGame();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => { setShow(true); sfx.gameover(); }, 3500);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div className="mz-splat-sheet">
      <div className="font-display" style={{ fontSize: 42, color: 'var(--mz-green)', lineHeight: 1 }}>
        SPLAT!
      </div>

      <div className="mz-score-box">
        <div className="font-display" style={{ fontSize: 13, color: '#45591b' }}>SCORE</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 }}>
          <span style={{ fontSize: 26 }}>🥭</span>
          <span className="font-display" style={{ fontSize: 38, color: 'var(--mz-green)' }}>{score}</span>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#45591b', letterSpacing: '0.05em' }}>LIVES LEFT</div>
        <div style={{ fontSize: 22, color: '#ff3b5c', letterSpacing: 4, marginTop: 2 }}>
          {'♥'.repeat(Math.max(0, lives))}{'♡'.repeat(Math.max(0, 3 - lives))}
        </div>
      </div>

      <button className="mz-btn mz-btn-green mz-btn-lg" onClick={start}>
        PLAY AGAIN
      </button>
      <button className={`mz-btn mz-btn-lg ${goldCoinWon ? 'mz-btn-coin-reward' : 'mz-btn-yellow'}`} onClick={home}>
        {goldCoinWon ? (
          <>
            <img src="/images/coin.webp" alt="Gold Coin" className="mz-coin-spin" style={{ width: 30, height: 30, objectFit: 'contain' }} />
            <span style={{ fontSize: 18 }}>CLAIM YOUR GOLD COIN!</span>
          </>
        ) : (
          'GO TO HOME'
        )}
      </button>
    </div>
  );
}
