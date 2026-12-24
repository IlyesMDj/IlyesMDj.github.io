import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "@fontsource/montserrat/600.css";
import "./style.css";
import { gsap } from "gsap";
import { applyLang, initialLang, type Lang } from "./i18n";
import { createTitle } from "./title";
import { world } from "./world";

const $ = <T extends Element>(s: string) => document.querySelector<T>(s)!;

$("#world").innerHTML = world;
const stage = $<SVGSVGElement>("#stage");
applyLang(initialLang());
document
  .querySelectorAll<HTMLElement>("[data-lang]")
  .forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang as Lang)));

const clock = $<HTMLTimeElement>("#clock");
const tick = () => (clock.textContent = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
tick();
setInterval(tick, 10_000);

const title = createTitle($<HTMLCanvasElement>("#title"), stage);
const portrait = matchMedia("(max-aspect-ratio: 4/5)");
function layout() {
  stage.setAttribute("viewBox", portrait.matches ? "90 -60 1020 1110" : "90 40 1020 1110");
  title.resize();
}
layout();
addEventListener("resize", layout);

const keys = [...document.querySelectorAll<SVGGElement>(".key")];
const byCode = new Map(keys.map((k) => [k.dataset.code!, k]));
const press = (k: SVGGElement) =>
  gsap.timeline({ overwrite: true }).to(k, { y: 6, duration: 0.05 }).to(k, { y: 0, duration: 0.25, ease: "back.out(3)" });
addEventListener("keydown", (e) => {
  const k = byCode.get(e.code);
  if (k && !e.repeat) press(k);
});

gsap.matchMedia().add(
  { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
  (context) => {
    if (context.conditions!.reduce) {
      Object.assign(title.state, { build: 1, trail: 1, box: 1 });
      title.draw();
      return;
    }

    const typing = gsap.to({}, { duration: 0.09, repeat: -1, onRepeat: () => void press(gsap.utils.random(keys)) });
    const update = title.draw;
    gsap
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

    // Frappe au clavier de temps en temps, une fois l'intro finie.
    const idle = gsap.to({}, { duration: 2.6, repeat: -1, delay: 7, onRepeat: () => range(5).forEach((i) => gsap.delayedCall(i * 0.11, () => press(gsap.utils.random(keys)))) });

    const layers = [...document.querySelectorAll<SVGGElement>("[data-depth]")].map((el) => ({
      depth: Number(el.dataset.depth),
      x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
      y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
    }));
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const dx = e.clientX / innerWidth - 0.5;
      const dy = e.clientY / innerHeight - 0.5;
      // Le mur glisse moins que le bureau : seule la profondeur relative compte.
      for (const l of layers) {
        l.x(dx * 40 * l.depth);
        l.y(l.depth > 0.2 ? dy * 14 * l.depth : 0);
      }
      gsap.to(title.state, { vx: 600 + dx * 340, vy: 372 + dy * 120, duration: 0.9, ease: "power3", overwrite: "auto", onUpdate: update });
    };
    addEventListener("pointermove", move);
    return () => {
      removeEventListener("pointermove", move);
      typing.kill();
      idle.kill();
    };
  },
);

function range(n: number) {
  return Array.from({ length: n }, (_, i) => i);
}
