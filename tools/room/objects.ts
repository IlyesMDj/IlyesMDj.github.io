// Ce qu'il y a dans ma chambre : jujitsu, foot, hand, haltères, livres et souvenirs d'événements.

import { pixels } from "../../src/room";

const text = (x: number, y: number, size: number, value: string, fill: string, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" class="poster-text" ${extra}>${value}</text>`;
const ink = 'stroke="#00001e" stroke-width="3" stroke-linejoin="round"';

const kimono = `<g class="toy" data-toy="kimono" transform="translate(-328 52)"><path fill="none" stroke="#00001e" stroke-width="4" d="M100 34V14q0-12 12-12t10 12"/>
  <path fill="#d8d6ff" ${ink} d="M72 30 128 30 206 128 170 170 150 134 156 268 44 268 50 134 30 170 -6 128Z"/>
  <path fill="url(#dotsLight)" d="M100 200 128 30 206 128 170 170 150 134 156 268 100 268Z"/>
  <path fill="none" stroke="#8280ff" stroke-width="2.500" d="M50 134 56 84M150 134 144 84M3 120 38 161M197 120 162 161M48 254H152"/>
  <path fill="#fff" ${ink} d="M72 30 88 26 118 176 100 200 60 40ZM128 30 112 26 100 88 110 138 140 40Z"/>
  <path fill="#00f" ${ink} d="M45 172 155 170 156 192 45 194Z"/><g class="belt"><path fill="#00f" ${ink} d="M94 186 70 250 88 256 108 190ZM102 188 122 262 140 256 116 184Z"/><path fill="#00001e" d="M75 236l18 6-3 9-18-6z"/></g><path fill="#00f" ${ink} d="M90 168h26l4 28H88z"/></g>`;

// Les dos portent les langages que j'utilise : un clic ouvre les compétences.
const books = (() => {
  const spines: [string, number, number, string][] = [["PHP", 28, 92, "#00f"], ["C#", 24, 78, "#fff"], ["RUST", 34, 104, "#00001e"], ["SQL", 22, 84, "#8280ff"], ["JAVA", 30, 96, "#d8d6ff"], ["DART", 22, 74, "#00f"]];
  let x = 0;
  const row = spines.map(([name, w, h, fill], i) => {
    const light = fill === "#fff" || fill === "#d8d6ff";
    const at = x;
    x += w;
    return `<g class="book" style="--i:${i}"><path fill="${fill}" ${ink} d="M${at} ${-h}h${w}V0h-${w}z"/><path fill="${light ? "#00f" : "#fff"}" d="M${at + 4} ${-h + 7}h${w - 8}v3h-${w - 8}zM${at + 4} -10h${w - 8}v3h-${w - 8}z"/>${text(0, 0, 15, name, light ? "#00f" : "#fff", `transform="translate(${at + w / 2 + 5} -16) rotate(-90)"`)}</g>`;
  });
  return `<g data-open="skills" transform="translate(-334 486)">${row.join("")}<path fill="#00f" ${ink} d="M164 -2 190 -76 208 -70 184 2Z"/><path fill="#0000be" ${ink} d="M-8 0H214V14H-8Z"/><path fill="#00001e" d="M10 14h8v22zM190 14h8v22z"/></g>`;
})();

const badge = `<g data-open="event-42" class="badge" transform="translate(-212 500)"><path fill="none" stroke="#00f" stroke-width="7" d="M0 0 32 56 64 0"/><path fill="#fff" ${ink} d="M-8 56H72V138H-8Z"/><path fill="#00001e" d="M-8 56H72V72H-8zM24 48h16v12H24z"/>${text(8, 112, 42, "42", "#00f")}${text(2, 130, 11, "AI FIRST", "#00001e")}</g>`;

// Le calendrier dépend de la date : il est dessiné dans src/room.ts.
const advent = `<g data-slot="advent"></g>`;

const jam = `<g data-open="modo-rush" transform="translate(1328 48)"><path fill="#00001e" d="M0 0H206V274H0Z"/>${text(14, 74, 62, "1H45", "#fff")}${text(16, 98, 15, "GAME JAM AI FIRST", "#8280ff")}
  <g class="chat">${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(16 ${118 + i * 22})"><path fill="${i % 3 === 1 ? "#00f" : "#4644ff"}" d="M0 0h12v12H0z"/><path fill="${i % 3 === 1 ? "#00f" : "#d8d6ff"}" d="M20 3h${[96, 140, 70, 118, 84, 130][i]}v6h-${[96, 140, 70, 118, 84, 130][i]}z"/>${i % 3 === 1 ? '<path stroke="#fff" stroke-width="3" d="M14 6H168"/>' : ""}</g>`).join("")}</g>${text(16, 264, 15, "MODO RUSH", "#fff")}<path fill="#00f" opacity=".7" d="M74 -10h60v20H74z"/></g>`;

const boot = (extra: string) => `<g ${extra}><path fill="#00f" ${ink} d="M0 0C12 10 28 8 40 0L52 30 104 48Q132 58 130 82L126 88H4Q-6 50 0 0Z"/><path fill="#00001e" d="M4 82H128V92H4zM12 92h10v12H12zM34 92h10v12H34zM84 92h10v12H84zM106 92h10v12h-10z"/><path fill="none" stroke="#fff" stroke-width="4" d="M46 28 64 20M58 34 76 26M70 40 88 32"/><path fill="#fff" d="M12 40 30 72 36 72 20 36zM28 34 46 72 52 72 36 32z"/></g>`;
const boots = `<g class="toy" data-toy="boots"><g class="boots">${boot('transform="translate(1326 392) scale(.84)"')}${boot('transform="translate(1432 392) scale(.84)"')}</g></g>`;

/** Affiches dessinées dans tools/art.html. */
const poster = (name: string, x: number, y: number, w: number, h: number) => `<g class="toy" data-toy="poster-${name}"><path fill="#8280ff" d="M${x + 8} ${y + 8}h${w}v${h}h-${w}z"/><image href="/art/poster-${name}.png" x="${x}" y="${y}" width="${w}" height="${h}"/><path fill="#00001e" d="M${x - 4} ${y - 4}h${w + 8}v${h + 8}h-${w + 8}zM${x} ${y}v${h}h${w}v-${h}z"/><path fill="#8280ff" d="M${x + w / 2 - 28} ${y - 12}h56v20h-56z"/></g>`;
const posters = poster("ronin", -652, 56, 288, 392) + poster("eyes", -652, 468, 288, 168) + poster("arcade", 1572, 56, 288, 392) + poster("foot", 1572, 468, 288, 168);

/** Accroché au mur, bouge avec lui. */
export const wall = `<g data-depth="0.35">${kimono}${books}${badge}${advent}${jam}${posters}</g>`;

const dumbbell = (x: number, y: number) => {
  const plate = (at: number) => `<path fill="#fff" d="M${at} 0h48v64h-48z"/><path fill="#00f" d="M${at + 4} 4h40v56h-40z"/>${text(at + 10, 40, 22, "20", "#fff")}`;
  return `<g transform="translate(${x} ${y})"><path fill="#fff" d="M48 24h96v16h-96z"/><path fill="#00f" d="M60 28h4v12h-4zM76 28h4v12h-4zM92 28h4v12h-4zM108 28h4v12h-4zM124 28h4v12h-4z"/>${plate(4)}${plate(140)}</g>`;
};

const football = `<g class="toy" data-toy="football" transform="translate(-68 -124)"><g class="ball"><circle cx="1452" cy="704" r="60" fill="#fff" ${ink}/><g fill="#00f" ${ink}>
  <path d="M1452 680 1475 697 1466 724H1438L1429 697Z"/><path d="M1436 648Q1452 642 1468 648L1452 660ZM1506 678Q1514 700 1510 720L1498 700ZM1398 678Q1390 700 1394 720L1406 700ZM1484 754Q1470 764 1458 764L1474 744ZM1420 754Q1434 764 1446 764L1430 744Z"/></g>
  <path fill="none" stroke="#00001e" stroke-width="3" d="M1452 680V660M1475 697 1498 700M1466 724 1474 744M1438 724 1430 744M1429 697 1406 700"/></g></g>`;
const handball = `<g class="toy" data-toy="handball" transform="translate(146 -147)"><g class="ball"><circle cx="1346" cy="746" r="41" fill="#8280ff" ${ink}/><path fill="url(#dotsLight)" d="M1346 705A41 41 0 0 1 1387 746A41 41 0 0 1 1346 787Q1372 746 1346 705Z" opacity=".6"/><path fill="none" ${ink} d="M1346 705Q1372 746 1346 787M1308 730Q1346 752 1386 736M1318 776Q1330 746 1322 713"/></g></g>`;

/** Étagère de sport, posée sur le bureau : crampons, ballons, haltères. */
const rack = `<path fill="#00000c" opacity=".55" d="M1300 812H1572V824H1300z"/><path fill="#00001e" d="M1324 652h220v148h-220z"/><path fill="#0000be" d="M1308 372h16v444h-16zM1544 372h16v444h-16z"/><path fill="#00f" d="M1300 480h268v12h-268zM1300 640h268v12h-268zM1300 800h268v12h-268z"/>
  <path fill="#fff" d="M1300 480h268v4h-268zM1300 640h268v4h-268zM1300 800h268v4h-268z"/>`;
export const gear = `${rack}<g class="toy" data-toy="dumbbell2"><g class="lift">${dumbbell(1338, 736)}</g></g><g class="toy" data-toy="dumbbell"><g class="lift">${dumbbell(1338, 672)}</g></g>${football}${handball}${boots}`;
