// Un petit logiciel par projet. Chacun rejoue une idée réelle du projet, avec des données inventées.
import { jobs, projects, skills, type T } from "./content";
import { calm } from "./motion";
import { pixels } from "./room";

export type Context = { t: (value: T) => string; open: (id: string) => void };
/** Remplit la fenêtre et renvoie de quoi arrêter ce qui tourne. */
type Program = { width: number; tone: "blue" | "black" | "white"; icon: string; run: (host: HTMLElement, c: Context) => (() => void) | void };

const $ = <E extends Element = HTMLElement>(root: ParentNode, s: string) => root.querySelector<E>(s)!;
const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const button = (attribute: string, label: string, off = false) => `<button type="button" class="btn" ${attribute}${off ? " disabled" : ""}>${label}</button>`;
/** Un seul écouteur par programme : l'attribut du bouton dit quoi faire. */
const onClick = (host: HTMLElement, attribute: string, action: (value: string, el: HTMLElement) => void) =>
  host.addEventListener("click", (e) => {
    const el = (e.target as Element).closest<HTMLElement>(`[data-${attribute}]`);
    if (el) action(el.dataset[attribute]!, el);
  });

/** Le vrai AES-256-GCM du navigateur, avec une clé jetable. Renvoie le début, en hexadécimal. */
const seal = async (text: string) => {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv: crypto.getRandomValues(new Uint8Array(12)) }, key, new TextEncoder().encode(text));
  return [...new Uint8Array(sealed)].slice(0, 44).map((b) => b.toString(16).padStart(2, "0")).join(" ");
};
/** Image abstraite et symétrique, toujours la même pour un même numéro. */
const mosaic = (seed: number, density: number) => Array.from({ length: 72 }, (_, i) => (Math.abs((Math.sin((i + 1) * 12.99 + seed * 78.23) * 43758.5) % 1) < density ? `M${i % 6} ${Math.floor(i / 6)}h1v1h-1zM${11 - (i % 6)} ${Math.floor(i / 6)}h1v1h-1z` : "")).join("");

/* ---------- Kanda.GED : trier, puis chiffrer pour de vrai ---------- */
const folders: T[] = [["FACTURES", "INVOICES", "FACTURAS"], ["DEVIS", "QUOTES", "PRESUPUESTOS"], ["COMMANDES", "ORDERS", "PEDIDOS"]];
const papers: [number, T][] = [
  [0, ["3 vitrages isolants\nTotal TTC : 1 284,00 €\nÀ régler sous 30 jours", "3 insulated panes\nTotal incl. tax: €1,284.00\nPayable within 30 days", "3 vidrios aislantes\nTotal con IVA: 1284,00 €\nA pagar en 30 días"]],
  [1, ["Fenêtre chêne doré 950 x 1700\nPrix proposé : 640,00 €\nOffre valable 2 mois", "Golden oak window 950 x 1700\nProposed price: €640.00\nOffer valid for 2 months", "Ventana roble dorado 950 x 1700\nPrecio propuesto: 640,00 €\nOferta válida 2 meses"]],
  [2, ["Dormant R40, pose en rénovation\nBon pour accord, signé\nLivraison semaine 21", "R40 frame, renovation fitting\nApproved and signed\nDelivery in week 21", "Marco R40, instalación en reforma\nConforme, firmado\nEntrega en la semana 21"]],
  [2, ["Suite à votre offre : OK pour\n2 volets roulants, à fabriquer\nMerci de confirmer la date", "About your offer: OK for\n2 roller shutters, to be made\nPlease confirm the date", "Sobre su oferta: OK para\n2 persianas, a fabricar\nConfirmen la fecha, por favor"]],
  [0, ["Pose terminée le 12 mai\nAcompte déjà versé : 300,00 €\nReste à payer : 984,00 €", "Fitting finished on 12 May\nDeposit already paid: €300.00\nBalance due: €984.00", "Instalación terminada el 12 de mayo\nAnticipo ya pagado: 300,00 €\nQueda por pagar: 984,00 €"]],
];
const kanda: Program["run"] = (host, { t }) => {
  let at = 0;
  let good = 0;
  host.innerHTML = `<p>${t(["Où ranges-tu ce document ?", "Where does this document go?", "¿Dónde guardas este documento?"])}</p>
    <div class="ged"><pre class="paper"></pre><div class="drawers">${folders.map((f, i) => `<button type="button" data-drawer="${i}">${t(f)}<b>0</b></button>`).join("")}</div></div>
    <p class="verdict" aria-live="polite"></p><code class="cipher" aria-hidden="true"></code>`;
  const paper = $(host, ".paper");
  const show = () => {
    paper.textContent = t(papers[at][1]);
    paper.classList.remove("filed");
  };
  show();
  onClick(host, "drawer", async (value, el) => {
    if (at >= papers.length || paper.classList.contains("filed")) return;
    const [kind, words] = papers[at];
    const right = Number(value) === kind;
    paper.classList.add("filed");
    if (right) good++;
    const drawer = right ? el : $(host, `[data-drawer="${kind}"]`);
    $(drawer, "b").textContent = String(Number($(drawer, "b").textContent) + 1);
    $(host, ".verdict").textContent = right ? t(["Bien rangé, puis chiffré :", "Filed, then encrypted:", "Bien guardado y cifrado:"]) : `${t(["Raté, c'était", "Missed, it was", "Fallo, era"])} ${t(folders[kind])}.`;
    $(host, ".cipher").textContent = `AES-256-GCM  ${await seal(t(words))}`;
    at++;
    if (at < papers.length) return void setTimeout(show, calm ? 0 : 900);
    const bar = (label: string, n: number) => `<dt>${label}</dt><dd><i style="width:${n}%"></i><b>${n} %</b></dd>`;
    $(host, ".ged").outerHTML = `<dl class="bars">${bar(t(["Toi", "You", "Tú"]), (good / papers.length) * 100)}${bar(t(["Règles fixes", "Fixed rules", "Reglas fijas"]), 64)}${bar("ML.NET", 86)}</dl>
      <p>${t(["Les deux dernières barres sont les vraies mesures du projet. La tienne porte sur 5 papiers inventés.", "The last two bars are the project's real measurements. Yours covers 5 made-up papers.", "Las dos últimas barras son las medidas reales del proyecto. La tuya cubre 5 papeles inventados."])}</p>`;
  });
};

/* ---------- Assistant RH : masquer avant l'IA, prouver par une citation ---------- */
const resume: T = [
  "CAMILLE EXEMPLE\n[34 ans], [nationalité belge]\n[camille@exemple.test]\n\nTechnicienne support, 4 ans\n{Suivi de 30 tickets par jour}\n{Formation des nouveaux arrivants}\n[Traitement pour l'asthme]\nLoisirs : escalade",
  "CAMILLE EXAMPLE\n[34 years old], [Belgian]\n[camille@example.test]\n\nSupport technician, 4 years\n{Handled 30 tickets a day}\n{Trained the newcomers}\n[Treated for asthma]\nHobbies: climbing",
  "CAMILLE EJEMPLO\n[34 años], [nacionalidad belga]\n[camille@ejemplo.test]\n\nTécnica de soporte, 4 años\n{Gestión de 30 tickets al día}\n{Formación de las nuevas personas}\n[Tratamiento para el asma]\nAficiones: escalada",
];
const assistant: Program["run"] = (host, { t }) => {
  let quote = 0;
  const cv = escape(t(resume)).replace(/\[(.+?)\]/g, '<span class="secret">$1</span>').replace(/\{(.+?)\}/g, () => `<mark data-quote="${quote++}">\u0001</mark>`);
  const quotes = [...t(resume).matchAll(/\{(.+?)\}/g)].map((m) => escape(m[1]));
  const ask = (n: string, label: T) => button(`data-ask="${n}"`, t(label), true);
  host.innerHTML = `<div class="rh"><pre class="sheet">${cv.replace(/data-quote="(\d)">\u0001/g, (_, i) => `data-quote="${i}">${quotes[Number(i)]}`)}</pre><div>
    <p class="answer" aria-live="polite">${t(["Ce CV inventé contient des informations que l'IA ne doit jamais voir.", "This made-up CV holds details the AI must never see.", "Este CV inventado contiene datos que la IA nunca debe ver."])}</p>
    ${button("data-mask", t(["Masquer d'abord", "Hide them first", "Ocultar primero"]))}
    ${ask("0", ["Sait gérer des tickets ?", "Can handle tickets?", "¿Sabe gestionar tickets?"])}${ask("1", ["A déjà formé ?", "Has trained people?", "¿Ha formado a otros?"])}${ask("none", ["Connaît Docker ?", "Knows Docker?", "¿Conoce Docker?"])}${ask("hire", ["Je le prends ?", "Should I hire?", "¿Contrato?"])}
  </div></div>`;
  const say = (value: T) => ($(host, ".answer").textContent = t(value));
  onClick(host, "mask", (_, el) => {
    host.querySelectorAll<HTMLElement>(".secret").forEach((s, i) => {
      s.style.transitionDelay = `${i * 90}ms`;
      s.classList.add("hidden");
      s.textContent = "█".repeat(s.textContent!.length);
    });
    host.querySelectorAll<HTMLButtonElement>("[data-ask]").forEach((b) => (b.disabled = false));
    el.remove();
    say(["Âge, nationalité, e-mail et santé effacés. Maintenant, on peut poser des questions.", "Age, nationality, e-mail and health removed. Now you can ask questions.", "Edad, nacionalidad, correo y salud eliminados. Ahora puedes preguntar."]);
  });
  onClick(host, "ask", (value) => {
    host.querySelectorAll("mark").forEach((m) => m.classList.toggle("on", m.dataset.quote === value));
    if (value === "hire") say(["Refusé. L'outil ne donne ni note, ni classement, ni avis. C'est à toi de décider.", "Refused. The tool gives no score, no ranking and no opinion. You decide.", "Rechazado. La herramienta no da nota, ni clasificación, ni opinión. Tú decides."]);
    else if (value === "none") say(["Non trouvé. Sans citation exacte dans le CV, l'outil n'affirme rien.", "Not found. Without an exact quote from the CV, the tool claims nothing.", "No encontrado. Sin una cita exacta del CV, la herramienta no afirma nada."]);
    else say(["Présent. La preuve est surlignée, mot pour mot.", "Found. The proof is highlighted, word for word.", "Presente. La prueba está resaltada, palabra por palabra."]);
  });
};

/* ---------- TRACKSTAR : swipes, 80 % proche et 20 % découverte ---------- */
const nouns = ["Néon", "Périph", "Minuit", "Béton", "Orage", "Satellite", "Tapis", "Canal", "Vestiaire", "Soleil", "Ligne 4", "Fumée"];
const tracks = Array.from({ length: 36 }, (_, i) => ({
  name: `${nouns[i % 12]}${["", " bis", " (nuit)"][Math.floor(i / 12)]}`,
  // Vecteur [énergie, humeur], fixe pour chaque titre.
  v: [0, 1].map((k) => 0.05 + 0.9 * Math.abs((Math.sin(i * 12.99 + k * 78.23 + 1) * 43758.5) % 1)) as [number, number],
}));
const trackstar: Program["run"] = (host, { t }) => {
  const seen = new Set<number>();
  const liked: number[] = [];
  let now = 5;
  let audio: AudioContext | null = null;
  host.innerHTML = `<div class="track"><div class="cover"><svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"></svg><p aria-live="polite"><b></b><span></span></p></div>
    <svg class="map" viewBox="-4 -4 108 108" role="img" aria-label="${t(["Carte des titres par énergie et humeur", "Map of tracks by energy and mood", "Mapa de canciones por energía y ánimo"])}"></svg></div>
    <div class="deck">${button(`data-swipe="0" aria-label="${t(["Je passe", "Skip", "Paso"])}"`, "X")}${button("data-listen", t(["Écouter", "Listen", "Escuchar"]))}${button(`data-swipe="1" aria-label="${t(["J'aime", "Like", "Me gusta"])}"`, `<svg width="28" height="24" viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>`)}</div>
    <p class="note">${t(["Titres et sons inventés. L'application réelle en contient environ 30 000.", "Made-up tracks and sounds. The real app holds about 30,000.", "Canciones y sonidos inventados. La aplicación real tiene unas 30 000."])}</p>`;
  const taste = () => [0, 1].map((k) => liked.reduce((sum, i) => sum + tracks[i].v[k], 0) / liked.length);
  const draw = (why: T) => {
    const [e, m] = tracks[now].v;
    $(host, ".cover svg").innerHTML = `<path fill="${m > 0.5 ? "#00f" : "#00001e"}" d="M0 0h12v12H0z"/><path fill="#fff" d="${mosaic(now, 0.25 + e * 0.5)}"/>`;
    $(host, ".cover b").textContent = tracks[now].name;
    $(host, ".cover span").textContent = t(why);
    const heart = liked.length ? taste().map((n) => n * 100) : null;
    $(host, ".map").innerHTML = `<path d="M0 0V100H100" fill="none" stroke="#00f"/>${tracks.map(({ v }, i) => `<rect x="${v[0] * 100 - 2}" y="${98 - v[1] * 100}" width="4" height="4" fill="${liked.includes(i) ? "#00f" : seen.has(i) ? "#d8d6ff" : "#fff"}" stroke="#00f"/>`).join("")}
      ${heart ? `<path stroke="#00f" stroke-dasharray="2 2" d="M${heart[0]} ${100 - heart[1]}L${e * 100} ${100 - m * 100}"/><path fill="#00001e" d="M${heart[0] - 4} ${100 - heart[1]}h8M${heart[0]} ${96 - heart[1]}v8" stroke="#00001e" stroke-width="2"/>` : ""}
      <rect x="${e * 100 - 4}" y="${96 - m * 100}" width="8" height="8" fill="none" stroke="#00001e" stroke-width="2"/>`;
  };
  draw(["Fais défiler pour que l'appli apprenne", "Swipe so the app can learn", "Desliza para que la app aprenda"]);
  onClick(host, "swipe", (value) => {
    seen.add(now);
    if (value === "1") liked.push(now);
    let left = tracks.map((_, i) => i).filter((i) => !seen.has(i));
    if (!left.length) {
      seen.clear();
      left = tracks.map((_, i) => i);
    }
    const discover = !liked.length || Math.random() < 0.2;
    if (discover) now = left[Math.floor(Math.random() * left.length)];
    else {
      const [e, m] = taste();
      const far = (i: number) => Math.hypot(tracks[i].v[0] - e, tracks[i].v[1] - m);
      now = left.reduce((best, i) => (far(i) < far(best) ? i : best));
    }
    draw(discover ? ["Découverte (20 %)", "Discovery (20%)", "Descubrimiento (20 %)"] : ["Proche de tes goûts (80 %)", "Close to your taste (80%)", "Cerca de tus gustos (80 %)"]);
  });
  onClick(host, "listen", () => {
    audio ??= new AudioContext();
    const [e, m] = tracks[now].v;
    const step = 0.36 - e * 0.22;
    const scale = m > 0.5 ? [0, 4, 7, 9, 12] : [0, 3, 5, 7, 10];
    for (let i = 0; i < 10; i++) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const at = audio.currentTime + i * step;
      osc.type = "square";
      osc.frequency.value = 196 * 2 ** (scale[(i * (now + 2) + (i >> 1)) % 5] / 12);
      gain.gain.setValueAtTime(0.05, at);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + step * 0.95);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + step);
    }
  });
  return () => void audio?.close();
};

/* ---------- ferrum-term : un terminal qui répond ---------- */
const terminal: Program["run"] = (host, { t, open }) => {
  host.innerHTML = `<div class="log" role="log"></div><form><label>ferrum C:\\ilyes&gt;&nbsp;<input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${t(["Commande", "Command", "Comando"])}"></label></form>`;
  const log = $(host, ".log");
  const input = $<HTMLInputElement>(host, "input");
  const past: string[] = [];
  let back = 0;
  const print = (text: string, name = "") => {
    const line = document.createElement("div");
    line.textContent = text;
    line.className = name;
    log.append(line);
    host.scrollTop = host.scrollHeight;
  };
  const listing = () => projects.map((p, i) => `${String(i + 1).padStart(2)}  ${t(p.name)}`).join("\n");
  const commands: Record<string, () => string | void> = {
    aide: () => t(["projets      la liste numérotée\nouvre 3      ouvre le projet 3\nparcours     mes expériences\noutils       ce que je sais utiliser\nsport        l'autre entraînement\ncontact      m'écrire\nclear        efface l'écran", "projects     numbered list\nopen 3       opens project 3\njobs         my experience\ntools        what I work with\nsport        the other training\ncontact      write to me\nclear        clears the screen", "proyectos    lista numerada\nabre 3       abre el proyecto 3\nempleos      mi experiencia\nherramientas lo que sé usar\nsport        el otro entrenamiento\ncontact      escribirme\nclear        borra la pantalla"]),
    projets: listing,
    parcours: () => jobs.map((j) => `${t(j.name)}  ${t(j.context)}`).join("\n"),
    outils: () => skills.map((s) => `${t(s.name)} : ${s.items.join(", ")}`).join("\n"),
    sport: () => t(["jujitsu, handball, foot, musculation\nerreur : jambes introuvables depuis la dernière séance", "jujitsu, handball, football, weights\nerror: legs not found since last session", "jujitsu, balonmano, fútbol, pesas\nerror: piernas no encontradas desde la última sesión"]),
    contact: () => open("contact"),
    clear: () => void (log.textContent = ""),
  };
  const alias: Record<string, string> = { help: "aide", ayuda: "aide", "?": "aide", ls: "projets", dir: "projets", projects: "projets", proyectos: "projets", jobs: "parcours", empleos: "parcours", tools: "outils", herramientas: "outils", cls: "clear" };
  print(t(["ferrum-term, version de poche. Tape « aide ».", "ferrum-term, pocket version. Type \"help\".", "ferrum-term, versión de bolsillo. Escribe «ayuda»."]), "hot");
  $(host, "form").addEventListener("submit", (e) => {
    e.preventDefault();
    const line = input.value.trim();
    input.value = "";
    print(`ferrum C:\\ilyes> ${line}`, "dim");
    if (!line) return;
    past.push(line);
    back = past.length;
    const [word, ...rest] = line.toLowerCase().split(/\s+/);
    if (["ouvre", "open", "abre"].includes(word)) {
      const wanted = rest.join(" ");
      const project = projects[Number(wanted) - 1] ?? projects.find((p) => p.id === wanted || t(p.name).toLowerCase() === wanted);
      return project ? open(project.id) : print(t(["Projet inconnu. « projets » donne les numéros.", "Unknown project. \"projects\" lists the numbers.", "Proyecto desconocido. «proyectos» da los números."]));
    }
    const name = alias[word] ?? word;
    const out = Object.hasOwn(commands, name) ? commands[name]() : `'${word}' ${t(["n'est pas reconnu. Tape « aide ».", "is not recognised. Type \"help\".", "no se reconoce. Escribe «ayuda»."])}`;
    if (out) print(out);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    back = Math.min(past.length, Math.max(0, back + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = past[back] ?? "";
  });
  host.addEventListener("click", () => getSelection()?.isCollapsed && input.focus({ preventScroll: true }));
};

/* ---------- AlternanceRadar : noter à nouveau selon le profil ---------- */
const wants = ["C#", "PHP", "Flutter", "Python", "Cloud"];
const offers = [
  ["A", "C#", "Cloud"], ["B", "PHP"], ["C", "Flutter", "Cloud"], ["D", "Python"], ["E", "C#", "PHP"], ["F", "Python", "Cloud"], ["G", "Flutter"], ["H", "C#"], ["C", "Flutter", "Cloud"], ["I", "PHP", "Python"], ["A", "C#", "Cloud"], ["J", "Cloud"],
].map(([name, ...tags], i) => ({ name, tags, angle: i * 2.4 + 0.5 }));
const radar: Program["run"] = (host, { t }) => {
  const mine = new Set(["C#", "Flutter"]);
  let unique = false;
  host.innerHTML = `<div class="radar"><canvas width="300" height="300" aria-hidden="true"></canvas><div><p>${t(["Ton profil", "Your profile", "Tu perfil"])}</p><div class="palette">${wants.map((w) => `<button type="button" data-want="${w}" aria-pressed="${mine.has(w)}">${w}</button>`).join("")}</div><ol></ol></div></div>
    <p class="actions">${button("data-unique", t(["Retirer les doublons", "Remove duplicates", "Quitar duplicados"]))}</p>
    <p class="note">${t(["Offres inventées. Plus l'offre te ressemble, plus elle est près du centre.", "Made-up offers. The better the match, the closer to the centre.", "Ofertas inventadas. Cuanto más encaja, más cerca del centro."])}</p>`;
  const g = $<HTMLCanvasElement>(host, "canvas").getContext("2d")!;
  const score = (tags: string[]) => Math.round((tags.filter((x) => mine.has(x)).length / Math.max(1, Math.min(2, mine.size))) * 80 + 20 - (tags.length - tags.filter((x) => mine.has(x)).length) * 10);
  const kept = () => offers.filter((o, i) => !unique || offers.findIndex((p) => p.name === o.name) === i);
  const spots = new Map(offers.map((o) => [o, 100]));
  const rank = () => {
    const best = [...kept()].sort((a, b) => score(b.tags) - score(a.tags));
    $(host, "ol").innerHTML = best.slice(0, 5).map((o) => `<li><b>${score(o.tags)}</b> ${t(["Entreprise", "Company", "Empresa"])} ${o.name}, ${o.tags.join(" + ")}</li>`).join("");
  };
  let sweep = 0;
  let frame = 0;
  const draw = () => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, 300, 300);
    g.strokeStyle = "#2a28e6";
    for (const r of [45, 90, 140]) {
      g.beginPath();
      g.arc(150, 150, r, 0, 7);
      g.stroke();
    }
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(130,128,255,${(26 - i) / 40})`;
      g.beginPath();
      g.moveTo(150, 150);
      g.lineTo(150 + Math.cos(sweep - i * 0.02) * 140, 150 + Math.sin(sweep - i * 0.02) * 140);
      g.stroke();
    }
    for (const o of kept()) {
      const goal = 135 - score(o.tags) * 1.2;
      const r = calm ? goal : spots.get(o)! + (goal - spots.get(o)!) * 0.08;
      spots.set(o, r);
      const lit = (((sweep - o.angle) % 6.2832) + 6.2832) % 6.2832 < 0.9;
      const [x, y] = [Math.round(150 + Math.cos(o.angle) * r), Math.round(150 + Math.sin(o.angle) * r)];
      g.fillStyle = lit || calm ? "#fff" : "#8280ff";
      g.fillRect(x - 4, y - 4, 8, 8);
      g.font = "12px Silkscreen";
      g.fillText(o.name, x + 8, y + 5);
    }
    sweep += 0.025;
    if (!calm) frame = requestAnimationFrame(draw);
  };
  rank();
  draw();
  if (calm) void document.fonts.load("12px Silkscreen").then(draw);
  const refresh = () => {
    rank();
    if (calm) draw();
  };
  onClick(host, "want", (value, el) => {
    if (!mine.delete(value)) mine.add(value);
    el.setAttribute("aria-pressed", String(mine.has(value)));
    refresh();
  });
  onClick(host, "unique", (_, el) => {
    unique = true;
    el.outerHTML = `<b>${t(["2 doublons retirés", "2 duplicates removed", "2 duplicados eliminados"])}</b>`;
    refresh();
  });
  return () => cancelAnimationFrame(frame);
};

/* ---------- NetBouquet : une boutique qu'on peut attaquer ---------- */
const flower = [".##.##.", "#######", "###.###", ".##.##.", "...#...", "..##...", "...##..", "...#..."];
const leaf = ["...#...", ".#.#.#.", ".#####.", "..###..", "...#...", ".#####.", ".#####.", "..###.."];
// Catalogue et prix repris de database/02-seed.sql.
const goods: [T, number, string[], number][] = [
  [["Bouquet jaune", "Yellow bouquet", "Ramo amarillo"], 24.9, flower, 3],
  [["Bouquet mixte", "Mixed bouquet", "Ramo variado"], 29.5, flower, 4],
  [["Bouquet prune", "Plum bouquet", "Ramo ciruela"], 32, flower, 5],
  [["Ficus", "Ficus", "Ficus"], 45, leaf, 1],
  [["Plante fleurie", "Flowering plant", "Planta con flores"], 38, leaf, 2],
  [["Composition mixte", "Mixed arrangement", "Composición mixta"], 52, leaf, 3],
];
const bouquet: Program["run"] = (host, { t }) => {
  const cart = new Map<number, number>();
  const attack = "' OR 1=1 --";
  const euro = (n: number) => `${n.toFixed(2).replace(".", ",")}\u00a0€`;
  const art = (rows: string[], n: number) => Array.from({ length: n }, (_, i) => `<path transform="translate(${i * (28 / n)} ${(i % 2) * 4})" d="${pixels(rows, 1.6)}"/>`).join("");
  host.innerHTML = `<form class="find"><label>${t(["Chercher", "Search", "Buscar"])} <input name="q" autocomplete="off"></label>${button("data-attack", t(["Tenter une injection SQL", "Try an SQL injection", "Probar una inyección SQL"]))}</form><p class="verdict" aria-live="polite"></p>
    <div class="shop"><div class="shelf"></div><aside class="receipt" aria-live="polite"></aside></div>`;
  const input = $<HTMLInputElement>(host, "input");
  const show = () => {
    const q = input.value.trim().toLowerCase();
    const found = goods.map((g, i) => [g, i] as const).filter(([g]) => t(g[0]).toLowerCase().includes(q));
    $(host, ".shelf").innerHTML = found.map(([[name, price, rows, n], i]) => `<button type="button" data-buy="${i}"><svg viewBox="0 0 40 18" shape-rendering="crispEdges" aria-hidden="true">${art(rows, n)}</svg>${t(name)}<b>${euro(price)}</b></button>`).join("");
    $(host, ".verdict").textContent = q === attack.toLowerCase()
      ? t(["0 résultat. La requête est préparée : l'attaque est lue comme un simple nom de fleur. L'ancienne version l'aurait exécutée.", "0 results. The query is prepared, so the attack is read as a plain flower name. The old version would have run it.", "0 resultados. La consulta está preparada: el ataque se lee como un simple nombre de flor. La versión antigua lo habría ejecutado."])
      : found.length ? "" : t(["Aucune fleur à ce nom", "No flower by that name", "Ninguna flor con ese nombre"]);
  };
  const receipt = () => {
    const lines = [...cart].map(([i, n]) => `<li>${n} x ${t(goods[i][0])}<b>${euro(goods[i][1] * n)}</b></li>`).join("");
    const total = [...cart].reduce((sum, [i, n]) => sum + goods[i][1] * n, 0);
    $(host, ".receipt").innerHTML = `<p>NETBOUQUET</p><ul>${lines}</ul><p>TOTAL <b>${euro(total)}</b></p>`;
  };
  show();
  receipt();
  $(host, "form").addEventListener("submit", (e) => {
    e.preventDefault();
    e.stopPropagation();
    show();
  });
  input.addEventListener("input", show);
  onClick(host, "attack", () => {
    input.value = attack;
    show();
  });
  onClick(host, "buy", (value) => {
    cart.set(Number(value), (cart.get(Number(value)) ?? 0) + 1);
    receipt();
  });
};

/* ---------- Voronoï : le vrai calcul, en trames ---------- */
const voronoi: Program["run"] = (host, { t }) => {
  const [w, h] = [180, 110];
  let points: [number, number][] = [];
  let city = false;
  let held = -1;
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  host.innerHTML = `<canvas width="${w}" height="${h}" role="img" aria-label="${t(["Diagramme de Voronoï", "Voronoi diagram", "Diagrama de Voronoi"])}"></canvas>
    <p class="actions">${button("data-again", t(["Au hasard", "Random", "Al azar"]))}${button("data-city", t(["Distance de ville", "City distance", "Distancia de ciudad"]))}<output></output></p>
    <p class="note">${t(["Clique pour ajouter un point, tire un point pour le déplacer.", "Click to add a point, drag a point to move it.", "Haz clic para añadir un punto, arrastra uno para moverlo."])}</p>`;
  const canvas = $<HTMLCanvasElement>(host, "canvas");
  const g = canvas.getContext("2d")!;
  const image = g.createImageData(w, h);
  const draw = () => {
    const start = performance.now();
    const owner = new Uint8Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let best = Infinity;
        for (let i = 0; i < points.length; i++) {
          const dx = Math.abs(x - points[i][0]);
          const dy = Math.abs(y - points[i][1]);
          const d = city ? dx + dy : dx * dx + dy * dy;
          if (d < best) {
            best = d;
            owner[y * w + x] = i;
          }
        }
      }
    const time = performance.now() - start;
    for (let i = 0; i < w * h; i++) {
      const edge = (i % w < w - 1 && owner[i] !== owner[i + 1]) || owner[i] !== (owner[i + w] ?? owner[i]);
      const on = !edge && bayer[(Math.floor(i / w) % 4) * 4 + ((i % w) % 4)] < (owner[i] * 5) % 14;
      image.data.set(edge ? [0, 0, 30, 255] : on ? [255, 255, 255, 255] : [0, 0, 255, 255], i * 4);
    }
    g.putImageData(image, 0, 0);
    for (const [x, y] of points) {
      g.fillStyle = "#00001e";
      g.fillRect(x - 2, y - 2, 5, 5);
      g.fillStyle = "#fff";
      g.fillRect(x - 1, y - 1, 3, 3);
    }
    $(host, "output").textContent = `${points.length} points, ${time.toFixed(1)} ms`;
  };
  const shuffle = () => {
    points = Array.from({ length: 14 }, () => [Math.floor(Math.random() * w), Math.floor(Math.random() * h)]);
    draw();
  };
  const at = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [Math.floor(((e.clientX - r.left) / r.width) * w), Math.floor(((e.clientY - r.top) / r.height) * h)];
  };
  canvas.addEventListener("pointerdown", (e) => {
    const p = at(e);
    held = points.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 6);
    // shortcut : 60 points au plus, passer à l'algorithme de Fortune au-delà.
    if (held < 0 && points.length < 60) held = points.push(p) - 1;
    canvas.setPointerCapture(e.pointerId);
    draw();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (held < 0) return;
    points[held] = at(e);
    draw();
  });
  canvas.addEventListener("lostpointercapture", () => (held = -1));
  onClick(host, "again", shuffle);
  onClick(host, "city", (_, el) => {
    city = !city;
    el.setAttribute("aria-pressed", String(city));
    draw();
  });
  shuffle();
};

/* ---------- Gestionnaire de chantiers : le réseau tombe, rien ne ment ---------- */
const states: T[] = [["Prévu", "Planned", "Previsto"], ["En cours", "In progress", "En curso"], ["Terminé", "Done", "Terminado"]];
const sites: Program["run"] = (host, { t }) => {
  const list = [["Façade rue Haute", 1], ["Toiture du gymnase", 0], ["Pont du canal", 1]].map(([name, state]) => ({ name: name as string, state: state as number }));
  let online = true;
  const timers = new Set<number>();
  host.innerHTML = `<div class="net">${button("data-net", "")}</div><ul class="sites">${list.map((s, i) => `<li><span>${s.name}</span><span class="scaffold" aria-hidden="true"></span><button type="button" class="btn" data-site="${i}"></button></li>`).join("")}</ul><p class="verdict" aria-live="polite">${t(["Change un statut, puis coupe le réseau et recommence.", "Change a status, then cut the network and try again.", "Cambia un estado, corta la red y vuelve a probar."])}</p>`;
  const show = () => {
    $(host, "[data-net]").textContent = online ? t(["Couper le réseau", "Cut the network", "Cortar la red"]) : t(["Rétablir le réseau", "Restore the network", "Restablecer la red"]);
    list.forEach((s, i) => {
      const el = $(host, `[data-site="${i}"]`);
      el.textContent = t(states[s.state]);
      ($(el.parentElement!, ".scaffold")).style.setProperty("--built", String((s.state + 1) / 3));
    });
  };
  show();
  onClick(host, "net", () => {
    online = !online;
    show();
  });
  onClick(host, "site", (value, el) => {
    const site = list[Number(value)];
    const button = el as HTMLButtonElement;
    // Comme dans le projet : le statut ne bouge qu'après la réponse du serveur.
    button.disabled = true;
    button.textContent = "...";
    timers.add(window.setTimeout(() => {
      button.disabled = false;
      if (online) site.state = (site.state + 1) % 3;
      show();
      $(host, ".verdict").textContent = online ? t(["Enregistré, sans recharger la page.", "Saved, without reloading the page.", "Guardado, sin recargar la página."]) : t(["Hors ligne : rien n'est enregistré, donc le statut n'a pas bougé.", "Offline: nothing was saved, so the status did not move.", "Sin conexión: no se guardó nada, así que el estado no cambió."]);
    }, 700));
  });
  return () => timers.forEach(clearTimeout);
};

const slider = (name: string, label: string, min: number, max: number, step: number, value: number) => `<label class="slide"><span>${label} <output></output></span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

/* ---------- arXiv LLM Insights : trois analyses en parallèle, reprise sur 429 ---------- */
// {problème} et [solution] sont repérés dans le résumé.
const abstracts: { title: T; text: T; words: T; theme: T }[] = [
  {
    title: ["Antennes 6G économes la nuit", "Night-saving 6G antennas", "Antenas 6G que ahorran de noche"],
    text: ["Les réseaux 6G multiplient les petites antennes. {La nuit, elles consomment autant qu'en plein jour alors que presque personne ne les utilise.} [Nous proposons un modèle qui prévoit le trafic et endort les antennes inutiles.]", "6G networks rely on many small antennas. {At night they use as much power as in the daytime, though almost nobody is connected.} [We propose a model that predicts traffic and puts idle antennas to sleep.]", "Las redes 6G multiplican las antenas pequeñas. {De noche consumen tanto como de día, aunque casi nadie las usa.} [Proponemos un modelo que prevé el tráfico y duerme las antenas inútiles.]"],
    words: ["6G, énergie, prévision", "6G, energy, forecasting", "6G, energía, previsión"], theme: ["Énergie", "Energy", "Energía"],
  },
  {
    title: ["Relais satellite en montagne", "Satellite relays in the mountains", "Relés satelitales en la montaña"],
    text: ["Les satellites bas couvrent les zones sans antenne. {En montagne, le relief coupe le signal plusieurs fois par minute.} [Nous choisissons le satellite suivant à partir de la carte du relief, avant la coupure.]", "Low satellites cover areas without antennas. {In the mountains, the terrain cuts the signal several times a minute.} [We pick the next satellite from the terrain map, before the cut happens.]", "Los satélites bajos cubren zonas sin antena. {En la montaña, el relieve corta la señal varias veces por minuto.} [Elegimos el satélite siguiente con el mapa del relieve, antes del corte.]"],
    words: ["satellite, relief, relais", "satellite, terrain, handover", "satélite, relieve, relé"], theme: ["Couverture", "Coverage", "Cobertura"],
  },
  {
    title: ["Repérer un brouilleur radio", "Spotting a radio jammer", "Detectar un inhibidor de radio"],
    text: ["Un brouilleur peut bloquer une cellule entière. {Les méthodes actuelles le confondent souvent avec une simple panne.} [Nous comparons le bruit reçu par trois antennes voisines pour faire la différence.]", "A jammer can block a whole cell. {Current methods often mistake it for a plain breakdown.} [We compare the noise received by three nearby antennas to tell them apart.]", "Un inhibidor puede bloquear una celda entera. {Los métodos actuales lo confunden a menudo con una simple avería.} [Comparamos el ruido recibido por tres antenas vecinas para distinguirlos.]"],
    words: ["brouillage, sécurité, bruit", "jamming, security, noise", "interferencia, seguridad, ruido"], theme: ["Sécurité", "Security", "Seguridad"],
  },
];
const arxiv: Program["run"] = (host, { t }) => {
  const done = [0, 0, 0];
  let at = 0;
  let timer = 0;
  let wait = 0;
  host.innerHTML = `<div class="actions">${button("data-analyse", t(["Analyser les 3 articles", "Analyse all 3 papers", "Analizar los 3 artículos"]))}<span class="verdict" aria-live="polite"></span></div>
    <div class="papers">${abstracts.map((a, i) => `<button type="button" data-paper="${i}"><b>${t(a.title)}</b><i></i></button>`).join("")}</div>
    <div class="reading"></div>
    <p class="note">${t(["Articles inventés, analyses écrites à l'avance. La vraie appli interroge arXiv et Llama 3.3.", "Made-up papers, analyses written in advance. The real app queries arXiv and Llama 3.3.", "Artículos inventados, análisis escritos de antemano. La app real consulta arXiv y Llama 3.3."])}</p>`;
  const verdict = $(host, ".verdict");
  const show = () => {
    const { text, words, theme } = abstracts[at];
    const ready = done[at] >= 100;
    const mark = (name: string) => (ready ? `<mark class="${name}">$1</mark>` : "$1");
    $(host, ".reading").innerHTML = `<p>${t(text).replace(/\{(.+?)\}/, mark("problem")).replace(/\[(.+?)\]/, mark("solution"))}</p>
      <dl>${ready ? `<dt class="problem">${t(["Problème", "Problem", "Problema"])}</dt><dt class="solution">${t(["Solution", "Solution", "Solución"])}</dt><dd>${t(["Thème", "Theme", "Tema"])} : ${t(theme)}</dd><dd>${t(["Mots-clés", "Keywords", "Palabras clave"])} : ${t(words)}</dd>` : `<dd>${t(["Pas encore analysé", "Not analysed yet", "Aún sin analizar"])}</dd>`}</dl>`;
    host.querySelectorAll<HTMLElement>("[data-paper]").forEach((el, i) => {
      el.setAttribute("aria-pressed", String(i === at));
      $(el, "i").style.width = `${Math.min(100, done[i])}%`;
    });
  };
  const step = () => {
    done.forEach((_, i) => {
      if (i === 1 && done[1] >= 45 && wait < 14) {
        if (!wait++) verdict.textContent = t(["Erreur 429 : trop de demandes. Nouvel essai tout seul.", "Error 429: too many requests. Retrying on its own.", "Error 429: demasiadas peticiones. Reintenta solo."]);
      } else done[i] += 5 - i;
    });
    if (done.every((n) => n >= 100)) {
      clearInterval(timer);
      verdict.textContent = t(["3 analyses sur 3, malgré l'erreur 429", "3 analyses out of 3, despite the 429 error", "3 análisis de 3, pese al error 429"]);
    }
    show();
  };
  show();
  onClick(host, "analyse", (_, el) => {
    (el as HTMLButtonElement).disabled = true;
    timer = window.setInterval(step, 110);
  });
  onClick(host, "paper", (value) => {
    at = Number(value);
    show();
  });
  return () => clearInterval(timer);
};

/* ---------- Bot Instagram : mode d'essai, limites par jour, historique ---------- */
const instagram: Program["run"] = (host, { t }) => {
  const limits = { like: 5, comment: 2 };
  // Numéros de comptes inventés ; ceux qui reviennent servent à montrer l'historique.
  const feed = [1, 2, 3, 1, 4, 5, 3, 6, 7, 8, 2, 9];
  const seen = new Set<number>();
  const used = { like: 0, comment: 0 };
  let dry = true;
  let at = 0;
  let timer = 0;
  host.innerHTML = `<div class="bot"><div class="phone"><svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"></svg><b></b></div><div>
    <div class="deck">${button("data-run", "")}${button('data-dry aria-pressed="true"', t(["Mode essai", "Dry run", "Modo prueba"]))}</div>
    <dl class="bars"><dt>${t(["J'aime", "Likes", "Me gusta"])}</dt><dd><i></i><b></b></dd><dt>${t(["Commentaires", "Comments", "Comentarios"])}</dt><dd><i></i><b></b></dd></dl><pre class="log" aria-live="polite"></pre></div></div>
    <p class="note">${t(["Comptes et limites inventés pour la démo. Rien n'est envoyé.", "Accounts and limits made up for the demo. Nothing is sent.", "Cuentas y límites inventados para la demo. No se envía nada."])}</p>`;
  const log = $(host, ".log");
  const say = (line: string) => (log.textContent = [...log.textContent!.split("\n"), line].slice(-6).join("\n").trim());
  const show = () => {
    const id = feed[at % feed.length];
    $(host, ".phone svg").innerHTML = `<path fill="${id % 2 ? "#00f" : "#00001e"}" d="M0 0h12v12H0z"/><path fill="#fff" d="${mosaic(id, 0.45)}"/>`;
    $(host, ".phone b").textContent = `${t(["compte", "account", "cuenta"])}_0${id}`;
    $(host, "[data-run]").textContent = timer ? t(["Arrêter", "Stop", "Parar"]) : t(["Lancer le bot", "Start the bot", "Iniciar el bot"]);
    (["like", "comment"] as const).forEach((kind, i) => {
      const dd = host.querySelectorAll<HTMLElement>(".bars dd")[i];
      $(dd, "i").style.width = `${(used[kind] / limits[kind]) * 70}%`;
      $(dd, "b").textContent = `${used[kind]}/${limits[kind]}`;
    });
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
  };
  const step = () => {
    at++;
    const id = feed[at % feed.length];
    const kind = at % 3 === 2 ? "comment" : "like";
    const name = kind === "like" ? t(["j'aime", "like", "me gusta"]) : t(["commentaire", "comment", "comentario"]);
    if (dry) say(`0${id} ${name} : ${t(["simulé", "simulated", "simulado"])}`);
    else if (seen.has(id)) say(`0${id} ${t(["déjà vu, je passe", "already seen, skipping", "ya visto, lo salto"])}`);
    else if (used[kind] >= limits[kind]) say(`0${id} ${name} : ${t(["limite du jour atteinte", "daily limit reached", "límite diario alcanzado"])}`);
    else {
      seen.add(id);
      used[kind]++;
      say(`0${id} ${name} : OK`);
    }
    if (!dry && seen.size === 7) {
      stop();
      say(t(["Limites atteintes, fin de journée", "Limits reached, done for today", "Límites alcanzados, fin del día"]));
    }
    show();
  };
  at = -1 + feed.length;
  show();
  onClick(host, "run", () => {
    if (timer) stop();
    else {
      if (seen.size === 7) {
        seen.clear();
        used.like = used.comment = 0;
      }
      timer = window.setInterval(step, 800);
    }
    show();
  });
  onClick(host, "dry", (_, el) => {
    dry = !dry;
    el.setAttribute("aria-pressed", String(dry));
  });
  return stop;
};

/* ---------- Commandes WPF : la vue suit le modèle, la facture se calcule ---------- */
const joinery: [T, number, number][] = [[["Fenêtre", "Window", "Ventana"], 90, 210], [["Porte", "Door", "Puerta"], 240, 260], [["Volet", "Shutter", "Persiana"], 60, 120]];
const orderStates: T[] = [["Devis", "Quote", "Presupuesto"], ["En production", "In production", "En producción"], ["Terminé", "Done", "Terminado"]];
const wpf: Program["run"] = (host, { t }) => {
  const orders: { kind: number; w: number; h: number; price: number; state: number }[] = [];
  let kind = 0;
  const euro = (n: number) => `${n.toFixed(2).replace(".", ",")}\u00a0€`;
  host.innerHTML = `<div class="order"><svg viewBox="0 0 230 240" shape-rendering="crispEdges" aria-hidden="true"></svg><div><div class="palette">${joinery.map(([name], i) => `<button type="button" data-kind="${i}">${t(name)}</button>`).join("")}</div>
    ${slider("w", t(["Largeur", "Width", "Ancho"]), 400, 2000, 50, 1200)}${slider("h", t(["Hauteur", "Height", "Alto"]), 400, 2200, 50, 1400)}
    <p class="big price" aria-live="polite"></p>${button("data-save", t(["Enregistrer la commande", "Save the order", "Guardar el pedido"]))}</div></div>
    <p class="totals"></p><div class="orders"></div><div class="invoice" aria-live="polite"></div>
    <p class="note">${t(["Prix inventés.", "Made-up prices.", "Precios inventados."])}</p>`;
  const size = (name: string) => Number($<HTMLInputElement>(host, `[name="${name}"]`).value);
  const price = () => joinery[kind][1] + (size("w") * size("h") * joinery[kind][2]) / 1e6;
  const draw = () => {
    const [w, h] = [size("w") / 10, size("h") / 10];
    const [x, y] = [Math.round(115 - w / 2), 230 - h];
    const box = (a: number, b: number, c: number, d: number, fill: string) => `<path fill="${fill}" d="M${a} ${b}h${Math.max(0, c)}v${Math.max(0, d)}h-${Math.max(0, c)}z"/>`;
    const inside = [
      box(x + 6, y + 6, w / 2 - 9, h - 12, "#00f") + box(x + w / 2 + 3, y + 6, w / 2 - 9, h - 12, "#00f") + box(x + w / 2 - 8, y + h / 2 - 6, 4, 12, "#00001e"),
      box(x + 6, y + 6, w - 12, h * 0.4, "#00f") + box(x + w - 16, y + h * 0.55, 6, 12, "#00001e"),
      Array.from({ length: Math.floor((h - 8) / 8) }, (_, i) => box(x + 5, y + 6 + i * 8, w - 10, 3, "#00f")).join(""),
    ][kind];
    $(host, ".order svg").innerHTML = `${box(0, 230, 230, 4, "#fff")}${box(x, y, w, h, "#fff")}${inside}`;
    host.querySelectorAll<HTMLElement>("[data-kind]").forEach((el, i) => el.setAttribute("aria-pressed", String(i === kind)));
    host.querySelectorAll(".slide").forEach((el) => ($(el, "output").textContent = `${$<HTMLInputElement>(el, "input").value} mm`));
    $(host, ".price").textContent = euro(price());
  };
  const ref = (i: number) => `CMD_00${i + 1}`;
  const list = () => {
    $(host, ".totals").innerHTML = `${t(["Commandes", "Orders", "Pedidos"])} <b>${orders.length}</b> ${t(["Chiffre d'affaires HT", "Revenue excl. tax", "Facturación sin IVA"])} <b>${euro(orders.reduce((sum, o) => sum + o.price, 0))}</b>`;
    $(host, ".orders").innerHTML = orders.map((o, i) => `<div><span>${ref(i)} ${t(joinery[o.kind][0])}</span>${button(`data-state="${i}"`, t(orderStates[o.state]))}${button(`data-invoice="${i}"`, t(["Facture", "Invoice", "Factura"]))}</div>`).join("");
  };
  draw();
  list();
  host.addEventListener("input", draw);
  onClick(host, "kind", (value) => {
    kind = Number(value);
    draw();
  });
  onClick(host, "save", (_, el) => {
    orders.push({ kind, w: size("w"), h: size("h"), price: price(), state: 0 });
    (el as HTMLButtonElement).disabled = orders.length === 4;
    list();
  });
  onClick(host, "state", (value) => {
    const order = orders[Number(value)];
    order.state = (order.state + 1) % 3;
    list();
  });
  onClick(host, "invoice", (value) => {
    const o = orders[Number(value)];
    $(host, ".invoice").innerHTML = `<div class="receipt"><p>${t(["FACTURE", "INVOICE", "FACTURA"])} ${ref(Number(value))}</p><p>${t(joinery[o.kind][0])} ${o.w} x ${o.h} mm</p><p>${t(["HT", "Excl. tax", "Sin IVA"])} <b>${euro(o.price)}</b></p><p>${t(["TVA 20 %", "VAT 20%", "IVA 20 %"])} <b>${euro(o.price * 0.2)}</b></p><p>${t(["TOTAL TTC", "TOTAL", "TOTAL"])} <b>${euro(o.price * 1.2)}</b></p></div>`;
    $(host, ".invoice").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  });
};

/* ---------- Arboretum : planter, et des statistiques justes même quand le parc est vide ---------- */
const species: [string, string[]][] = [
  ["Quercus robur", ["..###..", ".#####.", "#######", "#######", ".#####.", "...#...", "...#..."]],
  ["Quercus suber", [".##.##.", "#######", "#######", ".##.##.", "...#...", "...#...", "..###.."]],
  ["Acer palmatum", ["#..#..#", ".#####.", "#######", ".#####.", "#..#..#", "...#...", "...#..."]],
  ["Ginkgo biloba", ["...#...", "..###..", "..###..", ".#####.", ".#####.", "...#...", "...#..."]],
];
const arboretum: Program["run"] = (host, { t }) => {
  const year = new Date().getFullYear();
  const plots: ({ kind: number; planted: number } | null)[] = Array(18).fill(null);
  plots[1] = { kind: 0, planted: year - 60 };
  plots[8] = { kind: 2, planted: year - 12 };
  let kind = 0;
  host.innerHTML = `<div class="palette">${species.map(([name], i) => `<button type="button" data-species="${i}">${name}</button>`).join("")}</div>
    ${slider("planted", t(["Planté en", "Planted in", "Plantado en"]), year - 80, year, 1, year - 20)}
    <div class="zones">${["A", "B", "C"].map((zone, z) => `<div><b>Zone ${zone}</b>${Array.from({ length: 6 }, (_, i) => `<button type="button" data-plot="${z * 6 + i}"></button>`).join("")}</div>`).join("")}</div>
    <dl class="stats" aria-live="polite"></dl>
    <p class="note">${t(["Clique sur une case pour planter, sur un arbre pour l'enlever.", "Click a plot to plant, click a tree to remove it.", "Haz clic en una casilla para plantar, en un árbol para quitarlo."])}</p>`;
  const planted = $<HTMLInputElement>(host, "input");
  const show = () => {
    $(host, ".slide output").textContent = planted.value;
    host.querySelectorAll<HTMLElement>("[data-species]").forEach((el, i) => el.setAttribute("aria-pressed", String(i === kind)));
    host.querySelectorAll<HTMLElement>("[data-plot]").forEach((el, i) => {
      const tree = plots[i];
      const grown = tree ? 0.35 + Math.min(1, (year - tree.planted) / 60) * 0.65 : 0;
      el.innerHTML = tree ? `<svg viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true" style="width:${grown * 100}%"><path d="${pixels(species[tree.kind][1], 1)}"/></svg>` : "";
      el.setAttribute("aria-label", tree ? `${species[tree.kind][0]}, ${tree.planted}` : `${t(["Case vide", "Empty plot", "Casilla vacía"])} ${i + 1}`);
    });
    const trees = plots.filter((p) => p !== null);
    const genera = [...new Set(trees.map((p) => species[p.kind][0].split(" ")[0]))].sort();
    const age = trees.reduce((sum, p) => sum + year - p.planted, 0) / trees.length;
    const line = (name: T, value: string | number) => `<dt>${t(name)}</dt><dd>${value}</dd>`;
    $(host, ".stats").innerHTML = line(["Arbres", "Trees", "Árboles"], trees.length)
      + line(["Âge moyen", "Average age", "Edad media"], trees.length ? `${age.toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1 })} ${t(["ans", "years", "años"])}` : t(["parc vide, pas de moyenne", "empty park, no average", "parque vacío, sin media"]))
      + line(["Plantés cette année", "Planted this year", "Plantados este año"], trees.filter((p) => p.planted === year).length)
      + line(["Genres", "Genera", "Géneros"], genera.join(", ") || "0");
  };
  show();
  planted.addEventListener("input", show);
  onClick(host, "species", (value) => {
    kind = Number(value);
    show();
  });
  onClick(host, "plot", (value) => {
    const i = Number(value);
    plots[i] = plots[i] ? null : { kind, planted: Number(planted.value) };
    show();
  });
};

/* ---------- L'Avent-ure Anime : seules les cases du jour s'ouvrent, le reste est chiffré ---------- */
const sounds: [string, T][] = [
  ["DOKAN", ["une explosion", "an explosion", "una explosión"]], ["PIKA", ["un éclair de lumière", "a flash of light", "un destello"]],
  ["DOKI DOKI", ["le cœur qui bat", "a beating heart", "el corazón que late"]], ["ZAWA ZAWA", ["une foule qui murmure", "a murmuring crowd", "una multitud que murmura"]],
  ["SHIIN", ["le silence total", "total silence", "el silencio total"]], ["GOGOGO", ["une menace qui gronde", "a rumbling threat", "una amenaza que ruge"]],
  ["KIRA KIRA", ["ça brille", "sparkling", "algo que brilla"]], ["BATAN", ["une porte qui claque", "a slamming door", "un portazo"]],
  ["JII", ["un regard fixe", "a hard stare", "una mirada fija"]], ["PAKU", ["une bouchée", "a bite", "un bocado"]],
  ["ZUBA", ["un coup de sabre", "a sword slash", "un corte de espada"]], ["NIKO", ["un sourire", "a smile", "una sonrisa"]],
  ["BIRI BIRI", ["de l'électricité", "electricity", "electricidad"]], ["ZAA", ["une grosse pluie", "heavy rain", "lluvia fuerte"]],
  ["GUU", ["un ventre qui a faim", "a hungry stomach", "un estómago con hambre"]], ["FUWA FUWA", ["léger et moelleux", "light and fluffy", "ligero y esponjoso"]],
  ["WAN", ["un chien qui aboie", "a barking dog", "un perro que ladra"]], ["NYA", ["un chat qui miaule", "a meowing cat", "un gato que maúlla"]],
  ["GACHA", ["une poignée qui tourne", "a turning handle", "un picaporte que gira"]], ["POTA", ["une goutte qui tombe", "a falling drop", "una gota que cae"]],
  ["GOKU", ["une gorgée avalée", "a gulp", "un trago"]], ["KURU", ["un demi-tour", "a quick turn", "una media vuelta"]],
  ["SUYA", ["un sommeil paisible", "peaceful sleep", "un sueño tranquilo"]], ["PACHI PACHI", ["des applaudissements", "clapping", "aplausos"]],
];
const advent: Program["run"] = (host, { t }) => {
  const now = new Date();
  host.innerHTML = `${slider("day", t(["Nous sommes le", "Today is", "Hoy es"]), 1, 24, 1, now.getMonth() === 11 ? Math.min(24, now.getDate()) : 12)}
    <div class="calendar"><div class="doors">${sounds.map((_, i) => `<button type="button" data-door="${i}">${i + 1}</button>`).join("")}</div><div class="panel" aria-live="polite"></div></div>
    <p class="note">${t(["Bruitages de manga pour la démo. Le vrai calendrier cache un anime par case.", "Manga sound effects for the demo. The real calendar hides one anime per box.", "Onomatopeyas de manga para la demo. El calendario real esconde un anime por casilla."])}</p>`;
  const day = $<HTMLInputElement>(host, "input");
  const panel = $(host, ".panel");
  const date = (n: number) => t([`${n} décembre`, `${n} December`, `${n} de diciembre`]);
  let asked = 0;
  const show = () => {
    $(host, ".slide output").textContent = date(Number(day.value));
    host.querySelectorAll("[data-door]").forEach((el, i) => el.classList.toggle("opened", i < Number(day.value)));
  };
  const look = async (i: number) => {
    const turn = ++asked;
    const [sound, meaning] = sounds[i];
    if (i < Number(day.value)) {
      panel.className = "panel burst";
      panel.innerHTML = `<b>${sound}</b><span>${t(meaning)}</span>`;
      return;
    }
    const secret = await seal(`${sound} ${t(meaning)}`);
    if (turn !== asked) return;
    panel.className = "panel";
    panel.innerHTML = `<span>${t(["Fermée jusqu'au", "Closed until", "Cerrada hasta el"])} ${date(i + 1)}. ${t(["Dans le code, on ne lit que ça :", "In the code, this is all you can read:", "En el código solo se lee esto:"])}</span><code class="cipher">${secret}</code>`;
  };
  show();
  look(Number(day.value) - 1);
  day.addEventListener("input", () => {
    show();
    look(Number(day.value) - 1);
  });
  onClick(host, "door", (value) => void look(Number(value)));
};

/* ---------- Anime Matcher : TF-IDF et similarité cosinus, comme dans recommender.py ---------- */
const shows: [T, string[]][] = [
  [["Le Dernier Train de mai", "The Last Train in May", "El último tren de mayo"], ["Romance", "Drama", "School"]],
  [["Café des chats perdus", "Lost Cats Café", "Café de los gatos perdidos"], ["Romance", "Comedy", "Slice of Life"]],
  [["La Sorcière du 3e B", "The Witch of Class 3B", "La bruja de 3.º B"], ["Romance", "School", "Magic"]],
  [["Passe décisive", "Final Pass", "Pase decisivo"], ["Romance", "Sports", "School"]],
  [["Un orage en ré mineur", "A Storm in D Minor", "Tormenta en re menor"], ["Romance", "Music", "Drama"]],
  [["Mon voisin est un renard", "My Neighbour Is a Fox", "Mi vecino es un zorro"], ["Romance", "Supernatural", "Comedy"]],
  [["Le Royaume sans hiver", "The Kingdom Without Winter", "El reino sin invierno"], ["Romance", "Fantasy", "Magic"]],
  [["Onze contre toi", "Eleven Against You", "Once contra ti"], ["Romance", "Sports", "Comedy"]],
  [["Lettres à la lune", "Letters to the Moon", "Cartas a la luna"], ["Romance", "Drama", "Supernatural"]],
  [["Trois accords et demi", "Three and a Half Chords", "Tres acordes y medio"], ["Romance", "Music", "School"]],
  [["Pluie sur Kyoto", "Rain over Kyoto", "Lluvia sobre Kioto"], ["Romance", "Slice of Life", "Drama"]],
  [["Le Chevalier maladroit", "The Clumsy Knight", "El caballero torpe"], ["Romance", "Fantasy", "Comedy"]],
];
const genres = [...new Set(shows.flatMap(([, g]) => g))];
// Comme scikit-learn : IDF lissé, puis vecteurs ramenés à une longueur de 1.
const vectors = shows.map(([, own]) => {
  const raw = genres.map((g) => (own.includes(g) ? Math.log((1 + shows.length) / (1 + shows.filter(([, o]) => o.includes(g)).length)) + 1 : 0));
  const length = Math.hypot(...raw);
  return raw.map((n) => n / length);
});
const matcher: Program["run"] = (host, { t }) => {
  const seen = new Set<number>();
  const liked: number[] = [];
  let now = 0;
  host.innerHTML = `<div class="match"><div><div class="card"></div><div class="deck">${button('data-vote="0"', t(["Pas pour moi", "Not for me", "No es para mí"]))}${button('data-vote="1"', t(["J'aime", "Like", "Me gusta"]))}</div></div>
    <div><p class="verdict" aria-live="polite"></p><dl class="bars"></dl></div></div>
    <p class="note">${t(["Titres inventés, vrai calcul : TF-IDF et similarité cosinus. L'appli choisit parmi 1 047 animes.", "Made-up titles, real maths: TF-IDF and cosine similarity. The app picks from 1,047 anime.", "Títulos inventados, cálculo real: TF-IDF y similitud coseno. La app elige entre 1 047 animes."])}</p>`;
  const show = () => {
    const taste = genres.map((_, k) => liked.reduce((sum, i) => sum + vectors[i][k], 0));
    const length = Math.hypot(...taste) || 1;
    const ranked = shows.map((_, i) => ({ i, score: vectors[i].reduce((sum, n, k) => sum + (n * taste[k]) / length, 0) })).filter(({ i }) => !seen.has(i)).sort((a, b) => b.score - a.score);
    if (ranked.length) now = ranked[0].i;
    $(host, ".card").innerHTML = ranked.length
      ? `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#00001e" d="M0 0h12v12H0z"/><path fill="#fff" d="${mosaic(now + 20, 0.5)}"/></svg><b>${t(shows[now][0])}</b><span>${shows[now][1].join(", ")}</span>`
      : button("data-again", t(["Recommencer", "Start again", "Empezar de nuevo"]));
    host.querySelectorAll<HTMLButtonElement>("[data-vote]").forEach((el) => (el.disabled = !ranked.length));
    $(host, ".verdict").textContent = !ranked.length ? t(["Tu as tout vu !", "You have seen them all!", "¡Los has visto todos!"]) : liked.length ? t(["Le plus proche de tes goûts :", "Closest to your taste:", "Lo más cercano a tus gustos:"]) : t(["Aime un titre pour lancer le calcul", "Like a title to start the maths", "Marca un título para empezar el cálculo"]);
    $(host, ".bars").innerHTML = liked.length ? ranked.slice(0, 4).map(({ i, score }) => `<dt>${t(shows[i][0])}</dt><dd><i style="width:${score * 60}%"></i><b>${Math.round(score * 100)} %</b></dd>`).join("") : "";
  };
  show();
  onClick(host, "vote", (value) => {
    seen.add(now);
    if (value === "1") liked.push(now);
    show();
  });
  onClick(host, "again", () => {
    seen.clear();
    liked.length = 0;
    show();
  });
};

export const programs: Record<string, Program> = {
  "kanda-ged": { width: 600, tone: "blue", run: kanda, icon: '<path d="M1 1h14v14H1z"/><path class="cut" d="M2 2h12v3H2zM2 6h12v3H2zM2 10h12v4H2z"/><path d="M6 3h4v1H6zM6 7h4v1H6zM6 12h4v1H6z"/>' },
  "assistant-rh": { width: 700, tone: "white", run: assistant, icon: '<path d="M2 1h12v14H2z"/><path class="cut" d="M3 2h10v12H3z"/><path d="M5 4h3v3H5zM9 4h3v1H9zM4 8h8v2H4zM4 11h5v2H4z"/>' },
  trackstar: { width: 560, tone: "white", run: trackstar, icon: '<path d="M5 1h9v10h-1v1h-3v-1H9V9h1V8h2V4H7v9H6v1H3v-1H2v-2h1v-1h2z"/>' },
  "ferrum-term": { width: 640, tone: "black", run: terminal, icon: '<path d="M0 2h16v12H0z"/><path class="cut" d="M1 4h14v9H1z"/><path d="M3 6h1v1h1v1h1v1H5v1H4v1H3v-1h1V9h1V8H4V7H3zM7 10h5v1H7z"/>' },
  "alternance-radar": { width: 700, tone: "black", run: radar, icon: '<path d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z"/><path class="cut" d="M5 1h6v1h2v2h1v1h1v6h-1v1h-1v2h-2v1H5v-1H3v-2H2v-1H1V5h1V4h1V2h2z"/><path d="M7 7h2v2H7zM9 5h1v2H9zM10 4h1v1h-1zM11 3h1v1h-1zM4 9h2v2H4z"/>' },
  netbouquet: { width: 720, tone: "white", run: bouquet, icon: `<g transform="translate(2.500 1)"><path d="${pixels(flower, 1.7)}"/></g>` },
  voronoi: { width: 660, tone: "blue", run: voronoi, icon: '<path d="M0 0h16v16H0z"/><path class="cut" d="M1 1h6v5H6v1H1zM8 1h7v8h-2V8h-2V7H9V6H8zM1 8h5v1h1v2H6v4H1zM8 8h2v1h2v1h3v5H7v-4h1z"/>' },
  chantiers: { width: 600, tone: "black", run: sites, icon: '<path d="M1 0h2v16H1zM13 0h2v16h-2zM0 4h16v2H0zM0 11h16v2H0zM4 6h1v1H4zM5 7h2v1H5zM7 8h2v1H7zM9 9h2v1H9zM11 10h1v1h-1z"/>' },
  "arxiv-llm-insights": { width: 680, tone: "black", run: arxiv, icon: '<path d="M2 0h9l3 3v13H2z"/><path class="cut" d="M3 1h7v3h3v11H3z"/><path d="M5 6h6v1H5zM5 8h6v2H5zM5 11h4v1H5z"/>' },
  "bot-instagram": { width: 660, tone: "white", run: instagram, icon: '<path d="M4 0h8v16H4z"/><path class="cut" d="M5 2h6v11H5z"/><path d="M6 5h1V4h1v1h1V4h1v1h1v2h-1v1H9v1H8V8H7V7H6z"/>' },
  "poc-wpf": { width: 660, tone: "blue", run: wpf, icon: '<path d="M1 1h14v14H1z"/><path class="cut" d="M3 3h4v10H3zM9 3h4v10H9z"/><path d="M6 7h1v2H6z"/>' },
  arboretum: { width: 620, tone: "white", run: arboretum, icon: `<g transform="translate(1 1)"><path d="${pixels(species[0][1], 2)}"/></g>` },
  calendrier: { width: 700, tone: "black", run: advent, icon: '<path d="M1 2h14v13H1z"/><path class="cut" d="M2 5h3v3H2zM6 5h4v3H6zM11 5h3v3h-3zM2 9h3v5H2zM6 9h4v5H6z"/><path d="M3 0h2v3H3zM11 0h2v3h-2z"/>' },
  "anime-matcher": { width: 700, tone: "blue", run: matcher, icon: '<path d="M2 2h4v1h1v1h2V3h1V2h4v1h1v5h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1V3h1z"/>' },
};
