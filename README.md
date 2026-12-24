# Portfolio d'Ilyés Medjdoub

Un bureau rétro en pixels : on clique sur la souris, on entre dans l'écran, et chaque projet s'ouvre dans sa fenêtre.

**En ligne : https://ilyesmdj.github.io/**

- Français, anglais et espagnol
- Animations avec GSAP, dessins en SVG et en canvas, sans framework
- Le site respecte le réglage système « réduire les animations » ; le bouton « Animations » permet de le changer

## Lancer en local

```bash
npm ci
npm run dev
```

`npm run build` vérifie les types et crée le site dans `dist/`. Chaque push sur `main` le publie avec GitHub Actions.

## Où changer quoi

| Fichier | Contenu |
|---|---|
| `src/content.ts` | projets, expériences, événements, compétences, formation |
| `src/i18n.ts` | textes du bureau et de la barre |
| `src/os.ts` | bureau : icônes, fenêtres, réglages, pop-up |
| `tools/icons.py` | icônes du bureau |
| `src/reactions.ts` | ce qui jaillit au clic sur un objet de la chambre |
| `src/drawings.ts` | pochettes, visages et fleurs dans les programmes |
| `tools/room/alive.ts` | plante, chat, borne d'arcade, radio, lampe à lave, guirlande |
| `tools/room/`, puis `/tools/room.html` | dessin de la chambre, converti en gros pixels dans `src/room.svg` |
| `tools/art.html` | atelier des jaquettes et affiches, exportées dans `public/art` |
| `src/programs.ts` | un petit programme par projet (MODO RUSH se joue dans sa fenêtre) |

