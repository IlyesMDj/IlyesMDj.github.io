// Ce qui jaillit quand on clique sur un objet de la chambre : cœurs, notes, feuilles, petits mots.
import { gsap } from "gsap";
import { tr, type T } from "./content";
import { currentLang } from "./i18n";
import { calm } from "./motion";
import { pixels } from "./room";

const sprites = {
  heart: ["##.##", "#####", "#####", ".###.", "..#.."],
  note: ["..##", "..#.", "..#.", "###.", "###."],
  leaf: ["..##", ".###", "###.", "#..."],
  star: ["..#..", "..#..", "#####", ".###.", ".#.#."],
  bubble: [".##.", "#..#", "#..#", ".##."],
  spark: [".#.", "###", ".#."],
  flame: ["..#.", ".##.", "####", "####", ".##."],
};
type Reaction = { sprite: keyof typeof sprites; n: number; words?: T[]; count?: boolean };

const reactions: Record<string, Reaction> = {
  cat: { sprite: "heart", n: 9, words: [["RON RON", "PURR", "RON RON"], ["MIAOU !", "MEOW!", "¡MIAU!"]] },
  plant: { sprite: "leaf", n: 7 },
  radio: { sprite: "note", n: 8 },
  lava: { sprite: "bubble", n: 7 },
  dino: { sprite: "flame", n: 5, words: ["RAWR !"] },
  kimono: { sprite: "spark", n: 5, words: ["OSS !"] },
  football: { sprite: "star", n: 4, count: true },
  handball: { sprite: "star", n: 4, count: true },
  dumbbell: { sprite: "spark", n: 4, count: true },
  dumbbell2: { sprite: "spark", n: 4, count: true },
  boots: { sprite: "spark", n: 6, words: [["TACLE !", "TACKLE!", "¡ENTRADA!"]] },
  cup: { sprite: "heart", n: 3, words: ["SLURP"] },
  window: { sprite: "star", n: 5, words: [["FAIS UN VOEU", "MAKE A WISH", "PIDE UN DESEO"]] },
  garland: { sprite: "spark", n: 12 },
  "poster-ronin": { sprite: "spark", n: 6, words: ["SLASH !"] },
  "poster-eyes": { sprite: "star", n: 6 },
  "poster-arcade": { sprite: "star", n: 6, words: ["+100"] },
  "poster-foot": { sprite: "star", n: 8, words: [["BUT !", "GOAL!", "¡GOL!"]] },
};

let audio: AudioContext | null = null;
function tune() {
  audio ??= new AudioContext();
  [0, 4, 7, 12, 9, 7, 4, 7].forEach((semi, i) => {
    const osc = audio!.createOscillator(), gain = audio!.createGain(), at = audio!.currentTime + i * 0.15;
    osc.type = "square";
    osc.frequency.value = 262 * 2 ** (semi / 12);
    gain.gain.setValueAtTime(0.04, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
    osc.connect(gain).connect(audio!.destination);
    osc.start(at);
    osc.stop(at + 0.15);
  });
}

export function createReactions(stage: SVGSVGElement) {
  const layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
  layer.id = "fx";
  stage.append(layer);
  const clicks: Record<string, number> = {};
  const add = (html: string) => {
    layer.insertAdjacentHTML("beforeend", html);
    return layer.lastElementChild as SVGGElement;
  };

  return (el: Element, name: string) => {
    const { sprite, n, words, count } = reactions[name];
    const nth = (clicks[name] = (clicks[name] ?? 0) + 1);
    // Clics très rapides : on garde un nombre raisonnable de dessins à l'écran.
    while (layer.childElementCount > 60) layer.firstElementChild!.remove();
    const m = stage.getScreenCTM()!.inverse(), r = el.getBoundingClientRect();
    const at = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(m);
    const a = at(Math.max(r.left, 0), Math.max(r.top, 0)), b = at(Math.min(r.right, innerWidth), r.bottom);
    const w = b.x - a.x, y0 = a.y + (b.y - a.y) * 0.4;
    const snap = (v: number) => Math.round(v / 4) * 4;

    for (let i = 0; i < n; i++) {
      const x = snap(a.x + w * (0.1 + (0.8 * (i + 0.5)) / n)), size = i % 3 ? 4 : 8;
      const node = add(`<g><path fill="${i % 2 ? "#8280ff" : "#00f"}" d="${pixels(sprites[sprite], size)}"/></g>`);
      if (calm) gsap.set(node, { x, y: snap(y0 - (i % 3) * 40) });
      else
        gsap
          .timeline({ delay: i * 0.06, onComplete: () => node.remove() })
          .fromTo(node, { x, y: snap(y0), opacity: 0 }, { opacity: 1, duration: 0.05 })
          .to(node, { y: snap(y0 - gsap.utils.random(110, 230)), duration: 1.9, ease: "power2.out" }, 0)
          .to(node, { x: `+=${gsap.utils.random(-36, 36, 4)}`, duration: 0.95, repeat: 1, yoyo: true, ease: "sine.inOut" }, 0)
          .to(node, { opacity: 0, duration: 0.25, ease: "steps(3)" }, 1.65);
      if (calm) setTimeout(() => node.remove(), 1800);
    }

    const word = count ? `+${nth}` : words && tr(words[(nth - 1) % words.length], currentLang());
    if (word) {
      const node = add(`<g><text class="poster-text" font-size="40" text-anchor="middle" fill="#00f">${word}</text></g>`);
      const half = word.length * 16, left = at(0, 0).x + half, right = at(innerWidth, 0).x - half;
      gsap.set(node, { x: Math.min(right, Math.max(left, a.x + w / 2)), y: b.y - a.y > 300 ? a.y + (b.y - a.y) * 0.65 : Math.max(a.y - 12, at(0, 0).y + 90) });
      if (calm) setTimeout(() => node.remove(), 1800);
      else gsap.timeline({ onComplete: () => node.remove() }).from(node, { scale: 0.2, transformOrigin: "50% 50%", duration: 0.3, ease: "back.out(3)" }).to(node, { y: "-=28", duration: 1.3 }, 0.2).to(node, { opacity: 0, duration: 0.2, ease: "steps(3)" });
    }
    if (name === "radio") tune();
    if (name === "cat" || name === "garland") {
      const on = name === "cat" ? "happy" : "party";
      el.classList.add(on);
      setTimeout(() => clicks[name] === nth && el.classList.remove(on), 1800);
    }
  };
}
