import { storm, weather } from "./islandEvents";
import { world } from "./clock";
import * as T from "three";
import { height, smooth, edgeHeight } from "./terrain";
import { immersion, night, wake, time, dusk } from "./light";
import { V } from "./detail";

// Continue the existing square tile boundary down the continental slope.
export function offshore(scene: T.Scene) {
  const pos: number[] = [],
    indices: number[] = [];
  for (let side = 0; side < 4; side++) {
    const start = pos.length / 3;
    for (let j = 0; j <= 32; j++)
      for (let i = 0; i <= 256; i++) {
        const a = (side * Math.PI) / 2,
          d = 512 + j * 21,
          u = ((i - 128) * d) / 128;
        const x = d * Math.cos(a) - u * Math.sin(a),
          z = u * Math.cos(a) + d * Math.sin(a);
        pos.push(x, j === 0 ? edgeHeight(x, z) : height(x, z), z);
        const k = start + j * 257 + i;
        if (j && i) indices.push(k, k - 1, k - 257, k - 258, k - 257, k - 1);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  scene.add(
    new T.Mesh(
      g,
      new T.MeshStandardMaterial({ color: 0x486974, side: T.DoubleSide }),
    ),
  );
}
export function atmosphere(scene: T.Scene, camera: T.PerspectiveCamera) {
  const hemi = scene.children.find(
    (o) => o instanceof T.HemisphereLight,
  ) as T.HemisphereLight;
  const sun = scene.children.find(
    (o) => o instanceof T.DirectionalLight,
  ) as T.DirectionalLight;
  const fog = scene.fog as T.FogExp2,
    deep = new T.Color(),
    depthTint = new T.Color(),
    last = V(0, 0, 0);
  return () => {
    const p = camera.position,
      d = Math.max(0, -p.y),
      sub = (immersion.value = 1 - smooth(-0.48, 0.42, p.y)),
      dim = 1 - night.value * 0.91;
    if (p.distanceToSquared(last) > 0.008 && Math.abs(p.y) < 1.6)
      wake.value.set(p.x, p.z, time.value);
    last.copy(p);
    const n = night.value,
      w = dusk.value;
    hemi.color
      .set(0xd1eeff)
      .lerp(deep.set(0x9095ee), n)
      .lerp(deep.set(0x67eaff), sub);
    hemi.groundColor.set(0x968266).lerp(deep.set(0x175080), sub);
    hemi.intensity =
      ((1 - 0.78 * n) * (1.52 + sub * 0.6) + world.flash.value * 0.19) *
      Math.exp(-0.027 * d);
    sun.intensity = (2.35 - 0.86 * w) * dim * (1 - n) * Math.exp(-0.054 * d);
    sun.intensity *= 1 - 0.66 * storm.value;
    hemi.intensity =
      hemi.intensity * (1 - 0.25 * storm.value) +
      weather.flash * 0.82 * (1 - sub);
    fog.density += 0.0019 * storm.value * (1 - sub);
    sun.color
      .set(0xffedce)
      .lerp(deep.set(0xff9958), w)
      .lerp(deep.set(0x64dbff), sub);
    fog.color
      .set(0xc4e4ec)
      .lerp(deep.set(0xffb385), w)
      .lerp(deep.set(0x121e48), n);
    deep.set(0x1cb2be).lerp(depthTint.set(0x02152e), n);
    depthTint.set(0x023264).multiplyScalar(1 - 0.86 * n);
    fog.color.lerp(deep.lerp(depthTint, smooth(0, 23, d)), sub);
    fog.density = T.MathUtils.lerp(
      fog.density,
      0.049 + 0.0024 * d + 0.022 * n,
      sub,
    );
    scene.background = fog.color;
    const near = 0.035 + 0.115 * smooth(0.4, 2, Math.abs(p.y));
    const far = T.MathUtils.lerp(6500, 105, smooth(0.4, 1.1, d));
    if (camera.far !== far || camera.near !== near) {
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  };
}
