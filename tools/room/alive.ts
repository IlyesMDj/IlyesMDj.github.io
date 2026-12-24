// Ce qui remplit la chambre et la fait vivre : plante, chat, borne d'arcade, radio, lampe à lave, guirlande.
import { pixels } from "../../src/room";

const ink = 'stroke="#00001e" stroke-width="4" stroke-linejoin="round"';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Feuille partant du point (0, 0) vers le haut, moitié claire et moitié foncée. */
const leaf = (angle: number, length: number, i: number) => `<g class="leaf" style="--i:${i}"><g transform="translate(-580 1024) rotate(${angle}) scale(${length / 240})">
  <path fill="#00f" ${ink} d="M0 0C-46 -60 -52 -170 0 -240 52 -170 46 -60 0 0Z"/><path fill="#8280ff" d="M0 -8C-34 -64 -40 -166 0 -230Z"/><path stroke="#fff" stroke-width="5" d="M0 0V-226"/></g></g>`;
const plant = `<g class="toy" data-toy="plant">${[[-74, 180], [72, 190], [-44, 270], [46, 280], [-14, 350], [18, 320]].map(([a, l], i) => leaf(a, l, i)).join("")}
  <path fill="#fff" ${ink} d="M-652 1016H-508L-524 1148H-636Z"/><path fill="#d8d6ff" d="M-560 1020H-512L-528 1146H-560Z"/><path fill="#00f" d="M-648 1052 -628 1076 -604 1052 -580 1076 -556 1052 -532 1076 -514 1052V1068L-532 1092 -556 1068 -580 1092 -604 1068 -628 1092 -646 1068Z"/></g>`;

/** Dessin à la main, un caractère par pixel : K noir, W blanc, L ombre, B bleu. Pixels de 8, deux fois ceux de la chambre. */
const sprite = (rows: string[], x: number, y: number) => ([["K", "#000"], ["W", "#fff"], ["L", "#8280ff"], ["B", "#00f"]] as const)
  .map(([c, fill]) => `<path fill="${fill}" transform="translate(${x} ${y})" d="${pixels(rows.map((r) => r.replace(/./g, (v) => (v === c ? "#" : "."))), 8)}"/>`).join("");
const catBody = ["..KK.........KK..", "..KWK.......KWK..", "..KWWK.....KWWK..", "..KBWWKKKKKWWBK..", "..KWWWBWBWBWWWK..", "..KWWWWBWBWWWWK..", ".KWWWWWWWWWWWWWK.", ".KWWWWWWWWWWWWWK.", ".KWWWWWWWWWWWWWK.", "KKLLWWWBBBWWWLLKK", ".KWWWWWWBWWWWWWK.", "..KWWWWWWWWWWWK..", "...KKKKKKKKKKK...",
  "...KWWWWWWWWLK...", "...KWWWWWWWLLK...", "..KWWWWWWWWWLLK..", "..KWWWWWWWWLLLK..", "..KWWWWWWWWLLLK..", "..KWWWKWWWKWLLK..", "..KWWWKWWWKWLLK..", "..KWWWKWWWKWLLK..", "..KKKKKKKKKKKKK.."];
const cat = `<g class="toy" data-toy="cat" data-raw=""><g class="cat"><g class="tail-a">${sprite(["...KK.", "..KWLK", "...KWK", "...KWK", "..KWLK", "KKWWK.", "WWWLK.", "KKKK.."], -384, 1080)}</g><g class="tail-b">${sprite([".KK...", "KWLK..", ".KWK..", ".KWLK.", "..KWK.", "KKWWK.", "WWWLK.", "KKKK.."], -384, 1080)}</g>
  ${sprite(catBody, -504, 968)}<g class="eyes">${sprite(["KK.....KK", "KK.....KK", "KK.....KK"], -472, 1016)}</g><g class="smile">${sprite([".K.....K.", "K.K...K.K"], -472, 1024)}</g></g></g>`;

// Un petit tir spatial tourne tout seul sur l'écran.
const alien = (x: number, y: number) => `<path data-px="" fill="#fff" d="M${x} ${y}h4v4h-4zM${x + 16} ${y}h4v4h-4zM${x} ${y + 4}h20v12h-20zM${x + 4} ${y + 16}h4v4h-4zM${x + 12} ${y + 16}h4v4h-4zM${x - 4} ${y + 8}h4v4h-4zM${x + 20} ${y + 8}h4v4h-4z"/>`;
const arcade = `<g class="arcade" data-open="modo-rush"><path fill="#00001e" ${ink} d="M1652 668H1900V1150H1652Z"/><path fill="#00f" d="M1660 676H1676V1146H1660ZM1876 676H1892V1146H1876Z"/>
  <path fill="#fff" d="M1684 680H1868V736H1684Z"/><g class="blink"><path fill="#00f" d="M1692 688H1860V728H1692Z"/></g><text x="1708" y="718" font-size="30" fill="#fff" class="poster-text">ARCADE</text>
  <path fill="#d8d6ff" d="M1684 748H1868V916H1684Z"/><path fill="#00003c" d="M1696 760H1856V904H1696Z"/>
  <g class="aliens">${range(8).map((i) => alien(1720 + (i % 4) * 32, 776 + Math.floor(i / 4) * 32)).join("")}</g><path class="shot-up" data-px="" fill="#8280ff" d="M1772 868h4v12h-4z"/><path class="ship" data-px="" fill="#fff" d="M1772 880h8v4h-8zM1764 884h24v8h-24z"/>
  <path fill="#fff" ${ink} d="M1684 924H1868L1888 976H1664Z"/><path fill="#d8d6ff" d="M1676 960H1880L1886 974H1668Z"/><g class="stick"><path fill="#00001e" d="M1712 916h8v36h-8z"/><circle cx="1716" cy="908" r="14" fill="#00f" ${ink}/></g>
  <circle class="led" cx="1792" cy="944" r="11" fill="#00f"/><circle class="led" style="animation-delay:-.5s" cx="1824" cy="944" r="11" fill="#00f"/><path fill="#d8d6ff" d="M1740 1012h72v72h-72z"/><path fill="#00001e" d="M1752 1024h16v32h-16zM1784 1024h16v32h-16zM1752 1068h48v8h-48z"/><path class="led" fill="#8280ff" d="M1756 1028h8v24h-8zM1788 1028h8v24h-8z"/></g>`;

/** Debout devant le mur, derrière la table. */
export const floor = `<g data-depth="0.1">${plant}${cat}${arcade}</g>`;

const speaker = (x: number) => `<circle cx="${x}" cy="732" r="34" fill="#00001e"/><g class="cone"><circle cx="${x}" cy="732" r="24" fill="#8280ff"/><circle cx="${x}" cy="732" r="10" fill="#00001e"/></g>`;
const radio = `<g class="toy" data-toy="radio"><path fill="none" stroke="#00001e" stroke-width="10" d="M60 676V648H220V676"/><path fill="#fff" ${ink} d="M4 672H264V784H4Z"/><path fill="#d8d6ff" d="M8 768H260V782H8Z"/>${speaker(48)}${speaker(220)}
  <path fill="#00001e" d="M92 688H176V736H92Z"/>${range(7).map((i) => `<path class="eq" style="--i:${i}" data-px="" fill="#8280ff" d="M${96 + i * 11} 692h8v40h-8z"/>`).join("")}<path fill="#00f" d="M96 748h20v12h-20zM124 748h20v12h-20zM152 748h20v12h-20z"/>
  <path class="note" data-px="" fill="#00f" d="M20 612h20v8h-12v24h-12v-12h4z"/><path class="note late" data-px="" fill="#00f" d="M224 604h28v8h-20v24h-12v-12h4z"/></g>`;

const lava = `<g class="toy" data-toy="lava"><path fill="#00001e" ${ink} d="M1024 736H1088L1104 784H1008Z"/><path fill="#8280ff" d="M1028 740H1044L1032 780H1016Z"/><path fill="#0000be" ${ink} d="M1036 584H1076L1096 736H1016Z"/>
  ${[[1056, 716, 15], [1046, 720, 10], [1066, 712, 11], [1056, 724, 8]].map(([x, y, r], i) => `<circle class="blob" style="--i:${i}" data-px="" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join("")}<path fill="#00001e" ${ink} d="M1040 560H1072L1078 586H1034Z"/></g>`;

const dino = `<g class="toy" data-toy="dino"><g class="dino" transform="translate(1144 660) scale(4)"><path fill="#fff" d="M0 13L4 18H8L13 12V2L16 0H29L31 3V10L23 11H28V15H22V16H26V21H22L21 24V29H24V31H6V25L1 22Z"/><path fill="#00001e" d="M1 14L4 19H9L14 13V3L17 1H28L30 4V9L22 10V12H27V14H21V17H25V20H21L20 24V30H16V26H11V30H7V25L2 21Z"/><path fill="#fff" d="M19 4h3v3h-3z"/><path fill="#00f" d="M12 4h2v3h-2zM12 9h2v3h-2zM9 14h2v3h-2zM5 17h2v2h-2z"/></g></g>`;

/** Posé au fond de la table. */
export const shelfTop = `<g>${radio}${lava}${dino}</g>`;

/** Guirlande sous le bord de la table. */
export const garland = `<g class="tap" data-toy="garland"><path data-raw="" fill="transparent" d="M-300 1106H1560V1144H-300Z"/>${range(8).map((i) => {
  const x = -236 + i * 220;
  return `<path fill="none" stroke="#00001e" stroke-width="5" d="M${x} 1106Q${x + 110} 1150 ${x + 220} 1106"/>${[[28, 1116], [82, 1126], [138, 1126], [192, 1116]].map(([dx, y], k) => `<path class="bulb" style="--i:${(i * 4 + k) % 3}" data-px="" fill="${(i + k) % 2 ? "#fff" : "#8280ff"}" d="M${x + dx - 6} ${y}h12v12h-4v4h-4v-4h-4z"/>`).join("")}`;
}).join("")}</g>`;

/** Neige derrière les carreaux. */
export const snow = `<clipPath id="pane"><path d="M1024 -160H1256V484H1024Z"/></clipPath><g clip-path="url(#pane)">${range(14).map((i) => `<path class="flake" style="--i:${i}" data-px="" fill="#fff" d="M${1032 + ((i * 68) % 216)} -40h${i % 3 ? 4 : 8}v${i % 3 ? 4 : 8}h-${i % 3 ? 4 : 8}z"/>`).join("")}<path class="comet" data-px="" fill="#fff" d="M1240 -40h12v12h-12zM1252 -48h12v12h-12zM1264 -56h8v8h-8zM1276 -64h8v8h-8zM1292 -76h4v4h-4z"/></g>`;
