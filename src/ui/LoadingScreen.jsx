import { useEffect, useState } from 'react';
import { useGame } from '../store/useGame';

export default function LoadingScreen() {
  const setScreen = useGame((s) => s.setScreen);
  const [pct, setPct] = useState(15);

  useEffect(() => {
    const id = setInterval(() => {
      setPct((p) => {
        if (p >= 100) {
          clearInterval(id);
          setTimeout(() => setScreen('home'), 180);
          return 100;
        }
        return Math.min(100, p + 17);
      });
    }, 120);
    return () => clearInterval(id);
  }, [setScreen]);

  return (
    <div className="mz-loading">
      <img
        src="/images/splash_logo.webp"
        alt="Zuzy Run"
        style={{ width: 190, height: 'auto', borderRadius: 28, boxShadow: '0 12px 30px rgba(0, 0, 0, 0.22)' }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <div className="mz-progress-track">
          <div className="mz-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="font-display" style={{ fontSize: 16, color: '#111111' }}>{pct}%</div>
      </div>

      <div style={{ position: 'absolute', bottom: 20, textAlign: 'center', color: '#111111', fontSize: 11, fontWeight: 700 }}>
        <div style={{ opacity: 0.8 }}>Crafted by</div>
        <div className="font-display" style={{ fontSize: 16, letterSpacing: '0.05em' }}>GAME FAKTORY</div>
      </div>
    </div>
  );
}
