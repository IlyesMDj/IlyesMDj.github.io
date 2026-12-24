const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const W = 100;
const H = 112;

/** Crâne tramé : volume simple éclairé depuis la souris, puis réduit à deux couleurs. */
export function drawSkull(canvas: HTMLCanvasElement, lx: number, ly: number, jaw: number) {
  const ctx = canvas.getContext("2d")!;
  canvas.width = W;
  canvas.height = H;
  const image = ctx.createImageData(W, H);
  const norm = Math.hypot(lx, ly, 0.8);
  const dome = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => {
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : Math.max(0, (nx * lx + ny * ly + Math.sqrt(1 - d) * 0.8) / norm);
  };
  const inside = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const j = y - jaw;
      const face = Math.max(dome(x, y, 50, 40, 42, 37), y < 83 ? dome(x, y, 50, 63, 29, 25) : -1);
      const chin = j > 85 ? dome(x, j, 50, 86, 25, 19) : -1;
      let v = Math.max(face, chin);
      if (v >= 0) v = 0.12 + v * 1.05;
      if (inside(x, y, 33, 50, 12, 11) || inside(x, y, 67, 50, 12, 11)) v = 0.04;
      if (y > 60 && y < 71 && Math.abs(x - 50) < (y - 58) * 0.45) v = 0;
      if (Math.abs(x - 50) < 19 && ((y > 74 && y < 83) || (j > 85 && j < 93))) v = x % 5 === 0 ? 0 : 1;
      for (const cx of [33, 67]) if (Math.abs(Math.abs(x - cx) - Math.abs(y - 50)) < 1.2 && Math.abs(x - cx) < 5) v = 1;
      const on = v > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      image.data.set([255, 255, 255, on ? 255 : 0], (y * W + x) * 4);
    }
  ctx.putImageData(image, 0, 0);
}
