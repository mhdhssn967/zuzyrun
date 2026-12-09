import { lazy, Suspense } from 'react';
import UI from './ui/UI';
import { useControls } from './hooks/useControls';

// 3D bundle is code-split so the menu UI paints instantly
const GameCanvas = lazy(() => import('./game/GameCanvas'));

export default function App() {
  useControls();
  return (
    <>
      <Suspense fallback={<div className="loader"><i /><span>Lighting the forest…</span></div>}>
        <GameCanvas />
      </Suspense>
      <UI />
    </>
  );
}
