import { floor, garland, shelfTop, snow } from "./alive";
import { gear, wall } from "./objects";

// Décor de l'écran 1. Repère : 1200 x 1357, prolongé de chaque côté pour les écrans larges.
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rows = ["Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Backspace",
  "Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP Enter",
  "CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote",
  "ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight"].map((r) => r.split(" "));

function key(x: number, y: number, w: number, code: string, dark = false) {
  const p = (dx: number, dy: number) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`;
  return `<g class="key" data-px data-code="${code}">
    <path fill="#00001e" d="M${p(-1, 12)} L${p(w + 1, 12)} L${p(w + 2, 20)} L${p(-2, 20)}Z"/>
    <path fill="${dark ? "#0000b4" : "#2a28e6"}" d="M${p(4, 0)} L${p(w - 4, 0)} L${p(w, 12)} L${p(0, 12)}Z"/>
    <path fill="${dark ? "#2a28e6" : "#7a78ff"}" d="M${p(4, 0)} L${p(w - 4, 0)} L${p(w - 3, 4)} L${p(3, 4)}Z"/></g>`;
}

function keyboard() {
  let out = "";
  const line = (y: number, l0: number, l1: number, r0: number, r1: number) => {
    const t = (y - 869) / 92;
    return [l0 + (l1 - l0) * t, r0 + (r1 - r0) * t];
  };
  rows.forEach((codes, r) => {
    const y = 868 + r * 16;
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

const poster = `<g data-depth="0.35" data-open="event-42">
  <rect x="-112" y="-300" width="336" height="611" fill="#00000c"/>
  <text x="-98" y="92" class="poster-title">42</text>
  <g stroke="#d8d6ff" stroke-width="2">${sparkler(96, 164, 54, 34)}</g>
  <g stroke="#8280ff" stroke-width="2">${sparkler(-30, 178, 44, 26)}${sparkler(176, 186, 34, 22)}</g>
  <path fill="none" stroke="#4644ff" stroke-width="3" d="M96 164 L74 262M-30 178 L-14 262M176 186 L168 262"/>
  <path fill="url(#dots)" d="M-112 262c30-30 60-30 84-4 18-34 62-38 86-4 22-32 66-30 82 2 20-22 60-20 84 6v49H-112z"/>
  <text x="-96" y="294" class="poster-small">HACKATHON AI FIRST, NOV. 2026</text></g>`;

const nightWindow = `<g class="tap" data-toy="window" data-depth="0.35">
  <rect x="960" y="-600" width="350" height="1141" fill="#0000be" stroke="#00001e" stroke-width="3"/>
  <rect x="960" y="-600" width="26" height="1139" fill="#0000e6"/>
  <rect x="1021" y="-600" width="238" height="1084" fill="#00001e"/>
  <g fill="#d8d6ff">${range(26).map((i) => `<rect class="star" style="animation-delay:-${(i * 0.73) % 4}s" x="${1030 + ((i * 97) % 220)}" y="${-120 + ((i * 53) % 330)}" width="4" height="4"/>`).join("")}</g>
  <circle cx="1212" cy="66" r="40" fill="#d8d6ff"/><circle cx="1212" cy="66" r="40" fill="url(#dots)" opacity=".5"/><circle cx="1196" cy="56" r="36" fill="#00001e"/>
  <rect x="1021" y="392" width="238" height="92" fill="#00007a"/><rect x="1021" y="392" width="238" height="40" fill="url(#dotsDark)"/>
  <g fill="none" stroke="#2a28e6" stroke-width="6" transform="translate(266 122) scale(.72)"><path d="M1062 432 L1092 268 L1122 432M1282 432 L1312 268 L1342 432M1084 268 H1320"/>
  <g class="swing"><path stroke-width="2.5" d="M1150 268V386M1186 268V386"/><path stroke-width="7" d="M1144 388H1192"/></g>
  <g class="swing late"><path stroke-width="2.5" d="M1222 268V386M1258 268V386"/><path stroke-width="7" d="M1216 388H1264"/></g></g>
  ${snow}
  <path fill="#7a78ff" d="M1131-600h29V207h-29zM1021 98h238v18H1021zM1021 207h238v30H1021z"/></g>`;

const monitor = `<g data-depth="0.12"><path fill="#0000aa" stroke="#00001e" stroke-width="2" d="M297 645H919L939 678H281Z"/>
  <rect x="277" y="77" width="662" height="570" rx="36" fill="url(#shell)" stroke="#00003c" stroke-width="2.5"/>
  <rect x="309" y="115" width="598" height="462" rx="24" fill="url(#bezel)"/>
  <g id="glow"><rect x="326" y="132" width="564" height="426" rx="44" fill="#fff" filter="url(#blur)"/>
  <rect x="343" y="146" width="532" height="395" rx="28" fill="#fff"/></g>
  <rect id="crt" data-px="" x="343" y="146" width="532" height="395" rx="28" fill="#fff" opacity="0"/>
  <rect x="343" y="146" width="532" height="395" rx="28" fill="url(#scan)"/>
  <g id="screen-text">
    <g class="wide"><text x="364" y="392"><tspan x="364">ILYÉS</tspan><tspan x="364" dy="24">MEDJDOUB</tspan></text>
    <text x="604" y="392" text-anchor="middle"><tspan x="604" data-line="screenRole.0"/><tspan x="604" dy="24" data-line="screenRole.1"/></text>
    <text x="854" y="392" text-anchor="end"><tspan x="854" data-line="screenSkills.0"/><tspan x="854" dy="24" data-line="screenSkills.1"/><tspan x="854" dy="24" data-line="screenSkills.2"/></text>
    <path class="rule" fill="none" stroke="#00f" stroke-width="4" d="M427 463H773"/>
    <text x="604" y="494" text-anchor="middle"><tspan x="604" data-line="screenStatus.0"/><tspan x="604" dy="24" data-line="screenStatus.1"/></text></g>
    <g class="tall"><text x="604" y="392" text-anchor="middle"><tspan x="604">ILYÉS MEDJDOUB</tspan><tspan x="604" dy="44" data-line="screenRole.0"/><tspan x="604" dy="38" data-line="screenRole.1"/></text>
    <path class="rule" fill="none" stroke="#00f" stroke-width="4" d="M427 502H773"/></g>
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

const cup = `<g id="cup" class="tap" data-toy="cup" data-depth="-0.2" transform="translate(-1196 60)"><g class="steam" data-px fill="url(#vapor)">
  <path d="M1062 660c-34-36 22-58 4-92-8-16-20-24-12-46h28c-6 20 14 30 16 52 2 34-32 50-10 86z"/>
  <path d="M1108 660c-30-30 26-58 14-88-8-20-26-22-18-50h60c-22 28-22 46-24 62-4 32-30 48-12 76z"/>
  <path d="M1086 662c-26-26 18-44 4-74-8-18-14-26-4-52h22c-8 24 10 36 10 58 0 30-26 40-8 68z"/></g>
  <ellipse cx="1087" cy="774" rx="59" ry="9" fill="#4644ff"/>
  <g class="mug"><path fill="none" stroke="#00003c" stroke-width="13" d="M1140 692c34-6 38 36 4 46"/><path fill="none" stroke="#0000be" stroke-width="8" d="M1140 692c34-6 38 36 4 46"/>
  <path fill="#0000be" stroke="#00003c" stroke-width="2.5" d="M1029 672H1145V735Q1145 777 1104 777H1070Q1029 777 1029 735Z"/>
  <ellipse cx="1087" cy="672" rx="58" ry="11" fill="#d8d6ff" stroke="#00003c" stroke-width="2.5"/>
  <clipPath id="brim"><ellipse cx="-109" cy="733" rx="51" ry="7.5"/></clipPath>
  <g clip-path="url(#brim)"><g class="coffee"><path fill="#00003c" d="M1030 664H1146V690H1030Z"/><g class="ripples" fill="none" stroke="#8280ff" stroke-width="2"><ellipse cx="1087" cy="673" rx="40" ry="5.5"/><ellipse cx="1087" cy="673" rx="40" ry="5.5"/></g></g></g></g></g>`;

/** Console portable dessinée pour le site : un petit jeu tourne sur son écran. */
const handheld = `<g id="console"><path fill="#00000c" opacity=".55" d="M-292 1040H-22L-34 1062H-280Z"/><g class="body">
  <rect x="-300" y="922" width="280" height="128" rx="30" fill="#0000be" stroke="#00001e" stroke-width="3"/><rect x="-300" y="916" width="280" height="122" rx="30" fill="#d8d6ff" stroke="#00001e" stroke-width="3"/>
  <rect x="-224" y="928" width="128" height="98" rx="8" fill="#00003c"/>
  <clipPath id="lcd"><path d="M-214 938H-106V1016H-214Z"/></clipPath>
  <g clip-path="url(#lcd)"><path fill="#fff" d="M-214 938H-106V1016H-214Z"/><path fill="url(#dots)" d="M-214 1003H-106V1016H-214Z"/><path fill="#00f" d="M-214 1000H-106V1003H-214Z"/>
  <path class="cloud" fill="#8280ff" d="M-106 954h20v5h-20zM-101 949h10v5h-10z"/>
  <path class="obstacle" fill="#00003c" d="M-104 984h8v16h-8zM-108 988h4v5h-4zM-96 986h4v5h-4z"/>
  <path class="runner" fill="#00f" d="M-196 978h12v4h4v8h-4v6h-4v4h-4v-4h-4v4h-4v-6h-4v-8h8z"/></g>
  <g class="pad"><path fill="#00003c" d="M-271 958h14v12h12v14h-12v12h-14v-12h-12v-14h12z"/></g>
  <circle class="btn-a" cx="-45" cy="962" r="11" fill="#00f" stroke="#00001e" stroke-width="2.5"/><circle class="btn-b" cx="-70" cy="988" r="11" fill="#00f" stroke="#00001e" stroke-width="2.5"/>
  <path fill="#8280ff" d="M-66 1012h30v4h-30zM-66 1020h30v4h-30z"/></g></g>`;

const extras = `<g data-depth="-0.3">
  ${handheld}
  ${gear}
  <g id="desk-mouse"><path fill="#00000c" opacity=".55" d="M1196 1000Q1246 1030 1306 1000L1300 1020Q1246 1036 1200 1018Z"/>
  <g class="body"><path fill="#d8d6ff" stroke="#00001e" stroke-width="3" d="M1194 930Q1200 880 1238 880T1288 930L1298 988Q1296 1012 1246 1012T1190 988Z"/>
  <path class="left-button" fill="#fff" stroke="#00001e" stroke-width="3" d="M1194 932Q1202 881 1240 881V940Q1214 938 1194 932Z"/>
  <path fill="none" stroke="#00001e" stroke-width="3" d="M1193 934Q1240 946 1289 934"/><path fill="#00f" stroke="#00001e" stroke-width="2.5" d="M1234 896h13v24h-13z"/><path class="wheel" data-raw="" stroke="#fff" stroke-width="3" stroke-dasharray="3 4" d="M1240.500 898v20"/><path class="mouse-led" fill="#00f" d="M1226 972h30v6h-30z"/></g>
  <g class="hint"><path fill="#fff" stroke="#00001e" stroke-width="3" d="M1318 916H1486V978H1318V956L1302 948L1318 938Z"/><text class="hint-text" x="1402" y="942" text-anchor="middle"><tspan x="1402" data-line="hint.0"/><tspan x="1402" dy="22" data-line="hint.1"/></text></g></g></g>`;

export const world = `<svg id="stage" viewBox="90 40 1020 1110" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
  <defs>
    <linearGradient id="shell" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e0deff"/><stop offset=".5" stop-color="#f4f3ff"/><stop offset="1" stop-color="#dad8ff"/></linearGradient>
    <linearGradient id="bezel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0000f0"/><stop offset=".3" stop-color="#00005a"/><stop offset="1" stop-color="#00003c"/></linearGradient>
    <linearGradient id="vapor" gradientUnits="userSpaceOnUse" x1="0" y1="522" x2="0" y2="660"><stop stop-color="#8280ff" stop-opacity="0"/><stop offset=".45" stop-color="#8280ff" stop-opacity=".75"/><stop offset="1" stop-color="#8280ff" stop-opacity=".6"/></linearGradient>
    <filter id="blur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="11"/></filter>
    <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#2a28e6" d="M0 0h4v4H0zM4 4h4v4H4z"/></pattern>
    <pattern id="dotsDark" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#00001e" d="M0 0h4v4H0zM4 4h4v4H4z"/></pattern>
    <pattern id="dotsLight" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#fff" d="M0 0h4v4H0zM4 4h4v4H4z"/></pattern>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><path fill="#00f" fill-opacity=".05" d="M0 0h4v1.5H0z"/></pattern>
    <pattern id="wall" x="56" width="64" height="8" patternUnits="userSpaceOnUse"><path fill="#e2e1ff" d="M0 0h32v8H0z"/><path fill="#00f" d="M0 0h4v4H0z"/></pattern>
    <pattern id="boards" x="56" width="64" height="8" patternUnits="userSpaceOnUse"><path fill="#00f" d="M0 0h64v8H0z"/><path fill="#8280ff" d="M4 0h4v4H4z"/><path fill="#00001e" d="M0 0h4v8H0z"/></pattern>
    <radialGradient id="lamp" gradientUnits="userSpaceOnUse" cx="609" cy="2720" r="1150" gradientTransform="matrix(1 0 0 .29 0 0)"><stop stop-color="#0000d8"/><stop offset=".55" stop-color="#000080"/><stop offset="1" stop-color="#000"/></radialGradient>
  </defs>
  <g data-raw><rect x="-3000" y="-2000" width="7200" height="3200" fill="#fff"/><rect x="-3000" y="-2000" width="7200" height="3152" fill="url(#wall)"/><rect x="-3000" y="832" width="7200" height="308" fill="url(#boards)"/><path fill="#00001e" d="M-3000 812H4200V836H-3000z"/><path fill="#fff" d="M-3000 816H4200V828H-3000z"/></g>
  ${poster}${wall}${nightWindow}
  <g data-raw=""><rect x="-3000" y="1152" width="7200" height="3500" fill="#000"/><rect x="-3000" y="1140" width="7200" height="12" fill="#00f"/></g>
  ${floor}
  <path fill="#0000be" stroke="#00001e" stroke-width="4" d="M-284 1100h44v120h-44zM1500 1100h44v120h-44z"/>
  <path fill="url(#lamp)" stroke="#00001e" stroke-width="4" d="M-292 760H1580L1624 1076H-340Z"/>
  <path fill="#00f" stroke="#00001e" stroke-width="4" d="M-340 1076H1624V1104H-340Z"/><path fill="#fff" d="M-336 1076H1620V1080H-336Z"/>
  ${garland}
  <rect x="36" y="780" width="1140" height="140" rx="70" fill="#d8d6ff" stroke="#00000c" stroke-width="6"/>
  ${shelfTop}
  <g data-depth="-0.3"><path id="cord" data-raw="" fill="#00f" d=""/></g>
  <g id="monitor">${monitor}</g>${cup}${extras}
  <g data-depth="-0.3"><g id="keyboard"><path fill="#d8d6ff" stroke="#00001e" stroke-width="2.5" d="M147 847H1048L1127 976H70Z"/>
  <path fill="#8280ff" d="M147 847H1048L1054 857C900 857 860 864 780 864L164 860L96 974H71Z"/>
  <path fill="#00001e" d="M176 880H800L815 948H790V960H226V948H150ZM846 880H1032L1062 960H858Z"/>
  ${keyboard()}
  <path fill="#0000aa" stroke="#00001e" stroke-width="2.5" d="M70 976H1128V1001H72Z"/><path fill="#0000be" d="M72 1002H1127L1116 1042H86Z"/></g></g>
</svg>`;
