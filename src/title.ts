import { gsap } from "gsap";

const O = ["..#####..", ".#######.", "####.####", "###...###", "###...###", "###...###", "###...###", "###...###", "####.####", ".#######.", "..#####.."];
const Pp = ["#######..", "########.", "###..####", "###...###", "###...###", "###..####", "########.", "#######.."];
const same = (row: string, n: number) => Array<string>(n).fill(row);
const glyphs: Record<string, string[]> = {
  P: [...Pp, ...same("###......", 3)],
  O,
  R: [...Pp, "###.####.", "###..###.", "###...###"],
  T: [...same("#########", 3), ...same("...###...", 8)],
  F: [...same("#########", 3), ...same("###......", 2), ...same("#######..", 3), ...same("###......", 3)],
  L: [...same("###......", 8), ...same("#########", 3)],
  I: same("###", 11),
};

const CELL = 11.2;
const ORIGIN = { x: 135, y: 140 };
const AREA = { x: 60, y: 90, w: 1080, h: 330 };
const BOX = { x: 112, y: 116, w: 971, h: 188 };
const LAYERS = 34;

type Cell = { x: number; y: number; delay: number; fromX: number; fromY: number };

function buildCells() {
  const cells: Cell[] = [];
  let col = 0;
  for (const letter of "PORTFOLIO") {
    const glyph = glyphs[letter];
    glyph.forEach((row, r) =>
      [...row].forEach((c, i) => {
        if (c !== "#") return;
        const angle = Math.random() * Math.PI * 2;
        cells.push({
          x: ORIGIN.x + (col + i) * CELL,
          y: ORIGIN.y + r * CELL,
          delay: ((col + i) / 83) * 0.45 + Math.random() * 0.15,
          fromX: 600 + Math.cos(angle) * 210,
          fromY: 330 + Math.sin(angle) * 60,
        });
      }),
    );
    col += glyph[0].length + 1;
  }
  return cells;
}

/** Titre en pixels : les cellules sortent de l'écran, puis laissent une traînée vers le point de fuite. */
export function createTitle(canvas: HTMLCanvasElement, stage: SVGSVGElement) {
  const ctx = canvas.getContext("2d")!;
  const cells = buildCells();
  const dust = Array.from({ length: 5200 }, () => {
    const c = cells[Math.floor(Math.random() * cells.length)];
    const spread = Math.random() ** 1.7 * 62;
    const a = Math.random() * Math.PI * 2;
    return { x: c.x + Math.cos(a) * spread, y: c.y + 14 + Math.sin(a) * spread * 0.8, seed: Math.random() };
  }).filter((d) => d.x > 350 && d.x < 868 && d.y > 150);
  const state = { build: 0, trail: 0, box: 0, vx: 600, vy: 372 };
  const layer = document.createElement("canvas");
  let scale = 1;

  function resize() {
    const m = stage.getScreenCTM()!;
    const host = canvas.parentElement!.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.style.left = `${AREA.x * m.a + m.e - host.left}px`;
    canvas.style.top = `${AREA.y * m.d + m.f - host.top}px`;
    canvas.style.width = `${AREA.w * m.a}px`;
    canvas.style.height = `${AREA.h * m.d}px`;
    scale = m.a * ratio;
    canvas.width = layer.width = Math.round(AREA.w * scale);
    canvas.height = layer.height = Math.round(AREA.h * scale);
    const l = layer.getContext("2d")!;
    l.setTransform(scale, 0, 0, scale, -AREA.x * scale, -AREA.y * scale);
    l.fillStyle = "#fff";
    for (const c of cells) l.fillRect(c.x, c.y, CELL + 0.4, CELL + 0.4);
    l.fillStyle = "#0000ff";
    for (const c of cells) l.fillRect(c.x, c.y, 1.7, CELL + 0.4);
    draw();
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const world = () => ctx.setTransform(scale, 0, 0, scale, -AREA.x * scale, -AREA.y * scale);

    if (state.trail > 0) {
      world();
      const vx = (state.vx - AREA.x) * scale;
      const vy = (state.vy - AREA.y) * scale;
      const depth = 0.42 * state.trail;
      for (let i = 0; i < LAYERS; i++) {
        const near = i / LAYERS;
        const s = 1 - depth * (1 - near);
        ctx.setTransform(s, 0, 0, s, vx * (1 - s), vy * (1 - s));
        ctx.globalAlpha = 0.12 + near * 0.88;
        ctx.drawImage(layer, 0, 0);
      }
      ctx.globalAlpha = 1;
      world();
      ctx.fillStyle = "#0000ff";
      for (const d of dust) if (d.seed < state.trail) ctx.fillRect(d.x, d.y, 1.7, 1.7);
    }

    world();
    if (state.trail > 0) {
      ctx.fillStyle = "#fff";
      for (const c of cells) ctx.fillRect(c.x - 2.5, c.y - 2.5, CELL + 5, CELL + 5);
    }
    ctx.fillStyle = "#0000ff";
    for (const c of cells) {
      const t = gsap.utils.clamp(0, 1, (state.build * 1.6 - c.delay * 1.6) / 0.64);
      if (t === 0) continue;
      const e = 1 - (1 - t) ** 4;
      const size = (CELL + 1) * (0.25 + 0.75 * e);
      ctx.fillRect(c.fromX + (c.x - c.fromX) * e, c.fromY + (c.y - c.fromY) * e, size, size);
    }

    if (state.box > 0) {
      const { x, y, w, h } = BOX;
      ctx.strokeStyle = "#7a78ff";
      ctx.lineWidth = 3;
      ctx.setLineDash([(w + h) * 2 * state.box, 1e5]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
      const size = 10 * Math.min(1, state.box * 1.5);
      for (const [hx, hy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(hx - size / 2, hy - size / 2, size, size);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hx - size / 2, hy - size / 2, size, size);
      }
    }
  }

  return { state, draw, resize };
}
