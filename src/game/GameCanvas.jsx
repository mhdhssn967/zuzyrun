import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useGame } from '../store/useGame';
import { THEME } from '../config/theme';
import Director from './Director';
import CameraRig from './CameraRig';
import SkyDome from './SkyDome';
import World from './World';
import Obstacles from './Obstacles';
import Banners from './Banners';
import Player from './Player';
import Snow from './Snow';

const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches;

function Lights() {
  const { hemi, ambient, sun } = THEME;
  return (
    <>
      <hemisphereLight args={[hemi.sky, hemi.ground, hemi.intensity]} />
      <ambientLight color={ambient.color} intensity={ambient.intensity} />
      <directionalLight color={sun.color} intensity={sun.intensity} position={sun.pos} />
    </>
  );
}

function Effects({ high }) {
  const b = THEME.bloom;
  return high ? (
    <EffectComposer multisampling={0}>
      <Bloom intensity={b.intensity} luminanceThreshold={b.threshold} luminanceSmoothing={0.25} mipmapBlur radius={0.7} />
      <Vignette offset={0.25} darkness={0.55} />
    </EffectComposer>
  ) : (
    <EffectComposer multisampling={0}>
      <Bloom intensity={b.intensity} luminanceThreshold={b.threshold} luminanceSmoothing={0.25} mipmapBlur radius={0.6} />
    </EffectComposer>
  );
}

export default function GameCanvas() {
  const quality = useGame((s) => s.quality);
  const dpr = quality === 'high' ? [1, 1.75] : quality === 'medium' ? [1, 1.5] : 1;
  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'url(/environment/bg.webp) center/cover no-repeat', zIndex: 0 }} />
      <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(180deg, rgba(207, 232, 255, 0.35) 0%, rgba(207, 232, 255, 0.85) 18%, #cfe8ff 34%, #cfe8ff 100%)', zIndex: 0, pointerEvents: 'none' }} />
      <Canvas
        shadows
        flat
        dpr={dpr}
        style={{ position: 'fixed', inset: 0, zIndex: 1 }}
        camera={{ fov: 60, near: 0.1, far: 400, position: [2.2, 1.6, 4.6] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
      <fog attach="fog" args={['#cfe8ff', 48, 130]} />
      <PerformanceMonitor onDecline={() => useGame.getState().downgrade()} flipflops={3} />

      <Director />
      <CameraRig />
      <Lights />
      <World />
      <Player />
      <Obstacles />
      <Banners />
      <Snow count={quality === 'low' ? 80 : 180} />
      {quality !== 'low' && (
        <Sparkles count={25} size={5} scale={[26, 9, 50]} position={[0, 4.5, -18]} speed={0.5} opacity={0.9} color="#ffd9fb" noise={1} />
      )}
      {!coarse && quality === 'high' && <Effects key={quality} high />}
    </Canvas>
    </>
  );
}
