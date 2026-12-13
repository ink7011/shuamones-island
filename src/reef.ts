import { makeGuide } from "./guides";
import type { Ownership } from "./resources";
import * as T from "three";
import { height, C, S, forkRandom } from "./terrain";
import { Batch, ball, V, glow } from "./detail";
import { time, night } from "./light";

export function reef(
  scene: T.Scene,
  models: Record<string, T.BufferGeometry>,
  rock: T.BufferGeometry,
  owners: Ownership,
) {
  const R = forkRandom();
  const b = new Batch(26),
    pelagic = new Batch();
  const brain = new T.SphereGeometry(1, 26, 16),
    v = brain.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const p = V(v.getX(i), v.getY(i), v.getZ(i));
    p.multiplyScalar(0.96 + 0.073 * S(p.y * 21 + 4 * S(p.x * 9 + p.z * 10)));
    v.setXYZ(i, p.x, p.y, p.z);
  }
  brain.computeVertexNormals();
  const colonies = new T.MeshStandardMaterial({ roughness: 0.89 });
  colonies.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 lobe;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlobe=position;",
      );
    s.fragmentShader =
      "varying vec3 lobe;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
    float ridge=abs(sin(lobe.y*37.+3.2*sin(lobe.x*6.+lobe.z*4.)+1.8*sin(lobe.z*9.)));
    diffuseColor.rgb*=.62+.47*smoothstep(.08,.81,ridge);`,
      );
  };
  const plate = new T.SphereGeometry(1, 18, 5);
  const rim = plate.attributes.position;
  for (let i = 0; i < rim.count; i++) {
    const x = rim.getX(i),
      z = rim.getZ(i),
      a = Math.atan2(z, x);
    const r = 1 + 0.087 * S(5 * a) + 0.058 * C(8 * a);
    rim.setXYZ(
      i,
      r * x,
      0.52 * rim.getY(i) + (x * x + z * z) * (0.88 + 0.36 * S(4 * a)),
      z * r,
    );
  }
  plate.computeVertexNormals();
  const branchMat = new T.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0x000000,
  });
  // Fluorescent pigments respond to available light, never emit at night.
  branchMat.onBeforeCompile = (s) => {
    s.uniforms.night = night;
    s.vertexShader = s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      float growth=sin(instanceMatrix[3].x*3.41+instanceMatrix[3].z);
      transformed.y*=1.+.12*growth*sin(4.*position.x+position.z*2.);
      transformed.xz+=vec2(.12*growth,.07*cos(position.x*12.))*position.y*position.y;
    `,
    );
    s.fragmentShader =
      "uniform float night;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb+=vec3(.12,.15,.04)*(1.-night)*max(0.,vNormal.y);",
      );
  };
  const grass = new T.ConeGeometry(0.032, 0.46, 4);
  const reefs: { x: number; y: number; z: number; r: number }[] = [];
  for (let i = 0; i < 1540; i++) {
    const x =
        i >= 1160 ? 232 + (i % 2 ? 1 : -1) * (2.1 + R() * 11) : -174 + R() * 69,
      z = i >= 1160 ? 402 + R() * 74 : 374 + R() * 134,
      y = height(x, z);
    if (Math.hypot(x - 230.87, z - 423) < 1.45) continue;
    if (y > -0.3 || Math.abs(x + 140) < 1.7) continue;
    if (y > -2) {
      for (let j = 0; j < 8; j++)
        b.add(
          grass,
          V(x + R() * 0.24, y + 0.15, z + R() * 0.23),
          0.6 + R(),
          0x548840,
          [R() * 0.5, 0, R() - 0.5],
        );
      b.add(ball, V(x, y + 0.02, z), [0.08, 0.04, 0.05], 0xffd9bb);
      continue;
    }
    const r = 0.24 + R() * (y < -8 ? 1.6 : 0.64);
    if (i % 3 === 0 || y < -10) {
      b.add(rock, V(x, y - 0.11, z), [r, r * 1.2, r], 0x537570, [0, i, 0]);
      reefs.push({ x, y: y + r, z, r });
    }
    if (y < -15 && i % 3) continue;
    const h = i % 3 === 0 || y < -10 ? 0.48 * r : 0;
    if (i % 4 === 0) {
      for (let j = 0; j < 5; j++) {
        const radius = r * (0.72 - 0.093 * j);
        b.add(
          plate,
          V(
            x + r * 0.29 * C(i + j),
            y + h + 0.074 * r * j,
            z + r * 0.32 * S(j),
          ),
          [radius, 0.132 * r, radius * 0.77],
          i % 8 ? 0xe19879 : 0x789d82,
          [0.1 * S(j), i + j * 1.41, 0.17 * C(j)],
        );
      }
    }
    if (i % 2)
      b.add(
        brain,
        V(x, y + h, z),
        [r, r * 0.81, r],
        i % 5 ? 0xb7ac59 : 0x7fc897,
        [0, i, 0],
        undefined,
        colonies,
      );
    else
      b.add(
        models.coral,
        V(x, y + h - 0.08, z),
        [
          r * (1.42 + 0.32 * S(i * 2.17)),
          r * (1.37 + 0.29 * C(i * 0.43)),
          r * (1.48 + 0.24 * S(i * 0.64)),
        ],
        [0xffcc9a, 0xb074ff, 0xff7f58, 0xfff3a5][(i >> 1) % 4],
        [0, i, 0],
        undefined,
        branchMat,
      );
  }
  function swim(
    name: string,
    x: number,
    z: number,
    y: number,
    size: number,
    span: number,
    speed: number,
    phase: number,
    group = b,
  ) {
    // Only obstacles overlapping the complete swim ellipse can affect this animal.
    const nearby =
      group === b
        ? reefs.filter(
            (r) =>
              Math.abs(r.x - x) < span + r.r + size * 0.4 &&
              Math.abs(r.z - z) < span * 0.32 + r.r + size * 0.4,
          )
        : [];
    const o = group.add(
      models[name],
      V(x, y, z),
      size,
      0xffffff,
      [],
      (t, obj) => {
        const a =
          t * speed +
          phase +
          (name === "silver" || name === "blue"
            ? 0.18 * S(t * 0.86 + phase * 2)
            : 0);
        const px = x + span * S(a),
          pz = z + span * 0.32 * C(a);
        let floor = height(px, pz) + size * 0.52 + 0.18;
        for (const reef of nearby)
          if (
            Math.abs(reef.x - px) < reef.r + size * 0.4 &&
            Math.abs(reef.z - pz) < reef.r + size * 0.4
          )
            floor = Math.max(floor, reef.y + size * 0.5);
        obj.position.set(
          px,
          Math.min(
            -0.18,
            Math.max(
              floor,
              y + Math.min(0.22, size * 0.29) * S(1.3 * a + phase),
            ),
          ),
          pz,
        );
        obj.rotation.y =
          Math.atan2(S(a) * 0.32, C(a)) +
          (name === "whale" ? 0.015 : 0.061) *
            S(t * (name === "whale" ? 0.54 : 4.8) + phase);
        obj.rotation.z =
          (name === "whale" ? 0.014 : 0.055) * C(t * speed * 2.3 + phase);
      },
    );
    return o;
  }
  const tentacle = new T.LatheGeometry(
    [
      [0.001, -1],
      [0.74, -0.85],
      [0.53, 0.16],
      [0.92, 0.68],
      [0.86, 0.88],
      [0.32, 1],
      [0, 1.01],
    ].map(([x, y]) => new T.Vector2(x, y)),
    8,
  );
  for (let i = 0; i < 28; i++) {
    const x =
        i === 24
          ? 230.87
          : i >= 24
            ? i % 2
              ? 229
              : 235
            : i === 0
              ? -137
              : -162 + R() * 48,
      z = i >= 24 ? 423 + 2 * (i - 24) : i === 0 ? 409 : 396 + R() * 17,
      y = height(x, z);
    if (y > -2 || y < -5 || Math.abs(x + 140) < 1.5) continue;
    for (let j = 0; j < 19; j++) {
      const a = j * 2.4,
        r = 0.29 * Math.sqrt(j / 19);
      b.add(
        tentacle,
        V(x + r * C(a), y + 0.14, z + r * S(a)),
        [0.044, 0.21 + 0.05 * C(a * 3), 0.044],
        j % 2 ? 0xe9ab87 : 0xdaa3c9,
        [],
        (t, o) => (o.rotation.z = 0.22 * S(1.6 * t + a) + 0.32 * C(a)),
      );
    }
    swim("clown", x, z, y + 0.44, i === 24 ? 0.25 : 0.19, 0.26, 1.3, i);
  }
  for (const [name, z, y, n, size] of [
    ["silver", 386, -0.58, 28, 0.16],
    ["blue", 405, -1.7, 20, 0.21],
    ["butterfly", 410, -2.45, 12, 0.31],
    ["angel", 414, -2.7, 10, 0.38],
    ["parrot", 429, -5.5, 14, 0.56],
    ["silver", 435, -4.7, 55, 0.27],
    ["blue", 448, -8, 33, 0.33],
    ["silver", 461, -10, 56, 0.32],
    ["silver", 490, -19, 45, 0.43],
  ] as const) {
    for (let i = 0; i < n; i++)
      swim(
        name,
        -136 + R() * 8,
        z + R() * 4 - 2,
        y + (R() - 0.5) * Math.min(2, -y * 0.45),
        size * (1 + 0.105 * S(i * 2.4)),
        2.91 + 0.09 * C(i),
        0.39,
        i * 0.016 + 0.16 * S(i * 2.41),
      );
  }
  for (let i = 0; i < 9; i++)
    swim(
      "butterfly",
      -136 + i * 0.34,
      409 + i * 0.34,
      -1.75 + 0.31 * C(i),
      0.36,
      1.32,
      0.62,
      i * 0.15,
    );
  for (let i = 0; i < 90; i++) {
    const a = i * 2.4,
      small = i >= 58;
    swim(
      small ? "blue" : "silver",
      234 + 1.2 * C(a),
      (small ? (i % 2 ? 411 : 452) : 437) + 2 * S(a * 0.64),
      (small ? (i % 2 ? -0.8 : -6) : -3.5) + 0.33 * S(a),
      0.2 + 0.035 * C(i),
      1.55,
      0.53 + 0.02 * C(a),
      0.19 * S(i),
    );
  }
  // Private bay. Stay below the wave trough and above the sloping bottom.
  const turtle = models.green.clone();
  const shell = turtle.attributes.position,
    skin = turtle.attributes.color;
  for (let j = 0; j < shell.count; j++) {
    const x = shell.getX(j),
      y = shell.getY(j),
      z = shell.getZ(j);
    const r = Math.hypot(x / 0.53, z / 0.39);
    if (y > 0.09 && r < 1) {
      shell.setY(j, 0.19 * Math.sqrt(1 - r * r * 0.89) + 0.035 * (y - 0.1));
      const a = Math.atan2(z, x);
      const edge =
        Math.abs(Math.sin(5 * a + 1.3 * r)) < 0.08 ||
        Math.abs(r - 0.51) < 0.032;
      new T.Color(edge ? 0xe1b074 : 0x916139)
        .multiplyScalar(0.81 + 0.23 * Math.sin(28 * r + Math.cos(10 * a)))
        .toArray(skin.array, j * 3);
    } else if (y < 0 && r < 1) new T.Color(0xcabe8b).toArray(skin.array, j * 3);
  }
  turtle.computeVertexNormals();
  models.bayTurtle = turtle;
  swim("bayTurtle", 232, 433, -2.55, 1.21, 1.08, 0.42, 0.2);
  for (let i = 0; i < 49; i++)
    swim(
      "silver",
      230.2 + (i % 9) * 0.47,
      441 + 0.53 * Math.floor(i / 9),
      -4.8 + 0.46 * S(i * 4),
      0.33,
      1.66,
      0.54,
      0.03 * i,
    );
  for (let i = 0; i < 13; i++)
    swim(
      "blue",
      231 + 2 * C(i),
      428 + i * 0.29,
      -2.7 + 0.5 * S(i),
      0.24,
      1,
      0.64,
      i * 2.4,
    );
  const tang = models.angel.clone(),
    tp = tang.attributes.position,
    tc = tang.attributes.color;
  tang.computeBoundingBox();
  const bounds = tang.boundingBox!;
  for (let i = 0; i < tp.count; i++) {
    const u = (tp.getX(i) - bounds.min.x) / (bounds.max.x - bounds.min.x),
      v = (tp.getY(i) - bounds.min.y) / (bounds.max.y - bounds.min.y);
    const tint =
      u < 0.19
        ? 0xffc52a
        : v > 0.85 || Math.abs(v - 0.49 - 0.18 * Math.sin(u * 5)) < 0.073
          ? 0x09132d
          : 0x1561ed;
    new T.Color(tint).toArray(tc.array, i * 3);
  }
  models.tang = tang;
  swim("tang", 232, 429, -2.6, 0.46, 1, 0.65, 2);
  swim("green", -134, 429, -4.9, 1.12, 4, 0.24, 0);
  swim("hawksbill", -135, 415, -2.45, 0.78, 3, 0.32, 1);
  swim("ray", -134, 451, -10.1, 1.42, 4, 0.28, 3);
  swim("shark", -130, 463, -9, 2.1, 8, 0.21, 1);
  swim("manta", -131, 489, -18.6, 2.9, 5, 0.19, 1);
  swim("shark", -128, 495, -20, 2.6, 9, 0.16, 4);
  swim("whale", -135, 923, -14, 13, 38, 0.054, 0, pelagic);
  pelagic.root.name = "Offshore whale";
  for (let k = 0; k < 50; k++) {
    const x = -159 + R() * 40,
      z = 393 + R() * 54,
      y = height(x, z);
    if (y > -0.7) continue;
    if (k % 4 === 0)
      for (let j = 0; j < 5; j++)
        b.add(
          ball,
          V(x + 0.07 * C(j * 1.257), y + 0.035, z + 0.07 * S(j * 1.257)),
          [0.12, 0.038, 0.041],
          0xe76a38,
          [0, -j * 1.257, 0],
        );
    if (k % 4 === 1)
      b.add(ball, V(x, y + 0.057, z), [0.22, 0.073, 0.079], 0x725139);
    if (k % 4 === 2) {
      b.add(ball, V(x, y + 0.05, z), 0.09, 0x27213b);
      for (let i = 0; i < 23; i++)
        b.rod(
          V(x, y, z),
          V(x + 0.16 * C(i * 2.4), y + 0.19 * R(), z + 0.16 * S(i * 2.4)),
          0.006,
          0x23172c,
        );
    }
    if (k % 4 === 3) {
      b.add(ball, V(x, y + 0.13, z), [0.16, 0.18, 0.14], 0x974833);
      for (let i = 0; i < 8; i++)
        b.add(
          ball,
          V(x + 0.15 * C(i * 0.785), y + 0.05, z + 0.15 * S(i * 0.785)),
          [0.25, 0.048, 0.046],
          0xb46046,
          [0, -i * 0.785, 0],
        );
    }
  }
  // Crevice moray and pelagic yellow-bellied sea snake.
  for (const open of [false, true])
    for (let i = 0; i < 22; i++) {
      const x = (open ? -139 : -135) + i * 0.051,
        z = open ? 913 : 432;
      const animal = open ? pelagic : b;
      animal.add(
        ball,
        V(x, 0, z),
        open ? [0.054, 0.026, 0.025] : [0.09, 0.07, 0.064],
        open ? 0x28252a : 0x827442,
        [],
        (t, o) => {
          o.position.z = z + 0.12 * S(t * 1.1 - i * 0.46);
          o.position.y = open
            ? -0.28 + 0.08 * S(t + i * 0.29)
            : height(x, z) + 0.1 + (0.29 * i) / 21;
        },
      );
      if (open)
        animal.add(
          ball,
          V(x, -0.31, z),
          [0.051, 0.012, 0.021],
          0xffcb35,
          [],
          (t, o) => {
            o.position.z = z + 0.12 * S(t * 1.1 - i * 0.46);
            o.position.y = -0.302 + 0.08 * S(t + i * 0.29);
          },
        );
    }
  const bell = new T.LatheGeometry(
    [
      [0.002, 0.38],
      [0.68, 0.12],
      [0.94, -0.31],
      [1, -0.39],
      [0.92, 0.15],
      [0.62, 0.67],
      [0.21, 0.94],
      [0.001, 0.98],
    ].map(([x, y]) => new T.Vector2(x, y)),
    20,
  );
  const filament = new T.CylinderGeometry(1, 0.23, 2, 5, 7);
  const strand = filament.attributes.position;
  for (let i = 0; i < strand.count; i++)
    strand.setX(i, strand.getX(i) + 1.3 * S(strand.getY(i) * 5));
  filament.computeVertexNormals();
  for (let i = 0; i < 11; i++) {
    const x = -138 + R() * 10,
      depth = -7 - R() * 8,
      z = 452 + R() * 13,
      y = Math.max(depth, height(x, z) + 1.14);
    for (let j = 0; j < 7; j++) {
      b.add(
        j ? filament : bell,
        V(x, y, z),
        j ? [0.005, 0.09, 0.005] : [0.06, 0.044, 0.06],
        0xd5aeea,
        [],
        (t, o) => {
          o.position.x = x + 0.59 * S(t * 0.24 + i) + (j ? 0.04 * C(j) : 0);
          o.position.z = z + 0.47 * S(t * 0.29) + (j ? 0.04 * S(j) : 0);
          o.position.y = y + 0.56 * S(t * 0.53 + i) - (j ? 0.105 : 0);
          const beat = S(t * 2.14 + i);
          if (!j)
            o.scale.set(
              0.065 - 0.009 * beat,
              0.043 + 0.009 * beat,
              0.065 - 0.009 * beat,
            );
          else {
            o.rotation.z = 0.27 * S(t * 1.91 + i + j);
            o.rotation.x = 0.22 * C(t * 1.63 + j);
            o.scale.y = 0.09 - 0.009 * beat;
          }
        },
        glow,
      );
    }
  }
  const dust = new T.BufferGeometry(),
    pts = [];
  for (let i = 0; i < 1150; i++)
    pts.push(R() * 34 - 17, R() * 22 - 11, R() * 34 - 17);
  dust.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  const particles = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.023,
      color: 0xc4fcff,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  scene.add(particles);
  b.build(scene);
  pelagic.build(scene);
  const guide = makeGuide(models.butterfly, reefs, b.root);
  const roots = [b.root, pelagic.root, particles];
  for (const root of roots) root.traverse((o) => o.layers.set(1));
  const release = roots.map((root) => owners.retain(root));
  return {
    dispose() {
      scene.remove(...roots);
      release.forEach((fn) => fn());
    },
    update(p: T.Vector3, camera: T.PerspectiveCamera, dt: number) {
      guide(camera, dt);
      b.update(
        p.y < 5 &&
          (Math.abs(p.x + 140) < 100 || Math.abs(p.x - 232) < 65) &&
          p.z > 320 &&
          p.z < 570,
        p,
      );
      pelagic.update(p.z > 800 && p.y < 8);
      particles.visible = p.y < -0.08;
      particles.material.opacity = 0.4 - 0.24 * night.value;
      particles.position.copy(p);
      particles.position.y += S(time.value * 0.34);
      glow.emissiveIntensity =
        night.value *
        (0.12 + 0.42 * Math.pow(Math.max(0, S(time.value * 1.2)), 8));
    },
  };
}
