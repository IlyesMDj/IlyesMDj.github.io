// Outils communs de la chambre 3D : textures dessinées en petit, matières et formes simples, comme sur PS2.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const redraws: (() => void)[] = [];
/** À relancer quand la police est prête ou quand la langue change. */
export const redrawTextures = () => redraws.forEach((f) => f());

/** Texture dessinée au canvas. `sharp` garde les pixels nets (affiches), sinon ils sont lissés. */
export function texture(w: number, h: number, draw: Draw, { sharp = false, repeat = [1, 1] } = {}) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d")!;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  if (sharp) map.magFilter = THREE.NearestFilter;
  map.anisotropy = 4;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat[0], repeat[1]);
  const paint = () => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    draw(c, w, h);
    map.needsUpdate = true;
  };
  paint();
  redraws.push(paint);
  return Object.assign(map, { paint });
}

/** Suite de nombres toujours pareille : la chambre ne change pas d'une visite à l'autre. */
export function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

export const speckle = (c: CanvasRenderingContext2D, w: number, h: number, strength: number, seed = 7) => {
  const r = seeded(seed);
  for (let i = 0; i < w * h * 0.6; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * strength})` : `rgba(0,0,0,${r() * strength})`;
    c.fillRect(Math.floor(r() * w), Math.floor(r() * h), r() > 0.7 ? 2 : 1, 1);
  }
};
const grain = texture(64, 64, (c, w, h) => {
  c.fillStyle = "#eee";
  c.fillRect(0, 0, w, h);
  speckle(c, w, h, 0.16);
});

const cache = new Map<string, THREE.MeshLambertMaterial>();
/** Matière mate avec un léger grain. */
export function mat(color: string, extra: THREE.MeshLambertMaterialParameters = {}) {
  const id = Object.keys(extra).length ? "" : color;
  const known = cache.get(id);
  if (id && known) return known;
  const m = new THREE.MeshLambertMaterial({ color, map: grain, ...extra });
  if (id) cache.set(id, m);
  return m;
}
export const glow = (color: string, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
export const skin = (map: THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ map, ...extra });

export type Mat = THREE.Material | THREE.Material[];
export function mesh(geometry: THREE.BufferGeometry, material: Mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
/** Boîte aux arêtes cassées ; `r` à 0 donne une boîte simple. */
export const box = (w: number, h: number, d: number, m: Mat, x = 0, y = 0, z = 0, r = 0.06) =>
  mesh(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (r1: number, r2: number, h: number, m: Mat, x = 0, y = 0, z = 0, sides = 12) => mesh(new THREE.CylinderGeometry(r1, r2, h, sides), m, x, y, z);
export const ball = (r: number, m: Mat, x = 0, y = 0, z = 0, w = 10, h = 7) => mesh(new THREE.SphereGeometry(r, w, h), m, x, y, z);
export const plane = (w: number, h: number, m: Mat, x = 0, y = 0, z = 0) => mesh(new THREE.PlaneGeometry(w, h), m, x, y, z);
export const lathe = (points: [number, number][], m: Mat, sides = 14) => mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), sides), m);
export const tube = (points: [number, number, number][], r: number, m: Mat, segments = 18) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), segments, r, 6), m);
/** Silhouette épaissie. */
export function extrude(points: [number, number][], depth: number, m: Mat, bevel = 0.05) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 });
  g.translate(0, 0, -depth / 2);
  return mesh(g, m);
}
export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  g.add(...children);
  return g;
}
export function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0, s = 1) {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  o.scale.setScalar(s);
  return o;
}
/** Nomme un objet qui réagit au clic. `open` : fenêtre du bureau ; `toy` : petite animation. */
export function prop<T extends THREE.Object3D>(o: T, action: { open?: string; toy?: string; id?: string }) {
  o.userData.action = action;
  return o;
}
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const pixelFont = (size: number, bold = false) => `${bold ? 700 : 400} ${size}px Silkscreen, monospace`;
