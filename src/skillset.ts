// Compétences : d'abord ce que je sais faire, puis chaque outil avec les projets qui le prouvent.
import { jobs, projects, skills, ui, type Entry, type T } from "./content";
import { calm } from "./motion";

type Power = { name: T; what: T; fact: T; projects: string[]; tools: string };

const powers: Power[] = [
  {
    name: ["Créer une appli métier", "Build a business app", "Crear una app de negocio"],
    what: ["Je transforme le travail quotidien d'une entreprise en logiciel : documents, commandes, factures, chantiers.", "I turn a company's daily work into software: documents, orders, invoices, building sites.", "Convierto el trabajo diario de una empresa en software: documentos, pedidos, facturas, obras."],
    fact: ["Fait en stage pour une menuiserie, et en alternance pour des échafaudages", "Done as an intern for a joinery company, and as a work-study for a scaffolding company", "Hecho en prácticas para una carpintería y en formación dual para una empresa de andamios"],
    projects: ["kanda-ged", "poc-wpf", "chantiers", "netbouquet"], tools: "C#, .NET 8, Symfony, PHP, SQL Server, MySQL",
  },
  {
    name: ["Intégrer de l'IA utile", "Add useful AI", "Integrar IA útil"],
    what: ["Je fais lire, classer et résumer des documents par une IA. En local quand les données sont sensibles.", "I get AI to read, sort and summarise documents. Locally when the data is sensitive.", "Hago que una IA lea, clasifique y resuma documentos. En local si los datos son sensibles."],
    fact: ["86 % de documents bien classés, contre 64 % avec des règles fixes", "86% of documents sorted correctly, against 64% with fixed rules", "86 % de documentos bien clasificados, frente al 64 % con reglas fijas"],
    projects: ["kanda-ged", "assistant-rh", "arxiv-llm-insights"], tools: "ML.NET, Ollama, Groq, Tesseract, Claude Code",
  },
  {
    name: ["Faire une appli mobile", "Make a mobile app", "Hacer una app móvil"],
    what: ["Écrans Flutter, base de données dans le téléphone et liaison avec le back-end.", "Flutter screens, a database inside the phone and the link to the back end.", "Pantallas Flutter, base de datos en el teléfono y conexión con el back-end."],
    fact: ["Environ 30 000 titres dans l'application, sans connexion", "About 30,000 tracks inside the app, with no connection", "Unas 30 000 canciones en la aplicación, sin conexión"],
    projects: ["trackstar"], tools: "Flutter, Dart, SQLite",
  },
  {
    name: ["Automatiser les corvées", "Automate the chores", "Automatizar tareas pesadas"],
    what: ["Ce qui se répète chaque jour peut tourner tout seul, avec des limites et un historique.", "What repeats every day can run by itself, with limits and a history.", "Lo que se repite cada día puede funcionar solo, con límites e historial."],
    fact: ["Plus de 10 sources lues en parallèle, sans doublon", "More than 10 sources read in parallel, with no duplicates", "Más de 10 fuentes leídas en paralelo, sin duplicados"],
    projects: ["alternance-radar", "bot-instagram", "calendrier"], tools: "Python, Playwright, Selenium, Appium, GitHub Actions",
  },
  {
    name: ["Livrer du code fiable", "Ship reliable code", "Entregar código fiable"],
    what: ["Le code est découpé en couches et testé, qu'il vienne de moi ou d'un agent.", "Code is split into layers and tested, whether I or an agent wrote it.", "El código se divide en capas y se prueba, lo escriba yo o un agente."],
    fact: ["Plus de 400 tests sur AlternanceRadar, 397 sur l'Assistant RH, plus de 345 sur Kanda.GED", "More than 400 tests on AlternanceRadar, 397 on the HR Assistant, more than 345 on Kanda.GED", "Más de 400 pruebas en AlternanceRadar, 397 en el Asistente RR. HH. y más de 345 en Kanda.GED"],
    projects: ["alternance-radar", "assistant-rh", "kanda-ged", "arboretum"], tools: "Pytest, xUnit, JUnit, PHPUnit, GitHub Actions",
  },
];

const words = {
  can: ["Ce que je sais faire", "What I can do", "Lo que sé hacer"],
  proof: ["La preuve", "The proof", "La prueba"],
  tools: ["Mes outils, projet par projet", "My tools, project by project", "Mis herramientas, proyecto a proyecto"],
  how: ["Chaque jaquette est un projet qui utilise l'outil. Clique dessus pour l'ouvrir.", "Each cover is a project that uses the tool. Click it to open.", "Cada carátula es un proyecto que usa la herramienta. Haz clic para abrirlo."],
  work: ["en entreprise", "at work", "en empresa"],
  also: ["Aussi dans mon CV :", "Also on my CV:", "También en mi CV:"],
} satisfies Record<string, T>;

/** Mot entier : « Java » ne doit pas trouver « JavaScript », ni « C » trouver « C# ». */
const uses = (tool: string, list: Entry[]) => {
  const word = new RegExp(`(^|[^\\w#+.])${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w#+])`, "i");
  return list.filter((e) => e.tools && word.test(e.tools));
};

// Gardés quand on change de langue.
let power = 0;
let group = 0;

export function skillset(host: HTMLElement, { t }: { t: (value: T) => string }) {
  const mini = (e: Entry) => `<button type="button" class="mini-cover" data-open="${e.id}" aria-label="${t(e.name)}" title="${t(e.name)}"><img src="/art/${e.id}.png" width="160" height="208" alt=""></button>`;
  const cover = (e: Entry) => `<button type="button" class="cover mini" data-open="${e.id}"><img src="/art/${e.id}.png" width="160" height="208" alt=""><span>${t(e.name)}</span></button>`;
  host.innerHTML = `<h3>${t(words.can)}</h3>
    <div class="powers"><div class="doubts">${powers.map((p, i) => `<button type="button" data-power="${i}">${t(p.name)}</button>`).join("")}</div><div class="power" aria-live="polite"></div></div>
    <h3>${t(words.tools)}</h3><p>${t(words.how)}</p>
    <div class="palette groups">${skills.map((g, i) => `<button type="button" data-group="${i}">${t(g.name)}</button>`).join("")}</div>
    <div class="shelfs"></div><p class="tools">${t(ui.spoken)}</p>`;

  const press = (name: string, on: number) => host.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset[name]) === on)));
  const showPower = () => {
    const p = powers[power];
    press("power", power);
    host.querySelector(".power")!.innerHTML = `<p class="lead">${t(p.what)}</p><p class="proof"><b>${t(words.proof)}</b>${t(p.fact)}</p>
      <div class="linked">${p.projects.map((id) => cover(projects.find((e) => e.id === id)!)).join("")}</div><p class="facts">${p.tools.split(", ").map((x) => `<span>${x}</span>`).join("")}</p>`;
  };
  const showGroup = () => {
    press("group", group);
    const all = skills[group].items.map((tool) => ({ tool, made: uses(tool, projects), work: uses(tool, jobs) }));
    const proven = all.filter((x) => x.made.length || x.work.length).sort((a, b) => b.made.length - a.made.length || b.work.length - a.work.length);
    const rest = all.filter((x) => !proven.includes(x));
    host.querySelector(".shelfs")!.innerHTML = `${proven.length ? `<ul>${proven.map((x) => `<li><b>${x.tool}</b>${x.work.length ? `<em>${t(words.work)}</em>` : ""}<span>${(x.made.length ? x.made : x.work).map(mini).join("")}</span></li>`).join("")}</ul>` : ""}
      ${rest.length ? `<p>${proven.length ? `${t(words.also)} ` : ""}${rest.map((x) => x.tool).join(", ")}</p>` : ""}`;
  };
  host.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-power], [data-group]");
    if (b?.dataset.power) {
      power = Number(b.dataset.power);
      showPower();
      // Sur petit écran, le détail est sous la liste : on l'amène sous les yeux.
      const detail = host.querySelector<HTMLElement>(".power")!;
      if (detail.offsetTop > b.offsetTop + b.offsetHeight - 4) detail.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    }
    if (b?.dataset.group) {
      group = Number(b.dataset.group);
      showGroup();
    }
  });
  showPower();
  showGroup();
}
