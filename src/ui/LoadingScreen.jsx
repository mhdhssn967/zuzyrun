import { useEffect, useState } from 'react';
import { useGame } from '../store/useGame';

const PRELOAD_IMAGES = [
  '/images/splash_logo.webp',
  '/images/coverchirstmas.webp',
  '/images/logo.webp',
  '/images/head.webp',
  '/environment/bg.webp',
  '/banners/advert1.webp',
  '/banners/advert2.webp',
];

export default function LoadingScreen() {
  const setScreen = useGame((s) => s.setScreen);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let loaded = 0;
    const total = PRELOAD_IMAGES.length + 1;

    const onDone = () => {
      if (cancelled) return;
      loaded += 1;
      const nextPct = Math.round((loaded / total) * 100);
      setPct(nextPct);
      if (loaded >= total) {
        setTimeout(() => {
          if (!cancelled) setScreen('home');
        }, 180);
      }
    };

    PRELOAD_IMAGES.forEach((src) => {
      const img = new Image();
      img.onload = onDone;
      img.onerror = onDone;
      img.src = src;
    });

    fetch('/character/zuzynew.glb').then(onDone).catch(onDone);

    return () => {
      cancelled = true;
    };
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
