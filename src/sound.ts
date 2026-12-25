// Sons de la chambre : un bruit fabriqué pour chaque objet, et la musique d'ambiance lue en continu.
let audio: AudioContext | null = null;
let out: GainNode;
let hiss: AudioBuffer;
let on = localStorage.getItem("sound") !== "off";

function ready() {
  if (!audio) {
    audio = new AudioContext();
    out = audio.createGain();
    out.gain.value = 0.55;
    out.connect(audio.createDynamicsCompressor()).connect(audio.destination);
    hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  void audio.resume();
  return audio;
}

/** Volume qui monte vite puis s'éteint. */
function fade(at: number, length: number, volume: number) {
  const g = audio!.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.02, length / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  g.connect(out);
  return g;
}
/** Note qui glisse de `from` à `to` hertz. */
function tone(from: number, to: number, length: number, volume = 0.3, delay = 0, type: OscillatorType = "sine") {
  const at = audio!.currentTime + delay, o = audio!.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + length);
  o.connect(fade(at, length, volume));
  o.start(at);
  o.stop(at + length);
}
/** Souffle filtré, qui glisse lui aussi. */
function noise(from: number, to: number, length: number, volume = 0.3, delay = 0, q = 1, type: BiquadFilterType = "bandpass") {
  const at = audio!.currentTime + delay, s = audio!.createBufferSource(), f = audio!.createBiquadFilter();
  s.buffer = hiss;
  s.loop = true;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + length);
  s.connect(f).connect(fade(at, length, volume));
  s.start(at, Math.random() * 0.5);
  s.stop(at + length);
}
const notes = (list: number[], step: number, length: number, volume: number, type: OscillatorType) => list.forEach((f, i) => tone(f, f, length, volume, i * step, type));
const tap = (delay = 0, volume = 0.3) => (noise(2600, 1400, 0.03, volume, delay, 2), tone(190, 120, 0.04, volume * 0.6, delay));
const thud = (delay: number, volume: number) => (tone(170, 55, 0.16, volume, delay), noise(500, 200, 0.05, volume * 0.5, delay));
const paper = () => (noise(3000, 5200, 0.12, 0.2), noise(4200, 2400, 0.14, 0.16, 0.1));
const clank = (delay: number) => [820, 1310, 2150, 3170].forEach((f, i) => tone(f, f * 0.99, 0.35 - i * 0.05, 0.12, delay, "triangle"));
const coin = () => (tone(988, 988, 0.08, 0.14, 0, "square"), tone(1319, 1319, 0.35, 0.14, 0.08, "square"));

/** Vrai miaulement enregistré, un peu plus grave ou aigu à chaque fois ; sans le fichier, on garde un son fabriqué. */
let recorded: Promise<AudioBuffer | null> | null = null;
async function meow() {
  recorded ??= fetch("/meow.flac").then(async (r) => audio!.decodeAudioData(await r.arrayBuffer())).catch(() => null);
  const buffer = await recorded;
  if (!on) return;
  if (!buffer) return void (tone(520, 880, 0.16, 0.2, 0, "sawtooth"), tone(880, 430, 0.38, 0.2, 0.15, "sawtooth"), noise(1200, 900, 0.5, 0.05, 0, 4));
  const s = audio!.createBufferSource();
  s.buffer = buffer;
  s.playbackRate.value = 0.94 + Math.random() * 0.14;
  s.connect(out);
  s.start();
}

const sounds: Record<string, () => void> = {
  monitor: () => (tap(), tone(90, 1400, 0.35, 0.12, 0.03, "sawtooth")),
  mouse: () => (tap(0, 0.4), tap(0.09, 0.25)),
  keyboard: () => { for (let i = 0; i < 9; i++) tap(i * 0.075, 0.18 + Math.random() * 0.12); },
  tower: () => (tone(1050, 1050, 0.1, 0.12, 0, "square"), noise(300, 900, 0.7, 0.16, 0.12, 3), tap(0.3, 0.12), tap(0.42, 0.12), tap(0.5, 0.12)),
  phone: () => [[770, 1336], [852, 1209], [697, 1477]].forEach(([a, b], i) => (tone(a, a, 0.12, 0.13, i * 0.15), tone(b, b, 0.12, 0.13, i * 0.15))),
  player: () => (tap(), notes([660, 880, 1100], 0.07, 0.12, 0.12, "triangle")),
  arcade: coin,
  books: () => (thud(0, 0.25), paper()),
  hackathon: paper,
  advent: () => notes([1568, 1319, 1568, 2093], 0.11, 0.5, 0.12, "triangle"),
  cat: () => void meow(),
  plant: () => { for (let i = 0; i < 5; i++) noise(5200, 3000, 0.09, 0.14, i * 0.07, 1); },
  radio: () => (tap(0, 0.4), noise(1800, 3600, 0.25, 0.12, 0.04, 2)),
  lava: () => { for (let i = 0; i < 4; i++) tone(170 + i * 45, 420 + i * 70, 0.14, 0.28, i * 0.13); },
  dino: () => (tone(210, 62, 0.75, 0.32, 0, "sawtooth"), tone(223, 58, 0.75, 0.22, 0, "square"), noise(900, 250, 0.7, 0.3)),
  kimono: () => (noise(700, 2600, 0.16, 0.35), thud(0.15, 0.5)),
  football: () => [0, 0.55, 0.85, 1.02].forEach((d, i) => thud(d, 0.6 / (i + 1))),
  handball: () => [0, 0.6, 0.92, 1.1].forEach((d, i) => (tone(260, 110, 0.12, 0.45 / (i + 1), d), noise(900, 500, 0.03, 0.15, d))),
  dumbbell: () => (clank(0), clank(0.6), thud(0.6, 0.35)),
  dumbbell2: () => (clank(0), clank(0.6), thud(0.6, 0.35)),
  boots: () => [0, 0.16, 0.45].forEach((d) => (thud(d, 0.35), noise(3400, 2600, 0.03, 0.2, d))),
  cup: () => (tone(2300, 2250, 0.25, 0.12, 0, "triangle"), noise(500, 2400, 0.45, 0.22, 0.45, 5)),
  window: () => notes([2093, 1760, 1568, 1319, 1175, 1047], 0.08, 0.45, 0.09, "sine"),
  garland: () => notes([1319, 1568, 2093, 1568, 2637], 0.09, 0.35, 0.1, "triangle"),
  "poster-ronin": () => (noise(6500, 1300, 0.2, 0.4, 0, 3), tone(3200, 2900, 0.5, 0.06, 0.05, "triangle")),
  "poster-eyes": () => (tone(200, 640, 0.13, 0.25), tone(640, 260, 0.25, 0.25, 0.13)),
  "poster-arcade": coin,
  "poster-foot": () => (tone(2750, 2850, 0.35, 0.13, 0, "square"), noise(700, 1300, 1.4, 0.28, 0.25, 0.8)),
};

export function play(name: string) {
  if (!on) return;
  ready();
  (sounds[name] ?? (() => tap()))();
}

const music = new Audio();
music.preload = "none";
music.loop = true;
music.volume = 0.35;
let wanted = false;

/** Un navigateur n'accepte la musique qu'après un clic. */
/** L'extrait est court : le volume monte au début et descend à la fin, pour que la boucle ne coupe pas net. */
music.addEventListener("timeupdate", () => {
  const { currentTime: t, duration: d } = music;
  music.volume = 0.35 * Math.min(1, (t + 0.3) / 2, d ? Math.max(0, d - t - 0.2) / 2.5 : 1);
});
export function startMusic() {
  if (!on || !music.paused) return;
  wanted = true;
  if (!music.src) music.src = "/audio/ambiance.mp3";
  music.play().catch(() => {}); // Fichier absent ou lecture refusée : la chambre marche sans musique.
}
export const musicOn = () => !music.paused;
export function stopMusic() {
  wanted = false;
  music.pause();
}
/** Laisse la place au son d'un jeu, puis reprend au retour dans la chambre. */
export const hush = () => music.pause();
export const unhush = () => wanted && startMusic();

export const soundOn = () => on;
export function toggleSound() {
  on = !on;
  localStorage.setItem("sound", on ? "on" : "off");
  if (on) startMusic();
  else {
    stopMusic();
    if (audio) void audio.suspend();
  }
  return on;
}
