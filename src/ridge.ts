import { edit } from "./film";
import * as T from "three";
import { height, C, S } from "./terrain";
import { Batch, V, cube, ball, warm } from "./detail";
import { sign } from "./interiors";

export function ridge(scene: T.Scene) {
  const b = new Batch(),
    cedar = 0xad7041,
    steel = 0x32494c;
  const nodes = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12,
      x = -90 + 46 * C(a) + 6 * S(3 * a),
      z = -100 + 30 * S(a);
    return V(x, height(x, z) + 24 + 6 * C(a * 3) + 4 * S(a * 2), z);
  });
  const path = new T.CatmullRomCurve3(nodes, true);
  const rails: T.Vector3[][] = [[], []];
  for (let i = 0; i < 144; i++) {
    const p = path.getPointAt(i / 144),
      t = path.getTangentAt(i / 144),
      n = V(t.z, 0, -t.x).normalize();
    const ends = rails.map((rail, j) => {
      const e = p.clone().addScaledVector(n, j ? 1 : -1);
      rail.push(e);
      return e;
    });
    b.rod(ends[0], ends[1], 0.102, steel);
    if (i % 6 === 0) {
      for (const k of [-1, 1]) {
        const foot = p.clone().addScaledVector(n, k * 3);
        foot.y = height(foot.x, foot.z) - 1;
        b.rod(foot, p, 0.28, steel);
      }
      b.add(ball, p, 0.25, 0xffd290, [], undefined, warm);
    }
  }
  for (const rail of rails)
    scene.add(
      new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(rail, true),
          432,
          0.18,
          7,
          true,
        ),
        new T.MeshStandardMaterial({ color: 0xe65524, metalness: 0.37 }),
      ),
    );
  const y = height(-90, -100) + 8;
  b.add(cube, V(-90, y - 0.28, -100), [40, 0.56, 17], cedar);
  for (let i = -108; i <= -72; i += 6)
    for (const z of [-107, -93]) {
      b.rod(V(i, height(i, z) - 1, z), V(i, y + 1, z), 0.24, steel);
      b.rod(V(i, y + 1, z), V(i + 6, y + 1, z), 0.075, steel);
    }
  for (const [i, text] of ["PALM", "RIDGE DINING", "SALT"].entries()) {
    const x = -102 + i * 12;
    b.add(cube, V(x, y + 2, -103), [10, 4, 7], 0xffda9a);
    b.add(cube, V(x, y + 1.61, -99.47), [9, 3.15, 0.1], 0x194450);
    for (const k of [-4, -2, 0, 2, 4])
      b.add(cube, V(x + k, y + 1.6, -99.39), [0.15, 3.2, 0.12], cedar);
    b.add(cube, V(x, y + 4, -103), [11, 0.33, 9], steel, [0.06, 0, 0]);
    const label = sign(text, 6, 0.8);
    label.position.set(x, y + 3.54, -99.22);
    scene.add(label);
  }
  // Anchor both ends on sampled banks.
  const bridge = (x: number) => 2.1 + 2 * (x / 38) ** 2 + (1.9 * x) / 38;
  for (let i = -38; i <= 38; i++) {
    b.add(cube, V(i, bridge(i), 130), [0.98, 0.15, 2.2], cedar, [
      0,
      0,
      (bridge(i + 1) - bridge(i - 1)) / 2,
    ]);
    for (const z of [129, 131]) {
      if (i < 38)
        for (const h of [0, 1.25])
          b.rod(
            V(i, bridge(i) + h, z),
            V(i + 1, bridge(i + 1) + h, z),
            0.05,
            steel,
          );
      if (i % 2 === 0)
        b.rod(V(i, bridge(i), z), V(i, bridge(i) + 1.25, z), 0.046, cedar);
    }
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 19; i++) {
      const x = side * (38 + i * 0.52),
        z = 130 + S(i * 0.24);
      b.add(cube, V(x, height(x, z) + 0.05, z), [0.54, 0.35, 1.95], 0x927954);
    }
  b.build(scene);
  // Reuse one distance table so the four vehicles stay equally spaced.
  const samples = path.getSpacedPoints(1024),
    length = path.getLength();
  const cars = Array.from({ length: 4 }, () => {
    const car = new T.Group();
    const shell = new T.Mesh(
      cube,
      new T.MeshStandardMaterial({ color: 0xffbe45, metalness: 0.34 }),
    );
    shell.scale.set(2, 0.62, 2.35);
    shell.position.y = 0.54;
    const back = new T.Mesh(
      cube,
      new T.MeshStandardMaterial({ color: 0x203144 }),
    );
    back.scale.set(1.68, 1.05, 0.24);
    back.position.set(0, 1, -0.82);
    car.add(shell, back);
    scene.add(car);
    return car;
  });
  const ahead = V(0, 0, 0);
  function locate(out: T.Vector3, d: number) {
    const f = ((d / length + 1) % 1) * 1024,
      i = Math.floor(f);
    return out.lerpVectors(samples[i], samples[i + 1], f - i);
  }
  return (t: number, p: T.Vector3) => {
    for (let i = 0; i < cars.length; i++) {
      const car = cars[i],
        d = ((t * 10) % length) - 2.68 * i;
      car.visible = p.z < 210 && p.y > 20;
      if (car.visible) {
        locate(car.position, d);
        if (!i) edit.train.copy(car.position);
        car.lookAt(locate(ahead, d + 1));
      }
    }
  };
}
