import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GAME, LANE_X } from '../config/constants';
import { useGame } from '../store/useGame';
import { input } from '../hooks/input';
import { runtime } from './runtime';
import { sfx } from '../audio/sfx';
import { makeSleighRig } from './models';

const GROUND_Y = 0.3;
const JUMP_HEIGHT = 2.4;
const LANE_POSITIONS = [-2.5, 0, 2.5];
const DEFAULT_LANE_INDEX = 1;
const LERP_SPEED = 0.15;
const TILT_AMOUNT = 0.5;
const TURN_AMOUNT = 0.8;

function pickClip(clips, patterns) {
  for (const p of patterns) {
    const found = clips.find((c) => c.name.toLowerCase().includes(p));
    if (found) return found;
  }
  return null;
}

export default function Player() {
  const root = useRef();
  const rig = useRef();
  const shadow = useRef();
  const sleighRef = useRef();
  const burstRef = useRef();
  const shieldRef = useRef();
  const lightningRef = useRef();
  const burst = useRef(0);
  const wasFlying = useRef(false);
  const modelRef = useRef();
  const anim = useRef({
    mixer: null,
    actions: {},
    idleActions: [],
    idleIdx: 0,
    idleTimer: 0,
    currentAction: null,
    currentKey: null,
    hasRoll: false,
  });
  const isJumping = useRef(false);
  const isDoubleJumping = useRef(false);
  const doubleJumpStartY = useRef(GROUND_Y);
  const jumpTimers = useRef([]);
  const targetX = useRef(LANE_POSITIONS[DEFAULT_LANE_INDEX]);
  const st = useRef({ lane: DEFAULT_LANE_INDEX, x: 0, y: GROUND_Y, roll: 0, land: 0, falling: false, dead: 0, run: -1 });

  const clearJumpTimers = () => {
    jumpTimers.current.forEach(clearTimeout);
    jumpTimers.current = [];
  };

  const triggerJump = () => {
    const { actions } = anim.current;
    const jumpAction = actions.jump;
    const flipAction = actions.flip;
    const runAction = actions.run;
    if (!jumpAction || !runAction) return;

    if (!isJumping.current) {
      clearJumpTimers();
      isJumping.current = true;
      isDoubleJumping.current = false;
      sfx.jump();
      runAction.fadeOut(0.2);
      jumpAction.reset().setLoop(THREE.LoopOnce, 1).fadeIn(0.2).play();
      anim.current.currentAction = jumpAction;
      anim.current.currentKey = 'jump';

      const duration = jumpAction.getClip().duration * 1000;
      jumpTimers.current.push(
        setTimeout(() => {
          runAction.reset().fadeIn(0.15).play();
          jumpAction.fadeOut(0.15);
          anim.current.currentAction = runAction;
          anim.current.currentKey = 'run';
        }, Math.max(0, duration - 100)),
        setTimeout(() => {
          isJumping.current = false;
        }, duration)
      );
    } else if (isJumping.current && !isDoubleJumping.current && flipAction) {
      clearJumpTimers();
      isDoubleJumping.current = true;
      doubleJumpStartY.current = root.current ? root.current.position.y : GROUND_Y;
      sfx.jump();
      jumpAction.fadeOut(0.2);
      flipAction.timeScale = 1.25;
      flipAction.reset().setLoop(THREE.LoopOnce, 1).fadeIn(0.2).play();
      anim.current.currentAction = flipAction;
      anim.current.currentKey = 'flip';

      const duration = (flipAction.getClip().duration / 1.25) * 1000;
      jumpTimers.current.push(
        setTimeout(() => {
          runAction.reset().fadeIn(0.15).play();
          flipAction.fadeOut(0.15);
          anim.current.currentAction = runAction;
          anim.current.currentKey = 'run';
        }, Math.max(0, duration - 100)),
        setTimeout(() => {
          isJumping.current = false;
          isDoubleJumping.current = false;
        }, duration)
      );
    }
  };

  useEffect(() => {
    if (sleighRef.current && !sleighRef.current.userData.built) {
      sleighRef.current.userData.built = true;
      const rigObj = makeSleighRig();
      sleighRef.current.userData.rig = rigObj;
      sleighRef.current.add(rigObj);
    }
    let disposed = false;
    const loader = new GLTFLoader();
    loader.load('/character/zuzychristmas.glb', (gltf) => {
      if (disposed || !rig.current) return;
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const scale = size.y > 0 ? 0.875 / size.y : 1;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -box.min.y * scale - 0.12, -center.z * scale);
      model.rotation.y = 0; // face camera in menu
      model.traverse((o) => {
        if (o.isMesh) o.castShadow = true;
      });
      modelRef.current = model;

      rig.current.clear();
      rig.current.add(model);

      const mixer = new THREE.AnimationMixer(model);
      const clips = gltf.animations || [];

      const runClip = pickClip(clips, ['run', 'sprint', 'jog']) || clips[0];
      const jumpClip = pickClip(clips, ['jump', 'leap', 'hop']) || runClip;
      const flipClip = pickClip(clips, ['flip']) || jumpClip;
      const landClip = pickClip(clips, ['land']);
      const fallingClip = pickClip(clips, ['falling', 'fall']);
      const ridingClip = pickClip(clips, ['riding', 'ride']);
      const rollClip = pickClip(clips, ['roll', 'slide', 'duck', 'crouch']);
      const dieClip = pickClip(clips, ['die', 'death', 'fall', 'hit', 'splat', 'crash']) || clips[0];

      // Collect all idle-like clips (or any clips not used for run/jump/roll/die)
      const idleMatches = clips.filter((c) => /idle|stand|wait|wave|dance|look/i.test(c.name));
      const idleClips = idleMatches.length
        ? idleMatches
        : clips.filter((c) => c !== runClip && c !== jumpClip && c !== rollClip && c !== dieClip);
      if (!idleClips.length && clips.length) idleClips.push(clips[0]);

      const idleActions = idleClips.map((c) => mixer.clipAction(c));
      const actions = {};
      if (runClip) actions.run = mixer.clipAction(runClip);
      if (jumpClip) actions.jump = mixer.clipAction(jumpClip);
      if (flipClip) {
        actions.flip = mixer.clipAction(flipClip);
        actions.flip.setLoop(THREE.LoopOnce, 1);
        actions.flip.clampWhenFinished = true;
      }
      if (landClip) {
        actions.land = mixer.clipAction(landClip);
        actions.land.setLoop(THREE.LoopOnce, 1);
        actions.land.clampWhenFinished = true;
      }
      if (fallingClip) {
        actions.falling = mixer.clipAction(fallingClip);
      }
      if (ridingClip) {
        actions.riding = mixer.clipAction(ridingClip);
      }
      if (rollClip) {
        actions.roll = mixer.clipAction(rollClip);
        actions.roll.setLoop(THREE.LoopOnce, 1);
        actions.roll.clampWhenFinished = true;
        actions.roll.timeScale = Math.max(1.6, rollClip.duration / GAME.rollTime);
      }
      if (dieClip) {
        actions.die = mixer.clipAction(dieClip);
        actions.die.setLoop(THREE.LoopOnce, 1);
        actions.die.clampWhenFinished = true;
      }

      const firstIdle = idleActions[0] || actions.run || null;
      if (firstIdle) {
        firstIdle.enabled = true;
        firstIdle.setEffectiveWeight(1);
        firstIdle.reset().play();
        mixer.update(0);
      }

      anim.current = {
        mixer,
        actions,
        idleActions,
        idleIdx: 0,
        idleTimer: 3.5,
        currentAction: firstIdle,
        currentKey: 'idle',
        hasRoll: Boolean(rollClip),
      };
    });
    return () => {
      disposed = true;
      clearJumpTimers();
      anim.current.mixer?.stopAllAction();
    };
  }, []);

  useFrame(({ camera, clock }, dt) => {
    dt = Math.min(dt, 0.05);
    const g = useGame.getState();
    const p = st.current;
    if (g.status === 'paused') return;

    if (p.run !== g.runId) {
      clearJumpTimers();
      isJumping.current = false;
      isDoubleJumping.current = false;
      wasFlying.current = false;
      burst.current = 0;
      Object.assign(p, { lane: DEFAULT_LANE_INDEX, y: GROUND_Y, roll: 0, land: 0, falling: false, dead: 0, run: g.runId });
      input.queue.length = 0;
    }
    if (g.status === 'menu') {
      clearJumpTimers();
      isJumping.current = false;
      isDoubleJumping.current = false;
      Object.assign(p, { lane: 1, y: GROUND_Y, roll: 0, dead: 0 });
    }

    if (g.status === 'playing') {
      while (input.queue.length) {
        const a = input.queue.shift();
        if (a === 'left') p.lane = Math.max(0, p.lane - 1);
        else if (a === 'right') p.lane = Math.min(2, p.lane + 1);
        else if (a === 'up') {
          if (!p.falling && runtime.sleighTime <= 0) {
            p.roll = 0;
            triggerJump();
          }
        }
        else if (a === 'down') {
          if (isJumping.current) {
            clearJumpTimers();
            isJumping.current = false;
            isDoubleJumping.current = false;
            if (anim.current.actions.land) p.land = 0.25;
          } else if (p.roll <= 0) {
            p.roll = GAME.rollTime;
            sfx.roll();
          }
        }
      }
    } else input.queue.length = 0;

    if (p.roll > 0) p.roll -= dt;
    if (p.land > 0) p.land -= dt;
    targetX.current = LANE_POSITIONS[p.lane];
    p.x = THREE.MathUtils.lerp(p.x, targetX.current, LERP_SPEED);
    const xDiff = targetX.current - p.x;
    const dead = g.status === 'over';
    if (dead) p.dead += dt;

    const rolling = p.roll > 0;
    const flying = g.status === 'playing' && runtime.sleighTime > 0;
    if (flying) runtime.sleighTime = Math.max(0, runtime.sleighTime - dt);

    if (flying && !wasFlying.current) {
      burst.current = 1;
      p.falling = false;
    } else if (!flying && wasFlying.current && g.status === 'playing') {
      burst.current = 1;
      p.falling = true;
      runtime.shieldTime = 3.0;
    }
    wasFlying.current = flying;

    if (runtime.shieldTime > 0 && !p.falling) {
      runtime.shieldTime = Math.max(0, runtime.shieldTime - dt);
    }
    if (lightningRef.current) {
      const boosting = g.status === 'playing' && runtime.boostTime > 0;
      lightningRef.current.visible = boosting;
      if (boosting) {
        lightningRef.current.children.forEach((bolt, idx) => {
          bolt.visible = Math.random() > 0.25;
          bolt.rotation.y = Math.random() * 6.28;
          bolt.position.y = 0.2 + ((idx % 3) * 0.35) + (Math.random() - 0.5) * 0.2;
        });
      }
    }
    if (shieldRef.current) {
      shieldRef.current.visible = g.status === 'playing' && runtime.shieldTime > 0 && runtime.boostTime <= 0;
      if (shieldRef.current.visible) {
        const pulse = 1 + Math.sin(clock.elapsedTime * 10) * 0.05;
        shieldRef.current.scale.setScalar(pulse);
        shieldRef.current.children[1].rotation.y += dt * 3.5;
        shieldRef.current.children[2].rotation.x -= dt * 3.0;
      }
    }

    if (burstRef.current) {
      if (burst.current > 0) {
        burst.current = Math.max(0, burst.current - dt * 2.2);
        const prog = 1 - burst.current;
        burstRef.current.visible = true;
        burstRef.current.scale.setScalar(0.6 + prog * 4.2);
        burstRef.current.material.opacity = burst.current * 0.85;
      } else {
        burstRef.current.visible = false;
      }
    }
    const air = isJumping.current;
    runtime.player.x = p.x;
    runtime.player.y = Math.max(0, p.y - GROUND_Y);
    runtime.player.rolling = rolling;

    if (sleighRef.current) {
      sleighRef.current.visible = flying;
      if (flying) {
        sleighRef.current.rotation.z = Math.sin(clock.elapsedTime * 2.5) * 0.08 - xDiff * 0.12;
        sleighRef.current.rotation.x = Math.cos(clock.elapsedTime * 2.0) * 0.04;
        sleighRef.current.userData.rig?.userData?.mixers?.forEach((m) => m.update(dt));
      }
    }

    // face camera in menu, face forward (-Z) + dynamic yaw toward target lane when playing
    if (modelRef.current) {
      const baseRotationY = g.status === 'playing' ? Math.PI : g.status === 'over' ? Math.PI : Math.atan2(camera.position.x - p.x, camera.position.z);
      modelRef.current.rotation.y = THREE.MathUtils.lerp(
        modelRef.current.rotation.y,
        baseRotationY + xDiff * TURN_AMOUNT,
        0.1
      );
    }

    // animation state machine
    const a = anim.current;
    if (a.mixer) {
      if (flying && a.actions.riding) {
        if (a.currentKey !== 'riding') {
          if (a.currentAction && a.currentAction !== a.actions.riding) a.currentAction.fadeOut(0.15);
          a.actions.riding.reset().fadeIn(0.15).play();
          a.currentAction = a.actions.riding;
          a.currentKey = 'riding';
        }
      } else if (!air) {
        const nextKey = dead
          ? 'die'
          : p.falling && a.actions.falling
            ? 'falling'
            : p.land > 0 && a.actions.land
              ? 'land'
              : rolling && a.hasRoll
                ? 'roll'
                : g.status === 'menu'
                  ? 'idle'
                  : 'run';

        if (nextKey === 'idle' && a.idleActions.length > 1) {
          a.idleTimer -= dt;
          if (a.idleTimer <= 0 || a.currentKey !== 'idle') {
            a.idleTimer = 3 + Math.random() * 2.5;
            const nextIdx = (a.idleIdx + 1 + ((Math.random() * (a.idleActions.length - 1)) | 0)) % a.idleActions.length;
            const nextAct = a.idleActions[nextIdx];
            if (nextAct && nextAct !== a.currentAction) {
              if (a.currentAction) a.currentAction.fadeOut(0.25);
              nextAct.reset().fadeIn(0.25).play();
              a.currentAction = nextAct;
              a.idleIdx = nextIdx;
            }
            a.currentKey = 'idle';
          }
        } else if (nextKey !== a.currentKey) {
          const nextAct = nextKey === 'idle' ? a.idleActions[0] : a.actions[nextKey];
          if (nextAct) {
            Object.values(a.actions).forEach((act) => {
              if (act && act !== nextAct && act !== a.currentAction && act.isRunning()) act.stop();
            });
            if (a.currentAction && a.currentAction !== nextAct) a.currentAction.fadeOut(0.15);
            nextAct.reset().fadeIn(0.15).play();
            a.currentAction = nextAct;
            a.currentKey = nextKey;
          }
        }
      }

      if (a.actions.run && a.currentKey === 'run') {
        a.actions.run.timeScale = Math.max(0.8, (runtime.v * runtime.boostMult) / 16);
      }
      if (a.currentAction && !a.currentAction.isRunning()) {
        a.currentAction.enabled = true;
        a.currentAction.setEffectiveWeight(1);
        a.currentAction.play();
      }
      a.mixer.update(dt);

      // Per-frame Y-position arc driven by jump/flip animation time
      if (flying) {
        p.y = THREE.MathUtils.lerp(p.y, GROUND_Y + 14.0 + Math.sin(clock.elapsedTime * 3) * 0.25, Math.min(1, dt * 4));
      } else if (p.falling) {
        p.y -= dt * 11;
        if (p.y <= GROUND_Y) {
          p.y = GROUND_Y;
          p.falling = false;
          if (a.actions.land) p.land = 0.25;
        }
      } else if (isDoubleJumping.current && a.actions.flip) {
        const progress = a.actions.flip.time / a.actions.flip.getClip().duration;
        const baseLerp = THREE.MathUtils.lerp(doubleJumpStartY.current, GROUND_Y, progress);
        p.y = baseLerp + Math.sin(progress * Math.PI) * (JUMP_HEIGHT * 1.3);
      } else if (isJumping.current && a.actions.jump) {
        const progress = a.actions.jump.time / a.actions.jump.getClip().duration;
        p.y = GROUND_Y + Math.sin(progress * Math.PI) * JUMP_HEIGHT;
      } else {
        p.y = THREE.MathUtils.lerp(p.y, GROUND_Y, Math.min(1, dt * 16));
      }
    }

    if (runtime.tripCount > 0 && Date.now() >= runtime.tripResetAt) {
      runtime.tripCount = 0;
    }
    const tripping = Date.now() < runtime.tripUntil;

    if (rig.current) {
      rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, tripping ? 0.55 : 0, 0.25);
      rig.current.rotation.z = THREE.MathUtils.lerp(rig.current.rotation.z, -(xDiff * TILT_AMOUNT), 0.1);
      rig.current.scale.y = rolling && !a.hasRoll ? 0.65 : 1;
      rig.current.position.y = -0.35;
    }
    if (root.current) root.current.position.set(p.x, p.y - GROUND_Y, 0);
    if (shadow.current) shadow.current.position.set(p.x, 0.02, 0);
  });

  return (
    <>
      <group ref={root}>
        <pointLight position={[0, 2.6, 1.2]} color="#ffb4ea" intensity={8} distance={9} decay={2} />
        <directionalLight
          position={[2, 5, 2]}
          intensity={1.2}
          castShadow
          shadow-bias={-0.0005}
          shadow-mapSize={[512, 512]}
          shadow-camera-near={0.5}
          shadow-camera-far={15}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />
        <group ref={rig} />
        <group ref={sleighRef} position={[0, -0.35, 0]} visible={false} />
        <mesh ref={burstRef} visible={false}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color="#ffe866" transparent opacity={0.85} depthWrite={false} toneMapped={false} />
        </mesh>
        <group ref={lightningRef} visible={false}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <group key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
              <mesh position={[0.65, 0.3, 0]} rotation={[0, 0, 0.45]}>
                <boxGeometry args={[0.04, 0.42, 0.04]} />
                <meshBasicMaterial color={i % 2 ? '#c084fc' : '#7ff0ff'} toneMapped={false} />
              </mesh>
              <mesh position={[0.55, 0.62, 0.05]} rotation={[0.2, 0, -0.5]}>
                <boxGeometry args={[0.035, 0.38, 0.035]} />
                <meshBasicMaterial color={i % 2 ? '#e9d5ff' : '#aaf8ff'} toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
        <group ref={shieldRef} position={[0, 0.5, 0]} visible={false}>
          <mesh>
            <sphereGeometry args={[1.35, 24, 18]} />
            <meshBasicMaterial color="#5cf2ff" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
          <mesh rotation={[0.6, 0, 0.3]}>
            <torusGeometry args={[1.42, 0.032, 8, 32]} />
            <meshBasicMaterial color="#aaf8ff" transparent opacity={0.85} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh rotation={[-0.6, 0.5, -0.3]}>
            <torusGeometry args={[1.42, 0.032, 8, 32]} />
            <meshBasicMaterial color="#ffe866" transparent opacity={0.85} depthWrite={false} toneMapped={false} />
          </mesh>
          <Sparkles count={24} scale={[2.6, 2.6, 2.6]} size={3.5} speed={1.5} color="#7ff0ff" />
        </group>
      </group>
      <mesh ref={shadow} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <shadowMaterial transparent opacity={0.42} />
      </mesh>
    </>
  );
}
