import { storm } from "./islandEvents";
import * as T from "three";
import type { Resources } from "./resources";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { time } from "./light";
import { C, S, D, A, R, height, road } from "./terrain";
export class AssetManager {
  constructor(private resources: Resources) {}
  async scene(url: string) {
    return (await this.resources.model(url)).scene;
  }
  async load(name: string) {
    const model = (await this.resources.model(name)).scene;
    const parts: T.BufferGeometry[] = [];
    model.updateMatrixWorld();
    model.traverse((o) => {
      if (o instanceof T.Mesh) {
        const g: T.BufferGeometry = o.geometry.index
          ? o.geometry.toNonIndexed()
          : o.geometry.clone();
        g.applyMatrix4(o.matrixWorld);
        g.deleteAttribute("uv");
        const colors = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < g.attributes.position.count; i++)
          o.material.color.toArray(colors, i * 3);
        g.setAttribute("color", new T.BufferAttribute(colors, 3));
        parts.push(g);
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    return mergeGeometries(parts);
  }
}
type Entry = [T.Matrix4, T.Color];
export class ChunkManager {
  reserve?: (x: number, z: number) => boolean;
  groups = new Map<
    string,
    { geo: T.BufferGeometry; items: Entry[]; range: number; wind: boolean }
  >();
  batches: [T.InstancedMesh, number][] = [];
  add(
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    angle = 0,
    range = 1200,
    wind = false,
  ) {
    if (this.reserve?.(x, z)) return;
    const cell = range <= 145 ? 64 : range === 1650 ? 256 : 128;
    const key = [
      geo.id,
      range,
      range !== 1200 ? Math.floor(x / cell) : 0,
      range !== 1200 ? Math.floor(z / cell) : 0,
    ].join();
    if (!this.groups.has(key))
      this.groups.set(key, { geo, items: [], range, wind });
    const mat = new T.Matrix4()
      .makeRotationY(angle)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z);
    this.groups.get(key)!.items.push([mat, new T.Color(color)]);
  }
  flush(scene: T.Scene) {
    const shared = new Map<string, T.MeshStandardMaterial>();
    for (const { geo, items, range, wind } of this.groups.values()) {
      const key = geo.id + ":" + wind;
      const mat =
        shared.get(key) ??
        new T.MeshStandardMaterial({
          vertexColors: !!geo.attributes.color,
          side: wind ? T.DoubleSide : T.FrontSide,
        });
      shared.set(key, mat);
      if (wind) {
        mat.customProgramCacheKey = () => "wind";
        mat.onBeforeCompile = (s) => {
          s.uniforms.time = time;
          s.uniforms.gust = storm;
          s.vertexShader =
            "uniform float gust;uniform float time;\n" +
            s.vertexShader.replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\ntransformed.x+=(.023+.055*gust)*position.y*sin(time*1.7+instanceMatrix[3].x+position.z*2.);transformed.y+=.028*length(position.xz)*sin(time*2.31+instanceMatrix[3].z+position.x);",
            );
        };
      }
      const m = new T.InstancedMesh(geo, mat, items.length);
      items.forEach(([matrix, c], i) => {
        m.setMatrixAt(i, matrix);
        m.setColorAt(i, c);
      });
      m.castShadow = m.receiveShadow = true;
      if (range <= 145) m.layers.set(1);
      m.computeBoundingSphere();
      scene.add(m);
      this.batches.push([m, range]);
    }
    this.groups.clear();
  }
  update(p: T.Vector3) {
    for (const [m, r] of this.batches) {
      const d = m.boundingSphere!.distanceToPoint(p);
      m.visible = d < r && (p.y > -0.48 || d < 105);
      if (m.visible && m.geometry.userData.alternate) {
        const low = m.geometry.userData.low;
        if (low ? d < 90 : d > 110) m.geometry = m.geometry.userData.alternate;
      }
    }
  }
}
// Curved fronds with alternating leaflets
function crown(palm: boolean) {
  const pts: number[] = [],
    colors: number[] = [];
  for (let j = 0; j < (palm ? 17 : 10); j++) {
    const a = j * 2.4 + 0.11 * S(j * 7.4),
      l = palm ? 3.2 + R() * 1.3 : 1.4,
      rise = palm ? 3 - j * 0.21 : 1.9;
    const point = (u: number, v: number) => {
      const r = l * u + Math.abs(v) * (0.39 + 0.13 * S(j + 13 * u));
      return [
        r * C(a) - v * S(a),
        rise * u +
          (3 + 0.62 * C(j * 3.73)) * u * (1 - u) -
          Math.abs(v) * (0.83 + 0.24 * S(u * 23 + j)),
        r * S(a) + v * C(a),
      ];
    };
    const count = palm ? 16 : 4;
    for (let k = 0; k < count; k++)
      for (const side of [-1, 1]) {
        const u = k / count,
          b = u + 1 / count,
          w = side * (0.13 + 0.54 * S(Math.PI * u)) * (0.74 + R() * 0.36);
        const p = point(u, 0),
          q = point(b, 0),
          r = point(u, w),
          s = point(b - (palm ? 0.022 : 0.012), w * (0.84 + 0.12 * C(k + j)));
        pts.push(...p, ...r, ...s, ...p, ...s, ...q);
        const tint = 0.5 + R() * 0.6;
        for (let i = 0; i < 6; i++)
          colors.push(
            tint * 0.92,
            tint * (i === 0 || i === 4 ? 1.11 : 1),
            tint * 0.84,
          );
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
export class VegetationManager {
  constructor(b: ChunkManager, rock: T.BufferGeometry) {
    const fronds = crown(true),
      bush = crown(false),
      tree = new T.DodecahedronGeometry(1, 0);
    const trunk = new T.CylinderGeometry(0.13, 0.29, 1, 6, 5).translate(
      0,
      0.5,
      0,
    );
    const pos = trunk.attributes.position;
    for (let i = 0; i < pos.count; i++)
      pos.setX(i, pos.getX(i) + 1.4 * pos.getY(i) ** 2);
    trunk.computeVertexNormals();
    // Preserve the near crown and trunk. Distant leaves use four strips
    // per side instead of sixteen independent leaflet pairs.
    const farCrown = new T.BufferGeometry(),
      vertices: number[] = [];
    const src = fronds.attributes.position;
    for (let j = 0; j < 17; j++)
      for (let k = 0; k < 16; k += 4)
        for (let side = 0; side < 2; side++) {
          const a = j * 192 + k * 12 + side * 6,
            b = a + 36;
          for (const idx of [a, a + 1, b + 2, a, b + 2, b + 5])
            vertices.push(src.getX(idx), src.getY(idx), src.getZ(idx));
        }
    farCrown.setAttribute(
      "position",
      new T.Float32BufferAttribute(vertices, 3),
    );
    farCrown.setAttribute(
      "color",
      new T.Float32BufferAttribute(
        new Float32Array(vertices.length).fill(0.82),
        3,
      ),
    );
    farCrown.computeVertexNormals();
    const farTrunk = new T.CylinderGeometry(
      0.13,
      0.29,
      1,
      4,
      2,
      true,
    ).translate(0, 0.5, 0);
    const fp = farTrunk.attributes.position;
    for (let i = 0; i < fp.count; i++)
      fp.setX(i, fp.getX(i) + 1.4 * fp.getY(i) ** 2);
    for (const [hi, lo] of [
      [fronds, farCrown],
      [trunk, farTrunk],
    ]) {
      hi.userData.alternate = lo;
      lo.userData.alternate = hi;
      lo.userData.low = true;
    }
    const palm = (x: number, z: number) => {
      const y = height(x, z) - 0.45,
        a = R() * 6.28,
        h = 6 + R() * 7;
      b.add(trunk, x, y, z, 1, h, 1, 0x856345, a, 590);
      b.add(
        fronds,
        x + 1.4 * C(a),
        y + h,
        z - 1.4 * S(a),
        1,
        h / 11,
        1,
        R() < 0.5 ? 0x75882b : 0x447425,
        a,
        590,
        true,
      );
    };
    for (let x = -113; x < 120; x += 17)
      for (const z of [329, 345]) if (A(x) > 7) palm(x, z);
    for (let i = 0; i < 36500; i++) {
      const x = R() * 960 - 480,
        z = R() * 960 - 480,
        y = height(x, z);
      if (
        D(x + 316, z) < 27 ||
        D(x - 48, z - 157) < 10 ||
        y < 0.45 ||
        A(road(x, z)) < 12 ||
        (A(x) < 132 && z > 282 && z < 373) ||
        (A(x - 92) < 15 && z > 355) ||
        (A(x) < 21 && z > 84 && z < 125)
      )
        continue;
      const s = 1 + R() * 3;
      if (i % 17 === 0) {
        b.add(rock, x, y - 0.45, z, s, s * 0.87, s, 0x756959, R() * 6);
        continue;
      }
      if (y < 4.8) {
        if (i % 6 === 0 && y > 1.7) palm(x, z);
        continue;
      }
      if (i % 9 === 0 && y < 30) {
        palm(x, z);
        continue;
      }
      const h = 4 + R() * 9,
        c = [0x305824, 0x527729, 0x224e28, 0x66832d][i % 4];
      if (i % 2 && y > 6) {
        b.add(trunk, x, y - 1, z, 1, h, 1, 0x5c4935, 0, 560);
        b.add(tree, x + 1, y + h - 1, z, s + 2, s + 1, s + 2, c, R() * 6, 1650);
        for (let k = 0; k < 4; k++)
          b.add(
            bush,
            x + 1 + 2 * C(k * 1.57),
            y + h + s * 0.51,
            z + 2 * S(k * 1.57),
            1.6,
            1.3,
            1.6,
            c,
            R() * 6,
            100,
            true,
          );
        b.add(tree, x - 1, y + h - 2, z + 2, s + 1, s + 2, s, c, R() * 6, 240);
      }
      b.add(
        bush,
        x,
        y - 0.3,
        z,
        s * 0.65,
        s * 0.58,
        s * 0.65,
        0x699425,
        R() * 6,
        145,
        true,
      );
      for (let k = 0; k < 2; k++)
        b.add(
          bush,
          x + R() * 0.5,
          y - 0.15,
          z + R() * 0.5,
          0.21 + 0.082 * S(i),
          0.29 + 0.11 * C(i + k),
          0.21 + 0.052 * C(i),
          0x93a637,
          R() * 6,
          68,
          true,
        );
    }
  }
}
