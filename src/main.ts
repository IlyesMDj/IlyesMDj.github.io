import "@fontsource/silkscreen/latin-400.css";
import "@fontsource/silkscreen/latin-700.css";
import "@fontsource/dotgothic16/latin-400.css";
import "@fontsource/dotgothic16/latin-ext-400.css";
import "./style.css";
import { gsap } from "gsap";
import { createHelp } from "./help";
import { applyLang, currentLang, initialLang, type Lang } from "./i18n";
import { calm, toggleMotion } from "./motion";
import { createOs } from "./os";
import { tr } from "./content";
import { createReactions, type Rect } from "./reactions";
import { tips } from "./tips";
import { createRoom } from "./room3d";
import { hush, musicOn, play, soundOn, startMusic, stopMusic, toggleSound, unhush } from "./sound";
import { createScreen } from "./room3d/screen";

const $ = <T extends Element>(s: string) => document.querySelector<T>(s)!;

const os = createOs($<HTMLElement>("#os"));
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
const world = $<HTMLElement>("#world");
const portrait = matchMedia("(max-aspect-ratio: 4/5)");
const screen = createScreen();
// Sans WebGL, le site garde l'écran en 2D et la barre du bas.
let room: ReturnType<typeof createRoom> | null = null;
try {
  room = createRoom(world, screen.map, screen.cells);
} catch {
  screen.state.flat = true;
  world.classList.add("flat");
  world.append(screen.map.image as HTMLCanvasElement);
}
const drawScreen = () => {
  screen.state.big = portrait.matches;
  stale ||= true;
};
// Le dessin attend l'image suivante : plusieurs changements ne coûtent qu'une fois.
let stale: boolean | "all" = true;
const flushScreen = () => {
  if (!stale) return;
  screen.draw(stale === "all");
  stale = false;
  room?.letters.update(screen.state.build, screen.state.trail, screen.state.box);
  room?.touch();
};
const repaint = () => {
  drawScreen();
  stale = "all";
  room?.repaint();
};
repaint();
document.addEventListener("langchange", repaint);
// Le canvas ne redessine pas tout seul quand la police arrive.
void Promise.all(["400 16px Silkscreen", "700 16px Silkscreen"].map((f) => document.fonts.load(f))).then(repaint);
new ResizeObserver(() => {
  room?.resize();
  drawScreen();
}).observe(world);

const keys = room ? [...room.keyboard.keys.values()] : [];
const press = (key = gsap.utils.random(keys)) => key && room!.press(key);
addEventListener("keydown", (e) => {
  if (help.isOpen()) return;
  const k = room?.keyboard.keys.get(e.code);
  if (k && !e.repeat && view === "desk") press(k);
  if (e.key === "Enter" && document.activeElement === document.body) enter();
  if (e.key === "Escape") {
    hideTip();
    leave();
  }
});

const click = (down: boolean) => room?.click(down);
addEventListener("pointerdown", () => click(true));
addEventListener("pointerup", () => click(false));
addEventListener("pointercancel", () => click(false));
const slide = (x: number, z: number, duration = 0.5) => room && gsap.to(room.slide, { x, z, duration, ease: "power3.out", overwrite: true, onUpdate: room.moveMouse });

// Passage bureau <-> système : on zoome jusqu'à ce que l'écran remplisse la page.
const osRoot = $<HTMLElement>("#os");
const enterButton = $<HTMLButtonElement>("#enter");
let view: "desk" | "os" = "desk";
let travel: gsap.core.Timeline | null = null;

function show(next: typeof view) {
  view = next;
  document.body.dataset.view = next;
  osRoot.hidden = next === "desk";
  scene.inert = next === "os";
  enterButton.dataset.i18n = next === "os" ? "leave" : "enter";
  document.dispatchEvent(new CustomEvent("translate", { detail: enterButton.parentElement }));
}

const camera = room?.view ?? { panX: 0, panY: 0, zoom: 0, glow: 1, sway: 0 };
function enter(target = "") {
  if (view === "os" || travel?.isActive()) return;
  room?.aimAt(null);
  hideTip();
  const arrive = () => {
    show("os");
    os.start(target);
  };
  if (calm || !room) return arrive();
  intro?.progress(1);
  gsap.killTweensOf(screen.state);
  travel = gsap
    .timeline()
    .add(() => click(true))
    .add(() => click(false), 0.16)
    .to(screen.state, { box: 0, trail: 0, duration: 0.3, onUpdate: drawScreen }, 0.1)
    .to(screen.state, { build: 0, duration: 0.75, ease: "power1.in", onUpdate: drawScreen }, 0.25)
    .to(screen.state, { words: 0, duration: 0.3 }, 0.45)
    .to(camera, { zoom: 1, duration: 1.45, ease: "power2.inOut" }, 0.2)
    .add(arrive)
    .fromTo(osRoot, { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "power3.out", clearProps: "clipPath" });
}

function leave() {
  if (view === "desk" || travel?.isActive()) return;
  unhush();
  if (location.hash) history.pushState(null, "", location.pathname);
  if (calm || !room) {
    show("desk");
    room?.resize();
    return enterButton.focus();
  }
  // Si l'on est arrivé par un lien direct, la caméra n'est pas encore devant l'écran.
  camera.zoom = 1;
  Object.assign(screen.state, { build: 0, trail: 0, box: 0, words: 0 });
  drawScreen();
  travel = gsap
    .timeline()
    .to(osRoot, { clipPath: "inset(50% 0% 50% 0%)", duration: 0.3, ease: "power3.in" })
    .add(() => show("desk"))
    .set(osRoot, { clearProps: "clipPath" })
    .to(camera, { zoom: 0, duration: 1.4, ease: "power2.inOut" })
    .to(screen.state, { build: 1, duration: 1.2, ease: "none", onUpdate: drawScreen }, "-=0.7")
    .to(screen.state, { trail: 1, box: 1, words: 1, duration: 0.7, ease: "power2.out", onUpdate: drawScreen }, "-=0.3");
}

// Sur téléphone, la barre ne garde que l'essentiel ; le reste s'ouvre au-dessus.
const menuButton = $<HTMLButtonElement>("#menu");
const openMenu = (on: boolean) => {
  menuButton.setAttribute("aria-expanded", String(on));
  document.body.toggleAttribute("data-menu", on);
};
document.addEventListener("click", (e) => openMenu((e.target as Element).closest("#menu") !== null && !document.body.hasAttribute("data-menu")));
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !document.body.hasAttribute("data-menu")) return;
  e.stopImmediatePropagation();
  openMenu(false);
  menuButton.focus();
}, { capture: true });

const motionButton = $<HTMLButtonElement>("#motion");
motionButton.setAttribute("aria-pressed", String(!calm));
motionButton.addEventListener("click", toggleMotion);
let started = false;
const soundButton = $<HTMLButtonElement>("#sound");
soundButton.setAttribute("aria-pressed", String(soundOn()));
soundButton.addEventListener("click", () => soundButton.setAttribute("aria-pressed", String(toggleSound())));
// Un jeu ou un programme qui a son propre son fait taire la musique ; elle revient dans la chambre.
osRoot.addEventListener("click", (e) => (e.target as Element).closest("[data-play], [data-listen]") && hush());
enterButton.addEventListener("click", () => {
  play("mouse");
  if (!started) startMusic();
  started = true;
});
enterButton.addEventListener("click", () => (view === "os" ? leave() : enter()));
$<HTMLButtonElement>("#hire").addEventListener("click", () => {
  play("phone");
  if (view === "os") os.open("contact");
  else enter("contact");
});

// L'aide et la page simple passent par-dessus tout le reste.
const help = createHelp({
  tour() {
    os.quiet();
    if (view === "os") os.open("profile");
    else enter("profile");
  },
  changed: () => hideTip(),
});

// La bulle d'un objet : ce qu'il raconte, et un bouton pour ouvrir sa page.
const tip = document.createElement("section");
tip.className = "tip";
tip.hidden = true;
tip.setAttribute("aria-live", "polite");
scene.append(tip);
const hideTip = () => (tip.hidden = true);
function showTip(id: string, target: string, r: Rect) {
  const lang = currentLang();
  const { title, text, go } = tips[id];
  tip.innerHTML = `<p class="tip-bar"><span>${tr(title, lang)}</span><button type="button" class="x" data-hide aria-label="${tr(["Fermer", "Close", "Cerrar"], lang)}"><span aria-hidden="true"></span></button></p><p>${tr(text, lang)}</p><button type="button" class="tip-go" data-go="${target}">${tr(go, lang)}</button>`;
  tip.hidden = false;
  // À côté de l'objet, sans sortir de la chambre.
  const [w, h] = [tip.offsetWidth, tip.offsetHeight];
  const x = r.right + w + 24 < scene.clientWidth ? r.right + 12 : r.left - w - 12;
  tip.style.left = `${gsap.utils.clamp(12, Math.max(12, scene.clientWidth - w - 12), x)}px`;
  tip.style.top = `${gsap.utils.clamp(12, Math.max(12, scene.clientHeight - h - 12), (r.top + r.bottom - h) / 2)}px`;
  if (!calm) gsap.fromTo(tip, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: "power2.out" });
}
tip.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLElement>("button");
  if (!b) return;
  hideTip();
  if (b.dataset.go) enter(b.dataset.go);
});
document.addEventListener("langchange", hideTip);

// La chambre : survol, clic sur les objets, et glisser au doigt pour regarder autour.
let lastMove = 0;
const look = (x: number, y: number) => gsap.to(camera, { panX: x, panY: y, duration: 0.9, ease: "power3", overwrite: "auto", onUpdate: room!.touch });
if (room) {
  const { canvas, pick, aimAt, rectOf, toys, keyboard, party } = room;
  const react = createReactions(world, party);
  const wave = () => keys.forEach((k) => gsap.delayedCall(((k.position.x + 3.1) / 6.6) * 0.7, () => press(k)));
  // L'objet visé est recalculé quand la souris bouge, puis tant que la vue tourne sous elle.
  let pointer: { x: number; y: number } | null = null;
  let stir = 0;
  let seen = 0;
  const hover = () => {
    if (!pointer || travel?.isActive()) return;
    const turned = Math.abs(camera.panX - seen) > 0.002;
    if (!stir && !turned) return;
    stir = Math.max(0, stir - 1);
    seen = camera.panX;
    const hit = pick(pointer.x, pointer.y);
    aimAt(hit?.object ?? null);
    canvas.style.cursor = hit ? "pointer" : "";
  };
  let drag: { x: number; y: number; panX: number; panY: number; moved: boolean } | null = null;
  canvas.addEventListener("pointerdown", (e) => (drag = { x: e.clientX, y: e.clientY, panX: camera.panX, panY: camera.panY, moved: false }));
  canvas.addEventListener("pointermove", (e) => {
    if (view !== "desk" || travel?.isActive()) return;
    if (e.pointerType === "touch") {
      if (!drag) return;
      const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
      if (Math.hypot(dx, dy) > 8) drag.moved = true;
      if (drag.moved) look(gsap.utils.clamp(-1.2, 1.2, drag.panX - dx / 190), gsap.utils.clamp(-0.6, 0.6, drag.panY - dy / 500));
      return;
    }
    pointer = { x: e.clientX, y: e.clientY };
    stir = 3;
    if (calm) return;
    lastMove = performance.now();
    const dx = e.clientX / innerWidth - 0.5;
    const dy = e.clientY / innerHeight - 0.5;
    look(dx, dy);
    slide(dx * 0.9, dy * 0.6);
  });
  canvas.addEventListener("pointerleave", () => {
    pointer = null;
    aimAt(null);
  });
  canvas.addEventListener("click", (e) => {
    if (drag?.moved || view !== "desk" || travel?.isActive()) return;
    const hit = pick(e.clientX, e.clientY);
    hideTip();
    if (!hit) return;
    const { open, toy, id } = hit.action;
    play(id ?? toy ?? "");
    // Le premier clic lance la musique ; ensuite la radio l'arrête et la relance.
    if (toy === "radio" && musicOn()) stopMusic();
    else if (toy === "radio" || !started) startMusic();
    started = true;
    // Seuls l'écran et la souris font entrer ; les autres objets se présentent d'abord.
    if (open === "") return enter();
    if (open) return showTip(id!, open, rectOf(hit.object));
    if (toy) {
      react(rectOf(hit.object), toy);
      if (!calm) toys[toy]?.restart();
    } else if (hit.object === keyboard.group && !calm) wave();
  });

  // La chambre s'arrête quand on est dans le système.
  // Au-delà de 72 images par seconde, on ne ferait que chauffer la carte graphique.
  let wait = 0;
  gsap.ticker.add((time, delta) => {
    wait += delta;
    if (view !== "desk" || help.isOpen() || wait < 1000 / 80) return;
    hover();
    flushScreen();
    room!.frame(time, Math.min(wait, 100) / 1000, calm);
    wait = 0;
  });
} else gsap.ticker.add(flushScreen);

let intro = null as gsap.core.Timeline | null;
function animate() {
  if (calm || !room) {
    Object.assign(screen.state, { build: 1, trail: 1, box: 1 });
    return drawScreen();
  }
  const typing = gsap.to({}, { duration: 0.09, repeat: -1, onRepeat: () => press() });
  Object.assign(screen.state, { power: 0, words: 0 });
  camera.glow = 0;
  intro = gsap
    .timeline({ defaults: { ease: "power2.out", onUpdate: drawScreen } })
    .to(screen.state, { power: 1, duration: 0.65, delay: 0.5, ease: "power3.inOut" })
    .to(camera, { glow: 1, duration: 0.5 }, "<0.3")
    .to(screen.state, { build: 1, duration: 1.7, ease: "none" }, "-=0.1")
    .to(screen.state, { trail: 1, duration: 1.1, ease: "power3.out" }, "-=0.45")
    .to(screen.state, { box: 1, duration: 0.8, ease: "power2.inOut" }, "-=0.8")
    .to(screen.state, { words: 1, duration: 0.7 }, "-=0.7")
    .add(() => void typing.kill());

  // De temps en temps, une rafale de touches, et la souris glisse si personne ne la bouge.
  let beat = 0;
  const burst = () => {
    if (view !== "desk" || travel?.isActive()) return;
    if (++beat % 4) for (let i = gsap.utils.random(6, 12, 1); i > 0; i--) gsap.delayedCall(i * 0.08, press);
    else keys.forEach((k) => gsap.delayedCall(((k.position.x + 3.1) / 6.6) * 0.7, () => press(k)));
    if (performance.now() - lastMove > 2000) slide(gsap.utils.random(-0.4, 0.5), gsap.utils.random(-0.3, 0.3), 0.8);
  };
  gsap.to({}, { duration: 1.5, repeat: -1, delay: 4.5, onRepeat: burst });
}
animate();

addEventListener("popstate", () => {
  if (help.route()) return;
  travel?.progress(1);
  const id = location.hash.slice(1);
  if (!id) return leave();
  if (id !== "os" && !os.has(id)) return;
  if (view === "os") os.route(id);
  else enter(id === "os" ? "" : id);
});

help.route();
const hash = location.hash.slice(1);
if (hash === "os" || os.has(hash)) {
  intro?.progress(1);
  show("os");
  os.start(hash === "os" ? "" : hash);
}
