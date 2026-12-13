import * as T from "three";
export const {
  cos: C,
  sin: S,
  hypot: D,
  abs: A,
  max: M,
  min: N,
  exp: E,
} = Math;
export const smooth = (a: number, b: number, x: number) =>
  T.MathUtils.smoothstep(x, a, b);
let seed = 714;
export const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function forkRandom() {
  let local = seed;
  return () => (local = (local * 16807) % 2147483647) / 2147483647;
}
export function radius(t: number) {
  return T.MathUtils.lerp(
    337 / C(N(0.53, A(t))),
    336 + 24 * S(4 * t) + 12 * C(7 * t),
    smooth(0.35, 0.72, A(t)),
  );
}
export const road = (x: number, z: number) =>
  D(x, z) - radius(Math.atan2(x, z));
export function level(t: number) {
  return (
    5 +
    76 * Math.pow(M(0, -S(t)), 6) +
    13 * smooth(0.6, 1.6, A(t)) * (1 + C(4 * t))
  );
}
export function height(x: number, z: number) {
  const r = D(x, z),
    t = Math.atan2(x, z),
    d = r - radius(t),
    l = level(t);
  const n =
    S(x * 0.052 + S(z * 0.08)) * C(z * 0.046) +
    0.35 * S(z * 0.17 + x * 0.12) +
    0.14 * S(x * 0.4) * C(z * 0.46);
  const shore =
    444 +
    24 * S(5 * t) +
    18 * C(9 * t) +
    6 * n -
    43 * E(-((x - 92) ** 2 / 2100 + (z - 413) ** 2 / 6500));
  const coast = (shore - r) * 0.127;
  const hills =
    16 +
    128 * E(-((x + 90) ** 2 + (z + 100) ** 2) / 17800) +
    84 * E(-((x - 138) ** 2 + (z + 88) ** 2) / 9200) +
    n * 9;
  let h = T.MathUtils.lerp(
    l,
    d > 0 ? N(coast, 6 + n * 1.6 + M(0, l - 7) * 0.65) : hills,
    smooth(9, 78, A(d)),
  );
  if (d > 10) h = N(h, coast + M(0, l - 5) * (1 - smooth(10, 65, d)));
  if (A(x) < 146 && z > 280 && z < 368)
    h = T.MathUtils.lerp(
      5,
      h,
      M(smooth(121, 146, A(x)), smooth(24, 31, A(z - 337))),
    );
  // Level the rear street and feather the cut into the hill.
  if (z > 248 && z < 322 && A(x) < 141)
    h = T.MathUtils.lerp(
      h,
      5,
      smooth(248, 278, z) *
        (1 - smooth(116, 141, A(x))) *
        (1 - smooth(302, 322, z)),
    );
  if (coast < 0 && r > 380) {
    const reef = smooth(3, 14, -coast);
    h = coast * (1 + reef * 0.94) + reef * (n * 1.1 + 0.6 * S(x * 0.39));
    h -= M(0, r - 550) * smooth(550, 770, r) * 2.4;
  }
  const q = D(x, z - 130) + n * 2;
  return T.MathUtils.lerp(M(-12, (q - 33) * 0.59), h, smooth(36, 62, q));
}
// All LOD and offshore boundaries share the same four-metre piecewise edge.
export function edgeHeight(x: number, z: number) {
  const alongX = Math.abs(z / 128 - Math.round(z / 128)) < 1e-6;
  const u = alongX ? x : z,
    a = Math.floor(u / 4) * 4;
  const sample = (v: number) => (alongX ? height(v, z) : height(x, v));
  return T.MathUtils.lerp(sample(a), sample(a + 4), (u - a) / 4);
}
// Interpolate on the same triangle as the near tile for small grounded props.
export function surfaceHeight(x: number, z: number) {
  const step = 128 / 96,
    u = Math.floor(x / step) * step,
    v = Math.floor(z / step) * step;
  const a = (x - u) / step,
    b = (z - v) / step;
  const sample = (x: number, z: number) =>
    Math.abs(x % 128) < 1e-6 || Math.abs(z % 128) < 1e-6
      ? edgeHeight(x, z)
      : height(x, z);
  const diagonal =
    sample(u + step, v) * Math.min(a, 1 - b) +
    sample(u, v + step) * Math.min(b, 1 - a);
  return (
    diagonal +
    (a + b <= 1
      ? sample(u, v) * (1 - a - b)
      : sample(u + step, v + step) * (a + b - 1))
  );
}
export class TerrainManager {
  tiles: T.LOD[] = [];
  constructor(
    scene: T.Scene,
    time: { value: number },
    mineral: T.Texture,
    night: { value: number },
  ) {
    const mat = new T.MeshStandardMaterial({ vertexColors: true });
    mat.onBeforeCompile = (s) => {
      s.uniforms.tide = time;
      s.uniforms.night = night;
      s.uniforms.mineral = { value: mineral };
      s.vertexShader =
        "varying vec3 p;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\np=(modelMatrix*vec4(position,1.)).xyz;",
        );
      s.fragmentShader =
        "uniform float night,tide;uniform sampler2D mineral;varying vec3 p;\n" +
        s.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
 if(p.x>204. && p.x<222. && p.z>309. && p.z<321.) discard;
 float grit=texture2D(mineral,p.xz*.086).r;
 float lines=sin(p.z*19.+sin(p.x*2.4)+1.7*sin(p.z*2.)+grit*5.);
 if(p.y<4. && p.y>-10.){
 float grain=texture2D(mineral,p.xz*2.7).r;
 diffuseColor.rgb*=.81+.38*grain;
 diffuseColor.rgb*=1.-.12*(1.-smoothstep(.04,.72,abs(p.y-.19-.10*sin(tide*.91+p.x*.39))))*(1.-grain);
 }
 diffuseColor.rgb*=.68+.61*grit+.055*lines;
 if(p.y<.8)diffuseColor.rgb*=mix(vec3(.66,.71,.68),vec3(1.),smoothstep(.05,.8,p.y));
 if(p.y<0.){
 vec2 q=p.xz*2.7; q+=sin(q.yx*.75+tide*.53)+.36*cos(q.xy*2.-tide*.7);
 float ca=pow(1.-abs(.5*(sin(q.x)+cos(q.y))),9.);
 diffuseColor.rgb*=vec3(.42,.87,.93)*(1.+ca*(1.-.96*night)*1.35*exp(.088*p.y));
 }`,
        );
    };
    for (let x = -448; x < 512; x += 128)
      for (let z = -448; z < 512; z += 128) {
        const tile = new T.LOD();
        tile.position.set(x, 0, z);
        for (const res of [96, 32]) {
          const g = new T.PlaneGeometry(128, 128, res, res).rotateX(
              -Math.PI / 2,
            ),
            v = g.attributes.position,
            colors = [];
          for (let i = 0; i < v.count; i++) {
            const a = x + v.getX(i),
              b = z + v.getZ(i),
              h =
                Math.abs(v.getX(i)) === 64 || Math.abs(v.getZ(i)) === 64
                  ? edgeHeight(a, b)
                  : height(a, b);
            v.setY(i, h);
            const slope = D(height(a + 1, b) - h, height(a, b + 1) - h);
            const c = new T.Color(0xf6deb0)
              .lerp(new T.Color(0x667838), smooth(2, 5, h))
              .lerp(new T.Color(0x726458), smooth(0.48, 1.25, slope));
            colors.push(
              ...c
                .multiplyScalar(
                  0.82 + 0.17 * S(a * 0.2) * C(b * 0.3) + R() * 0.24,
                )
                .toArray(),
            );
          }
          g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
          g.computeVertexNormals();
          const m = new T.Mesh(g, mat);
          m.receiveShadow = true;
          tile.addLevel(m, res === 96 ? 0 : 420);
        }
        this.tiles.push(tile);
        scene.add(tile);
      }
  }
}
