import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { buildChunk, CHUNK_L } from './chunk';
import { runtime } from './runtime';
import { updateCurve } from './curve';

const N = 4;
const FRONT = 18;

// 4 pre-built chunks leapfrog each other – zero allocations at runtime
export default function World() {
  const chunks = useMemo(() => Array.from({ length: N }, (_, i) => {
    const c = buildChunk(i * 977 + 13);
    c.position.z = FRONT - i * CHUNK_L;
    return c;
  }), []);

  useFrame((_, dt) => {
    updateCurve(runtime.distance);
    const d = Math.min(dt, 0.05) * runtime.v * runtime.boostMult;
    for (const c of chunks) {
      c.position.z += d;
      if (c.position.z > FRONT + CHUNK_L) c.position.z -= N * CHUNK_L;
    }
  });

  return chunks.map((c) => <primitive key={c.uuid} object={c} />);
}
