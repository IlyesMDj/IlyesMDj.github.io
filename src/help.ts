// Pour les visiteurs pressés ou peu à l'aise : un message d'accueil, une aide, et tout le site sur une page simple.
import { jobs, projects, studies, tr, type T } from "./content";
import { currentLang } from "./i18n";
import { calm } from "./motion";

const MAIL = "ilyes.medjd@gmail.com";
const CV = "/CV_Ilyes_MEDJDOUB.pdf";
const LINKEDIN = "https://www.linkedin.com/in/ily%C3%A9s-medjdoub-5854352b0/";
const t = (value: T) => tr(value, currentLang());

const words = {
  close: ["Fermer", "Close", "Cerrar"],
  welcome: ["Peu de temps, ou pas à l'aise avec les ordinateurs ?", "Short on time, or not at ease with computers?", "¿Poco tiempo o poca soltura con los ordenadores?"],
  onePage: ["Tout voir sur une page simple", "See it all on one simple page", "Verlo todo en una página sencilla"],
  help: ["Aide", "Help", "Ayuda"],
  title: ["Besoin d'aide ?", "Need help?", "¿Necesitas ayuda?"],
  calm: ["Ce site imite un ordinateur. Aucun clic ne peut abîmer quoi que ce soit.", "This site looks like a computer. No click can break anything.", "Este sitio imita un ordenador. Ningún clic puede estropear nada."],
  oneText: ["Le parcours, les projets, le CV et le contact, à lire de haut en bas. Environ 2 minutes.", "Background, projects, CV and contact, read from top to bottom. About 2 minutes.", "Trayectoria, proyectos, CV y contacto, de arriba abajo. Unos 2 minutos."],
  tour: ["Commencer la visite guidée", "Start the guided tour", "Empezar la visita guiada"],
  tourText: ["Les pages s'ouvrent dans l'ordre. Il suffit de cliquer sur « Suite » en bas à droite. Les fenêtres pour rire sont coupées.", "Pages open in order. Just click “Next” at the bottom right. The joke windows are turned off.", "Las páginas se abren en orden. Basta con hacer clic en «Siguiente», abajo a la derecha. Las ventanas de broma se desactivan."],
  how: ["Les gestes utiles", "Useful actions", "Gestos útiles"],
  simple: ["Version simple", "Simple version", "Versión sencilla"],
  back: ["Retour au site interactif", "Back to the interactive site", "Volver al sitio interactivo"],
  bigger: ["Agrandir le texte", "Larger text", "Agrandar el texto"],
  smaller: ["Texte normal", "Normal text", "Texto normal"],
  role: ["Développeur : je crée des sites web, des applications mobiles et des logiciels pour les entreprises.", "Developer: I build websites, mobile apps and software for companies.", "Desarrollador: creo sitios web, aplicaciones móviles y programas para empresas."],
  want: ["Ce que je cherche", "What I am looking for", "Lo que busco"],
  wantText: ["Un contrat d'alternance en Île-de-France, pour mon master Cloud & Mobile à SUPINFO Paris.", "A work-study contract in the Paris region, for my Cloud & Mobile master's at SUPINFO Paris.", "Un contrato de formación dual en la región de París, para mi máster Cloud & Mobile en SUPINFO París."],
  rhythm: ["Rythme", "Schedule", "Ritmo"],
  rhythmText: ["3 semaines en entreprise, puis 1 semaine à l'école", "3 weeks at work, then 1 week at school", "3 semanas en la empresa y 1 semana en la escuela"],
  start: ["Disponibilité", "Available", "Disponibilidad"],
  startText: ["Immédiate", "Now", "Inmediata"],
  langs: ["Langues", "Languages", "Idiomas"],
  langsText: ["Français, anglais (B1), espagnol (A2)", "French, English (B1), Spanish (A2)", "Francés, inglés (B1), español (A2)"],
  can: ["Ce que je sais faire", "What I can do", "Lo que sé hacer"],
  menuMade: ["Projets", "Projects", "Proyectos"],
  menuJobs: ["Parcours", "Background", "Trayectoria"],
  menuContact: ["Contact", "Contact", "Contacto"],
  made: ["Quatre projets, en clair", "Four projects, in plain words", "Cuatro proyectos, en claro"],
  jobs: ["Mes expériences", "My experience", "Mi experiencia"],
  studies: ["Mes études", "My education", "Mis estudios"],
  contact: ["Me contacter", "Contact me", "Contactarme"],
  contactText: ["Un entretien, un test ou une simple question : un e-mail suffit.", "An interview, a test or just a question: an email is enough.", "Una entrevista, una prueba o una simple pregunta: basta con un correo."],
  write: ["Écrire un e-mail", "Write an email", "Escribir un correo"],
  copy: ["Copier l'adresse", "Copy the address", "Copiar la dirección"],
  copied: ["Adresse copiée", "Address copied", "Dirección copiada"],
  failed: ["Copie impossible : l'adresse est affichée ci-dessus", "Could not copy: the address is shown above", "No se pudo copiar: la dirección aparece arriba"],
  cv: ["Ouvrir mon CV (PDF)", "Open my CV (PDF)", "Abrir mi CV (PDF)"],
} satisfies Record<string, T>;

const gestures: [T, T][] = [
  [["Ouvrir", "Open", "Abrir"], ["Un seul clic sur une image du bureau.", "One click on a picture on the desktop.", "Un solo clic en una imagen del escritorio."]],
  [["Continuer", "Carry on", "Continuar"], ["Le bouton « Suite », en bas à droite de la fenêtre.", "The “Next” button, at the bottom right of the window.", "El botón «Siguiente», abajo a la derecha de la ventana."]],
  [["Lire la suite", "Read more", "Leer más"], ["Faire défiler avec la molette, ou avec le doigt.", "Scroll with the mouse wheel, or with a finger.", "Desplazarse con la rueda del ratón o con el dedo."]],
  [["Fermer", "Close", "Cerrar"], ["La croix, en haut à droite de la fenêtre.", "The cross, at the top right of the window.", "La cruz, arriba a la derecha de la ventana."]],
  [["Revenir à la chambre", "Go back to the room", "Volver al cuarto"], ["Le bouton « Bureau », en bas à gauche.", "The “Desk” button, at the bottom left.", "El botón «Escritorio», abajo a la izquierda."]],
];

const able: [T, T][] = [
  [["Des logiciels pour les entreprises", "Software for companies", "Programas para empresas"], ["Suivre des commandes, des factures, des chantiers ou des documents.", "To keep track of orders, invoices, building sites or documents.", "Para seguir pedidos, facturas, obras o documentos."]],
  [["De l'intelligence artificielle utile", "Useful artificial intelligence", "Inteligencia artificial útil"], ["Faire lire, classer et résumer des documents, sans les envoyer sur Internet quand ils sont confidentiels.", "To read, sort and summarise documents, without sending them over the Internet when they are confidential.", "Para leer, clasificar y resumir documentos, sin enviarlos por Internet cuando son confidenciales."]],
  [["Des applications pour téléphone", "Phone apps", "Aplicaciones para teléfono"], ["Qui peuvent marcher même sans connexion.", "Which can work even without a connection.", "Que pueden funcionar incluso sin conexión."]],
  [["Moins de tâches répétitives", "Fewer repetitive tasks", "Menos tareas repetitivas"], ["Ce qui se refait à la main chaque jour peut se faire tout seul.", "What people redo by hand every day can run by itself.", "Lo que se repite a mano cada día puede hacerse solo."]],
  [["Un travail vérifié", "Checked work", "Un trabajo verificado"], ["Des centaines de contrôles automatiques repèrent les erreurs avant les utilisateurs.", "Hundreds of automatic checks find mistakes before users do.", "Cientos de controles automáticos detectan los errores antes que los usuarios."]],
];

/** Les mêmes projets, sans vocabulaire technique. */
const plain: { id: string; text: T }[] = [
  { id: "kanda-ged", text: ["Un logiciel créé en stage pour une menuiserie. Il lit les documents de l'entreprise, les range au bon endroit et les protège. C'est une première version, qui fonctionne du début à la fin.", "Software created during an internship at a joinery company. It reads the company's documents, files them in the right place and protects them. It is a first version that works from start to finish.", "Un programa creado en prácticas para una carpintería. Lee los documentos de la empresa, los archiva en su sitio y los protege. Es una primera versión que funciona de principio a fin."] },
  { id: "assistant-rh", text: ["Un outil d'équipe qui aide un recruteur à lire et comparer des CV. Les CV restent sur son ordinateur, l'âge ou la nationalité sont masqués, et c'est toujours le recruteur qui décide.", "A team project that helps a recruiter read and compare CVs. CVs stay on their computer, age and nationality are hidden, and the recruiter always decides.", "Una herramienta creada en equipo que ayuda a leer y comparar CV. Los CV se quedan en el ordenador, la edad o la nacionalidad se ocultan y siempre decide la persona que recluta."] },
  { id: "chantiers", text: ["Un outil pour suivre des chantiers et du matériel, réalisé comme test pour une entreprise d'échafaudages. Il prévient clairement quand la connexion est coupée.", "A tool to follow building sites and equipment, made as a test for a scaffolding company. It says so clearly when the connection is lost.", "Una herramienta para seguir obras y material, hecha como prueba para una empresa de andamios. Avisa con claridad cuando se corta la conexión."] },
  { id: "trackstar", text: ["Une application de téléphone créée à 6, qui propose des musiques selon les goûts de chacun, même sans Internet.", "A phone app made by a team of 6, which suggests music to suit each person's taste, even without Internet.", "Una aplicación de teléfono creada entre 6, que propone música según los gustos de cada persona, incluso sin Internet."] },
];

export function createHelp(actions: { tour: () => void; changed: () => void }) {
  const make = (name: string) => {
    const el = document.createElement("dialog");
    el.className = name;
    document.body.append(el);
    // Cliquer à côté ferme aussi.
    el.addEventListener("click", (e) => e.target === el && close(el));
    el.addEventListener("cancel", (e) => {
      e.preventDefault();
      close(el);
    });
    return el;
  };
  const panel = make("help");
  const page = make("simple");
  page.tabIndex = -1;
  let big = false;
  let pushed = false;

  function close(el: HTMLDialogElement) {
    if (!el.open) return;
    // La page simple a sa propre adresse : la fermer, c'est revenir en arrière.
    if (el === page && location.hash === "#simple") {
      if (pushed) return history.back();
      history.replaceState(null, "", location.pathname);
    }
    el.close();
    actions.changed();
  }

  const button = (action: string, label: T, name = "") => `<button type="button" class="${name}" data-help="${action}">${t(label)}</button>`;
  const link = (url: string, label: T, name = "") => `<a class="${name}" href="${url}" ${url.startsWith("mailto") ? "" : 'target="_blank" rel="noopener"'}>${t(label)}</a>`;
  const mailto = `mailto:${MAIL}`;

  function fill() {
    panel.setAttribute("aria-labelledby", "help-title");
    panel.innerHTML = `<div class="help-box"><p class="tip-bar"><span id="help-title">${t(words.title)}</span><button type="button" class="x" data-help="close" aria-label="${t(words.close)}"><span aria-hidden="true"></span></button></p>
      <p>${t(words.calm)}</p>
      <div class="ways"><div>${button("simple", words.onePage)}<p>${t(words.oneText)}</p></div><div>${button("tour", words.tour)}<p>${t(words.tourText)}</p></div></div>
      <h2>${t(words.how)}</h2><dl>${gestures.map(([name, text]) => `<dt>${t(name)}</dt><dd>${t(text)}</dd>`).join("")}</dl></div>`;

    const top = page.scrollTop;
    page.setAttribute("aria-label", t(words.simple));
    page.innerHTML = `<div class="simple-top">${button("close", words.back, "quit")}<nav>${([["made", "menuMade"], ["jobs", "menuJobs"], ["contact", "menuContact"]] as const).map(([id, name]) => button(`go-${id}`, words[name])).join("")}</nav>${button("size", big ? words.smaller : words.bigger)}</div>
      <header><img class="room" src="/img/chambre.webp" width="1600" height="900" alt=""><div class="hero"><img src="/img/profil.webp" width="204" height="238" alt=""><h2>Ilyés Medjdoub</h2><p>${t(words.role)}</p><p class="acts">${link(CV, words.cv, "main")}${link(mailto, words.write)}</p></div></header>
      <article><section class="want"><div><h3>${t(words.want)}</h3><p>${t(words.wantText)}</p></div><dl>${([["start", "startText"], ["rhythm", "rhythmText"], ["langs", "langsText"]] as const).map(([a, b]) => `<div><dt>${t(words[a])}</dt><dd>${t(words[b])}</dd></div>`).join("")}</dl></section>
      <section><h3>${t(words.can)}</h3><ul class="able">${able.map(([name, text], i) => `<li><img src="/art/icon-${["cv", "skills", "music", "studies", "jobs"][i]}.png" width="64" height="64" alt=""><b>${t(name)}</b><span>${t(text)}</span></li>`).join("")}</ul></section>
      <section data-part="made"><h3>${t(words.made)}</h3><div class="works">${plain.map(({ id, text }) => `<div class="made"><img src="/art/${id}.png" width="160" height="208" alt=""><div><h4>${t(projects.find((e) => e.id === id)!.name)}</h4><p>${t(text)}</p></div></div>`).join("")}</div></section>
      <div class="past"><section data-part="jobs"><h3>${t(words.jobs)}</h3><ol>${jobs.map((e) => `<li><h4>${t(e.name)}</h4><p class="when">${t(e.context)}</p><p>${t(e.summary)}</p></li>`).join("")}</ol></section>
      <section><h3>${t(words.studies)}</h3><ol>${studies.map((e) => `<li><h4>${t(e.name)}</h4><p class="when">${t(e.context)}</p></li>`).join("")}</ol></section></div>
      <section class="reach" data-part="contact"><h3>${t(words.contact)}</h3><p>${t(words.contactText)}</p><p class="address"><a href="${mailto}">${MAIL}</a></p><p class="acts">${link(mailto, words.write, "main")}${button("copy", words.copy)}${link(CV, words.cv)}${link(LINKEDIN, "LinkedIn")}</p><p role="status"></p></section></article>`;
    page.classList.toggle("big", big);
    page.scrollTop = top;

    hello.innerHTML = `<p>${t(words.welcome)}</p>${button("simple", words.onePage)}${button("help", words.help)}<button type="button" class="x" data-help="hide" aria-label="${t(words.close)}"><span aria-hidden="true"></span></button>`;
  }

  // Le message d'accueil reste jusqu'à ce qu'on s'en serve ou qu'on le ferme.
  const hello = document.createElement("aside");
  hello.className = "hello";
  hello.hidden = localStorage.getItem("hello") === "seen";
  document.querySelector("#scene")!.append(hello);
  const seen = () => {
    hello.hidden = true;
    localStorage.setItem("hello", "seen");
  };

  const showPanel = () => {
    if (!panel.open) panel.showModal();
    actions.changed();
  };
  const showPage = () => {
    if (page.open) return;
    if (location.hash !== "#simple") {
      history.pushState(null, "", "#simple");
      pushed = true;
    }
    panel.close();
    page.showModal();
    page.focus(); // La page défile au clavier, sans bouton entouré à l'arrivée.
    page.scrollTop = 0;
    actions.changed();
  };

  document.addEventListener("click", async (e) => {
    const action = (e.target as Element).closest<HTMLElement>("[data-help]")?.dataset.help;
    if (!action) return;
    if (action === "help") showPanel();
    if (action === "simple") {
      seen();
      showPage();
    }
    if (action.startsWith("go-")) page.querySelector(`[data-part="${action.slice(3)}"]`)!.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    if (action === "hide") seen();
    if (action === "close") close(page.open ? page : panel);
    if (action === "tour") {
      seen();
      close(panel);
      actions.tour();
    }
    if (action === "size") {
      big = !big;
      fill();
      page.querySelector<HTMLElement>('[data-help="size"]')!.focus({ preventScroll: true });
    }
    if (action === "copy") {
      const status = page.querySelector('[role="status"]')!;
      try {
        await navigator.clipboard.writeText(MAIL);
        status.textContent = t(words.copied);
      } catch {
        status.textContent = t(words.failed);
      }
    }
  });
  fill();
  document.addEventListener("langchange", fill);

  return {
    isOpen: () => panel.open || page.open,
    /** Suit l'adresse ; renvoie vrai si c'est celle de la page simple. */
    route() {
      if (location.hash === "#simple") {
        showPage();
        return true;
      }
      if (page.open) {
        page.close();
        pushed = false;
        actions.changed();
      }
      return false;
    },
  };
}
