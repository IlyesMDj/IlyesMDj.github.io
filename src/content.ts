import { type Lang } from "./i18n";

/** [français, anglais, espagnol] ; une chaîne simple vaut pour les trois langues. */
export type T = string | [string, string, string];
export const tr = (t: T, lang: Lang) => {
  const text = typeof t === "string" ? t : t[{ fr: 0, en: 1, es: 2 }[lang]];
  // Espace insécable avant la ponctuation double et entre les milliers.
  return text.replace(/ (?=[:;?!%])|(?<=\d) (?=\d{3}\b)/g, "\u00a0");
};

export type Entry = { id: string; name: T; context: T; summary: T; points: T[]; tools?: string; links?: { label: T; url: string }[]; images?: Picture[]; opens?: string; related?: string[] };
/** `pixel` : version tramée en bleu, remplacée par la photo en couleurs au survol ou au clic. */
export type Picture = { src: string; pixel?: string; width: number; height: number; alt: T };

const photo = (name: string, width: number, height: number, alt: T): Picture => ({ src: `/img/${name}.webp`, pixel: `/img/${name}-pixel.png`, width, height, alt });

const code = (repo: string) => ({ label: ["Voir le code", "View the code", "Ver el código"] as T, url: `https://github.com/${repo}` });
const mine = (repo: string) => code(`IlyesMDj/${repo}`);

export const portrait: Picture = { src: "/img/profil.webp", width: 204, height: 238, alt: ["Ilyés présente MODO RUSH devant un grand écran", "Ilyés presenting MODO RUSH in front of a large screen", "Ilyés presenta MODO RUSH ante una pantalla grande"] };

export const projects: Entry[] = [
  {
    id: "kanda-ged", name: "Kanda.GED",
    context: ["Stage chez ISO-K Menuiseries, 2026", "Internship at ISO-K Menuiseries, 2026", "Prácticas en ISO-K Menuiseries, 2026"],
    images: [{ src: "/img/kanda-ged.webp", width: 473, height: 421, alt: ["Visionneuse de Kanda.GED : champs lus dans un bon de commande et croquis découpés, données du client masquées", "Kanda.GED viewer: fields read from an order form and cropped sketches, client data hidden", "Visor de Kanda.GED: campos leídos en una orden de pedido y croquis recortados, datos del cliente ocultos"] }],
    summary: ["Gestion de documents sécurisée : les fichiers sont chiffrés, lus par OCR et classés. C'est une preuve de concept, qui fonctionne de bout en bout.", "Secure document management: files are encrypted, read by OCR and classified. It is a proof of concept that works end to end.", "Gestión segura de documentos: los archivos se cifran, se leen con OCR y se clasifican. Es una prueba de concepto que funciona de principio a fin."],
    points: [
      ["Clean Architecture en 4 couches, 11 cas d'usage, 3 accès : WinForms, WPF et API REST", "Clean Architecture in 4 layers, 11 use cases, 3 ways in: WinForms, WPF and REST API", "Clean Architecture en 4 capas, 11 casos de uso, 3 accesos: WinForms, WPF y API REST"],
      ["Chiffrement AES-256-GCM par blocs, jusqu'à 50 Go par fichier", "AES-256-GCM encryption in blocks, up to 50 GB per file", "Cifrado AES-256-GCM por bloques, hasta 50 GB por archivo"],
      ["Classifieur ML.NET : 86 % de réponses justes, contre 64 % avec des règles fixes", "ML.NET classifier: 86% correct answers, against 64% with fixed rules", "Clasificador ML.NET: 86 % de aciertos, frente al 64 % con reglas fijas"],
      ["Plus de 345 tests automatisés", "More than 345 automated tests", "Más de 345 pruebas automatizadas"],
    ],
    tools: "C#, .NET 8, SQL Server, Entity Framework Core, ML.NET, Tesseract, LlamaParse, xUnit",
  },
  {
    id: "assistant-rh", name: ["Assistant RH", "HR Assistant", "Asistente RR. HH."],
    context: ["Projet d'équipe, hackathon AI First × 42 Paris, 2026", "Team project, AI First × 42 Paris hackathon, 2026", "Proyecto en equipo, hackathon AI First × 42 París, 2026"],
    summary: ["Aide un recruteur à lire et comparer des CV avec une IA locale. Aucun CV ne quitte la machine.", "Helps a recruiter read and compare CVs with a local AI. No CV ever leaves the machine.", "Ayuda a leer y comparar CV con una IA local. Ningún CV sale del ordenador."],
    points: [
      ["Les informations sensibles (âge, nationalité, santé) sont masquées", "Sensitive details (age, nationality, health) are hidden", "Los datos sensibles (edad, nacionalidad, salud) se ocultan"],
      ["Ni note ni classement : c'est le recruteur qui décide", "No score, no ranking: the recruiter decides", "Sin nota ni clasificación: decide la persona que recluta"],
      ["397 tests dans le dépôt", "397 tests in the repository", "397 pruebas en el repositorio"],
    ],
    tools: "Python, FastAPI, React, TypeScript, SQLite, Ollama (Ministral 3), Claude Code", links: [mine("AI-FIRST-IA-LOCAL")],
  },
  {
    id: "arxiv-llm-insights", name: "arXiv LLM Insights",
    context: ["Projet universitaire avec Thales, à 4, puis réécrit seul", "University project with Thales, team of 4, then rewritten alone", "Proyecto universitario con Thales, equipo de 4, luego reescrito en solitario"],
    summary: ["Cherche des articles scientifiques sur arXiv, puis un LLM en tire mots-clés, synthèse, problème et solution.", "Finds scientific papers on arXiv, then an LLM extracts keywords, summary, problem and solution.", "Busca artículos científicos en arXiv y un LLM extrae palabras clave, síntesis, problema y solución."],
    points: [
      ["Réécriture en Clean Architecture, typage strict", "Rewritten in Clean Architecture with strict typing", "Reescrito en Clean Architecture con tipado estricto"],
      ["124 tests, lancés sur Python 3.10 à 3.13", "124 tests, run on Python 3.10 to 3.13", "124 pruebas, ejecutadas en Python 3.10 a 3.13"],
      ["Tableau de bord, export Excel et CSV", "Dashboard, Excel and CSV export", "Panel de control, exportación a Excel y CSV"],
    ],
    tools: "Python, Streamlit, pandas, Groq (Llama 3.3), GitHub Actions", links: [mine("arxiv-llm-insights")],
  },
  {
    id: "trackstar", name: "TRACKSTAR",
    context: ["Projet universitaire, équipe de 6, 2025-2026", "University project, team of 6, 2025-2026", "Proyecto universitario, equipo de 6, 2025-2026"],
    summary: ["Application mobile qui recommande des musiques selon tes swipes, sans connexion Internet.", "Mobile app that recommends music from your swipes, with no Internet connection.", "Aplicación móvil que recomienda música según tus swipes, sin conexión a Internet."],
    points: [
      ["Environ 30 000 titres embarqués dans l'application", "About 30,000 tracks stored inside the app", "Unas 30 000 canciones incluidas en la aplicación"],
      ["80 % de titres proches de tes goûts, 20 % de découverte", "80% close to your taste, 20% discovery", "80 % cercano a tus gustos, 20 % de descubrimiento"],
      ["Mon rôle : modélisation de la base, intégration back-end, écrans Flutter", "My role: database design, back-end integration, Flutter screens", "Mi papel: diseño de la base, integración back-end, pantallas Flutter"],
    ],
    tools: "Flutter, Dart, SQLite, Python, scikit-learn", links: [code("YannMKD/sae-but3-eco-mobile")],
  },
  {
    id: "ferrum-term", name: "ferrum-term",
    context: ["Projet personnel, 2026", "Personal project, 2026", "Proyecto personal, 2026"],
    images: [{ src: "/img/ferrum-term.webp", width: 1000, height: 440, alt: ["Fenêtre de ferrum-term avec ses couleurs et ses styles de texte", "ferrum-term window showing its colours and text styles", "Ventana de ferrum-term con sus colores y estilos de texto"] }],
    summary: ["Un terminal pour Windows écrit en Rust, avec des onglets et une image de fond.", "A Windows terminal written in Rust, with tabs and a background image.", "Un terminal para Windows escrito en Rust, con pestañas e imagen de fondo."],
    points: [
      ["Tests, format et analyse du code lancés à chaque envoi", "Tests, formatting and linting run on every push", "Pruebas, formato y análisis en cada envío"],
      ["Émulation confiée à la bibliothèque alacritty_terminal", "Emulation handled by the alacritty_terminal library", "Emulación a cargo de la biblioteca alacritty_terminal"],
    ],
    tools: "Rust, egui, ConPTY, GitHub Actions", links: [mine("ferrum-term")],
  },
  {
    id: "alternance-radar", name: "AlternanceRadar",
    context: ["Projet personnel, 2026", "Personal project, 2026", "Proyecto personal, 2026"],
    summary: ["Rassemble les offres d'alternance, retire les doublons, les note selon mon profil et suit mes candidatures.", "Gathers work-study offers, removes duplicates, scores them against my profile and tracks my applications.", "Reúne ofertas de formación dual, quita duplicados, las puntúa según mi perfil y sigue mis candidaturas."],
    points: [
      ["Plus de 10 sources lues en parallèle", "More than 10 sources read in parallel", "Más de 10 fuentes leídas en paralelo"],
      ["Plus de 400 tests", "More than 400 tests", "Más de 400 pruebas"],
    ],
    tools: "Python, Playwright, BeautifulSoup, SQLite, Pytest", links: [mine("AlternanceRadar")],
  },
  {
    id: "netbouquet", name: "NetBouquet",
    context: ["Réécriture d'un projet d'études, 2026", "Rewrite of a school project, 2026", "Reescritura de un proyecto de estudios, 2026"],
    summary: ["Boutique en ligne de bouquets et de plantes : catalogue, panier, commandes et administration.", "Online shop for bouquets and plants: catalogue, cart, orders and admin.", "Tienda en línea de ramos y plantas: catálogo, carrito, pedidos y administración."],
    points: [
      ["Failles de l'ancienne version corrigées : injections SQL, XSS, CSRF, mots de passe en clair", "Old version's flaws fixed: SQL injection, XSS, CSRF, plain-text passwords", "Fallos de la versión anterior corregidos: inyección SQL, XSS, CSRF, contraseñas en claro"],
      ["17 cas d'utilisation, 67 tests", "17 use cases, 67 tests", "17 casos de uso, 67 pruebas"],
    ],
    tools: "PHP 8.3, MySQL, PHPUnit", links: [mine("netbouquet")],
  },
  {
    id: "chantiers", name: ["Gestionnaire de chantiers", "Building site manager", "Gestor de obras"],
    context: ["Test technique pour J4R Échafaudages, 2026", "Technical test for J4R Échafaudages, 2026", "Prueba técnica para J4R Échafaudages, 2026"],
    summary: ["Suit les chantiers et les équipements, et change leur statut sans recharger la page.", "Tracks building sites and equipment, and updates their status without reloading the page.", "Sigue las obras y los equipos, y cambia su estado sin recargar la página."],
    points: [
      ["Chaque échec est géré : hors ligne, délai dépassé, accès refusé, conflit", "Every failure is handled: offline, timeout, access denied, conflict", "Cada fallo está gestionado: sin conexión, tiempo agotado, acceso denegado, conflicto"],
      ["Règle métier isolée et testée", "Business rule isolated and tested", "Regla de negocio aislada y probada"],
    ],
    tools: "Symfony 6.4, PHP 8.3, MySQL 8, Docker, JavaScript", links: [mine("mini-gestionnaire-chantiers")],
  },
  {
    id: "modo-rush", name: "MODO RUSH",
    context: ["Game jam AI First, 2026", "AI First game jam, 2026", "Game jam AI First, 2026"],
    images: [{ src: "/img/modo-rush.webp", width: 966, height: 600, alt: ["Écran d'accueil de MODO RUSH avec les règles du jeu", "MODO RUSH home screen with the rules", "Pantalla de inicio de MODO RUSH con las reglas"] }],
    summary: ["Un jeu où tu modères le chat d'un live en 2 minutes. Conçu et livré en 1 h 45. Attention, langage cru.", "A game where you moderate a live chat for 2 minutes. Built and shipped in 1 h 45. Strong language.", "Un juego donde moderas el chat de un directo en 2 minutos. Hecho y entregado en 1 h 45. Lenguaje fuerte."],
    points: [["161 messages à trier, sans aucune bibliothèque", "161 messages to sort, with no library", "161 mensajes que clasificar, sin ninguna biblioteca"]],
    tools: "JavaScript, Canvas, Web Audio, Claude Code",
    links: [{ label: ["Plein écran", "Full screen", "Pantalla completa"], url: "https://ilyesmdj.github.io/modo-rush/" }, mine("modo-rush")],
  },
  {
    id: "bot-instagram", name: ["Bot Instagram", "Instagram bot", "Bot de Instagram"],
    context: ["Stage chez Maison Asteria, 2025", "Internship at Maison Asteria, 2025", "Prácticas en Maison Asteria, 2025"],
    summary: ["Pilote l'application Android Instagram pour animer le compte de l'entreprise.", "Drives the Instagram Android app to keep the company's account active.", "Controla la aplicación Android de Instagram para animar la cuenta de la empresa."],
    points: [["Historique des actions, limites par jour et mode d'essai sans action réelle", "Action history, daily limits and a dry-run mode", "Historial de acciones, límites diarios y modo de prueba sin acciones reales"]],
    tools: "Python, Appium, Selenium, ADB",
  },
  {
    id: "poc-wpf", name: ["Commandes WPF", "WPF orders", "Pedidos WPF"],
    context: ["Stage chez ISO-K Menuiseries, 2026", "Internship at ISO-K Menuiseries, 2026", "Prácticas en ISO-K Menuiseries, 2026"],
    images: [{ src: "/img/poc-wpf.webp", width: 1000, height: 399, alt: ["Tableau de bord de l'application : chiffre d'affaires, commandes du mois et dernières commandes", "The app's dashboard: revenue, orders this month and latest orders", "Panel de la aplicación: facturación, pedidos del mes y últimos pedidos"] }],
    summary: ["Application de bureau qui gère les commandes d'une menuiserie et crée les factures en PDF.", "Desktop app that manages a joinery company's orders and creates PDF invoices.", "Aplicación de escritorio que gestiona los pedidos de una carpintería y crea facturas en PDF."],
    points: [["Séparation stricte Vue, ViewModel et Modèle", "Strict View, ViewModel and Model separation", "Separación estricta entre Vista, ViewModel y Modelo"]],
    tools: "C#, WPF, MVVM, Entity Framework Core, SQLite, QuestPDF",
  },
  {
    id: "arboretum", name: "Arboretum",
    context: ["Réécriture d'un projet d'études, 2026", "Rewrite of a school project, 2026", "Reescritura de un proyecto de estudios, 2026"],
    summary: ["Application console qui gère les arbres, les espèces et les zones d'un arboretum.", "Console app that manages the trees, species and areas of an arboretum.", "Aplicación de consola que gestiona los árboles, las especies y las zonas de un arboreto."],
    points: [["16 cas d'utilisation, 78 cas de test", "16 use cases, 78 test cases", "16 casos de uso, 78 casos de prueba"]],
    tools: "Java 21, Maven, JUnit, MySQL", links: [mine("arboretum")],
  },
  {
    id: "voronoi", name: ["Diagrammes de Voronoï", "Voronoi diagrams", "Diagramas de Voronoi"],
    context: ["Projet universitaire, équipe de 6, 2026", "University project, team of 6, 2026", "Proyecto universitario, equipo de 6, 2026"],
    summary: ["Génère des diagrammes à partir de points, puis compare le code écrit par plusieurs IA.", "Generates diagrams from points, then compares the code written by several AIs.", "Genera diagramas a partir de puntos y compara el código escrito por varias IA."],
    points: [["Ma part : la version DeepSeek, ses mesures de vitesse et mon rapport", "My part: the DeepSeek version, its speed measurements and my report", "Mi parte: la versión DeepSeek, sus mediciones de velocidad y mi informe"]],
    tools: "Python, Matplotlib, Pytest",
  },
  {
    id: "calendrier", name: ["L'Avent-ure Anime", "Anime advent calendar", "Calendario de Adviento anime"],
    context: ["Meetup AI First, 2026", "AI First meetup, 2026", "Meetup AI First, 2026"],
    images: [{ src: "/img/calendrier.webp", width: 1000, height: 575, alt: ["Page du calendrier, découpée en cases de manga", "The calendar page, split into manga panels", "Página del calendario, dividida en viñetas de manga"] }],
    summary: ["Calendrier de l'Avent en ligne façon planche de manga, avec un anime par case.", "Online advent calendar styled like a manga page, with one anime per box.", "Calendario de Adviento en línea con estilo de página de manga, con un anime por casilla."],
    points: [["Un robot GitHub Actions publie les cases, dont les textes sont chiffrés", "A GitHub Actions robot publishes the boxes, whose texts are encrypted", "Un robot de GitHub Actions publica las casillas, con textos cifrados"]],
    tools: "JavaScript, Node.js, GitHub Actions, AniList",
    links: [{ label: ["Ouvrir", "Open", "Abrir"], url: "https://ilyesmdj.github.io/calendrier-avent-anime/" }, mine("calendrier-avent-anime")],
  },
  {
    id: "anime-matcher", name: "Anime Matcher",
    context: ["Projet personnel, 2025", "Personal project, 2025", "Proyecto personal, 2025"],
    summary: ["Recommande des animes de romance selon ce que tu aimes, avec un système de cartes.", "Recommends romance anime from what you like, using cards.", "Recomienda animes de romance según tus gustos, con un sistema de cartas."],
    points: [["1 047 animes retenus sur 16 214", "1,047 anime kept out of 16,214", "1 047 animes seleccionados entre 16 214"]],
    tools: "Python, scikit-learn, Streamlit, pandas", links: [mine("AppRecommandationAnimeRomance")],
  },
];

export const jobs: Entry[] = [
  {
    id: "j4r", name: "J4R Échafaudages",
    context: ["Alternance, développeur full stack, oct. à déc. 2026, Lagny-sur-Marne", "Work-study, full stack developer, Oct. to Dec. 2026, Lagny-sur-Marne", "Formación dual, desarrollador full stack, oct. a dic. de 2026, Lagny-sur-Marne"],
    summary: ["Applications métier pour le commercial, les chantiers et la logistique.", "Business apps for sales, building sites and logistics.", "Aplicaciones de negocio para ventas, obras y logística."],
    points: [
      ["Fonctionnalités back-end et front-end en Symfony et JavaScript", "Back-end and front-end features in Symfony and JavaScript", "Funciones back-end y front-end en Symfony y JavaScript"],
      ["Participation à l'architecture et à l'optimisation de la base MySQL", "Contribution to MySQL database design and optimisation", "Participación en la arquitectura y optimización de la base MySQL"],
      ["Contribution à l'application mobile Flutter, correction de bugs et suivi de la production", "Contribution to the Flutter mobile app, bug fixing and production monitoring", "Contribución a la aplicación móvil Flutter, corrección de errores y seguimiento de producción"],
    ],
    tools: "Symfony, JavaScript, MySQL, Flutter",
    related: ["chantiers"],
  },
  {
    id: "iso-k", name: "ISO-K Menuiseries",
    context: ["Stage, développeur intégrateur IA, mai à sept. 2026, Harfleur", "Internship, AI integration developer, May to Sept. 2026, Harfleur", "Prácticas, desarrollador integrador de IA, mayo a sept. de 2026, Harfleur"],
    summary: ["Création de Kanda.GED, un logiciel qui lit et classe les documents de l'entreprise.", "Creation of Kanda.GED, software that reads and classifies the company's documents.", "Creación de Kanda.GED, un programa que lee y clasifica los documentos de la empresa."],
    points: [
      ["Extraction des informations par OCR sur de vrais bons de commande", "Data extraction by OCR on real order forms", "Extracción de datos con OCR en pedidos reales"],
      ["Filtrage du bruit visuel et correction des erreurs inventées par l'IA", "Visual noise filtering and correction of AI hallucinations", "Filtrado del ruido visual y corrección de errores inventados por la IA"],
      ["Point quotidien et revues de code avec le tuteur", "Daily meeting and code reviews with my supervisor", "Reunión diaria y revisiones de código con el tutor"],
    ],
    tools: "C#, .NET 8, SQL Server, ML.NET, LlamaParse, Tesseract",
    related: ["kanda-ged", "poc-wpf"],
  },
  {
    id: "asteria", name: "Maison Asteria",
    context: ["Stage, développeur Python, juin à août 2025, Bazainville", "Internship, Python developer, June to Aug. 2025, Bazainville", "Prácticas, desarrollador Python, junio a agosto de 2025, Bazainville"],
    summary: ["Automatisation des tâches répétitives d'une petite entreprise.", "Automation of a small company's repetitive tasks.", "Automatización de tareas repetitivas de una pequeña empresa."],
    points: [
      ["Envoi d'e-mails et ajout de contacts sur plusieurs comptes Google", "Sending emails and adding contacts across several Google accounts", "Envío de correos y alta de contactos en varias cuentas de Google"],
      ["Base de prospection PostgreSQL avec des profils fictifs", "PostgreSQL prospecting database with fictional profiles", "Base de prospección PostgreSQL con perfiles ficticios"],
      ["Bot Instagram sur un appareil Android", "Instagram bot on an Android device", "Bot de Instagram en un dispositivo Android"],
    ],
    tools: "Python, Appium, Selenium, PostgreSQL, Gmail API",
    related: ["bot-instagram"],
  },
  {
    id: "level-up", name: "Level Up Tech Consulting",
    context: ["Stage, webmaster, janv. à mars 2024, Sceaux", "Internship, webmaster, Jan. to March 2024, Sceaux", "Prácticas, webmaster, enero a marzo de 2024, Sceaux"],
    summary: ["Création et gestion de sites web.", "Creation and management of websites.", "Creación y gestión de sitios web."],
    points: [["Maquettes d'interface sur Figma", "Interface mockups in Figma", "Maquetas de interfaz en Figma"], ["ERP et CRM internes sur Notion", "Internal ERP and CRM in Notion", "ERP y CRM internos en Notion"]],
    tools: "WordPress, Figma, Notion",
  },
  {
    id: "monod", name: ["Lycée Théodore Monod", "Théodore Monod high school", "Instituto Théodore Monod"],
    context: ["Stage, technicien informatique, avr. à juin 2023, Noisy-le-Sec", "Internship, IT technician, April to June 2023, Noisy-le-Sec", "Prácticas, técnico informático, abril a junio de 2023, Noisy-le-Sec"],
    summary: ["Support aux utilisateurs et gestion des incidents.", "User support and incident handling.", "Soporte a usuarios y gestión de incidencias."],
    points: [["Déploiement de postes Windows 10 et d'imprimantes réseau", "Deployment of Windows 10 computers and network printers", "Despliegue de equipos Windows 10 e impresoras de red"]],
  },
];

export const events: Entry[] = [
  {
    id: "event-42", name: "AI First × 42 Paris",
    context: ["Hackathon, novembre 2026", "Hackathon, November 2026", "Hackathon, noviembre de 2026"],
    summary: ["J'ai présenté au micro l'Assistant RH construit avec mon équipe.", "I presented the HR Assistant built with my team, on stage.", "Presenté al micrófono el Asistente RR. HH. creado con mi equipo."],
    points: [], opens: "assistant-rh",
    images: [photo("hackathon-42", 240, 280, ["Ilyés Medjdoub au micro devant l'Assistant RH projeté sur un écran", "Ilyés Medjdoub at the microphone in front of the HR Assistant on a screen", "Ilyés Medjdoub al micrófono ante el Asistente RR. HH. en una pantalla"])],
  },
  {
    id: "event-avent", name: ["Meetup AI First", "AI First meetup", "Meetup AI First"],
    context: ["Décembre 2026", "December 2026", "Diciembre de 2026"],
    summary: ["J'ai présenté mon calendrier de l'Avent anime aux participants.", "I showed my anime advent calendar to the attendees.", "Presenté mi calendario de Adviento anime a los asistentes."],
    points: [], opens: "calendrier",
    images: [
      photo("calendrier-1", 340, 208, ["Ilyés Medjdoub présente le calendrier de l'Avent anime sur un grand écran", "Ilyés Medjdoub presenting the anime advent calendar on a large screen", "Ilyés Medjdoub presenta el calendario de Adviento anime en una pantalla grande"]),
      photo("calendrier-2", 275, 157, ["Ilyés Medjdoub montre une case ouverte du calendrier", "Ilyés Medjdoub pointing at an open box of the calendar", "Ilyés Medjdoub señala una casilla abierta del calendario"]),
    ],
  },
  {
    id: "event-jam", name: ["Game jam AI First", "AI First game jam", "Game jam AI First"],
    context: "2026",
    summary: ["Un jeu web conçu et livré en 1 h 45 avec des agents IA.", "A web game designed and shipped in 1 h 45 with AI agents.", "Un juego web diseñado y entregado en 1 h 45 con agentes de IA."],
    points: [], opens: "modo-rush",
  },
  {
    id: "event-staff42", name: "Staff42 × Padoa",
    context: ["Meetup tech, novembre 2026", "Tech meetup, November 2026", "Meetup técnico, noviembre de 2026"],
    summary: ["Mon premier meetup avec Staff42, la communauté des Staff Engineers, chez Padoa.", "My first meetup with Staff42, the Staff Engineers community, hosted by Padoa.", "Mi primer meetup con Staff42, la comunidad de Staff Engineers, en Padoa."],
    points: [["J'y ai surtout appris que ces rencontres ne sont pas réservées aux experts", "My main lesson: these events are not only for experts", "Lo que más aprendí: estos encuentros no son solo para expertos"]],
  },
];

/** Repris du CV, plus SQL Server (Kanda.GED). */
export const skills: { name: T; items: string[] }[] = [
  { name: ["Langages", "Languages", "Lenguajes"], items: ["PHP", "C#", "Python", "Java", "JavaScript", "TypeScript", "Dart", "SQL", "C", "Bash"] },
  { name: ["Frameworks et mobile", "Frameworks and mobile", "Frameworks y móvil"], items: ["Symfony", ".NET 8", "Flutter", "FastAPI", "Android Studio", "Java Servlets", "Tailwind CSS", "SQLAlchemy"] },
  { name: ["Bases et données", "Databases and data", "Bases y datos"], items: ["PostgreSQL", "MySQL", "SQL Server", "SQLite", "MongoDB", "Redis", "CockroachDB", "pandas", "scikit-learn", "Power BI"] },
  { name: ["IA et agents", "AI and agents", "IA y agentes"], items: ["Claude Code", "Ollama", "Groq", "Tesseract"] },
  { name: ["Tests et DevOps", "Testing and DevOps", "Pruebas y DevOps"], items: ["Pytest", "JUnit", "Playwright", "Selenium", "Appium", "Docker", "Jenkins", "GitHub Actions", "Git", "Linux"] },
  { name: ["Architecture et méthodes", "Architecture and methods", "Arquitectura y métodos"], items: ["Clean Architecture", "MVC", "MVVM", "SOLID", "UML", "API REST", "OAuth 2.0", "RGPD", "Scrum", "Figma"] },
];

export const studies: Entry[] = [
  {
    id: "supinfo", name: "Master of Science Cloud & Mobile",
    context: ["Master en cours, SUPINFO Paris, depuis sept. 2026", "Master's in progress, SUPINFO Paris, since Sept. 2026", "Máster en curso, SUPINFO París, desde sept. de 2026"],
    summary: ["Ma formation actuelle, en alternance : 3 semaines en entreprise, puis 1 semaine à l'école.", "My current course, as a work-study: 3 weeks in a company, then 1 week at school.", "Mi formación actual, en alternancia: 3 semanas en la empresa y 1 semana en la escuela."],
    points: [], related: ["j4r"],
  },
  {
    id: "but", name: ["BUT Informatique, 2e et 3e années", "BUT degree in Computer Science, years 2 and 3", "BUT Informática, 2.º y 3.er año"],
    context: ["Bac +3, Université Sorbonne Paris Nord, Villetaneuse, 2024 - 2026", "3-year degree, Université Sorbonne Paris Nord, Villetaneuse, 2024 - 2026", "Título de 3 años, Université Sorbonne Paris Nord, Villetaneuse, 2024 - 2026"],
    summary: ["Deux ans de projets en équipe et deux stages, en automatisation puis en intelligence artificielle.", "Two years of team projects and two internships, in automation and then in artificial intelligence.", "Dos años de proyectos en equipo y dos prácticas, en automatización y luego en inteligencia artificial."],
    points: [], related: ["trackstar", "voronoi", "asteria", "iso-k"],
  },
  {
    id: "bts", name: ["BTS SIO, option SLAM", "BTS SIO diploma, software track", "BTS SIO, opción desarrollo"],
    context: ["Bac +2, Lycée Louise Michel, Bobigny, 2022 - 2024", "2-year diploma, Lycée Louise Michel, Bobigny, 2022 - 2024", "Título de 2 años, Lycée Louise Michel, Bobigny, 2022 - 2024"],
    summary: ["SLAM veut dire « solutions logicielles et applications métiers ». J'y ai fait mes deux premiers stages en informatique.", "SLAM stands for software solutions and business applications. I did my first two IT internships there.", "SLAM significa soluciones de software y aplicaciones de negocio. Allí hice mis dos primeras prácticas en informática."],
    points: [], related: ["monod", "level-up"],
  },
  {
    id: "but-1", name: ["BUT Informatique, 1re année", "BUT degree in Computer Science, year 1", "BUT Informática, 1.er año"],
    context: ["1re année, IUT de Montreuil, 2021 - 2022", "First year, IUT de Montreuil, 2021 - 2022", "Primer año, IUT de Montreuil, 2021 - 2022"],
    summary: ["Ma première année d'informatique, juste après un bac de gestion.", "My first year of computer science, right after a management baccalauréat.", "Mi primer año de informática, justo después de un bachillerato de gestión."],
    points: [],
  },
  {
    id: "bac", name: ["Bac STMG Gestion-Finance", "Baccalauréat in Management and Finance", "Bachillerato STMG Gestión y Finanzas"],
    context: ["Mention Bien, Lycée Alfred Nobel, Clichy-sous-Bois, 2021", "With honours, Lycée Alfred Nobel, Clichy-sous-Bois, 2021", "Con mención, Lycée Alfred Nobel, Clichy-sous-Bois, 2021"],
    summary: ["Un bac technologique en gestion et en finance, obtenu avec la mention Bien.", "A technology baccalauréat in management and finance, passed with honours.", "Un bachillerato tecnológico en gestión y finanzas, aprobado con mención."],
    points: [],
  },
];

/** Le profil en trois réponses, puis en six étapes. */
export const brief: [T, T][] = [
  [["Ce que je fais", "What I do", "Lo que hago"], ["Des applications métier, avec de l'IA quand elle fait gagner du temps.", "Business apps, with AI when it saves time.", "Aplicaciones de negocio, con IA cuando ahorra tiempo."]],
  [["Ma méthode", "My method", "Mi método"], ["Je pilote des agents qui codent, testent et relisent, puis je vérifie chaque livraison.", "I steer agents that code, test and review, then I check every delivery.", "Dirijo agentes que programan, prueban y revisan, y luego verifico cada entrega."]],
  [["Ce que je cherche", "What I want", "Lo que busco"], ["Une alternance en Île-de-France pour mon master Cloud & Mobile : 3 semaines en entreprise, 1 semaine à l'école. Je suis disponible immédiatement.", "A work-study contract in the Paris region for my Cloud & Mobile master's: 3 weeks at work, 1 week at school. I am available now.", "Un contrato de formación dual en la región de París para mi máster Cloud & Mobile: 3 semanas en la empresa y 1 en la escuela. Estoy disponible ya."]],
];
export const story: { when: T; name: T; text: T; open: string }[] = [
  { when: "2021", name: ["Gestion", "Management", "Gestión"], text: ["Bac Gestion-Finance, mention Bien", "Baccalauréat in Management and Finance", "Bachillerato de Gestión y Finanzas"], open: "bac" },
  { when: "2023", name: ["Terrain", "Support", "Soporte"], text: ["Premier stage, au support informatique", "First internship, in IT support", "Primeras prácticas, en soporte informático"], open: "monod" },
  { when: "2025", name: "Python", text: ["J'automatise les tâches d'une petite entreprise", "I automate a small company's tasks", "Automatizo tareas de una pequeña empresa"], open: "asteria" },
  { when: "2026", name: ["IA", "AI", "IA"], text: ["Je crée Kanda.GED, qui lit et classe les documents", "I create Kanda.GED, which reads and files documents", "Creo Kanda.GED, que lee y clasifica documentos"], open: "iso-k" },
  { when: "2026", name: "Full stack", text: ["Alternance chez J4R : web, mobile et base de données", "Work-study at J4R: web, mobile and database", "Formación dual en J4R: web, móvil y base de datos"], open: "j4r" },
  { when: ["Demain", "Next", "Mañana"], name: ["Chez toi ?", "Your team?", "¿Tu equipo?"], text: ["Il manque une étape à cette histoire", "This story is missing a step", "A esta historia le falta un paso"], open: "contact" },
];

export const ui = {
  profile: ["PROFIL.TXT", "PROFILE.TXT", "PERFIL.TXT"],
  projects: ["PROJETS", "PROJECTS", "PROYECTOS"],
  jobs: ["EXPÉRIENCES", "EXPERIENCE", "EXPERIENCIA"],
  studies: ["FORMATION", "EDUCATION", "FORMACIÓN"],
  skills: ["COMPÉTENCES", "SKILLS", "HABILIDADES"],
  events: ["ÉVÉNEMENTS", "EVENTS", "EVENTOS"],
  spoken: ["Français, anglais B1, espagnol A2", "French, English B1, Spanish A2", "Francés, inglés B1, español A2"],
  seeProject: ["Voir le projet", "See the project", "Ver el proyecto"],
  photoHint: ["Afficher la photo en couleurs", "Show the photo in colour", "Mostrar la foto en color"],
  play: ["Jouer ici", "Play here", "Jugar aquí"],
  gameWarning: ["Ce jeu contient des insultes et des blagues crues. Il se joue mieux sur ordinateur, avec du son.", "This game contains insults and crude jokes, in French. It plays best on a computer, with sound.", "Este juego contiene insultos y bromas groseras, en francés. Se juega mejor en ordenador, con sonido."],
  gameStart: ["Lancer le jeu", "Start the game", "Iniciar el juego"],
  hire: ["ME RECRUTER", "HIRE ME", "CONTRATARME"],
  whyMe: ["Pourquoi me recruter", "Why hire me", "Por qué contratarme"],
  story: ["Mon parcours en 6 étapes", "My path in 6 steps", "Mi trayectoria en 6 pasos"],
  cv: ["CV.PDF", "CV.PDF", "CV.PDF"],
  close: ["Fermer", "Close", "Cerrar"],
  tools: ["Outils", "Tools", "Herramientas"],
  cancel: ["ANNULER", "CANCEL", "CANCELAR"],
  next: ["Suite :", "Next:", "Siguiente:"],
  wipe: ["Effacer le dessin", "Erase the drawing", "Borrar el dibujo"],
  program: ["Programme", "Program", "Programa"],
  about: ["À propos du projet", "About the project", "Sobre el proyecto"],
  startHere: ["Commence par celui-ci", "Start with this one", "Empieza por este"],
  tryIt: ["Essayer", "Try it", "Probar"],
  latest: ["Le plus récent", "The latest", "Lo más reciente"],
  current: ["En ce moment", "Right now", "Ahora mismo"],
  before: ["Avant", "Before that", "Antes"],
  see: ["Voir la fiche", "See more", "Ver la ficha"],
  missions: ["Ce que j'ai fait", "What I did", "Lo que hice"],
  linked: ["À voir aussi", "See also", "Ver también"],
  otherProjects: ["Les autres projets", "The other projects", "Los otros proyectos"],
  virus: ["VIRUS DÉTECTÉ", "VIRUS DETECTED", "VIRUS DETECTADO"],
  virusText: ["MOTIVATION TROP ÉLEVÉE", "MOTIVATION TOO HIGH", "MOTIVACIÓN DEMASIADO ALTA"],
  recruit: ["RECRUTER", "HIRE", "CONTRATAR"],
  error: ["ERREUR", "ERROR", "ERROR"],
  coffee: ["PLUS DE CAFÉ", "OUT OF COFFEE", "NO QUEDA CAFÉ"],
  retry: ["RÉESSAYER", "RETRY", "REINTENTAR"],
  missing: ["ALTERNANCE INTROUVABLE", "WORK-STUDY JOB NOT FOUND", "EMPLEO DUAL NO ENCONTRADO"],
  fix: ["RÉPARER", "FIX", "REPARAR"],
  loading: ["Allez, encore 2 répétitions", "Come on, 2 more reps", "Vamos, 2 repeticiones más"],
  match: ["MI-TEMPS", "HALF-TIME", "DESCANSO"],
  matchText: ["FOOT OU HAND ?", "FOOTBALL OR HANDBALL?", "¿FÚTBOL O BALONMANO?"],
  both: ["LES DEUX", "BOTH", "LOS DOS"],
  custom: ["PERSONNALISER", "CUSTOMISE", "PERSONALIZAR"],
  colour: ["Couleur", "Colour", "Color"],
  wall: ["Fond d'écran", "Wallpaper", "Fondo de pantalla"],
  size: ["Taille du texte", "Text size", "Tamaño del texto"],
  normal: ["Normale", "Normal", "Normal"],
  large: ["Grande", "Large", "Grande"],
  jokes: ["Pop-up marrants", "Silly pop-ups", "Ventanas graciosas"],
  yes: ["Oui", "Yes", "Sí"],
  no: ["Non", "No", "No"],
  deskHint: ["Tire les icônes où tu veux, et dessine sur le fond.", "Drag the icons anywhere, and draw on the background.", "Arrastra los iconos donde quieras y dibuja en el fondo."],
  tidy: ["Ranger les icônes", "Tidy the icons", "Ordenar los iconos"],
} satisfies Record<string, T>;
