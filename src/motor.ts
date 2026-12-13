import { roofAssembly, deploy } from "./hardtop";
import { edit } from "./film";
import * as T from "three";
import { region, sign } from "./interiors";
import { V, cube } from "./detail";
import { localBounds } from "./clearance";
import { height } from "./terrain";
import type { AssetManager } from "./assets";
import type { Ownership } from "./resources";

const center = V(209, 6.2, 315);
export const lift = { progress: 0, open: false, y: 6.2 };
export function galleryGround(x: number, z: number, y: number) {
  if (Math.hypot(x - 209, z - 315) < 3.54) return lift.y;
  if (x > 204 && x < 222 && z > 309 && z < 321 && y < 5.05) return 1.1;
  return x > 203 && x < 230 && z > 308 && z < 324 ? 6.2 : height(x, z);
}
export function motorCourt(
  scene: T.Scene,
  assets: AssetManager,
  owners: Ownership,
  env: T.Texture,
  walls: T.Box3[],
) {
  const stop = localBounds(walls, new T.Matrix4());
  stop(222, 6.87, 319, 4.93, 1.34, 2.23);
  stop(217, 1.8, 315, 4.93, 1.42, 2.24);
  for (const z of [309, 321]) stop(213, 2.95, z, 18, 3.9, 0.24);
  for (const x of [204, 222]) stop(x, 2.95, 315, 0.24, 3.9, 12);
  stop(211, 1.64, 309.72, 4.91, 1.13, 0.95);
  stop(214, 2.92, 319.73, 11, 3.48, 0.044);
  // Approximate the underside of the slab with strips outside the lift shaft.
  for (let i = 0; i < 24; i++) {
    const z = 309 + 0.25 + i * 0.5;
    const half = Math.sqrt(Math.max(0, 3.7 ** 2 - (z - 315) ** 2));
    for (const [a, b] of [
      [204, 209 - half],
      [209 + half, 222],
    ])
      stop((a + b) / 2, 5.48, z, b - a, 1.3, 0.5);
  }
  const root = new T.Group();
  scene.add(root);
  const stone = new T.MeshStandardMaterial({
    color: 0xb5a991,
    roughness: 0.82,
  });
  const black = new T.MeshStandardMaterial({
    emissive: 0x191a22,
    color: 0x383b46,
    metalness: 0.42,
    roughness: 0.38,
  });
  const bronze = new T.MeshStandardMaterial({
    color: 0xab8646,
    metalness: 0.7,
  });
  const lights = new T.MeshStandardMaterial({
    color: 0xffdfa3,
    emissive: 0xffda9b,
  });
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m = stone,
  ) {
    const mesh = new T.Mesh(cube, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  // Surround the moving circle with a flush, perforated forecourt.
  const deck = new T.Shape();
  deck.moveTo(-6, -9);
  deck.lineTo(21, -9);
  deck.lineTo(21, 7);
  deck.lineTo(-6, 7);
  deck.closePath();
  const cut = new T.Path();
  cut.absarc(0, 0, 3.56, 0, Math.PI * 2, true);
  deck.holes.push(cut);
  const slab = new T.Mesh(
    new T.ExtrudeGeometry(deck, {
      depth: 1.37,
      bevelEnabled: false,
      curveSegments: 64,
    }),
    stone,
  );
  slab.rotation.x = -Math.PI / 2;
  slab.position.set(209, 4.83, 315);
  slab.receiveShadow = true;
  root.add(slab);
  const pad=new T.Group()
  const fallback=new T.Mesh(new T.CylinderGeometry(3.49,3.49,.18,80),stone)
  fallback.position.set(209,6.11,315)
  root.add(fallback)
  const bars: T.Object3D[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const o = block(209, 6.2, 315, 0.36, 0.034, 0.109, bronze);
    o.rotation.y = -a;
    bars.push(o);
  }
  const under = new T.Group();
  root.add(under);
  function wall(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m = black,
  ) {
    const o = block(x, y, z, w, h, d, m);
    under.add(o);
    return o;
  }
  const floor=new T.Shape()
  floor.moveTo(-5,-6);floor.lineTo(13,-6);floor.lineTo(13,6);floor.lineTo(-5,6);floor.closePath()
  const well=new T.Path()
  well.absarc(0,0,3.505,0,Math.PI*2,true)
  floor.holes.push(well)
  const screed=new T.Mesh(new T.ExtrudeGeometry(floor,{depth:.28,bevelEnabled:false,curveSegments:96}),stone)
  screed.rotation.x=-Math.PI/2
  screed.position.set(209,.82,315)
  under.add(screed)
  wall(209,.19,315,7.1,.12,7.1,black)
  for(const a of [.24,.76,1.19,1.93])stop(209+3.69*Math.cos(a*Math.PI),2.95,315+3.69*Math.sin(a*Math.PI),.24,3.72,.24)
  for (const z of [309, 321]) {
    wall(213, 2.95, z, 18, 3.91, 0.22);
    for (const h of [1.25, 4.59])
      wall(213, h, z === 309 ? 309.13 : 320.87, 17.7, 0.052, 0.073, lights);
  }
  for (const x of [204, 222]) wall(x, 2.95, 315, 0.24, 3.91, 12);
  const display = new T.Mesh(
    new T.CylinderGeometry(3.19, 3.24, 0.14, 80),
    black,
  );
  display.position.set(217, 1.16, 315);
  under.add(display);
  const halo = new T.Mesh(new T.RingGeometry(2.92, 2.96, 80), lights);
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(217, 1.236, 315);
  under.add(halo);
  const logo = sign("SHUAMONE   /   MOTORSPORT", 6, 0.79);
  logo.position.set(217, 3.43, 309.14);
  under.add(logo);
  wall(211, 1.63, 309.72, 4.87, 1.04, 0.93, bronze);
  wall(211, 2.18, 309.72, 4.91, 0.095, 0.95, stone);
  for (let i = 0; i < 5; i++)
    wall(211, 1.29 + i * 0.19, 310.2, 4.74, 0.137, 0.036);
  wall(
    214,
    2.92,
    319.73,
    11,
    3.48,
    0.044,
    new T.MeshStandardMaterial({
      envMap: env,
      opacity: 0.19,
      transparent: true,
      depthWrite: false,
      roughness: 0.1,
      color: 0x96cad7,
    }),
  );
  const spin = {value:0};
  const cars = region(
    scene,
    owners,
    async () => {
      const [coupe,gt]=await Promise.all(["X01","X02"].map(id=>assets.scene("hero/"+id+".glb")))
      const models=new T.Group()
      models.add(coupe,gt)
      roofAssembly(coupe.getObjectByName("X01")!,coupe)
      const blue=gt.getObjectByName("X02")!
      blue.add(gt.getObjectByName("FrontShell")!,gt.getObjectByName("RearShell")!)
      for (const [i, name] of ["X01", "X02"].entries()) {
        const body = models.getObjectByName(name)!;
        body.position.set(i ? 217 : 222, i ? 1.23 : 6.2, i ? 315 : 319);
        body.traverse((o) => {
          if (o instanceof T.Mesh) {
            const mat = o.material as T.MeshStandardMaterial;
            mat.envMap = env;
            mat.envMapIntensity = 0.94;
            if (mat.name === "Provence Purple") {
              mat.color.set(0xab81c5);
              mat.roughness = 0.175;
              mat.envMapIntensity = 1.36;
            }
            if(mat.name==="Capri Blue")mat.color.set(0x0ea7ea);
            if (mat.transparent) {
              mat.depthWrite = false;
              mat.side = T.DoubleSide;
              mat.forceSinglePass = true;
            }
            if (mat.name === "Carbon weave")
              mat.onBeforeCompile = (s) => {
                s.fragmentShader = s.fragmentShader.replace(
                  "#include <color_fragment>",
                  "#include <color_fragment>\ndiffuseColor.rgb*=.86+.14*sin(430.*vViewPosition.x)*sin(410.*vViewPosition.y);",
                );
              };
            if (
              !i &&
              ["Satin titanium", "Tread rubber", "Brass"].includes(mat.name)
            ) {
              mat.customProgramCacheKey = () => "rim373";
              mat.onBeforeCompile = (s) => {
                s.uniforms.spin = spin;
                s.vertexShader =
                  "uniform float spin;\n" +
                  s.vertexShader.replace(
                    "#include <begin_vertex>",
                    `#include <begin_vertex>
                vec2 center=vec2(position.x>0.?1.36:-1.39,.358);
                vec2 v=position.xy-center;
                if(abs(position.z)>.82&&length(v)<.38)transformed.xy=center+mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*v;`,
                  );
              };
            }
            o.castShadow = !mat.transparent;
            o.receiveShadow = true;
          }
        });
        
        for (const side of [-1, 1]) {
          const number = sign("0" + (i + 1), 0.34, 0.264, "#131824");
          number.position.set(0.24, 0.438, side*.91);
          number.rotation.y = side === 1 ? 0 : Math.PI;
          body.add(number);
          const brand = sign("SHUAMONE MOTORSPORT", 1.08, 0.078, "#171821");
          brand.position.set(0.02, 0.157, side*.934);
          brand.rotation.y = number.rotation.y;
          body.add(brand);
        }
      }
      return models;
    },
    (p) =>
      edit.drive ||
      (edit.short && edit.t > 28 && edit.t < 74) ||
      p.distanceToSquared(center) < 126 ** 2,
    (g, p) => {
      g.visible = edit.drive || p.distanceToSquared(center) < 96 ** 2;
      const purple = g.getObjectByName("X01")!;
      deploy(purple);
      
      const gallery = edit.short && edit.t >= 61 && edit.t < 89;
      if (edit.drive) purple.position.copy(edit.car);
      else if (gallery) purple.position.set(209, lift.y, 315);
      else purple.position.set(222, 6.2, 319);
      spin.value = edit.drive ? edit.spin : 0;
      if (edit.drive)
        purple.rotation.set(edit.roll, edit.yaw, edit.pitch, "YZX");
      else purple.rotation.set(0, gallery ? pad.rotation.y : 0, 0);
      const car = g.getObjectByName("X02")!;
      car.visible = lift.progress > 2.6 || p.y<4.8;
      car.rotation.y = 0.48 * T.MathUtils.smoothstep(lift.progress, 4, 8);
    },
  );
  const mechanism=region(scene,owners,async()=>{
    const g=await assets.scene('hero/K01.glb')
    g.name='LiftRoot';g.position.set(209,0,315)
    g.traverse(o=>{if(o instanceof T.Mesh){o.material.envMap=env;o.receiveShadow=true}})
    return g
  },p=>p.distanceToSquared(center)<190**2,(g)=>{
    fallback.visible=false
    const table=g.getObjectByName('K01')!
    table.position.y=lift.y
    table.rotation.y=pad.rotation.y
    g.getObjectByName('Carriage')!.position.y=lift.y
  })
  return {
    dispose(){cars.dispose();mechanism.dispose()},
    update(camera:T.Camera,dt:number,free:boolean){
      const p=camera.position
      root.visible = p.distanceToSquared(center) < 240 ** 2;
      const prev = lift.y;
      if (free)
        lift.progress = T.MathUtils.clamp(
          lift.progress + (lift.open ? dt : -dt),
          0,
          8,
        );
      display.rotation.y = 0.48 * T.MathUtils.smoothstep(lift.progress, 4, 8);
      const t = lift.progress;
      lift.y = 6.2 - 5.1 * T.MathUtils.smoothstep(t, 3, 7.7);
      fallback.visible=true;fallback.position.y=lift.y-.09;
      pad.rotation.y = Math.PI * T.MathUtils.smoothstep(t, 0.8, 4.6);
      mechanism.update(p);cars.update(p);
      for (let i = 0; i < 4; i++) {
        const r = 3.75 + 0.19 * T.MathUtils.smoothstep(t, 0, 0.8);
        bars[i].position.set(
          209 + r * Math.cos((i * Math.PI) / 2),
          6.217,
          315 + r * Math.sin((i * Math.PI) / 2),
        );
      }
      under.visible = t > 2.6 || p.y < 4.8;
      lights.emissiveIntensity = 2.2 * T.MathUtils.smoothstep(t, 4.4, 7);
      if (
        free &&
        Math.hypot(p.x - 209, p.z - 315) < 3.45 &&
        p.y - prev < 2.4 &&
        p.y > prev
      )
        p.y += lift.y - prev;
    },
  };
}
