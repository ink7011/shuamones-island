import { sea, cruise, pinDock } from "../../../src/islandEvents";
import { world } from "../../../src/clock";
import { finishLight } from "../../../src/finishes";
import * as T from "three";
import type { AssetManager } from "../../../src/assets";
import type { Ownership } from "../../../src/resources";
import { region, sign } from "../../../src/interiors";
import { V } from "../../../src/detail";
type View = [string, ...number[]];
const villa = V(222, 7.55, 340);
function views(origin: T.Vector3, shots: View[]): View[] {
  return shots.map(([name, x, y, z, a, b, c]) => [
    name,
    x + origin.x,
    y + origin.y,
    z + origin.z,
    a + origin.x,
    b + origin.y,
    c + origin.z,
  ]);
}
export const villaViews = views(villa, [
  ["SHUAMONE PRIVATE ESTATE", 32, 25, 44, 2, 1, 4],
  ["Garden court", -5, 3, -21, 0, 3, -8],
  ["Grand salon", 0.2, 2, 5.86, -1, 3, -3.5],
  ["Helix", 5.74, 1.54, 2.6, 2.1, 2.17, -2.63],
  ["Arcade", -9.58, 1.71, 5.06, -12.21, 1.24, 0.16],
  ["Master suite", 9.16, 5.87, 4.77, 12.31, 5.56, 0.55],
  ["Infinity pool", -8.96, 1.53, 12.63, 1, 0.42, 20.11],
  ["Frangipani court", -14.14, 1.81, 9.32, -16.91, 2.14, 12.43],
  ["Landing terrace", 41, 16, 9, 29, 0, -3],
  ["Travertine bath", 15.28, 5.95, -2.21, 11.57, 5.32, -5.29],
  ["Beach club", -24.51, 1.64, 19.41, -21.66, 1.42, 12.48],
]);
const yacht = V(155, 0, 474);
export const yachtViews = views(yacht, [
  ["Côte · 50 m", 26, 9, 35, 0, 4, 0],
  ["Panoramic salon", -12.27, 4.13, 2.09, -4.68, 3.99, -0.64],
  ["Private quay", -35, 6.2, -15, -4, 2, -8],
  ["Foredeck", 19.1, 6.25, 2.94, 10, 4.6, 0],
  ["Helm", 1.42, 7.78, 1.92, 5.3, 7.21, 0],
  ["Guest cabin", -0.01, 7.46, 2.24, -3.6, 7.12, -1.54],
]);
export const reserve = (x: number, z: number) =>
  (x > 194 && x < 245 && z > 304 && z < 332) ||
  (x > 194 && x < 239 && z > 367 && z < 406) ||
  (x - 202) ** 2 + (z - 389) ** 2 < 49 ||
  (x > 192 && x < 268 && z > 319 && z < 366) ||
  (x > 201 && x < 224 && z >= 366 && z < 398);
function finish(g: T.Group, env: T.Texture, mineral: T.Texture) {
  const seen = new Set<T.MeshStandardMaterial>();
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const m = o.material as T.MeshStandardMaterial;
    o.receiveShadow = true;
    o.castShadow =
      !m.transparent &&
      ["Pavilions", "Botanic", "In_Helix", "Deckhouse", "BeachClub"].includes(
        o.parent?.name ?? "",
      );
    if (o.parent?.name.startsWith("In_")) o.layers.set(1);
    if (seen.has(m)) return;
    seen.add(m);
    if (m.name.startsWith("Strelitzia")) m.side = T.DoubleSide;
    m.envMap = env;
    m.envMapIntensity = m.transparent ? 1.45 : 0.34;
    finishLight(m, !!o.parent?.name.startsWith("In_"));
    if (m.name === "Glazing") {
      m.roughness = 0.12;
      m.opacity = 0.26;
    }
    if (m.name === "Smoke") {
      m.opacity = 0.64;
      m.envMapIntensity = 1.14;
      m.roughness = 0.16;
    }
    if (m.transparent) {
      m.depthWrite = false;
      m.side = T.DoubleSide;
      m.forceSinglePass = true;
    }
    if (
      [
        "Walnut",
        "Teak",
        "Limestone",
        "Travertine",
        "Sea silk",
        "Boucle",
      ].includes(m.name)
    ) {
      const timber = m.name === "Teak" || m.name === "Walnut";
      const cloth = m.name === "Boucle" || m.name === "Sea silk";
      if (cloth) m.roughness = 0.93;
      m.customProgramCacheKey = () =>
        cloth ? "woven" : timber ? "teak" : "travertine";
      m.onBeforeCompile = (s) => {
        s.uniforms.grain = { value: mineral };
        s.vertexShader =
          "varying vec3 localP;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nlocalP=position;",
          );
        s.fragmentShader =
          "varying vec3 localP;uniform sampler2D grain;\n" +
          s.fragmentShader
            .replace(
              "#include <color_fragment>",
              `#include <color_fragment>
 vec2 coord=localP.xz+localP.y*vec2(.13,.71);
 float grit=texture2D(grain,coord*${timber ? "vec2(.27,3.5)" : cloth ? "vec2(3.6)" : "vec2(.48,.29)"}).r;
 diffuseColor.rgb*=.69+.54*grit;
 ${timber ? "float seam=abs(fract(coord.y*6.)-.5);diffuseColor.rgb*=1.-.32*(1.-smoothstep(0.,max(.013,fwidth(coord.y)*6.),seam))*(1.-smoothstep(.01,.05,fwidth(coord.y)));" : ""}
 
 ${cloth ? "diffuseColor.rgb*=.91+.09*sin(coord.x*364.)*cos(coord.y*410.)*(1.-smoothstep(.002,.01,fwidth(coord.x)));" : timber ? "diffuseColor.rgb*=.94+.06*sin(coord.y*39.+grit*8.);" : "diffuseColor.rgb*=1.-.135*pow(abs(sin(coord.x*2.+coord.y+grit*3.)),16.);"}
 `,
            )
            .replace(
              "#include <roughnessmap_fragment>",
              "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.23*(grit-.5),.08,1.);",
            );
      };
    }
  });
}
function cover() {
  const art = sign("VICE COAST", 0.301, 0.378, "#ba4763");
  const map = art.material.map!,
    ctx = (map.image as HTMLCanvasElement).getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 1280);
  grad.addColorStop(0, "#361460");
  grad.addColorStop(0.56, "#ff775a");
  grad.addColorStop(1, "#155174");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1290);
  ctx.fillStyle = "#ffd797";
  ctx.beginPath();
  ctx.arc(535, 613, 281, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 27; i++) {
    ctx.fillStyle = i % 2 ? "#361856" : "#411c69";
    ctx.fillRect(39 * i, 782 - 145 * Math.sin(i * 47), 41, 302);
  }
  ctx.fillStyle = "#fff8c9";
  ctx.font = "italic bold 151px Georgia";
  ctx.fillText("VICE COAST", 512, 173, 943);
  ctx.font = "bold 76px Georgia";
  ctx.fillText("OPEN WORLD STORIES", 512, 1164, 952);
  art.position.set(-12, 0.917, -1.031);
  return art;
}
export function estate(
  scene: T.Scene,
  assets: AssetManager,
  owners: Ownership,
  env: T.Texture,
  mineral: T.Texture,
) {
  function asset(
    origin: T.Vector3,
    far: string,
    near: string,
    interior: string,
  ) {
    let detailed = false;
    const moving = origin === yacht;
    const distance = (p: T.Vector3) =>
      p.distanceToSquared(moving ? sea : origin);
    function align(g: T.Group) {
      if (!moving) return;
      g.position.copy(sea);
      g.rotation.y = cruise.yaw;
      for (const o of g.children)
        if (o.name === "Quay" || o.name === "Passerelle" || o.name === "Rivage")
          pinDock(o);
    }
    const load = async (url: string) => {
      const g = await assets.scene(url);
      finish(g, env, mineral);
      g.position.copy(origin);
      g.name = origin === villa ? "Estate" : "Yacht";
      return g;
    };
    const high = region(
      scene,
      owners,
      () => load(near),
      (p) =>
        Math.min(distance(p), p.distanceToSquared(origin)) < 190 ** 2 ||
        (world.film && world.seconds > 156 && world.seconds < 600),
      (g, p) => {
        align(g);
        g.visible =
          Math.min(distance(p), p.distanceToSquared(origin)) < 166 ** 2;
        detailed = g.visible;
      },
    );
    const low = region(
      scene,
      owners,
      () => load(far),
      () => true,
      (g) => {
        align(g);
        g.visible = !detailed;
      },
    );
    const inside = region(
      scene,
      owners,
      async () => {
        const g = await load(interior);
        if (origin === villa) g.add(cover());
        g.add(contacts(origin === villa));
        g.traverse((o) => o.layers.set(1));
        return g;
      },
      (p) => distance(p) < (world.film ? 96 : 57) ** 2,
      (g, p) => {
        align(g);
        g.visible = distance(p) < 49 ** 2;
      },
    );
    return [high, low, inside];
  }
  const landing = V(253, 7.497, 337);
  const parts = [
    region(
      scene,
      owners,
      async () => {
        const g = await assets.scene("hero/AIR01.glb");
        g.position.copy(landing);
        g.traverse((o) => {
          if (o instanceof T.Mesh) {
            o.material.envMap = env;
            o.material.envMapIntensity = 0.78;
            o.castShadow = !o.material.transparent;
            if (o.material.transparent) {
              o.material.side = T.DoubleSide;
              o.material.depthWrite = false;
            }
          }
        });
        return g;
      },
      (p) => p.distanceToSquared(landing) < 300 ** 2,
      (g, p) => {
        g.visible = p.distanceToSquared(landing) < 275 ** 2;
      },
    ),
    ...asset(
      villa,
      new URL("./villa-far.glb", import.meta.url).href,
      "hero/villa.glb",
      "hero/salon382.glb",
    ),
    ...asset(
      yacht,
      new URL("./yacht-far.glb", import.meta.url).href,
      "hero/yacht.glb",
      "hero/yacht-inside.glb",
    ),
  ];
  return {
    update(p: T.Vector3) {
      for (const part of parts) part.update(p);
    },
    dispose() {
      for (const part of parts) part.dispose();
    },
  };
}

// One transparent draw for soft furniture contact in each occupied interior.
function contacts(house: boolean) {
  const marks = house
    ? [
        [-1.9, 0.079, 1.51, 7.4, 1.83],
        [-5.31, 0.079, -1.11, 1.85, 5.56],
        [-2.34, 0.079, -1.12, 3.4, 2.52],
        [-12, 0.056, 3.88, 6, 1.81],
        [-12, 0.056, 1.96, 4.18, 1.85],
        ...[0, 4.2].flatMap((y) => [
          [12, y + 0.059, 0.14, 4.19, 3.31],
          [12.58, y + 0.011, -3.93, 3.25, 1.71],
          [15.32, y + 0.011, 2.73, 1.54, 3.93],
        ]),
      ]
    : [
        [-3.28, 6.014, -1.31, 4, 3.34],
        [-0.82, 2.696, 0, 6.07, 3.73],
        [-8, 2.759, 0, 4.73, 2.68],
        ...Array.from({ length: 14 }, (_, i) => [
          -7.6 + 2.61 * Math.sin(i * 0.226 - 1.48),
          2.759,
          -2.61 * Math.cos(i * 0.226 - 1.48),
          1.68,
          1.68,
        ]),
      ];
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 q;void main(){q=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 q;void main(){gl_FragColor=vec4(.041,.027,.019,.39*(1.-smoothstep(.29,1.,length(q))));}`,
  });
  const o = new T.InstancedMesh(
    new T.PlaneGeometry().rotateX(-Math.PI / 2),
    mat,
    marks.length,
  );
  marks.forEach(([x, y, z, w, d], i) =>
    o.setMatrixAt(i, new T.Matrix4().makeScale(w, 1, d).setPosition(x, y, z)),
  );
  return o;
}
