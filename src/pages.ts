// Ce que lisent les moteurs de recherche : balises de l'accueil, vraies pages, plan du site. Écrit à la construction (vite.config.ts).
import { projects, skills, tr, type T } from "./content";
import type { Lang } from "./i18n";
import { GITHUB, LINKEDIN, link, paths, simpleBody, words } from "./simple";

const SITE = "https://ilyes-medjdoub.netlify.app";
const langs: Lang[] = ["fr", "en", "es"];
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const seo = {
  homeTitle: "Ilyés Medjdoub, développeur full stack web & mobile en alternance",
  homeText: "Portfolio d'Ilyés Medjdoub, développeur full stack web, mobile et IA. En recherche d'alternance en Île-de-France, disponible immédiatement.",
  job: ["Développeur full stack web & mobile", "Full stack web & mobile developer", "Desarrollador full stack web y móvil"],
  profile: ["Ilyés Medjdoub : profil, parcours et contact", "Ilyés Medjdoub: profile, background and contact", "Ilyés Medjdoub: perfil, trayectoria y contacto"],
  profileText: ["Développeur full stack en master Cloud & Mobile à SUPINFO Paris, Ilyés Medjdoub cherche une alternance en Île-de-France. Expériences, études et CV.", "Full stack developer studying for a Cloud & Mobile master's at SUPINFO Paris, looking for a work-study job in the Paris region. Experience and CV.", "Desarrollador full stack en el máster Cloud & Mobile de SUPINFO París, busca formación dual en la región de París. Experiencia, estudios y CV."],
  projects: ["Projets d'Ilyés Medjdoub : C#, Python, PHP, Flutter et IA", "Projects by Ilyés Medjdoub: C#, Python, PHP, Flutter and AI", "Proyectos de Ilyés Medjdoub: C#, Python, PHP, Flutter e IA"],
  projectsText: ["Kanda.GED, Assistant RH, TRACKSTAR, ferrum-term… Les projets d'Ilyés Medjdoub, développeur full stack : leur but, les outils utilisés et le code.", "Kanda.GED, HR Assistant, TRACKSTAR, ferrum-term… Projects by Ilyés Medjdoub, full stack developer: what they do, the tools used and the code.", "Kanda.GED, Asistente RR. HH., TRACKSTAR, ferrum-term… Los proyectos de Ilyés Medjdoub, desarrollador full stack: qué hacen, herramientas y código."],
  projectsHead: ["Mes projets", "My projects", "Mis proyectos"],
  projectsIntro: ["Logiciels d'entreprise, intelligence artificielle, applications mobiles et web : ce que j'ai construit en stage, en équipe ou seul.", "Business software, artificial intelligence, mobile and web apps: what I built during internships, in teams or on my own.", "Programas para empresas, inteligencia artificial, aplicaciones móviles y web: lo que he creado en prácticas, en equipo o en solitario."],
  skillsHead: ["Mes compétences techniques", "My technical skills", "Mis competencias técnicas"],
  tools: ["Outils :", "Tools:", "Herramientas:"],
  site: ["Site interactif", "Interactive site", "Sitio interactivo"],
  profileName: ["Profil", "Profile", "Perfil"],
  projectsName: ["Projets", "Projects", "Proyectos"],
} satisfies Record<string, T>;

const home = (lang: Lang) => (lang === "fr" ? "/" : `/?lang=${lang}`);

const person = (lang: Lang) => ({
  "@type": "Person",
  "@id": `${SITE}/#ilyes`,
  name: "Ilyés Medjdoub",
  alternateName: "Ilyes Medjdoub",
  givenName: "Ilyés",
  familyName: "Medjdoub",
  url: `${SITE}/`,
  image: `${SITE}/img/profil.webp`,
  jobTitle: tr(seo.job, lang),
  description: tr(seo.profileText, lang),
  sameAs: [GITHUB, LINKEDIN],
  affiliation: { "@type": "CollegeOrUniversity", name: "SUPINFO Paris" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Université Sorbonne Paris Nord" },
  knowsLanguage: ["fr", "en", "es"],
  knowsAbout: skills.flatMap((group) => group.items),
});

function head(o: { title: string; text: string; path: string; lang: Lang; type: string; data: object; others?: Record<Lang, string> }) {
  const url = SITE + o.path;
  const data = JSON.stringify({ "@context": "https://schema.org", "@graph": [o.data, person(o.lang)] }).replace(/</g, "\\u003c");
  const alternates = o.others ? [...langs.map((l) => [l, o.others![l]]), ["x-default", o.others.fr]] : [];
  return [
    `<title>${escape(o.title)}</title>`,
    `<meta name="description" content="${escape(o.text)}" />`,
    `<meta name="robots" content="max-image-preview:large" />`,
    `<meta name="theme-color" content="#0c0e2b" />`,
    `<link rel="canonical" href="${url}" />`,
    ...alternates.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${p}" />`),
    `<meta property="og:type" content="${o.type}" />`,
    `<meta property="og:site_name" content="Ilyés Medjdoub" />`,
    `<meta property="og:locale" content="${{ fr: "fr_FR", en: "en_GB", es: "es_ES" }[o.lang]}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escape(o.title)}" />`,
    `<meta property="og:description" content="${escape(o.text)}" />`,
    `<meta property="og:image" content="${SITE}/share.png" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${data}</script>`,
  ].join("\n    ");
}

/** Prouve à Google Search Console que le site est à Ilyés : à garder, même une fois validé. */
const GOOGLE = `<meta name="google-site-verification" content="uDFG5lcKQT5AKm0Jc5mKC7K2l78XTSsEySaDMoSILcU" />\n    `;

export const homeHead = () =>
  GOOGLE +
  head({ title: seo.homeTitle, text: seo.homeText, path: "/", lang: "fr", type: "website", data: { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "Ilyés Medjdoub", inLanguage: "fr", author: { "@id": `${SITE}/#ilyes` } } });

const shell = (lang: Lang, headHtml: string, body: string, css: string) => `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${headHtml}
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="stylesheet" href="${css}" />
  </head>
  <body class="simple">
${body}
  </body>
</html>
`;

function top(lang: Lang, here: keyof typeof paths) {
  const tab = (page: keyof typeof paths, name: T) => `<a href="${paths[page][lang]}"${page === here ? ' aria-current="page"' : ""}>${tr(name, lang)}</a>`;
  return `<div class="simple-top"><a href="${home(lang)}">${tr(seo.site, lang)}</a><nav>${tab("profile", seo.profileName)}${tab("projects", seo.projectsName)}</nav><nav>${langs.map((l) => `<a href="${paths[here][l]}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ""}>${l.toUpperCase()}</a>`).join("")}</nav></div>`;
}

function projectsBody(lang: Lang) {
  const t = (value: T) => tr(value, lang);
  return `<article class="sheet"><header class="intro"><h1 class="t1">${t(seo.projectsHead)}</h1><p>${t(seo.projectsIntro)}</p></header>
      <section>${projects.map((e, i) => `<div class="work" id="${e.id}"><img src="/art/${e.id}.png" width="160" height="208" alt=""${i > 1 ? ' loading="lazy"' : ""}><div><h2 class="t3">${t(e.name)}</h2><p class="when">${t(e.context)}</p><p>${t(e.summary)}</p><ul>${e.points.map((p) => `<li>${t(p)}</li>`).join("")}</ul>${e.tools ? `<p class="with">${t(seo.tools)} ${e.tools}</p>` : ""}${(e.images ?? []).map((p) => `<img class="shot" src="${p.src}" width="${p.width}" height="${p.height}" alt="${escape(t(p.alt))}" loading="lazy">`).join("")}${e.links ? `<p class="acts">${e.links.map((l) => link(l.url, `${t(l.label)}<span class="sr-only"> ${t(e.name)}</span>`)).join("")}</p>` : ""}</div></div>`).join("\n")}</section>
      <section id="skills"><h2 class="t2">${t(seo.skillsHead)}</h2><div class="kit">${skills.map((g) => `<div><h3 class="t3">${t(g.name)}</h3><p>${g.items.join(", ")}</p></div>`).join("")}</div></section>
      <p class="acts">${link(`${home(lang)}#contact`, t(words.contact), "main")}</p></article>`;
}

/** Tous les fichiers à écrire dans dist, à partir de l'adresse de la feuille de style. */
export function pages(css: string): Record<string, string> {
  const files: Record<string, string> = {};
  for (const lang of langs) {
    const t = (value: T) => tr(value, lang);
    const profile = paths.profile[lang];
    const list = paths.projects[lang];
    const profileHead = head({ title: t(seo.profile), text: t(seo.profileText), path: profile, lang, type: "profile", others: paths.profile, data: { "@type": "ProfilePage", url: SITE + profile, inLanguage: lang, mainEntity: { "@id": `${SITE}/#ilyes` } } });
    const items = projects.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: t(e.name), url: `${SITE}${list}#${e.id}` }));
    const listHead = head({ title: t(seo.projects), text: t(seo.projectsText), path: list, lang, type: "website", others: paths.projects, data: { "@type": "CollectionPage", url: SITE + list, inLanguage: lang, about: { "@id": `${SITE}/#ilyes` }, mainEntity: { "@type": "ItemList", itemListElement: items } } });
    // L'adresse e-mail reste dans le site : en clair ici, elle serait vite ramassée par les robots à spam.
    files[`${profile.slice(1)}index.html`] = shell(lang, profileHead, `${top(lang, "profile")}\n<main>${simpleBody(lang, link(`${home(lang)}#contact`, t(words.contact)))}</main>`, css);
    files[`${list.slice(1)}index.html`] = shell(lang, listHead, `${top(lang, "projects")}\n<main>${projectsBody(lang)}</main>`, css);
  }
  files["404.html"] = shell("fr", `<title>Page introuvable, Ilyés Medjdoub</title>\n    <meta name="robots" content="noindex" />`, `<main><article class="sheet"><div class="intro"><h1 class="t1">Page introuvable</h1><p>Cette page n'existe pas, ou plus.</p></div><p class="acts">${link("/", "Aller à l'accueil", "main")}${link(paths.profile.fr, "Mon profil")}${link(paths.projects.fr, "Mes projets")}</p></article></main>`, css);
  const urls = Object.values(paths).flatMap((page) => langs.map((lang) => `  <url><loc>${SITE}${page[lang]}</loc>${langs.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${page[l]}"/>`).join("")}</url>`));
  files["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n  <url><loc>${SITE}/</loc></url>\n${urls.join("\n")}\n</urlset>\n`;
  return files;
}
