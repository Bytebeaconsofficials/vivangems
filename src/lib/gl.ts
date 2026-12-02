import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Cut, GemKey } from './products';

/** WebGL2 renderer + scene with a studio environment for metal and stone reflections. */
export function createStage(canvas: HTMLCanvasElement, bg: string) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  // perf: the frame cost is GPU fill, so cap pixels and run the refraction pass at half resolution
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.transmissionResolutionScale = 0.5;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const dispose = () => {
    scene.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    scene.environment?.dispose();
    renderer.dispose();
  };
  return { renderer, scene, dispose };
}

export const gold = (color = 0xe2bd74) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.2 });

/** Round brilliant profile (culet → girdle → crown → table), 16 facets. */
export const brilliantGeometry = () =>
  new THREE.LatheGeometry([[0, -0.42], [0.5, 0], [0.5, 0.04], [0.31, 0.18], [0, 0.18]].map(([x, y]) => new THREE.Vector2(x, y)), 16);

export function stoneGeometry(cut: Cut) {
  if (cut === 'cabochon') {
    const g = new THREE.SphereGeometry(0.5, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2); // dome only
    g.scale(1, 0.75, 1.25);
    return g;
  }
  const g = brilliantGeometry();
  if (cut === 'pear') g.scale(1, 1, 1.4);
  return g;
}

let moss: THREE.CanvasTexture | undefined;
function mossTexture() { // emerald "jardin": soft inclusions, painted once
  if (moss) return moss;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2f9a64'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, s = 4 + Math.random() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, s), dark = Math.random() < 0.55;
    gr.addColorStop(0, dark ? 'rgba(6,46,26,.55)' : 'rgba(120,200,140,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  moss = new THREE.CanvasTexture(c); moss.colorSpace = THREE.SRGBColorSpace;
  return moss;
}

const gemCache = new Map<GemKey, THREE.MeshPhysicalMaterial>();
/** One shared physical material per gem: refraction + dispersion, no extra library. */
export function gemMaterial(key: GemKey) {
  let m = gemCache.get(key);
  if (m) return m;
  const base = { roughness: 0, metalness: 0, specularIntensity: 1, flatShading: true, envMapIntensity: 3 };
  switch (key) {
    case 'diamond':
      m = new THREE.MeshPhysicalMaterial({ ...base, color: 0xffffff, transmission: 0.55, thickness: 0.4, ior: 2.42, dispersion: 4 });
      break;
    case 'emerald':
      m = new THREE.MeshPhysicalMaterial({ ...base, flatShading: false, color: 0x9fe0b4, map: mossTexture(), roughness: 0.08, transmission: 0.35, thickness: 1.2,
        ior: 1.57, attenuationColor: new THREE.Color(0x0b4d2c), attenuationDistance: 0.7, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6 });
      break;
    case 'sapphire':
      m = new THREE.MeshPhysicalMaterial({ ...base, color: 0x4a6ff0, transmission: 0.6, thickness: 0.6, ior: 1.77, dispersion: 1,
        attenuationColor: new THREE.Color(0x0b1f7a), attenuationDistance: 0.45, envMapIntensity: 2.5 });
      break;
    case 'ruby':
      m = new THREE.MeshPhysicalMaterial({ ...base, color: 0xe2344f, transmission: 0.6, thickness: 0.6, ior: 1.76, dispersion: 1,
        attenuationColor: new THREE.Color(0x5a0614), attenuationDistance: 0.45, envMapIntensity: 2.5 });
      break;
  }
  gemCache.set(key, m);
  return m;
}
