// Les machines : moniteur, tour, clavier, souris, téléphone, baladeur, console, borne d'arcade, radio.
import * as THREE from "three";
import { currentTexts } from "../i18n";
import { at, ball, box, cyl, extrude, glow, group, mat, mesh, pixelFont, plane, prop, range, skin, speckle, texture, tube } from "./kit";

const beige = "#b9bdd8";
const shade = "#7f86ad";
const dark = "#1b1e33";

/** L'écran allumé est à part : il est aussi redessiné par-dessus, en pleine définition. */
export function monitor(screen: THREE.Texture) {
  const w = 5.6, h = 4.2, y = 3.62;
  const glass = plane(w, h, glow("#fff", { map: screen }), 0, y, 0.62);
  glass.castShadow = false;
  const rim = (rw: number, rh: number, x: number, ry: number) => box(rw, rh, 0.34, mat(beige), x, ry, 0.56, 0.07);
  const vents = texture(64, 32, (c) => {
    c.fillStyle = beige;
    c.fillRect(0, 0, 64, 32);
    c.fillStyle = "#3a3f63";
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) c.fillRect(4 + i * 7, 3 + j * 6, 3, 3);
  });
  const led = ball(0.05, glow("#5dff9b"), 2.55, 1.07, 0.76, 6, 4);
  const back = cyl(2.2, 4.1, 2.4, mat(shade), 0, y, -1.5, 4);
  back.geometry.rotateY(Math.PI / 4);
  back.rotation.x = -Math.PI / 2;
  back.scale.set(1.05, 1, 0.82);
  const g = group(
    glass,
    box(w + 0.1, h + 0.1, 0.1, mat("#0a0b18"), 0, y, 0.52, 0),
    box(6.5, 5.3, 0.9, mat(beige), 0, 3.42, 0, 0.12),
    rim(0.42, 5.3, -3.03, 3.42), rim(0.42, 5.3, 3.03, 3.42), rim(6.5, 0.34, 0, 5.9), rim(6.5, 0.72, 0, 1.13),
    back,
    plane(1.1, 0.42, skin(vents), -2.2, 1.13, 0.735), plane(0.9, 0.42, skin(vents), 1.75, 1.13, 0.735),
    cyl(0.16, 0.16, 0.05, mat("#8f95bd"), 0, 1.13, 0.74, 12), box(0.3, 0.14, 0.06, mat(shade), 2.55, 1.25, 0.75, 0.02), led,
    box(1.7, 0.75, 1.1, mat(shade), 0, 0.45, -0.3), box(3.6, 0.2, 2.5, mat(beige), 0, 0.1, 0.1, 0.09),
  );
  g.children[g.children.length - 5].rotation.x = Math.PI / 2;
  return { group: prop(g, { id: "monitor", open: "" }), glass, w, h };
}

export function tower() {
  const front = texture(128, 256, (c, w, h) => {
    c.fillStyle = beige;
    c.fillRect(0, 0, w, h);
    speckle(c, w, h, 0.08);
    const bay = (y: number, bh: number) => {
      c.fillStyle = "#9aa0c6";
      c.fillRect(10, y, 108, bh);
      c.fillStyle = "#e3e6fa";
      c.fillRect(10, y, 108, 2);
      c.fillStyle = "#4b5179";
      c.fillRect(10, y + bh - 2, 108, 2);
    };
    bay(14, 28);
    bay(46, 28);
    c.fillStyle = "#10122a";
    c.fillRect(16, 29, 84, 3);
    c.fillRect(16, 61, 84, 3);
    bay(82, 20);
    c.fillStyle = "#10122a";
    c.fillRect(30, 90, 66, 4);
    // Autocollants triangle, rond, croix, carré.
    c.lineWidth = 4;
    const shapes: [string, () => void][] = [
      ["#49e0a0", () => { c.moveTo(24, 150); c.lineTo(34, 133); c.lineTo(44, 150); c.closePath(); }],
      ["#ff6b81", () => c.arc(68, 142, 9, 0, 7)],
      ["#7da2ff", () => { c.moveTo(24, 164); c.lineTo(42, 182); c.moveTo(42, 164); c.lineTo(24, 182); }],
      ["#ff9be8", () => c.rect(60, 165, 17, 17)],
    ];
    for (const [color, path] of shapes) {
      c.beginPath();
      path();
      c.strokeStyle = color;
      c.stroke();
    }
    c.fillStyle = "#5a608a";
    for (let i = 0; i < 6; i++) c.fillRect(18, 204 + i * 7, 92, 3);
  });
  const note = texture(64, 64, (c, w, h) => {
    c.fillStyle = "#e9e6a4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(0,0,0,.14)";
    c.fillRect(0, 0, w, 9);
    c.fillStyle = "#20244f";
    c.font = pixelFont(8);
    c.textAlign = "center";
    currentTexts().postit.forEach((line, i) => c.fillText(line, 32, 30 + i * 14));
  }, { sharp: true });
  const paper = plane(0.95, 0.95, skin(note), 0.5, 3.95, 2.18);
  paper.rotation.set(-0.06, 0, -0.05);
  const led = ball(0.06, glow("#4d8dff"), 0.8, 3.1, 2.14, 6, 4);
  const g = group(box(2.3, 5.6, 4.2, mat(beige), 0, 2.8, 0, 0.1), plane(2.1, 5.4, skin(front), 0, 2.8, 2.115), paper, led);
  return { group: prop(g, { id: "tower" }), led };
}

const rows = ["Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Backspace",
  "Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP Enter",
  "CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote",
  "ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight"].map((r) => r.split(" "));

export function keyboard() {
  // Toutes les touches tiennent dans un seul objet ; `keys` garde la position de chacune.
  const keys = new Map<string, THREE.Object3D>();
  const g = new THREE.Group();
  const caps = ["#303759", "#454d78", "#5a64a0"].map((c) => new THREE.Color(c));
  const tones: THREE.Color[] = [];
  const add = (code: string, x: number, z: number, w: number, tone = 0) => {
    const key = new THREE.Object3D();
    key.position.set(x, 0.42, z);
    key.scale.x = (w - 0.06) / 0.315;
    key.userData.rest = 0.42;
    keys.set(code, key);
    tones.push(caps[tone]);
  };
  const step = 0.375;
  rows.forEach((codes, r) => {
    let x = -3.05;
    codes.forEach((code, i) => {
      const end = i === 0 || i === codes.length - 1;
      const w = step * (end ? 1.5 : 1);
      add(code, x + w / 2, -0.62 + r * 0.42, w, end ? 1 : 0);
      x += w;
    });
    range(4).forEach((i) => add(`Numpad${r}${i}`, 2.12 + i * step, -0.62 + r * 0.42, step, i === 3 ? 1 : 0));
  });
  ([["ControlLeft", -2.75, 0.6, 1], ["AltLeft", -2.1, 0.6, 1], ["Space", -0.55, 2.35, 2], ["AltRight", 0.98, 0.6, 1], ["ControlRight", 1.55, 0.5, 1], ["Numpad0", 2.3, 0.75, 0], ["NumpadDecimal", 2.87, 0.375, 0], ["NumpadEnter", 3.245, 0.375, 1]] as const)
    .forEach(([code, x, w, tone]) => add(code, x, 1.06, w, tone));
  const all = [...keys.values()];
  const plastic = box(0.315, 0.2, 0.36, mat("#fff"), 0, 0, 0, 0.05);
  const instanced = new THREE.InstancedMesh(plastic.geometry, plastic.material, all.length);
  instanced.receiveShadow = true;
  const refresh = () => {
    all.forEach((k, i) => (k.updateMatrix(), instanced.setMatrixAt(i, k.matrix)));
    instanced.instanceMatrix.needsUpdate = true;
  };
  refresh();
  tones.forEach((c, i) => instanced.setColorAt(i, c));
  g.add(instanced);
  // Boîtier en coin, repose-poignets et touches multimédia.
  const body = extrude([[-1.3, 0], [1.75, 0], [1.75, 0.14], [1.4, 0.3], [-1.3, 0.34]], 7.1, mat(dark), 0.06);
  body.rotation.y = -Math.PI / 2;
  const bar = box(6.6, 0.1, 0.32, mat("#262b4a"), 0, 0.36, -1.08, 0.03);
  const media = range(7).map((i) => cyl(0.09, 0.09, 0.08, mat(i % 3 ? "#7c86c4" : "#a9b2ea"), -1.2 + i * 0.4, 0.43, -1.08, 8));
  const leds = range(3).map((i) => box(0.09, 0.05, 0.05, glow(i ? "#1f8f5a" : "#5dff9b"), 2.5 + i * 0.25, 0.43, -1.08, 0));
  g.add(body, bar, ...media, ...leds);
  g.rotation.x = 0.06;
  return { group: prop(group(g), { id: "keyboard" }), keys, refresh };
}

/** Demi-coque lisse : le haut d'une sphère, aplatie et allongée. */
const dome = (m: THREE.Material, start = 0, length = Math.PI * 2) => {
  const d = mesh(new THREE.SphereGeometry(0.62, 10, 5, start, length, 0, Math.PI / 2), m, 0, 0.12, 0);
  d.scale.set(0.88, 0.86, 1.35);
  return d;
};
export function mouse() {
  const plastic = mat("#aeb5dc", { map: null }), pale = mat("#cdd3f4", { map: null }), seam = mat("#1b1e33", { map: null });
  // Un quart avant pour chaque bouton, séparés par une rainure.
  const left = group(dome(pale, Math.PI * 1.52, Math.PI * 0.46)), right = group(dome(pale, Math.PI * 1.02, Math.PI * 0.46));
  for (const b of [left, right]) b.children[0].scale.multiplyScalar(1.03);
  const wheel = cyl(0.15, 0.15, 0.1, seam, 0, 0.56, -0.42, 10);
  wheel.rotation.z = Math.PI / 2;
  const led = ball(0.08, glow("#5f7dff"), 0, 0.55, 0.42, 6, 4);
  const foot = cyl(0.62, 0.62, 0.14, mat("#6f78ac", { map: null }), 0, 0.07, 0, 14);
  foot.scale.set(0.9, 1, 1.37);
  return { group: prop(group(foot, dome(plastic), left, right, wheel, led), { id: "mouse", open: "" }), left, led };
}

export function phone() {
  const navy = mat("#20285c");
  const lcd = texture(48, 24, (c) => {
    c.fillStyle = "#9be08a";
    c.fillRect(0, 0, 48, 24);
    c.fillStyle = "#1d4a2a";
    c.font = pixelFont(8);
    c.fillText("06 ...", 6, 15);
  }, { sharp: true });
  const keys = range(12).map((i) => box(0.2, 0.13, 0.08, mat("#8b95d6"), -0.29 + (i % 3) * 0.29, 1.75 - Math.floor(i / 3) * 0.24, 0.3, 0.03));
  const handset = group(box(1.12, 3.1, 0.52, navy, 0, 1.75, 0, 0.18), plane(0.78, 0.42, glow("#fff", { map: lcd }), 0, 2.32, 0.275), box(0.5, 0.06, 0.05, mat("#0c0f28"), 0, 2.95, 0.27, 0), cyl(0.09, 0.11, 1, navy, -0.38, 3.6, 0, 8), ...keys);
  handset.rotation.x = -0.16;
  handset.position.set(0, 0.25, 0.1);
  const ring = ball(0.07, glow("#ff4d6d"), 0.55, 0.55, 0.62, 6, 4);
  return { group: prop(group(box(1.9, 0.6, 1.7, navy, 0, 0.3, 0, 0.15), handset, ring), { id: "phone", open: "contact" }), handset, ring };
}

export function player() {
  const lcd = texture(48, 32, (c) => {
    c.fillStyle = "#c9d8a0";
    c.fillRect(0, 0, 48, 32);
    c.fillStyle = "#26351f";
    c.fillRect(4, 6, 26, 3);
    c.fillRect(4, 13, 36, 3);
    c.fillRect(4, 24, 40, 2);
    c.fillRect(4, 22, 18, 6);
  }, { sharp: true });
  // Debout sur son socle, face à nous, les écouteurs posés devant.
  const blue = mat("#4a73d9"), pale = mat("#e6e9ff");
  const disc = (r: number, depth: number, m: THREE.Material, y: number, z: number) => {
    const d = cyl(r, r, depth, m, 0, y, z, 16);
    d.rotation.x = Math.PI / 2;
    return d;
  };
  const body = group(box(1.1, 1.85, 0.26, blue, 0, 0.98, 0, 0.1), box(0.86, 0.66, 0.02, mat("#14172e"), 0, 1.45, 0.13, 0), plane(0.78, 0.58, glow("#fff", { map: lcd }), 0, 1.45, 0.145), disc(0.35, 0.05, pale, 0.66, 0.13), disc(0.13, 0.07, blue, 0.66, 0.135));
  body.rotation.x = -0.2;
  body.position.set(0, 0.1, 0.05);
  const cable = tube([[0.4, 0.2, -0.1], [0.75, 0.05, 0.1], [0.55, 0.05, 0.62], [-0.2, 0.05, 0.72], [-0.6, 0.06, 0.55]], 0.035, pale, 20);
  return prop(group(box(1.2, 0.2, 0.7, pale, 0, 0.1, 0, 0.06), body, cable, ball(0.1, pale, -0.62, 0.09, 0.52, 7, 5), ball(0.1, pale, -0.42, 0.09, 0.78, 7, 5)), { id: "player", open: "trackstar" });
}

export function arcade() {
  let frame = 0;
  const game = texture(64, 64, (c) => {
    c.fillStyle = "#060718";
    c.fillRect(0, 0, 64, 64);
    const shift = Math.round(Math.sin(frame / 9) * 6);
    range(12).forEach((i) => {
      c.fillStyle = ["#ff5fa8", "#ffd24d", "#6cf0ff"][Math.floor(i / 4)];
      const [x, y] = [12 + (i % 4) * 11 + shift, 8 + Math.floor(i / 4) * 9];
      c.fillRect(x, y, 6, 4);
      c.fillRect(x + (frame % 2), y + 4, 2, 2);
      c.fillRect(x + 4 - (frame % 2), y + 4, 2, 2);
    });
    const ship = 30 + Math.round(Math.sin(frame / 5) * 18);
    c.fillStyle = "#fff";
    c.fillRect(ship, 56, 8, 3);
    c.fillRect(ship + 3, 53, 2, 3);
    c.fillStyle = "#6cff9d";
    c.fillRect(ship + 3, 50 - ((frame * 5) % 46), 2, 4);
  }, { sharp: true });
  const marquee = texture(96, 24, (c, w, h) => {
    c.fillStyle = "#e0308a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffe36b";
    c.font = pixelFont(16, true);
    c.textAlign = "center";
    c.fillText("ARCADE", 48, 17);
  }, { sharp: true });
  // Profil vu de côté : caisse, pupitre, écran en retrait, fronton.
  const side = extrude([[-2, -7.4], [1.8, -7.4], [1.8, -1], [2.5, -0.4], [2.5, 0.1], [0.9, 0.7], [0.4, 4.2], [1.7, 4.7], [1.7, 6.2], [-2, 6.2]], 4.6, mat("#2b2f8f"), 0.05);
  side.rotation.y = -Math.PI / 2;
  const face = plane(3.7, 3.3, glow("#fff", { map: game }), 0, 2.45, 0.78);
  face.rotation.x = -0.14;
  const stick = group(cyl(0.06, 0.06, 0.7, mat("#222"), 0, 0.35, 0, 6), ball(0.2, mat("#ff3d5a"), 0, 0.75, 0, 8, 6));
  stick.position.set(-1.1, 0.35, 1.8);
  const buttons = range(3).map((i) => cyl(0.17, 0.17, 0.14, glow(["#ffd24d", "#6cf0ff", "#ff5fa8"][i]), 0.3 + i * 0.55, 0.42, 1.75, 10));
  return { group: prop(group(side, face, plane(4.2, 1.2, glow("#fff", { map: marquee }), 0, 5.45, 1.78), stick, ...buttons), { id: "arcade", open: "modo-rush" }), stick, tick: () => (frame++, game.paint()) };
}

export function radio() {
  const grey = mat("#a7add0"), black = mat("#14172e");
  const cones = [-1.05, 1.05].map((x) => {
    const cone = group(cyl(0.5, 0.5, 0.08, black, 0, 0, 0, 16), cyl(0.36, 0.2, 0.1, mat("#6f78b8"), 0, 0.04, 0, 14), ball(0.12, mat("#d6daf6"), 0, 0.06, 0, 8, 5));
    cone.rotation.x = Math.PI / 2;
    cone.position.set(x, 0.72, 0.42);
    return cone;
  });
  const bars = range(6).map((i) => box(0.08, 0.4, 0.03, glow(i > 3 ? "#ff5fa8" : "#6cf0ff"), -0.3 + i * 0.12, 0.85, 0.43, 0));
  const handle = tube([[-1.3, 1.4, 0], [-1.25, 1.85, 0], [0, 1.95, 0], [1.25, 1.85, 0], [1.3, 1.4, 0]], 0.06, grey);
  const buttons = range(4).map((i) => box(0.16, 0.1, 0.1, mat(i ? "#5a64a0" : "#ff4d6d"), -0.33 + i * 0.22, 0.42, 0.43, 0.02));
  const g = group(box(3.3, 1.45, 0.8, grey, 0, 0.73, 0, 0.12), box(0.9, 0.55, 0.04, black, 0, 0.88, 0.4, 0), handle, ...cones, ...bars, ...buttons);
  return { group: prop(at(group(g), 0, 0, 0), { toy: "radio" }), body: g, cones, bars };
}

export const cordGeometry = (x: number, z: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, 0.12, z - 0.8], [x + 0.15, 0.06, z - 1.5], [x - 0.5, 0.06, z - 2.6], [1.6, 0.06, -1.9], [-2, 0.06, -2.6]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), 26, 0.045, 5);
export const cord = () => Object.assign(mesh(cordGeometry(3.1, 3), mat("#20243f")), { castShadow: false });
