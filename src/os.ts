import { gsap } from "gsap";
import { events, jobs, projects, skills, studies, tr, ui, type Entry, type Picture, type T } from "./content";
import { currentLang } from "./i18n";
import { calm } from "./motion";
import { programs } from "./programs";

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
const shelf = () => `<button type="button" class="first" data-open="${projects[0].id}"><img src="/art/${projects[0].id}.png" width="160" height="208" alt=""><span><i>${t(ui.startHere)}</i><b>${t(projects[0].name)}</b><span>${t(projects[0].summary)}</span><em>${t(ui.tryIt)}</em></span></button><h3>${t(ui.otherProjects)}</h3><div class="covers">${projects.slice(1).map((e) => `<button type="button" class="cover" data-open="${e.id}"><img src="/art/${e.id}.png" width="160" height="208" alt=""><span>${t(e.name)}</span></button>`).join("")}</div>`;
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

const btn = (attribute: string, label: T) => `<button type="button" class="btn" ${attribute}>${t(label)}</button>`;

const specs: Record<string, Spec> = {
  profile: {
    title: ui.profile, tone: "blue", width: 780,
    body: () => `<div class="who">${picture(events[0].images![0])}<div><p class="big">Ilyés Medjdoub</p><p class="lead" data-i18n="role"></p><p>${t(ui.pitch)}</p><p class="tag"><span data-i18n="status"></span><br><span data-i18n="rhythm"></span></p></div></div>
      <p class="actions">${btn('data-open="contact"', ui.contact)}</p>`,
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
};
for (const e of [...projects, ...jobs, ...events]) specs[e.id] = { title: e.name, tone: "blue", width: 580, body: () => entryBody(e) };
// Les projets qui ont leur programme s'ouvrent dessus ; la fiche passe dans un onglet.
for (const [id, { width, tone }] of Object.entries(programs)) Object.assign(specs[id], { program: id, width, tone });

/** L'ordre de lecture : chaque fenêtre propose la suivante, et une fiche ramène à sa liste. */
const steps = ["profile", "projects", "jobs", "skills", "events", "studies", "contact"];
const links: Record<string, { back?: string; next?: string }> = { game: { back: "modo-rush" } };
steps.forEach((id, i) => (links[id] = { next: steps[i + 1] }));
for (const [back, list] of [["projects", projects], ["jobs", jobs], ["events", events]] as const) list.forEach((e, i) => (links[e.id] = { back, next: list[i + 1]?.id }));

export function createOs(root: HTMLElement) {
  root.innerHTML = `<canvas class="doodle" aria-hidden="true"></canvas><div class="icons"></div><div class="mascot" aria-hidden="true"><svg viewBox="0 0 120 120" shape-rendering="geometricPrecision"><circle cx="60" cy="60" r="52" fill="#000" stroke="#fff" stroke-width="5"/><ellipse class="eye" cx="44" cy="44" rx="7" ry="15" fill="#fff"/><ellipse class="eye" cx="74" cy="44" rx="7" ry="15" fill="#fff"/><path d="M26 66Q60 118 96 62" fill="none" stroke="#fff" stroke-width="6"/><path d="M3 3H117V117H3Z" fill="none" stroke="#fff" stroke-width="1.5"/><path fill="#fff" d="M-2-2h10v10H-2zM112-2h10v10h-10zM-2 112h10v10H-2zM112 112h10v10h-10zM55-2h10v10H55zM55 112h10v10H55z"/></svg></div>`;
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
    const { back, next } = links[info.id];
    el.querySelector(".steps")!.innerHTML = `${back ? btn(`data-open="${back}"`, specs[back].title).replace("btn", "btn back") : ""}${next ? `<button type="button" class="btn next" data-open="${next}"><span>${t(ui.next)}</span> ${t(specs[next].title)}</button>` : ""}`;
    document.dispatchEvent(new CustomEvent("translate", { detail: el }));
  }

  function build(id: string) {
    const spec = specs[id];
    const el = document.createElement("section");
    el.className = `win ${spec.tone}`;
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
    if (!specs[id]) return;
    let el = main.get(id);
    if (!el) {
      for (const old of windows.keys()) remove(old);
      el = build(id);
      main.set(id, el);
      const free = icons.offsetLeft + icons.offsetWidth;
      place(el, free + (root.clientWidth - free - el.offsetWidth) / 2, 12);
      pop(el);
    }
    el.style.zIndex = String(++z);
    el.focus({ preventScroll: true });
    history.replaceState(null, "", `#${id}`);
    mark();
  }

  function remove(el: HTMLElement) {
    windows.get(el)?.stop?.();
    main.delete(windows.get(el)!.id);
    windows.delete(el);
    el.remove();
  }

  /** Fermer une fiche ramène à sa liste. */
  function close(el: HTMLElement) {
    const { back } = links[windows.get(el)!.id];
    if (back) return open(back);
    remove(el);
    history.replaceState(null, "", "#os");
    mark();
    icons.querySelector<HTMLElement>("button")!.focus({ preventScroll: true });
  }

  /** Allume dans la palette l'étape où l'on se trouve. */
  function mark() {
    let id = [...main.keys()][0];
    while (links[id]?.back) id = links[id].back!;
    icons.querySelectorAll<HTMLElement>("[data-open]").forEach((b) => b.toggleAttribute("data-on", b.dataset.open === id));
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

  function renderIcons() {
    const kinds = { profile: "file", projects: "folder", jobs: "folder", skills: "tool", events: "folder", studies: "file", contact: "mail" } as const;
    icons.innerHTML = `<p class="cap">${t(ui.tools2)}</p>` + steps.map((id) => launcher(id, specs[id].title, kinds[id as keyof typeof kinds])).join("") +
      `<a class="launcher" href="/CV_Ilyes_MEDJDOUB.pdf" target="_blank" rel="noopener">${svg("file")}<span>${t(ui.cv)}</span></a><p class="pencil">${t(ui.draw)}<button type="button" data-wipe>${t(ui.wipe)}</button></p>`;
    mark();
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
    start(target = "") {
      if (!started || target) gsap.delayedCall(calm || started ? 0 : 0.55, () => open(target || "profile"));
      started = true;
    },
  };
}
