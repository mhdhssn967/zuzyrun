import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { THEME } from '../config/theme';
import { applyCurve } from './curve';

export const CHUNK_L = 36;
const WHITE = new THREE.Color('#ffffff');

const rng = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const ENV_URLS = [
  '/environment/Snow Tree by Jarlan Perez - 1H99E82pKYS.glb',
  '/environment/Tree - with snow by Jakers_H - 269i7SjGmUt.glb',
  '/environment/Iceberg by Poly by Google - 9U2KjmvOJvY.glb',
  '/environment/Snowman Scene by Ben Desai - 5BcmEdjXEib.glb',
];

let envPromise = null;
function loadEnvModels() {
  if (envPromise) return envPromise;
  const loader = new GLTFLoader();
  envPromise = Promise.all(
    ENV_URLS.map(
      (url) =>
        new Promise((resolve) => {
          loader.load(
            encodeURI(url),
            (gltf) => {
              const model = gltf.scene;
              const box = new THREE.Box3().setFromObject(model);
              const size = new THREE.Vector3();
              const center = new THREE.Vector3();
              box.getSize(size);
              box.getCenter(center);
              const targetH = url.includes('Iceberg') ? 3.2 : url.includes('Snowman') ? 2.6 : 4.6;
              const scale = size.y > 0 ? targetH / size.y : 1;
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
              resolve(wrapper);
            },
            undefined,
            () => resolve(null)
          );
        })
    )
  ).then((arr) => arr.filter(Boolean));
  return envPromise;
}

const G = {
  orb: new THREE.SphereGeometry(1, 8, 6),
  seg: new THREE.CylinderGeometry(0.09, 0.09, 0.4, 6).translate(0, 0.2, 0),
  rock: new THREE.DodecahedronGeometry(1, 0),
  crystal: new THREE.OctahedronGeometry(1, 0).translate(0, 1, 0),
  ground: new THREE.PlaneGeometry(80, CHUNK_L, 1, 24),
};

function makeGroundTexture() {
  const W = 512, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, 0);
  [[-40, '#1f8f74'], [-14, '#2bb58a'], [-6, '#37c9a0'], [-4.3, '#cfeeff'], [-3.7, '#f4efff'], [0, '#faf6ff'],
    [3.7, '#f4efff'], [4.3, '#cfeeff'], [6, '#37c9a0'], [14, '#2bb58a'], [40, '#1f8f74']]
    .forEach(([p, col]) => g.addColorStop(p / 80 + 0.5, col));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = rng(7);
  const px = (wx) => (wx / 80 + 0.5) * W;
  for (let i = 0; i < 1100; i++) {
    const X = r() * W, Y = r() * H, wx = (X / W - 0.5) * 80;
    const side = Math.abs(wx) > 4.6;
    const cols = side ? ['#43d9a8', '#1d7f6c', '#7be3c2', '#ffffff'] : ['#ffffff', '#cfd8ff', '#ffd9f4'];
    x.globalAlpha = side ? 0.25 : 0.4;
    x.fillStyle = cols[(r() * cols.length) | 0];
    x.beginPath(); x.ellipse(X, Y, 1.5 + r() * (side ? 7 : 2.5), 1 + r() * 3, 0, 0, 6.3); x.fill();
  }
  x.globalAlpha = 0.28; x.fillStyle = '#9fb0ff';
  [-1.2, 1.2].forEach((lx) => { for (let y = 0; y < H; y += 48) x.fillRect(px(lx) - 1.5, y, 3, 26); });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const M = {
  ground: new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 0.95 }),
  wood: new THREE.MeshStandardMaterial({ color: '#6b4a3a', roughness: 1 }),
  leaf: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }),
  snow: new THREE.MeshStandardMaterial({ color: '#f7f4ff', roughness: 1 }),
  stone: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true }),
  glow: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
};
Object.values(M).forEach(applyCurve);

function inst(geo, mat, n, parent) {
  const m = new THREE.InstancedMesh(geo, mat, n);
  parent.add(m);
  return m;
}

export function buildChunk(seed) {
  const r = rng(seed), L = CHUNK_L, root = new THREE.Group();
  const tm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const p = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
  const pick = (a) => a[(r() * a.length) | 0];

  const ground = new THREE.Mesh(G.ground, M.ground);
  ground.rotation.x = -Math.PI / 2; ground.position.z = -L / 2;
  ground.receiveShadow = true;
  root.add(ground);

  // ---- environment GLB trees & icebergs ----
  const trees = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 10; i++) {
      const near = i < 6;
      trees.push({
        x: side * (near ? 5.6 + r() * 7 : 12 + r() * 22),
        z: -r() * L,
        s: near ? 0.85 + r() * 0.65 : 1.3 + r() * 1.3,
        rot: r() * 6.28,
        kind: (r() * 4) | 0,
      });
    }
  });
  const envGroup = new THREE.Group();
  root.add(envGroup);
  loadEnvModels().then((models) => {
    if (!models.length) return;
    trees.forEach((t) => {
      const src = models[t.kind % models.length];
      const clone = src.clone();
      clone.position.set(t.x, 0, t.z);
      clone.rotation.y = t.rot;
      clone.scale.setScalar(t.s);
      envGroup.add(clone);
    });
  });

  // ---- glowing Christmas lights (shared orb mesh) ----
  const orbs = [];
  trees.forEach((t) => {
    if (Math.abs(t.x) > 14 || r() > 0.7) return;
    for (let k = 0; k < 6; k++) {
      const a = r() * 6.28, y = 1.3 + r() * 2.3, rad = Math.max(0.3, 1.5 - (y - 1) * 0.52) * t.s * 0.95;
      orbs.push({ x: t.x + Math.cos(a) * rad, y: y * t.s, z: t.z + Math.sin(a) * rad, s: 0.075 * t.s + 0.04, c: pick(THEME.lightColors) });
    }
  });

  // ---- candy-cane posts along the path ----
  const posts = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 6; i++) {
      const z = -3 - i * 6;
      for (let k = 0; k < 4; k++) posts.push({ x: side * 4.1, y: k * 0.4, z, c: k % 2 ? '#ffffff' : '#e8283f' });
      orbs.push({ x: side * 4.1, y: 1.72, z, s: 0.17, c: i % 2 ? '#ffd36b' : '#7ff0ff' });
    }
  });
  const P = inst(G.seg, M.leaf, posts.length, root);
  posts.forEach((o, i) => { tm.compose(p.set(o.x, o.y, o.z), q.identity(), s.setScalar(1)); P.setMatrixAt(i, tm); P.setColorAt(i, col.set(o.c)); });

  const O = inst(G.orb, M.glow, orbs.length, root);
  orbs.forEach((o, i) => { tm.compose(p.set(o.x, o.y, o.z), q.identity(), s.setScalar(o.s)); O.setMatrixAt(i, tm); O.setColorAt(i, col.set(o.c).multiplyScalar(3)); });

  // ---- mossy rocks ----
  const R = inst(G.rock, M.stone, 10, root);
  let ri = 0;
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 5; i++) {
      const sc = 0.4 + r() * 1.0;
      q.setFromEuler(e.set(r() * 3, r() * 6, 0));
      tm.compose(p.set(side * (4.8 + r() * 5), sc * 0.3, -r() * L), q, s.set(sc, sc * 0.7, sc));
      R.setMatrixAt(ri, tm); R.setColorAt(ri++, col.set(pick(['#5d8f94', '#6f86bd', '#7c70b8', '#4f9a86'])));
    }
  });

  // ---- spirit crystals (bloom!) ----
  const C = inst(G.crystal, M.glow, 6, root);
  let ci = 0;
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 3; i++) {
      const sc = 0.6 + r() * 0.8;
      q.setFromEuler(e.set(0, r() * 6, (r() - 0.5) * 0.3));
      tm.compose(p.set(side * (5 + r() * 6), 0, -r() * L), q, s.set(0.3 * sc, 1.1 * sc, 0.3 * sc));
      C.setMatrixAt(ci, tm); C.setColorAt(ci++, col.set(pick(['#7ff0ff', '#ff8ae6', '#b58cff'])).multiplyScalar(2.4));
    }
  });

  // ---- roadside side banners ----
  for (let i = 0; i < 2; i++) {
    if (r() > 0.65) continue;
    const idx = 1 + ((r() * 8) | 0);
    const url = `/banners/banners/banner${idx}.webp`;
    const scaleFactor = (3.5 + r() * 3) * 1.4;
    const side = i === 0 ? -1 : 1;
    const totalWidth = 7.5;
    const poleInset = (scaleFactor * 2.5 * 0.3) * Math.cos(Math.PI / 4.5);
    const xPos = side * (totalWidth / 2 + 0.8 + poleInset);
    const yPos = scaleFactor / 2 + 1 + r() * 2;
    const zPos = -6 - r() * (L - 12);

    const g = new THREE.Group();
    g.position.set(xPos, yPos, zPos);
    g.rotation.y = -side * (Math.PI / 4.5 + r() * 0.1);
    root.add(g);

    new THREE.TextureLoader().load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const aspect = tex.image && tex.image.height ? tex.image.width / tex.image.height : 1.5;
      const height = scaleFactor;
      const width = scaleFactor * aspect;

      const mat = applyCurve(new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
      g.add(plane);

      const poleLength = yPos + height / 2;
      const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, poleLength, 8);
      const poleMat = applyCurve(new THREE.MeshStandardMaterial({ color: '#333333', roughness: 0.8 }));
      [-width * 0.3, width * 0.3].forEach((px) => {
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(px, -yPos + poleLength / 2, -0.1);
        g.add(pole);
      });
    });
  }

  root.traverse((o) => o.isInstancedMesh && o.computeBoundingSphere?.());
  return root;
}
