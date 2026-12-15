// Blocking only. No transport, music or dialogue retiming in the published cut.
import * as T from "three";
import { direct, edit } from "./film";
import { daylight } from "./clock";
import { stylus } from "./vinyl";
export const blocking = [
  [0, 0, "morning"],
  [4, 6, "birds"],
  [8, 12, "waterfall"],
  [18, 28, "ridge"],
  [22, 36, "drive"],
  [31, 46.5, "shower"],
  [41, 61, "villa"],
  [45, 65, "platform"],
  [54, 75, "salon"],
  [64, 89, "pool"],
  [77, 110, "reef"],
  [96, 141, "yacht"],
  [103, 150, "fire"],
  [108, 156, "hanabi"],
  [118, 175, "end"],
] as const;
const smooth = T.MathUtils.smoothstep;
export function sourceTime(t: number) {
  const u = T.MathUtils.clamp(t, 0, 118);
  const i = blocking.findIndex((k) => k[0] > u);
  if (i < 0) return 175;
  const [lo, a] = blocking[i - 1],
    [hi, b] = blocking[i];
  return T.MathUtils.lerp(a, b, (u - lo) / (hi - lo));
}
// Never interpolate through buildings across disjoint setups.
const cuts = [
  12, 28, 36, 42.25, 46, 53, 61, 65, 75, 80, 84, 89, 94, 98, 102, 105, 110, 141,
  147, 150, 156, 175,
];
export function rehearsal() {
  const rotation = new T.Quaternion(),
    eye = new T.Vector3(),
    goal = new T.Vector3(),
    prior = new T.PerspectiveCamera();
  const mix = { mask: 0, bridge: 0, vinyl: 0 };
  let last = -1;
  return (
    seconds: number,
    c: T.PerspectiveCamera,
    bird: T.Object3D,
    flap: (t: number) => void,
  ) => {
    const t = sourceTime(seconds);
    const end = cuts.findIndex((v) => v > t),
      start = cuts[end - 1] ?? 0;
    const dt = seconds - last,
      tracking = last >= 0 && dt > 0 && dt < 0.15 && sourceTime(last) >= start;
    last = seconds;
    prior.position.copy(c.position);
    prior.quaternion.copy(c.quaternion);
    prior.fov = c.fov;
    edit.short = true;
    direct(t, c, bird, flap);
    // Pan from behind the sofa towards the spindle, then pull back along the cabinet.
    if (t >= 80 && t < 84) {
      const k = smooth(t, 80, 84);
      eye.set(0.14 + 0.34 * k, 0.245 + 0.39 * k, 0.36 + 0.47 * k).add(stylus);
      goal.copy(stylus);
      goal.x -= 0.04;
      c.position.copy(eye);
      c.lookAt(goal);
      c.fov = 39 + 11 * k;
    }
    if (tracking && !(t >= 36 && t < 61)) {
      const k = 1 - Math.exp(-dt * 16);
      c.position.lerpVectors(prior.position, c.position, k);
      c.quaternion.slerpQuaternions(
        prior.quaternion,
        rotation.copy(c.quaternion),
        k,
      );
      c.fov = T.MathUtils.lerp(prior.fov, c.fov, k);
    }
    const edge = Math.min(t - start, (cuts[end] ?? 175) - t);
    mix.mask = end < 0 || t < 1 ? 0 : 1 - smooth(edge, 0, 0.28);
    mix.bridge = 1 - smooth(edge, 0, 1.15);
    mix.vinyl = smooth(t, 78, 81) * (1 - smooth(t, 84, 89));
    daylight(
      6.2 +
        5.95 * smooth(t, 0, 65) +
        4.35 * smooth(t, 65, 135) +
        4.2 * smooth(t, 135, 157),
    );
    c.aspect = 16 / 9;
    c.updateProjectionMatrix();
    return mix;
  };
}
