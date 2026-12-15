import { storm } from "./islandEvents";
import { edit } from "./film";
import { world } from "./clock";
import * as T from "three";
import { ChunkManager } from "./assets";
import { height, radius, level, S, C, R, A, D } from "./terrain";
import { time } from "./light";
export class EnvironmentManager {
  constructor(
    scene: T.Scene,
    b: ChunkManager,
    rock: T.BufferGeometry,
    houses: T.BufferGeometry[],
  ) {
    const cube = new T.BoxGeometry();
    const box = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
      a = 0,
    ) => b.add(cube, x, y, z, w, h, d, c, a);
    const asphalt = 0x535559,
      white = 0xfaf1d5,
      wood = 0x986c49;
    // Sample the same cross section at both ends of every road strip.
    const path = (i: number, offset: number) => {
      const t = (i * Math.PI) / 720,
        r = radius(t) + offset;
      return new T.Vector3(r * S(t), level(t) + 0.16, r * C(t));
    };
    function strip(
      l: number,
      r: number,
      y: number,
      color: number,
      dash = false,
    ) {
      const verts = [];
      for (let i = -720; i < 720; i++) {
        if (dash && i % 4 !== 0) continue;
        const a = path(i, l),
          c = path(i + 1, r);
        for (const p of [a, path(i, r), c, a, c, path(i + 1, l)])
          verts.push(p.x, p.y + y, p.z);
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
      g.computeVertexNormals();
      const m = new T.Mesh(
        g,
        new T.MeshStandardMaterial({ color, side: T.DoubleSide }),
      );
      if (color === asphalt)
        m.onBeforeRender = () => {
          m.material.roughness = 1 - 0.88 * (edit.rain || storm.value);
          m.material.color
            .setHex(asphalt)
            .multiplyScalar(1 - 0.53 * (edit.rain || storm.value));
        };
      if (color === asphalt)
        m.material.onBeforeCompile = (s) => {
          s.vertexShader =
            "varying vec3 roadP;\n" +
            s.vertexShader.replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\nroadP=position;",
            );
          s.fragmentShader =
            "varying vec3 roadP;\n" +
            s.fragmentShader.replace(
              "#include <color_fragment>",
              "#include <color_fragment>\nfloat grit=fract(sin(dot(floor(roadP.xz*48.),vec2(32.97,67.12)))*43758.545);diffuseColor.rgb*=.74+.42*grit+.06*sin(roadP.x*2.+sin(roadP.z));",
            );
        };
      m.receiveShadow = true;
      scene.add(m);
    }
    // Connect the 6.20 m gallery apron to the 5.16 m road.
    const apron = new T.BufferGeometry();
    apron.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          188, 5.17, 309, 188, 5.17, 322, 194, 5.17, 309, 194, 5.17, 322, 203,
          6.2, 309, 203, 6.2, 322,
        ],
        3,
      ),
    );
    apron.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]);
    apron.computeVertexNormals();
    const ramp = new T.Mesh(
      apron,
      new T.MeshStandardMaterial({ color: asphalt }),
    );
    ramp.receiveShadow = true;
    scene.add(ramp);
    strip(-6, 6, 0, asphalt);
    strip(-0.12, 0.12, 0.026, 0xffcf59, true);
    for (const side of [-1, 1])
      strip(side * 5.42, side * 5.42 + 0.14, 0.02, white);
    for (let i = -720; i < 720; i += 2) {
      if (A(i + 360) < 12 || A(i) < 90 || (i % 180 < 0 && i % 180 > -14))
        continue;
      const p = path(i, 6.5),
        q = path(i + 2, 6.5);
      if (p.x > 180 && p.x < 208 && Math.abs(p.z - 315) < 9) continue;
      box(p.x, p.y + 0.33, p.z, 0.19, 1, 0.19, 0x737474);
      box(
        (p.x + q.x) / 2,
        p.y + 0.75,
        (p.z + q.z) / 2,
        D(q.x - p.x, q.z - p.z) + 0.1,
        0.29,
        0.19,
        0xc3beb3,
        Math.atan2(p.z - q.z, q.x - p.x),
      );
    }
    for (const z of [329, 345])
      for (const x of [-62, 62]) box(x, 5.12, z, 112, 0.38, 3, 0xcebd9e);
    box(0, 5.06, 314, 10, 0.2, 53, asphalt);
    box(0, 5.05, 300, 228, 0.2, 10, asphalt);
    for (let i = -6; i <= 6; i++) {
      const x = i * 18;
      if (!i) continue;
      if (i !== -4) b.add(houses[(i + 6) % 3], x, 5.32, 318, 1, 1, 1, 0xffffff);
      if (i !== 5)
        b.add(houses[(i + 7) % 3], x, 5.32, 356, 1, 1, 1, 0xffffff, Math.PI);
      if (i % 2) b.add(houses[1], x, 5.22, 288, 1, 1, 1, 0xffffff);
      for (const z of [330, 344]) {
        box(x + 8, 8.2, z, 0.14, 6, 0.14, 0x294349);
        box(x + 8, 11.2, z, 0.52, 0.23, 1.6, white);
      }
    }
    box(-72, 5.13, 318, 18, 0.35, 18, 0xaaa69a);
    box(-72, 10.3, 318, 17, 0.7, 12, 0xdb3825);
    for (const x of [-76, -68]) {
      box(x, 7.5, 317, 0.45, 5, 0.45, white);
      box(x, 6.35, 319, 1.25, 2, 1, 0xe44731);
      box(x, 6.75, 319.51, 1, 0.55, 0.1, 0x243139);
    }
    function sign(label: string, x: number, y: number, z: number) {
      const el = document.createElement("canvas");
      el.width = 512;
      el.height = 96;
      const ctx = el.getContext("2d")!;
      ctx.fillStyle = "#124549";
      ctx.fillRect(0, 0, 512, 96);
      ctx.fillStyle = "ivory";
      ctx.textAlign = "center";
      ctx.font = "bold 62px sans-serif";
      ctx.fillText(label, 256, 70);
      const map = new T.CanvasTexture(el);
      map.colorSpace = T.SRGBColorSpace;
      const m = new T.Mesh(
        new T.PlaneGeometry(6, 1.12),
        new T.MeshBasicMaterial({ map }),
      );
      m.position.set(x, y, z);
      scene.add(m);
    }
    sign("CORA CAFE", 18, 9.5, 325.1);
    sign("MARKET", -18, 9.5, 325.1);
    sign("PALM DINING", 54, 9.5, 325.1);
    sign("FUEL", -72, 10.35, 324.1);
    for (let i = 0; i < 122; i++) {
      const z = 346 + i,
        y = Math.max(1.6, 5.3 - i * 0.052);
      box(92, y, z, 5, 0.35, 0.99, wood);
      if (i % 5 === 0)
        for (const x of [89.65, 94.35])
          box(x, (y - 6) / 2, z, 0.33, y + 8, 0.33, 0x674531);
    }
    for (const z of [429, 447, 465]) {
      box(92, 1.46, z, 66, 0.48, 3, wood);
      for (let x = 60; x <= 124; x += 8) box(x, -3, z, 0.5, 11, 0.5, 0x704733);
    }
    for (const x of [72, 112]) {
      box(x, 1.4, 420, 17, 0.6, 16, wood);
      b.add(houses[0], x, 1.7, 420, 1, 1, 1, 0xffffff);
      for (const u of [-7, 7])
        for (const v of [-7, 7]) box(x + u, -3, 420 + v, 0.65, 10, 0.65, wood);
    }
    // Timber turnout on the ridge
    for (let k = -11; k <= 11; k++) {
      const p = path(-360 + k, 10);
      box(p.x, p.y - 0.28, p.z, 10, 0.54, 2.3, wood);
      box(p.x - 4.7, p.y + 0.5, p.z, 0.16, 1.2, 0.16, white);
      if (k < 11) {
        const q = path(-359 + k, 10);
        box(
          (q.x + p.x) / 2 - 4.7,
          p.y + 1,
          (p.z + q.z) / 2,
          0.22,
          0.18,
          2,
          wood,
        );
      }
    }
    for (let k = 0; k < 11; k++) {
      const t = k * 2.4,
        s = 60 + R() * 135;
      b.add(rock, 1390 * C(t), -23, 1390 * S(t), s * 1.45, s, s, 0x536e70, t);
    }
    for (let i = 0; i < 105; i++) {
      const x = R() * 65 - 32,
        z = 85 + R() * 13;
      b.add(rock, x, R() * 18, z, 6 + R() * 7, 12, 8, 0x635b51, R() * 6);
    }
    for (let i = -10; i <= 10; i++)
      b.add(rock, i * 1.1, 19, 98, 4, 10 + R() * 2, 7, 0x675847, R());
    const falls = new T.Mesh(
      new T.PlaneGeometry(16, 26, 64, 48),
      new T.ShaderMaterial({
        side: T.DoubleSide,
        transparent: true,
        uniforms: { time, night: world.night },
        vertexShader: `varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=6.*sqrt(1.-uv.y)+.39*sin(uv.x*34.);p.x+=.74*sin(uv.x*22.)*(1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `uniform float night,time;varying vec2 v;void main(){
 float u=v.x*110.+sin(v.y*5.+time)*.3+sin(v.x*56.)*1.6+sin(v.x*140.)*.7;
 u+=.35*sin(v.y*15.+time*5.+v.x*26.);
 float f=.56+.23*sin(u)+.14*sin(u*3.1)+.1*sin(u*7.+v.y*22.+time*15.);
 f+=.19*(1.-smoothstep(.04,.26,v.y))+.095*sin(time*6.+sqrt(1.-v.y)*37.+sin(u));
 gl_FragColor=vec4(.59+f*.4,.81+f*.2,.91+f*.1,smoothstep(.12,.84,f)*smoothstep(.04,.18,abs(sin(v.x*11.+.17*sin(v.x*41.))))*(.75+.25*sin(v.x*32.)));gl_FragColor.rgb*=1.-.79*night;}`,
      }),
    );
    falls.name = "Cascade • permanent spillway";
    // Both streams and their spray are displaced beyond the original flat plane.
    falls.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 3), 21);
    falls.material.depthWrite = false;
    falls.material.forceSinglePass = true;
    falls.position.set(0, 13, 104);
    scene.add(falls);
    const drops = [];
    for (let i = 0; i < 7500; i++) drops.push(R() * 16 - 8, R(), R() * 3);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(drops, 3));
    const spray = new T.Points(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { time, night: world.night },
        vertexShader: `uniform float time;varying float f;void main(){
 float t=fract(position.y+time*.49);f=step(2.35,position.z);
 vec3 p=vec3(position.x,26.-26.*t*t,104.+t*6.+position.z);
 if(f>.5)p=vec3(position.x*1.5,t*5.+.28*sin(position.x*2.+time),108.+position.z+t*5.+sin(position.x*8.)*1.8);
 vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=(240.+f*1250.)/-v.z;}`,
        fragmentShader: `uniform float night;varying float f;void main(){gl_FragColor=vec4(.85,.98,1.,(1.-smoothstep(.1,.5,length(gl_PointCoord-.5)))*mix(.34,.023,f));gl_FragColor.rgb*=1.-.79*night;}`,
      }),
    );
    // Particle positions are generated by the vertex shader in world coordinates.
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 13, 109), 23);
    scene.add(spray);
    const pool = new T.Mesh(
      new T.PlaneGeometry(26, 14),
      new T.ShaderMaterial({
        uniforms: { time, night: world.night },
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform float time,night;varying vec2 u;
      void main(){float r=length(u*vec2(.84,1.5))+.019*sin(u.x*87.+time)+.014*cos(u.y*133.);
      float a=(1.-smoothstep(.08,.44,r))*(.53+.31*sin(124.*r-4.*time));
      gl_FragColor=vec4(vec3(.84,.99,1.)*(1.-.84*night),a);}`,
      }),
    );
    pool.position.set(0, 0.126, 111);
    pool.rotation.x = -Math.PI / 2;
    scene.add(pool);
    for (let i = 0; i < 27; i++) {
      const x = (i % 2 ? 1 : -1) * (8.6 + 2.2 * S(i * 1.7)),
        y = 1 + i * 0.86;
      b.add(
        rock,
        x,
        y,
        105 + 3 * C(i),
        1.6 + 0.8 * C(i),
        1.9,
        1.7,
        i % 3 ? 0x35483c : 0x637243,
        i,
      );
    }
  }
}
