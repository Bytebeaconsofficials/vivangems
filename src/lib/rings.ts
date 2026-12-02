import * as THREE from 'three';
import { createStage, gold, gemMaterial, stoneGeometry } from './gl';
import { smooth } from './motion';
import type { GemKey, RingSpec } from './products';

type Seat = { stone: THREE.Mesh; size: number; seatY: number; claws: THREE.Object3D[]; delay: number };
export type Rig = { group: THREE.Group; seats: Seat[]; refeed: { t: number; to: GemKey; swapped: boolean } | null };

const LIFT = 3.2;          // how far above the setting a stone starts its fall
const CLAW_SHUT = 0.15;    // claws lean in over the crown
const CLAW_OPEN = -0.5;    // claws splay out, waiting for a stone
export const STAGE_BG = 0x1c0509;

/** The dark stage both ring views share: renderer, fog, spotlight and a camera looking at the setting. */
export function createRingScene(canvas: HTMLCanvasElement) {
  const { renderer, scene, dispose } = createStage(canvas, '#' + STAGE_BG.toString(16).padStart(6, '0'));
  const fog = new THREE.Fog(STAGE_BG, 9, 15);
  scene.fog = fog;
  scene.environmentIntensity = 1.1;
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50); cam.position.set(0, 0.35, 9.5); cam.lookAt(0, 0.15, 0);
  const spot = new THREE.SpotLight(0xfff1dc, 60, 20, 0.45, 0.6); spot.position.set(0, 6, 4); scene.add(spot);
  /** Fit to the element; `dist` is the base camera distance for a landscape stage. */
  const fit = (el: Element, dist = 9.5) => {
    const b = el.getBoundingClientRect();
    renderer.setSize(b.width, b.height, false); cam.aspect = b.width / b.height;
    cam.position.z = dist * Math.max(1, 1.1 / cam.aspect); cam.updateProjectionMatrix();
    fog.near = cam.position.z + 0.5; fog.far = cam.position.z + 7; // only rings pushed back get dimmed
  };
  return { renderer, scene, cam, fit, dispose };
}

/** A band with open settings: cup + four hinged claws per stone. */
export function buildRing(p: RingSpec): Rig {
  const group = new THREE.Group(), R = 0.8, metal = gold(p.metalColor);
  group.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.065, 24, 160), metal));
  const specs = [{ ang: 0, size: p.cut === 'round' ? 0.38 : 0.5, centre: true }];
  if (p.sideStones) specs.push({ ang: -0.36, size: 0.27, centre: false }, { ang: 0.36, size: 0.27, centre: false });

  const seats = specs.map(({ ang, size, centre }) => {
    const s = new THREE.Group();
    s.position.set(Math.sin(ang) * (R + 0.06), Math.cos(ang) * (R + 0.06), 0); s.rotation.z = -ang;
    const cut = centre ? p.cut : 'round', cab = cut === 'cabochon';
    const cup = new THREE.Mesh(new THREE.CylinderGeometry((cab ? 0.56 : 0.45) * size, 0.22 * size, (cab ? 0.22 : 0.3) * size, 32), metal);
    cup.position.y = 0.1 * size; s.add(cup);
    const stone = new THREE.Mesh(stoneGeometry(cut), gemMaterial(centre ? p.gem : 'diamond'));
    stone.scale.setScalar(size); s.add(stone);
    // a cabochon sits in a closed bezel; faceted stones are held by claws
    const claws = cab ? [] : [0, 1, 2, 3].map(k => {
      const yaw = (k * Math.PI) / 2 + Math.PI / 4, r = 0.44 * size, zs = cut === 'pear' ? 1.4 : 1;
      const hinge = new THREE.Object3D();
      hinge.position.set(Math.cos(yaw) * r, 0.2 * size, Math.sin(yaw) * r * zs);
      hinge.rotation.set(0, -yaw, CLAW_OPEN); // local +x points outward, so rotation.z leans the claw in or out
      const claw = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * size, 0.045 * size, 0.6 * size, 10), metal);
      claw.position.y = 0.3 * size; hinge.add(claw); s.add(hinge);
      return hinge;
    });
    group.add(s);
    return { stone, size, seatY: (cab ? 0.21 : 0.62) * size, claws, delay: centre ? 0 : 0.08 };
  });
  return { group, seats, refeed: null };
}

/**
 * Pose the stones for this frame. `feed(delay)` says how far each stone has been set (0 waiting above, 1 seated);
 * the caller decides what drives it (scroll on the home page, time on a product page).
 */
export function updateRig(rig: Rig, dt: number, feed: (delay: number) => number) {
  // a stone change lifts the old stone out of frame and sets the new one
  let lift = 0;
  const rf = rig.refeed;
  if (rf) {
    rf.t = Math.min(1, rf.t + dt / 1.3);
    if (!rf.swapped && rf.t >= 0.5) { rig.seats[0].stone.material = gemMaterial(rf.to); rf.swapped = true; }
    lift = Math.sin(Math.PI * rf.t);
    if (rf.t >= 1) rig.refeed = null;
  }
  rig.seats.forEach((s, k) => {
    const drop = Math.max(1 - feed(s.delay), k === 0 ? lift : 0);
    s.stone.position.y = s.seatY + drop * LIFT;
    s.stone.rotation.y = drop * 5;
    // a waiting stone has no size: it grows in as it falls, so it never hangs in frame whatever the camera distance
    s.stone.scale.setScalar(s.size * (1 - smooth(0.7, 1, drop)));
    const lean = CLAW_SHUT + (CLAW_OPEN - CLAW_SHUT) * smooth(0, 0.22, drop); // claws close only in the last moment
    s.claws.forEach(c => { c.rotation.z = lean; });
  });
}

/** Swap the centre stone: lift the current one out and set `key`. */
export function refeed(rig: Rig, key: GemKey) {
  const rf = rig.refeed;
  if (rf && !rf.swapped) rf.to = key;                                // still rising: just change what comes down
  else rig.refeed = { t: rf ? 1 - rf.t : 0, to: key, swapped: false }; // descending: rise again from the same height
}
