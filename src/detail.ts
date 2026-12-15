import { finishLight } from "./finishes";
import * as T from "three";
import type { Resources } from "./resources";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { night, time } from "./light";
import { height } from "./terrain";

export async function loadDetails(resources: Resources, name = "details") {
  const { scene } = await resources.model(name);
  const models: Record<string, T.BufferGeometry> = {};
  scene.updateMatrixWorld();
  for (const node of scene.children) {
    const parts: T.BufferGeometry[] = [];
    node.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const g: T.BufferGeometry =
        o.geometry.index && name !== "rooms"
          ? o.geometry.toNonIndexed()
          : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      const colors = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < g.attributes.position.count; i++)
        o.material.color.toArray(colors, i * 3);
      g.setAttribute("color", new T.BufferAttribute(colors, 3));
      parts.push(g);
      o.material.dispose();
      o.geometry.dispose();
    });
    models[node.name] = mergeGeometries(parts);
    models[node.name].userData.species = node.name;
    models[node.name].userData.fish = [
      "whale",
      "manta",
      "ray",
      "hawksbill",
      "green",
      "bayTurtle",
      "tang",
      "ocellaris",
      "blue",
      "parrot",
      "silver",
      "angel",
      "butterfly",
      "clown",
      "shark",
    ].includes(node.name);
  }
  return models;
}
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
export const ball = new T.SphereGeometry(1, 10, 7),
  cube = new T.BoxGeometry(),
  pole = new T.CylinderGeometry(1, 1, 1, 8);
export const seaGlass = new T.MeshStandardMaterial({
  color: 0x9eeeff,
  transparent: true,
  opacity: 0.38,
  roughness: 0.12,
  depthWrite: false,
});
export const warm = new T.MeshStandardMaterial({
  color: 0xffd687,
  emissive: 0xff9b37,
});
export const glow = new T.MeshStandardMaterial({
  color: 0x65cdda,
  transparent: true,
  opacity: 0.45,
  emissive: 0x00a2ff,
  depthWrite: false,
});
type Motion = (t: number, o: T.Object3D) => void;
function dynamicFish(g: T.BufferGeometry, move?: Motion) {
  return !!move && g.userData.fish;
}
export class Batch {
  constructor(private cell = 0) {}
  private regions: T.InstancedMesh[] = [];
  private materials = new Map<number, T.MeshStandardMaterial>();
  root = new T.Group();
  items = new Map<
    string,
    {
      geometry: T.BufferGeometry;
      material: T.Material;
      entries: { obj: T.Object3D; move?: Motion; color: number }[];
    }
  >();
  ticks: ((t: number) => void)[] = [];
  add(
    geometry: T.BufferGeometry,
    pos: T.Vector3,
    size: number | number[],
    color = 0xffffff,
    rot = [0, 0, 0],
    move?: Motion,
    material?: T.Material,
  ) {
    const key = geometry.id + "-" + (material?.id || 0) + "-" + !!move;
    const bucket =
      this.cell && !move
        ? key +
          "-" +
          Math.floor(pos.x / this.cell) +
          "-" +
          Math.floor(pos.z / this.cell)
        : key;
    if (!material) {
      material = this.materials.get(geometry.id);
      if (!material) {
        const mat = new T.MeshStandardMaterial({
          vertexColors: !!geometry.attributes.color,
        });
        this.materials.set(geometry.id, mat);
        material = mat;
      }
    }
    if (!this.items.has(bucket))
      this.items.set(bucket, {
        geometry,
        material,
        entries: [],
      });
    const obj = new T.Object3D();
    obj.position.copy(pos);
    obj.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    if (typeof size === "number") obj.scale.setScalar(size);
    else obj.scale.fromArray(size);
    this.items.get(bucket)!.entries.push({ obj, color, move });
    return obj;
  }
  rod(a: T.Vector3, b: T.Vector3, r: number, color: number) {
    const o = this.add(
      pole,
      a.clone().lerp(b, 0.5),
      [r, a.distanceTo(b), r],
      color,
    );
    o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return o;
  }
  build(scene: T.Scene) {
    for (const { entries, geometry, material } of this.items.values()) {
      if (
        dynamicFish(geometry, entries[0].move) &&
        material instanceof T.MeshStandardMaterial
      ) {
        const species = geometry.userData.species;
        const motion =
          species === "whale"
            ? "transformed.y+=.045*sin(swimTime*1.6+position.x*4.)*smoothstep(.08,.46,-position.x);"
            : ["green", "bayTurtle", "hawksbill", "manta", "ray"].includes(
                  species,
                )
              ? "transformed.y+=.24*sin(swimTime*2.2+abs(position.z)*2.)*smoothstep(.32,.84,abs(position.z));"
              : "transformed.z+=.076*sin(swimTime*5.8+position.x*5.+instanceMatrix[3].x)*smoothstep(.13,.59,-position.x);";
        material.customProgramCacheKey = () => motion;
        material.onBeforeCompile = (s) => {
          s.uniforms.swimTime = time;
          s.vertexShader =
            "uniform float swimTime;\n" +
            s.vertexShader.replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\n" + motion,
            );
        };
      }
      const mesh = new T.InstancedMesh(geometry, material, entries.length);
      const dynamic = !!entries[0].move;
      entries.forEach(({ color }, i) => mesh.setColorAt(i, new T.Color(color)));
      const tick = (t: number) => {
        entries.forEach(({ obj, move }, i) => {
          move?.(t, obj);
          obj.updateMatrix();
          mesh.setMatrixAt(i, obj.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      };
      tick(0);
      if (dynamic) {
        mesh.frustumCulled = false;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.ticks.push(tick);
      }
      mesh.castShadow = !dynamic && !material.transparent;
      mesh.receiveShadow = true;
      if (this.cell && !dynamic) {
        mesh.computeBoundingSphere();
        this.regions.push(mesh);
      }
      this.root.add(mesh);
    }
    this.items.clear();
    this.materials.clear();
    scene.add(this.root);
  }
  update(visible: boolean, p?: T.Vector3) {
    if (visible && p) {
      const cutoff = p.y > 0 ? 36 : Math.min(42, 2.25 / (0.049 - 0.0024 * p.y));
      for (const m of this.regions)
        m.visible = m.boundingSphere!.distanceToPoint(p) < cutoff;
    }
    this.root.visible = visible;
    if (visible) for (const tick of this.ticks) tick(time.value);
  }
}
export function architecture(
  scene: T.Scene,
  meshes: T.InstancedMesh[],
  houses: T.BufferGeometry[],
  rock: T.BufferGeometry,
  env: T.Texture,
  mineral: T.Texture,
) {
  const panes = new Batch();
  env.mapping = T.EquirectangularReflectionMapping;
  env.colorSpace = T.SRGBColorSpace;
  const glass = new T.MeshStandardMaterial({
    envMap: env,
    color: 0x7aafbb,
    envMapIntensity: 2.3,
    roughness: 0.12,
    metalness: 0.22,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  glass.name = "Shopfront";
  finishLight(glass);
  for (const mesh of meshes) {
    if (mesh.geometry === rock) {
      const mat = mesh.material as T.MeshStandardMaterial;
      mat.customProgramCacheKey = () => "stone";
      mat.onBeforeCompile = (s) => {
        s.uniforms.mineral = { value: mineral };
        s.vertexShader =
          "varying vec3 stone;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nstone=(instanceMatrix*vec4(position,1.)).xyz;",
          );
        s.fragmentShader =
          "uniform sampler2D mineral;varying vec3 stone;\n" +
          s.fragmentShader.replace(
            "#include <color_fragment>",
            "#include <color_fragment>\ndiffuseColor.rgb*=.51+.89*texture2D(mineral,(stone.xz+stone.y*vec2(.39,.76))*.14).r+.065*sin(stone.y*6.+sin(stone.x*4.)+stone.z);",
          );
      };
    }
    if (!houses.includes(mesh.geometry)) continue;
    const m = new T.Matrix4();
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      for (let j = 0; j < (mesh.geometry === houses[1] ? 2 : 1); j++)
        for (const x of [-4, 0, 4]) {
          panes.add(
            cube,
            V(x || -0.93, 1.68 + j * 4, 4.44).applyMatrix4(m),
            [x ? 3.62 : 1.76, 3.06, 0.05],
            0xffffff,
            [],
            undefined,
            glass,
          );
        }
    }
  }
  panes.build(scene);
}
