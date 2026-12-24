// Petites images des programmes : une même graine donne toujours le même dessin. Repère : 120 x 120.
const INK = "#00001e", BLUE = "#0000ff", MID = "#8280ff", PALE = "#d8d6ff";
const pick = (seed: number, salt: number, n: number) => Math.floor(Math.abs((Math.sin(seed * 12.99 + salt * 78.23) * 43758.5) % 1) * n);
/** La trame est la seule touche de pixels : elle sert aux ombres. */
const dots = `<pattern id="shade" width="4" height="4" patternUnits="userSpaceOnUse"><path fill="${BLUE}" d="M0 0h2v2H0zM2 2h2v2H2z"/></pattern>`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const stars = (seed: number) => `<path fill="#fff" d="${range(16).map((i) => `M${pick(seed, i, 118)} ${pick(seed, i + 40, 70)}h2v2h-2z`).join("")}"/>`;

/** Pochette ou affiche : planète, coucher de soleil, montagne, ville ou vagues. */
export function scene(seed: number) {
  const x = 38 + pick(seed, 1, 44), r = 20 + pick(seed, 2, 12);
  const sky = [INK, BLUE, PALE][pick(seed, 3, 3)];
  const sun = sky === PALE ? BLUE : "#fff";
  const front = sky === INK ? BLUE : INK;
  const disc = (cy: number) => `<circle cx="${x}" cy="${cy}" r="${r}" fill="${sun}"/><path fill="url(#shade)" d="M${x} ${cy - r}a${r} ${r} 0 0 1 0 ${r * 2}q${r * 0.7} ${-r} 0 ${-r * 2}z"/>`;
  const views = [
    () => `${disc(56)}<ellipse cx="${x}" cy="56" rx="${r + 20}" ry="8" fill="none" stroke="${MID}" stroke-width="5" transform="rotate(-18 ${x} 56)"/><path fill="${sun}" d="M${x - r} 56a${r} ${r} 0 0 1 ${r * 2} 0z" transform="rotate(-18 ${x} 56)"/>`,
    () => `${disc(60)}${range(5).map((i) => `<path fill="${sky}" d="M0 ${58 + i * 6}h120v${1 + i}H0z"/>`).join("")}<path fill="${front}" d="M0 86h120v34H0z"/><path stroke="${sun}" stroke-width="3" d="M${x - 16} 94h32M${x - 10} 102h24M${x - 6} 110h12"/>`,
    () => `${disc(38)}<path fill="${MID}" d="M-10 120 34 52 76 120z"/><path fill="${front}" d="M30 120 ${66 + pick(seed, 4, 20)} 44 134 120z"/><path fill="#fff" d="M${66 + pick(seed, 4, 20)} 44l-10 20 7-4 5 7 6-7 7 4z"/>`,
    () => `${disc(36)}${range(8).map((i) => { const h = 26 + pick(seed, i + 9, 44); return `<path fill="${i % 2 ? front : MID}" d="M${i * 15} ${120 - h}h15v${h}h-15z"/><path fill="#fff" d="M${i * 15 + 4} ${126 - h}h3v4h-3zM${i * 15 + 9} ${136 - h}h3v4h-3z"/>`; }).join("")}`,
    () => `${disc(44)}${range(4).map((i) => `<path fill="${[MID, front, BLUE, INK][i]}" d="M${-20 - i * 9} ${70 + i * 13}q15-14 30 0t30 0 30 0 30 0 30 0 30 0V130H-60z"/>`).join("")}`,
  ];
  return `${dots}<path fill="${sky}" d="M0 0h120v120H0z"/>${sky === PALE ? "" : stars(seed)}${views[pick(seed, 5, views.length)]()}`;
}

/** Visage inventé pour un compte fictif. */
export function portrait(seed: number) {
  const dark = pick(seed, 1, 2) ? INK : BLUE;
  const hair = [
    "M32 58Q28 22 60 20 92 22 88 58L80 42Q60 46 44 36L38 46Z",
    "M30 92Q22 20 60 18 98 20 90 92H78V46Q60 44 46 36 42 44 42 50V92Z",
    "M34 48Q30 24 60 22 90 24 86 48L78 38 70 44 62 36 54 44 46 36 40 44Z",
    "M60 6a12 12 0 0 1 10 18Q90 26 88 56 78 36 60 36T32 56Q30 26 50 24A12 12 0 0 1 60 6Z",
  ][pick(seed, 2, 4)];
  const eyes = pick(seed, 3, 3) ? `<path fill="${INK}" d="M47 57h6v8h-6zM67 57h6v8h-6z"/>` : `<g fill="none" stroke="${INK}" stroke-width="3"><circle cx="49" cy="60" r="8"/><circle cx="71" cy="60" r="8"/><path d="M57 60h6"/></g><path fill="${INK}" d="M47 58h4v5h-4zM69 58h4v5h-4z"/>`;
  const mouth = ["M50 76q10 9 20 0", "M52 78h16", "M50 74q10 14 20 0z"][pick(seed, 4, 3)];
  return `${dots}<path fill="${pick(seed, 5, 2) ? PALE : MID}" d="M0 0h120v120H0z"/><path fill="${dark}" d="M14 120q4-28 34-30h24q30 2 34 30z"/><path fill="#fff" d="M50 80h20v14q-10 10-20 0z"/>
    <path fill="#fff" d="M36 50q0-22 24-22t24 22v14q0 22-24 24-24-2-24-24z"/><path fill="url(#shade)" opacity=".5" d="M72 34q12 6 12 22v8q0 20-20 24 10-8 10-24z"/>${eyes}<path fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" d="${mouth}"/><path fill="${dark}" d="${hair}"/>`;
}

/** Fleur seule : 0 marguerite, 1 tulipe. Repère : 40 x 72, tige vers le bas. */
export const bloom = (kind: number) => `<path fill="none" stroke="${INK}" stroke-width="3" d="M20 24V72"/><path fill="${MID}" stroke="${INK}" stroke-width="1.500" d="M20 58Q22 44 36 42 36 56 20 62ZM20 64Q18 52 5 50 6 62 20 68Z"/>` + (kind
  ? `<path fill="${BLUE}" stroke="${INK}" stroke-width="1.500" d="M6 6L14 12 20 2 26 12 34 6Q38 32 20 34 2 32 6 6Z"/><path fill="${MID}" d="M20 8Q28 20 20 32 12 20 20 8Z"/>`
  : `${range(8).map((i) => `<ellipse cx="20" cy="8" rx="5.500" ry="8.500" fill="${i % 2 ? BLUE : MID}" stroke="${INK}" stroke-width="1" transform="rotate(${i * 45} 20 20)"/>`).join("")}<circle cx="20" cy="20" r="6" fill="#fff" stroke="${INK}" stroke-width="1.500"/>`);
