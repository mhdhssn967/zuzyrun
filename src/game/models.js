import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { applyCurve } from './curve';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
function makeGLTF() {
  const l = new GLTFLoader();
  l.setDRACOLoader(dracoLoader);
  return l;
}

// Shared geometries/materials – every obstacle reuses these (no per-object allocations)
const std = (c, o = {}) => applyCurve(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o }));
const glow = (c, k = 2.6) => applyCurve(new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false }));

const geo = {
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  sph: new THREE.SphereGeometry(1, 14, 10),
  box: new THREE.BoxGeometry(1, 1, 1),
  cone: new THREE.ConeGeometry(1, 1, 12),
  torus: new THREE.TorusGeometry(1, 0.25, 8, 16),
  boulder: new THREE.DodecahedronGeometry(0.55, 1),
};
const mat = {
  bark: std('#7a4630'), ring: std('#f0cf9c'), snow: std('#f7f4ff', { roughness: 1 }),
  red: std('#e8283f'), white: std('#fffafa'), green: std('#1c9b5b'), black: std('#26232e'),
  carrot: std('#ff8a1f'), berry: glow('#ff4d5e', 1.8), ribbon: glow('#ffe9a8', 1.8),
};
const bulbs = ['#ff4d5e', '#ffd36b', '#7ff0ff', '#ff8ae6'].map((c) => glow(c, 3));
const giftMats = ['#e8283f', '#2f7bff', '#ffb81f', '#a64cff'].map((c) => std(c, { roughness: 0.4 }));

function mk(g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
  const o = new THREE.Mesh(g, m);
  o.position.set(...p); o.scale.set(...s); o.rotation.set(...r);
  return o;
}
const Z = Math.PI / 2;

// Jump over me
export function makeLog() {
  const g = new THREE.Group();
  g.add(mk(geo.cyl, mat.bark, [0, 0.42, 0], [0.42, 2.3, 0.42], [0, 0, Z]));
  [-1, 1].forEach((s) => g.add(mk(geo.cyl, mat.ring, [s * 1.151, 0.42, 0], [0.36, 0.02, 0.36], [0, 0, Z])));
  g.add(mk(geo.cyl, mat.red, [0, 0.42, 0], [0.46, 0.22, 0.46], [0, 0, Z]));
  g.add(mk(geo.sph, mat.snow, [0, 0.84, 0], [0.95, 0.2, 0.3]));
  [[-0.25, 0.97, 0.05], [0, 1.0, 0.1], [0.25, 0.97, 0.05]].forEach((p) => g.add(mk(geo.sph, mat.berry, p, [0.09, 0.09, 0.09])));
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

// Roll under me
export function makeGate() {
  const g = new THREE.Group();
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 5; i++) g.add(mk(geo.cyl, i % 2 ? mat.white : mat.red, [s * 1.05, 0.2 + i * 0.4, 0], [0.14, 0.4, 0.14]));
    g.add(mk(geo.sph, bulbs[s > 0 ? 1 : 2], [s * 1.05, 2.1, 0], [0.2, 0.2, 0.2]));
  });
  g.add(mk(geo.cyl, mat.green, [0, 1.55, 0], [0.24, 2.2, 0.24], [0, 0, Z]));
  for (let i = 0; i < 7; i++) g.add(mk(geo.sph, bulbs[i % 4], [-1 + i * 0.333, 1.38, 0.18], [0.09, 0.09, 0.09]));
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

const gateTexUrls = [
  '/environment/gates/9824fc65-6de1-4b17-91ab-4986d461233a.webp',
  '/environment/gates/d1fc2540-db01-4e97-b351-588fa4f8c05d.webp',
];
const gateMats = gateTexUrls.map((url) => {
  const tex = new THREE.TextureLoader().load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  return applyCurve(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
});

// Roll-only tall gate (upper portion covered with solid wall)
export function makeTallGate(i = 0) {
  const g = new THREE.Group();
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 10; i++) g.add(mk(geo.cyl, i % 2 ? mat.white : mat.red, [s * 1.05, 0.2 + i * 0.4, 0], [0.14, 0.4, 0.14]));
    g.add(mk(geo.sph, bulbs[s > 0 ? 1 : 2], [s * 1.05, 4.15, 0], [0.2, 0.2, 0.2]));
  });
  g.add(mk(geo.box, gateMats[i % gateMats.length], [0, 2.7, 0], [2.1, 2.6, 0.32]));
  g.add(mk(geo.box, mat.snow, [0, 4.05, 0], [2.18, 0.16, 0.38]));
  for (let i = 0; i < 7; i++) g.add(mk(geo.sph, bulbs[i % 4], [-1 + i * 0.333, 1.45, 0.2], [0.09, 0.09, 0.09]));
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

let snowmanPromise = null;
function loadSnowmanModel() {
  if (snowmanPromise) return snowmanPromise;
  const loader = new GLTFLoader();
  snowmanPromise = new Promise((resolve) => {
    loader.load(
      encodeURI('/environment/Yeti by Quaternius - xtMYEVzyw0.glb'),
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const scale = size.y > 0 ? 2.6 / size.y : 1;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        const wrapper = new THREE.Group();
        wrapper.add(model);
        wrapper.traverse((o) => {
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
                applyCurve(m);
              });
            }
          }
        });
        resolve({ wrapper, animations: gltf.animations || [] });
      },
      undefined,
      () => resolve(null)
    );
  });
  return snowmanPromise;
}

// Switch lanes
export function makeSnowman() {
  const g = new THREE.Group();
  loadSnowmanModel().then((res) => {
    if (!res) return;
    const cloned = cloneSkinned(res.wrapper);
    g.add(cloned);
    if (res.animations.length) {
      const mixer = new THREE.AnimationMixer(cloned);
      const clip = res.animations.find((c) => /attack/i.test(c.name)) || res.animations[0];
      const act = mixer.clipAction(clip);
      act.play();
      g.userData.mixer = mixer;
    }
  });
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

// Collectible
export const COLLECTIBLE_ITEMS = [
  ['/environment/collectibles/Apple.glb', 0.6, '#ff3b30', [0, 0, 0]],
  ['/environment/collectibles/banana.glb', 0.75, '#ffe100', [Math.PI / 2, Math.PI, 0]],
  ['/environment/collectibles/Blueberries.glb', 0.75, '#4361ee', [0, 0, 0]],
  ['/environment/collectibles/Cashew.glb', 0.75, '#f4d35e', [30, 20, 0]],
  ['/environment/collectibles/Cherry.glb', 0.85, '#e63946', [70, 0, 0]],
  ['/environment/collectibles/Chocolate.glb', 1.2, '#7b4b2a', [70, 0, 0]],
  ['/environment/collectibles/coconut.glb', 0.75, '#22c55e', [7, 5, 0]],
  ['/environment/collectibles/icecream.glb', 0.75, '#ff8ae6', [7, 0, 0]],
  ['/environment/collectibles/Milk.glb', 0.75, '#e0f7fa', [0, 0, 0]],
  ['/environment/collectibles/Peanut.glb', 0.75, '#e9c46a', [0, 0, 70]],
  ['/environment/collectibles/Strawberry.glb', 0.75, '#ff3366', [Math.PI / 6, 0, 0]],
];

const glbCache = {};
const glbSyncCache = {};
function loadScaledGLB(url, targetH = 0.75, rot = [0, 0, 0]) {
  if (glbCache[url]) return glbCache[url];
  const loader = makeGLTF();
  glbCache[url] = new Promise((resolve) => {
    loader.load(
      encodeURI(url),
      (gltf) => {
        const model = gltf.scene;
        model.rotation.set(rot[0], rot[1], rot[2]);
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = targetH / maxDim;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        const wrapper = new THREE.Group();
        wrapper.add(model);
        wrapper.traverse((o) => {
          if (o.isMesh && o.material) {
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach(applyCurve);
          }
        });
        glbSyncCache[url] = wrapper;
        resolve(wrapper);
      },
      undefined,
      () => resolve(null)
    );
  });
  return glbCache[url];
}

export function setGiftType(g, typeIdx) {
  if (g.userData.typeIdx === typeIdx) return;
  g.userData.typeIdx = typeIdx;
  g.clear();
  const [url, targetH, , rot] = COLLECTIBLE_ITEMS[typeIdx % COLLECTIBLE_ITEMS.length];
  if (glbSyncCache[url]) {
    g.add(glbSyncCache[url].clone());
  } else {
    loadScaledGLB(url, targetH, rot).then((src) => {
      if (src && g.userData.typeIdx === typeIdx) g.add(src.clone());
    });
  }
}

export function makeGift(i = 0) {
  const g = new THREE.Group();
  setGiftType(g, i % COLLECTIBLE_ITEMS.length);
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

// Preload all collectible GLBs once at startup to prevent mid-run hitching
COLLECTIBLE_ITEMS.forEach(([url, targetH, , rot]) => loadScaledGLB(url, targetH, rot));

export function makeEgg() {
  const g = new THREE.Group();
  loadScaledGLB('/environment/collectibles/egg.glb', 1.5).then((src) => {
    if (!src) return;
    g.add(src.clone());
    const outline = src.clone();
    outline.scale.setScalar(1.14);
    const auraMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#ffe866', transparent: true, opacity: 0.75, side: THREE.BackSide, toneMapped: false }));
    outline.traverse((o) => { if (o.isMesh) o.material = auraMat; });
    g.add(outline);
  });
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

export function makeBoost() {
  const g = new THREE.Group();
  loadScaledGLB('/environment/collectibles/boost.glb', 1.3).then((src) => {
    if (!src) return;
    g.add(src.clone());
    const outline = src.clone();
    outline.scale.setScalar(1.14);
    const auraMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.75, side: THREE.BackSide, toneMapped: false }));
    outline.traverse((o) => { if (o.isMesh) o.material = auraMat; });
    g.add(outline);
  });
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

export function makeGoldCoin() {
  const g = new THREE.Group();
  loadScaledGLB('/environment/gold coin.glb', 1.4).then((src) => {
    if (!src) return;
    const coin = src.clone();
    coin.traverse((o) => {
      if (o.isMesh && o.material) {
        const m = o.material.clone();
        m.userData._curved = false;
        if (m.emissive) { m.emissive.set('#ffaa00'); m.emissiveIntensity = 0.45; }
        if (typeof m.metalness === 'number') m.metalness = 0.55;
        if (typeof m.roughness === 'number') m.roughness = 0.25;
        applyCurve(m);
        o.material = m;
      }
    });
    g.add(coin);
  });
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));

  // Rotating golden light rays behind the coin
  const rayGroup = new THREE.Group();
  rayGroup.position.set(0, 0.72, -0.06);
  const rayMat = applyCurve(new THREE.MeshBasicMaterial({
    color: '#FFE600',
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  }));
  const rayGeo = new THREE.PlaneGeometry(0.22, 8.5);
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.rotation.z = (i * Math.PI) / 4;
    rayGroup.add(ray);
  }
  g.add(rayGroup);
  g.userData.rays = rayGroup;
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [0.68, 1.05, 0.15],
    [-0.68, 0.9, -0.15],
    [0.35, 1.22, -0.22],
    [-0.4, 0.32, 0.22],
    [0.6, 0.38, -0.2],
    [-0.62, 1.15, 0.18],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

// Falling & rolling snow boulder
export function makeBoulder() {
  const g = new THREE.Group();
  g.scale.set(1.5, 1.5, 1.5);
  const inner = new THREE.Group();
  inner.position.y = 0.5;
  inner.add(mk(geo.boulder, mat.snow));
  g.add(inner);
  g.userData.inner = inner;
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

// Special Sleigh Powerup Collectible
export function makeSleighPickup() {
  const g = new THREE.Group();
  loadScaledGLB('/environment/sleigh.glb', 1.5).then((src) => {
    if (!src) return;
    g.add(src.clone());
    const outline = src.clone();
    outline.scale.setScalar(1.14);
    const auraMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#ffd700', transparent: true, opacity: 0.75, side: THREE.BackSide, toneMapped: false }));
    outline.traverse((o) => { if (o.isMesh) o.material = auraMat; });
    g.add(outline);
  });
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

let stagPromise = null;
function loadStagModel() {
  if (stagPromise) return stagPromise;
  const loader = new GLTFLoader();
  stagPromise = new Promise((resolve) => {
    loader.load(
      encodeURI('/environment/Stag by Quaternius - tQdzbZ1Cmw.glb'),
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const scale = size.y > 0 ? 1.85 / size.y : 1;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        model.rotation.y = Math.PI; // face forward (-Z)
        const wrapper = new THREE.Group();
        wrapper.add(model);
        wrapper.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
        resolve({ wrapper, animations: gltf.animations || [] });
      },
      undefined,
      () => resolve(null)
    );
  });
  return stagPromise;
}

let sleighPromise = null;
function loadSleighModel() {
  if (sleighPromise) return sleighPromise;
  const loader = new GLTFLoader();
  sleighPromise = new Promise((resolve) => {
    loader.load(
      '/environment/sleigh.glb',
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.z, 0.001);
        const scale = 2.6 / maxDim;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        const wrapper = new THREE.Group();
        wrapper.add(model);
        wrapper.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
        resolve(wrapper);
      },
      undefined,
      () => resolve(null)
    );
  });
  return sleighPromise;
}

// Sleigh + 4 galloping reindeer
export function makeSleighRig() {
  const g = new THREE.Group();
  loadSleighModel().then((src) => {
    if (src) {
      g.add(src.clone());
    } else {
      g.add(mk(geo.box, mat.red, [0, 0.35, 0], [1.65, 0.65, 2.4]));
      g.add(mk(geo.box, mat.ribbon, [0, 0.7, 0], [1.7, 0.1, 2.46]));
    }
  });
  // Curved, sagging golden ropes connecting sleigh to the 4 reindeer + perpendicular cross-ropes
  const rope = (pts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.032, 6, false), mat.ribbon);
  };
  [-1, 1].forEach((s) => {
    g.add(rope([
      [s * 0.65, 0.85, -1.1],
      [s * 0.82, 0.72, -1.95],
      [s * 0.95, 1.15, -2.8],
      [s * 0.95, 0.95, -3.85],
      [s * 0.95, 1.15, -4.9],
    ]));
  });
  [-2.8, -4.9].forEach((z) => {
    g.add(rope([
      [-0.95, 1.15, z],
      [0, 0.98, z],
      [0.95, 1.15, z],
    ]));
  });

  const mixers = [];
  g.userData.mixers = mixers;
  const offsets = [
    [-0.95, 0, -2.8],
    [0.95, 0, -2.8],
    [-0.95, 0, -4.9],
    [0.95, 0, -4.9],
  ];
  loadStagModel().then((res) => {
    if (!res) return;
    const clip = res.animations.find((c) => /gallop|run/i.test(c.name)) || res.animations[0];
    offsets.forEach(([x, y, z], idx) => {
      const deer = cloneSkinned(res.wrapper);
      deer.position.set(x, y, z);
      g.add(deer);
      if (clip) {
        const mixer = new THREE.AnimationMixer(deer);
        const act = mixer.clipAction(clip);
        act.time = idx * 0.15;
        act.play();
        mixers.push(mixer);
      }
    });
  });
  const sparkMat = applyCurve(new THREE.MeshBasicMaterial({ color: '#fff6a8', toneMapped: false }));
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  [
    [1.05, 1.15, 0.2],
    [-1.0, 0.95, -0.3],
    [0.4, 1.45, -0.6],
    [-0.5, 0.35, 0.7],
    [0.85, 0.4, -0.5],
    [-0.9, 1.35, 0.3],
  ].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}
