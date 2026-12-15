import { localPoint } from "./islandEvents";
import { player, driver } from "./vehicle";
import { lift } from "./motor";
import { partition } from "./clearance";
import { estateBounds } from "../world/regions/private-estate/clearance";
import { guides, toggleGuide } from "./guides";
import * as T from "three";

const get = (id: string) => document.getElementById(id)!;
const clamp = T.MathUtils.clamp;
const storageKey = "island.controls.v1";
const movement = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyQ",
  "KeyE",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "ShiftLeft",
  "ShiftRight",
  "Space",
]);

export function createControls(
  camera: T.PerspectiveCamera,
  canvas: HTMLCanvasElement,
  preset: (i: number) => void,
  ground: (x: number, z: number, y: number) => number,
  obstacles: T.InstancedMesh[],
  walls: T.Box3[],
) {
  const abort = new AbortController(),
    options = { signal: abort.signal };
  const hud = get("hud"),
    panel = get("panel"),
    pad = get("pad"),
    resume = get("resume");
  const sensitivity = get("sensitivity") as HTMLInputElement;
  const invert = get("invert") as HTMLInputElement,
    enabled = get("enabled") as HTMLInputElement;
  let signature = 0;
  const keys = new Set<string>();
  let active = false,
    paused = false,
    drag:
      | {
          id: number;
          el: HTMLElement;
          x: number;
          y: number;
          startX: number;
          startY: number;
        }
      | undefined;
  let yaw = 0,
    pitch = 0,
    distance = 20,
    target = 20;
  const axis = new T.Vector3(),
    next = new T.Vector3();
  const boxes: T.Box3[] = walls,
    matrix = new T.Matrix4();
  for (const mesh of obstacles) {
    mesh.geometry.computeBoundingBox();
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      boxes.push(
        mesh.geometry
          .boundingBox!.clone()
          .applyMatrix4(matrix)
          .expandByScalar(0.35),
      );
    }
  }
  const hull: T.Box3[] = [];
  estateBounds(boxes, hull);
  const fixed = partition(boxes),
    mobile = partition(hull),
    start = new T.Vector3(),
    end = new T.Vector3();
  const blocked = (a: T.Vector3, b: T.Vector3) =>
    fixed(a, b) || mobile(localPoint(start.copy(a)), localPoint(end.copy(b)));
  const drive = driver(camera, blocked);
  let journal = () => {};
  const probe = new T.Vector3();
  function obstructed(a: T.Vector3, b: T.Vector3) {
    const n = Math.ceil(a.distanceTo(b) / 0.15);
    for (let i = 1; i < n; i++)
      if (blocked(a, probe.lerpVectors(a, b, i / n))) return true;
    return false;
  }
  window.addEventListener("pagehide", drive.save, options);
  function release() {
    if (!drag) return;
    const { id, el } = drag;
    drag = undefined;
    if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
    pad.firstElementChild!.removeAttribute("style");
  }
  function clear() {
    keys.clear();
    release();
    yaw = pitch = 0;
    target = distance;
  }
  function settings(save = false) {
    pad.hidden = !enabled.checked;
    get("value").textContent = sensitivity.valueAsNumber.toFixed(2) + "×";
    if (save)
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            speed: sensitivity.valueAsNumber,
            invert: invert.checked,
            pad: enabled.checked,
          }),
        );
      } catch {}
  }
  function defaults() {
    sensitivity.value = "1";
    invert.checked = false;
    enabled.checked = true;
  }
  defaults();
  try {
    const v = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (Number.isFinite(v.speed)) sensitivity.value = String(v.speed);
    invert.checked = v.invert === true;
    enabled.checked = v.pad !== false;
  } catch {}
  settings();
  panel.addEventListener("input", () => settings(true), options);
  const click = (id: string, fn: () => void) =>
    get(id).addEventListener(
      "click",
      () => {
        fn();
        if (!panel.hidden) return;
        canvas.focus({ preventScroll: true });
      },
      options,
    );
  function showPanel(open: boolean) {
    clear();
    panel.hidden = !open;
    get("settings").setAttribute("aria-expanded", String(open));
  }
  function pause() {
    showPanel(false);
    paused = !paused;
    hud.hidden = paused;
    resume.hidden = !paused;
    if (!paused) canvas.focus();
  }
  click("pause", pause);
  click("resume", pause);
  click("settings", () => showPanel(!!panel.hidden));
  click("reset", () => {
    defaults();
    settings(true);
    resetDistance();
  });
  // Store the actual dolly offset separately from keyboard travel.
  const offset = new T.Vector3();
  function resetDistance() {
    if (offset.lengthSq() < 1e-8) {
      distance = target = 20;
      return;
    }
    const sign = offset.length() > 17 ? -1 : 1;
    axis.copy(offset).normalize().multiplyScalar(sign);
    distance = 20 - sign * offset.length();
    target = 20;
  }
  function zoom(amount: number) {
    if (player.driving || !active || paused) return;
    camera.getWorldDirection(axis);
    target = clamp(target + amount, 3, 50);
  }
  click("in", () => zoom(-3));
  click("out", () => zoom(3));
  click("home", resetDistance);
  canvas.tabIndex = 0;
  canvas.style.outline = "none";
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (
        !active ||
        paused ||
        !panel.hidden ||
        !document.hasFocus() ||
        document.elementFromPoint(e.clientX, e.clientY) !== canvas
      )
        return;
      if (e.cancelable) e.preventDefault();
      if (gestureScale && e.ctrlKey) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      zoom(e.deltaY * unit * (e.ctrlKey ? 0.14 : 0.026));
    },
    { ...options, passive: false },
  );
  for (const el of [canvas, pad]) {
    el.addEventListener(
      "pointerdown",
      (e) => {
        if (
          player.driving ||
          !active ||
          paused ||
          drag ||
          e.button !== 0 ||
          !e.isPrimary
        )
          return;
        if (!panel.hidden) {
          showPanel(false);
          canvas.focus();
          return;
        }
        e.preventDefault();
        canvas.focus({ preventScroll: true });
        if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
        drag = {
          id: e.pointerId,
          el,
          x: e.clientX,
          y: e.clientY,
          startX: e.clientX,
          startY: e.clientY,
        };
      },
      options,
    );
    el.addEventListener(
      "pointermove",
      (e) => {
        if (!drag || drag.el !== el || drag.id !== e.pointerId) return;
        const scale = sensitivity.valueAsNumber * (el === pad ? 0.012 : 0.003);
        yaw -= (e.clientX - drag.x) * scale;
        pitch += (e.clientY - drag.y) * scale * (invert.checked ? 1 : -1);
        drag.x = e.clientX;
        drag.y = e.clientY;
        if (el === pad) {
          const x = drag.x - drag.startX,
            y = drag.y - drag.startY,
            k = Math.min(1, (el.clientWidth * 0.32) / Math.hypot(x, y));
          (pad.firstElementChild as HTMLElement).style.transform =
            "translate(" + x * k + "px," + y * k + "px)";
        }
      },
      options,
    );
    for (const name of [
      "pointerup",
      "pointercancel",
      "lostpointercapture",
    ] as const)
      el.addEventListener(
        name,
        (e) => {
          if (drag?.id === e.pointerId) release();
        },
        options,
      );
  }
  let gestureScale = 0;
  for (const name of ["gesturestart", "gesturechange", "gestureend"]) {
    canvas.addEventListener(
      name,
      (event) => {
        if (!active || paused || !panel.hidden) return;
        const scale = (event as Event & { scale: number }).scale;
        if (event.cancelable) event.preventDefault();
        if (name === "gesturechange" && gestureScale > 0 && scale > 0)
          zoom(18 * Math.log(gestureScale / scale));
        gestureScale = name === "gestureend" ? 0 : scale;
      },
      { ...options, passive: false },
    );
  }
  window.addEventListener("blur", clear, options);
  window.addEventListener("keyup", (e) => keys.delete(e.code), options);
  window.addEventListener(
    "keydown",
    (e) => {
      if (!active || e.metaKey || e.altKey || e.ctrlKey || e.defaultPrevented)
        return;
      if (document.querySelector("dialog[open]")) return;
      if (e.code === "Escape") {
        if (!e.repeat) {
          if (!panel.hidden) {
            showPanel(false);
            canvas.focus();
          } else pause();
        }
        return;
      }
      if (
        !active ||
        paused ||
        !panel.hidden ||
        !(e.target === document.body || e.target === canvas)
      )
        return;
      if (
        player.phase === "GARAGE_RETURN_SEQUENCE" ||
        player.phase === "VEHICLE_STORED"
      ) {
        e.preventDefault();
        return;
      }
      if (!e.repeat && e.code === "KeyJ") {
        journal();
        return;
      }
      if (
        player.driving &&
        ["KeyW", "KeyA", "KeyS", "KeyD", "Space"].includes(e.code)
      ) {
        keys.add(e.code);
        e.preventDefault();
        return;
      }
      if (!e.repeat && drive.key(e.code)) {
        e.preventDefault();
        if (e.code === "KeyE" || e.code === "KeyR") clear();
        distance = target = 20;
        offset.set(0, 0, 0);
        return;
      }
      if (
        player.driving ||
        (e.code === "KeyE" && e.repeat && !keys.has(e.code))
      )
        return;
      if (movement.has(e.code)) {
        e.preventDefault();
        keys.add(e.code);
        return;
      }
      if (e.repeat) return;
      if (e.code === "KeyB") visit(38 + (signature++ % 6));
      if (
        e.code === "KeyM" &&
        Math.hypot(camera.position.x - 209, camera.position.z - 315) < 12
      )
        if (player.stored) drive.recall();
        else if (Math.hypot(player.car.x - 209, player.car.z - 315) > 6)
          lift.open = !lift.open;
      if (e.code === "KeyY") visit(32 + (yachtIndex++ % 6));
      if (e.code === "KeyV") visit(21 + (villaIndex++ % 11));
      if (e.code === "KeyI") visit(15 + (roomIndex++ % 6));
      if (e.code === "KeyG") guide();
      if (e.code === "KeyR") visit(8 + (depthIndex++ % 5));
      if (e.code === "KeyF") visit(13);
      if (e.code === "KeyO") visit(14);
      if (e.code === "KeyN") preset(-1);
      if (e.code === "KeyH") hud.hidden = !hud.hidden;
      if (/^[1-8]$/.test(e.key)) {
        clear();
        preset(Number(e.key) - 1);
        distance = target = 20;
        offset.set(0, 0, 0);
      }
    },
    options,
  );
  let depthIndex = 0,
    roomIndex = 0,
    villaIndex = 0,
    yachtIndex = 0;
  function visit(i: number) {
    clear();
    if (player.driving) return;
    if (i === 38) {
      if (player.stored) {
        camera.position.set(212.45, 3.2, 309.74);
        camera.lookAt(213, 1.63, 315);
        document.querySelector("strong")!.textContent = "Motor Gallery";
        return;
      }
      camera.position.copy(player.car);
      camera.position.y += 1.85;
      camera.position.x += 4;
      camera.position.z -= 3;
      camera.lookAt(player.car.x, player.car.y + 0.72, player.car.z);
      document.querySelector("strong")!.textContent = "Provence · X-01";
    } else preset(i);
    distance = target = 20;
    offset.set(0, 0, 0);
  }
  function syncGuide() {
    get("guide").textContent = guides.enabled
      ? "Guide on · G"
      : "Guide off · G";
    get("guide").setAttribute("aria-pressed", String(guides.enabled));
  }
  function guide() {
    toggleGuide();
    syncGuide();
  }
  syncGuide();
  click("guide", guide);
  click("reef", () => visit(8 + (depthIndex++ % 5)));
  click("swing", () => visit(13));
  click("night", () => preset(-1));
  const down = (...codes: string[]) => +codes.some((c) => keys.has(c));
  const delta = new T.Vector3(),
    forward = new T.Vector3();
  function update(dt: number) {
    if ((get("journal") as HTMLDialogElement).open || drive.update(dt, keys))
      return;
    const f = 1 - Math.exp(-18 * dt);
    camera.rotation.y += yaw * f;
    camera.rotation.x = clamp(camera.rotation.x + pitch * f, -1.55, 1.55);
    yaw *= 1 - f;
    pitch *= 1 - f;
    delta
      .set(
        down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft"),
        0,
        down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp"),
      )
      .applyQuaternion(camera.quaternion);
    delta.y += down("KeyE", "Space") - down("KeyQ");
    delta
      .clampLength(0, 1)
      .multiplyScalar(
        dt *
          (down("ShiftLeft", "ShiftRight")
            ? 72
            : camera.position.y < 0
              ? 4
              : 22),
      );
    let d =
      Math.abs(target - distance) < 0.001
        ? target
        : T.MathUtils.lerp(distance, target, f);
    // Cap cumulative travel even after repeated turns.
    if (
      next
        .copy(offset)
        .addScaledVector(axis, distance - d)
        .lengthSq() > 900
    ) {
      const dot = axis.dot(offset);
      const extent = Math.sqrt(
        Math.max(0, dot * dot + 900 - offset.lengthSq()),
      );
      d = distance - clamp(distance - d, -dot - extent, -dot + extent);
      target = d;
    }
    if (delta.lengthSq() === 0 && d === distance) return;
    // Sweep short segments so a large wheel delta cannot jump through a building.
    forward.copy(delta).addScaledVector(axis, distance - d);
    const steps = Math.max(1, Math.ceil(forward.length() / 0.105));
    forward.divideScalar(steps);
    for (let i = 0; i < steps; i++) {
      next.copy(camera.position).add(forward);
      next.y = Math.max(
        next.y,
        ground(next.x, next.z, camera.position.y) + 0.55,
        -36,
      );
      if (
        blocked(camera.position, next) ||
        (Math.abs(next.y - player.car.y - 0.65) < 0.76 &&
          Math.abs(
            (next.x - player.car.x) * Math.cos(player.yaw) -
              (next.z - player.car.z) * Math.sin(player.yaw),
          ) < 2.43 &&
          Math.abs(
            (next.x - player.car.x) * Math.sin(player.yaw) +
              (next.z - player.car.z) * Math.cos(player.yaw),
          ) < 1.12)
      ) {
        target = distance;
        break;
      }
      camera.position.copy(next);
      const change = (d - distance) / (steps - i);
      offset.addScaledVector(axis, -change);
      distance += change;
    }
  }
  return {
    update,
    visit,
    clear,
    obstructed,
    onGuide(fn: () => void) {
      journal = fn;
    },
    enable(value: boolean) {
      if (active) drive.save();
      player.free = active = value;
      drive.sync();
      showPanel(false);
      paused = false;
      gestureScale = 0;
      resume.hidden = true;
      hud.hidden = !value;
      distance = target = 20;
      offset.set(0, 0, 0);
      if (value) canvas.focus({ preventScroll: true });
    },
    get paused() {
      return paused;
    },
    dispose() {
      clear();
      abort.abort();
    },
  };
}
