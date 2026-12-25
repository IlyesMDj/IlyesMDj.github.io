# Portfolio d'Ilyés Medjdoub

Un bureau rétro en pixels : on clique sur la souris, on entre dans l'écran, et chaque projet s'ouvre dans sa fenêtre.

**En ligne : https://ilyes-medjdoub.netlify.app/**

- Français, anglais et espagnol
- Chambre en 3D façon PS2 avec Three.js, bureau en 2D, animations avec GSAP, sans framework
- Le site respecte le réglage système « réduire les animations » ; le bouton « Animations » permet de le changer

## Lancer en local

```bash
npm ci
npm run dev
```

`npm run build` vérifie les types et crée le site dans `dist/`. Envoyer du code sur GitHub ne publie pas le site : il part du PC, avec `npx netlify-cli deploy --prod --no-build --dir dist`.

## Où changer quoi

| Fichier | Contenu |
|---|---|
| `src/content.ts` | projets, expériences, événements, compétences, formation |
| `src/i18n.ts` | textes du bureau et de la barre |
| `src/os.ts` | bureau : icônes, fenêtres, réglages, pop-up |
| `tools/icons.py` | icônes du bureau |
| `src/reactions.ts` | ce qui jaillit au clic sur un objet de la chambre |
| `src/drawings.ts` | pochettes, visages et fleurs dans les programmes |
| `src/room3d/tech.ts`, `src/room3d/decor.ts` | objets 3D de la chambre |
| `src/room3d/index.ts` | place des objets, lumières, caméra, rendu |
| `src/room3d/letters.ts` | titre PORTFOLIO en relief et ses filets d'ombre |
| `src/room3d/screen.ts` | écran 2D du PC |
| `src/sound.ts` | bruit de chaque objet et musique (`public/audio/ambiance.mp3`, extrait de 44 s, non versionné) |
| `tools/art.html` | atelier des jaquettes et affiches, exportées dans `public/art` |
| `src/programs.ts` | un petit programme par projet (MODO RUSH se joue dans sa fenêtre) |

