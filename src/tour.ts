import { world } from "./clock";
import { guides } from "./guides";
import * as T from "three";
import { makeBird } from "./bird";

// World metres. Intermediate knots shape the approach to each inspection frame.
const knots = [
  [-242, 26, 444],
  [-166, 19, 420],
  [-108, 28, 382],
  [-45, 29, 339],
  [66, 31, 337],
  [184, 43, 298],
  [264, 45, 217],
  [279, 43, 156],
  [286, 52, 110],
  [249, 62, 64],
  [142, 67, 109],
  [74, 53, 156],
  [26, 43, 186],
  [5, 37, 148],
  [-19, 47, 104],
  [-68, 58, 171],
  [4, 59, 313],
  [160, 39, 430],
  [110, 29, 458],
  [48, 37, 424],
  [-129, 62, 435],
  [-298, 100, 258],
  [-365, 145, 83],
  [-344, 147, 0],
  [-376, 184, -135],
  [-553, 294, -187],
  [-826, 470, 137],
  [-792, 613, 449],
  [-583, 678, 379],
];
export const stops = [
  ["01-paradise-beach", "Paradise Beach", 1],
  ["02-coastal-city", "Coastal City", 3],
  ["03-coastal-highway", "Coastal Highway", 7],
  ["04-emerald-jungle", "Emerald Jungle", 11],
  ["05-waterfall-lagoon", "Waterfall and Lagoon", 13],
  ["06-marina", "Marina", 18],
  ["07-mountain-viewpoint", "Mountain Viewpoint", 23],
  ["08-island-overview", "Island Overview", 28],
] as const;
const path = new T.CatmullRomCurve3(knots.map((p) => new T.Vector3(...p)));
const last = knots.length - 1;
const sample = (u: number) => path.getPoint(T.MathUtils.clamp(u / last, 0, 1));
// Keep the measured flight heights fixed across environment revisions.
const points = Array.from({ length: last * 32 + 1 }, (_, i) => sample(i / 32));

const route = new T.CatmullRomCurve3(
  points.map((p, i) => {
    let y = p.y;
    for (
      let j = Math.max(0, i - 32);
      j <= Math.min(points.length - 1, i + 32);
      j++
    )
      y = Math.max(y, points[j].y - 0.024 * (j - i) ** 2);
    return new T.Vector3(p.x, y, p.z);
  }),
);
const point = (u: number) => route.getPoint(T.MathUtils.clamp(u / last, 0, 1));
const direction = (u: number) =>
  point(u + 0.32)
    .sub(point(u - 0.32))
    .setY(0)
    .normalize();
const smooth = (a: number, b: number, x: number) =>
  T.MathUtils.smoothstep(x, a, b);
export function flight(scene: T.Scene, camera: T.PerspectiveCamera) {
  const bird = makeBird();
  scene.add(bird.root);
  bird.root.visible = false;
  function pose(u: number, seconds: number) {
    bird.root.scale.setScalar(1);
    const p = point(u),
      dir = direction(u);
    const bank = direction(u - 0.25).cross(direction(u + 0.25)).y;
    bird.root.position.copy(p);
    bird.root.lookAt(p.clone().add(dir));
    bird.root.rotateZ(T.MathUtils.clamp(-bank * 0.75, -0.58, 0.58));
    bird.flap(seconds);
    // Analytic chase offset avoids differences between 30 and 60 Hz playback.
    const look = direction(u + 0.13);
    const frame = (k: number, x: number, z: number, width: number) => {
      const ratio = 1 - smooth(0, width, Math.abs(u - k));
      look
        .lerp(
          new T.Vector3(x - knots[k][0], 0, z - knots[k][2]).normalize(),
          ratio,
        )
        .normalize();
    };
    frame(13, 0, 104, 1.25);
    frame(18, 92, 420, 1.15);
    frame(23, -130, -230, 1.4);
    frame(28, 0, 0, 2.2);
    const dip =
      0.26 +
      0.25 * smooth(0, 3, u) +
      0.08 * Math.exp(-((u - 13) ** 2)) +
      0.3 * Math.exp(-((u - 18) ** 2)) +
      0.72 * smooth(24, 28, u);
    const aim = look.clone().setY(-dip).normalize();
    camera.position.copy(p).addScaledVector(aim, -7.8);
    camera.position.y += 1;
    camera.lookAt(p.clone().add(new T.Vector3(0, 1, 0)));
  }
  const circuit = new T.CatmullRomCurve3(
    [
      [-142, 1, 406],
      [-129, -0.07, 407],
      [-93, 13, 390],
      [-44, 15, 338],
      [19, 14, 335],
      [91, 21, 347],
      [222, 31, 369],
      [258, 42, 323],
      [159, 75, 196],
      [43, 62, 153],
      [0, 44, 119],
      [-47, 74, 182],
      [-151, 53, 347],
      [-172, 14, 402],
    ].map(([x, y, z]) => new T.Vector3(x, y, z)),
    true,
  );
  const ahead = new T.Vector3();
  let shoreTime = 0,
    blend = 0;
  function shore(dt: number) {
    shoreTime += dt * (0.78 + 0.42 * Math.exp(-(((world.hour - 8) / 3) ** 2)));
    const t = (shoreTime / 135) % 1,
      o = bird.root;
    blend = T.MathUtils.damp(
      blend,
      guides.enabled && camera.position.y > -0.95 ? 1 : 0,
      4,
      dt,
    );
    o.visible = blend > 0.005;
    if (!o.visible) return;
    circuit.getPointAt(t, o.position);
    o.position.y = Math.max(-0.11, o.position.y);
    circuit.getPointAt((t + 0.002) % 1, ahead);
    o.lookAt(ahead);
    o.rotateZ(-0.14 * Math.sin(t * 28));
    o.scale.setScalar(blend);
    bird.flap(shoreTime);
  }
  return { bird: bird.root, pose, shore, flap: bird.flap };
}
