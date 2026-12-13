import { furnishings } from "./clearance";
import { boutique } from "./finishes";
import * as T from "three";
import { V, loadDetails } from "./detail";
import { Ownership, Resources } from "./resources";
import { time } from "./light";

// Keep loaded regions through short boundary crossings. Never attach stale loads.
export function region(
  scene: T.Scene,
  owners: Ownership,
  build: () => Promise<T.Group>,
  near: (p: T.Vector3) => boolean,
  show: (g: T.Group, p: T.Vector3) => void,
  retention = 2,
) {
  let root: T.Group | undefined,
    release: (() => void) | undefined,
    pending = false,
    dead = false,
    last = -Infinity,
    retry = 0;
  function clear() {
    root?.removeFromParent();
    release?.();
    root = release = undefined;
  }
  return {
    update(p: T.Vector3) {
      if (near(p)) last = time.value;
      if (time.value - last > retention) {
        clear();
        return;
      }
      if (root) show(root, p);
      else if (!pending && time.value >= retry) {
        pending = true;
        build()
          .then((g) => {
            release = owners.retain(g);
            root = g;
            if (dead || time.value - last > retention) clear();
            else {
              show(g, p);
              scene.add(g);
            }
          })
          .catch((e) => {
            console.error(e);
            retry = time.value + 10;
          })
          .finally(() => (pending = false));
      }
    },
    dispose() {
      dead = true;
      clear();
    },
  };
}
export function sign(text: string, w: number, h: number, bg = "#143e40") {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = ctx.fillStyle = "#faebca";
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 1004, c.height - 20);
  ctx.font =
    "bold " + Math.min(c.height * 0.51, 1610 / text.length) + "px Georgia";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 512, c.height * 0.52, 960);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
  );
}
const venues = [
  ["House", 36, 318, "home1", ""],
  [
    "Market",
    -18,
    318,
    "market",
    "FRESH   /   2.50      ·      PANTRY   /   4.90",
  ],
  [
    "Cora Café",
    18,
    318,
    "cafe",
    "ESPRESSO    3      •      LATTE    4      •      MOKA    5",
  ],
  ["Hotel", -90, 318, "hotel", "HÔTEL   DES   PALMES"],
  [
    "Dive Centre",
    72,
    420,
    "dive",
    "SOUTH REEF      /      CORAL  2 m     ·     WALL  5 m",
  ],
  ["Palm Dining", 54, 318, "dining", "PALM     /     COASTAL KITCHEN"],
] as const;
export const roomViews = venues.map(
  ([label, x, z]) =>
    [
      label,
      x + 0.32,
      (z === 420 ? 1.7 : 5.32) + 1.93,
      z + 3.97,
      x,
      (z === 420 ? 1.7 : 5.32) + 1.58,
      z - 1.3,
    ] as [string, ...number[]],
);
function roomKey(x: number, z: number, j: number) {
  const venue = venues.find((v) => v[1] === x && v[2] === z);
  return j && venue?.[3] === "hotel"
    ? "suites"
    : (!j && venue?.[3]) ||
        "home" + (Math.abs(x / 18 + 11 + j * 4 + (z === 356 ? 2 : 0)) % 3);
}
export function town(
  scene: T.Scene,
  owners: Ownership,
  res: Resources,
  meshes: T.InstancedMesh[],
  houses: T.BufferGeometry[],
  warm: (root: T.Group) => void,
) {
  const walls: T.Box3[] = [],
    lots: { m: T.Matrix4; stories: number }[] = [];
  for (const mesh of meshes) {
    const id = houses.indexOf(mesh.geometry);
    if (id < 0) continue;
    for (let i = 0; i < mesh.count; i++) {
      const m = new T.Matrix4();
      mesh.getMatrixAt(i, m);
      const stories = id === 1 ? 2 : 1;
      lots.push({ m, stories });
      const x = Math.round(m.elements[12]),
        z = Math.round(m.elements[14]);
      for (let j = 0; j < stories; j++)
        furnishings(walls, m, roomKey(x, z, j), 0.16 + 4 * j);

      for (const [x, z, w, d] of [
        [0, -4.4, 12, 0.36],
        [-5.9, 0, 0.36, 9],
        [5.9, 0, 0.36, 9],
        [-3, 4.45, 6, 0.3],
        [3.85, 4.45, 4.3, 0.3],
      ])
        walls.push(
          new T.Box3(
            V(x - w / 2, 0, z - d / 2),
            V(x + w / 2, stories * 4, z + d / 2),
          ).applyMatrix4(m),
        );
    }
  }
  const build = async () => {
    const models = await loadDetails(res, "rooms");
    const root = new T.Group(),
      mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 });
    boutique(mat);
    const curtain = new T.PlaneGeometry(1, 2.83, 48);
    const pos = curtain.attributes.position;
    for (let i = 0; i < pos.count; i++)
      pos.setZ(i, 0.051 * Math.sin(pos.getX(i) * Math.PI * 16));
    curtain.computeVertexNormals();
    const linen = [0xf2e1c5, 0x8ea99c, 0xc08365].map(
      (color) => new T.MeshStandardMaterial({ color, side: T.DoubleSide }),
    );
    const trim = new T.BoxGeometry(),
      oak = new T.MeshStandardMaterial({ color: 0xa66748 });
    for (const { m, stories } of lots) {
      const lot = new T.Group();
      lot.applyMatrix4(m);
      root.add(lot);
      const x = Math.round(lot.position.x),
        z = Math.round(lot.position.z);
      const venue = venues.find((v) => v[1] === x && v[2] === z);
      for (let j = 0; j < stories; j++) {
        const seed = Math.abs(x / 18 + 11 + j * 4 + (z === 356 ? 2 : 0)),
          y = 0.16 + 4 * j;
        const key = roomKey(x, z, j);
        const room = new T.Mesh(models[key], mat);
        room.position.y = y;
        lot.add(room);
        if (key === "market") {
          for (const [x, label] of [
            [-3.7, "TEA   3.20"],
            [-1.32, "FRUIT   2.50"],
            [1.06, "COFFEE   6.40"],
          ] as const) {
            const price = sign(label, 0.87, 0.22);
            price.position.set(x, y + 1.776, 1.88);
            lot.add(price);
          }
        }
        if (key === "cafe") {
          const pastry = new T.Mesh(
            trim,
            new T.MeshStandardMaterial({
              color: 0xbbffff,
              opacity: 0.15,
              transparent: true,
              depthWrite: false,
              roughness: 0.12,
            }),
          );
          pastry.scale.set(2.65, 0.84, 0.022);
          pastry.position.set(1.89, y + 1.75, -0.752);
          lot.add(pastry);
        }
        if (key === "dining" || key === "cafe") {
          const terrace = new T.Mesh(models.terrace, mat);
          terrace.position.y = y;
          lot.add(terrace);
        }
        if (!j && venue?.[4]) {
          if (key === "hotel" || key === "dive") {
            const name = sign(
              key === "hotel" ? "HÔTEL DES PALMES" : "SOUTH REEF   /   DIVE",
              5.8,
              0.67,
            );
            name.position.set(0, 4.13, 6.94);
            lot.add(name);
          }
          const label = sign(venue[4], key === "hotel" ? 3.8 : 5.85, 0.65);
          label.position.set(
            0,
            2.74,
            key === "hotel" ? -3.36 : key === "dining" ? -2.58 : -3.15,
          );
          lot.add(label);
        }
        for (const side of [-1, 1]) {
          const sill = new T.Mesh(trim, oak);
          sill.scale.set(3.62, 0.09, 0.34);
          sill.position.set(side * 4, y + 0.05, 4.4);
          lot.add(sill);
          if (key.startsWith("home") || key === "suites") {
            const width = [0.33, 0.94, 1.79][(seed + side + 2) % 3];
            for (const s of [-1, 1]) {
              const panel = new T.Mesh(curtain, linen[seed % 3]);
              panel.scale.x = width;
              panel.position.set(
                side * 4 + s * (1.79 - width / 2),
                y + 1.55,
                4.17,
              );
              lot.add(panel);
            }
          } else
            for (let k = 0; k < 4; k++) {
              const slat = new T.Mesh(trim, oak);
              slat.scale.set(3.56, 0.035, 0.15);
              slat.position.set(side * 4, y + 2.97 - k * 0.097, 4.18);
              slat.rotation.x = 0.46;
              lot.add(slat);
            }
        }
      }
    }
    warm(root);
    return root;
  };
  return {
    walls,
    ...region(
      scene,
      owners,
      build,
      (p) => p.y < 38 && p.z > 239 && p.z < 470 && Math.abs(p.x) < 158,
      (g, p) => {
        for (const lot of g.children)
          lot.visible = p.distanceToSquared(lot.position) < 42 ** 2;
      },
      18,
    ),
  };
}
