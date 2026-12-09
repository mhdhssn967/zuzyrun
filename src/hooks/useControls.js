import { useEffect } from 'react';
import { useGame } from '../store/useGame';
import { push } from './input';

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down',
};

export function useControls() {
  useEffect(() => {
    const keydown = (e) => {
      const g = useGame.getState();
      if (e.code === 'Escape' || e.code === 'KeyP') { g.status === 'playing' ? g.pause() : g.resume(); return; }
      const a = KEYS[e.code];
      if (!a) return;
      if (g.status === 'playing') { e.preventDefault(); push(a); }
    };

    // swipe: fires as soon as the finger travels > 30px, then re-anchors (feels instant on mobile)
    let id = null, sx = 0, sy = 0;
    const pd = (e) => { if (e.target.closest?.('button')) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; };
    const pm = (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
      if (useGame.getState().status === 'playing') push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      id = null; // one action per swipe gesture
    };
    const pu = (e) => { if (e.pointerId === id) id = null; };
    const vis = () => { if (document.hidden) useGame.getState().pause(); };

    window.addEventListener('keydown', keydown);
    window.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    window.addEventListener('pointercancel', pu);
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      window.removeEventListener('pointercancel', pu);
      document.removeEventListener('visibilitychange', vis);
    };
  }, []);
}
