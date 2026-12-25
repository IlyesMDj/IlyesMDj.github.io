// Le décor : murs, fenêtre et stores, étagère, chat, affiches, sport, lampe à lave.
import * as THREE from "three";
import { at, ball, box, cyl, extrude, glow, group, lathe, mat, mesh, pixelFont, plane, prop, range, seeded, skin, speckle, texture, tube } from "./kit";

const WALL = -4;
const HOLE = { x0: 3.9, x1: 9.3, y0: 2.3, y1: 8.6 };

const wood = (base: string, line: string, repeat: number[], seed: number) =>
  texture(256, 128, (c, w, h) => {
    const r = seeded(seed);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = r() * h, amp = r() * 3, phase = r() * 6;
      c.strokeStyle = r() > 0.35 ? line : "rgba(255,255,255,.09)";
      c.globalAlpha = 0.15 + r() * 0.5;
      c.lineWidth = 1 + r() * 1.4;
      c.beginPath();
      for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin((x / w) * Math.PI * 2 + phase) * amp);
      c.stroke();
    }
    c.globalAlpha = 1;
    speckle(c, w, h, 0.1, seed);
  }, { repeat });

export function shell() {
  const paper = texture(128, 128, (c, w, h) => {
    c.fillStyle = "#5a63a8";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,.05)";
    for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 16, h);
    speckle(c, w, h, 0.1, 21);
  });
  // Le mur arrête la lune, sauf par la fenêtre.
  const wallMat = skin(paper, { shadowSide: THREE.DoubleSide });
  const piece = (x0: number, x1: number, y0: number, y1: number) => {
    const p = plane(x1 - x0, y1 - y0, wallMat, (x0 + x1) / 2, (y0 + y1) / 2, WALL);
    const uv = p.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0) + x0) / 4, (uv.getY(i) * (y1 - y0) + y0) / 4);
    return p;
  };
  const desk = [mat("#4b4a78"), mat("#4b4a78"), skin(wood("#77709c", "#2c2850", [2, 1], 5)), mat("#3a3963"), mat("#565388"), mat("#3a3963")];
  const table = box(19.5, 0.5, 9.7, desk, 0.6, -0.25, 0.85, 0);
  const floor = plane(60, 30, skin(wood("#5b5685", "#221f40", [6, 4], 9)), 0, -7.4, 6);
  floor.rotation.x = -Math.PI / 2;
  const legs = [-8.6, 9.8].flatMap((x) => [-3.3, 4.3].map((z) => box(0.6, 7, 0.6, mat("#3a3963"), x, -4, z, 0)));
  return group(piece(-26, HOLE.x0, -7.4, 16), piece(HOLE.x1, 26, -7.4, 16), piece(HOLE.x0, HOLE.x1, HOLE.y1, 16), piece(HOLE.x0, HOLE.x1, -7.4, HOLE.y0), box(52, 0.8, 0.2, mat("#8a92d0"), 0, -7, WALL + 0.1, 0), table, floor, ...legs);
}

export function nightWindow() {
  const sky = texture(256, 192, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    [[0, "#070a2e"], [0.4, "#1a2470"], [0.62, "#5b4aa8"], [0.74, "#d98aa0"], [0.8, "#ffc98a"]].forEach(([s, v]) => g.addColorStop(s as number, v as string));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = seeded(12);
    c.fillStyle = "#dfe6ff";
    for (let i = 0; i < 60; i++) c.fillRect(r() * w, r() * h * 0.5, 1, 1);
    c.beginPath();
    c.arc(176, 34, 11, 0, 7);
    c.fillStyle = "#f2f0ff";
    c.fill();
    c.beginPath();
    c.arc(171, 31, 10, 0, 7);
    c.fillStyle = "#0b1040";
    c.fill();
    for (const [base, tone, step] of [[0.62, "#2a2a72", 17], [0.76, "#0d1038", 23]] as const) {
      for (let x = -4; x < w; x += step * (0.6 + r() * 0.5)) {
        const top = h * base - r() * 52, bw = step * (0.6 + r() * 0.5);
        c.fillStyle = tone;
        c.fillRect(x, top, bw, h);
        for (let y = top + 4; y < h; y += 5) for (let wx = x + 2; wx < x + bw - 2; wx += 4) if (r() > 0.58) {
          c.fillStyle = r() > 0.25 ? "#ffd58a" : "#9fc4ff";
          c.fillRect(wx, y, 2, 2);
        }
      }
    }
  });
  const city = plane(19, 14, glow("#fff", { map: sky }), 9.6, 6.6, -10);
  city.castShadow = city.receiveShadow = false;
  const w = HOLE.x1 - HOLE.x0, h = HOLE.y1 - HOLE.y0, cx = (HOLE.x0 + HOLE.x1) / 2, cy = (HOLE.y0 + HOLE.y1) / 2;
  const white = mat("#8f97dc");
  const frame = [box(w + 0.7, 0.4, 0.5, white, cx, HOLE.y1 + 0.15, WALL), box(w + 0.9, 0.3, 1, white, cx, HOLE.y0 - 0.1, WALL + 0.25), box(0.4, h, 0.5, white, HOLE.x0 - 0.1, cy, WALL), box(0.4, h, 0.5, white, HOLE.x1 + 0.1, cy, WALL), box(0.16, h, 0.16, white, cx, cy, WALL - 0.15, 0), box(w, 0.16, 0.16, white, cx, cy + 0.2, WALL - 0.15, 0)];
  const slats = range(13).map((i) => {
    const s = box(w - 0.15, 0.03, 0.42, mat("#a3abea"), cx, HOLE.y1 - 0.3 - i * 0.475, WALL + 0.32, 0);
    s.rotation.x = 0.42;
    s.castShadow = false;
    return s;
  });
  const strings = [-1.7, 1.7].map((x) => box(0.03, h - 0.3, 0.03, mat("#a3abea"), cx + x, cy, WALL + 0.32, 0));
  const flakes = new Float32Array(range(70).flatMap(() => [HOLE.x0 - 1 + Math.random() * 9, Math.random() * 9 + 1, -5 - Math.random() * 3.5]));
  const snow = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(flakes, 3)), new THREE.PointsMaterial({ color: "#dfe6ff", size: 0.09 }));
  snow.frustumCulled = false;
  const comet = mesh(new THREE.ConeGeometry(0.1, 1.8, 5), glow("#fff"), 11, 10, -9);
  comet.rotation.z = -0.95;
  comet.visible = false;
  // Une vitre invisible reçoit les clics.
  const pane = plane(w, h, glow("#fff", { transparent: true, opacity: 0, depthWrite: false }), cx, cy, WALL + 0.6);
  pane.castShadow = pane.receiveShadow = false;
  const fall = (dt: number) => {
    for (let i = 0; i < flakes.length; i += 3) {
      flakes[i + 1] -= dt * (0.5 + (i % 5) * 0.12);
      flakes[i] -= dt * 0.12;
      if (flakes[i + 1] < 1) flakes[i + 1] = 10;
      if (flakes[i] < HOLE.x0 - 1) flakes[i] += 9;
    }
    snow.geometry.attributes.position.needsUpdate = true;
  };
  return { group: group(city, ...frame, snow, comet, ...slats, ...strings, prop(group(pane), { toy: "window" })), comet, fall };
}

/** Bandes de lumière que les stores dessinent sur le bureau. */
export const blindsLight = () =>
  texture(64, 64, (c) => {
    c.fillStyle = "#1c1c1c";
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "#fff";
    for (let y = 3; y < 64; y += 7) c.fillRect(3, y, 58, 4);
    c.fillStyle = "#1c1c1c";
    c.fillRect(31, 0, 3, 64);
  });

const books: [string, string, string, number, number][] = [["PHP", "#5868d8", "#fff", 0.42, 1.75], ["C#", "#7d3fa8", "#fff", 0.38, 1.5], ["RUST", "#b3502e", "#ffe9c9", 0.5, 1.9], ["SQL", "#1f7a6b", "#d6fff2", 0.36, 1.6], ["JAVA", "#c23a4e", "#fff", 0.46, 1.8], ["DART", "#2f8fd0", "#fff", 0.34, 1.45]];
export function shelf() {
  const plank = skin(wood("#6a5f92", "#2c2850", [2, 1], 31));
  let x = -3.95;
  const row = books.map(([name, fill, ink, w, h]) => {
    const spine = texture(32, 128, (c) => {
      c.fillStyle = fill;
      c.fillRect(0, 0, 32, 128);
      c.fillStyle = ink;
      c.fillRect(0, 7, 32, 3);
      c.fillRect(0, 118, 32, 3);
      c.translate(23, 110);
      c.rotate(-Math.PI / 2);
      c.font = pixelFont(24, true);
      c.fillText(name, 0, 0);
    });
    const side = mat(fill);
    const b = box(w - 0.02, h, 1.15, [side, side, mat("#e8e6d6"), side, skin(spine), side], x + w / 2, h / 2, 0, 0);
    x += w;
    return b;
  });
  const lean = box(0.32, 1.7, 1.1, mat("#d0a03a"), x + 0.36, 0.82, 0, 0);
  lean.rotation.z = 0.2;
  const library = prop(at(group(...row, lean), 0, 6.78, -3.15), { open: "skills", id: "books" });
  return { group: group(box(7.6, 0.24, 1.9, plank, -0.6, 6.65, -3.05, 0.03), box(0.2, 0.8, 1.3, plank, -4, 6.2, -3.3, 0), box(0.2, 0.8, 1.3, plank, 2.8, 6.2, -3.3, 0), library), books: row };
}

export function lavaLamp() {
  const metal = mat("#3f55d8");
  const glass = lathe([[0.62, 0], [0.4, 2.3]], new THREE.MeshBasicMaterial({ color: "#7a2cff", transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.y = 0.95;
  glass.castShadow = false;
  const core = lathe([[0.55, 0], [0.34, 2.3]], glow("#4a16c8"));
  core.position.set(0, 0.95, -0.02);
  core.scale.set(0.9, 1, 0.9);
  (core.material as THREE.Material).side = THREE.BackSide;
  const blobs = range(6).map((i) => {
    const b = ball(0.2 + (i % 3) * 0.07, glow("#ff6bd0"), 0, 1.2, 0, 8, 6);
    b.castShadow = false;
    b.userData.i = i;
    return b;
  });
  const base = lathe([[0.75, 0], [0.42, 0.55], [0.64, 0.97], [0, 0.97]], metal), cap = lathe([[0.42, 0], [0.26, 0.6], [0, 0.62]], metal);
  cap.position.y = 3.22;
  const float = (t: number) =>
    blobs.forEach((b, i) => {
      const s = Math.sin(t * (0.22 + i * 0.045) + i * 1.9);
      b.position.set(Math.sin(t * 0.3 + i * 2) * 0.13, 2.08 + s * 0.92, Math.cos(t * 0.25 + i) * 0.1);
      b.scale.set(1, 1.15 + Math.cos(t * 0.5 + i) * 0.3, 1);
    });
  float(3);
  return { group: prop(group(core, ...blobs, glass, base, cap), { toy: "lava" }), blobs, float };
}

/** Silhouette de T-rex, en plastique vert. */
export function dino() {
  const green = mat("#4dff7c");
  const profile: [number, number][] = [[0.2, 1.7], [0.45, 1.25], [0.9, 1.2], [1.35, 1.7], [1.4, 2.7], [1.65, 3], [2.6, 3], [2.95, 2.8], [2.95, 2.45], [2.2, 2.35], [2.8, 2.2], [2.75, 2.05], [2.15, 2], [2.2, 1.65], [2.55, 1.6], [2.5, 1.45], [2.15, 1.45], [2, 1], [1.95, 0.6], [1, 0.6], [0.65, 0.9]];
  const s = 0.62;
  const body = extrude(profile.map(([x, y]) => [(x - 1.5) * s, y * s]), 0.3, green, 0.1);
  const leg = (z: number, x: number) => group(box(0.34, 0.5, 0.2, green, x, 0.42, z, 0.06), box(0.46, 0.14, 0.24, green, x + 0.08, 0.1, z, 0.04));
  const eye = [-0.26, 0.26].map((z) => ball(0.06, glow("#fff7b0"), 0.55, 1.72, z, 6, 4));
  const spikes = range(5).map((i) => cyl(0, 0.08, 0.18, mat("#e8d15a"), [-0.62, -0.42, -0.2, -0.14, -0.1][i], [0.98, 0.9, 1.12, 1.4, 1.68][i], 0, 4));
  const g = group(body, leg(0.18, 0), leg(-0.18, 0.14), ...eye, ...spikes);
  return { group: prop(group(g), { toy: "dino" }), body: g };
}

export function cup() {
  const blue = mat("#3448d8", { side: THREE.DoubleSide });
  const coffee = cyl(0.5, 0.5, 0.03, mat("#2a1712"), 0, 0.98, 0, 14);
  const handle = mesh(new THREE.TorusGeometry(0.3, 0.085, 6, 12), blue, 0.68, 0.6, 0);
  const mug = group(lathe([[0, 0.02], [0.5, 0.02], [0.58, 0.12], [0.6, 1.18], [0.54, 1.18], [0.52, 0.1]], blue), coffee, handle);
  const puff = texture(32, 32, (c) => {
    const g = c.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, "rgba(200,210,255,.55)");
    g.addColorStop(1, "rgba(200,210,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
  });
  const steam = range(4).map(() => new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false })));
  const rise = (t: number) =>
    steam.forEach((s, i) => {
      const k = (t * 0.22 + i / 4) % 1;
      s.position.set(Math.sin(k * 5 + i * 2) * 0.16, 1.2 + k * 1.7, 0);
      s.scale.setScalar(0.4 + k * 0.7);
      s.material.opacity = Math.sin(k * Math.PI) * 0.55;
    });
  rise(0);
  return { group: prop(group(mug, ...steam), { toy: "cup" }), mug, coffee, rise };
}

export function plant() {
  const leafMat = mat("#2f8f56", { side: THREE.DoubleSide });
  const leaves = range(9).map((i) => {
    const l = 2.1 + (i % 3) * 0.75, w = 0.36;
    const g = new THREE.BufferGeometry();
    const p: number[] = [], index: number[] = [];
    range(5).forEach((k) => {
      const t = k / 4, half = w * Math.sin(Math.PI * (0.12 + t * 0.88)), y = Math.sin(t * 1.35) * l * 0.85, z = (1 - Math.cos(t * 1.35)) * l * 0.8;
      p.push(-half, y + 0.08, z, 0, y, z, half, y + 0.08, z);
      if (k) for (const c of [0, 1]) index.push((k - 1) * 3 + c, (k - 1) * 3 + c + 1, k * 3 + c, (k - 1) * 3 + c + 1, k * 3 + c + 1, k * 3 + c);
    });
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(p.flatMap((_, n) => (n % 3 ? [] : [(n % 9) / 6, Math.floor(n / 9) / 4])), 2));
    g.setIndex(index);
    g.computeVertexNormals();
    const leaf = mesh(g, leafMat, 0, 1.25, 0);
    leaf.rotation.y = i * 2.4;
    return leaf;
  });
  return { group: prop(group(lathe([[0, 0], [0.62, 0], [0.85, 1.2], [0.92, 1.2], [0.92, 1.4], [0.78, 1.4], [0.75, 1.2], [0, 1.2]], mat("#c8704a")), ...leaves), { toy: "plant" }), leaves };
}

const framed = (map: THREE.Texture, w: number, h: number, action: Parameters<typeof prop>[1]) => {
  const tape = box(0.7, 0.24, 0.02, mat("#c9cdb0"), 0, h / 2, 0.05, 0);
  tape.rotation.z = 0.05;
  const sheet = group(plane(w + 0.12, h + 0.12, mat("#e4e6f6"), 0, 0, 0.01), plane(w, h, skin(map), 0, 0, 0.03), tape);
  sheet.position.y = -h / 2;
  // Accroché par le haut : il se balance autour du scotch.
  return prop(group(sheet), action);
};
const picture = (name: string) => {
  const map = new THREE.TextureLoader().load(`/art/poster-${name}.png`);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  return map;
};
export function posters() {
  const of = (name: string, w: number, h: number, x: number, y: number) => [`poster-${name}`, at(framed(picture(name), w, h, { toy: `poster-${name}` }), x, y, WALL + 0.02)] as const;
  return Object.fromEntries([of("ronin", 2.9, 3.95, -13, 9.4), of("eyes", 2.9, 1.7, -13, 4.9), of("arcade", 2.6, 3.54, 18.6, 9.4), of("foot", 2.9, 1.7, 11.1, 4.9)]);
}

export const hackathon = () =>
  framed(texture(96, 128, (c, w, h) => {
    c.fillStyle = "#0a0c2a";
    c.fillRect(0, 0, w, h);
    const r = seeded(3);
    for (const [x, y, s, color] of [[60, 58, 26, "#ffd24d"], [24, 74, 18, "#ff5fa8"], [76, 86, 14, "#6cf0ff"]] as const) {
      c.strokeStyle = color;
      range(16).forEach((i) => {
        const a = (i / 16) * Math.PI * 2, k = s * (0.6 + r() * 0.4);
        c.beginPath();
        c.moveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4);
        c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
        c.stroke();
      });
    }
    c.fillStyle = "#fff";
    c.font = pixelFont(40, true);
    c.fillText("42", 8, 38);
    c.font = pixelFont(8);
    c.fillText("HACKATHON", 6, 104);
    c.fillText("AI FIRST", 6, 113);
    c.fillText("NOV. 2026", 6, 122);
  }, { sharp: true }), 2.7, 3.6, { open: "event-42", id: "hackathon" });

/** Les cases s'ouvrent jusqu'à la date du jour, comme sur mon vrai calendrier. */
export const advent = () =>
  framed(texture(128, 128, (c, w, h) => {
    const now = new Date();
    const today = now.getMonth() === 11 ? now.getDate() : 0;
    c.fillStyle = "#b3243c";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff";
    c.font = pixelFont(16, true);
    c.fillText("L'AVENT-URE", 7, 18, 114);
    range(24).forEach((i) => {
      const n = i + 1, x = 5 + (i % 6) * 20, y = 26 + Math.floor(i / 6) * 25;
      c.fillStyle = n < today ? "#4a0d1c" : n === today ? "#ffd24d" : "#1f7a4c";
      c.fillRect(x, y, 18, 22);
      if (n < today) {
        c.fillStyle = "#f4dfe2";
        c.fillRect(x - 2, y + 1, 4, 20);
        c.fillStyle = ["#ffd24d", "#6cf0ff", "#ff9be8"][i % 3];
        c.fillRect(x + 8, y + 6, 4, 10);
        c.fillRect(x + 5, y + 9, 10, 4);
      } else {
        c.fillStyle = n === today ? "#4a0d1c" : "#fff";
        c.font = pixelFont(8);
        c.fillText(String(n), x + (n < 10 ? 6 : 3), y + 14);
      }
    });
  }, { sharp: true }), 2.9, 2.9, { open: "event-avent", id: "advent" });

export function kimono() {
  const cloth = texture(64, 64, (c, w, h) => {
    c.fillStyle = "#e6e9fb";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(90,100,170,.16)";
    for (let y = 0; y < h; y += 3) for (let x = y % 2; x < w; x += 4) c.fillRect(x, y, 2, 1);
  }, { repeat: [0.4, 0.4] });
  const cotton = skin(cloth), belt = mat("#3b57e8");
  const coat = extrude([[-0.6, 2], [0.6, 2], [2.2, 0.5], [1.55, -0.25], [1.05, 0.3], [1.15, -2], [-1.15, -2], [-1.05, 0.3], [-1.55, -0.25], [-2.2, 0.5]], 0.28, cotton);
  const lapel = (s: number) => {
    const l = box(0.26, 2.3, 0.1, mat("#c5cbf0"), s * 0.22, 1, 0.24, 0.02);
    l.rotation.z = s * -0.3;
    return l;
  };
  const end = (s: number) => {
    const e = group(box(0.22, 1.25, 0.08, belt, 0, -0.6, 0, 0.02));
    e.position.set(s * 0.12, -0.35, 0.34);
    e.rotation.z = s * 0.24;
    return e;
  };
  const ends = [end(-1), end(1)];
  const hanger = tube([[-0.9, 2, 0], [0, 2.35, 0], [0, 2.7, 0], [0.2, 2.85, 0]], 0.05, mat("#2a2f55"));
  return { group: prop(group(coat, lapel(-1), lapel(1), box(2.25, 0.3, 0.42, belt, 0, -0.35, 0, 0.04), box(0.36, 0.36, 0.2, belt, 0, -0.35, 0.28, 0.05), ...ends, hanger), { toy: "kimono" }), ends };
}

/** Ballon à facettes : les triangles proches d'un sommet de l'icosaèdre sont noirs. */
function footballMesh() {
  const g = new THREE.IcosahedronGeometry(0.85, 5);
  const v = new THREE.Vector3(), corner = new THREE.IcosahedronGeometry(1, 0).attributes.position;
  const corners = range(corner.count).map((i) => new THREE.Vector3().fromBufferAttribute(corner, i).normalize());
  const p = g.attributes.position, colors: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    v.set(0, 0, 0);
    for (let k = 0; k < 3; k++) v.add(new THREE.Vector3().fromBufferAttribute(p, i + k));
    v.normalize();
    const tone = corners.some((c) => c.angleTo(v) < 0.33) ? 0.03 : 0.95;
    colors.push(...Array<number>(9).fill(tone));
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
}

export function sport() {
  const plank = skin(wood("#6a5f92", "#2c2850", [2, 1], 77));
  const football = footballMesh();
  const seams = texture(64, 32, (c, w, h) => {
    c.fillStyle = "#e8b23a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#c2374e";
    for (let i = 0; i < 4; i++) c.fillRect(i * 16, 0, 7, h);
    c.fillStyle = "#2a2140";
    for (let i = 0; i < 8; i++) c.fillRect(i * 8, 0, 1, h);
    c.fillRect(0, 15, w, 1);
  });
  const handball = ball(0.6, skin(seams), 0, 0, 0, 14, 10);
  handball.rotation.set(0.5, 0.3, 0.4);
  const holder = (m: THREE.Mesh, toy: string, x: number, y: number) => {
    const b = group(m);
    return { group: prop(at(group(b), x, y, -2.85), { toy }), ball: b };
  };
  const foot = holder(football, "football", 5.3, 2.82), hand = holder(handball, "handball", 7.1, 2.57);
  const iron = mat("#2c3157"), chrome = mat("#c3c8e6");
  const dumbbell = (toy: string, x: number, z: number, ry: number) => {
    const bar = cyl(0.1, 0.1, 1.3, chrome, 0, 0, 0, 8);
    bar.rotation.z = Math.PI / 2;
    const plate = (px: number, r: number) => {
      const p = cyl(r, r, 0.26, iron, px, 0, 0, 6);
      p.rotation.z = Math.PI / 2;
      return p;
    };
    const lift = group(bar, plate(-0.75, 0.42), plate(-0.5, 0.36), plate(0.75, 0.42), plate(0.5, 0.36));
    return { group: prop(at(group(lift), x, 0.42, z, ry), { toy }), lift };
  };
  const shoe = (x: number) => {
    const b = extrude([[0, 0.12], [1.75, 0.12], [1.8, 0.45], [1.4, 0.68], [0.85, 0.82], [0.6, 1.15], [0.05, 1.15], [-0.05, 0.6]], 0.42, mat("#ff5a36"), 0.08);
    const studs = range(6).map((i) => cyl(0.06, 0.05, 0.16, mat("#f2f4ff"), 0.2 + (i % 3) * 0.6, 0.03, i < 3 ? -0.18 : 0.18, 6));
    const stripes = range(3).map((i) => {
      const s = box(0.08, 0.5, 0.62, mat("#fff"), 0.72 + i * 0.2, 0.45, 0, 0);
      s.rotation.z = -0.4;
      return s;
    });
    return at(group(b, ...studs, ...stripes), x, 0.12, 0, -0.35);
  };
  const pair = group(shoe(0), shoe(1.7));
  const boots = prop(at(group(pair), 5, 0, -2.7), { toy: "boots" });
  const d1 = dumbbell("dumbbell", 8.6, -2.6, 0.2), d2 = dumbbell("dumbbell2", 9.1, 2.5, -0.4);
  const rack = [box(5.6, 0.2, 1.8, plank, 7, 1.86, -2.95, 0.03), box(0.2, 1.8, 1.7, plank, 4.35, 0.9, -2.95, 0), box(0.2, 1.8, 1.7, plank, 9.65, 0.9, -2.95, 0), box(5.4, 1.8, 0.1, mat("#33315c"), 7, 0.9, -3.8, 0)];
  return { group: group(...rack, foot.group, hand.group, d1.group, d2.group, boots), football: foot.ball, handball: hand.ball, lifts: [d1.lift, d2.lift], boots: pair };
}

export function garland() {
  const colors = ["#ff4d6d", "#ffd24d", "#5dff9b", "#6caeff"];
  const mats = colors.map((c) => glow(c));
  const points: [number, number, number][] = [];
  const bulbs: THREE.Mesh[] = [];
  const x0 = -4.3, step = 1.42;
  range(5).forEach((i) => range(8).forEach((k) => {
    const t = k / 8, x = x0 + (i + t) * step, y = 6.5 - Math.sin(t * Math.PI) * 0.34;
    points.push([x, y, -2.05]);
    if (k % 2 === 1) bulbs.push(ball(0.075, mats[bulbs.length % 4], x, y - 0.09, -2.03, 6, 5));
  }));
  // Bande invisible : les ampoules sont trop petites pour être visées.
  const strip = plane(7.1, 0.5, glow("#fff", { transparent: true, opacity: 0, depthWrite: false }), x0 + 3.55, 6.32, -2);
  strip.castShadow = strip.receiveShadow = false;
  return { group: prop(group(strip, tube(points, 0.022, mat("#1d4a34"), 80), ...bulbs), { toy: "garland" }), mats, colors };
}

/** Ombre ronde et floue sous les objets, l'astuce des jeux de l'époque. */
const blobMap = texture(32, 32, (c) => {
  const g = c.createRadialGradient(16, 16, 2, 16, 16, 16);
  g.addColorStop(0, "rgba(2,2,20,.75)");
  g.addColorStop(1, "rgba(2,2,20,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 32, 32);
});
export function blob(x: number, z: number, w: number, d: number) {
  const b = plane(w, d, glow("#fff", { map: blobMap, transparent: true, depthWrite: false }), x, 0.012, z);
  b.rotation.x = -Math.PI / 2;
  b.castShadow = b.receiveShadow = false;
  return b;
}
