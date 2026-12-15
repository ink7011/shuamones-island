import { player } from "./vehicle";
import * as T from "three";

import { edit } from "./film";

// Paired shells stack under the rear fairing. Front bows rise before translating.
export function roofAssembly(body: T.Object3D, source: T.Object3D) {
  const group = new T.Group();
  group.name = "Retractable";
  const linkage = source.getObjectByName("Link")!;
  linkage.removeFromParent();
  for (const side of [-1, 1]) {
    const shell = new T.Group();
    const mesh = source.getObjectByName(
      side === 1 ? "FrontShell" : "RearShell",
    )!;
    mesh.position.set(0.26 - side * 0.257, -1.176, 0);
    shell.add(mesh);
    shell.userData.side = side;
    group.add(shell);
    for (const z of [-0.47, 0.47]) {
      const link = linkage.clone();
      link.userData.z = z;
      link.userData.side = side;
      group.add(link);
    }
  }
  body.add(group);
}
export function deploy(body: T.Object3D) {
  const group = body.getObjectByName("Retractable")!;
  let panel = group.children[0];
  for (const part of group.children) {
    const side = part.userData.side;
    if (part.userData.z) {
      const z = part.userData.z;
      const dx = panel.position.x + 0.944,
        dy = panel.position.y - 0.729;
      part.position.set(-0.944 + dx * 0.5, 0.729 + dy * 0.5, z + 0.018 * side);
      part.scale.y = Math.hypot(dx, dy);
      part.rotation.z = -Math.atan2(dx, dy);
      continue;
    }
    panel = part;
    const k = T.MathUtils.smoothstep(
      player.free ? player.roof : edit.drive ? edit.roof : 1,
      side === 1 ? 0 : 0.15,
      side === 1 ? 0.87 : 1,
    );
    const lift = Math.sin(Math.PI * k);
    part.position.set(
      -1.3 + k * (1.04 + side * 0.257),
      0.675 +
        0.501 * k +
        lift * (side === 1 ? 0.82 : 0.53) +
        side * 0.055 * (1 - k),
      0,
    );
    part.rotation.z = lift * (side === 1 ? -0.68 : 0.42);
  }
}
