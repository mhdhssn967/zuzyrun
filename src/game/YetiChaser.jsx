import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useGame } from '../store/useGame';
import { runtime } from './runtime';

export default function YetiChaser() {
  const ref = useRef();
  const st = useRef({ mixer: null, run: null, punch: null, active: null, phase: 'gone', timer: 0, runId: -1, lastTrip: 0 });

  useEffect(() => {
    let disposed = false;
    new GLTFLoader().load(
      encodeURI('/environment/Yeti by Quaternius - ceRHrn8HHE.glb'),
      (gltf) => {
        if (disposed || !ref.current) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const scale = size.y > 0 ? 2.64 / size.y : 1;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        model.rotation.y = Math.PI; // face forward (-Z)
        model.traverse((o) => {
          if (o.isMesh) {
            o.frustumCulled = false;
            if (o.material) {
              const mats = Array.isArray(o.material) ? o.material : [o.material];
              mats.forEach((m) => {
                if (typeof m.metalness === 'number') m.metalness = 0;
                if (typeof m.roughness === 'number') m.roughness = 0.95;
                if (m.color) m.color.multiplyScalar(1.35);
                if (m.emissive) {
                  m.emissive.set('#2a3b4c');
                  m.emissiveIntensity = 0.35;
                }
              });
            }
          }
        });

        ref.current.clear();
        ref.current.add(model);

        const mixer = new THREE.AnimationMixer(model);
        const clips = gltf.animations || [];
        const runClip = clips.find((c) => /run|walk/i.test(c.name)) || clips[0];
        const punchClip = clips.find((c) => /punch/i.test(c.name)) || clips.find((c) => /attack|hit/i.test(c.name)) || runClip;
        const runAct = runClip ? mixer.clipAction(runClip) : null;
        const punchAct = punchClip ? mixer.clipAction(punchClip) : null;
        if (runAct) {
          runAct.timeScale = 1.5;
          runAct.play();
        }
        st.current.mixer = mixer;
        st.current.run = runAct;
        st.current.punch = punchAct;
        st.current.active = runAct;
      }
    );
    return () => { disposed = true; st.current.mixer?.stopAllAction(); };
  }, []);

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    const g = useGame.getState();
    const s = st.current;
    if (!ref.current) return;

    if (g.status === 'menu') {
      ref.current.visible = false;
      s.phase = 'gone';
      s.lastTrip = 0;
      return;
    }

    if (s.runId !== g.runId) {
      s.runId = g.runId;
      s.phase = 'chasing';
      s.timer = 7;
      s.lastTrip = 0;
      ref.current.position.set(0, 0, 5.5);
    }

    if (runtime.tripCount === 0) s.lastTrip = 0;
    if (runtime.tripCount > s.lastTrip) {
      s.lastTrip = runtime.tripCount;
      s.phase = 'chasing';
      s.timer = 7;
    }

    if (g.status === 'over') {
      s.phase = 'punching';
    } else if (g.status === 'playing') {
      if (s.phase === 'chasing') {
        s.timer -= dt;
        if (s.timer <= 0) { s.phase = 'leaving'; s.timer = 3; }
      } else if (s.phase === 'leaving') {
        s.timer -= dt;
        if (s.timer <= 0) s.phase = 'gone';
      }
    }

    ref.current.visible = s.phase !== 'gone';
    if (!ref.current.visible) return;

    const targetZ = s.phase === 'punching' ? 1.2 : s.phase === 'leaving' ? 25 : 2.6 + (1 - Math.max(0, s.timer) / 7) * 2.8;
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, runtime.player.x, Math.min(1, dt * 8));
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, targetZ, Math.min(1, dt * (s.phase === 'punching' ? 6 : 2.5)));

    if (s.mixer) {
      const want = s.phase === 'punching' ? s.punch : s.run;
      if (want && want !== s.active) {
        if (s.active) s.active.fadeOut(0.15);
        want.reset().fadeIn(0.15).play();
        s.active = want;
      }
      s.mixer.update(dt);
    }
  });

  return <group ref={ref} visible={false} />;
}
