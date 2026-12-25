// PORTFOLIO en 3D : une façade bleue devant l'écran, suivie de filets d'ombre qui filent jusqu'à la vitre.
import * as THREE from "three";
import { AREA, BOX, CELL, type Cell } from "../title";
import { SCREEN } from "./screen";

/** Distance entre la vitre et la façade, et nombre de filets. */
const FRONT = 1.25;
const LAYERS = 34;
const MIDDLE = { x: 597, y: 201 };

// Chaque couche est la même image, rapetissée vers le point de fuite et posée plus loin.
const trailVertex = `
  attribute float near; uniform vec2 vanish; uniform float trail; varying vec2 vUv; varying float vNear;
  void main(){ vUv = uv; vNear = near; float s = 1. - .46 * trail * (1. - near);
    vec4 p = modelMatrix * vec4(vanish + (position.xy - vanish) * s, -(1. - near) * trail * ${FRONT.toFixed(2)}, 1.);
    gl_Position = projectionMatrix * viewMatrix * p; }`;
const trailFragment = `
  uniform sampler2D map; varying vec2 vUv; varying float vNear;
  void main(){ vec4 c = texture2D(map, vUv); if (c.a < .5) discard; gl_FragColor = vec4(c.rgb, .12 + vNear * .88); }`;
const dustVertex = `
  attribute float seed; uniform vec2 vanish; uniform float trail, dot; varying float on;
  void main(){ on = step(seed, trail - .01); float s = 1. - .46 * (1. - seed);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vanish + (position.xy - vanish) * s, -(1. - seed) * ${FRONT.toFixed(2)}, 1.); gl_PointSize = dot; }`;

export function createLetters(cells: Cell[], width: number) {
  const unit = width / SCREEN.w;
  const X = (x: number) => (x - MIDDLE.x) * unit, Y = (y: number) => (MIDDLE.y - y) * unit;
  const group = new THREE.Group();

  /** Une image du titre dessinée une fois pour toutes. */
  const sheet = (paint: (c: CanvasRenderingContext2D) => void) => {
    const canvas = Object.assign(document.createElement("canvas"), { width: AREA.w * 2, height: AREA.h * 2 });
    const c = canvas.getContext("2d")!;
    c.scale(2, 2);
    c.translate(-AREA.x, -AREA.y);
    paint(c);
    const map = new THREE.CanvasTexture(canvas);
    map.anisotropy = 4;
    return map;
  };
  const plate = new THREE.PlaneGeometry(AREA.w * unit, AREA.h * unit);
  plate.translate(X(AREA.x + AREA.w / 2), Y(AREA.y + AREA.h / 2), 0);

  // Filets : lettres blanches bordées d'un trait bleu.
  const uniforms = {
    map: { value: sheet((c) => {
      c.fillStyle = "#fff";
      for (const { x, y } of cells) c.fillRect(x, y, CELL + 0.4, CELL + 0.4);
      c.fillStyle = "#00f";
      for (const { x, y } of cells) c.fillRect(x, y, 2.4, CELL + 0.4);
    }) },
    vanish: { value: new THREE.Vector2() }, trail: { value: 0 }, dot: { value: 2 },
  };
  const stack = new THREE.InstancedBufferGeometry();
  stack.index = plate.index;
  stack.attributes.position = plate.attributes.position;
  stack.attributes.uv = plate.attributes.uv;
  stack.instanceCount = LAYERS;
  stack.setAttribute("near", new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: LAYERS }, (_, i) => i / LAYERS)), 1));
  const trailMesh = new THREE.Mesh(stack, new THREE.ShaderMaterial({ uniforms, vertexShader: trailVertex, fragmentShader: trailFragment, transparent: true, depthWrite: false }));

  // Poussière bleue entre la façade et la vitre.
  const points: number[] = [], seeds: number[] = [];
  for (let i = 0; i < 520; i++) {
    const c = cells[Math.floor(Math.random() * cells.length)], a = Math.random() * Math.PI * 2, r = Math.random() ** 1.7 * 62;
    points.push(X(c.x + Math.cos(a) * r), Y(c.y + 14 + Math.sin(a) * r * 0.8), 0);
    seeds.push(Math.random());
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  dustGeometry.setAttribute("seed", new THREE.Float32BufferAttribute(seeds, 1));
  const dust = new THREE.Points(dustGeometry, new THREE.ShaderMaterial({ uniforms, vertexShader: dustVertex, fragmentShader: "varying float on; void main(){ if (on < .5) discard; gl_FragColor = vec4(0., 0., 1., 1.); }", depthWrite: false, transparent: true }));

  const outline = new THREE.Mesh(plate, new THREE.MeshBasicMaterial({ map: sheet((c) => {
    c.fillStyle = "#fff";
    for (const { x, y } of cells) c.fillRect(x - 3, y - 3, CELL + 6, CELL + 6);
  }), transparent: true, depthWrite: false }));

  // Façade : un carré par pixel, pour qu'ils arrivent un par un.
  const front = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#00f", transparent: true, depthWrite: false }), cells.length);

  // Cadre de sélection avec ses quatre poignées.
  const line = new THREE.MeshBasicMaterial({ color: "#7a78ff", transparent: true, depthWrite: false }), white = new THREE.MeshBasicMaterial({ color: "#fff", transparent: true, depthWrite: false });
  const frame = new THREE.Group();
  const bar = (x: number, y: number, w: number, h: number, m: THREE.Material) => {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w * unit, h * unit), m);
    b.position.set(X(x), Y(y), 0);
    frame.add(b);
    return b;
  };
  const { x: bx, y: by, w: bw, h: bh } = BOX;
  const sides = [bar(bx + bw / 2, by, bw, 3, line), bar(bx + bw / 2, by + bh, bw, 3, line), bar(bx, by + bh / 2, 3, bh, line), bar(bx + bw, by + bh / 2, 3, bh, line)];
  const grips = [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]].flatMap(([x, y]) => [bar(x, y, 13, 13, line), bar(x, y, 9, 9, white)]);

  group.add(trailMesh, dust, outline, front, frame);
  // Tout est transparent et sans profondeur : c'est l'ordre de dessin qui compte.
  [trailMesh, dust, outline, front].forEach((o, i) => ((o.renderOrder = i + 1), (o.frustumCulled = false)));
  [...sides, ...grips].forEach((o, i) => (o.renderOrder = 10 + i));

  const m = new THREE.Matrix4();
  let last = "";
  function update(build: number, trail: number, box: number) {
    const now = `${build}|${trail}|${box}`;
    if (now === last) return;
    last = now;
    uniforms.trail.value = trail;
    trailMesh.visible = dust.visible = outline.visible = trail > 0;
    front.visible = build > 0;
    frame.visible = box > 0;
    sides.forEach((s, i) => (i < 2 ? (s.scale.x = box) : (s.scale.y = box)));
    grips.forEach((g) => g.scale.setScalar(Math.min(1, box * 1.5)));
    const near = CELL * unit;
    cells.forEach((c, i) => {
      const t = Math.min(1, Math.max(0, (build * 1.6 - c.delay * 1.6) / 0.64));
      const e = 1 - (1 - t) ** 4, s = t && near * (0.25 + 0.75 * e) * 1.03;
      const mix = (a: number, b: number) => a + (b - a) * e;
      m.makeScale(s, s, 1);
      m.setPosition(mix(X(c.fromX), X(c.x + CELL / 2)), mix(Y(c.fromY), Y(c.y + CELL / 2)), (1 - e) * (((i * 7) % 11) / 5 - 1.2));
      front.setMatrixAt(i, m);
    });
    front.instanceMatrix.needsUpdate = true;
  }
  /** Le point de fuite suit le regard : les filets s'étirent de l'autre côté. */
  const aim = (x: number, y: number, dot: number) => {
    uniforms.vanish.value.set(X(600 + x * 420), Y(410 + y * 130));
    uniforms.dot.value = dot;
  };
  return { group, update, aim, front: FRONT };
}
