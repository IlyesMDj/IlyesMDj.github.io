// L'écran du PC : un canvas en pixels posé sur le moniteur. Le titre en relief est dans letters.ts.
import * as THREE from "three";
import { currentTexts } from "../i18n";
import { createTitle } from "../title";
import { pixelFont } from "./kit";

export const SCREEN = { w: 1120, h: 840 };

export function createScreen() {
  const canvas = Object.assign(document.createElement("canvas"), { width: SCREEN.w, height: SCREEN.h });
  const c = canvas.getContext("2d")!;
  const title = createTitle();
  /** power : allumage du tube ; words : apparition des lignes. */
  const state = Object.assign(title.state, { power: 1, words: 1, big: false, flat: false });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;

  let last = "";
  /** Ne redessine que si quelque chose de visible a changé. */
  function draw(force = false) {
    const now = [state.power, state.words, state.big, state.flat && [state.build, state.trail, state.box]].join();
    if (!force && now === last) return;
    last = now;
    c.globalAlpha = 1;
    c.fillStyle = "#00001e";
    c.fillRect(0, 0, SCREEN.w, SCREEN.h);
    const wide = Math.min(1, state.power * 2) * SCREEN.w;
    const tall = Math.max(0.012, state.power * 2 - 1) * SCREEN.h;
    c.fillStyle = "#fff";
    if (state.power > 0) c.fillRect((SCREEN.w - wide) / 2, (SCREEN.h - tall) / 2, wide, tall);
    if (state.power === 1) {
      if (state.flat) {
        title.draw();
        c.drawImage(title.canvas, 23, 118);
      }
      words();
      c.fillStyle = "rgba(0, 0, 255, 0.045)";
      for (let y = 0; y < SCREEN.h; y += 6) c.fillRect(0, y, SCREEN.w, 2);
    }
    map.needsUpdate = true;
  }

  function words() {
    if (state.words <= 0) return;
    const t = currentTexts();
    c.globalAlpha = state.words;
    c.fillStyle = "#00f";
    const column = (lines: string[], x: number, y: number, align: CanvasTextAlign, size: number) => {
      c.textAlign = align;
      c.font = pixelFont(size);
      lines.forEach((line, i) => c.fillText(line, x, y + i * size * 1.25));
    };
    if (state.big) {
      column(["ILYÉS MEDJDOUB", ...t.screenRole], 560, 580, "center", 60);
      return;
    }
    column(["ILYÉS", "MEDJDOUB"], 60, 552, "left", 32);
    column(t.screenRole, 545, 552, "center", 32);
    column(t.screenSkills, 1060, 552, "right", 32);
    const rule = 640 * state.words;
    c.fillRect(560 - rule / 2, 672, rule, 6);
    column(t.screenStatus, 560, 734, "center", 36);
  }
  return { map, state, draw, cells: title.cells };
}
