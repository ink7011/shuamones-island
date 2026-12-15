import * as T from "three";
export const storm = { value: 0 },
  sea = new T.Vector3(155, 0, 474),
  berth = sea.clone();
export const cruise = { elapsed: 0, running: false, yaw: 0, speed: 0 };
export const weather = {
  clock: 0,
  flash: 0,
  count: 0,
  origin: new T.Vector3(),
  inside: false,
};
const duration = 72,
  up = new T.Vector3(0, 1, 0),
  d = new T.Vector3(),
  prior = new T.Vector3();
export function route(u: number, out: T.Vector3) {
  const a = 2 * Math.PI * u,
    b = (1 - Math.cos(a)) * 0.5;
  return out.set(155 + 88 * Math.sin(a), 0, 474 + 32 * b + 116 * b * b);
}
export function shipPoint(p: T.Vector3) {
  return p.sub(berth).applyAxisAngle(up, cruise.yaw).add(sea);
}
export function localPoint(p: T.Vector3) {
  return p.sub(sea).applyAxisAngle(up, -cruise.yaw).add(berth);
}
export function pinDock(o: T.Object3D) {
  o.rotation.y = -cruise.yaw;
  o.position.copy(berth).sub(sea).applyAxisAngle(up, -cruise.yaw);
}
export function events(scene: T.Scene) {
  const status = document.getElementById("weatherStatus")!;
  let lastWeather = "";
  const rain = document.querySelector<HTMLInputElement>("#storm")!,
    sail = document.querySelector<HTMLButtonElement>("#sail")!;
  sail.onclick = () => {
    if (!cruise.running) {
      cruise.running = true;
      sail.disabled = true;
      sail.textContent = "Under way";
    }
  };
  const geometry = new T.BufferGeometry(),
    verts = [],
    colors = [],
    indices = [];
  for (const side of [-1, 1])
    for (let i = 0; i <= 42; i++) {
      const n = verts.length / 3,
        t = i / 42;
      for (let j = 0; j < 3; j++) {
        verts.push(
          -18 - t * 36,
          0.135,
          side *
            (3 + t * 10 + (j - 1) * (0.4 + 2 * t) + 0.3 * Math.sin(i * 1.9)),
        );
        colors.push(0.76, 0.94, 0.94, j === 1 ? 0.54 * (1 - t) : 0);
      }
      if (i)
        for (let j = n; j < n + 2; j++)
          indices.push(j - 3, j - 2, j, j, j - 2, j + 1);
    }
  geometry.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  const foam = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  foam.name = "Stern wake";
  foam.layers.set(1);
  scene.add(foam);
  let intensity = 0,
    bolt = 5,
    active = false;
  return {
    step(dt: number, free: boolean, camera: T.Camera) {
      const p = camera.position;
      const riding =
        free &&
        active &&
        cruise.running &&
        Math.abs(localPoint(d.copy(p)).x - 155) < 21 &&
        Math.abs(d.z - 474) < 4.5 &&
        p.y > 2 &&
        p.y < 12;
      const old = cruise.yaw;
      active = free;
      prior.copy(sea);
      if (free && cruise.running) {
        cruise.elapsed = Math.min(duration, cruise.elapsed + dt);
        const t = cruise.elapsed / duration,
          u = t - Math.sin(2 * Math.PI * t) / (2 * Math.PI);
        route(u, sea);
        const a = u * 2 * Math.PI;
        cruise.yaw = -Math.atan2(
          (16 + 58 * (1 - Math.cos(a))) * Math.sin(a),
          88 * Math.cos(a),
        );
        if (riding) {
          shipPoint(p.copy(d));
          camera.rotateOnWorldAxis(up, cruise.yaw - old);
        }
        if (t >= 1) {
          cruise.running = false;
          cruise.elapsed = 0;
          sail.disabled = false;
          sail.textContent = "Start cruise";
          sea.copy(berth);
          cruise.yaw = 0;
        }
      } else {
        sea.copy(berth);
        cruise.yaw = 0;
      }
      cruise.speed =
        dt && free && cruise.running
          ? Math.min(23, prior.distanceTo(sea) / dt)
          : 0;
      foam.visible = cruise.speed > 0.15;
      foam.position.copy(sea);
      foam.rotation.y = cruise.yaw;
      foam.material.opacity =
        Math.min(1, cruise.speed / 9) *
        (0.85 + 0.15 * Math.sin(weather.clock * 6));
      if (free) {
        weather.clock += dt;
        intensity = T.MathUtils.damp(intensity, +rain.checked, 0.48, dt);
        if (intensity > 0.6 && rain.checked) {
          bolt -= dt;
          if (bolt <= 0) {
            const a = weather.count++ * 2.4 + 0.65;
            weather.origin.set(
              p.x + 410 * Math.cos(a),
              160,
              p.z + 410 * Math.sin(a),
            );
            weather.flash = 1;
            bolt = 13 + 4 * Math.sin(a);
          }
        }
      }
      weather.flash = free ? weather.flash * Math.exp(-dt * 7) : 0;
      storm.value =
        free && intensity > 0.001
          ? intensity *
            (0.79 +
              0.16 * Math.sin(weather.clock * 0.47) +
              0.05 * Math.cos(weather.clock * 1.57))
          : 0;
      const summary = rain.checked
        ? intensity < 0.25
          ? "Storm building"
          : "Rainfall " + Math.round(storm.value * 100) + "%"
        : storm.value
          ? "Storm easing"
          : "Clear skies";
      if (lastWeather !== summary) {
        status.textContent = summary;
        lastWeather = summary;
      }
      weather.inside =
        (Math.abs(p.x - 222) < 16.8 &&
          p.z > 333 &&
          p.z < 346.7 &&
          p.y > 7.5 &&
          p.y < 16) ||
        (Math.abs(p.x - 212) < 10 &&
          Math.abs(p.z - 315) < 6 &&
          p.y < 5 &&
          p.y > 0);
    },
    dispose() {
      foam.removeFromParent();
      geometry.dispose();
      foam.material.dispose();
      sail.onclick = null;
    },
  };
}
