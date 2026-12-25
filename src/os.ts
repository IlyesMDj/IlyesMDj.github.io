import { gsap } from "gsap";
import { portrait, events, jobs, projects, skills, studies, tr, ui, type Entry, type Picture, type T } from "./content";
import { currentLang } from "./i18n";
import { calm } from "./motion";
import { programs } from "./programs";
import { drawSkull } from "./skull";

const small = matchMedia("(max-width: 760px)");
const t = (value: T) => tr(value, currentLang());

type Spec = { title: T; tone?: "blue" | "black" | "white"; width: number; body: () => string; program?: string };

/** Icône du bureau, dessinée par tools/icons.py. */
const shortcut = (id: string, name: T, action = `data-open="${id}"`) => `<button type="button" class="launcher" data-icon="${id}" ${action}>${face(id)}<span>${t(name)}</span></button>`;
const face = (id: string) => `<img src="/art/icon-${id}.png" width="64" height="64" alt="">`;
/** Chaque projet a sa jaquette, dessinée dans tools/art.html. */
const jacket = (e: Entry, size = "") => `<button type="button" class="cover ${size}" data-open="${e.id}"><img src="/art/${e.id}.png" width="160" height="208" alt=""><span>${t(e.name)}</span></button>`;
const shelf = ([first, ...others]: Entry[], hello: T, action: T, rest: T) => `<button type="button" class="first" data-open="${first.id}"><img src="/art/${first.id}.png" width="160" height="208" alt=""><span><i>${t(hello)}</i><b>${t(first.name)}</b><span>${t(first.summary)}</span><em>${t(action)}</em></span></button><h3>${t(rest)}</h3><div class="covers">${others.map((e) => jacket(e)).join("")}</div>`;
const rows = (entries: Entry[]) => `<div class="rows">${entries.map((e) => `<button type="button" data-open="${e.id}"><b>${t(e.name)}</b><span>${t(e.context)}</span></button>`).join("")}</div>`;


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

/** Expériences et formation : une page à lire, avec son illustration. */
const sheetBody = (e: Entry) => `<div class="fiche"><img src="/art/${e.id}.png" width="160" height="208" alt=""><div><p class="big">${t(e.name)}</p><p class="facts">${t(e.context).split(", ").map((f) => `<span>${f}</span>`).join("")}</p><p class="lead">${t(e.summary)}</p></div></div>
  ${e.points.length ? `<h3>${t(ui.missions)}</h3><ol class="missions">${e.points.map((p) => `<li>${t(p)}</li>`).join("")}</ol>` : ""}
  ${e.tools ? `<h3>${t(ui.tools)}</h3><p class="facts">${e.tools.split(", ").map((f) => `<span>${f}</span>`).join("")}</p>` : ""}
  ${e.related ? `<h3>${t(ui.linked)}</h3><div class="linked">${[...projects, ...jobs].filter((p) => e.related!.includes(p.id)).map((p) => jacket(p, "mini")).join("")}</div>` : ""}`;

const btn = (attribute: string, label: T) => `<button type="button" class="btn" ${attribute}>${t(label)}</button>`;

const error = (text: T, buttons: string): Spec => ({ title: ui.error, tone: "black", width: 330, body: () => `<p class="alert"><i aria-hidden="true">X</i>${t(text)}</p><p class="actions center">${buttons}</p>` });

/** Réglages du visiteur, gardés dans son navigateur. */
const accents: Record<string, [T, string]> = { blue: [["Bleu", "Blue", "Azul"], "#0000ff"], red: [["Rouge", "Red", "Rojo"], "#c4002b"], green: [["Vert", "Green", "Verde"], "#00752f"], violet: [["Violet", "Purple", "Violeta"], "#7a00d6"] };
const walls: Record<string, T> = { black: ["Noir", "Black", "Negro"], dots: ["Points", "Dots", "Puntos"], stars: ["Étoiles", "Stars", "Estrellas"], ronin: "Ronin", eyes: "つづく", foot: ["Ballon", "Football", "Balón"] };
const desk = { accent: "blue", wall: "black", big: false, jokes: true, icons: {} as Record<string, [number, number]> };
try {
  const saved = JSON.parse(localStorage.getItem("desk") ?? "{}");
  if (saved.accent in accents) desk.accent = saved.accent;
  if (saved.wall in walls) desk.wall = saved.wall;
  desk.big = saved.big === true;
  desk.jokes = saved.jokes !== false;
  for (const [id, at] of Object.entries(saved.icons ?? {})) if (Array.isArray(at) && at.length === 2 && at.every(Number.isInteger)) desk.icons[id] = at as [number, number];
} catch {
  // Réglages illisibles : on garde ceux d'origine.
}
const choice = (key: string, value: string, label: T, on: boolean, sample = "") => `<button type="button" data-set="${key}:${value}" aria-pressed="${on}">${sample}${t(label)}</button>`;

const specs: Record<string, Spec> = {
  profile: {
    title: ui.profile, tone: "blue", width: 780,
    body: () => `<div class="who">${picture(portrait)}<div><p class="big">Ilyés Medjdoub</p><p class="lead" data-i18n="role"></p><p>${t(ui.pitch)}</p><p class="tag"><span data-i18n="status"></span><br><span data-i18n="rhythm"></span></p></div></div>
      <p class="actions">${btn('data-open="contact"', ui.contact)}</p>`,
  },
  projects: { title: ui.projects, tone: "black", width: 940, body: () => shelf(projects, ui.startHere, ui.tryIt, ui.otherProjects) },
  jobs: { title: ui.jobs, tone: "black", width: 760, body: () => shelf(jobs, ui.latest, ui.see, ui.before) },
  studies: { title: ui.studies, tone: "black", width: 760, body: () => shelf(studies, ui.current, ui.see, ui.before) },
  contact: {
    title: ui.contact, tone: "black", width: 520,
    body: () => `<form id="contact"><label for="c-name">${t(ui.user)}</label><input id="c-name" name="name" autocomplete="name" required>
      <label for="c-message">${t(ui.message)}</label><textarea id="c-message" name="message" rows="4" required></textarea><button class="btn">${t(ui.send)}</button></form>
      <p class="mail"><a href="mailto:ilyes.medjd@gmail.com">ilyes.medjd@gmail.com</a></p>`,
  },
  skills: { title: ui.skills, tone: "black", width: 640, body: skillsBody },
  events: { title: ui.events, tone: "blue", width: 600, body: () => rows(events) },
  game: { title: "MODO RUSH", tone: "black", width: 1060, body: () => `<p class="alert"><i aria-hidden="true">!</i><span>${t(ui.gameWarning)}</span></p><p class="actions center">${btn("data-play", ui.gameStart)}${btn("data-close", ui.cancel)}</p>` },
  custom: {
    title: ui.custom, tone: "black", width: 620,
    body: () => `<h3>${t(ui.colour)}</h3><div class="palette">${Object.entries(accents).map(([id, [name, hex]]) => choice("accent", id, name, desk.accent === id, `<i class="swatch" style="background:${hex}"></i>`)).join("")}</div>
      <h3>${t(ui.wall)}</h3><div class="palette">${Object.entries(walls).map(([id, name]) => choice("wall", id, name, desk.wall === id, `<i class="swatch" data-wall="${id}"></i>`)).join("")}</div>
      <h3>${t(ui.size)}</h3><div class="palette">${choice("big", "", ui.normal, !desk.big)}${choice("big", "1", ui.large, desk.big)}</div>
      <h3>${t(ui.jokes)}</h3><div class="palette">${choice("jokes", "1", ui.yes, desk.jokes)}${choice("jokes", "", ui.no, !desk.jokes)}</div>
      <p>${t(ui.deskHint)}</p><p class="actions">${btn("data-tidy", ui.tidy)}${btn("data-wipe", ui.wipe)}</p>`,
  },
  virus: { title: ui.virus, tone: "blue", width: 230, body: () => `<canvas class="skull" aria-hidden="true"></canvas><p class="center">${t(ui.virusText)}</p><p class="actions center">${btn('data-open="contact"', ui.recruit)}</p>` },
  coffee: { ...error(ui.coffee, ""), body: () => `<p class="alert"><i aria-hidden="true">X</i>${t(ui.coffee)}</p><p class="actions center">${btn("data-spawn", ui.retry)}${btn("data-close", ui.cancel)}</p>` },
  missing: { title: ui.error, tone: "white", width: 360, body: () => `<p class="alert"><i aria-hidden="true">X</i>${t(ui.missing)}</p><p class="actions center">${btn('data-open="contact"', ui.fix)}</p>` },
  match: { title: ui.match, tone: "blue", width: 300, body: () => `<p class="alert">${t(ui.matchText)}</p><p class="actions center">${btn("data-close", ui.both)}</p>` },
  loading: { title: "MUSCU.EXE", tone: "blue", width: 300, body: () => `<p>${t(ui.loading)}</p><div class="progress" aria-hidden="true">${"<i></i>".repeat(14)}</div>` },
};
for (const e of [...jobs, ...studies]) specs[e.id] = { title: e.name, tone: "blue", width: 760, body: () => sheetBody(e) };
for (const e of [...projects, ...events]) specs[e.id] = { title: e.name, tone: "blue", width: 580, body: () => entryBody(e) };
// Les projets qui ont leur programme s'ouvrent dessus ; la fiche passe dans un onglet.
for (const [id, { width, tone }] of Object.entries(programs)) Object.assign(specs[id], { program: id, width, tone });

/** Pop-up pour rire : deux à la fois, sur le côté ; en fermer un amène le suivant. */
const jokes = ["virus", "coffee", "match", "loading", "missing"];

/** L'ordre de lecture : chaque fenêtre propose la suivante, et une fiche ramène à sa liste. */
const steps = ["profile", "projects", "jobs", "skills", "events", "studies", "contact"];
const links: Record<string, { back?: string; next?: string }> = { custom: {}, game: { back: "modo-rush" } };
steps.forEach((id, i) => (links[id] = { next: steps[i + 1] }));
for (const [back, list] of [["projects", projects], ["jobs", jobs], ["events", events], ["studies", studies]] as const) list.forEach((e, i) => (links[e.id] = { back, next: list[i + 1]?.id }));

/** Case de la grille d'icônes. */
const CELL = { w: 104, h: 92 };

export function createOs(root: HTMLElement) {
  root.innerHTML = `<svg width="0" height="0" aria-hidden="true"><filter id="tint" color-interpolation-filters="sRGB"><feColorMatrix/></filter></svg><canvas class="doodle" aria-hidden="true"></canvas><div class="icons"></div>`;
  const icons = root.querySelector<HTMLElement>(".icons")!;
  const windows = new Map<HTMLElement, { id: string; spec: Spec; stop?: (() => void) | void; about?: boolean }>();
  const main = new Map<string, HTMLElement>();
  let z = 10;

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
    const { back, next } = links[info.id] ?? {};
    el.querySelector(".steps")!.innerHTML = `${back ? btn(`data-open="${back}"`, specs[back].title).replace("btn", "btn back") : ""}${next ? `<button type="button" class="btn next" data-open="${next}"><span>${t(ui.next)}</span> ${t(specs[next].title)}</button>` : ""}`;
    document.dispatchEvent(new CustomEvent("translate", { detail: el }));
    paint();
  }

  function build(id: string, joke = false) {
    const spec = specs[id];
    const el = document.createElement("section");
    el.className = `win ${spec.tone}${joke ? " joke" : ""}`;
    el.style.width = `${spec.width}px`;
    el.tabIndex = -1;
    const label = `win-${z}-${id}`;
    el.setAttribute("aria-labelledby", label);
    el.innerHTML = `<header><h2 id="${label}"></h2><button type="button" class="x" data-close><span aria-hidden="true"></span></button></header><div class="body"></div><p class="steps actions"></p>`;
    windows.set(el, { id, spec });
    el.style.zIndex = String(++z);
    root.append(el);
    fill(el);
    return el;
  }

  function place(el: HTMLElement, x: number, y: number) {
    const max = { x: root.clientWidth - el.offsetWidth - 12, y: root.clientHeight - el.offsetHeight - 12 };
    gsap.set(el, { x: gsap.utils.clamp(8, Math.max(8, max.x), x), y: gsap.utils.clamp(8, Math.max(8, max.y), y) });
  }

  const pop = (el: HTMLElement) => {
    if (!calm) gsap.fromTo(el, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "opacity" }); // Effacer « scale » effacerait aussi la position.
  };

  /** Une seule fenêtre à la fois : ouvrir la suivante range la précédente. */
  function open(id: string) {
    if (!Object.hasOwn(specs, id)) return;
    let el = main.get(id);
    if (!el) {
      for (const old of main.values()) remove(old);
      el = build(id);
      main.set(id, el);
      // Entre les icônes et les pop-up.
      const spare = root.clientWidth - el.offsetWidth;
      place(el, Math.max(2 * CELL.w + 20, Math.min(spare / 2, spare - 350)), 12);
      pop(el);
    }
    el.style.zIndex = String(++z);
    el.focus({ preventScroll: true });
    point(id);
    mark();
  }

  /** Une étape d'historique par fenêtre, pour que le bouton Retour les parcoure. */
  function point(id: string) {
    if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
  }

  function remove(el: HTMLElement) {
    windows.get(el)?.stop?.();
    if (main.get(windows.get(el)!.id) === el) main.delete(windows.get(el)!.id);
    windows.delete(el);
    el.remove();
  }

  let told = 0;
  function joke(bottom: boolean) {
    if (!desk.jokes || small.matches || told >= jokes.length) return;
    const el = build(jokes[told++], true);
    el.dataset.slot = bottom ? "1" : "";
    el.style.zIndex = "5"; // Sous la fenêtre qu'on lit.
    place(el, root.clientWidth, bottom ? root.clientHeight : 12);
    pop(el);
  }
  const startJokes = () => [false, true].forEach(joke);

  /** Fermer une fiche ramène à sa liste. */
  function close(el: HTMLElement) {
    if (el.matches(".joke")) {
      const { slot } = el.dataset;
      remove(el);
      if (slot !== undefined) gsap.delayedCall(5, joke, [slot === "1"]);
      return;
    }
    const { back } = links[windows.get(el)!.id];
    if (back) return open(back);
    remove(el);
    point("os");
    mark();
    icons.querySelector<HTMLElement>("[data-icon]")!.focus({ preventScroll: true });
  }

  /** Allume dans la palette l'étape où l'on se trouve. */
  function mark() {
    let id = [...main.keys()][0];
    while (links[id]?.back) id = links[id].back!;
    icons.querySelectorAll<HTMLElement>("[data-icon]").forEach((b) => b.toggleAttribute("data-on", b.dataset.icon === id));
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
    if (opener) open(opener.dataset.open!);
    else if (win && target.closest("[data-close]")) close(win);
    else if (target.closest("[data-spawn], [data-dino]") && windows.size < 12) {
      const copy = build(target.closest("[data-dino]") ? gsap.utils.random(jokes) : "coffee", true);
      place(copy, Math.random() * root.clientWidth * 0.8, Math.random() * root.clientHeight * 0.8);
      pop(copy);
    }
    const set = target.closest<HTMLElement>("[data-set]")?.dataset.set;
    if (set) {
      const [key, value] = set.split(":");
      if (key === "accent" || key === "wall") desk[key] = value;
      if (key === "big") desk.big = value === "1";
      if (key === "jokes" && desk.jokes !== (value === "1")) {
        desk.jokes = value === "1";
        told = 0;
        for (const el of [...windows.keys()]) if (el.matches(".joke")) remove(el);
        startJokes();
      }
      dress();
      save();
      fill(win!);
      root.querySelector<HTMLElement>(`[data-set="${set}"]`)!.focus();
    }
    if (target.closest("[data-tidy]")) {
      desk.icons = {};
      save();
      arrange();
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
    const el = target.closest<HTMLElement>(".win");
    if (!el) return;
    el.style.zIndex = String(++z);
    if (small.matches || target.closest("button") || !target.closest("header")) return;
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
    icons.innerHTML = steps.map((id) => shortcut(id, specs[id].title)).join("") +
      `<a class="launcher" data-icon="cv" href="/CV_Ilyes_MEDJDOUB.pdf" target="_blank" rel="noopener">${face("cv")}<span>${t(ui.cv)}</span></a>` +
      shortcut("custom", ui.custom) + shortcut("game", "MODO RUSH", 'data-open="modo-rush"') + shortcut("music", "TRACKSTAR", 'data-open="trackstar"') + shortcut("dino", "DINO.EXE", "data-dino");
    arrange();
    mark();
  }
  renderIcons();
  document.addEventListener("langchange", () => {
    renderIcons();
    windows.forEach((_, el) => fill(el));
  });
  addEventListener("resize", () => windows.forEach((_, el) => place(el, Number(gsap.getProperty(el, "x")), Number(gsap.getProperty(el, "y")))));

  const save = () => localStorage.setItem("desk", JSON.stringify(desk));
  /** Couleur, fond et taille du texte. Les images bleues passent par le filtre #tint. */
  function dress() {
    const hex = accents[desk.accent][1];
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    root.querySelector("#tint feColorMatrix")!.setAttribute("values", [r, g, b].map((c) => `${1 - c} 0 ${c} 0 0`).join(" ") + " 0 0 0 1 0");
    document.body.style.setProperty("--accent", hex);
    root.dataset.wall = desk.wall;
    root.toggleAttribute("data-tinted", desk.accent !== "blue");
    root.toggleAttribute("data-big", desk.big);
  }
  dress();

  /** Pose chaque icône sur sa case ; une case prise ou hors de l'écran renvoie à la première libre. */
  function arrange() {
    const rows = Math.max(1, Math.floor((root.clientHeight - 12) / CELL.h));
    const cols = Math.max(1, Math.floor((root.clientWidth - 12) / CELL.w));
    const taken = new Set<string>();
    const all = [...icons.querySelectorAll<HTMLElement>("[data-icon]")];
    const put = (el: HTMLElement, x: number, y: number) => {
      taken.add(`${x},${y}`);
      el.style.translate = `${8 + x * CELL.w}px ${8 + y * CELL.h}px`;
      el.dataset.at = `${x},${y}`;
    };
    const lost = all.filter((el) => {
      const [x, y] = desk.icons[el.dataset.icon!] ?? [-1, -1];
      if (x < 0 || y < 0 || x >= cols || y >= rows || taken.has(`${x},${y}`)) return true;
      put(el, x, y);
      return false;
    });
    let n = 0;
    for (const el of lost) {
      while (taken.has(`${Math.floor(n / rows)},${n % rows}`)) n++;
      put(el, Math.floor(n / rows), n % rows);
    }
  }

  // Les icônes se déplacent à la souris et s'accrochent à une grille.
  let dragged = false;
  icons.addEventListener("dragstart", (e) => e.preventDefault());
  icons.addEventListener("click", (e) => {
    if (!dragged) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  icons.addEventListener("pointerdown", (e) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-icon]");
    dragged = false;
    if (!el || small.matches || e.button !== 0) return;
    const [x, y] = el.dataset.at!.split(",").map(Number);
    const move = (m: PointerEvent) => {
      const [dx, dy] = [m.clientX - e.clientX, m.clientY - e.clientY];
      if (!dragged && Math.hypot(dx, dy) < 6) return;
      dragged = true;
      el.setPointerCapture(e.pointerId);
      el.style.translate = `${8 + x * CELL.w + dx}px ${8 + y * CELL.h + dy}px`;
    };
    const stop = (m: PointerEvent) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", stop);
      removeEventListener("pointercancel", stop);
      if (!dragged) return;
      setTimeout(() => (dragged = false)); // Après le clic que le navigateur envoie au relâchement.
      const to: [number, number] = [x + Math.round((m.clientX - e.clientX) / CELL.w), y + Math.round((m.clientY - e.clientY) / CELL.h)];
      for (const other of icons.querySelectorAll<HTMLElement>("[data-icon]")) desk.icons[other.dataset.icon!] = other === el ? to : other.dataset.at === to.join() ? [x, y] : (other.dataset.at!.split(",").map(Number) as [number, number]);
      arrange();
      save();
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
  });
  addEventListener("resize", arrange);

  let started = false;
  return {
    has: (id: string) => Object.hasOwn(specs, id),
    open,
    /** Retour ou Suivant du navigateur : montre ce que dit l'adresse. */
    route(id: string) {
      if (id !== "os") return open(id);
      for (const el of main.values()) remove(el);
      mark();
      icons.querySelector<HTMLElement>("[data-icon]")!.focus({ preventScroll: true });
    },
    start(target = "") {
      arrange();
      // De retour dans le bureau, l'adresse reprend celle de la fenêtre restée ouverte.
      if (started && !target) point([...main.keys()][0] ?? "os");
      if (!started) startJokes();
      if (!started || target) gsap.delayedCall(calm || started ? 0 : 0.55, () => {
        if (!root.hidden) open(target || "profile");
      });
      started = true;
    },
  };
}
