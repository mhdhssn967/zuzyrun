import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { runtime } from './runtime';

function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export default function Snow({ count = 500 }) {
  const ref = useRef();
  const { pos, spd, tex } = useMemo(() => {
    const pos = new Float32Array(count * 3), spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = -70 + Math.random() * 80;
      spd[i] = 1 + Math.random() * 2;
    }
    return { pos, spd, tex: sprite() };
  }, [count]);

  useFrame(({ clock }, dt) => {
    dt = Math.min(dt, 0.05);
    const a = ref.current.geometry.attributes.position, arr = a.array, t = clock.elapsedTime, v = runtime.v * 0.6;
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      arr[j + 1] -= spd[i] * dt;
      arr[j] += Math.sin(t + i) * 0.4 * dt;
      arr[j + 2] += v * dt;
      if (arr[j + 1] < 0) arr[j + 1] = 14;
      if (arr[j + 2] > 8) arr[j + 2] = -70;
    }
    a.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial map={tex} size={0.22} transparent depthWrite={false} opacity={0.9} alphaTest={0.01} />
    </points>
  );
}
