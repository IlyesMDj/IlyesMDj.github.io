// Chat tigré façon PS2 : peu de facettes, pelage peint en gros pixels, collier bleu et grelot.
import * as THREE from "three";
import { at, ball, cyl, glow, group, mat, mesh, prop, range, seeded, skin, texture } from "./kit";

type RGB = [number, number, number];
const blend = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t))) as RGB;
const DARK: RGB = [54, 42, 38], FUR: RGB = [138, 113, 96], PALE: RGB = [206, 178, 152], PINK: RGB = [190, 112, 100];

/** Peint un pelage point par point : `color` reçoit u (tour du corps, 0 = devant ou dessus) et v (longueur). */
function fur(w: number, h: number, seed: number, color: (u: number, v: number, wave: number) => RGB) {
  const map = texture(w, h, (c) => {
    const r = seeded(seed), image = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // Distance au centre : les deux côtés du chat se répondent.
      const u = Math.abs((((x + 0.5) / w + 0.5) % 1) - 0.5) * 2, v = 1 - (y + 0.5) / h;
      const wave = Math.sin(u * 7 + v * 5) * 0.5 + Math.sin(u * 17 - v * 11) * 0.3;
      const tone = color(u, v, wave), hair = 0.82 + r() * 0.36;
      tone.forEach((t, i) => (image.data[(y * w + x) * 4 + i] = t * hair));
      image.data[(y * w + x) * 4 + 3] = 255;
    }
    c.putImageData(image, 0, 0);
  }, { sharp: true });
  // Un peu de lumière propre : sans elle, la nuit bleue mange le brun.
  return skin(map, { emissive: "#fff", emissiveMap: map, emissiveIntensity: 0.14 });
}
const stripes = (x: number, sharpness = 2.2) => Math.min(1, Math.max(0, Math.sin(x) * sharpness - sharpness * 0.25));

type Ring = { x?: number; y: number; z: number; a: number; b: number };
/** Peau tendue sur des anneaux. `up` : anneaux couchés, empilés vers le haut ; sinon debout, enfilés vers l'avant. */
function loft(rings: Ring[], sides: number, m: THREE.Material, up: boolean) {
  const p: number[] = [], uv: number[] = [], index: number[] = [];
  rings.forEach(({ x = 0, y, z, a, b }, k) => {
    for (let i = 0; i <= sides; i++) {
      const t = (i / sides) * Math.PI * 2, s = Math.sin(t) * a, c = Math.cos(t) * b;
      if (up) p.push(x + s, y, z + c);
      else p.push(x + s, y + c, z);
      uv.push(i / sides, k / (rings.length - 1));
      if (!k || !i) continue;
      const n = k * (sides + 1) + i, below = n - sides - 1;
      if (up) index.push(below - 1, below, n, below - 1, n, n - 1);
      else index.push(below - 1, n, below, below - 1, n - 1, n);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return mesh(g, m);
}

export function cat() {
  const coat = fur(64, 64, 11, (u, v, wave) => {
    const base = blend(PALE, FUR, u * 3.2 - 0.2);
    return blend(base, DARK, stripes(v * 27 + wave * 2.6 + u * 3) * (0.25 + u * 0.7) + Math.max(0, u - 0.86) * 4);
  });
  const limb = fur(24, 48, 5, (u, v, wave) => blend(blend(FUR, PALE, 0.35 + (0.22 - v) * 3), DARK, stripes(v * 24 + wave * 1.5) * 0.65 * Math.min(1, v * 4)));
  const tailCoat = fur(16, 64, 23, (_u, v, wave) => blend(FUR, DARK, stripes(v * 44 + wave) * 0.85 + (v > 0.9 ? 1 : 0)));
  // Visage : u part du dessus du crâne, v va de la nuque au nez.
  const face = fur(96, 64, 31, (u, v, wave) => {
    let tone = blend(FUR, PALE, (v - 0.55) * 1.7 + (u - 0.62) * 1.6);
    if (u < 0.3 && v < 0.74) tone = blend(tone, DARK, stripes(u * 62 + 1.2, 3) * 0.85);
    if (u > 0.3 && u < 0.72 && v < 0.62) tone = blend(tone, DARK, stripes(u * 34 + v * 9 + wave * 0.8, 2.6) * 0.8);
    if (u > 0.42 && u < 0.6 && v > 0.76 && v < 0.94) tone = blend(tone, DARK, Math.sin(u * 150) * Math.sin(v * 130) > 0.45 ? 0.7 : 0);
    if (v > 0.86 && u < 0.4) tone = blend(PINK, DARK, u > 0.32 ? 0.6 : 0.1);
    return tone;
  });

  const body = group(
    loft([{ y: 0, z: -0.08, a: 0.46, b: 0.56 }, { y: 0.2, z: -0.1, a: 0.56, b: 0.64 }, { y: 0.5, z: -0.07, a: 0.53, b: 0.58 }, { y: 0.85, z: 0.03, a: 0.44, b: 0.47 }, { y: 1.15, z: 0.12, a: 0.36, b: 0.38 }, { y: 1.42, z: 0.17, a: 0.27, b: 0.3 }, { y: 1.62, z: 0.18, a: 0.24, b: 0.26 }], 12, coat, true),
    ...[-1, 1].flatMap((s) => {
      const thigh = ball(0.36, coat, s * 0.36, 0.33, 0.02, 9, 7);
      thigh.scale.set(0.72, 0.95, 1.25);
      if (s < 0) thigh.rotation.y = Math.PI; // Même côté du pelage vers l'extérieur.
      const foot = ball(0.15, limb, s * 0.42, 0.09, 0.42, 8, 5);
      foot.scale.set(0.95, 0.65, 1.6);
      const paw = ball(0.14, limb, s * 0.17, 0.08, 0.6, 8, 5);
      paw.scale.set(1, 0.65, 1.35);
      return [thigh, foot, paw, loft([{ x: s * 0.17, y: 0.04, z: 0.53, a: 0.115, b: 0.12 }, { x: s * 0.17, y: 0.4, z: 0.47, a: 0.12, b: 0.13 }, { x: s * 0.18, y: 0.75, z: 0.35, a: 0.17, b: 0.17 }, { x: s * 0.16, y: 0.98, z: 0.24, a: 0.16, b: 0.16 }], 8, limb, true)];
    }),
  );

  // Collier et grelot.
  const collar = mesh(new THREE.TorusGeometry(0.29, 0.045, 5, 16), mat("#1597ee", { emissive: "#0a4f9a", emissiveIntensity: 0.5 }), 0, 1.4, 0.18);
  collar.rotation.x = Math.PI / 2 + 0.2;
  const bell = ball(0.075, mat("#d9d2c4"), 0, 1.25, 0.53, 8, 6);
  body.add(collar, bell, ball(0.022, glow("#fff"), -0.025, 1.28, 0.59, 5, 4), ball(0.018, mat("#17131a"), 0, 1.215, 0.592, 5, 4));

  const iris = texture(32, 32, (c) => {
    const g = c.createRadialGradient(16, 16, 3, 16, 16, 16);
    [[0, "#e9d65a"], [0.55, "#d79a1e"], [0.85, "#8a5a12"], [1, "#1a1210"]].forEach(([s, v]) => g.addColorStop(s as number, v as string));
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    c.fillStyle = "#0b0a10";
    c.beginPath();
    c.ellipse(16, 16, 6, 9, 0, 0, 7);
    c.fill();
    c.fillStyle = "#fff";
    c.fillRect(17, 9, 4, 4);
  });
  const lid = glow("#1c1412");
  /** Œil en amande : deux arcs qui se rejoignent en pointe. */
  const almond = (w: number, h: number, m: THREE.Material) => {
    const shape = new THREE.Shape(range(16).map((i) => {
      const t = (i / 16) * Math.PI * 2, c = Math.cos(t);
      return new THREE.Vector2(c * w, Math.sin(t) * h * (1 - 0.25 * c * c));
    }));
    const g = new THREE.ShapeGeometry(shape), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, 0.5 + p.getX(i) / (2 * w), 0.5 + p.getY(i) / (2 * w));
    return mesh(g, m);
  };
  const eye = (s: number) => {
    const e = group(almond(0.125, 0.084, lid), at(almond(0.1, 0.062, glow("#fff", { map: iris })), 0, -0.004, 0.008));
    e.position.set(s * 0.19, 0, 0);
    e.rotation.set(-0.34, s * 0.72, s * 0.3);
    return e;
  };
  const eyes = group(eye(-1), eye(1));
  eyes.position.set(0, 0.075, 0.3);
  const ear = (s: number) => {
    const inner = cyl(0.015, 0.125, 0.24, mat("#c98f84", { emissive: "#c98f84", emissiveIntensity: 0.12 }), 0, -0.02, 0.06, 4);
    inner.scale.z = 0.45;
    const outer = cyl(0.03, 0.2, 0.32, coat, 0, 0, 0, 5);
    outer.scale.z = 0.55;
    return Object.assign(group(outer, inner), {}).rotateZ(s * -0.3).rotateY(s * 0.35);
  };
  const ears = [-1, 1].map((s) => {
    const e = ear(s);
    e.position.set(s * 0.25, 0.4, -0.04);
    return e;
  });
  const r = seeded(9);
  const hairs = [-1, 1].flatMap((s) => range(5).flatMap((i) => {
    const y = -0.1 - i * 0.018;
    return [s * 0.11, y, 0.42, s * (0.42 + r() * 0.1), y + 0.1 - i * 0.055, 0.36 - r() * 0.12];
  })).concat([-1, 1].flatMap((s) => range(2).flatMap((i) => [s * 0.15, 0.15, 0.27, s * (0.2 + i * 0.09), 0.4 + i * 0.03, 0.4])));
  const whiskers = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(hairs, 3)), new THREE.LineBasicMaterial({ color: "#d9dcf0", transparent: true, opacity: 0.13 }));
  const skull = loft([{ y: -0.02, z: -0.37, a: 0.05, b: 0.05 }, { y: 0, z: -0.3, a: 0.25, b: 0.24 }, { y: 0.02, z: -0.12, a: 0.38, b: 0.35 }, { y: 0.01, z: 0.08, a: 0.39, b: 0.34 }, { y: -0.02, z: 0.23, a: 0.31, b: 0.27 }, { y: -0.07, z: 0.34, a: 0.2, b: 0.18 }, { y: -0.09, z: 0.44, a: 0.14, b: 0.115 }, { y: -0.07, z: 0.485, a: 0.06, b: 0.05 }, { y: -0.07, z: 0.49, a: 0.002, b: 0.002 }], 14, face, false);
  const head = group(skull, eyes, ...ears, whiskers);
  head.position.set(0, 1.78, 0.24);
  head.scale.setScalar(1.14);
  body.add(head);

  const curve = new THREE.CatmullRomCurve3([[0.2, 0.14, -0.45], [0.72, 0.1, -0.25], [0.98, -0.02, 0.3], [0.98, -0.65, 0.58], [1.1, -1.2, 0.6], [1.32, -1.38, 0.62]].map((v) => new THREE.Vector3(...(v as [number, number, number]))));
  const tube = new THREE.TubeGeometry(curve, 20, 0.095, 7);
  // Le tube range la longueur dans u : on l'échange avec v, comme pour le reste du pelage.
  const uv = tube.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
  const tail = mesh(tube, tailCoat);
  body.add(tail); // La queue suit le corps quand il saute.
  return { group: prop(group(body), { toy: "cat" }), body, head, eyes, tail };
}
