// Fusionne les formes fixes qui partagent une matière : bien moins d'ordres à envoyer à la carte graphique.
import * as THREE from "three";
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// La lumière est calculée aux sommets : les grandes faces sont donc découpées.
const cutter = new TessellateModifier(0.8, 14);

const keyOf = (m: THREE.Material) => {
  const b = m as THREE.MeshBasicMaterial;
  return b.isMeshBasicMaterial && !b.map && !b.transparent ? `glow-${b.color.getHexString()}-${b.side}` : m.uuid;
};

/** Un objet animé (`live`) ou cliquable (`action`) garde sa propre fusion, pour pouvoir bouger et être visé seul. */
export function bake(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const lots = new Map<string, { material: THREE.Material; cast: boolean; receive: boolean; parts: THREE.BufferGeometry[] }>();
  const gone: THREE.Object3D[] = [], units: THREE.Object3D[] = [];

  const visit = (o: THREE.Object3D) => {
    if (o !== root && (o.userData.live || o.userData.action)) return void units.push(o);
    const m = o as THREE.Mesh;
    if (m.isMesh && o !== root && !(m as unknown as THREE.InstancedMesh).isInstancedMesh && m.visible) {
      const whole = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      const list = Array.isArray(m.material) ? m.material : [m.material];
      const groups = Array.isArray(m.material) ? m.geometry.groups : [{ start: 0, count: whole.attributes.position.count, materialIndex: 0 }];
      for (const { start, count, materialIndex } of groups) {
        const material = list[materialIndex ?? 0];
        const part = new THREE.BufferGeometry();
        for (const name of ["position", "normal", "uv", ...((material as THREE.MeshLambertMaterial).vertexColors ? ["color"] : [])]) {
          const { array, itemSize } = whole.attributes[name] as THREE.BufferAttribute;
          part.setAttribute(name, new THREE.BufferAttribute(new Float32Array(array.slice(start * itemSize, (start + count) * itemSize)), itemSize));
        }
        part.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, m.matrixWorld));
        const key = `${keyOf(material)}|${m.castShadow}|${m.receiveShadow}`;
        if (!lots.has(key)) lots.set(key, { material, cast: m.castShadow, receive: m.receiveShadow, parts: [] });
        lots.get(key)!.parts.push((material as THREE.MeshLambertMaterial).isMeshLambertMaterial ? cutter.modify(part) : part);
      }
      gone.push(m);
    }
    o.children.forEach(visit);
  };
  visit(root);
  for (const m of gone) m.removeFromParent();
  for (const { material, cast, receive, parts } of lots.values()) {
    const m = new THREE.Mesh(mergeGeometries(parts), material);
    m.castShadow = cast;
    m.receiveShadow = receive;
    root.add(m);
  }
  units.forEach(bake);
}

/** Lampes fixes : `static` a sa couleur, l'écran et la lampe à lave ont une force qui varie. */
export type Lamp = { x: number; y: number; z: number; color: THREE.Color; power: number; reach: number; kind: "static" | "screen" | "lava" };
export const lampPower = { screen: { value: 1 }, lava: { value: 1 }, screenTint: { value: new THREE.Color() }, lavaTint: { value: new THREE.Color() } };

const patch = (shader: { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string }) => {
  Object.assign(shader.uniforms, { uScreen: lampPower.screen, uLava: lampPower.lava, uScreenTint: lampPower.screenTint, uLavaTint: lampPower.lavaTint });
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute vec3 lit; attribute vec2 glowing; uniform float uScreen, uLava; uniform vec3 uScreenTint, uLavaTint; varying vec3 vLit;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLit = lit + glowing.x * uScreen * uScreenTint + glowing.y * uLava * uLavaTint;\n#ifdef USE_INSTANCING\nvLit *= mix(.12, 1., max(0., normal.y));\n#endif");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vLit;")
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += vLit * diffuseColor.rgb;");
};

/** Calcule une fois la lumière des lampes sur chaque sommet, au lieu de le refaire pour chaque pixel à chaque image. */
export function lightUp(root: THREE.Object3D, lamps: Lamp[]) {
  root.updateMatrixWorld(true);
  for (const lamp of lamps) if (lamp.kind !== "static") lampPower[`${lamp.kind}Tint`].value.copy(lamp.color);
  const p = new THREE.Vector3(), n = new THREE.Vector3(), to = new THREE.Vector3(), turn = new THREE.Matrix3();
  const shine = (lit: number[], glowing: number[]) => {
    const sum = [0, 0, 0, 0, 0];
    for (const { x, y, z, color, power, reach, kind } of lamps) {
      to.set(x, y, z).sub(p);
      const d = to.length();
      const force = (power / Math.PI) * Math.max(0, n.dot(to) / d) * Math.max(d, 0.1) ** -1.8 * Math.max(0, 1 - (d / reach) ** 4) ** 2;
      if (kind === "static") color.toArray().forEach((c, i) => (sum[i] += c * force));
      else sum[kind === "screen" ? 3 : 4] += force;
    }
    lit.push(sum[0], sum[1], sum[2]);
    glowing.push(sum[3], sum[4]);
  };
  root.traverse((o) => {
    const m = o as THREE.InstancedMesh;
    const material = m.material as THREE.MeshLambertMaterial;
    if (!m.isMesh || !material.isMeshLambertMaterial) return;
    material.onBeforeCompile = patch;
    const lit: number[] = [], glowing: number[] = [];
    const { position, normal } = m.geometry.attributes;
    if (m.isInstancedMesh) {
      const local = new THREE.Matrix4();
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, local);
        p.setFromMatrixPosition(local.premultiply(m.matrixWorld));
        n.set(0, 1, 0);
        shine(lit, glowing);
      }
      m.geometry.setAttribute("lit", new THREE.InstancedBufferAttribute(new Float32Array(lit), 3));
      m.geometry.setAttribute("glowing", new THREE.InstancedBufferAttribute(new Float32Array(glowing), 2));
      return;
    }
    turn.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld);
      n.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize();
      shine(lit, glowing);
    }
    m.geometry.setAttribute("lit", new THREE.Float32BufferAttribute(lit, 3));
    m.geometry.setAttribute("glowing", new THREE.Float32BufferAttribute(glowing, 2));
  });
}
