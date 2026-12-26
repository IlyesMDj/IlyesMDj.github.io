// Pour les visiteurs pressés ou peu à l'aise : un message d'accueil, une aide, et tout le site sur une page simple.
import { tr, type T } from "./content";
import { currentLang } from "./i18n";
import { calm } from "./motion";
import { link, paths, simpleBody, words } from "./simple";

const MAIL = "ilyes.medjd@gmail.com";
const t = (value: T) => tr(value, currentLang());

const gestures: [T, T][] = [
  [["Ouvrir", "Open", "Abrir"], ["Un seul clic sur une image du bureau.", "One click on a picture on the desktop.", "Un solo clic en una imagen del escritorio."]],
  [["Continuer", "Carry on", "Continuar"], ["Le bouton « Suite », en bas à droite de la fenêtre.", "The “Next” button, at the bottom right of the window.", "El botón «Siguiente», abajo a la derecha de la ventana."]],
  [["Lire la suite", "Read more", "Leer más"], ["Faire défiler avec la molette, ou avec le doigt.", "Scroll with the mouse wheel, or with a finger.", "Desplazarse con la rueda del ratón o con el dedo."]],
  [["Fermer", "Close", "Cerrar"], ["La croix, en haut à droite de la fenêtre.", "The cross, at the top right of the window.", "La cruz, arriba a la derecha de la ventana."]],
  [["Revenir à la chambre", "Go back to the room", "Volver al cuarto"], ["Le bouton « Bureau », en bas à gauche.", "The “Desk” button, at the bottom left.", "El botón «Escritorio», abajo a la izquierda."]],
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
  const mailto = `mailto:${MAIL}`;

  /** Un vrai lien, ouvert ici par le script et suivi normalement par les moteurs de recherche. */
  const onePage = () => `<a href="${paths.profile[currentLang()]}" data-help="simple">${t(words.onePage)}</a>`;

  function fill() {
    panel.setAttribute("aria-labelledby", "help-title");
    panel.innerHTML = `<div class="help-box"><p class="tip-bar"><span id="help-title">${t(words.title)}</span><button type="button" class="x" data-help="close" aria-label="${t(words.close)}"><span aria-hidden="true"></span></button></p>
      <p>${t(words.calm)}</p>
      <div class="ways"><div>${onePage()}<p>${t(words.oneText)}</p></div><div>${button("tour", words.tour)}<p>${t(words.tourText)}</p></div></div>
      <h2>${t(words.how)}</h2><dl>${gestures.map(([name, text]) => `<dt>${t(name)}</dt><dd>${t(text)}</dd>`).join("")}</dl></div>`;

    const top = page.scrollTop;
    page.setAttribute("aria-label", t(words.simple));
    page.innerHTML = `<div class="simple-top">${button("close", words.back, "quit")}<nav>${([["made", "menuMade"], ["jobs", "menuJobs"], ["contact", "menuContact"]] as const).map(([id, name]) => button(`go-${id}`, words[name])).join("")}</nav>${button("size", big ? words.smaller : words.bigger)}</div>
      ${simpleBody(currentLang(), link(mailto, t(words.write)), `<p class="address">${link(mailto, MAIL)}</p>`, button("copy", words.copy))}`;
    page.classList.toggle("big", big);
    page.scrollTop = top;

    hello.innerHTML = `<p>${t(words.welcome)}</p>${onePage()}${button("help", words.help)}<button type="button" class="x" data-help="hide" aria-label="${t(words.close)}"><span aria-hidden="true"></span></button>`;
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
    if (!action || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (action === "help") showPanel();
    if (action === "simple") {
      e.preventDefault();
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
