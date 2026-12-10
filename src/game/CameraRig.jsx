import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../store/useGame';
import { runtime } from './runtime';
import { curveUniforms } from './curve';

// Cinematic hero-shot on the menu, chase cam while running. Pulls back on portrait phones.
export default function CameraRig() {
  const look = useRef(new THREE.Vector3(0, 1.2, 0));
  const overTime = useRef(0);
  useFrame(({ camera, size }, dt) => {
    dt = Math.min(dt, 0.05);
    const status = useGame.getState().status;
    const menu = status === 'menu';
    const over = status === 'over';
    if (over) overTime.current += dt;
    else overTime.current = 0;
    const panOver = over && overTime.current >= 1.5;
    const narrow = size.width / size.height < 0.8;
    const k = 1 - Math.exp(-dt * (over ? 3.5 : 4));
    const px = runtime.player.x;

    const ang = 1.96;
    const flyY = status === 'playing' ? runtime.player.y * 0.92 : 0;
    const tx = panOver ? px + Math.sin(ang) * 4.2 : menu ? (narrow ? 1.6 : 2.2) : px * 0.5;
    const ty = (panOver ? 2.0 : menu ? (narrow ? 1.7 : 1.6) : narrow ? 4.9 : 3.7) + flyY;
    const tz = panOver ? -1.2 + Math.cos(ang) * 4.2 : menu ? (narrow ? 6.2 : 4.6) : narrow ? 10.2 : 7.4;
    const shake = status === 'playing' && Date.now() < runtime.tripUntil;
    camera.position.x += (tx - camera.position.x) * k + (shake ? (Math.random() - 0.5) * 0.35 : 0);
    camera.position.y += (ty - camera.position.y) * k + (shake ? (Math.random() - 0.5) * 0.35 : 0);
    camera.position.z += (tz - camera.position.z) * k;

    const l = look.current;
    const curveLook = menu || panOver ? 0 : curveUniforms.uCurve1.value * 90;
    l.x += ((panOver ? px : menu ? (narrow ? 0 : -1.4) : px * 0.4 + curveLook) - l.x) * k;
    l.y += (((panOver ? 0.45 : menu ? (narrow ? 1.0 : 1.3) : 1.3) + flyY) - l.y) * k;
    l.z += ((panOver ? -1.2 : menu ? 0 : -9) - l.z) * k;
    camera.lookAt(l);

    const fov = narrow ? 72 : 60;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  });
  return null;
}
