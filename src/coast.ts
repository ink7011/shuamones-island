import * as T from "three";
import { surfaceHeight, height, R, C, S } from "./terrain";
import { Batch, ball, cube, pole, V, seaGlass, warm } from "./detail";
import { night, time } from "./light";
export const shoreCalls = Array.from({ length: 4 }, () => new T.Vector3());
export function coast(
  scene: T.Scene,
  m: Record<string, T.BufferGeometry>,
  basalt: T.BufferGeometry,
) {
  const beach = new Batch(),
    harbour = new Batch();
  const wood = 0x965332,
    cream = 0xffefd2;
  const blade = new T.SphereGeometry(1, 8, 5);
  const vein = blade.attributes.position;
  for (let i = 0; i < vein.count; i++) {
    const x = vein.getX(i),
      z = vein.getZ(i);
    vein.setXYZ(
      i,
      x,
      vein.getY(i) * 0.32 + 0.59 * x * x - 0.56 * Math.abs(z),
      z * (1 - 0.3 * x),
    );
  }
  blade.computeVertexNormals();
  blade.userData.species = "plumeria";
  const cove = new Batch();
  function swingTree(beach: Batch, dx: number, dz: number) {
    const V = (x: number, y: number, z: number) =>
      new T.Vector3(x + dx, y, z + dz);
    const base = height(-67 + dx, 416 + dz),
      tree = V(-69, base - 0.45, 416);
    const crown = V(-69.4, base + 3, 416);
    beach.rod(tree, crown, 0.31, 0x68422f);
    beach.rod(crown, V(-64, base + 3.55, 416), 0.17, wood);
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4,
        x = -67 + 3.6 * C(a) * R(),
        z = 416 + 3 * S(a) * R(),
        y = base + 4 + R() * 1.6;
      const tip = V(x, y, z);
      const elbow = tip.clone().lerp(crown, 0.45);
      elbow.y -= 0.45;
      beach.rod(crown, elbow, 0.123, wood);
      beach.rod(elbow, tip, 0.073, wood);
      for (let j = 0; j < 24; j++) {
        const pos = V(
          x + R() * 1.9 - 0.95,
          y + R() * 0.88 - 0.62,
          z + R() * 1.85 - 0.92,
        );
        beach.rod(tip, pos, 0.015, wood);
        for (let k = 0; k < 5; k++) {
          const ang = k * 1.257 + i;
          beach.add(
            blade,
            pos.clone().add(new T.Vector3(0.17 * C(ang), 0.046, 0.17 * S(ang))),
            [0.29, 0.041, 0.089],
            j % 3 ? 0x408347 : 0x79aa38,
            [0, -ang, 0.26 + 0.16 * C(i + j)],
          );
          if (j % 2 === 0)
            beach.add(
              ball,
              pos
                .clone()
                .add(new T.Vector3(0.07 * C(ang), -0.056, 0.07 * S(ang))),
              [0.095, 0.038, 0.062],
              0xfffdf3,
              [0.33, -ang, 0.16 + 0.07 * C(j)],
            );
        }
        if (j % 2 === 0)
          beach.add(
            ball,
            pos.clone().add(new T.Vector3(0, -0.088, 0)),
            0.059,
            0xffbf18,
          );
      }
    }
    for (const x of [-67.82, -66.18]) {
      const top = base + 3.24 + (x + 67) * 0.1,
        len = top - base - 0.74;
      beach.add(
        pole,
        V(x, top - len / 2, 416),
        [0.026, len, 0.026],
        0xe2be82,
        [],
        (t, o) => {
          o.rotation.x = 0.052 * S(t * 1.32);
          o.position.z = dz + 416 - len * 0.026 * S(t * 1.32);
        },
      );
    }
    beach.add(
      cube,
      V(-67, base + 0.74, 416),
      [1.94, 0.135, 0.56],
      wood,
      [],
      (t, o) => {
        o.position.z = dz + 416 - 0.13 * S(t * 1.32);
        o.rotation.x = 0.052 * S(t * 1.32);
      },
    );
  }
  swingTree(beach, 0, 0);
  const base = height(-67, 416);
  const shade = new T.ConeGeometry(1.55, 0.66, 12);
  for (const [x, z] of [
    [-108, 386],
    [-96, 390],
    [-83, 402],
    [-54, 421],
    [-36, 435],
    [-26, 439],
    [13, 440],
    [32, 434],
  ]) {
    const y = height(x, z);
    beach.rod(V(x, y - 0.3, z), V(x, y + 2.35, z), 0.053, wood);
    beach.add(shade, V(x, y + 2.34, z), 1, x % 3 ? 0xf68953 : 0xffe6ad);
    for (let i = 0; i < 12; i++)
      beach.rod(
        V(x, y + 2.68, z),
        V(
          x + 1.54 * C((i * Math.PI) / 6),
          y + 2.02,
          z + 1.54 * S((i * Math.PI) / 6),
        ),
        0.018,
        cream,
      );
    for (const u of [-1, 1])
      beach.add(
        m.lounger,
        V(x + u, height(x + u, z + 1), z + 1),
        1,
        0xffffff,
        [0.11, -0.28, 0],
      );
    beach.add(
      ball,
      V(x + 2.1, height(x + 2.1, z + 1) + 0.22, z + 1),
      0.23,
      0xff4a27,
    );
    beach.add(
      ball,
      V(x + 2.1, height(x + 2.1, z + 1) + 0.22, z + 1),
      [0.234, 0.075, 0.234],
      cream,
    );
  }
  for (let i = 0; i < 85; i++) {
    const x = -93 + 0.53 * i,
      z = 401 + i * 0.39 + 0.17 * (i % 2);
    beach.add(
      ball,
      V(x, height(x, z) + 0.008, z),
      [0.13, 0.012, 0.052],
      0xbc9568,
      [0, -0.56, 0],
    );
  }
  const scallop = new T.SphereGeometry(1, 18, 5);
  const ridges = scallop.attributes.position;
  for (let i = 0; i < ridges.count; i++) {
    const x = ridges.getX(i),
      z = ridges.getZ(i);
    ridges.setXYZ(
      i,
      x * (1 + 0.48 * z),
      ridges.getY(i) * (0.82 + 0.24 * C((24 * x) / (1.45 + z))),
      z,
    );
  }
  scallop.computeVertexNormals();
  for (let i = 0; i < 290; i++) {
    const x = -145 + R() * 180,
      z = 373 + R() * 84,
      y = height(x, z);
    if (y < 0 || y > 1.7) continue;
    beach.add(
      scallop,
      V(x, surfaceHeight(x, z) + 0.004, z),
      [0.033 + 0.011 * S(i), 0.012, 0.048 + 0.015 * C(i)],
      i % 2 ? 0xffb78e : cream,
      [0, i, 0.12],
    );
  }
  // Check the whole sideways stride against beach rock bounds at placement.
  basalt.computeBoundingBox();
  const rocks: T.Box3[] = [],
    matrix = new T.Matrix4();
  scene.traverse((mesh) => {
    if (!(mesh instanceof T.InstancedMesh) || mesh.geometry !== basalt) return;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      const box = basalt.boundingBox!.clone().applyMatrix4(matrix);
      if (
        box.max.x > -93 &&
        box.min.x < -42 &&
        box.max.z > 397 &&
        box.min.z < 433
      )
        rocks.push(box);
    }
  });
  const shell = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.46,
  });
  shell.onBeforeCompile = (s) => {
    s.uniforms.t = time;
    s.vertexShader =
      "uniform float t;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
    float phase=t*17.+position.z*64.+instanceMatrix[3].x;
    float feet=smoothstep(.083,.15,abs(position.x))*(1.-smoothstep(.03,.064,position.y));
    transformed.x+=feet*.018*sin(phase);
    transformed.y+=feet*.018*max(0.,cos(phase));`,
      );
  };
  for (let k = 0; k < 11; k++) {
    const x = -88 + k * 4;
    let z = 408 + k * 2;
    const unsafe = () =>
      height(x, z) < 0.24 ||
      height(x + 0.62, z) < 0.21 ||
      rocks.some(
        (b) =>
          b.min.x < x + 0.81 &&
          b.max.x > x - 0.2 &&
          b.min.z < z + 0.22 &&
          b.max.z > z - 0.22,
      );
    for (let j = 0; j < 12 && unsafe(); j++) z -= 0.66;
    if (unsafe()) continue;
    const size = 0.63 + 0.073 * C(k);
    beach.add(
      m.crab,
      V(x, 0, z),
      size,
      0xffffff,
      [],
      (t, o) => {
        const gait = t * (0.75 + 0.09 * C(k)) + k,
          w = 0.62 * Math.max(0, S(gait));
        o.position.set(
          x + w,
          surfaceHeight(x + w, z) +
            0.002 -
            0.12 * Math.max(0, -C(gait) * 2 - 1),
          z,
        );
        const px = x + w;
        o.rotation.set(
          Math.atan2(
            surfaceHeight(px, z - 0.074) - surfaceHeight(px, z + 0.074),
            0.148,
          ),
          0.13 * S(gait),
          Math.atan2(
            surfaceHeight(px + 0.1, z) - surfaceHeight(px - 0.1, z),
            0.2,
          ),
        );
      },
      shell,
    );
    beach.add(
      ball,
      V(x, surfaceHeight(x, z), z),
      [0.063, 0.003, 0.052],
      0x654027,
    );
  }
  for (let i = 0; i < 5; i++) {
    const x = -64 + (i % 2) * 0.65,
      z = 419 + Math.floor(i / 2) * 0.58;
    beach.add(pole, V(x, height(x, z) + 0.23, z), [0.28, 0.62, 0.28], 0xe3b272);
    for (let k = 0; k < 7; k++)
      beach.add(
        cube,
        V(
          x + 0.23 * C(k * 0.898),
          height(x, z) + 0.58,
          z + 0.23 * S(k * 0.898),
        ),
        0.096,
        0xe3b272,
      );
  }
  for (let i = 0; i < 82; i++)
    beach.add(
      cube,
      V(-67, height(-67, 369 + i * 0.51) + 0.02, 369 + i * 0.51),
      [2.15, 0.13, 0.49],
      i % 2 ? 0xb47c51 : 0xad764c,
      [0.094, 0, 0],
    );
  // Beach bar and villa pools.
  const by = height(-43, 412);
  beach.add(cube, V(-43, by - 0.25, 412), [10, 1.1, 6], wood);
  beach.add(
    new T.ConeGeometry(7, 2.1, 4),
    V(-43, by + 4.22, 412),
    [1, 1, 0.76],
    0xcd9858,
    [0, Math.PI / 4, 0],
  );
  beach.add(cube, V(-43, by + 0.9, 413), [7, 1.3, 1], wood);
  for (const s of [-1, 1])
    for (const d of [-1, 1])
      beach.rod(
        V(-43 + s * 3.9, by, 412 + d * 1.9),
        V(-43 + s * 3.9, by + 3.45, 412 + d * 1.9),
        0.12,
        wood,
      );
  for (let i = 0; i < 6; i++) {
    const x = -46 + i * 1.2;
    beach.add(pole, V(x, by + 0.72, 414.2), [0.112, 0.89, 0.112], wood);
    beach.add(pole, V(x, by + 1.19, 414.2), [0.35, 0.1, 0.35], cream);
    beach.add(ball, V(x, by + 2.88, 413), 0.17, 0xffffff, [], undefined, warm);
  }
  for (const x of [72, 112]) {
    const u = x + (x === 72 ? -1 : 1) * 11;
    harbour.add(cube, V(u, 1, 420), [7, 1.18, 12], cream);
    harbour.add(cube, V(u, 1.61, 420), [6, 0.07, 11], 0x179bba);
    for (const s of [-1, 1])
      for (const d of [-1, 1])
        harbour.add(pole, V(u + s * 3, -3, 420 + d * 5), [0.23, 9, 0.23], wood);
  }
  for (const z of [438, 456]) {
    harbour.add(m.yacht, V(121, 0.07, z), 1);
    harbour.add(m.ski, V(80, 0.14, z), 1);
    harbour.add(m.board, V(85, 0.06, z), 1);
    harbour.add(
      ball,
      V(69, 0.09, z),
      [2.2, 0.255, 0.55],
      0xffffff,
      [],
      undefined,
      seaGlass,
    );
    harbour.add(ball, V(69, 0.26, z), [1.68, 0.09, 0.38], 0x387c83);
    for (const x of [60, 130]) harbour.add(ball, V(x, 0.15, z), 0.32, 0xff4727);
  }
  const mask = new T.TorusGeometry(0.115, 0.024, 6, 16);
  for (let i = 0; i < 6; i++) {
    const x = 87 + i * 0.56;
    harbour.add(mask, V(x, 1.74, 429), 1, 0x163d59, [1.57, 0, 0]);
    harbour.rod(
      V(x + 0.12, 1.75, 429),
      V(x + 0.12, 1.75, 429.45),
      0.022,
      0xff8033,
    );
  }
  // Shorebirds alternate between a perched rest, walking and a short return flight.
  for (let i = 0; i < 4; i++) {
    const x = -73 + i * 3,
      z = 421 + i * 1.6;
    for (let j = 0; j < 5; j++) {
      const side = j === 3 ? 1 : -1;
      beach.add(
        ball,
        V(x, 0, z),
        [
          [0.25, 0.13, 0.12],
          [0.1, 0.1, 0.1],
          [0.11, 0.018, 0.024],
          [0.12, 0.034, 0.31],
          [0.12, 0.034, 0.31],
        ][j],
        j === 2 ? 0xff9823 : j > 2 ? 0x778998 : cream,
        [],
        (t, o) => {
          const u = (t + i * 1.7) % 16,
            fly = u > 8,
            phase = (u - 8) / 8;
          const px =
            x + (fly ? 3 + 3 * C(phase * Math.PI) : Math.max(0, u - 2));
          const h = fly ? S(phase * Math.PI) * 3 : 0.025 * Math.abs(S(u * 8));
          o.position.set(
            px + (j === 1 ? 0.19 : j === 2 ? 0.31 : 0) * (fly ? -1 : 1),
            height(px, z) + 0.125 + h + (j === 1 || j === 2 ? 0.124 : 0),
            z + (j > 2 ? side * 0.19 : 0),
          );
          if (j === 1) shoreCalls[i].copy(o.position);
          if (j > 2) o.rotation.x = side * (fly ? 0.6 * S(t * 14) : 1.4);
        },
      );
    }
  }
  for (const x of [-69.1, -64.9, -47.6, -38.4]) {
    for (let j = 0; j < 14; j++) {
      const z = 404 + j * 0.67,
        y = height(x, z);
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4;
        beach.add(
          ball,
          V(x + 0.28 * C(a), y + 0.21, z + 0.31 * S(a)),
          [0.44, 0.058, 0.11],
          k % 2 ? 0x4c8629 : 0x26714c,
          [0, -a, 0.56],
        );
      }
      for (let k = 0; k < 5; k++) {
        const a = k * 1.257;
        beach.add(
          ball,
          V(x + 0.086 * C(a), y + 0.62, z + 0.086 * S(a)),
          [0.115, 0.04, 0.08],
          j % 3 ? 0xfff2dc : 0xf54c4c,
          [0, -a, 0.28],
        );
      }
      beach.add(ball, V(x, y + 0.65, z), 0.063, 0xffb723);
    }
  }
  beach.build(scene);
  // The swing canopy is responsible for most beach sphere instances.
  const small = beach.root.children.filter(
    (o) =>
      o instanceof T.InstancedMesh &&
      (o.geometry === scallop || o.geometry === m.crab),
  );
  const farBall = new T.SphereGeometry(1, 5, 3);
  const petals = beach.root.children.find(
    (o) =>
      o instanceof T.InstancedMesh &&
      o.geometry === ball &&
      o.instanceMatrix.usage === T.StaticDrawUsage,
  ) as T.InstancedMesh;
  const swingPoint = V(228, 1, 386);
  const swing = V(-67, base + 4, 416),
    sand = V(-65, 2, 410),
    pier = V(92, 0, 440);
  ball.userData.alternate = farBall;
  swingTree(cove, 295, -30);
  for (let i = 0; i < 38; i++) {
    const x = 221 + 12 * C(i * 2.4),
      z = 389 + 2 * S(i),
      y = surfaceHeight(x, z);
    if (y < 0) continue;
    cove.add(
      scallop,
      V(x, y + 0.012, z),
      [0.058, 0.023, 0.04],
      i % 2 ? 0xffebcf : 0xdbaf91,
      [0, i, 0],
    );
    if (i % 6 === 0)
      cove.add(m.crab, V(x, y, z), 0.63, 0xffffff, [], (t, o) => {
        const u = x + 0.4 * Math.max(0, S(t * 0.81 + i));
        o.position.set(u, surfaceHeight(u, z), z);
      });
  }
  for (const x of [215, 216.7]) {
    const h = surfaceHeight(x, 386);
    cove.add(pole, V(x, h + 0.22, 386), [0.55, 0.44, 0.55], wood);
    cove.add(pole, V(x, h + 0.54, 386), [0.092, 0.2, 0.092], 0xf8a944);
    cove.add(cube, V(x, h + 0.025, 387.6), [0.91, 0.05, 1.84], cream);
  }
  cove.add(shade, V(215.85, 2.97, 386), 1, 0xfffdf7);
  cove.add(pole, V(215.85, 1.6, 386), [0.065, 2.7, 0.065], wood);
  cove.build(scene);
  // Keep centimetre-scale detail out of the ocean mirror and shadow passes.
  const blossoms = cove.root.children.find(
    (o) => o instanceof T.InstancedMesh && o.geometry === ball,
  ) as T.InstancedMesh;
  for (const o of cove.root.children) {
    if (
      o instanceof T.InstancedMesh &&
      [ball, blade, scallop, m.crab].includes(o.geometry)
    ) {
      o.layers.set(1);
      o.castShadow = false;
    }
  }
  harbour.build(scene);
  return (p: T.Vector3) => {
    const d = p.distanceTo(swing);
    if (d < 62) petals.geometry = ball;
    else if (d > 72) petals.geometry = farBall;
    for (const item of small)
      item.visible = p.distanceToSquared(sand) < 95 ** 2;
    beach.update(p.distanceTo(sand) < 310);
    const distance = p.distanceTo(swingPoint);
    if (distance < 42) blossoms.geometry = ball;
    if (distance > 50) blossoms.geometry = farBall;
    cove.update(distance < 155);
    harbour.update(p.distanceTo(pier) < 500);
    warm.emissiveIntensity = 0.15 + night.value * 1.85;
  };
}
