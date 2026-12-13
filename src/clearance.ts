import * as T from "three";
type Add = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => void;
export function localBounds(list: T.Box3[], matrix: T.Matrix4): Add {
  return (x, y, z, w, h, d) =>
    list.push(
      new T.Box3()
        .setFromCenterAndSize(new T.Vector3(x, y, z), new T.Vector3(w, h, d))
        .applyMatrix4(matrix)
        .expandByScalar(0.105),
    );
}
export function furnishings(
  list: T.Box3[],
  m: T.Matrix4,
  key: string,
  y: number,
) {
  const a = localBounds(
    list,
    m.clone().multiply(new T.Matrix4().makeTranslation(0, y, 0)),
  );
  a(0, -0.13, 0, 12, 0.26, 9);
  a(0, 3.8, 0, 12, 0.18, 9);
  for (const s of [-1, 1]) a(s * 4, 1.54, 4.24, 3.61, 3, 0.33);
  if (key === "market") {
    for (const x of [-3.7, -1.32, 1.06]) a(x, 1, -0.47, 0.95, 2, 5.04);
    a(0, 1.2, -3.8, 11.26, 2.4, 1);
    a(4.95, 0.57, -0.83, 1.26, 1.14, 4.2);
    a(3.54, 0.66, 2.61, 2.74, 1.32, 1.17);
  } else if (key === "cafe") {
    a(-0.46, 0.65, -1.26, 8.63, 1.3, 1.56);
    a(-2.21, 1.71, -1.2, 2.84, 0.89, 0.86);
    a(1.89, 1.75, -1.21, 2.69, 0.86, 0.95);
    for (const x of [-4.2, -1.78, 1.67, 4.1])
      a(x, 0.47, 2.23, 2.05, 0.93, 0.98);
  } else if (key === "hotel") {
    a(-0.4, 0.68, -1.69, 5.92, 1.37, 1.23);
    a(0, 1.76, -3.63, 6.25, 3.45, 0.22);
    for (const s of [-1, 1]) a(4.72 * s, 0.48, 0.9, 1, 0.89, 2.77);
  } else if (key === "dive") {
    a(1.95, 0.67, 1.96, 3.85, 1.33, 1.26);
    a(4.82, 1, 0, 1.14, 2.19, 4.55);
    a(-1.6, 0.9, -3.48, 7.32, 1.8, 0.5);
    a(-3.5, 1.13, -0.93, 4.1, 2.26, 0.68);
  } else if (key === "dining") {
    a(0, 0.65, -2.34, 9.14, 1.3, 1.13);
    for (const x of [-3.63, 0, 3.63])
      for (const z of [-0.51, 2.25]) a(x, 0.46, z, 1.68, 0.92, 2.22);
  } else if (key === "suites") {
    a(0, 1.76, -1.04, 0.16, 3.49, 6.44);
    for (const s of [-1, 1]) {
      a(2.11 * s, 1.76, 2.16, 4.1, 3.49, 0.15);
      a(2.32 * s, 0.46, -1.87, 2.23, 0.92, 2.3);
    }
  } else {
    a(1.52, 1.72, -1.96, 0.13, 3.44, 4.65);
    a(3.06, 1.72, 0.4, 3.2, 3.44, 0.13);
    a(-2.74, 1.69, -3.1, 0.12, 3.38, 2.42);
    a(-4.87, 1.69, -1.91, 1.9, 3.38, 0.12);
    a(3.49, 0.48, -1.85, 2.23, 0.94, 2.35);
    a(5.41, 1.24, -2.47, 0.73, 2.43, 2.9);
    a(0.91, 0.95, 1.98, 0.57, 1.9, 2.39);
    a(-2.79, 0.3, 1.79, 1.39, 0.6, 1.39);
    a(-4.74, 0.46, 1.62, 1, 0.91, 2.82);
    a(-0.64, 0.54, -3.8, 4.02, 1, 0.88);
    a(-0.5 + Number(key.at(-1)) * 0.26, 0.43, -1.49, 1.52, 0.86, 0.83);
    if (key !== "home1") a(-2.59, 0.46, 0.31, 3.6, 0.92, 1);
  }
}
export function partition(boxes: T.Box3[]) {
  const cells = new Map<number, T.Box3[]>();
  const cell = (v: number) => Math.floor(v / 12);
  for (const b of boxes) {
    for (let i = cell(b.min.x); i <= cell(b.max.x); i++)
      for (let j = cell(b.min.z); j <= cell(b.max.z); j++) {
        const key = i * 4096 + j;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key)!.push(b);
      }
  }
  return (from: T.Vector3, to: T.Vector3) => {
    const set = cells.get(cell(to.x) * 4096 + cell(to.z));
    if (set)
      for (const b of set)
        if (b.containsPoint(to) && !b.containsPoint(from)) return true;
    return false;
  };
}
