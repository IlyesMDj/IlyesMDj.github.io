// Assemble la chambre 3D : objets, lumières de nuit, caméra et rendu basse définition façon PS2.
import * as THREE from "three";
import { gsap } from "gsap";
import { currentTexts } from "../i18n";
import type { Cell } from "../title";
import { bake, lampPower, lightUp, type Lamp } from "./bake";
import { cat as createCat } from "./cat";
import * as decor from "./decor";
import { at, pixelFont, redrawTextures, texture } from "./kit";
import { createLetters } from "./letters";
import * as tech from "./tech";

type Action = { open?: string; toy?: string; id?: string };
/** Hauteur de l'image de la chambre avant agrandissement ; on descend d'un cran si la machine peine. */
const LINES = [580, 460, 360];

const vertexShader = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
// Halo : moyenne des petites versions de l'image, calculée une fois dans une image minuscule.
const haloShader = `
  uniform sampler2D low; uniform vec2 size; varying vec2 vUv;
  vec3 far(float lod){ vec2 p = exp2(lod) / size; vec3 s = vec3(0.);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) s += textureLod(low, vUv + vec2(x, y) * p * .8, lod).rgb;
    return s / 9.; }
  void main(){ gl_FragColor = vec4(far(3.) * .1 + far(4.5) * .13 + far(6.) * .1, 1.); }`;
// Image finale : halo, couleurs réduites et tramées.
const finishShader = `
  uniform sampler2D low; uniform sampler2D halo; uniform vec2 size; varying vec2 vUv;
  float bayer(vec2 p){ p = floor(mod(p, 4.)); vec2 a = mod(p, 2.), b = floor(p / 2.);
    float i = mod(a.x * 2. + a.y * 3., 4.), j = mod(b.x * 2. + b.y * 3., 4.); return (i * 4. + j + .5) / 16. - .5; }
  void main(){
    vec3 c = texture2D(low, vUv).rgb + texture2D(halo, vUv).rgb;
    c = 1. - exp(-c * 1.35);
    vec2 q = vUv - .5; c *= 1. - dot(q, q) * 1.05;
    c = pow(c, vec3(1. / 2.2));
    c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.12);
    c = floor(c * 40. + bayer(vUv * size) + .5) / 40.;
    gl_FragColor = vec4(c, 1.);
  }`;

export function createRoom(host: HTMLElement, screenMap: THREE.Texture, cells: Cell[]) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.autoClear = false;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#05071c");
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);

  const pc = tech.monitor(screenMap);
  const tower = tech.tower(), keyboard = tech.keyboard(), mouse = tech.mouse(), phone = tech.phone();
  const player = tech.player(), arcade = tech.arcade(), radio = tech.radio(), cord = tech.cord();
  const night = decor.nightWindow(), shelf = decor.shelf(), cat = createCat(), lava = decor.lavaLamp(), dino = decor.dino();
  const cup = decor.cup(), plant = decor.plant(), posters = decor.posters(), kimono = decor.kimono(), sport = decor.sport(), garland = decor.garland();

  scene.add(
    decor.shell(), night.group, shelf.group, garland.group, sport.group, cord,
    at(pc.group, -0.7, 0, -0.9), at(tower.group, -5.8, 0, -0.9, 0.12), at(keyboard.group, -0.35, 0, 2.75, 0.03),
    at(phone.group, -5.3, 0, 2.6, 0.3, 0.82), at(player, -4.05, 0, 0.75, 0.05, 0.92),
    at(radio.group, 0.5, 6.78, -3, -0.05, 0.8), at(cat.group, 2.45, 6.78, -2.8, -0.72, 1.24), at(lava.group, 3.75, 0, -0.9), at(dino.group, 5.9, 0, -0.5, -0.45, 1.1),
    at(cup.group, 8, 0, 0.9, -0.6), at(plant.group, -8.2, 0, -2.4, 0.3), at(arcade.group, 14.3, 0, -1.6, -0.28),
    at(decor.hackathon(), 11.1, 9.4, -3.98), at(decor.advent(), -6.1, 9.3, -3.98), at(kimono.group, -9.7, 7, -3.8),
    ...Object.values(posters),
    ...([[-0.7, -0.8, 5, 3.6], [-5.8, -0.9, 3.6, 5.6], [-0.35, 2.8, 8.6, 3.6], [-5.3, 2.6, 2.6, 2.4], [3.75, -0.9, 2.4, 2.4], [5.9, -0.5, 2.2, 1.5], [8, 0.9, 2, 2], [-4.05, 0.75, 1.9, 1.5], [-8.2, -2.4, 2.4, 2.4], [7, -2.8, 6.8, 2.6]] as [number, number, number, number][]).map((b) => decor.blob(...b)),
  );

  // Nuit bleue, lune à travers les stores, écran, lampe à lave et lueur chaude de la ville.
  const moon = new THREE.SpotLight("#8ea2ff", 3400, 0, 0.36, 0.35, 2);
  moon.position.set(13, 14, -13);
  moon.target.position.set(1.5, 0, 2.2);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.near = 8;
  moon.shadow.bias = -0.002;
  moon.map = decor.blindsLight();
  scene.add(new THREE.HemisphereLight("#4a5ae0", "#0c0e3c", 0.8), moon, moon.target);
  const lamp = (color: string, power: number, reach: number, x: number, y: number, z: number, kind: Lamp["kind"] = "static"): Lamp => ({ color: new THREE.Color(color), power, reach, x, y, z, kind });
  const lamps = [lamp("#a9bcff", 34, 16, -0.7, 3.6, 2.4, "screen"), lamp("#ff4fc4", 26, 9, 3.9, 2.2, 0.2, "lava"), lamp("#ff9a6b", 9, 9, 7, 3.6, -3.2), lamp("#ff4fa8", 26, 12, 13, 5, 2)];

  // Losange qui tourne au-dessus de l'objet visé, et bulle au-dessus de la souris.
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshLambertMaterial({ color: "#5dff9b", emissive: "#1c9c52", flatShading: true }));
  marker.scale.y = 1.7;
  marker.visible = false;
  scene.add(marker);
  const hintMap = texture(256, 96, (c) => {
    c.fillStyle = "#00001e";
    c.fillRect(0, 0, 256, 72);
    c.fillRect(112, 72, 32, 8);
    c.fillRect(120, 80, 16, 8);
    c.fillStyle = "#fff";
    c.fillRect(4, 4, 248, 64);
    c.fillRect(116, 66, 24, 8);
    c.fillStyle = "#00f";
    c.font = pixelFont(24);
    c.textAlign = "center";
    currentTexts().hint.forEach((line, i) => c.fillText(line, 128, 32 + i * 24));
  });
  const hint = new THREE.Sprite(new THREE.SpriteMaterial({ map: hintMap, depthTest: false }));
  hint.scale.set(2.2, 0.825, 1);

  const mouseHome = new THREE.Vector3(4.6, 0, 3.4);
  mouse.group.position.copy(mouseHome);
  mouse.group.rotation.y = 0.12;
  scene.add(mouse.group);
  const mouseShade = decor.blob(0, 0, 2, 2.6);
  scene.add(mouseShade);
  mouse.group.traverse((o) => (o.castShadow = false));

  // Ce qui bouge reste à part ; tout le reste est fusionné.
  for (const o of [pc.glass, tower.led, phone.ring, cord, mouse.left, mouseShade, night.comet, garland.group, cat.body, cat.head, cat.eyes, cat.tail, lava.group, dino.body, cup.mug, cup.coffee, radio.body, ...radio.cones, ...radio.bars, ...plant.leaves, ...kimono.ends, sport.football, sport.handball, ...sport.lifts, sport.boots, ...lava.blobs, marker]) o.userData.live = true;
  bake(scene);
  lightUp(scene, lamps);

  // Deuxième passe : bulle et écran du PC sont nets, sans perte de définition.
  const sharp = new THREE.Scene();
  const glass = new THREE.Mesh(pc.glass.geometry, new THREE.MeshBasicMaterial({ map: screenMap }));
  // Les lettres flottent devant la vitre et pivotent avec le regard.
  const letters = createLetters(cells, pc.w);
  const stand = new THREE.Group().add(letters.group);
  letters.group.position.set(0, 1.12, letters.front + 0.04);
  letters.group.scale.set(1.24, 1.24, 1);
  sharp.add(glass, stand, hint);

  const low = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 0 });
  const halo = new THREE.WebGLRenderTarget(192, 120, { type: THREE.HalfFloatType });
  const uniforms = { low: { value: low.texture }, halo: { value: halo.texture }, size: { value: new THREE.Vector2() } };
  const pass = (fragmentShader: string) => new THREE.Scene().add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false })));
  const haloPass = pass(haloShader), finishPass = pass(finishShader), flatCamera = new THREE.OrthographicCamera();

  /** pan : regard qui suit la souris ; zoom : 0 dans la chambre, 1 collé à l'écran ; glow : lumière de l'écran. */
  const view = { panX: 0, panY: 0, zoom: 0, glow: 1, sway: 0 };
  const home = new THREE.Object3D(), front = new THREE.Object3D(), center = new THREE.Vector3(), aim = new THREE.Vector3();
  let distance = 13;
  let glassSpan = 3;
  let level = 0, pace = 1 / 60, calmUntil = 5;

  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setPixelRatio(level ? 1 : Math.min(devicePixelRatio, 1.5));
    renderer.setSize(w, h);
    const lines = Math.min(LINES[level], h * devicePixelRatio);
    low.setSize(Math.round((lines * w) / h), Math.round(lines));
    uniforms.size.value.set(low.width, low.height);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const half = Math.tan((camera.fov * Math.PI) / 360);
    // Sur téléphone on recule jusqu'à voir tout le moniteur.
    distance = Math.max(14.9, 3.9 / (half * camera.aspect));
    glassSpan = Math.min(pc.h / 2 / half, pc.w / 2 / (half * camera.aspect)) * 0.96;
    dirty = true;
  }

  function place() {
    pc.glass.getWorldPosition(center);
    const tall = camera.aspect < 0.8;
    home.position.set(center.x - (tall ? 0.6 : 2.5) - view.panX * 1.6, 4.9 - view.panY * 1, center.z + distance);
    aim.set(center.x + (tall ? 0 : 1.75) + view.panX * 6.5, (tall ? 2.5 : 3.95) - view.panY * (view.panY > 0 && !tall ? 0.9 : 2.2), 0);
    // Une caméra regarde vers -z, un objet vers +z : on passe par la matrice.
    home.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(home.position, aim, THREE.Object3D.DEFAULT_UP));
    front.position.set(center.x, center.y, center.z + glassSpan);
    front.quaternion.identity();
    camera.position.lerpVectors(home.position, front.position, view.zoom);
    camera.quaternion.slerpQuaternions(home.quaternion, front.quaternion, Math.min(1, view.zoom * 1.25));
    pc.glass.matrixWorld.decompose(glass.position, glass.quaternion, glass.scale);
    stand.position.copy(glass.position);
    const drift = Math.sin(view.sway * 0.6);
    letters.aim(view.panX + drift * 0.12, view.panY, (1.7 * renderer.getPixelRatio() * host.clientHeight) / 900);
    letters.group.rotation.y = view.panX * 0.16 + drift * 0.02;
    camera.updateMatrixWorld();
  }

  let typed = false, dirty = true, shadows = true, slow = 0, blinkAt = 3;
  let target: THREE.Object3D | null = null;
  const bounds = new THREE.Box3(), spot = new THREE.Vector3();

  function animate(time: number, dt: number) {
    view.sway = time;
    lava.float(time);
    cup.rise(time);
    night.fall(dt);
    cat.tail.rotation.z = Math.sin(time * 1.3) * 0.12;
    cat.head.rotation.set(Math.sin(time * 0.5) * 0.05, Math.sin(time * 0.37) * 0.22 + view.panX * 0.5, 0);
    plant.leaves.forEach((l, i) => (l.rotation.z = Math.sin(time * 0.9 + i) * 0.03));
    radio.bars.forEach((b, i) => (b.scale.y = 0.25 + Math.abs(Math.sin(time * (3 + i * 0.7) + i)) * 0.85));
    radio.cones.forEach((c) => c.scale.setScalar(1 + Math.max(0, Math.sin(time * 9)) * 0.06));
    phone.ring.visible = Math.sin(time * 4) > 0;
    tower.led.visible = Math.sin(time * 11) + Math.sin(time * 5.3) > -0.6;
    if (time > blinkAt) {
      cat.eyes.scale.y = 0.1;
      if (time > blinkAt + 0.14) {
        cat.eyes.scale.y = 1;
        blinkAt = time + 2 + Math.random() * 4;
      }
    }
    const fast = garland.group.userData.party ? 9 : 1.1;
    garland.mats.forEach((m, i) => m.color.set(garland.colors[i]).multiplyScalar(Math.sin(time * fast + i * 1.57) > -0.3 ? 1 : 0.18));
    hint.userData.bob = Math.sin(time * 4) * 0.07;
    marker.rotation.y = time * 2.4;
    slow += dt;
    if (slow > 0.09) {
      slow = 0;
      arcade.tick();
    }
  }

  function render() {
    if (typed) keyboard.refresh();
    typed = false;
    place();
    hint.position.copy(mouse.group.position).add(spot.set(0.3, 1.45 + (hint.userData.bob ?? 0), 0));
    hint.material.opacity = Math.max(0, 1 - view.zoom * 5);
    if (target) {
      bounds.setFromObject(target);
      bounds.getCenter(marker.position);
      marker.position.y = Math.min(bounds.max.y + 0.55, 9.9);
    }
    lampPower.screen.value = view.glow;
    renderer.shadowMap.needsUpdate = shadows;
    renderer.setRenderTarget(low);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(halo);
    renderer.render(haloPass, flatCamera);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(finishPass, flatCamera);
    renderer.clearDepth();
    renderer.render(sharp, camera);
    shadows = false;
  }

  // Clics et survol.
  const ray = new THREE.Raycaster(), point = new THREE.Vector2();
  function pick(clientX: number, clientY: number) {
    const r = host.getBoundingClientRect();
    ray.setFromCamera(point.set(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2), camera);
    for (const { object } of ray.intersectObjects(scene.children, true)) {
      if (object === marker || (object as THREE.Points).isPoints) continue;
      let o: THREE.Object3D | null = object;
      while (o && !o.userData.action) o = o.parent;
      return o && { object: o, action: o.userData.action as Action };
    }
    return null;
  }
  function aimAt(object: THREE.Object3D | null) {
    if (object === target) return;
    target = object;
    marker.visible = Boolean(object);
    dirty = true;
  }
  /** Rectangle occupé par un objet à l'écran, pour y faire jaillir les petits dessins 2D. */
  function rectOf(object: THREE.Object3D) {
    bounds.setFromObject(object);
    const r = host.getBoundingClientRect();
    const xs: number[] = [], ys: number[] = [];
    for (let i = 0; i < 8; i++) {
      spot.set(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z).project(camera);
      xs.push(((spot.x + 1) / 2) * r.width);
      ys.push(((1 - spot.y) / 2) * r.height);
    }
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  }

  const slide = { x: 0, z: 0 };
  const moveMouse = () => {
    mouse.group.position.set(mouseHome.x + slide.x, mouseHome.y, mouseHome.z + slide.z);
    cord.geometry.dispose();
    cord.geometry = tech.cordGeometry(mouse.group.position.x, mouse.group.position.z);
    mouseShade.position.set(mouse.group.position.x, 0.014, mouse.group.position.z);
    dirty = true;
  };
  moveMouse();

  // Le contact du bureau ne change pas : seules les bêtises au clic relancent les ombres.
  const loose = <T extends gsap.core.Timeline>(t: T) => (t.eventCallback("onUpdate", () => void (shadows = dirty = true)), t);
  const timeline = () => loose(gsap.timeline({ paused: true }));
  const bounce = (o: THREE.Object3D, height: number, spin: number) =>
    timeline().to(o.position, { y: height, duration: 0.42, ease: "power2.out" }).to(o.position, { y: 0, duration: 0.95, ease: "bounce.out" }).fromTo(o.rotation, { z: 0 }, { z: spin, duration: 1.37, ease: "power1.out" }, 0);
  const swing = (o: THREE.Object3D) => timeline().fromTo(o.rotation, { z: 0 }, { z: 0.12, duration: 0.12 }).to(o.rotation, { z: 0, duration: 1.6, ease: "elastic.out(1.2, 0.25)" });
  const lift = (o: THREE.Object3D) => timeline().fromTo(o.position, { y: 0 }, { y: 0.55, duration: 0.3, ease: "power2.out", repeat: 5, yoyo: true });
  const toys: Record<string, gsap.core.Timeline> = {
    ...Object.fromEntries(Object.entries(posters).map(([name, o]) => [name, swing(o)])),
    window: timeline().set(night.comet, { visible: true }).fromTo(night.comet.position, { x: 13, y: 11.5 }, { x: 4, y: 5.4, duration: 0.9, ease: "power1.in" }).set(night.comet, { visible: false }),
    football: bounce(sport.football, 0.9, -Math.PI * 2),
    handball: bounce(sport.handball, 1.8, Math.PI * 2),
    dumbbell: lift(sport.lifts[0]),
    dumbbell2: lift(sport.lifts[1]),
    boots: timeline().to(sport.boots.position, { y: 0.45, duration: 0.22, ease: "power2.out" }).to(sport.boots.position, { y: 0, duration: 0.8, ease: "bounce.out" }),
    kimono: timeline().to(kimono.ends.map((e) => e.rotation), { z: "+=0.5", duration: 0.25 }).to(kimono.ends.map((e) => e.rotation), { z: (i: number) => (i ? 0.24 : -0.24), duration: 2, ease: "elastic.out(1.2, 0.25)" }),
    plant: timeline().fromTo(plant.leaves.map((l) => l.rotation), { x: 0 }, { x: () => gsap.utils.random(-0.22, 0.22), duration: 0.2, stagger: 0.02 }).to(plant.leaves.map((l) => l.rotation), { x: 0, duration: 1.4, ease: "elastic.out(1, 0.3)" }),
    cat: timeline().fromTo(cat.body.position, { y: 0 }, { y: 0.4, duration: 0.17, ease: "power1.out", repeat: 5, yoyo: true }),
    radio: timeline().fromTo(radio.body.rotation, { z: -0.04 }, { z: 0.04, duration: 0.14, repeat: 9, yoyo: true }).to(radio.body.rotation, { z: 0, duration: 0.1 }),
    lava: timeline().to(lampPower.lava, { value: 2.7, duration: 0.25, repeat: 5, yoyo: true }),
    dino: timeline().fromTo(dino.body.position, { y: 0 }, { y: 0.7, duration: 0.25, ease: "power2.out", repeat: 3, yoyo: true }),
    cup: timeline().to(cup.mug.position, { y: 0.9, duration: 0.45, ease: "power2.out" }).to(cup.mug.rotation, { z: 0.35, duration: 0.45 }, 0).to(cup.coffee.position, { y: 0.55, duration: 0.5 }, 0.35).to(cup.mug.rotation, { z: 0, duration: 0.4 }, 1.1).to(cup.mug.position, { y: 0, duration: 0.5, ease: "bounce.out" }, 1.1).to(cup.coffee.position, { y: 0.98, duration: 1.2 }, 2),
  };

  const press = (key: THREE.Object3D) =>
    void gsap
      .timeline({ onUpdate: () => void (typed = true) })
      .to(key.position, { y: key.userData.rest - 0.11, duration: 0.05 })
      .to(key.position, { y: key.userData.rest, duration: 0.25, ease: "back.out(3)" });

  resize();
  return {
    canvas: renderer.domElement,
    view, letters, slide, toys, keyboard, press, moveMouse, resize, pick, aimAt, rectOf,
    click: (down: boolean) => {
      mouse.left.rotation.x = down ? 0.06 : 0;
      dirty = true;
    },
    party: (on: boolean) => void (garland.group.userData.party = on),
    touch: () => void (dirty = true),
    /** Textes et polices : à appeler quand la langue change. */
    repaint: () => {
      redrawTextures();
      dirty = true;
    },
    /** Une image. Sans animations, on ne redessine que si quelque chose a changé. */
    frame: (time: number, dt: number, still: boolean) => {
      if (still && !dirty) return;
      dirty = false;
      if (!still) {
        animate(time, dt);
        pace += (dt - pace) * 0.02;
        if (pace > 1 / 36 && time > calmUntil && level < LINES.length - 1) {
          level++;
          pace = 1 / 60;
          calmUntil = time + 4;
          resize();
        }
      }
      render();
    },
  };
}
export type Room = ReturnType<typeof createRoom>;
