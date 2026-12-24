import "@fontsource/silkscreen/latin-400.css";
import "@fontsource/silkscreen/latin-700.css";
import "@fontsource/dotgothic16/latin-400.css";
import "@fontsource/dotgothic16/latin-ext-400.css";
import "./style.css";
import { gsap } from "gsap";
import { applyLang, initialLang, type Lang } from "./i18n";
import { calm, toggleMotion } from "./motion";
import { createOs } from "./os";
import { createReactions } from "./reactions";
import { createTitle } from "./title";
import { world } from "./room";

const $ = <T extends Element>(s: string) => document.querySelector<T>(s)!;

$("#world").innerHTML = world;
const os = createOs($<HTMLElement>("#os"));
const stage = $<SVGSVGElement>("#stage");
if (calm) $<HTMLElement>("#motion").dataset.i18n = "motionOff";
applyLang(initialLang());
document
  .querySelectorAll<HTMLElement>("[data-lang]")
  .forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang as Lang)));

const clock = $<HTMLTimeElement>("#clock");
const tick = () => (clock.textContent = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
tick();
setInterval(tick, 10_000);

const scene = $<HTMLElement>("#scene");
const title = createTitle($<HTMLCanvasElement>("#title"), stage);
const portrait = matchMedia("(max-aspect-ratio: 4/5)");
function layout() {
  // Un pixel dessiné (4 unités) doit tomber sur un nombre entier de pixels d'écran, sinon la trame bave.
  const { clientWidth: w, clientHeight: h } = scene;
  const fit = Math.min(w / 1020, h / 1110) * 4 * devicePixelRatio;
  const scale = (fit < 2 ? fit : Math.floor(fit + 0.35)) / 4 / devicePixelRatio;
  stage.setAttribute("viewBox", `${Math.round(600 * scale - w / 2) / scale} ${portrait.matches ? -60 : 40} ${w / scale} ${h / scale}`);
  title.resize();
}
layout();
addEventListener("resize", layout);

const keys = [...document.querySelectorAll<SVGGElement>(".key")];
const byCode = new Map(keys.map((k) => [k.dataset.code!, k]));
const press = (k: SVGGElement) =>
  gsap
    .timeline({ overwrite: true, onStart: () => k.classList.add("hit") })
    .to(k, { y: 7, duration: 0.05 })
    .add(() => k.classList.remove("hit"), 0.14)
    .to(k, { y: 0, duration: 0.25, ease: "back.out(3)" });
addEventListener("keydown", (e) => {
  const k = byCode.get(e.code);
  if (k && !e.repeat) press(k);
  if (e.key === "Enter" && document.activeElement === document.body) enter();
  if (e.key === "Escape") leave();
});

// Souris posée sur le bureau : elle suit la vraie, avec son fil.
const deskMouse = $<SVGGElement>("#desk-mouse");
const cord = $<SVGPathElement>("#cord");
const pos = { x: 0, y: 0 };
const moveMouse = () => {
  gsap.set(deskMouse, { x: pos.x, y: pos.y });
  const x = 1240 + pos.x;
  const y = 882 + pos.y;
  // Le fil, case par case sur la grille de 4.
  const from = [x, y, x - 4, y - 84, 1080 + pos.x * 0.4, 822 + pos.y * 0.2, 900, 796]; // Finit derrière le boîtier.
  let d = "";
  let last = "";
  for (let i = 0; i <= 260; i++) {
    const t = i / 260;
    const at = (k: number) => Math.round(((1 - t) ** 3 * from[k] + 3 * (1 - t) ** 2 * t * from[k + 2] + 3 * (1 - t) * t * t * from[k + 4] + t ** 3 * from[k + 6]) / 4) * 4;
    const cell = `M${at(0)} ${at(1)}h4v4h-4z`;
    if (cell !== last) d += last = cell;
  }
  cord.setAttribute("d", d);
};
moveMouse();
const slide = (x: number, y: number, duration = 0.5) => gsap.to(pos, { x, y, duration, ease: "power3.out", overwrite: true, onUpdate: moveMouse });
const click = (down: boolean) => deskMouse.classList.toggle("down", down);
addEventListener("pointerdown", () => click(true));
addEventListener("pointerup", () => click(false));
addEventListener("pointercancel", () => click(false));

// Passage bureau <-> système : on zoome jusqu'à ce que l'écran remplisse la page.
const osRoot = $<HTMLElement>("#os");
const zoom = $<HTMLElement>("#zoom");
const enterButton = $<HTMLButtonElement>("#enter");
let view: "desk" | "os" = "desk";
let travel: gsap.core.Timeline | null = null;

function show(next: typeof view) {
  view = next;
  scene.classList.toggle("travel", next === "os");
  document.body.dataset.view = next;
  osRoot.hidden = next === "desk";
  scene.inert = next === "os";
  enterButton.dataset.i18n = next === "os" ? "leave" : "enter";
  document.dispatchEvent(new CustomEvent("translate", { detail: enterButton.parentElement }));
}
function screenZoom() {
  const m = stage.getScreenCTM()!;
  const box = scene.getBoundingClientRect();
  const cx = 609 * m.a + m.e - box.left;
  const cy = 343.5 * m.d + m.f - box.top;
  return { scale: Math.max(box.width / (500 * m.a), box.height / (365 * m.d)), x: box.width / 2 - cx, y: box.height / 2 - cy, transformOrigin: `${cx}px ${cy}px` };
}

function enter(target = "") {
  if (view === "os" || travel?.isActive()) return;
  if (calm) {
    show("os");
    os.start(target);
    return;
  }
  intro?.progress(1);
  gsap.killTweensOf(title.state);
  Object.assign(title.state, { vx: 600, vy: 372 });
  const to = screenZoom();
  scene.classList.add("travel");
  travel = gsap
    .timeline()
    .add(() => click(true))
    .add(() => click(false), 0.16)
    .to(title.state, { box: 0, trail: 0, duration: 0.3, onUpdate: title.draw }, 0.1)
    .to(title.state, { build: 0, duration: 0.75, ease: "power1.in", onUpdate: title.draw }, 0.25)
    .to("#screen-text", { opacity: 0, duration: 0.3 }, 0.45)
    .set(zoom, { transformOrigin: to.transformOrigin, willChange: "transform" }, 0.3)
    .to(zoom, { x: to.x, y: to.y, duration: 1.15, ease: "power2.inOut" }, 0.35)
    .to(zoom, { scale: to.scale, duration: 1.25, ease: "power3.in" }, 0.35)
    .add(() => {
      show("os");
      os.start(target);
    })
    .fromTo(osRoot, { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "power3.out", clearProps: "clipPath" });
}

function leave() {
  if (view === "desk" || travel?.isActive()) return;
  history.replaceState(null, "", location.pathname);
  if (calm) {
    show("desk");
    return enterButton.focus();
  }
  // Si l'on est arrivé par un lien direct, le bureau n'a pas encore été zoomé.
  gsap.set(zoom, screenZoom0);
  const from = screenZoom();
  gsap.set("#screen-text", { opacity: 0 });
  Object.assign(title.state, { build: 0, trail: 0, box: 0 });
  title.draw();
  travel = gsap
    .timeline()
    .to(osRoot, { clipPath: "inset(50% 0% 50% 0%)", duration: 0.3, ease: "power3.in" })
    .set(zoom, from, 0)
    .add(() => show("desk"))
    .set(osRoot, { clearProps: "clipPath" })
    .to(zoom, { scale: 1, x: 0, y: 0, duration: 1.1, ease: "power3.out", clearProps: "all" })
    .to(title.state, { build: 1, duration: 1.2, ease: "none", onUpdate: title.draw }, "-=0.7")
    .to(title.state, { trail: 1, box: 1, duration: 0.7, ease: "power2.out", onUpdate: title.draw }, "-=0.3")
    .to("#screen-text", { opacity: 1, duration: 0.3 }, "<");
}
const screenZoom0 = { x: 0, y: 0, scale: 1 };

const motionButton = $<HTMLButtonElement>("#motion");
motionButton.setAttribute("aria-pressed", String(!calm));
motionButton.addEventListener("click", toggleMotion);
enterButton.addEventListener("click", () => (view === "os" ? leave() : enter()));
deskMouse.addEventListener("click", () => enter());
$("#monitor").addEventListener("click", () => enter());
$("#console").addEventListener("click", () => enter("modo-rush"));
document.querySelectorAll<SVGElement>("#world [data-open]").forEach((el) => el.addEventListener("click", () => enter(el.dataset.open)));
addEventListener("wheel", (e) => view === "desk" && e.deltaY > 20 && enter(), { passive: true });

const react = createReactions(stage);
const toys: Record<string, gsap.core.Timeline> = {};
document.querySelectorAll<SVGElement>("[data-toy]").forEach((el) =>
  el.addEventListener("click", () => {
    react(el, el.dataset.toy!);
    toys[el.dataset.toy!]?.restart();
  }),
);

let intro = null as gsap.core.Timeline | null;
function animate() {
  if (calm) {
    Object.assign(title.state, { build: 1, trail: 1, box: 1 });
    title.draw();
    return;
  }

  const typing = gsap.to({}, { duration: 0.09, repeat: -1, onRepeat: () => void press(gsap.utils.random(keys)) });
  const update = title.draw;
  intro = gsap
    .timeline({ defaults: { ease: "power2.out" } })
    .set("#glow", { opacity: 0 })
    .set("#screen-text", { opacity: 0 })
    .fromTo("#crt", { opacity: 1, scaleX: 0, scaleY: 0.012, transformOrigin: "50% 50%" }, { scaleX: 1, duration: 0.35, delay: 0.5, ease: "power3.inOut" })
    .to("#crt", { scaleY: 1, duration: 0.3, ease: "power4.in" })
    .to("#glow", { opacity: 1, duration: 0.5 }, "<0.15")
    .to("#crt", { opacity: 0, duration: 0.2 })
    .fromTo(title.state, { build: 0 }, { build: 1, duration: 1.7, ease: "none", onUpdate: update }, "-=0.2")
    .fromTo(title.state, { trail: 0 }, { trail: 1, duration: 1.1, ease: "power3.out", onUpdate: update }, "-=0.45")
    .fromTo(title.state, { box: 0 }, { box: 1, duration: 0.8, ease: "power2.inOut", onUpdate: update }, "-=0.8")
    .set("#screen-text", { opacity: 1 }, "-=0.7")
    .from("#screen-text text", { opacity: 0, y: 14, duration: 0.5, stagger: 0.12 }, "<")
    .from("#screen-text .rule", { scaleX: 0, transformOrigin: "50% 50%", duration: 0.7 }, "<0.2")
    .from(".sticker", { scale: 0, rotation: -90, transformOrigin: "50% 50%", duration: 0.6, ease: "back.out(2.5)", stagger: 0.08 }, "<")
    .add(() => void typing.kill());

  const wave = () => {
    const left = $("#keyboard").getBoundingClientRect();
    for (const k of keys) gsap.delayedCall(((k.getBoundingClientRect().left - left.left) / left.width) * 0.7, () => press(k));
  };
  let beat = 0;
  // Une rafale de touches, le clavier tremble et la souris glisse si personne ne la bouge.
  const burst = () => {
    if (view !== "desk" || travel?.isActive()) return;
    beat++;
    // Une fois sur quatre, une vague traverse le clavier de gauche à droite.
    if (beat % 4 === 0) return wave();
    range(gsap.utils.random(6, 12, 1)).forEach((i) => gsap.delayedCall(i * 0.08, () => press(gsap.utils.random(keys))));
    gsap.fromTo("#keyboard", { y: 0 }, { y: 1.8, duration: 0.05, repeat: 13, yoyo: true, clearProps: "transform" });
    if (performance.now() - lastMove < 2000) return;
    slide(gsap.utils.random(-60, 70), gsap.utils.random(-40, 40), 0.8);
    gsap.delayedCall(0.9, click, [true]);
    gsap.delayedCall(1.05, click, [false]);
  };
  // Frappe au clavier de temps en temps, une fois l'intro finie.
  gsap.to({}, { duration: 1.5, repeat: -1, delay: 4.5, onRepeat: burst });
  let lastMove = 0;

  const layers = [...document.querySelectorAll<SVGGElement>("[data-depth]")].map((el) => ({
    depth: Number(el.dataset.depth),
    x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
    y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
  }));
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch" || view !== "desk" || travel?.isActive()) return;
    lastMove = performance.now();
    const dx = e.clientX / innerWidth - 0.5;
    const dy = e.clientY / innerHeight - 0.5;
    slide(dx * 130, dy * 90);
    // Le mur glisse moins que le bureau : seule la profondeur relative compte.
    for (const l of layers) {
      l.x(dx * 40 * l.depth);
      l.y(l.depth > 0.2 ? dy * 14 * l.depth : 0);
    }
    gsap.to(title.state, { vx: 600 + dx * 340, vy: 372 + dy * 120, duration: 0.9, ease: "power3", overwrite: "auto", onUpdate: update });
  };
  addEventListener("pointermove", move);

  // Les affaires de sport répondent au clic.
  const bounce = (ball: string, height: number, spin: number) =>
    gsap
      .timeline({ paused: true })
      .set(ball, { transformOrigin: "50% 50%" })
      .to(ball, { y: -height, duration: 0.42, ease: "power2.out" })
      .to(ball, { y: 0, duration: 0.95, ease: "bounce.out" })
      .fromTo(ball, { rotation: 0 }, { rotation: spin, duration: 1.37, ease: "power1.out" }, 0);
  // Sauts bas : rien ne doit traverser la planche du dessus.
  const lift = gsap.timeline({ paused: true }).to(".lift", { y: -16, duration: 0.3, ease: "power2.out", repeat: 5, yoyo: true });
  const swing = (name: string) => gsap.timeline({ paused: true }).fromTo(`[data-toy="${name}"]`, { rotation: 0 }, { rotation: 5, transformOrigin: "50% 0%", duration: 0.12 }).to(`[data-toy="${name}"]`, { rotation: 0, duration: 1.6, ease: "elastic.out(1.2, 0.25)" });
  Object.assign(toys, {
    ...Object.fromEntries(["poster-ronin", "poster-eyes", "poster-arcade", "poster-foot"].map((name) => [name, swing(name)])),
    window: gsap.timeline({ paused: true }).fromTo(".comet", { x: 0, y: 0, opacity: 1 }, { x: -260, y: 400, duration: 0.9, ease: "power1.in" }).set(".comet", { opacity: 0 }),
    football: bounce('[data-toy="football"] .ball', 24, 360),
    handball: bounce('[data-toy="handball"] .ball', 60, -360),
    dumbbell: lift,
    dumbbell2: lift,
    kimono: gsap.timeline({ paused: true }).set(".belt", { transformOrigin: "50% 0%" }).to(".belt", { rotation: 26, duration: 0.25 }).to(".belt", { rotation: 0, duration: 2, ease: "elastic.out(1.2, 0.25)" }),
    plant: gsap.timeline({ paused: true }).fromTo(".leaf", { rotation: 0 }, { rotation: "random(-14, 14)", transformOrigin: "50% 100%", duration: 0.2, stagger: 0.03 }).to(".leaf", { rotation: 0, duration: 1.4, ease: "elastic.out(1, 0.3)", clearProps: "transform" }),
    cat: gsap.timeline({ paused: true }).fromTo(".cat", { y: 0 }, { y: -32, duration: 0.16, ease: "steps(4)", repeat: 5, yoyo: true }),
    radio: gsap.timeline({ paused: true }).fromTo('[data-toy="radio"]', { rotation: -2 }, { rotation: 2, transformOrigin: "50% 100%", duration: 0.14, repeat: 9, yoyo: true }).set('[data-toy="radio"]', { rotation: 0 }),
    lava: gsap.timeline({ paused: true }).to(".blob", { fill: "#8280ff", duration: 0.2, stagger: 0.1, repeat: 5, yoyo: true }),
    dino: gsap.timeline({ paused: true }).to(".dino", { y: -44, duration: 0.25, ease: "power2.out", repeat: 3, yoyo: true }),
    boots: gsap.timeline({ paused: true }).to(".boots", { y: -40, duration: 0.25, ease: "power2.out" }).to(".boots", { y: 0, duration: 0.8, ease: "bounce.out" }),
  });

  // Clic sur le clavier : vague de touches. Clic sur la tasse : une gorgée.
  $("#keyboard").addEventListener("click", wave);
  const sip = gsap
    .timeline({ paused: true })
    .to("#cup .mug", { y: -46, rotation: -16, duration: 0.45, ease: "power2.out" })
    .to("#cup .coffee", { y: 7, duration: 0.5 }, 0.35)
    .to("#cup .mug", { y: 0, rotation: 0, duration: 0.5, ease: "bounce.out" }, 1.1)
    .to("#cup .coffee", { y: 0, duration: 1.2, ease: "power1.inOut" }, 2);
  gsap.set("#cup .mug", { transformOrigin: "50% 100%" });
  $("#cup").addEventListener("click", () => sip.isActive() || sip.restart());
}
animate();

const hash = location.hash.slice(1);
if (hash === "os" || os.has(hash)) {
  intro?.progress(1);
  show("os");
  os.start(hash === "os" ? "" : hash);
}

function range(n: number) {
  return Array.from({ length: n }, (_, i) => i);
}
