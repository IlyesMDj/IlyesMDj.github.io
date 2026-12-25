// « Me recruter » : le visiteur choisit une objection, elle éclate en pixels et une preuve la remplace.
import { type T } from "./content";
import { calm } from "./motion";
import { play } from "./sound";

type Context = { t: (value: T) => string; open: (id: string) => void };
/** `why` complète « Ce qui m'a convaincu : … » dans le message. */
type Objection = { no: T; fact: T; yes: T; why: T; proof: string; label: T };

const objections: Objection[] = [
  {
    no: ["Il est trop junior", "He is too junior", "Es demasiado júnior"],
    fact: ["4 stages, 1 alternance", "4 internships, 1 work-study", "4 prácticas, 1 formación dual"],
    yes: ["Support, web, automatisation, IA, puis full stack. Chaque expérience a été plus technique que la précédente.", "Support, web, automation, AI, then full stack. Each job was more technical than the last.", "Soporte, web, automatización, IA y luego full stack. Cada experiencia fue más técnica que la anterior."],
    why: ["ton expérience en entreprise", "your work experience", "tu experiencia en empresas"],
    proof: "jobs", label: ["Voir mes expériences", "See my experience", "Ver mi experiencia"],
  },
  {
    no: ["C'est l'IA qui code", "AI writes his code", "La IA programa por él"],
    fact: ["397 tests pour vérifier", "397 tests to check it", "397 pruebas para verificar"],
    yes: ["Je pilote des agents, mais je ne les crois pas sur parole. L'Assistant RH, né dans un hackathon, a 397 tests dans son dépôt.", "I steer agents, but I do not take their word for it. The HR Assistant, born at a hackathon, has 397 tests in its repository.", "Dirijo agentes, pero no me fío de su palabra. El Asistente RR. HH., nacido en un hackathon, tiene 397 pruebas en su repositorio."],
    why: ["ta façon de vérifier le travail de l'IA", "the way you check what AI writes", "tu forma de verificar el trabajo de la IA"],
    proof: "assistant-rh", label: ["Essayer l'Assistant RH", "Try the HR Assistant", "Probar el Asistente RR. HH."],
  },
  {
    no: ["Nos données sont sensibles", "Our data is sensitive", "Nuestros datos son sensibles"],
    fact: ["Chiffrées en AES-256", "Encrypted with AES-256", "Cifrados con AES-256"],
    yes: ["Kanda.GED chiffre chaque document avant de le ranger. Et l'IA de l'Assistant RH tourne en local : aucun CV ne quitte la machine.", "Kanda.GED encrypts every document before filing it. And the HR Assistant's AI runs locally: no CV leaves the machine.", "Kanda.GED cifra cada documento antes de archivarlo. Y la IA del Asistente RR. HH. es local: ningún CV sale del ordenador."],
    why: ["ton attention à la sécurité des données", "the care you take with data security", "tu cuidado con la seguridad de los datos"],
    proof: "kanda-ged", label: ["Chiffrer un document", "Encrypt a document", "Cifrar un documento"],
  },
  {
    no: ["Il ne connaît pas notre métier", "He doesn't know our business", "No conoce nuestro sector"],
    fact: ["Menuiserie, échafaudages…", "Joinery, scaffolding…", "Carpintería, andamios…"],
    yes: ["J'ai codé pour des métiers que je ne connaissais pas, à partir de vrais bons de commande. Et j'ai un bac Gestion-Finance, mention Bien.", "I have coded for trades I knew nothing about, starting from real order forms. And I hold a baccalauréat in Management and Finance, with honours.", "He programado para sectores que no conocía, a partir de pedidos reales. Y tengo un bachillerato de Gestión y Finanzas, con mención."],
    why: ["ta capacité à comprendre un métier", "how you get to grips with a business", "tu capacidad para entender un sector"],
    proof: "iso-k", label: ["Voir mon stage chez ISO-K", "See my ISO-K internship", "Ver mis prácticas en ISO-K"],
  },
  {
    no: ["Il va mettre des mois à livrer", "He'll take months to deliver", "Tardará meses en entregar"],
    fact: ["Un jeu livré en 1 h 45", "A game shipped in 1 h 45", "Un juego entregado en 1 h 45"],
    yes: ["MODO RUSH a été conçu, codé et mis en ligne pendant une game jam, en 1 h 45. Il est toujours jouable.", "MODO RUSH was designed, coded and put online during a game jam, in 1 h 45. You can still play it.", "MODO RUSH se diseñó, programó y publicó durante una game jam, en 1 h 45. Todavía se puede jugar."],
    why: ["ta vitesse de livraison", "how fast you ship", "tu rapidez para entregar"],
    proof: "modo-rush", label: ["Voir le jeu", "See the game", "Ver el juego"],
  },
  {
    no: ["Il code seul dans sa chambre", "He codes alone in his room", "Programa solo en su cuarto"],
    fact: ["Des équipes de 4 et de 6", "Teams of 4 and 6", "Equipos de 4 y de 6"],
    yes: ["Projet à 4 avec Thales, application mobile à 6, hackathon à 42 Paris présenté au micro. La chambre, c'est pour le décor.", "A project with Thales in a team of 4, a mobile app in a team of 6, a hackathon at 42 Paris presented on stage. The room is just for show.", "Un proyecto con Thales en equipo de 4, una app móvil en equipo de 6 y un hackathon en 42 París presentado al micrófono. El cuarto es solo decorado."],
    why: ["ton travail en équipe", "your teamwork", "tu trabajo en equipo"],
    proof: "events", label: ["Voir mes événements", "See my events", "Ver mis eventos"],
  },
];

const asks: { name: T; line: T }[] = [
  { name: ["Un entretien", "An interview", "Una entrevista"], line: ["J'aimerais te rencontrer pour parler d'une alternance.", "I would like to meet you to talk about a work-study contract.", "Me gustaría conocerte para hablar de un contrato de formación dual."] },
  { name: ["Un test technique", "A technical test", "Una prueba técnica"], line: ["J'aimerais te proposer un test technique pour une alternance.", "I would like to offer you a technical test for a work-study contract.", "Me gustaría proponerte una prueba técnica para un contrato de formación dual."] },
  { name: ["Une question", "A question", "Una pregunta"], line: ["J'ai une question sur ton parcours : ", "I have a question about your background: ", "Tengo una pregunta sobre tu trayectoria: "] },
];

const MAIL = "ilyes.medjd@gmail.com";
const words = {
  title: ["Donne-moi une raison de ne pas me recruter", "Give me one reason not to hire me", "Dame una razón para no contratarme"],
  how: ["Choisis une objection. Je réponds avec une preuve.", "Pick an objection. I answer with proof.", "Elige una objeción. Respondo con una prueba."],
  hurry: ["Pressé ?", "In a hurry?", "¿Con prisa?"],
  copy: ["Copier l'adresse", "Copy the address", "Copiar la dirección"],
  copyAll: ["Copier le message", "Copy the message", "Copiar el mensaje"],
  copied: ["Copié !", "Copied!", "¡Copiado!"],
  failed: ["Copie bloquée par le navigateur", "Copy blocked by the browser", "Copia bloqueada por el navegador"],
  left: ["Raisons restantes :", "Reasons left:", "Razones restantes:"],
  none: ["Plus aucune raison. On se parle quand ?", "No reasons left. When do we talk?", "No quedan razones. ¿Cuándo hablamos?"],
  written: ["Ton message est déjà écrit", "Your message is already written", "Tu mensaje ya está escrito"],
  want: ["Je veux te proposer", "I want to offer you", "Quiero proponerte"],
  name: ["Ton nom", "Your name", "Tu nombre"],
  company: ["Ton entreprise", "Your company", "Tu empresa"],
  message: ["Message, à modifier si tu veux", "Message, edit it if you like", "Mensaje, puedes modificarlo"],
  send: ["Ouvrir dans ma messagerie", "Open in my mail app", "Abrir en mi correo"],
  subject: ["Alternance : on se parle ?", "Work-study: shall we talk?", "Formación dual: ¿hablamos?"],
  hello: ["Bonjour Ilyés,", "Hello Ilyés,", "Hola, Ilyés:"],
  convinced: ["Ce qui m'a convaincu :", "What convinced me:", "Lo que me ha convencido:"],
  when: ["Quelles sont tes disponibilités ?", "When are you available?", "¿Qué disponibilidad tienes?"],
} satisfies Record<string, T>;

// Gardés si l'on ferme la fenêtre ou si l'on change de langue.
const beaten = new Set<number>();
const draft = { ask: 0, name: "", company: "", own: "" };

/** Le texte de l'objection devient une poignée de gros pixels qui tombent. Renvoie de quoi arrêter. */
function shatter(canvas: HTMLCanvasElement, text: string, done: () => void) {
  const SIZE = 4;
  const [w, h] = [Math.ceil(canvas.clientWidth / SIZE), Math.ceil(canvas.clientHeight / SIZE)];
  Object.assign(canvas, { width: w, height: h });
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  const lines: string[] = [];
  let size = 17;
  // La plus grande taille qui tient dans le cadre.
  for (; size > 8; size--) {
    pen.font = `700 ${size}px Silkscreen`;
    lines.length = 0;
    for (const word of text.toUpperCase().split(/\s+/)) {
      const last = lines.at(-1);
      if (last !== undefined && pen.measureText(`${last} ${word}`).width < w - 12) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    if (lines.length * size < h - 8 && lines.every((l) => pen.measureText(l).width < w - 8)) break;
  }
  const draw = () => {
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, w, h);
    pen.fillStyle = "#000";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    lines.forEach((l, i) => pen.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size));
  };
  draw();
  const { data } = pen.getImageData(0, 0, w, h);
  const bits: { x: number; y: number; vx: number; vy: number; ink: boolean }[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ink = data[(y * w + x) * 4] < 128;
      if (!ink && (x + y) % 3) continue;
      const [dx, dy] = [x - w / 2, y - h / 2];
      const push = 30 + Math.random() * 90;
      const far = Math.hypot(dx, dy) || 1;
      bits.push({ x, y, vx: (dx / far) * push, vy: (dy / far) * push - 40, ink });
    }
  const HOLD = 620, FALL = 900;
  let frame = 0, began = 0, before = 0, burst = false;
  const step = (now: number) => {
    began ||= now;
    const age = now - began;
    if (age < HOLD) {
      // Un petit tremblement juste avant l'éclat.
      canvas.style.translate = age > HOLD - 180 ? `${Math.round(Math.random() * 6 - 3)}px ${Math.round(Math.random() * 6 - 3)}px` : "";
    } else {
      if (!burst) {
        burst = true;
        canvas.style.translate = "";
        play("dumbbell");
        done();
      }
      const dt = Math.min(0.04, (now - before) / 1000);
      pen.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.vy += 260 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        pen.fillStyle = b.ink ? "#000" : "#fff";
        pen.fillRect(Math.round(b.x), Math.round(b.y), b.ink ? 2 : 1, b.ink ? 2 : 1);
      }
      if (age > HOLD + FALL) return pen.clearRect(0, 0, w, h);
    }
    before = now;
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

export function hire(host: HTMLElement, { t }: Context) {
  const $ = <E extends HTMLElement>(s: string) => host.querySelector<E>(s)!;
  const button = (attribute: string, label: T, name = "") => `<button type="button" class="btn ${name}" ${attribute}>${t(label)}</button>`;
  host.innerHTML = `<div class="dare"><p class="big">${t(words.title)}</p><p>${t(words.how)}</p></div>
    <p class="hurry"><b>${t(words.hurry)}</b> <a href="mailto:${MAIL}">${MAIL}</a> ${button('data-copy="mail"', words.copy)}</p>
    <div class="duel"><div class="doubts">${objections.map((o, i) => `<button type="button" data-doubt="${i}" aria-pressed="false">${t(o.no)}</button>`).join("")}</div>
      <div class="ring"><div class="reply" aria-live="polite"></div><canvas aria-hidden="true"></canvas></div></div>
    <p class="score" aria-live="polite"></p>
    <form id="contact"><h3>${t(words.written)}</h3>
      <div class="palette" role="group" aria-label="${t(words.want)}">${asks.map((a, i) => `<button type="button" data-ask="${i}">${t(a.name)}</button>`).join("")}</div>
      <div class="pair"><div><label for="c-name">${t(words.name)}</label><input id="c-name" name="name" autocomplete="name"></div><div><label for="c-company">${t(words.company)}</label><input id="c-company" name="company" autocomplete="organization"></div></div>
      <label for="c-message">${t(words.message)}</label><textarea id="c-message" rows="8"></textarea>
      <p class="actions"><button class="btn full">${t(words.send)}</button>${button('data-copy="message"', words.copyAll)}</p></form>`;

  const area = $<HTMLTextAreaElement>("#c-message");
  const [name, company] = [$<HTMLInputElement>("#c-name"), $<HTMLInputElement>("#c-company")];
  name.value = draft.name;
  company.value = draft.company;
  const compose = () => {
    host.querySelectorAll<HTMLElement>("[data-ask]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.ask) === draft.ask)));
    // Un message modifié à la main n'est jamais réécrit.
    if (draft.own) return void (area.value = draft.own);
    const from = [draft.name, draft.company].filter(Boolean).join(", ");
    const why = [...beaten].map((i) => `- ${t(objections[i].why)}`).join("\n");
    area.value = [t(words.hello), t(asks[draft.ask].line), why && `${t(words.convinced)}\n${why}`, draft.ask < 2 && t(words.when), from].filter(Boolean).join("\n\n");
  };
  const score = () => {
    const left = objections.length - beaten.size;
    $(".score").innerHTML = left ? `<span>${t(words.left)}</span> ${objections.map((_, i) => `<i class="${beaten.has(i) ? "" : "on"}"></i>`).join("")} <b>${left}</b>` : `<b>${t(words.none)}</b>`;
    host.querySelectorAll<HTMLElement>("[data-doubt]").forEach((b) => b.classList.toggle("beaten", beaten.has(Number(b.dataset.doubt))));
  };

  let stop = () => {};
  const answer = (i: number, still = calm) => {
    const o = objections[i];
    stop();
    host.querySelectorAll<HTMLElement>("[data-doubt]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.doubt) === i)));
    const reply = $(".reply");
    const show = () => {
      reply.innerHTML = `<p class="fact">${t(o.fact)}</p><p>${t(o.yes)}</p><p class="actions">${button(`data-open="${o.proof}"`, o.label)}</p>`;
      beaten.add(i);
      score();
      compose();
    };
    if (still) return show();
    reply.innerHTML = "";
    stop = shatter($<HTMLCanvasElement>(".ring canvas"), t(o.no), show);
  };

  const copy = async (b: HTMLElement) => {
    const label = b.textContent;
    try {
      await navigator.clipboard.writeText(b.dataset.copy === "mail" ? MAIL : area.value);
      b.textContent = t(words.copied);
    } catch {
      b.textContent = t(words.failed);
    }
    setTimeout(() => (b.textContent = label), 1800);
  };
  host.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-doubt], [data-ask], [data-copy]");
    if (!b) return;
    if (b.dataset.doubt) answer(Number(b.dataset.doubt));
    if (b.dataset.ask) {
      draft.ask = Number(b.dataset.ask);
      compose();
    }
    if (b.dataset.copy && b.textContent !== t(words.copied)) void copy(b);
  });
  host.addEventListener("input", (e) => {
    if (e.target === area) draft.own = area.value;
    else {
      draft.name = name.value.trim();
      draft.company = company.value.trim();
      compose();
    }
  });
  host.addEventListener("submit", (e) => {
    e.preventDefault();
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent(t(words.subject))}&body=${encodeURIComponent(area.value)}`;
  });

  score();
  compose();
  // La première objection tombe toute seule : on comprend le jeu sans lire la consigne.
  const seen = beaten.size > 0;
  const timer = setTimeout(() => answer(seen ? [...beaten].at(-1)! : 0, calm || seen), calm || seen ? 0 : 500);
  return () => {
    clearTimeout(timer);
    stop();
  };
}
