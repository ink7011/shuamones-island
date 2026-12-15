import { world } from "./clock";
import * as T from "three";
import { height } from "./terrain";
import { time } from "./light";

const clamp = T.MathUtils.clamp;
type State =
  "IDLE" | "APPROACH" | "LEAD" | "INSPECT" | "WAIT" | "CONTINUE" | "RETURN";
export const guides = { enabled: true };
try {
  guides.enabled = localStorage.getItem("island.guides") !== "off";
} catch {}
export function toggleGuide() {
  guides.enabled = !guides.enabled;
  try {
    localStorage.setItem("island.guides", guides.enabled ? "on" : "off");
  } catch {}
}
const stops = [400, 410, 416, 429, 437, 453, 462, 479, 489];
type Rock = { x: number; y: number; z: number; r: number };
export function makeGuide(
  model: T.BufferGeometry,
  rocks: Rock[],
  group: T.Group,
) {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.47,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.t = time;
    s.vertexShader =
      "uniform float t;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed.z+=.09*sin(t*6.6+.95*sin(t*1.84)+position.x*5.)*smoothstep(.14,.58,-position.x);",
      );
  };
  const fish = new T.Mesh(model, material);
  fish.name = "Reef guide";
  fish.visible = false;
  group.add(fish);
  const p = fish.position,
    goal = new T.Vector3(),
    forward = new T.Vector3(),
    delta = new T.Vector3(),
    home = new T.Vector3();
  let state: State = "IDLE",
    age = 0,
    index = 0,
    heading = 1,
    visible = 0;
  const enter = (s: State) => {
    state = s;
    fish.userData.state = s;
    age = 0;
  };
  enter("IDLE");
  // Route centres follow existing rock clusters on both sides of the transect.
  const routes = [-161, -140, -119, 232].map((center) => ({
    center,
    sites: stops.map((z) => {
      const closest = rocks.reduce((a, b) =>
        Math.hypot(a.x - center, a.z - z) < Math.hypot(b.x - center, b.z - z)
          ? a
          : b,
      );
      return {
        x: center + Math.sign(closest.x - center) * 0.47,
        z: clamp(closest.z, z - 1, z + 1),
      };
    }),
  }));
  let route = routes[1];
  const lane = rocks.filter(
    (r) => Math.abs(r.x + 140) < 32 || Math.abs(r.x - 232) < 17,
  );
  function floor(x: number, z: number) {
    let y =
      height(x, z) +
      (Math.min(Math.abs(x + 140), Math.abs(x - 232)) < 1.4 ? 0.65 : 1.54);
    for (const r of lane)
      if (Math.hypot(x - r.x, z - r.z) < r.r * 1.36 + 0.42)
        y = Math.max(y, r.y + r.r * 0.42 + 0.45);
    return y;
  }
  function choose(z: number) {
    heading = z > 480 ? -1 : 1;
    index = stops.reduce(
      (best, v, i) => (Math.abs(v - z) < Math.abs(stops[best] - z) ? i : best),
      0,
    );
  }
  return (camera: T.PerspectiveCamera, dt: number) => {
    const c = camera.position,
      t = time.value;
    const next = routes[c.x > 0 ? 3 : c.x < -150 ? 0 : c.x < -130 ? 1 : 2];
    const inside =
      guides.enabled &&
      (document.body.dataset.mode === "free" || world.film) &&
      c.y < -0.86 &&
      c.z > 395 &&
      c.z < 499 &&
      (Math.abs(c.x + 140) < 30 || Math.abs(c.x - 232) < 14) &&
      height(c.x, c.z) < -1.7 &&
      floor(next.center, c.z) < -0.55;
    if (!inside && state === "IDLE") return;
    const activity = 1 + 0.21 * Math.exp(-(((world.hour - 14) / 2.7) ** 2));
    dt *= activity;
    if (inside && next !== route) {
      // Preset travel can switch bays before the streaming grace period ends.
      if (Math.abs(route.center - next.center) > 100) {
        visible = 0;
        fish.visible = false;
        enter("IDLE");
      }
      route = next;
      choose(c.z);
      if (state !== "IDLE") enter("APPROACH");
    }
    fish.userData.route = route.center;
    age += dt;
    if (state === "IDLE") {
      home.set(
        route.center,
        Math.min(-0.65, c.y),
        clamp(c.z + (world.film ? 2.7 : -2.7), 396, 491),
      );
      if (floor(home.x, home.z) > -0.48) home.z = c.z;
      home.y = Math.max(home.y, floor(home.x, home.z));
      p.copy(home);
      choose(c.z);
      enter("APPROACH");
    }
    if (!inside && state !== "RETURN") enter("RETURN");
    if (state === "RETURN" && inside) {
      choose(c.z);
      enter("APPROACH");
    }
    const dist = p.distanceTo(c);
    // A rapid camera move can carry the observer several stops away.
    // Swim back into view instead of snapping to the new depth.
    if (inside && dist > 11 && state !== "APPROACH") {
      choose(c.z);
      enter("APPROACH");
    }
    if (world.film && inside) {
      const s = world.seconds;
      goal.set(
        route.center + 0.57 * Math.sin(s * 0.58),
        Math.min(-0.68, c.y - 0.16 + 0.31 * Math.sin(s * 0.33)),
        c.z + 2.63 + 0.41 * Math.cos(s * 0.41),
      );
      if (state !== "LEAD" && dist < 5) enter("LEAD");
    } else if (state === "RETURN") {
      goal.copy(home);
      if (visible < 0.01) {
        fish.visible = false;
        enter("IDLE");
        return;
      }
    } else if (state === "APPROACH") {
      camera.getWorldDirection(forward);
      goal.copy(c).addScaledVector(forward, 2.25);
      goal.x = clamp(goal.x, route.center - 0.95, route.center + 1.07);
      goal.z = clamp(goal.z, 396, 491);
      goal.y = clamp(goal.y, floor(goal.x, goal.z), -0.55);
      if (p.distanceTo(goal) < 0.31 || (age > 6 && dist < 4)) enter("LEAD");
    } else if (state === "WAIT") {
      goal.set(
        route.center + 0.59 * Math.sin(t),
        p.y,
        p.z + 0.21 * Math.cos(t),
      );
      if (dist < 4.3) enter("CONTINUE");
    } else {
      const { x, z } = route.sites[index];
      goal.set(
        x,
        Math.min(
          -1,
          height(route.center, z) + Math.min(4.8, 1.45 + (z - 400) * 0.04),
        ),
        z,
      );
      if (state === "INSPECT") {
        goal.x += 0.56 * Math.sin(age * 1.62);
        goal.z += 0.53 * Math.cos(age * 1.62);
        if (age > 3.6) {
          if (index + heading < 0 || index + heading >= stops.length)
            heading *= -1;
          index += heading;
          enter("CONTINUE");
        }
      } else if (dist > 6.4) enter("WAIT");
      else if (p.distanceTo(goal) < 0.52) enter("INSPECT");
      else if (state === "CONTINUE" && age > 0.75) enter("LEAD");
    }
    goal.y = clamp(
      goal.y + 0.06 * Math.sin(2 * t),
      floor(goal.x, goal.z),
      -0.48,
    );
    delta
      .subVectors(goal, p)
      .clampLength(
        0,
        (world.film && inside ? 2.72 : state === "APPROACH" ? 1.4 : 1.08) * dt,
      );
    const safe = floor(p.x + delta.x, p.z + delta.z);
    if (safe > -0.48) {
      delta.x = delta.z = 0;
      if (state === "LEAD" && age > 2) {
        heading *= -1;
        index = clamp(index + heading, 0, stops.length - 1);
        enter("CONTINUE");
      }
    } else if (p.y + delta.y < safe) {
      delta.y = Math.min(dt * 1.5, safe - p.y);
      if (p.y + delta.y < safe) delta.x = delta.z = 0;
    }
    p.add(delta);
    if (delta.lengthSq() > 1e-7) {
      const a = Math.atan2(-delta.z, delta.x) - fish.rotation.y;
      fish.rotation.y +=
        Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 6));
      fish.rotation.z = T.MathUtils.lerp(
        fish.rotation.z,
        clamp(Math.atan2(delta.y, Math.hypot(delta.x, delta.z)), -0.42, 0.42),
        1 - Math.exp(-dt * 4),
      );
    }
    visible = T.MathUtils.damp(visible, inside ? 1 : 0, 4, dt);
    if(Math.abs(p.z-433)<2 && Math.abs(p.x-232)<2.5)
      p.y=Math.max(p.y,-2.4+1.16*(1-T.MathUtils.smoothstep(Math.abs(p.z-433),1,2)))
    fish.visible = visible > 0.005;
    fish.scale.setScalar(0.43 * visible);
    fish.userData.clearance = p.y - floor(p.x, p.z) + 0.65;
    fish.userData.stop = index;
  };
}
