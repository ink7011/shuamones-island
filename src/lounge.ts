import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Batch, V, pole, ball } from "./detail";
import { height } from "./terrain";
import { localBounds } from "./clearance";
import { time } from "./light";
import { world } from "./clock";

export const pit = V(202, height(202, 389), 389);
export function lounge(scene: T.Scene, walls: T.Box3[]) {
  const b = new Batch(),
    round = new RoundedBoxGeometry(1, 1, 1, 2, 0.14);
  const oak = 0x995831,
    linen = 0xffebc9,
    bronze = 0x482c20;
  const stop = localBounds(walls, new T.Matrix4());
  const log = new T.CylinderGeometry(0.065, 0.081, 1, 11);
  const coal = new T.MeshBasicMaterial({ color: 0xff5916 });
  const bed = new T.CylinderGeometry(0.75, 0.78, 0.4, 40);
  b.add(bed, pit.clone(), 1, 0x241814);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    // Annular masonry rim over the recessed coal bed
    b.add(
      round,
      pit.clone().add(V(0.83 * Math.sin(a), 0.043, 0.83 * Math.cos(a))),
      [0.322, 0.68, 0.27],
      i % 3 ? 0xaa8b70 : 0xc3a68b,
      [0, a, 0],
    );
    b.add(
      ball,
      pit.clone().add(V(0.48 * Math.sin(a), 0.22, 0.42 * Math.cos(a))),
      [0.14, 0.05, 0.14],
      0xffffff,
      [],
      undefined,
      coal,
    );
    if (i % 2 === 0)
      b.add(
        log,
        pit.clone().add(V(0.24 * Math.sin(a), 0.36, 0.24 * Math.cos(a))),
        [1, 0.84, 1],
        i % 4 ? 0x53311d : 0x311e18,
        [0.99, a, a],
      );
  }
  stop(202, pit.y + 0.4, 389, 1.9, 1.5, 1.9);
  const lamp = new T.MeshBasicMaterial({ color: 0xffcd76 });
  for (const side of [-1, 1]) {
    const x = 202 + side * 1.6,
      z = 387.46,
      y = height(x, z),
      a = -side * 0.7;
    const at = (u: number, h: number, v: number) =>
      V(
        x + u * Math.cos(a) + v * Math.sin(a),
        y + h,
        z + v * Math.cos(a) - u * Math.sin(a),
      );
    b.add(round, at(0, 0.32, 0), [1.08, 0.14, 1.15], oak, [0, a, 0]);
    b.add(round, at(0, 0.44, 0), [1, 0.18, 1.04], linen, [0, a, 0]);
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) {
        const leg = at(s * 0.47, 0, d * 0.46);
        b.rod(
          V(leg.x, height(leg.x, leg.z) - 0.21, leg.z),
          at(s * 0.47, 0.63, d * 0.46),
          0.044,
          oak,
        );
      }
      b.rod(at(s * 0.47, 0.63, -0.5), at(s * 0.47, 0.63, 0.51), 0.05, oak);
    }
    for (let j = -12; j <= 12; j++) {
      const u = j * 0.041;
      b.rod(
        at(u, 0.33, -0.43),
        at(u, 1.19 - 0.26 * u * u, -0.67 + 0.36 * u * u),
        0.016,
        0xd1a469,
      );
    }
    for (let j = 0; j < 12; j++)
      b.rod(
        at(-0.49, 0.46 + j * 0.058, -0.46 - j * 0.016),
        at(0.49, 0.46 + j * 0.058, -0.46 - j * 0.016),
        0.012,
        oak,
      );
    const cushion = b.add(round, at(0, 0.79, -0.35), [0.92, 0.67, 0.23], linen);
    cushion.rotation.set(-0.25, a, 0, "YXZ");
    b.add(
      round,
      at(0.1, 0.55, 0.27),
      [0.48, 0.055, 0.47],
      side === 1 ? 0x267576 : 0xcc6944,
      [0, a, 0],
    );
    stop(x, y + 0.49, z, 1.36, 1.21, 1.32);
    const t = at(side * 0.96, 0, 0.28);
    t.y = height(t.x, t.z);
    for (const [h, r, d, c] of [
      [0.12, 0.19, 0.71, bronze],
      [0.5, 0.39, 0.065, oak],
      [0.565, 0.118, 0.05, bronze],
      [0.88, 0.13, 0.06, bronze],
    ])
      b.add(pole, t.clone().add(V(0, h, 0)), [r, d, r], c);
    b.add(
      pole,
      t.clone().add(V(0, 0.72, 0)),
      [0.093, 0.28, 0.093],
      0xffffff,
      [],
      undefined,
      lamp,
    );
    stop(t.x, t.y + 0.28, t.z, 0.78, 0.62, 0.78);
  }
  b.build(scene);
  b.root.name = "Estate fire court";
  b.root.children.forEach((m) => (m.castShadow = false));
  const light = new T.PointLight(0xff8837, 0, 6, 1.75);
  light.position.copy(pit).y += 1.12;
  scene.add(light);
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.BufferAttribute(
      Float32Array.from(
        { length: 360 * 3 },
        (_, i) => Math.sin(i * 17.193) * 0.5 + 0.5,
      ),
      3,
    ),
  );
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time, lit: world.lamps },
    vertexShader: `
 uniform float time,lit;varying vec4 fire;
 void main(){
 float a=position.x*6.283,h=fract(time*(.72+.36*position.z)+position.y);
 float r=.46*position.z*(1.-h);
 vec3 p=vec3(r*sin(a)+.11*h*sin(5.*time+4.*h),.31+h*(1.22-position.z*.6),r*cos(a));
 float size=.38*(1.-h);
 fire=vec4(mix(vec3(1.,.55,.09),vec3(1.,.063,.004),h),.26*(1.-h));
 if(position.x>.88){
 h=fract(position.y+time*.34);
 p=vec3(sin(a*14.+h*5.)*.24+h*h,.47+h*2.4,.25*cos(a*19.));
 size=.017;fire=vec4(1.,.3,.04,(1.-h)*.8);
 if(position.x>.94){size=.48+h;fire=vec4(.4,.38,.37,.047*sin(h*3.14));}
 }
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v;gl_PointSize=clamp(size*724./max(.1,-v.z),1.,170.);
 fire.a*=lit;
 }`,
    fragmentShader: `varying vec4 fire;void main(){gl_FragColor=vec4(fire.rgb,fire.a*(1.-smoothstep(.02,.5,length(gl_PointCoord-.5))));}`,
  });
  const sparks = new T.Points(g, m);
  sparks.position.copy(pit);
  sparks.frustumCulled = false;
  b.root.add(sparks);
  return (p: T.Vector3) => {
    b.root.visible = p.distanceToSquared(pit) < 105 ** 2;
    const t = time.value,
      l = world.lamps.value;
    light.intensity = b.root.visible
      ? l * (10 + 1.21 * Math.sin(t * 9) + 0.83 * Math.sin(t * 17))
      : 0;
    coal.color.set(0xff5916).multiplyScalar(0.018 + l);
    lamp.color.set(0xffcd76).multiplyScalar(0.42 + l);
    sparks.visible = l > 0.01;
  };
}
