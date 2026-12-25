/** Transforme un dessin en texte (# = pixel) en tracé SVG. */
export function pixels(rows: string[], size: number, mirror = false) {
  return rows
    .flatMap((row, y) => [...(mirror ? row + [...row].reverse().join("") : row)].map((c, x) => (c === "#" ? `M${+(x * size).toFixed(2)} ${+(y * size).toFixed(2)}h${size}v${size}h-${size}z` : "")))
    .join("");
}
