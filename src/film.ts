import { lane as road, pose, lens, mount } from "./vehicle";
import * as T from "three";
import { surfaceHeight } from "./terrain";
import { world, daylight } from "./clock";
import { cinema } from "./cinema";
import { lift } from "./motor";
export const edit = {
  short: false,
  t: 0,
  speed: 1,
  revision: 0,
  drive: false,
  roof: 0,
  rain: 0,
  car: new T.Vector3(),
  yaw: 0,
  pitch: 0,
  roll: 0,
  spin: 0,
  steer: 0,
  train: new T.Vector3(),
};
export const beats = [0, 12, 28, 36, 61, 75, 89, 110, 135, 150, 169, 175];
const ease = T.MathUtils.smoothstep,
  lerp = T.MathUtils.lerp;
const ahead = new T.Vector3(),
  up = new T.Vector3(0, 1, 0);
const bend = new T.Vector3();
function drive(c: T.PerspectiveCamera, u: number) {
  const a =
    0.81 + (edit.short ? u - 0.044 * Math.sin(2 * Math.PI * u) : u) * 0.74;
  const p = road(a, edit.car);
  road(a + 0.0002, ahead)
    .sub(p)
    .normalize();
  pose(
    edit,
    ahead,
    Math.atan2(
      -ahead.y * (Math.sin(a) * ahead.x + Math.cos(a) * ahead.z),
      Math.sin(a) * -ahead.z + Math.cos(a) * ahead.x,
    ),
    (-u * 252) / 0.369,
  );
  // Signed change in heading over approximately one wheelbase.
  road(a + 0.008, bend)
    .sub(p)
    .normalize();
  edit.steer = T.MathUtils.clamp(
    2 * (ahead.z * bend.x - ahead.x * bend.z),
    -0.55,
    0.55,
  );
  edit.roof = ease(u, 0.47, 0.62);
  edit.rain = ease(u, 0.42, 0.6) * (1 - ease(u, 0.92, 1));
  const inside = edit.short ? u > 0.68 || (u > 0.25 && u < 0.4) : u > 0.61;
  const back = edit.short
    ? u < 0.25
      ? 5.75
      : -3.25 + 5 * (u - 0.4)
    : u < 0.26
      ? -8
      : u < 0.48
        ? 6.7
        : 4.9;
  const side = edit.short
    ? inside
      ? 0.31
      : u < 0.25
        ? 3.6
        : -5.6
    : inside
      ? 0
      : u < 0.26
        ? 2
        : -3;
  const altitude = edit.short
    ? inside
      ? 1.037
      : 1.76
    : inside
      ? 1.15
      : u < 0.26
        ? 2.6
        : 1.52;
  mount(
    c.position,
    p,
    ahead,
    inside ? (edit.short ? -0.072 : 0.32) : back,
    side,
    altitude,
  );
  lens(
    c,
    c.position,
    inside ? road(a + 0.042, ahead).add(up) : ahead.set(p.x, p.y + 0.68, p.z),
    inside ? 72 : edit.short ? 38 : 48,
  );
}
export function direct(
  t: number,
  c: T.PerspectiveCamera,
  bird: T.Object3D,
  flap: (t: number) => void,
) {
  const short = edit.short;
  edit.t = t;
  edit.drive = short ? t >= 36 && t < 61 : t >= 56 && t < 87;
  edit.roof = edit.rain = 0;
  c.fov = 63;
  let s = t;
  if (short) {
    const source = [0, 39, 100, 140, 185, 254, 332, 450, 510, 540, 599, 600];
    let i = 0;
    while (i < source.length - 2 && t >= beats[i + 1]) i++;
    s = lerp(
      source[i],
      source[i + 1],
      (t - beats[i]) / (beats[i + 1] - beats[i]),
    );
  }
  const act = cinema(s, c, bird, flap);
  function shot(
    fov: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ) {
    c.fov = fov;
    c.position.set(x, y, z);
    c.lookAt(a, b, d);
  }
  if (short) {
    lift.progress = 8 * ease(t, 65, 74);
    bird.visible = t < 16 || (t >= 28 && t < 36);
    if (t < 12) shot(51, 218 + t * 1.5, 6 + t * 2, 468 - t * 4, 217, 9, 349);
    else if (t < 28) {
      const arc = ease(t, 12, 19) - ease(t, 19, 26);
      shot(
        59,
        -13 + 26 * arc,
        13 - 5 * arc,
        147 - 13 * ease(t, 12, 26),
        -11 + 22 * arc,
        14,
        106,
      );
    } else if (t < 36) {
      const u = ease(t, 28, 36);
      shot(
        57,
        -124 - 139 * u,
        176 + 191 * u,
        -155 - 161 * u,
        -82 + 82 * u,
        140 - 113 * u,
        -90 + 90 * u,
      );
    } else if (t >= 61 && t < 65)
      shot(58, 188 + 3 * (t - 61), 23 - (t - 61), 295, 217, 7, 334);
    else if (t >= 65 && t < 75) {
      // Enter the shaft above the car, clear the soffit before moving laterally.
      const u = ease(t, 65, 69.9),
        v = ease(t, 72, 74.75);
      const y = 6.2 - 5.1 * ease(lift.progress, 3, 7.7);
      shot(
        55 + 22 * u + 9 * v,
        202.6 + 6.4 * u + 3.45 * v,
        y + 7.6 - 5.28 * u - 0.22 * v,
        309.6 + 2.5 * u - 2.36 * v,
        209 + 4 * v,
        y + 0.53,
        315,
      );
    } else if (t >= 75 && t < 80)
      shot(
        66,
        222.2 - 0.3 * (t - 75),
        9.55,
        346 - 0.65 * (t - 75),
        221,
        10,
        336.5,
      );
    else if (t >= 80 && t < 84)
      shot(52, 218 + (t - 80) * 0.5, 8.81, 339.35, 220, 8.25, 341.62);
    else if (t >= 84 && t < 89)
      shot(
        53,
        211.4 - 0.2 * (t - 84),
        8.93,
        343 - (t - 84) * 0.64,
        210.62,
        8.74,
        338.9,
      );
    else if (t >= 89 && t < 94)
      shot(59, 215 + (t - 89) * 1.5, 13.52, 348 + (t - 89), 219, 7, 372);
    else if (t >= 94 && t < 98)
      shot(52, 247 - 2 * (t - 94), 11.1, 382, 220, 10, 343);
    else if (t >= 98 && t < 102)
      shot(52, 221 - (t - 98) * 0.35, 1.65, 390, 216, 1.44, 387);
    else if (t >= 102 && t < 105) {
      const y = surfaceHeight(233, 389);
      shot(
        40,
        233.22 + 0.06 * (t - 102),
        y + 0.18,
        389.51,
        233.18,
        y + 0.04,
        389,
      );
    } else if (t >= 105 && t < 110)
      shot(54, 225.9 + 0.43 * (t - 105), 2.75, 380, 228, 2.3, 386);
    else if (t >= 110 && t < 135) {
      const y = 1.2 - 4.1 * ease(t, 110, 117) - 2.5 * ease(t, 122, 133);
      const z =
        414 +
        7.6 * ease(t, 110, 119) +
        8 * ease(t, 120, 124) +
        16.4 * ease(t, 126, 135);
      const v = ease(t, 115, 119) - ease(t, 120, 124);
      const turtle = ease(t, 121, 124) - ease(t, 126, 129);
      shot(
        57 - 20 * v,
        232 - 0.71 * v,
        y + 1.42 * turtle,
        z,
        232 - 1.13 * v,
        y - 0.35 - 0.1 * v + 1.56 * turtle,
        z + 5 - 3.6 * v,
      );
    } else if (t >= 135 && t < 141) {
      const u = ease(t, 135, 141);
      shot(
        58,
        232 - 8 * u,
        -5.4 + 12 * u,
        446 + 10 * u,
        232 - 8 * u - 8 * Math.sin(u * 1.43),
        -5.75 + 12 * u,
        446 + 10 * u + 5 * Math.cos(u * 1.43),
      );
    } else if (t >= 141 && t < 147)
      shot(39, 177 - 4 * (t - 141), 8, 529 - (t - 141), 155, 4, 474);
    else if (t >= 147 && t < 150) shot(64, 146.74, 10.53, 473.48, 206, 9, 354);
    else if (t >= 150 && t < 156) shot(72, 198.7, 3.4, 391, 220, 6, 386);
    else if (t >= 156) shot(66, 146.74, 10.53, 473.48, 295, 54, 373);
    if (bird.visible) {
      c.getWorldDirection(ahead);
      bird.position
        .copy(c.position)
        .addScaledVector(
          ahead,
          5.1 + 1.2 * Math.sin(t * 0.38) + 6 * ease(t, 12, 16),
        );
      bird.position.y -= 0.36 + 0.19 * Math.cos(t * 1.63);
      bird.lookAt(
        bird.position.x + ahead.x,
        bird.position.y + ahead.y,
        bird.position.z + ahead.z,
      );
      bird.rotateZ(0.18 * Math.sin(t * 0.82));
      bird.scale.setScalar(1);
      flap(t);
    }
    if (t >= 110) world.seconds = t < 150 ? 455 + (t - 110) * 2 : 540 + t - 150;
    daylight(
      t < 61
        ? 6.2 + t * 0.1
        : t < 135
          ? 12.3 + ((t - 61) * 4.2) / 74
          : t < 150
            ? 16.5 + (t - 135) * 0.205
            : 19.575 + (t - 150) * 0.1,
    );
  }
  if (edit.drive) {
    bird.visible = false;
    drive(c, short ? (t - 36) / 25 : (t - 56) / 31);
  }
  if (!short && t >= 196 && t < 207) {
    lift.progress = Math.min(8, t - 196);
    shot(
      62,
      209,
      7.85 - 5.1 * ease(t, 199, 203.7),
      315,
      217,
      7 - 5.1 * ease(t, 199, 203.7),
      315,
    );
  }
  c.updateProjectionMatrix();
  return act;
}
