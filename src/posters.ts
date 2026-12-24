// Affiches originales : aucun personnage ni logo existant.
type Poster = { x: number; y: number; w: number; h: number; art: string };

/** Transforme un dessin en texte (# = pixel) en tracé SVG. */
export function pixels(rows: string[], size: number, mirror = false) {
  return rows
    .flatMap((row, y) =>
      [...(mirror ? row + [...row].reverse().join("") : row)].map((c, x) => (c === "#" ? `M${x * size} ${y * size}h${size}v${size}h-${size}z` : "")),
    )
    .join("");
}

const text = (x: number, y: number, size: number, value: string, fill: string, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" class="poster-text ${extra}">${value}</text>`;

const petals = Array.from({ length: 12 }, (_, i) =>
  `<path class="petal" style="animation-delay:-${(i * 0.83) % 7}s" fill="${i % 3 ? "#8280ff" : "#fff"}" d="M${(i * 47) % 190} -14h8v4h4v6h-8v-4h-4z"/>`).join("");

const ronin = `<rect width="190" height="270" fill="#d8d6ff"/><circle cx="104" cy="104" r="68" fill="#00f"/>
  <rect y="104" width="190" height="70" fill="url(#dotsLight)"/>
  <path fill="#00001e" d="M0 226Q60 186 118 204T190 214V270H0Z"/>
  <path fill="#00001e" d="M94 206l5-46-14-26 10-24-22-6 32-19 33 17-20 7 6 22 9 40-10 34h-7l-6-26-8 27z"/>
  <path stroke="#00001e" stroke-width="4" fill="none" d="M88 142L42 176"/><path stroke="#fff" stroke-width="2.5" d="M60 163L18 192"/>
  <path class="scarf" fill="#8280ff" d="M96 116q26 -8 44 4t42 -4l-6 12q-20 10-40 0t-40 0z"/>
  ${petals}${text(10, 34, 30, "浪", "#00003c", "jp")}${text(10, 66, 30, "人", "#00003c", "jp")}${text(12, 258, 22, "RONIN", "#fff")}`;

const mechaHead = ["............#...", ".#..........##..", ".##.........###.", "..##....########", "..###.##########", "...#############", "...####.########", "...###...#######", "...##.....######", "...##......#####", "...####.....####", "...#######..####", "....############", "....####.#.#.#.#", ".....###.#.#.#.#", "......##########", ".......#########", ".........#######"];
const mecha = `<rect width="315" height="265" fill="#00f"/><g stroke="#4644ff" stroke-width="5">${Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return `<path d="M${157 + Math.cos(a) * 95} ${118 + Math.sin(a) * 95}L${157 + Math.cos(a) * 260} ${118 + Math.sin(a) * 260}"/>`;
  }).join("")}</g>
  <g transform="translate(61 34)"><path fill="#00001e" transform="translate(6 6)" d="${pixels(mechaHead, 6, true)}"/><path fill="#fff" d="${pixels(mechaHead, 6, true)}"/>
  <g class="mecha-eyes" fill="#00f"><path d="M40 52h20v8H40zM132 52h20v8h-20z"/></g></g>
  <rect y="205" width="315" height="60" fill="#00001e"/>${text(14, 246, 34, "MECHA-93", "#fff")}${text(236, 246, 30, "起動", "#8280ff", "jp blink")}`;

const alien = ["...##", "..###", ".####", "###..", "##...", "###..", ".####", "#.#.#", "#.#.."];
const arcade = `<rect width="190" height="250" fill="#00000c"/>${text(16, 34, 24, "ARCADE", "#fff")}
  <g class="aliens">${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<path fill="${["#fff", "#8280ff", "#4644ff"][r]}" transform="translate(${18 + c * 38} ${54 + r * 36})" d="${pixels(alien, 2.8, true)}"/>`).join("")).join("")}</g>
  <path fill="#fff" d="M88 206h6v-8h4v8h6v8H88z"/><path class="laser" fill="#d8d6ff" d="M94 186h4v12h-4z"/>${text(20, 238, 17, "INSERT COIN", "#d8d6ff", "blink")}`;

const slime = ["....####", "..######", ".#######", ".###.###", "####.###", "########", "########", ".#######"];
const sword = ["...........##", "..........###", ".........###.", "........###..", ".......###...", "......###....", ".#...###.....", ".##.###......", "..####.......", "...###.......", "..#.##.......", "##....#......", "##..........."];
const heart = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
const quest = `<rect width="205" height="270" fill="#00f"/><rect x="8" y="8" width="189" height="254" fill="none" stroke="#fff" stroke-width="4"/>
  ${text(26, 52, 32, "QUEST", "#fff")}<g fill="#fff">${[0, 1, 2].map((i) => `<path transform="translate(${28 + i * 28} 66)" d="${pixels(heart, 3)}"/>`).join("")}</g>
  <path fill="#d8d6ff" transform="translate(98 84)" d="${pixels(sword, 6)}"/>
  <g class="slime"><path fill="#00001e" transform="translate(26 158)" d="${pixels(slime, 5, true)}"/></g>
  <path fill="#00003c" d="M12 200H193V258H12z"/>${text(22, 236, 18, "PRESS START", "#fff", "blink")}`;

const eye = (x: number, flip: number) => `<g transform="translate(${x} 92) scale(${flip} 1)"><path fill="#fff" d="M-38 -12Q0 -44 40 -16Q38 30 4 34Q-28 30 -38 -12Z"/>
  <ellipse cx="2" cy="4" rx="20" ry="27" fill="#00f"/><ellipse cx="2" cy="8" rx="10" ry="15" fill="#00001e"/><circle cx="-6" cy="-10" r="7" fill="#fff"/><circle cx="10" cy="17" r="4" fill="#fff"/>
  <path fill="none" stroke="#00001e" stroke-width="8" d="M-44 -8Q0 -50 46 -18L54 -30"/><path stroke="#00001e" stroke-width="6" d="M-34 -52L34 -64"/></g>`;
const gaze = `<rect width="205" height="250" fill="#d8d6ff"/><rect width="205" height="250" fill="url(#dotsLight)" opacity=".5"/><path fill="#fff" d="M0 34H205V150H0Z"/>
  <g class="anime-eyes">${eye(52, -1)}${eye(153, 1)}</g><path fill="#00001e" d="M0 0H205V22L188 52 170 24 148 62 130 22 104 50 84 20 58 60 40 24 18 54 0 22Z"/>
  <rect y="172" width="205" height="78" fill="#00001e"/>${text(18, 228, 54, "つづく", "#fff", "jp")}`;

const wall: Poster[] = [
  { x: -332, y: 58, w: 190, h: 270, art: ronin },
  { x: -332, y: 356, w: 190, h: 250, art: arcade },
  { x: -100, y: 346, w: 315, h: 265, art: mecha },
  { x: 1326, y: 50, w: 205, h: 270, art: quest },
  { x: 1326, y: 350, w: 205, h: 250, art: gaze },
];

export const posters = wall
  .map(({ x, y, w, h, art }, i) => `<g data-depth="0.35"><g class="poster" transform="translate(${x} ${y})"><clipPath id="poster${i}"><rect width="${w}" height="${h}"/></clipPath>
    <rect x="5" y="6" width="${w}" height="${h}" fill="#8280ff" opacity=".6"/><g clip-path="url(#poster${i})">${art}</g><rect width="${w}" height="${h}" fill="none" stroke="#00001e" stroke-width="4"/>
    <path fill="#00f" d="M${w / 2 - 24} -9h48v18h-48z" opacity=".75"/></g></g>`)
  .join("");
