import { gsap } from "gsap";
import { events, jobs, projects, skills, studies, tr, ui, type Entry, type Picture, type T } from "./content";
import { currentLang } from "./i18n";
import { calm } from "./motion";
import { programs } from "./programs";
import { drawSkull } from "./skull";

const small = matchMedia("(max-width: 760px)");
const t = (value: T) => tr(value, currentLang());

type Spec = { title: T; tone?: "blue" | "black" | "white"; width: number; body: () => string; program?: string };

const icon = {
  folder: '<path d="M1 3h5l1 2h8v9H1z"/><path class="cut" d="M2 7h12v6H2z"/>',
  file: '<path d="M3 1h7l3 3v11H3z"/><path class="cut" d="M5 6h6v1H5zM5 8h6v1H5zM5 10h4v1H5z"/>',
  mail: '<path d="M1 3h14v10H1z"/><path class="cut" d="M2 4h1v1h1v1h1v1h1v1h4V7h1V6h1V5h1V4h1v8H2z"/>',
  tool: '<path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/><path class="cut" d="M3 3h2v2H3zM11 3h2v2h-2zM3 11h2v2H3z"/>',
  game: '<path d="M3 4h10v1h2v7h-3v-2H4v2H1V5h2z"/><path class="cut" d="M4 6h1v1h1v1H5v1H4V8H3V7h1zM11 6h2v2h-2z"/>',
};
const svg = (name: keyof typeof icon) => `<svg viewBox="0 0 16 16" aria-hidden="true">${icon[name]}</svg>`;
const launcher = (id: string, name: T, kind: keyof typeof icon) => `<button type="button" class="launcher" data-open="${id}">${programs[id] ? `<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">${programs[id].icon}</svg>` : svg(kind)}<span>${t(name)}</span></button>`;
/** Chaque projet a sa jaquette, dessinée dans tools/art.html. */
const shelf = () => `<div class="covers">${projects.map((e) => `<button type="button" class="cover" data-open="${e.id}"><img src="/art/${e.id}.png" width="160" height="208" alt=""><span>${t(e.name)}</span></button>`).join("")}</div>`;
const rows = (entries: Entry[]) => `<div class="rows">${entries.map((e) => `<button type="button" data-open="${e.id}"><b>${t(e.name)}</b><span>${t(e.context)}</span></button>`).join("")}</div>`;
const word = (name: string, width: number, height: number) => `<img class="word" src="/art/word-${name}.png" width="${width}" height="${height}" alt="">`;

const picture = (p: Picture) => {
  const img = (src: string, alt: string, name = "") => `<img src="${src}" width="${p.width}" height="${p.height}" alt="${alt}" class="${name}" loading="lazy">`;
  const alt = t(p.alt).replaceAll('"', "&quot;");
  if (!p.pixel) return img(p.src, alt, "shot");
  return `<button type="button" class="photo" data-photo aria-pressed="false" aria-label="${t(ui.photoHint)}">${img(p.src, alt)}${img(p.pixel, "", "pixel")}</button>`;
};

const uses = (tool: string) => {
  // Mot entier : « Java » ne doit pas trouver « JavaScript », ni « C » trouver « C# ».
  const word = new RegExp(`(^|[^\\w#+.])${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w#+])`, "i");
  return [...projects, ...jobs].filter((e) => e.tools && word.test(e.tools));
};
const skillsBody = () => `<p>${t(ui.pickTool)}</p>${skills.map((g) => `<h3>${t(g.name)}</h3><div class="palette">${g.items.map((i) => (uses(i).length ? `<button type="button" data-skill="${i}" aria-pressed="false">${i}</button>` : `<span>${i}</span>`)).join("")}</div>`).join("")}
  <div class="used" aria-live="polite"></div><p class="tools">${t(ui.spoken)}</p>`;

const entryBody = (e: Entry) => `<p class="context">${t(e.context)}</p><p class="lead">${t(e.summary)}</p>${e.images ? `<div class="pictures">${e.images.map(picture).join("")}</div>` : ""}${e.points.length ? `<ul>${e.points.map((p) => `<li>${t(p)}</li>`).join("")}</ul>` : ""}
  ${e.tools ? `<p class="tools"><b>${t(ui.tools)}</b> ${e.tools}</p>` : ""}
  ${e.opens ? `<p class="actions">${btn(`data-open="${e.opens}"`, ui.seeProject)}</p>` : ""}
  ${e.links ? `<p class="actions">${e.id === "modo-rush" ? btn('data-open="game"', ui.play) : ""}${e.links.map((l) => `<a class="btn" href="${l.url}" target="_blank" rel="noopener">${t(l.label)}</a>`).join("")}</p>` : ""}`;

const error = (text: T, buttons: string): Spec => ({ title: ui.error, tone: "black", width: 330, body: () => `<p class="alert"><i aria-hidden="true">X</i>${t(text)}</p><p class="actions center">${buttons}</p>` });
const btn = (attribute: string, label: T) => `<button type="button" class="btn" ${attribute}>${t(label)}</button>`;

const specs: Record<string, Spec> = {
  profile: {
    title: ui.profile, tone: "blue", width: 560,
    body: () => `<div class="who">${picture(events[0].images![0])}<div><p class="big">Ilyés Medjdoub</p><p class="lead" data-i18n="role"></p></div></div><p>${t(ui.pitch)}</p><p class="tag"><span data-i18n="status"></span><br><span data-i18n="rhythm"></span></p>
      <p class="actions">${btn('data-open="projects"', ui.projects)}${btn('data-open="jobs"', ui.jobs)}${btn('data-open="contact"', ui.contact)}</p>`,
  },
  projects: { title: ui.projects, tone: "black", width: 940, body: shelf },
  jobs: { title: ui.jobs, tone: "white", width: 600, body: () => rows(jobs) },
  studies: { title: ui.studies, tone: "blue", width: 560, body: () => `<dl class="studies">${studies.map((s) => `<dt>${t(s.when)}</dt><dd><b>${t(s.what)}</b><br>${s.where}</dd>`).join("")}</dl>` },
  contact: {
    title: ui.contact, tone: "black", width: 520,
    body: () => `<form id="contact"><label for="c-name">${t(ui.user)}</label><input id="c-name" name="name" autocomplete="name" required>
      <label for="c-message">${t(ui.message)}</label><textarea id="c-message" name="message" rows="4" required></textarea><button class="btn">${t(ui.send)}</button></form>
      <p class="mail"><a href="mailto:ilyes.medjd@gmail.com">ilyes.medjd@gmail.com</a></p>`,
  },
  skills: { title: ui.skills, tone: "black", width: 640, body: skillsBody },
  events: { title: ui.events, tone: "blue", width: 600, body: () => rows(events) },
  game: { title: "MODO RUSH", tone: "black", width: 1060, body: () => `<p class="alert"><i aria-hidden="true">!</i><span>${t(ui.gameWarning)}</span></p><p class="actions center">${btn("data-play", ui.gameStart)}${btn("data-close", ui.cancel)}</p>` },
  virus: { title: ui.virus, tone: "blue", width: 340, body: () => `<canvas class="skull" aria-hidden="true"></canvas><p class="center">${t(ui.virusText)}</p><p class="actions center">${btn('data-open="contact"', ui.recruit)}</p>` },
  coffee: { ...error(ui.coffee, ""), body: () => `<p class="alert"><i aria-hidden="true">X</i>${t(ui.coffee)}</p><p class="actions center">${btn("data-spawn", ui.retry)}${btn("data-close", ui.cancel)}</p>` },
  missing: { title: ui.error, tone: "white", width: 360, body: () => `<p class="alert"><i aria-hidden="true">X</i>${t(ui.missing)}</p><p class="actions center">${btn('data-open="contact"', ui.fix)}</p>` },
  match: { title: ui.match, tone: "blue", width: 300, body: () => `<p class="alert">${t(ui.matchText)}</p><p class="actions center">${btn("data-close", ui.both)}</p>` },
  oss: { title: ui.oss, tone: "black", width: 244, body: () => word("oss", 192, 72) },
  sign: { title: ui.sign, tone: "white", width: 292, body: () => word("ilyes", 240, 88) },
  next: { title: ui.next, tone: "blue", width: 260, body: () => word("tsuzuku", 208, 80) },
  loading: { title: "MUSCU.EXE", tone: "blue", width: 320, body: () => `<p>${t(ui.loading)}</p><div class="progress" aria-hidden="true">${"<i></i>".repeat(14)}</div>` },
};
for (const e of [...projects, ...jobs, ...events]) specs[e.id] = { title: e.name, tone: "blue", width: 580, body: () => entryBody(e) };
// Les projets qui ont leur programme s'ouvrent dessus ; la fiche passe dans un onglet.
for (const [id, { width, tone }] of Object.entries(programs)) Object.assign(specs[id], { program: id, width, tone });

/** Fenêtres du décor : fermables et déplaçables, absentes sur mobile. */
const decor: [string, number, number][] = [
  ["virus", 0.735, 0.03], ["next", 0.18, 0.4], ["oss", 0.2, 0.04], ["sign", 0.6, 0.02], ["loading", 0.17, 0.7],
  ["coffee", 0.62, 0.62], ["coffee", 0.612, 0.6], ["coffee", 0.604, 0.58], ["coffee", 0.596, 0.56], ["coffee", 0.588, 0.54],
  ["missing", 0.36, 0.72], ["match", 0.78, 0.76],
];

export function createOs(root: HTMLElement) {
  root.innerHTML = `<canvas class="doodle" aria-hidden="true"></canvas><div class="icons"></div><div class="mascot" aria-hidden="true"><svg viewBox="0 0 120 120" shape-rendering="geometricPrecision"><circle cx="60" cy="60" r="52" fill="#000" stroke="#fff" stroke-width="5"/><ellipse class="eye" cx="44" cy="44" rx="7" ry="15" fill="#fff"/><ellipse class="eye" cx="74" cy="44" rx="7" ry="15" fill="#fff"/><path d="M26 66Q60 118 96 62" fill="none" stroke="#fff" stroke-width="6"/><path d="M3 3H117V117H3Z" fill="none" stroke="#fff" stroke-width="1.5"/><path fill="#fff" d="M-2-2h10v10H-2zM112-2h10v10h-10zM-2 112h10v10H-2zM112 112h10v10h-10zM55-2h10v10H55zM55 112h10v10H55z"/></svg></div>
    <svg class="hourglass" viewBox="0 0 16 22" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M1 0h14v2H1zM1 20h14v2H1zM3 3h10v4h-1v1h-1v1h-1v1H9v2h1v1h1v1h1v1h1v4H3v-4h1v-1h1v-1h1v-1h1v-2H6V9H5V8H4V7H3z"/><path fill="#000" d="M5 4h6v1H5zM7 13h2v1h1v1h1v2H5v-2h1v-1h1z"/></svg>`;
  const icons = root.querySelector<HTMLElement>(".icons")!;
  const windows = new Map<HTMLElement, { id: string; spec: Spec; from: HTMLElement | null; stop?: (() => void) | void; about?: boolean }>();
  const main = new Map<string, HTMLElement>();
  let z = 10;
  let cascade = 0;

  function fill(el: HTMLElement) {
    // Changer de langue ne doit pas couper une partie en cours.
    if (el.querySelector("iframe")) return;
    const info = windows.get(el)!;
    const { spec } = info;
    info.stop?.();
    info.stop = undefined;
    el.querySelector("h2")!.textContent = t(spec.title);
    el.querySelector(".x")!.setAttribute("aria-label", `${t(ui.close)} ${t(spec.title)}`);
    const body = el.querySelector<HTMLElement>(".body")!;
    if (spec.program) {
      el.querySelector(".tabs")?.remove();
      body.insertAdjacentHTML("beforebegin", `<div class="tabs">${[ui.program, ui.about].map((name, i) => `<button type="button" data-tab="${i}" aria-pressed="${Boolean(info.about) === Boolean(i)}">${t(name)}</button>`).join("")}</div>`);
    }
    // Un nœud neuf à chaque fois : les écouteurs de l'ancien programme partent avec lui.
    const fresh = body.cloneNode(false) as HTMLElement;
    fresh.className = "body";
    body.replaceWith(fresh);
    if (spec.program && !info.about) {
      fresh.classList.add("app", spec.program);
      info.stop = programs[spec.program].run(fresh, { t, open });
    } else fresh.innerHTML = spec.body();
    document.dispatchEvent(new CustomEvent("translate", { detail: el }));
    paint();
  }

  function build(id: string, from: HTMLElement | null, extra: boolean) {
    const spec = specs[id];
    const el = document.createElement("section");
    el.className = `win ${spec.tone}${extra ? " decor" : ""}${["oss", "loading", "missing", "jobs", "profile", "sign"].includes(id) ? " flip" : ""}`;
    el.style.width = `${spec.width}px`;
    el.tabIndex = -1;
    const label = `win-${z}-${id}`;
    el.setAttribute("aria-labelledby", label);
    el.innerHTML = `<header><h2 id="${label}"></h2><button type="button" class="x" data-close><span aria-hidden="true"></span></button></header><div class="body"></div>`;
    windows.set(el, { id, spec, from });
    el.style.zIndex = String(++z);
    root.append(el);
    fill(el);
    return el;
  }

  function place(el: HTMLElement, x: number, y: number) {
    const max = { x: root.clientWidth - el.offsetWidth - 12, y: root.clientHeight - el.offsetHeight - 12 };
    gsap.set(el, { x: gsap.utils.clamp(8, Math.max(8, max.x), x), y: gsap.utils.clamp(8, Math.max(8, max.y), y) });
  }

  const pop = (el: HTMLElement, delay = 0) => {
    if (!calm) gsap.fromTo(el, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, delay, ease: "back.out(1.6)", clearProps: "opacity" }); // Effacer « scale » effacerait aussi la position.
  };

  function open(id: string, from: HTMLElement | null = null) {
    if (!specs[id]) return;
    let el = main.get(id);
    if (!el) {
      el = build(id, from, false);
      main.set(id, el);
      const step = (cascade++ % 6) * 30;
      place(el, Math.max(root.clientWidth * 0.19, (root.clientWidth - el.offsetWidth) / 2) + step, root.clientHeight * 0.05 + step);
      pop(el);
    }
    el.style.zIndex = String(++z);
    el.focus({ preventScroll: true });
    history.replaceState(null, "", `#${id}`);
  }

  function close(el: HTMLElement) {
    const info = windows.get(el);
    if (!info) return;
    info.stop?.();
    windows.delete(el);
    if (main.get(info.id) === el) main.delete(info.id);
    const done = () => el.remove();
    if (calm) done();
    else gsap.to(el, { scale: 0.1, opacity: 0, duration: 0.2, ease: "power2.in", onComplete: done });
    if (!el.classList.contains("decor")) history.replaceState(null, "", "#os");
    const next = [...main.values()].sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex))[0];
    const target = info.from?.isConnected ? info.from : (next ?? icons.querySelector<HTMLElement>("button"));
    target?.focus({ preventScroll: true });
  }

  root.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const opener = target.closest<HTMLElement>("[data-open]");
    const win = target.closest<HTMLElement>(".win");
    const shot = target.closest<HTMLElement>("[data-photo]");
    const skill = target.closest<HTMLElement>("[data-skill]");
    if (shot) shot.setAttribute("aria-pressed", String(shot.getAttribute("aria-pressed") !== "true"));
    const tab = target.closest<HTMLElement>("[data-tab]");
    if (tab && win) {
      windows.get(win)!.about = tab.dataset.tab === "1";
      fill(win);
      win.querySelector<HTMLElement>('[aria-pressed="true"]')!.focus();
    }
    if (skill && win) {
      win.querySelectorAll("[data-skill]").forEach((b) => b.setAttribute("aria-pressed", String(b === skill)));
      const tool = skill.dataset.skill!;
      win.querySelector(".used")!.innerHTML = `<p>${t(ui.usedIn)} <b>${tool}</b></p><p class="actions">${uses(tool).map((e) => btn(`data-open="${e.id}"`, e.name)).join("")}</p>`;
    }
    if (win && target.closest("[data-play]")) {
      win.classList.add("playing");
      win.querySelector(".body")!.innerHTML = '<iframe src="https://ilyesmdj.github.io/modo-rush/" title="MODO RUSH" allow="autoplay"></iframe>';
      place(win, Number(gsap.getProperty(win, "x")), 8);
      win.querySelector("iframe")!.focus();
    }
    if (opener) open(opener.dataset.open!, opener);
    else if (win && target.closest("[data-close]")) close(win);
    else if (win && target.closest("[data-spawn]") && windows.size < 24) {
      const copy = build("coffee", null, true);
      place(copy, Math.random() * root.clientWidth * 0.8, Math.random() * root.clientHeight * 0.8);
      pop(copy);
    }
  });
  root.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(e.target as HTMLFormElement);
    location.href = `mailto:ilyes.medjd@gmail.com?subject=${encodeURIComponent(t(ui.mailSubject))}&body=${encodeURIComponent(`${data.get("message")}\n\n${data.get("name")}`)}`;
  });
  root.addEventListener("keydown", (e) => {
    const win = (e.target as HTMLElement).closest<HTMLElement>(".win");
    if (e.key === "Escape" && win) {
      e.stopPropagation();
      close(win);
    }
  });

  // Déplacement par la barre de titre.
  root.addEventListener("pointerdown", (e) => {
    const target = e.target as HTMLElement;
    const el = target.closest<HTMLElement>(".win, .mascot");
    if (!el) return;
    if (el.matches(".win")) el.style.zIndex = String(++z);
    if (small.matches || target.closest("button") || !target.closest("header, .mascot")) return;
    e.preventDefault();
    const start = { px: e.clientX, py: e.clientY, x: Number(gsap.getProperty(el, "x")), y: Number(gsap.getProperty(el, "y")) };
    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
    const move = (m: PointerEvent) => {
      const maxX = root.clientWidth - 60 - el.offsetLeft;
      const maxY = root.clientHeight - 40 - el.offsetTop;
      gsap.set(el, { x: gsap.utils.clamp(60 - el.offsetWidth - el.offsetLeft, maxX, start.x + m.clientX - start.px), y: gsap.utils.clamp(-el.offsetTop, maxY, start.y + m.clientY - start.py) });
    };
    const stop = () => {
      el.classList.remove("dragging");
      el.removeEventListener("pointermove", move);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("lostpointercapture", stop, { once: true });
  });

  // Le fond noir est une feuille : on y dessine au gros pixel.
  const sheet = root.querySelector<HTMLCanvasElement>(".doodle")!;
  const pen = sheet.getContext("2d")!;
  const PIXEL = 4;
  const fit = () => {
    const [w, h] = [Math.ceil(root.clientWidth / PIXEL), Math.ceil(root.clientHeight / PIXEL)];
    if (!w || (sheet.width === w && sheet.height === h)) return;
    const kept = sheet.width && sheet.height ? pen.getImageData(0, 0, sheet.width, sheet.height) : null;
    Object.assign(sheet, { width: w, height: h });
    if (kept) pen.putImageData(kept, 0, 0);
  };
  let last: [number, number] | null = null;
  const dot = (e: PointerEvent) => {
    const [x, y] = [Math.floor(e.offsetX / PIXEL), Math.floor(e.offsetY / PIXEL)];
    const [fx, fy] = last ?? [x, y];
    const steps = Math.max(1, Math.abs(x - fx), Math.abs(y - fy));
    pen.fillStyle = "#fff";
    for (let i = 0; i <= steps; i++) pen.fillRect(Math.round(fx + ((x - fx) * i) / steps), Math.round(fy + ((y - fy) * i) / steps), 2, 2);
    last = [x, y];
  };
  sheet.addEventListener("pointerdown", (e) => {
    fit();
    sheet.setPointerCapture(e.pointerId);
    dot(e);
  });
  sheet.addEventListener("pointermove", (e) => last && dot(e));
  sheet.addEventListener("lostpointercapture", () => (last = null));
  root.addEventListener("click", (e) => (e.target as Element).closest("[data-wipe]") && pen.clearRect(0, 0, sheet.width, sheet.height));

  let light = { x: -0.5, y: -0.6 };
  let jaw = 0;
  const paint = () => root.querySelectorAll<HTMLCanvasElement>(".skull").forEach((c) => drawSkull(c, light.x, light.y, jaw));
  let pending = false;
  root.addEventListener("pointermove", (e) => {
    const c = root.querySelector(".skull");
    if (!c || pending) return;
    pending = true;
    requestAnimationFrame(() => {
      const r = c.getBoundingClientRect();
      light = { x: gsap.utils.clamp(-1, 1, (e.clientX - r.left - r.width / 2) / 420), y: gsap.utils.clamp(-1, 1, (e.clientY - r.top - r.height / 2) / 420) };
      jaw = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < 190 ? 7 : 0;
      paint();
      pending = false;
    });
  });

  function renderIcons() {
    icons.innerHTML = `<p class="cap">${t(ui.tools2)}</p>` + launcher("profile", ui.profile, "file") + launcher("projects", ui.projects, "folder") + launcher("jobs", ui.jobs, "folder") + launcher("skills", ui.skills, "tool") + launcher("events", ui.events, "folder") + launcher("studies", ui.studies, "file") + launcher("contact", ui.contact, "mail") +
      `<a class="launcher" href="/CV_Ilyes_MEDJDOUB.pdf" target="_blank" rel="noopener">${svg("file")}<span>${t(ui.cv)}</span></a><p class="pencil">${t(ui.draw)}<button type="button" data-wipe>${t(ui.wipe)}</button></p>`;
  }
  renderIcons();
  document.addEventListener("langchange", () => {
    renderIcons();
    windows.forEach((_, el) => fill(el));
  });
  addEventListener("resize", () => windows.forEach((_, el) => place(el, Number(gsap.getProperty(el, "x")), Number(gsap.getProperty(el, "y")))));

  let started = false;
  return {
    has: (id: string) => id in specs,
    open,
    /** Au premier passage : le décor et le profil s'ouvrent en rafale. */
    start(target = "") {
      if (!started && !small.matches)
        decor.forEach(([id, x, y], i) => {
          const el = build(id, null, true);
          place(el, x * root.clientWidth, y * root.clientHeight);
          pop(el, 0.08 * i);
        });
      if (!started || target) gsap.delayedCall(calm || started ? 0 : 0.55, () => open(target || "profile"));
      started = true;
    },
  };
}
