export const langs = ["fr", "en", "es"] as const;
export type Lang = (typeof langs)[number];

const fr = {
  title: "Ilyés Medjdoub, développeur full stack web & mobile en alternance",
  nav: "Liens principaux",
  lang: "Langue",
  cv: "Mon CV",
  role: "Développeur full stack web & mobile",
  status: "En recherche d'alternance, disponible immédiatement",
  rhythm: "3 semaines entreprise / 1 semaine école",
  hire: "Me recruter",
  help: "Aide",
  menu: "Menu",
  enter: "Entrer",
  leave: "Bureau",
  motion: "Animations",
  sound: "Son",
  motionOff: "Activer les animations",
  hint: ["CLIQUE", "SUR LA SOURIS"],
  postit: ["NE PAS", "ÉTEINDRE !"],
  screenRole: ["DÉVELOPPEUR", "FULL STACK"],
  screenSkills: ["WEB & MOBILE", "INTÉGRATION IA", "CLOUD"],
  screenStatus: ["EN RECHERCHE D'ALTERNANCE", "DISPONIBLE IMMÉDIATEMENT"],
};

const texts: Record<Lang, typeof fr> = {
  fr,
  en: {
    title: "Ilyés Medjdoub, full stack web & mobile developer",
    nav: "Main links",
    lang: "Language",
    cv: "My CV",
    role: "Full stack web & mobile developer",
    status: "Looking for a work-study contract, available now",
    rhythm: "3 weeks at work / 1 week at school",
    hire: "Hire me",
    help: "Help",
    menu: "Menu",
    enter: "Enter",
    leave: "Desk",
    motion: "Animations",
    sound: "Sound",
    motionOff: "Turn on animations",
    hint: ["CLICK", "THE MOUSE"],
    postit: ["DO NOT", "TURN OFF!"],
    screenRole: ["FULL STACK", "DEVELOPER"],
    screenSkills: ["WEB & MOBILE", "AI INTEGRATION", "CLOUD"],
    screenStatus: ["LOOKING FOR A WORK-STUDY JOB", "AVAILABLE NOW"],
  },
  es: {
    title: "Ilyés Medjdoub, desarrollador full stack web y móvil",
    nav: "Enlaces principales",
    lang: "Idioma",
    cv: "Mi CV",
    role: "Desarrollador full stack web y móvil",
    status: "Busco un contrato de formación dual, disponible ya",
    rhythm: "3 semanas en empresa / 1 semana en la escuela",
    hire: "Contratarme",
    help: "Ayuda",
    menu: "Menú",
    enter: "Entrar",
    leave: "Escritorio",
    motion: "Animaciones",
    sound: "Sonido",
    motionOff: "Activar animaciones",
    hint: ["HAZ CLIC", "EN EL RATÓN"],
    postit: ["¡NO", "APAGAR!"],
    screenRole: ["DESARROLLADOR", "FULL STACK"],
    screenSkills: ["WEB Y MÓVIL", "INTEGRACIÓN IA", "CLOUD"],
    screenStatus: ["BUSCO FORMACIÓN DUAL", "DISPONIBLE AHORA MISMO"],
  },
};

/** Français par défaut : le robot de Google navigue en anglais et indexerait sinon l'accueil dans cette langue. */
export function initialLang(): Lang {
  const wanted = [new URLSearchParams(location.search).get("lang"), localStorage.getItem("lang")];
  return langs.find((l) => l === wanted[0]) ?? langs.find((l) => l === wanted[1]) ?? "fr";
}

let current: Lang = "fr";
export const currentLang = () => current;
/** Textes dessinés dans la chambre : écran, bulle, papier collé. */
export const currentTexts = () => texts[current];

/** Remplit les textes marqués data-i18n dans une partie de la page. */
function fillTexts(root: ParentNode) {
  const t = texts[current];
  root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => (el.textContent = t[el.dataset.i18n as "role"]));
}
document.addEventListener("translate", (e) => fillTexts((e as CustomEvent<HTMLElement>).detail));

export function applyLang(lang: Lang) {
  const t = texts[lang];
  current = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
  document.title = t.title;
  fillTexts(document);
  document
    .querySelectorAll<HTMLElement>("[data-i18n-label]")
    .forEach((el) => el.setAttribute("aria-label", t[el.dataset.i18nLabel as "role"]));
  document
    .querySelectorAll<HTMLElement>("[data-lang]")
    .forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.lang === lang)));
  document.dispatchEvent(new Event("langchange"));
}
