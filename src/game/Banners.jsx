import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../store/useGame';
import { runtime } from './runtime';
import { applyCurve } from './curve';

// Schedule (seconds of gameplay): advert1 at 8s, advert2 at 30s (long gap), then the pair
// repeats every 60s cycle (so a banner only reappears 50s+ after its first appearance).
const FIRST_AT = 8;
const SECOND_AT = 30;
const CYCLE = 60;
const SPAWN_Z = -110;
const DESPAWN_Z = 12;
const TOTAL_WIDTH = 7.5;
const WIDTH = TOTAL_WIDTH + 7;
const BOTTOM_Y = 4.2;
const POLE_X = TOTAL_WIDTH / 2 + 1.5;

export default function Banners() {
  const w = useMemo(() => {
    const root = new THREE.Group();
    const poleMat = applyCurve(new THREE.MeshStandardMaterial({ color: '#333333', roughness: 0.8 }));
    const poleGeo = new THREE.CylinderGeometry(0.2, 0.2, BOTTOM_Y, 8);
    const loader = new THREE.TextureLoader();

    const make = (url) => {
      const group = new THREE.Group();
      group.visible = false;
      [-POLE_X, POLE_X].forEach((px) => {
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(px, BOTTOM_Y / 2, 0);
        group.add(pole);
      });
      loader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const aspect = tex.image && tex.image.height ? tex.image.width / tex.image.height : 3;
        const height = WIDTH / aspect;
        const mat = applyCurve(new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, height), mat);
        plane.position.set(0, BOTTOM_Y + height / 2, 0);
        group.add(plane);
      });
      root.add(group);
      return group;
    };

    return {
      root,
      banners: [make('/banners/advert1.webp'), make('/banners/advert2.webp')],
      time: 0,
      next: 0, // index into the infinite schedule
      run: -1,
    };
  }, []);

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    const g = useGame.getState();
    if (w.run !== g.runId) {
      w.run = g.runId;
      w.time = 0;
      w.next = 0;
      w.banners.forEach((b) => { b.visible = false; });
    }
    if (g.status === 'menu') { w.banners.forEach((b) => { b.visible = false; }); return; }

    const dz = runtime.v * runtime.boostMult * dt;
    if (g.status === 'playing') {
      w.time += dt;
      // schedule: even index -> advert1, odd index -> advert2
      const cycle = Math.floor(w.next / 2);
      const which = w.next % 2;
      const at = cycle * CYCLE + (which === 0 ? FIRST_AT : SECOND_AT);
      if (w.time >= at) {
        const b = w.banners[which];
        b.position.set(0, 0, SPAWN_Z);
        b.visible = true;
        w.next += 1;
      }
    }
    for (const b of w.banners) {
      if (!b.visible) continue;
      b.position.z += dz;
      if (b.position.z > DESPAWN_Z) b.visible = false;
    }
  });

  return <primitive object={w.root} />;
}
