import * as T from "three";
import { daylight, world } from "./clock";
export const acts = [0, 90, 180, 270, 360, 450, 510, 540, 600];
export const titles = [
  "AERO · The island awakens",
  "Ridge Park · Lost Rainforest",
  "SHUAMONE Private Estate",
  "The art of island living",
  "Rivage · Private marina",
  "Beyond the reef",
  "Blue hour",
  "Hanabi · Fireworks at sea",
];
const hours = [6, 8.3, 11, 13, 15, 16, 16.5, 19.62, 23];
const smooth = T.MathUtils.smoothstep;
// Seconds, lens position, focus point. Adjacent shots share their end pose.
const keys = [
  [0, 92, 21, 480, 92, 6, 420],
  [10, 92, 17, 404, 91, 10, 351],
  [18, 80, 16, 337, 26, 10, 336],
  [26, 31, 9, 335, 15, 9, 324],
  [33, 1, 9, 334, -17, 9, 323],
  [39, -27, 12, 336, -57, 10, 339],
  [46, -63, 21, 334, -91, 11, 353],
  [54, -99, 37, 295, -42, 24, 188],

  [70, -140, 172, 170, -60, 64, -75],
  [90, -181, 214, -44, -90, 139, -100],
  [106, -121, 192, -166, -89, 144, -100],
  [118, -10, 208, -80, -91, 138, -98],
  [129, 29, 169, 115, -12, 57, 110],
  [140, 5, 42, 180, 0, 12, 107],
  [148, 0, 18, 144, 0, 10, 107],
  [154, 6, 15, 124, 0, 13, 103],
  [162, 42, 78, 183, 8, 21, 109],
  [180, 161, 84, 296, 222, 11, 340],
  [193, 191, 38, 316, 222, 10, 336],
  [207, 217, 9, 314, 222, 7, 319],
  [220, 226.5, 7.58, 315.5, 222, 6.8, 319],
  [228, 236, 13, 311, 222, 10, 333],
  [239, 270, 26, 337, 222, 10, 340],
  [254, 252, 19, 375, 222, 9, 345],
  [264, 224, 12, 371, 216, 8, 353],
  [270, 222, 10, 351, 221, 10, 338],
  [278, 222, 9.7, 345.5, 221, 10, 338],
  [290, 223.5, 9.55, 344.8, 220, 9, 340],
  [301, 222, 9.8, 345.6, 218, 10, 337],
  [310, 222, 10, 352, 214, 9, 346],
  [321, 221, 12, 370, 228, 4, 386],
  [332, 223, 4, 391, 228, 2, 386],
  [341, 219, 2.7, 392, 214, 1.3, 386],
  [352, 205, 3.6, 394, 202, 1.5, 389],
  [360, 213, 5, 396, 211, 1, 418],
  [372, 216, 4, 412, 209, 1, 421],
  [383, 205, 2.3, 425, 209, 0.7, 421],
  [398, 189, 14, 455, 155, 4, 474],
  [410, 179, 13, 500, 155, 3, 474],
  [422, 160, 15, 487, 151, 7, 474],
  [430, 175, 13, 482, 169, 5, 474],
  [442, 221, 9, 438, 232, 0, 422],
  [450, 232, 1.3, 411, 232, 0, 418],
  [454, 232, -0.45, 416, 232, -1, 422],
  [463, 232, -1.9, 423, 234, -3, 428],
  [475, 232, -3.34, 434, 233, -3.8, 440],
  [489, 232, -5.9, 449, 231, -7, 455],
  [502, 232, -10, 474, 234, -11, 480],
  [510, 232, -5, 481, 232, -3, 486],
  [514.5, 232, -0.65, 486, 231.8, 0.22, 491],
  [517, 232, 3, 489, 221, 4, 489],
  [521, 227, 13, 482, 192, 6, 429],
  [526, 216, 27, 463, 217, 9, 350],
  [536, 193, 9, 407, 203, 2, 389],
  [540, 198.65, 3.48, 389.66, 205, 5.23, 388.55],
  [549, 199, 3.25, 391, 218, 9, 387],
  [557, 172, 14, 427, 267, 28, 383],
  [565, 146.74, 10.53, 473.48, 244, 28, 396],
  [600, 146.74, 10.53, 473.48, 244, 28, 396],
];
const focus = new T.Vector3(),
  direction = new T.Vector3();
function sample(t: number, c: T.PerspectiveCamera) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
  const a = keys[i],
    b = keys[i + 1],
    lo = keys[Math.max(i - 1, 0)],
    hi = keys[Math.min(i + 2, keys.length - 1)];
  const h = b[0] - a[0],
    f = (t - a[0]) / h;
  for (let k = 1; k <= 6; k++) {
    const delta = b[k] - a[k],
      left = a[k] - lo[k],
      right = hi[k] - b[k];
    // Monotonic cubic tangents keep the lens inside narrow clearances.
    const u =
      left * delta > 0
        ? (2 * left * delta) / (left + (delta * (a[0] - lo[0])) / h)
        : 0;
    const v =
      right * delta > 0
        ? (2 * right * delta) / (right + (delta * (hi[0] - b[0])) / h)
        : 0;
    const value =
      a[k] + delta * f * f * (3 - 2 * f) + f * (1 - f) * ((1 - f) * u - f * v);
    if (k <= 3) c.position.setComponent(k - 1, value);
    else focus.setComponent(k - 4, value);
  }
  c.lookAt(focus);
}
export function cinema(
  t: number,
  c: T.PerspectiveCamera,
  bird: T.Object3D,
  flap: (t: number) => void,
) {
  world.seconds = t;
  let act = 0;
  while (act < acts.length - 2 && t >= acts[act + 1]) act++;
  daylight(
    T.MathUtils.lerp(
      hours[act],
      hours[act + 1],
      (t - acts[act]) / (acts[act + 1] - acts[act]),
    ),
  );
  sample(t, c);
  bird.visible = t < 185;
  if (bird.visible) {
    direction.subVectors(focus, c.position).normalize();
    bird.position.copy(c.position).addScaledVector(direction, 6.3);
    bird.position.y = Math.max(
      7,
      bird.position.y - 0.73 + Math.sin(t * 1.3) * 0.28,
    );
    bird.lookAt(focus);
    bird.rotateZ(0.19 * Math.sin(0.43 * t));
    bird.scale.setScalar(1 - smooth(t, 174, 185));
    flap(t);
  }
  return act;
}
