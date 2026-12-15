import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { writeText } from "./locale";
import * as T from "three";
import { player } from "./vehicle";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const stylus = new T.Vector3(218, 8.47, 345);
export function loungeDeck(
  scene: T.Scene,
  camera: T.Camera,
  signal: AbortSignal,
  blocked: (a: T.Vector3, b: T.Vector3) => boolean,
) {
  const root = new T.Group(),
    disc = new T.Group(),
    arm = new T.Group();
  root.name = "Salon turntable";
  disc.name = "Vinyl";
  arm.name = "Tonearm";
  root.position.copy(stylus);
  scene.add(root);
  const finish = (color: number, metalness = 0) =>
    new T.MeshStandardMaterial({ color, metalness, roughness: 0.37 });
  const oak = finish(0x764027),
    gold = finish(0xd4ac70, 0.6),
    ink = finish(0x171819, 0.16),
    paper = finish(0xf4e3bc);
  function part(
    parent: T.Object3D,
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const o = new T.Mesh(g, m);
    parent.add(o);
    o.position.set(x, y, z);
    o.layers.set(1);
    return o;
  }
  const box = (
    p: T.Object3D,
    w: number,
    h: number,
    d: number,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) => part(p, new RoundedBoxGeometry(w, h, d, 2, 0.008), m, x, y, z);
  const round = (
    p: T.Object3D,
    r: number,
    h: number,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) => part(p, new T.CylinderGeometry(r, r, h, 48), m, x, y, z);
  box(root, 1.32, 0.33, 0.54, oak, 0, -0.29, 0);
  for (const i of [-1, 1]) {
    for (const j of [-1, 1])
      round(root, 0.021, 0.465, gold, i * 0.58, -0.6875, j * 0.21);
    box(root, 0.34, 0.28, 0.018, ink, i * 0.456, -0.29, 0.274);
    round(root, 0.051, 0.018, gold, i * 0.456, -0.27, 0.29).rotation.x =
      Math.PI / 2;
  }
  round(root, 0.169, 0.033, gold, -0.054, -0.0225, 0);
  root.add(disc, arm);
  disc.position.x = -0.054;
  // Metric platter, etched grooves and eccentric gold label mark.
  const grooves = new T.MeshStandardMaterial({
    color: 0x17191e,
    roughness: 0.35,
    metalness: 0.24,
  });
  grooves.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 grooveP;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ngrooveP=position;",
      );
    s.fragmentShader =
      "varying vec3 grooveP;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
      float r=length(grooveP.xz);
      float fine=(1.-smoothstep(.0002,.0011,fwidth(r)))*sin(r*5300.);
      roughnessFactor=clamp(.36+.1*fine+.065*sin(r*313.),.16,.61);`,
      );
  };
  round(disc, 0.154, 0.0058, grooves, 0, 0, 0);
  const grain = new T.MeshStandardMaterial({
    color: 0x784429,
    roughness: 0.46,
  });
  grain.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 board;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nboard=position;",
      );
    s.fragmentShader =
      "varying vec3 board;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
   float b=board.y+board.z+.006*sin(11.*board.x+board.z);
   diffuseColor.rgb*=1.+.096*sin(260.*b+sin(119.*b))+.052*sin(701.*b);`,
      );
  };
  box(root, 0.57, 0.07, 0.43, grain, 0, -0.085, 0);
  box(root, 0.55, 0.006, 0.414, gold, 0, -0.049, 0);
  box(root, 0.556, 0.008, 0.419, ink, 0, -0.044, 0);
  round(root, 0.166, 0.006, ink, -0.054, -0.006, 0);
  round(root, 0.022, 0.016, gold, -0.244, -0.033, 0.161);
  round(root, 0.017, 0.003, ink, -0.244, -0.023, 0.161);
  for (let i = 0; i < 3; i++)
    round(root, 0.004, 0.004, paper, 0.206 + i * 0.019, -0.039, 0.164);
  round(root, 0.032, 0.008, ink, 0.177, -0.033, -0.12);
  round(root, 0.017, 0.011, ink, 0.177, 0.029, -0.12);
  round(arm, 0.016, 0.04, ink, 0, 0, -0.046).rotation.x = Math.PI / 2;
  round(arm, 0.017, 0.004, gold, 0, 0, -0.064).rotation.x = Math.PI / 2;
  round(arm, 0.004, 0.204, gold, 0, 0, 0.084).rotation.x = Math.PI / 2;
  box(arm, 0.018, 0.012, 0.033, ink, 0, -0.006, 0.18);
  box(arm, 0.012, 0.009, 0.018, gold, 0, -0.016, 0.185);
  round(arm, 0.0013, 0.008, paper, 0, -0.024, 0.19);
  box(arm, 0.036, 0.002, 0.005, gold, 0.015, 0.001, 0.182);

  round(disc, 0.052, 0.002, paper, 0, 0.0046, 0);
  round(disc, 0.009, 0.002, oak, 0.026, 0.006, 0);
  round(disc, 0.004, 0.014, gold, 0, 0.01, 0);
  round(root, 0.026, 0.069, gold, 0.177, -0.007, -0.12);
  arm.position.set(0.177, 0.031, -0.12);
  new GLTFLoader().load("hero/Phono.glb",({scene: trim})=>{
    trim.traverse(o=>{
      o.layers.set(1);
      if(o instanceof T.Mesh && signal.aborted){o.geometry.dispose();o.material.dispose()}
    });
    if (!signal.aborted) root.add(trim);
  });
  const prompt = document.createElement("div");
  prompt.id = "recordCue";
  prompt.hidden = true;
  document.getElementById("hud")!.append(prompt);
  let near = false,
    playing = false,
    angle = 0,
    last = 0,
    error = false;
  function toggle(e: KeyboardEvent) {
    if (
      e.code !== "KeyE" ||
      camera.position.distanceTo(stylus) > 3.7 ||
      !near ||
      !player.free ||
      player.driving ||
      e.altKey ||
      e.metaKey ||
      document.querySelector("dialog[open],#panel:not([hidden])") ||
      document.getElementById("hud")!.hidden
    )
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) {
      playing = !playing;
      error = false;
    }
  }
  window.addEventListener("keydown", toggle, { capture: true, signal });
  signal.addEventListener("abort", () => {
    prompt.remove();
    root.removeFromParent();
    root.traverse((o) => {
      if (o instanceof T.Mesh) {o.geometry.dispose();o.material.dispose()}
    });
    for (const m of [oak, gold, ink, paper, grain, grooves]) m.dispose();
  });
  return {
    fail() {
      playing = false;
      error = true;
    },
    update(now: number) {
      const distance = camera.position.distanceTo(stylus);
      root.visible = distance < 35;
      near =
        player.free &&
        !player.driving &&
        distance < 3.7 &&
        !blocked(camera.position, stylus);
      prompt.hidden = !near;
      const text = error
        ? "E · Retry record"
        : playing
          ? "E · Pause record"
          : "E · Play Golden Estate";
      if (near) writeText(prompt, text);
      const dt = Math.min(0.1, now - last);
      last = now;
      if (!player.free) playing = false;
      angle = T.MathUtils.clamp(angle + dt * (playing ? 1 : -1) * 1.35, 0, 1);
      arm.rotation.order = "YXZ";
      arm.rotation.y = -0.595 * T.MathUtils.smoothstep(angle, 0, 0.68);
      arm.rotation.x = -0.17 * (1 - T.MathUtils.smoothstep(angle, 0.68, 1));
      if (playing)
        disc.rotation.y -= dt * 3.49 * T.MathUtils.smoothstep(angle, 0, 0.5);
      return { playing, contact: angle === 1 && playing, angle, distance };
    },
  };
}
