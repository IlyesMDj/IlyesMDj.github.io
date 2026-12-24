// La chambre est dessinée dans tools/room, puis convertie en gros pixels par tools/room.html.
import raw from "./room.svg?raw";

/** Transforme un dessin en texte (# = pixel) en tracé SVG. */
export function pixels(rows: string[], size: number, mirror = false) {
  return rows
    .flatMap((row, y) => [...(mirror ? row + [...row].reverse().join("") : row)].map((c, x) => (c === "#" ? `M${+(x * size).toFixed(2)} ${+(y * size).toFixed(2)}h${size}v${size}h-${size}z` : "")))
    .join("");
}

/** Les cases s'ouvrent jusqu'à la date du jour, comme sur mon vrai calendrier. Tout tombe sur la grille de 4. */
function advent() {
  const now = new Date();
  const today = now.getMonth() === 11 ? now.getDate() : 0;
  const text = (x: number, y: number, size: number, value: string, fill: string) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" class="poster-text">${value}</text>`;
  const doors = Array.from({ length: 24 }, (_, i) => {
    const n = i + 1;
    const [x, y] = [16 + (i % 6) * 48, 56 + Math.floor(i / 6) * 52];
    if (n < today) return `<path fill="#000" d="M${x} ${y}h40v44h-40z"/><path fill="#fff" d="M${x - 8} ${y + 4}h8v40h-8z"/><path fill="#fff" transform="translate(${x + 10} ${y + 12})" d="${pixels(["..#..", ".###.", "#####", ".###.", ".#.#."], 4)}"/>`;
    return `<path fill="${n === today ? "#fff" : "#000"}" ${n === today ? 'class="blink"' : ""} d="M${x} ${y}h40v44h-40z"/>${n === today ? "" : `<path fill="#00f" d="M${x + 4} ${y + 4}h32v36h-32z"/>`}${text(x + (n < 10 ? 13 : 6), y + 30, 20, String(n), n === today ? "#00f" : "#fff")}`;
  }).join("");
  return `<g data-open="event-avent" shape-rendering="crispEdges"><g transform="translate(-116 332)"><path fill="#000" d="M8 8H324V284H8z"/><path fill="#000" d="M-4 -4H320V276H-4z"/><path fill="#00f" d="M0 44H316V272H0z"/>${text(14, 30, 26, "L'AVENT-URE", "#fff")}<path fill="#fff" d="M152 -8h12v12h-12z"/>${doors}</g></g>`;
}

export const world = raw.replace("<!--advent-->", advent);
