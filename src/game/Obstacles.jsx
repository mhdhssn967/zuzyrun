import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GAME, LANE_X } from '../config/constants';
import { useGame } from '../store/useGame';
import { runtime, calcScore } from './runtime';
import { makeLog, makeGate, makeTallGate, makeSnowman, makeGift, makeBoulder, makeSleighPickup, makeEgg, makeBoost, makeGoldCoin, setGiftType, COLLECTIBLE_ITEMS } from './models';
import { sfx } from '../audio/sfx';

const POOL = { log: 10, gate: 10, tallGate: 6, snowman: 8, boulder: 6, gift: 40, egg: 3, boost: 2, goldCoin: 3, sleighPickup: 2 };
const BUILD = { log: makeLog, gate: makeGate, tallGate: makeTallGate, snowman: makeSnowman, boulder: makeBoulder, gift: makeGift, egg: makeEgg, boost: makeBoost, goldCoin: makeGoldCoin, sleighPickup: makeSleighPickup };
const spacing = (hard = false) => (runtime.v * 0.95 + 6) * (hard ? 0.84 : 1); // keeps rows always jump-able

function spawn(w, type, lane, z, baseY = 0) {
  const o = w.pools[type].find((x) => !x.active);
  if (!o) return;
  o.active = true; o.type = type; o.baseY = baseY; o.tripped = false;
  if (type === 'boulder') {
    o.group.position.set(LANE_X[lane], 20, z - 35);
    if (o.group.userData.inner) o.group.userData.inner.rotation.x = 0;
  } else {
    o.group.position.set(LANE_X[lane], baseY, z);
  }
  o.group.rotation.y = 0;
  o.group.visible = true;
}

function spawnRow(w, z) {
  const free = (Math.random() * 3) | 0;
  const score = calcScore(useGame.getState().gifts);
  const hard = score >= 250;
  const t = Math.min(1, runtime.distance / 1500);
  const empty = (0.35 - 0.2 * t) * (hard ? 0.45 : 1);
  const obstacleLanes = [];

  for (let l = 0; l < 3; l++) {
    if (l === free) continue;
    if (Math.random() < empty) continue;
    obstacleLanes.push(l);
    const r = Math.random();
    const pt = w.playTime;
    let type = r < 0.48 ? 'log' : r < 0.9 ? 'gate' : 'tallGate';
    if (pt >= 60) {
      type = r < 0.34 ? 'log' : r < 0.58 ? 'gate' : r < 0.68 ? 'tallGate' : r < 0.86 ? 'boulder' : 'snowman';
    } else if (pt >= 40) {
      type = r < 0.42 ? 'log' : r < 0.78 ? 'gate' : r < 0.88 ? 'tallGate' : 'snowman';
    }
    spawn(w, type, l, z);
  }

  // Boost (first at 40-75s, then 50-90s interval, prefers obstacle lane)
  let boostSpawned = false;
  if (w.playTime >= w.nextBoostAt) {
    w.nextBoostAt = w.playTime + 50 + Math.random() * 40;
    const bLane = obstacleLanes.length ? obstacleLanes[(Math.random() * obstacleLanes.length) | 0] : free;
    spawn(w, 'boost', bLane, z, 2.2);
    boostSpawned = true;
  }

  // Egg (10% chance if Boost didn't spawn, side lanes only)
  if (!boostSpawned && Math.random() < 0.1) {
    const sideLane = Math.random() < 0.5 ? 0 : 2;
    spawn(w, 'egg', sideLane, z + spacing() * 0.35, 2.2);
  }

  // Shiny Gold Coin in air (only when backend grants spawnGoldCoin, within first 20s)
  if (useGame.getState().spawnGoldCoin && !w.coinSpawned && w.playTime >= 3 && w.playTime <= 20 && runtime.sleighTime <= 0) {
    w.coinSpawned = true;
    spawn(w, 'goldCoin', (Math.random() * 3) | 0, z + spacing() * 0.2, 2.6);
  }

  // Sleigh pickup or Segment-Based Collectible Set
  if (runtime.sleighTime > 0) {
    const typeIdx = (Math.random() * COLLECTIBLE_ITEMS.length) | 0;
    const count = 4 + ((Math.random() * 3) | 0); // 4 to 6 sky fruits
    const cLane = (Math.random() * 3) | 0;
    const SPACING = 5;
    for (let i = 0; i < count; i++) {
      const itemZ = z - i * SPACING;
      const overlaps = w.pools.gift.some(
        (x) => x.active && Math.abs(x.group.position.x - LANE_X[cLane]) < 0.5 && Math.abs(x.group.position.z - itemZ) < 4
      );
      if (overlaps) continue;
      const o = w.pools.gift.find((x) => !x.active);
      if (!o) break;
      setGiftType(o.group, typeIdx);
      o.active = true;
      o.type = 'gift';
      o.baseY = 14.0;
      o.group.position.set(LANE_X[cLane], 14.0, itemZ);
      o.group.rotation.y = 0;
      o.group.visible = true;
    }
  } else if (score >= 100 && w.playTime >= w.nextSleighAt && runtime.sleighTime <= 0 && runtime.boostTime <= 0) {
    w.nextSleighAt = w.playTime + 45 + Math.random() * 40;
    spawn(w, 'sleighPickup', free, z);
  } else if (!boostSpawned && Math.random() < 0.6) {
    const typeIdx = (Math.random() * COLLECTIBLE_ITEMS.length) | 0;
    const count = 3 + ((Math.random() * 4) | 0); // 3 to 6
    const SPACING = 5;
    const lineTotalLength = (count - 1) * SPACING;

    let cLane = (Math.random() * 3) | 0;
    let pattern = 'GROUND';
    if (cLane !== 1) {
      const pr = Math.random();
      pattern = pr < 0.5 ? 'GROUND' : pr < 0.85 ? 'ARC' : 'HIGH';
    }

    let startZ = z;
    if (obstacleLanes.length > 0) {
      const obsLane = obstacleLanes[0];
      if (pattern === 'ARC') {
        cLane = obsLane;
        startZ = z + lineTotalLength / 2;
      } else if (pattern === 'GROUND' && cLane === obsLane) {
        cLane = free;
      }
    }

    for (let i = 0; i < count; i++) {
      const itemZ = startZ - i * SPACING;
      const overlaps = w.pools.gift.some(
        (x) => x.active && Math.abs(x.group.position.x - LANE_X[cLane]) < 0.5 && Math.abs(x.group.position.z - itemZ) < 4
      );
      if (overlaps) continue;

      const progress = count > 1 ? i / (count - 1) : 0.5;
      let y = 0.4;
      if (pattern === 'HIGH') y = 2.5;
      else if (pattern === 'ARC') y = 0.4 + (-4 * 3.8 * Math.pow(progress - 0.5, 2) + 3.8);

      const o = w.pools.gift.find((x) => !x.active);
      if (!o) break;
      setGiftType(o.group, typeIdx);
      o.active = true;
      o.type = 'gift';
      o.baseY = y;
      o.group.position.set(LANE_X[cLane], y, itemZ);
      o.group.rotation.y = 0;
      o.group.visible = true;
    }
  }
}

export default function Obstacles() {
  const w = useMemo(() => {
    const root = new THREE.Group(); const pools = {}; const all = [];
    for (const k in POOL) {
      pools[k] = [];
      for (let i = 0; i < POOL[k]; i++) {
        const group = BUILD[k](i); group.visible = false; root.add(group);
        const o = { group, active: false, type: k, phase: Math.random() * 6 };
        pools[k].push(o); all.push(o);
      }
    }
    const burstGeo = new THREE.SphereGeometry(1, 6, 6);
    const dummy = new THREE.Object3D();
    const bursts = Array.from({ length: 6 }, () => {
      const mat = new THREE.MeshStandardMaterial({ color: '#ffe100', emissive: '#ffe100', emissiveIntensity: 0.5 });
      const m = new THREE.InstancedMesh(burstGeo, mat, 18);
      m.visible = false;
      m.frustumCulled = false;
      root.add(m);
      const particles = Array.from({ length: 18 }, () => ({
        vx: (Math.random() - 0.5) * 4.5,
        vy: Math.random() * 4.5 * 0.8 + 1,
        vz: (Math.random() - 0.5) * 4.5,
        ox: (Math.random() - 0.5) * 0.3,
        oy: (Math.random() - 0.5) * 0.3,
        oz: (Math.random() - 0.5) * 0.3,
      }));
      return { mesh: m, mat, particles, pos: [0, 0, 0], startTime: 0, active: false };
    });
    return { root, pools, all, bursts, dummy, boostMult: 1, since: 0, playTime: 0, nextBoostAt: 40 + Math.random() * 35, nextSleighAt: 0, nextCoinAt: 20 + Math.random() * 20, coinSpawned: false, run: -1 };
  }, []);

  useFrame(({ clock }, dt) => {
    dt = Math.min(dt, 0.05);
    const g = useGame.getState();
    const clear = () => w.all.forEach((o) => { o.active = false; o.group.visible = false; });

    if (g.status === 'menu') { clear(); return; }
    if (w.run !== g.runId) { w.run = g.runId; clear(); w.boostMult = 1; w.since = spacing() - 22; w.playTime = 0; w.nextBoostAt = 40 + Math.random() * 35; w.nextSleighAt = 0; w.nextCoinAt = 20 + Math.random() * 20; w.coinSpawned = false; }

    const playing = g.status === 'playing';
    if (playing && runtime.boostTime > 0) {
      runtime.boostTime = Math.max(0, runtime.boostTime - dt);
      runtime.boostMult = THREE.MathUtils.lerp(runtime.boostMult, 6.0, 0.12);
    } else if (runtime.boostMult > 1.01) {
      runtime.boostMult = THREE.MathUtils.lerp(runtime.boostMult, 1.0, 0.025);
    } else {
      runtime.boostMult = 1.0;
    }
    const dz = runtime.v * runtime.boostMult * dt;
    if (playing) {
      w.playTime += dt;
      w.since += dz;
      const hard = calcScore(g.gifts) >= 250;
      const sp = spacing(hard);
      if (w.since >= sp) { w.since -= sp; spawnRow(w, GAME.spawnZ + w.since); }
    }

    const spawnBurst = (x, y, z, color, big = false) => {
      const b = w.bursts.find((item) => !item.active);
      if (!b) return;
      b.active = true;
      b.big = big;
      b.pos = [x, y, z];
      b.startTime = Date.now();
      b.mat.color.set(color);
      b.mat.emissive.set(color);
      b.mesh.visible = true;
    };

    const now = Date.now();
    for (const b of w.bursts) {
      if (!b.active) continue;
      const elapsed = (now - b.startTime) / 1000;
      const progress = elapsed / 0.8;
      if (progress >= 1) {
        b.active = false;
        b.mesh.visible = false;
        continue;
      }
      const scale = (1 - progress) * 0.15;
      const spread = b.big ? 2.6 : 1;
      for (let i = 0; i < 18; i++) {
        const pt = b.particles[i];
        w.dummy.position.set(
          b.pos[0] + pt.ox + pt.vx * spread * elapsed,
          b.pos[1] + pt.oy + pt.vy * (b.big ? 1.6 : 1) * elapsed - 4.9 * elapsed * elapsed,
          b.pos[2] + pt.oz + pt.vz * spread * elapsed
        );
        w.dummy.scale.setScalar(scale);
        w.dummy.updateMatrix();
        b.mesh.setMatrixAt(i, w.dummy.matrix);
      }
      b.mesh.instanceMatrix.needsUpdate = true;
    }

    const p = runtime.player, t = clock.elapsedTime;
    for (const o of w.all) {
      if (!o.active) continue;
      const gr = o.group;
      gr.position.z += dz;
      const z = gr.position.z;
      if (z > GAME.despawnZ) { o.active = false; gr.visible = false; continue; }
      if (o.type === 'gift' && runtime.boostTime > 0 && z > -22 && z < 3) {
        gr.position.x = THREE.MathUtils.lerp(gr.position.x, p.x, Math.min(1, dt * 28));
        o.baseY = THREE.MathUtils.lerp(o.baseY || 0, p.y, Math.min(1, dt * 28));
        gr.position.y = THREE.MathUtils.lerp(gr.position.y, p.y + 0.4, Math.min(1, dt * 28));
        gr.rotation.y += dt * 15;
      }
      if (o.type === 'gift' || o.type === 'sleighPickup' || o.type === 'boost') {
        gr.position.y = (o.baseY || 0) + Math.sin(t * 3 + o.phase) * 0.15;
        gr.rotation.y = o.phase + t * 2;
      }
      if (o.type === 'egg' || o.type === 'goldCoin') {
        gr.position.y = (o.baseY || 0) + Math.sin(t * 3 + o.phase) * 0.15;
        gr.rotation.y = o.phase + t * 4;
        if (gr.userData.rays) {
          gr.userData.rays.rotation.y = -gr.rotation.y;
          gr.userData.rays.rotation.z += dt * 1.1;
        }
      }
      if (o.type === 'boulder') {
        if (gr.position.y > 0.3) {
          gr.position.y -= dt * 40;
          if (gr.position.y < 0.3) gr.position.y = 0.3;
        }
        gr.position.z += dt * 15;
        if (gr.userData.inner) gr.userData.inner.rotation.x += dt * 10;
      }
      if (gr.userData.mixer) gr.userData.mixer.update(dt);
      if (!playing) continue;

      const dx = Math.abs(gr.position.x - p.x);
      let hit = false;
      switch (o.type) {
        case 'log':
          if (Math.abs(z) < 0.6 && dx < 1 && p.y < 0.84) {
            if (runtime.shieldTime > 0 || runtime.boostTime > 0) break;
            if (!o.tripped && runtime.tripCount === 0) {
              o.tripped = true;
              const nowMs = Date.now();
              runtime.tripCount = 1;
              runtime.tripUntil = nowMs + 1000;
              runtime.tripResetAt = nowMs + 4000;
              navigator.vibrate?.([80, 40, 80]);
              sfx.pop();
            } else if (!o.tripped) {
              hit = true;
            }
          }
          break;
        case 'gate': hit = Math.abs(z) < 0.5 && dx < 1.1 && !p.rolling && p.y < 1.85; break;
        case 'tallGate': hit = Math.abs(z) < 0.5 && dx < 1.1 && !p.rolling && p.y < 4.2; break;
        case 'snowman': hit = Math.abs(z) < 0.9 && dx < 1.1 && p.y < 3.0; break;
        case 'boulder': hit = Math.abs(z) < 0.6 && dx < 0.6 && p.y < 1.0; break;
        case 'gift':
          if (Math.abs(z) < 1.2 && dx < 0.9 && Math.abs(p.y - (o.baseY || 0)) < 1.8) {
            const item = COLLECTIBLE_ITEMS[gr.userData.typeIdx || 0];
            const col = item?.[2] || '#ffe100';
            const name = item?.[0]?.split('/').pop()?.replace('.glb', '') || 'Item';
            spawnBurst(gr.position.x, gr.position.y + 0.4, gr.position.z, col);
            o.active = false; gr.visible = false; g.addGift(); g.setLastPickup(name); sfx.pop();
          }
          break;
        case 'egg':
          if (p.y > 0.6 && Math.abs(z) < 1.05 && dx < 1.05 && Math.abs(p.y - (o.baseY || 2.2)) < 1.6) {
            spawnBurst(gr.position.x, gr.position.y + 0.5, gr.position.z, '#fef301');
            o.active = false; gr.visible = false; runtime.bonusPoints += 10; g.setLastPickup('Egg +10'); g.popEgg(); sfx.levelup();
          }
          break;
        case 'boost':
          if (p.y > 0.6 && Math.abs(z) < 1.05 && dx < 1.05 && Math.abs(p.y - (o.baseY || 2.2)) < 1.6) {
            spawnBurst(gr.position.x, gr.position.y + 0.5, gr.position.z, '#a855f7');
            o.active = false; gr.visible = false; runtime.boostTime = 5; runtime.shieldTime = Math.max(runtime.shieldTime, 7); runtime.bonusPoints += 5; g.setLastPickup('Boost! +5'); sfx.nitro();
          }
          break;
        case 'goldCoin':
          if (p.y > 0.8 && Math.abs(z) < 1.1 && dx < 1.1 && Math.abs(p.y - (o.baseY || 2.6)) < 1.7) {
            ['#ffd700', '#ff3b5c', '#22c55e', '#3b82f6', '#a855f7', '#ff9f1c'].forEach((c, idx) =>
              spawnBurst(gr.position.x + (idx % 3 - 1) * 0.6, gr.position.y + (idx < 3 ? 0.4 : -0.2), gr.position.z, c, true)
            );
            o.active = false; gr.visible = false; g.winGoldCoin(); sfx.reward();
          }
          break;
        case 'sleighPickup':
          if (Math.abs(z) < 1.1 && dx < 1.2 && p.y < 1.2) { o.active = false; gr.visible = false; runtime.sleighTime = 12; g.setLastPickup('Sleigh!'); sfx.sleigh(); }
          break;
        default: break;
      }
      if (hit && runtime.shieldTime <= 0 && runtime.boostTime <= 0) { sfx.hit(); g.die(); return; }
    }
  });

  return <primitive object={w.root} />;
}
