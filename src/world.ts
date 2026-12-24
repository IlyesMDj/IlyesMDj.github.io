// Décor de l'écran 1. Repère : 1200 x 1357, prolongé de chaque côté pour les écrans larges.
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rows = ["Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Backspace",
  "Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP Enter",
  "CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote",
  "ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight"].map((r) => r.split(" "));

function key(x: number, y: number, w: number, code: string, dark = false) {
  const p = (dx: number, dy: number) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`;
  return `<g class="key" data-code="${code}">
    <path fill="#00001e" d="M${p(-1, 11)} L${p(w + 1, 11)} L${p(w + 2, 21)} L${p(-2, 21)}Z"/>
    <path fill="${dark ? "#0000b4" : "#2a28e6"}" d="M${p(4, 0)} L${p(w - 4, 0)} L${p(w, 11)} L${p(0, 11)}Z"/>
    <path fill="${dark ? "#2a28e6" : "#7a78ff"}" d="M${p(4, 0)} L${p(w - 4, 0)} L${p(w - 3, 2.5)} L${p(3, 2.5)}Z"/></g>`;
}

function keyboard() {
  let out = "";
  const line = (y: number, l0: number, l1: number, r0: number, r1: number) => {
    const t = (y - 869) / 92;
    return [l0 + (l1 - l0) * t, r0 + (r1 - r0) * t];
  };
  rows.forEach((codes, r) => {
    const y = 869 + r * 16.5;
    const [l, right] = line(y, 178, 152, 799, 814);
    const step = (right - l) / 13;
    let x = l;
    codes.forEach((code, i) => {
      const w = step * (i === 0 || i === codes.length - 1 ? 1.5 : 1);
      out += key(x + 2.5, y, w - 5, code, i === 0 || i === codes.length - 1);
      x += w;
    });
    const [nl, nr] = line(y, 846, 858, 1030, 1061);
    const nw = (nr - nl) / 4;
    range(4).forEach((i) => (out += key(nl + i * nw + 2.5, y, nw - 5, `Numpad${r}${i}`)));
  });
  const y = 936;
  out += key(228, y, 46, "ControlLeft") + key(282, y, 392, "Space", true) + key(684, y, 46, "AltRight") + key(744, y, 46, "ControlRight");
  out += key(860, y, 94, "Numpad0", true) + key(964, y, 40, "NumpadDecimal") + key(1014, y, 44, "NumpadEnter");
  return out;
}

function sparkler(cx: number, cy: number, r: number, n: number) {
  return range(n)
    .map((i) => {
      const a = (i / n) * Math.PI * 2 + (i % 3) * 0.13;
      const k = r * (0.45 + ((i * 7) % 11) / 18);
      const at = (m: number) => `${(cx + Math.cos(a) * k * m).toFixed(1)} ${(cy + Math.sin(a) * k * m).toFixed(1)}`;
      return `<path class="spark" style="animation-delay:-${((i * 37) % 100) / 60}s" d="M${at(0.25)}L${at(1)}"/>`;
    })
    .join("");
}

const poster = `<g data-depth="0.35">
  <rect x="-112" y="-300" width="336" height="611" fill="#00000c"/>
  <text x="-98" y="92" class="poster-title">CODE</text>
  <g stroke="#d8d6ff" stroke-width="2">${sparkler(96, 164, 54, 34)}</g>
  <g stroke="#8280ff" stroke-width="2">${sparkler(-30, 178, 44, 26)}${sparkler(176, 186, 34, 22)}</g>
  <path fill="none" stroke="#4644ff" stroke-width="3" d="M96 164 L74 262M-30 178 L-14 262M176 186 L168 262"/>
  <path fill="url(#dots)" d="M-112 262c30-30 60-30 84-4 18-34 62-38 86-4 22-32 66-30 82 2 20-22 60-20 84 6v49H-112z"/>
  <text x="-96" y="294" class="poster-small">ILYÉS MEDJDOUB, PARIS, 2026</text></g>`;

const nightWindow = `<g data-depth="0.35">
  <rect x="960" y="-600" width="600" height="1141" fill="#0000be" stroke="#00001e" stroke-width="3"/>
  <rect x="960" y="-600" width="26" height="1139" fill="#0000e6"/>
  <rect x="1021" y="-600" width="478" height="1084" fill="#00001e"/>
  <g fill="#d8d6ff">${range(26).map((i) => `<rect class="star" style="animation-delay:-${(i * 0.73) % 4}s" x="${1030 + ((i * 97) % 460)}" y="${-120 + ((i * 53) % 330)}" width="4" height="4"/>`).join("")}</g>
  <circle cx="1398" cy="60" r="40" fill="#d8d6ff"/><circle cx="1398" cy="60" r="40" fill="url(#dots)" opacity=".5"/><circle cx="1380" cy="50" r="36" fill="#00001e"/>
  <rect x="1021" y="392" width="478" height="92" fill="#00007a"/><rect x="1021" y="392" width="478" height="40" fill="url(#dotsDark)"/>
  <g fill="none" stroke="#2a28e6" stroke-width="5"><path d="M1062 432 L1092 268 L1122 432M1282 432 L1312 268 L1342 432M1084 268 H1320"/>
  <g class="swing"><path stroke-width="2.5" d="M1150 268V386M1186 268V386"/><path stroke-width="7" d="M1144 388H1192"/></g>
  <g class="swing late"><path stroke-width="2.5" d="M1222 268V386M1258 268V386"/><path stroke-width="7" d="M1216 388H1264"/></g></g>
  <path fill="#7a78ff" d="M1131-600h29V207h-29zM1360-600h29V207h-29zM1021 98h478v18H1021zM1021 207h478v30H1021z"/></g>`;

const monitor = `<g data-depth="0.12"><path fill="#0000aa" stroke="#00001e" stroke-width="2" d="M297 645H919L939 678H281Z"/>
  <rect x="277" y="77" width="662" height="570" rx="36" fill="url(#shell)" stroke="#00003c" stroke-width="2.5"/>
  <rect x="309" y="115" width="598" height="462" rx="24" fill="url(#bezel)"/>
  <g id="glow"><rect x="326" y="132" width="564" height="426" rx="44" fill="#fff" filter="url(#blur)"/>
  <rect x="343" y="146" width="532" height="395" rx="28" fill="#fff"/></g>
  <rect id="crt" x="343" y="146" width="532" height="395" rx="28" fill="#fff" opacity="0"/>
  <rect x="343" y="146" width="532" height="395" rx="28" fill="url(#scan)"/>
  <g id="screen-text">
    <g class="wide"><text x="364" y="392"><tspan x="364">ILYÉS</tspan><tspan x="364" dy="21">MEDJDOUB</tspan></text>
    <text x="604" y="392" text-anchor="middle"><tspan x="604" data-line="screenRole.0"/><tspan x="604" dy="21" data-line="screenRole.1"/></text>
    <text x="854" y="392" text-anchor="end"><tspan x="854" data-line="screenSkills.0"/><tspan x="854" dy="21" data-line="screenSkills.1"/><tspan x="854" dy="21" data-line="screenSkills.2"/></text>
    <path class="rule" d="M427 463H773"/>
    <text x="604" y="494" text-anchor="middle"><tspan x="604" data-line="screenStatus.0"/><tspan x="604" dy="21" data-line="screenStatus.1"/></text></g>
    <g class="tall"><text x="604" y="392" text-anchor="middle"><tspan x="604">ILYÉS MEDJDOUB</tspan><tspan x="604" dy="44" data-line="screenRole.0"/><tspan x="604" dy="38" data-line="screenRole.1"/></text>
    <path class="rule" d="M427 502H773"/></g>
  </g>
  <path stroke="#00001e" stroke-width="4" d="M278 601H938"/>
  <path fill="none" stroke="#00001e" stroke-width="4" d="M796 601V646M796 629H863V601"/>
  <circle id="power" cx="811" cy="616" r="8" fill="#00003c"/><circle cx="825" cy="612" r="4" fill="#00003c"/><circle class="led" cx="836" cy="612" r="4" fill="#00f"/>
  <rect x="281" y="676" width="658" height="155" fill="#d8d6ff" stroke="#00003c" stroke-width="2.5"/>
  <path fill="#7a78ff" d="M298 689H642V703H298Z"/><path fill="#0000be" d="M298 703H642V710H298Z"/>
  <rect x="647" y="689" width="262" height="130" fill="#0000aa"/>
  <path stroke="#0000be" stroke-width="2" d="M647 706H909M647 722H909M647 738H909"/>
  <path fill="#00001e" d="M654 778H900V784H654Z"/><rect x="738" y="758" width="68" height="52" fill="#0000d2"/>
  <rect class="led" x="664" y="762" width="16" height="6" fill="#8280ff"/>
  <g class="stickers" fill="none" stroke-linejoin="round" shape-rendering="crispEdges">
    ${[["M324 740 L348 735 L353 761 L329 766Z", 0], ["M371 739 L391 723 L395 751Z", 1], ["M338 783 L365 808 M365 782 L339 809", 2], ["M392 764a14 14 0 1 0 .1 0Z", 3]]
      .map(([d, i]) => `<g class="sticker"><path stroke="#fff" stroke-width="15" d="${d}"/><path stroke="${i === 2 ? "#00003c" : "#0000be"}" stroke-width="8" d="${d}"/></g>`)
      .join("")}</g></g>`;

const cup = `<g data-depth="-0.2"><g class="steam" fill="url(#vapor)">
  <path d="M1062 660c-34-36 22-58 4-92-8-16-20-24-12-46h28c-6 20 14 30 16 52 2 34-32 50-10 86z"/>
  <path d="M1108 660c-30-30 26-58 14-88-8-20-26-22-18-50h60c-22 28-22 46-24 62-4 32-30 48-12 76z"/></g>
  <ellipse cx="1087" cy="774" rx="59" ry="9" fill="#4644ff"/>
  <path fill="none" stroke="#00003c" stroke-width="13" d="M1140 692c34-6 38 36 4 46"/><path fill="none" stroke="#0000be" stroke-width="8" d="M1140 692c34-6 38 36 4 46"/>
  <path fill="#0000be" stroke="#00003c" stroke-width="2.5" d="M1029 672H1145V735Q1145 777 1104 777H1070Q1029 777 1029 735Z"/>
  <path fill="#d8d6ff" d="M1031 671Q1087 682 1144 671V676Q1087 688 1031 676Z"/></g>`;

const extras = `<g data-depth="-0.3"><g transform="translate(-250 800)">
  ${range(3).map((i) => `<g transform="translate(${[0, 16, 5][i]} ${-i * 13})" stroke="#00001e" stroke-width="2.5" stroke-linejoin="round"><path fill="${["#0000be", "#8280ff", "#0000be"][i]}" d="M0 62H150V74H0Z"/><path fill="${["#2a28e6", "#d8d6ff", "#2a28e6"][i]}" d="M18 0H132L150 62H0Z"/><path fill="#fff" d="M30 30H120L127 62H23Z"/><path fill="#8280ff" d="M50 0H102L105 18H47Z"/></g>`).join("")}</g>
  <path fill="none" stroke="#8280ff" stroke-width="5" d="M1236 884C1230 830 1300 800 1420 760"/>
  <path fill="#d8d6ff" stroke="#00001e" stroke-width="3" d="M1194 930Q1200 880 1238 880T1288 930L1298 988Q1296 1012 1246 1012T1190 988Z"/>
  <path fill="none" stroke="#00001e" stroke-width="3" d="M1193 934Q1240 946 1289 934M1240 881V940"/></g>`;

export const world = `<svg id="stage" viewBox="90 40 1020 1110" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
  <defs>
    <linearGradient id="shell" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e0deff"/><stop offset=".5" stop-color="#f4f3ff"/><stop offset="1" stop-color="#dad8ff"/></linearGradient>
    <linearGradient id="bezel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0000f0"/><stop offset=".3" stop-color="#00005a"/><stop offset="1" stop-color="#00003c"/></linearGradient>
    <linearGradient id="vapor" gradientUnits="userSpaceOnUse" x1="0" y1="522" x2="0" y2="660"><stop stop-color="#8280ff" stop-opacity="0"/><stop offset=".45" stop-color="#8280ff"/><stop offset="1" stop-color="#8280ff"/></linearGradient>
    <filter id="blur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="11"/></filter>
    <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#2a28e6" d="M0 0h4v4H0zM4 4h4v4H4z"/></pattern>
    <pattern id="dotsDark" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#00001e" d="M0 0h4v4H0zM4 4h4v4H4z"/></pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><path fill="#00f" fill-opacity=".05" d="M0 0h4v1.5H0z"/></pattern>
    <pattern id="wall" x="57" width="62.8" height="100" patternUnits="userSpaceOnUse"><path fill="#4644dc" d="M0 0h1.6v100H0z"/></pattern>
  </defs>
  <rect x="-3000" y="-2000" width="7200" height="2700" fill="#fff"/><rect x="-3000" y="-2000" width="7200" height="2700" fill="url(#wall)"/>
  ${poster}${nightWindow}
  <rect x="-3000" y="647" width="7200" height="4000" fill="#00003c"/>
  <path fill="#00002a" d="M84 1042H1116L1330 1700V4600H-130V1700Z"/>
  <rect x="-16" y="690" width="1232" height="213" rx="106" fill="#d8d6ff" stroke="#00000c" stroke-width="6"/>
  <ellipse cx="655" cy="797" rx="474" ry="82" fill="#8280ff"/>
  ${monitor}${cup}${extras}
  <g data-depth="-0.3"><path fill="#d8d6ff" stroke="#00001e" stroke-width="2.5" d="M147 847H1048L1127 976H70Z"/>
  <path fill="#8280ff" d="M147 847H1048L1054 857C900 857 860 864 780 864L164 860L96 974H71Z"/>
  <path fill="#00001e" d="M176 880H800L815 948H790V960H226V948H150ZM846 880H1032L1062 960H858Z"/>
  ${keyboard()}
  <path fill="#0000aa" stroke="#00001e" stroke-width="2.5" d="M70 976H1128V1001H72Z"/><path fill="#0000be" d="M72 1002H1127L1116 1042H86Z"/></g>
</svg>`;
