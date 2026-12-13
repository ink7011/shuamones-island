import * as T from "three";

// Local +Z is the bill. Each wing has a shoulder and a folding wrist.
export function makeBird() {
  const root = new T.Group(),
    sphere = new T.SphereGeometry(1, 16, 10);
  root.name = "Reef sunbird";
  const colors = [0x093550, 0x008e99, 0x26daca, 0xffab27, 0xfff2cc, 0x102032];
  const mats = colors.map((color) => new T.MeshStandardMaterial({ color }));
  function plume(
    parent: T.Group,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
  ) {
    const m = new T.Mesh(sphere, mats[c]);
    m.scale.set(w, h, l);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  plume(root, 1, 0, 0, 0, 0.155, 0.15, 0.39);
  plume(root, 3, 0, -0.055, 0.08, 0.14, 0.12, 0.3);
  plume(root, 2, 0, 0.11, 0.26, 0.14, 0.14, 0.16);

  // Taper toward the bill and outer flight feathers. Keep the existing rig.
  function shape(axis: "x" | "z", side: number, bill = false) {
    const g = sphere.clone(),
      v = g.attributes.position;
    for (let i = 0; i < v.count; i++) {
      let x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i);
      const u = (1 + side * (axis === "x" ? x : z)) * 0.5;
      const q = bill ? 1.45 - 1.39 * u : 1.32 - 0.91 * u;
      if (axis === "x") z = z * q - 0.66 * u * u;
      else x = x * q + 0.18 * u * u;
      y = y * q - (bill ? 0.42 : 0.34) * u * u;
      v.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  }
  const beak = plume(root, 3, 0, 0.09, 0.437, 0.056, 0.047, 0.15);
  beak.geometry = shape("z", 1, true);
  beak.rotation.x = 0.09;
  const rectrix = shape("z", -1);
  const joints: { arm: T.Group; hand: T.Group; side: number }[] = [];
  for (const side of [-1, 1]) {
    plume(root, 4, 0.117 * side, 0.135, 0.3, 0.026, 0.041, 0.045);
    plume(root, 5, 0.138 * side, 0.14, 0.31, 0.012, 0.024, 0.022);
    const primary = shape("x", side);
    plume(root, 4, side * 0.145, 0.15, 0.319, 0.006, 0.006, 0.006);
    for (let k = 0; k < 3; k++) {
      const tail = plume(
        root,
        k,
        0.05 * side,
        0.025,
        -0.46,
        0.058,
        0.028,
        0.22 + k * 0.055,
      );
      tail.rotation.y = -side * (0.36 - k * 0.15);
      tail.geometry = rectrix;
    }
    const arm = new T.Group(),
      hand = new T.Group();
    arm.position.set(0.09 * side, 0.055, 0.055);
    hand.position.set(0.41 * side, 0, 0.04);
    root.add(arm);
    arm.add(hand);
    joints.push({ arm, hand, side });
    plume(arm, 1, 0.22 * side, 0, 0, 0.28, 0.062, 0.185);
    for (let i = 0; i < 8; i++) {
      plume(
        arm,
        i < 5 ? 0 : 1,
        side * (0.07 + i * 0.05),
        -0.016,
        -0.135,
        0.052,
        0.022,
        0.18 - i * 0.006,
      ).rotation.y = -side * 0.28;
      const feather = plume(
        hand,
        i < 2 ? 2 : i === 2 ? 3 : 0,
        side * (0.31 - i * 0.033),
        -0.008 * i,
        -0.04 - i * 0.036,
        0.35 - i * 0.018,
        0.024,
        0.059,
      );
      feather.geometry = primary;
      feather.rotation.y = side * (0.1 + i * 0.101);
    }
    plume(arm, 2, 0.23 * side, 0.041, 0.053, 0.27, 0.033, 0.088);
    plume(hand, 1, 0.16 * side, 0.016, 0, 0.22, 0.04, 0.099);
  }
  return {
    root,
    flap(t: number) {
      const phase =
          t * 15 + 1.04 * Math.sin(1.83 * t) + 0.31 * Math.sin(t * 4.21),
        beat =
          0.024 +
          0.976 *
            T.MathUtils.smoothstep(
              Math.sin(t * 1.32 + 0.87 * Math.sin(0.51 * t)),
              -0.72,
              0.18,
            );
      for (const { arm, hand, side } of joints) {
        arm.rotation.z = side * (0.14 + 0.56 * beat * Math.sin(phase));
        hand.rotation.y =
          side *
          (0.07 * Math.sin(0.87 * t) + 0.16 * beat * Math.cos(phase - 0.44));
        hand.rotation.x = 0.16 * beat * Math.sin(phase - 0.47);
        hand.rotation.z = side * (-0.13 + 0.38 * beat * Math.sin(phase - 1.1));
      }
    },
  };
}
