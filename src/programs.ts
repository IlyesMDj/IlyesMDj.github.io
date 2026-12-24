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
    // Le vrai AES-256-GCM du navigateur, avec une clé jetable.
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]);
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv: crypto.getRandomValues(new Uint8Array(12)) }, key, new TextEncoder().encode(t(words)));
    $(host, ".cipher").textContent = `AES-256-GCM  ${[...new Uint8Array(sealed)].slice(0, 44).map((b) => b.toString(16).padStart(2, "0")).join(" ")}`;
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
    const cells = Array.from({ length: 72 }, (_, i) => (Math.abs((Math.sin((i + 1) * 12.99 + now * 78.23) * 43758.5) % 1) < 0.25 + e * 0.5 ? `M${i % 6} ${Math.floor(i / 6)}h1v1h-1zM${11 - (i % 6)} ${Math.floor(i / 6)}h1v1h-1z` : "")).join("");
    $(host, ".cover svg").innerHTML = `<path fill="${m > 0.5 ? "#00f" : "#00001e"}" d="M0 0h12v12H0z"/><path fill="#fff" d="${cells}"/>`;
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

export const programs: Record<string, Program> = {
  "kanda-ged": { width: 600, tone: "blue", run: kanda, icon: '<path d="M1 1h14v14H1z"/><path class="cut" d="M2 2h12v3H2zM2 6h12v3H2zM2 10h12v4H2z"/><path d="M6 3h4v1H6zM6 7h4v1H6zM6 12h4v1H6z"/>' },
  "assistant-rh": { width: 700, tone: "white", run: assistant, icon: '<path d="M2 1h12v14H2z"/><path class="cut" d="M3 2h10v12H3z"/><path d="M5 4h3v3H5zM9 4h3v1H9zM4 8h8v2H4zM4 11h5v2H4z"/>' },
  trackstar: { width: 560, tone: "white", run: trackstar, icon: '<path d="M5 1h9v10h-1v1h-3v-1H9V9h1V8h2V4H7v9H6v1H3v-1H2v-2h1v-1h2z"/>' },
  "ferrum-term": { width: 640, tone: "black", run: terminal, icon: '<path d="M0 2h16v12H0z"/><path class="cut" d="M1 4h14v9H1z"/><path d="M3 6h1v1h1v1h1v1H5v1H4v1H3v-1h1V9h1V8H4V7H3zM7 10h5v1H7z"/>' },
  "alternance-radar": { width: 700, tone: "black", run: radar, icon: '<path d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z"/><path class="cut" d="M5 1h6v1h2v2h1v1h1v6h-1v1h-1v2h-2v1H5v-1H3v-2H2v-1H1V5h1V4h1V2h2z"/><path d="M7 7h2v2H7zM9 5h1v2H9zM10 4h1v1h-1zM11 3h1v1h-1zM4 9h2v2H4z"/>' },
  netbouquet: { width: 720, tone: "white", run: bouquet, icon: `<g transform="translate(2.500 1)"><path d="${pixels(flower, 1.7)}"/></g>` },
  voronoi: { width: 660, tone: "blue", run: voronoi, icon: '<path d="M0 0h16v16H0z"/><path class="cut" d="M1 1h6v5H6v1H1zM8 1h7v8h-2V8h-2V7H9V6H8zM1 8h5v1h1v2H6v4H1zM8 8h2v1h2v1h3v5H7v-4h1z"/>' },
  chantiers: { width: 600, tone: "black", run: sites, icon: '<path d="M1 0h2v16H1zM13 0h2v16h-2zM0 4h16v2H0zM0 11h16v2H0zM4 6h1v1H4zM5 7h2v1H5zM7 8h2v1H7zM9 9h2v1H9zM11 10h1v1h-1z"/>' },
};
