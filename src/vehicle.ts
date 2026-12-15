import { writeText } from "./locale";
export const lift = { progress: 0, open: false, y: 6.2 };
import * as T from "three";
import { road, level, radius } from "./terrain";
export type Ownership =
  | "FREE_EXPLORATION"
  | "PLAYER_DRIVING"
  | "GARAGE_RETURN_READY"
  | "GARAGE_RETURN_SEQUENCE"
  | "VEHICLE_STORED";
export function liftHeight() {
  return 6.2 - 5.1 * T.MathUtils.smoothstep(lift.progress, 3, 7.7);
}
export function liftAngle() {
  return Math.PI * T.MathUtils.smoothstep(lift.progress, 0.8, 4.6);
}
export const player = {
  phase: "FREE_EXPLORATION" as Ownership,
  stored: false,
  dockYaw: 0,
  car: new T.Vector3(222, 6.2, 319),
  yaw: Math.PI,
  spin: 0,
  pitch: 0,
  roll: 0,
  roof: 1,
  steer: 0,
  speed: 0,
  driving: false,
  view: 0,
  open: false,
  free: false,
  brake: false,
  load: 0,
};
export const carKey = "island.x01.v1";
export function surface(x: number, z: number) {
  const d = road(x, z);
  if (x >= 203 && x <= 230 && z >= 308 && z <= 324) return 6.2;
  if (x >= 188 && x < 203 && z >= 309 && z <= 322)
    return 5.18 + 1.02 * T.MathUtils.clamp((x - 194) / 9, 0, 1);
  if (Math.abs(d) < 6) return level(Math.atan2(x, z)) + 0.18;
  if (
    (Math.abs(x) < 5 && z > 295 && z <= 338) ||
    (Math.abs(x) < 114 && Math.abs(z - 300) < 5)
  )
    return 5.17;
  return NaN;
}
export function lane(a: number, out: T.Vector3) {
  const r = radius(a) + 2.1;
  return out.set(r * Math.sin(a), level(a) + 0.18, r * Math.cos(a));
}
type Pose = Pick<typeof player, "car" | "yaw" | "spin" | "pitch" | "roll">;
export function pose(p: Pose, dir: T.Vector3, roll: number, spin: number) {
  p.yaw = Math.atan2(-dir.z, dir.x);
  p.pitch = Math.asin(dir.y);
  p.roll = roll;
  p.spin = spin;
}
// Director and player rigs use the same local offsets in metres.
export function mount(
  out: T.Vector3,
  p: T.Vector3,
  dir: T.Vector3,
  longitudinal: number,
  lateral: number,
  up: number,
) {
  out.copy(p).addScaledVector(dir, longitudinal);
  out.x -= lateral * dir.z;
  out.z += lateral * dir.x;
  out.y += up;
  return out;
}
export function lens(
  c: T.PerspectiveCamera,
  eye: T.Vector3,
  aim: T.Vector3,
  fov: number,
  k = 1,
) {
  c.position.lerp(eye, k);
  look.lookAt(c.position, aim, c.up);
  c.quaternion.slerp(q.setFromRotationMatrix(look), k);
  c.fov = T.MathUtils.lerp(c.fov, fov, k);
  c.updateProjectionMatrix();
}
const look = new T.Matrix4(),
  q = new T.Quaternion();
const p = player;
export function driver(
  camera: T.PerspectiveCamera,
  blocked: (a: T.Vector3, b: T.Vector3) => boolean,
) {
  const longitudinal = [-2.29, 0, 2.29],
    lateral = [-1, 0, 1];
  const forward = new T.Vector3(),
    eye = new T.Vector3(),
    aim = new T.Vector3(),
    test = new T.Vector3(),
    origin = new T.Vector3(0, 999, 0),
    safe = p.car.clone();
  let safeYaw = p.yaw,
    exit = 0,
    blend = 0,
    saveIn = 0;
  function fits(x: number, z: number, a: number) {
    const c = Math.cos(a),
      s = Math.sin(a);
    for (const u of longitudinal)
      for (const v of lateral) {
        const X = x + u * c + v * s,
          Z = z - u * s + v * c,
          y = surface(X, Z);
        if (
          !Number.isFinite(y) ||
          (lift.progress > 0 && Math.hypot(X - 209, Z - 315) < 3.62) ||
          blocked(origin, test.set(X, y + 0.69, Z))
        )
          return false;
      }
    return true;
  }
  const smooth = T.MathUtils.smoothstep;
  const from = camera.clone(),
    start = p.car.clone();
  let elapsed = 0,
    heading = 0,
    idle = 0,
    parkedHeading = 0;
  function ready() {
    return (
      p.driving &&
      idle >= 0.35 &&
      !p.speed &&
      !lift.open &&
      lift.progress === 0 &&
      Math.hypot(p.car.x - 209, p.car.z - 315) <= 0.87 &&
      Math.abs(Math.sin(p.yaw)) <= 0.31 &&
      (p.roof === 0 || p.roof === 1) &&
      !exit &&
      blend === 0
    );
  }
  function attach() {
    p.car.set(209, liftHeight(), 315);
    p.yaw = p.dockYaw + liftAngle();
    p.roll = p.pitch = p.steer = 0;
  }
  function recall() {
    if (!p.stored || p.phase !== "FREE_EXPLORATION" || lift.progress !== 8)
      return;
    lift.open = false;
  }
  function begin() {
    if (!ready()) return;
    start.copy(p.car);
    from.copy(camera);
    heading = p.yaw;
    elapsed = 0;
    parkedHeading = Math.round(heading / Math.PI) * Math.PI;
    p.phase = "GARAGE_RETURN_SEQUENCE";
    p.load = 0;
    p.brake = false;
    document.body.classList.add("returning");
    sync();
  }
  // K-01 owns the platform clock. Only frame the shot and follow its transform.
  function returnShot(dt: number) {
    elapsed += dt;
    const a = smooth(elapsed, 0, 1.45);
    if (a < 1) {
      p.car.lerpVectors(start, test.set(209, 6.2, 315), a);
      p.yaw = T.MathUtils.lerp(heading, parkedHeading, a);
      p.steer = 0;
    } else {
      p.dockYaw = parkedHeading;
      lift.open = true;
      attach();
    }
    const u = smooth(lift.progress, 0, 4.25),
      v = smooth(lift.progress, 6.65, 8);
    const y = liftHeight();
    eye.set(
      202.6 + 6.4 * u + 3.45 * v,
      y + 7.6 - 5.28 * u - 0.22 * v,
      309.6 + 2.5 * u - 2.36 * v,
    );
    aim.set(209 + 4 * v, y + 0.53, 315);
    camera.position.copy(from.position);
    camera.quaternion.copy(from.quaternion);
    camera.fov = from.fov;
    lens(camera, eye, aim, 55 + 22 * u + 9 * v, a);
    if (lift.progress === 8) {
      p.stored = true;
      p.driving = false;
      p.phase = "VEHICLE_STORED";
      save();
      document.body.classList.remove("returning");
      sync();
    }
  }
  function save() {
    // Keep the last stable position across a reload during travel.
    if (p.phase === "GARAGE_RETURN_SEQUENCE") return;
    try {
      localStorage.setItem(
        carKey,
        JSON.stringify([
          p.car.x,
          p.car.z,
          p.yaw,
          p.open,
          p.view,
          p.spin,
          p.stored ? p.dockYaw : null,
        ]),
      );
    } catch {}
  }
  try {
    const [x, z, a, o, v, spin, dock] = JSON.parse(
      localStorage.getItem(carKey) || "[]",
    );
    if ([x, z, a, spin].every(Number.isFinite) && fits(x, z, a)) {
      safe.set(x, surface(x, z), z);
      p.car.copy(safe);
      safeYaw = p.yaw = a;
      p.open = o === true;
      p.roof = p.open ? 0 : 1;
      p.view = [0, 1, 2].includes(v) ? v : 0;
      p.spin = spin;
      if (Number.isFinite(dock) && x === 209 && z === 315) {
        lift.open = p.stored = true;
        lift.progress = 8;
        lift.y = liftHeight();
        p.dockYaw = dock;
        attach();
      }
    }
  } catch {}
  const hud = document.getElementById("driveStatus")!;
  function nearby() {
    if (p.stored) return false;
    if (
      camera.position.distanceToSquared(p.car) > 6.6 ** 2 ||
      Math.abs(camera.position.y - p.car.y) >= 3
    )
      return false;
    for (let i = 1; i < 24; i++) {
      test.copy(camera.position).lerp(p.car, i / 24);
      test.y += (0.8 * i) / 24;
      if (blocked(camera.position, test)) return false;
    }
    return true;
  }
  function sync() {
    document.body.classList.toggle("driving", p.free && p.driving);
    const dist = Math.hypot(p.car.x - 209, p.car.z - 315);
    const onFoot =
      p.stored &&
      Math.hypot(camera.position.x - 209, camera.position.z - 315) < 13;
    const returning = p.phase === "GARAGE_RETURN_SEQUENCE";
    hud.hidden = !p.free || returning || (!p.driving && !nearby() && !onFoot);
    if (hud.hidden) return;
    let text = "E　Enter X-01";
    if (onFoot)
      text = lift.open
        ? "X-01 stored　·　M　Raise platform"
        : "K-01　·　Raising X-01";
    if (p.driving) {
      const status =
        ["Chase", "Sport", "Cockpit"][p.view] +
        "　" +
        (p.speed < 0 ? "R " : "") +
        Math.round(Math.abs(p.speed) * 3.6) +
        " km/h　·　" +
        (p.roof === 1
          ? "Roof closed"
          : p.roof === 0
            ? "Roof open"
            : "Roof moving");
      const prompt = p.speed
        ? "Stop to exit"
        : idle >= 0.35 && blend === 0
          ? "E　Exit X-01"
          : "Hold still";
      const parking = ready()
        ? "K　Return to gallery"
        : dist < 16
          ? lift.progress
            ? "Raise platform first"
            : dist > 0.87
              ? "K-01　" + dist.toFixed(1) + " m to centre"
              : Math.abs(Math.sin(p.yaw)) > 0.31
                ? "Align with the driveway"
                : "Hold still"
          : "";
      text = status + "　 /　" + prompt + (parking ? "　 /　" + parking : "");
    }
    writeText(hud, text);
  }
  function key(code: string) {
    if (
      exit ||
      p.phase === "GARAGE_RETURN_SEQUENCE" ||
      p.phase === "VEHICLE_STORED"
    )
      return true;
    if (code === "KeyK" && p.driving) {
      begin();
      return true;
    }
    if (code === "KeyE" && !exit && (p.driving || nearby())) {
      if (p.driving && (idle < 0.35 || p.speed !== 0 || blend > 0)) {
        hud.textContent = "Stop before exiting";
        return true;
      }
      if (p.driving) {
        let ok = false;
        for (const side of [2, -2, 3, -3, 4.25, -4.25]) {
          eye.copy(p.car);
          eye.x += Math.sin(p.yaw) * side;
          eye.z += Math.cos(p.yaw) * side;
          const y = surface(eye.x, eye.z);
          if (
            Number.isFinite(y) &&
            !blocked(origin, eye.setY(y + 1.65)) &&
            Math.hypot(eye.x - 209, eye.z - 315) > 3.6
          ) {
            ok = true;
            break;
          }
        }
        if (!ok) return true;
        aim.copy(p.car);
        aim.y += 0.8;
        exit = 0.72;
      }
      p.driving = !p.driving;
      idle = 0;
      p.phase = p.driving ? "PLAYER_DRIVING" : "FREE_EXPLORATION";
      p.speed = p.load = p.steer = 0;
      p.brake = false;
      blend = 0.8;
      save();
      sync();
      return true;
    }
    if (!p.driving) return false;
    if (code === "KeyC") {
      p.view = (p.view + 1) % 3;
      blend = 0.65;
      sync();
    }
    if (code === "KeyT" && Math.abs(p.speed) < 3) p.open = !p.open;
    if (code === "KeyR" && Math.abs(p.speed) < 1) {
      p.car.copy(safe);
      p.yaw = safeYaw;
      p.steer = p.speed = 0;
      blend = 0.65;
      sync();
    }
    return !["KeyJ", "KeyH"].includes(code);
  }
  function update(dt: number, keys: Set<string>) {
    if (p.phase === "GARAGE_RETURN_SEQUENCE") {
      keys.clear();
      returnShot(dt);
      return true;
    }
    if (p.phase === "VEHICLE_STORED") p.phase = "FREE_EXPLORATION";
    if (p.stored) {
      attach();
      if (lift.progress === 0 && !lift.open) {
        p.stored = false;
        safe.copy(p.car);
        safeYaw = p.yaw;
        save();
      }
    }
    idle = p.driving && p.speed === 0 ? idle + dt : 0;
    if (p.driving) p.phase = ready() ? "GARAGE_RETURN_READY" : "PLAYER_DRIVING";
    sync();
    if (exit > 0) {
      exit = Math.max(0, exit - dt);
      lens(camera, eye, aim, 63, exit ? 1 - Math.exp(-8 * dt) : 1);
      return true;
    }
    const step = dt / 2.6;
    p.roof = T.MathUtils.clamp(p.roof + (p.open ? -step : step), 0, 1);
    if (!p.driving) return false;
    const k = (s: string) => Number(keys.has(s));
    const pad = navigator.getGamepads?.()[0];
    const standard = pad?.mapping === "standard" ? pad : null;
    const axis = standard?.axes[0] ?? 0;
    const input = k("KeyA") - k("KeyD") || (Math.abs(axis) > 0.14 ? -axis : 0);
    const pedal =
      (standard?.buttons[7]?.value ?? 0) - (standard?.buttons[6]?.value ?? 0);
    const throttle =
      k("KeyW") - k("KeyS") || (Math.abs(pedal) > 0.08 ? pedal : 0);
    const hand = k("Space") || standard?.buttons[0]?.pressed;
    p.brake = !!hand || p.speed * throttle < 0;
    p.load = Math.abs(throttle);
    p.steer = T.MathUtils.damp(
      p.steer,
      (input * 0.57) / (1 + 0.008 * p.speed * p.speed),
      8,
      dt,
    );
    const n = Math.max(1, Math.ceil(dt * 120)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      const drag = hand ? 18 : p.brake ? 12 : 1.7;
      p.speed =
        throttle && !p.brake
          ? T.MathUtils.clamp(
              p.speed + h * throttle * (throttle > 0 ? 7 : 4),
              -8,
              34,
            )
          : Math.sign(p.speed) * Math.max(0, Math.abs(p.speed) - drag * h);
      const d = p.speed * h,
        a = p.yaw + (d * Math.tan(p.steer)) / 2.75,
        x = p.car.x + d * Math.cos(a),
        z = p.car.z - d * Math.sin(a);
      if (!d || !Number.isFinite(d)) break;
      if (
        !fits(x, z, a) ||
        !Number.isFinite(surface(x + Math.cos(a), z - Math.sin(a)))
      ) {
        p.speed = 0;
        break;
      }
      p.car.set(x, surface(x, z), z);
      forward
        .set(
          Math.cos(a),
          surface(x + Math.cos(a), z - Math.sin(a)) - p.car.y,
          -Math.sin(a),
        )
        .normalize();
      const crossSlope =
        surface(x + Math.sin(a) * 0.8, z + Math.cos(a) * 0.8) -
        surface(x - Math.sin(a) * 0.8, z - Math.cos(a) * 0.8);
      pose(
        p,
        forward,
        -Math.atan2(Number.isFinite(crossSlope) ? crossSlope : 0, 1.6) -
          0.035 * p.steer * Math.min(1, Math.abs(p.speed) / 7),
        p.spin - d / 0.358,
      );
    }
    if ((saveIn -= dt) <= 0) {
      saveIn = 0.7;
      if (Math.abs(p.speed) > 1) {
        safe.copy(p.car);
        safeYaw = p.yaw;
      }
      save();
    }
    forward.set(Math.cos(p.yaw), Math.tan(p.pitch), -Math.sin(p.yaw));
    const cab = p.view === 2,
      sport = p.view === 1;
    mount(
      eye,
      p.car,
      forward,
      cab ? -0.07 : sport ? -4.9 : -7.3,
      cab ? 0.31 : sport ? 1.46 : 0,
      cab ? 1.037 : sport ? 1.43 : 3.02,
    );
    aim.copy(p.car).addScaledVector(forward, cab ? 9 : sport ? 3 : 4);
    aim.y += cab ? 0.27 : 0.72;
    if (!cab) {
      for (let i = 1; i <= 16; i++) {
        test.copy(p.car).lerp(eye, i / 16);
        test.y += 0.75 * (1 - i / 16);
        if (blocked(origin, test)) {
          eye.lerp(p.car, 1 - (i - 1) / 16);
          eye.y += 0.8;
          break;
        }
      }
    }
    blend = Math.max(0, blend - dt);
    lens(
      camera,
      eye,
      aim,
      cab ? 72 : sport ? 57 : 61 + Math.abs(p.speed) * 0.24,
      blend ? 1 - Math.exp(-9 * dt) : cab ? 1 : 1 - Math.exp(-14 * dt),
    );
    return true;
  }
  return { update, key, sync, save, fits, recall };
}
