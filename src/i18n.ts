export const langs = ["fr", "en", "es"] as const;
export type Lang = (typeof langs)[number];

const fr = {
  title: "Ilyés Medjdoub, développeur full stack web & mobile",
  nav: "Liens principaux",
  lang: "Langue",
  cv: "Mon CV",
  role: "Développeur full stack web & mobile",
  status: "En recherche d'alternance, disponible immédiatement",
  rhythm: "3 semaines entreprise / 1 semaine école",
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
    screenRole: ["DESARROLLADOR", "FULL STACK"],
    screenSkills: ["WEB Y MÓVIL", "INTEGRACIÓN IA", "CLOUD"],
    screenStatus: ["BUSCO FORMACIÓN DUAL", "DISPONIBLE AHORA MISMO"],
  },
};

export function initialLang(): Lang {
  const wanted = [localStorage.getItem("lang"), navigator.language.slice(0, 2)];
  return langs.find((l) => l === wanted[0]) ?? langs.find((l) => l === wanted[1]) ?? "fr";
}

export function applyLang(lang: Lang) {
  const t = texts[lang];
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
  document.title = t.title;
  const lookup = (key: string) => t[key as "role"];
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => (el.textContent = lookup(el.dataset.i18n!)));
  document
    .querySelectorAll<HTMLElement>("[data-i18n-label]")
    .forEach((el) => el.setAttribute("aria-label", lookup(el.dataset.i18nLabel!)));
  document.querySelectorAll<SVGTSpanElement>("[data-line]").forEach((el) => {
    const [key, index] = el.dataset.line!.split(".");
    el.textContent = t[key as "screenRole"][Number(index)] ?? "";
  });
  document
    .querySelectorAll<HTMLElement>("[data-lang]")
    .forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.lang === lang)));
}
