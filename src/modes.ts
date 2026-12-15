import { debut } from "./debut";
import { original } from "./locale";
import { field } from "./field";
import { audioManager } from "./audio";
import { direct, edit, beats } from "./film";
import { lift } from "./motor";
import { acts, titles } from "./cinema";
import { fireworks } from "./fireworks";
import { freeClock, world, daylight } from "./clock";
import * as T from "three";
import { flight, stops } from "./tour";
import type { createControls } from "./controls";
const el = (id: string) => document.getElementById(id)!;
// Knot passage times in quick-tour seconds, shared by both speeds.
const times = [
  0, 4, 6, 9, 12, 15, 18, 21, 23, 25, 28, 31, 33, 36, 38, 41, 45, 49, 52, 55,
  59, 63, 66, 69, 72, 75, 78, 81, 84,
];
export function modes(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  controls: ReturnType<typeof createControls>,
  preset: (i: number) => void,
) {
  const { bird, pose, shore, flap } = flight(scene, camera);
  const abort = new AbortController();
  const sound = audioManager(
    camera,
    abort.signal,
    scene,
    bird,
    controls.obstructed,
  );
  const book = field(scene, camera, abort.signal, controls, sound.cue);
  controls.onGuide(() => book.open());
  const display = fireworks(scene, camera, abort.signal, sound.burst);
  const on = (id: string, fn: () => void) =>
    el(id).addEventListener("click", fn, { signal: abort.signal });
  let mode = "menu",
    clock = 0,
    rate = 1,
    running = false,
    index = -1;
  const saved = camera.clone();
  let hasSaved = false,
    lastMinute = -1,
    previewBlend = 0;
  const watch = document.querySelector("time")!;
  let savedLabel = "";
  let savedLift = 0;
  const timeline = el("seek") as HTMLInputElement;
  function show(name: string) {
    book.reset();
    clearTimeout(idle);
    document.body.classList.remove("watching");
    if (world.film) lift.progress = savedLift;
    edit.short = false;
    edit.drive = false;
    edit.roof = edit.rain = 0;
    edit.speed = 1;
    edit.revision++;
    camera.fov = 63;
    camera.updateProjectionMatrix();
    document.body.removeAttribute("data-film");

    if (mode === "free") {
      saved.copy(camera);
      hasSaved = true;
      savedLabel = original(document.querySelector("strong")!);
    }
    freeClock.paused = name !== "free";
    edit.revision++;
    display.restart();
    world.film = false;
    world.seconds = 0;
    index = -1;
    bird.scale.setScalar(1);

    mode = document.body.dataset.mode = name;
    controls.enable(name === "free");
    el("menu").hidden = name !== "menu";
    el("flight").hidden = !(bird.visible = name === "tour");
    if (name === "free" && hasSaved) {
      camera.position.copy(saved.position);
      camera.quaternion.copy(saved.quaternion);
      camera.fov = saved.fov;
      camera.updateProjectionMatrix();
      document.querySelector("strong")!.textContent = savedLabel;
    } else if (name !== "menu") preset(2);
    if (name === "menu") {
      camera.position.set(139, 49, 512);
      camera.lookAt(26, 10, 359);
      el("choices").hidden = false;

    }
  }
  const duration = () => (world.film ? (edit.short ? 175 : 600) : 84);
  function draw() {
    if (world.film) {
      if (!edit.short && (clock < 196 || clock >= 207)) lift.progress = 0;
      const next = direct(clock, camera, bird, flap);
      timeline.value = String(clock);
      el("counter").textContent = new Date(clock * 1000)
        .toISOString()
        .slice(14, 19);
      if (next !== index) {
        index = next;
        el("flight").dataset.stop = "act-" + (next + 1);
        el("caption").textContent = titles[next];
      }
      (el("bar") as HTMLProgressElement).value = clock / duration();
      return;
    }
    const end = times.findIndex((v) => v > clock),
      i = end < 0 ? times.length - 2 : end - 1;
    const h = times[i + 1] - times[i],
      t = (clock - times[i]) / h;
    const a = i === 0 ? 0 : (2 * h) / (times[i + 1] - times[i - 1]);
    const b = i === times.length - 2 ? 0 : (2 * h) / (times[i + 2] - times[i]);
    const u = i + t * t * (3 - 2 * t) + t * (1 - t) * (a * (1 - t) - b * t);
    pose(u, clock / rate);
    const next = stops.findIndex(
      (s, k) => k === 7 || u < (s[2] + stops[k + 1][2]) / 2,
    );
    if (next !== index) {
      index = next;
      el("flight").dataset.stop = stops[index][0];
      el("caption").textContent = stops[index][1];
    }
    (el("bar") as HTMLProgressElement).value = clock / 84;
  }
  let idle = 0;
  function reveal() {
    document.body.classList.remove("watching");
    clearTimeout(idle);
    if (world.film && running)
      idle = window.setTimeout(
        () => document.body.classList.add("watching"),
        2200,
      );
  }
  window.addEventListener("pointermove", reveal, { signal: abort.signal });
  window.addEventListener("keydown", reveal, { signal: abort.signal });
  function play(value: boolean) {
    running = value;
    reveal();
    el("play").textContent = running
      ? "Pause"
      : clock === duration()
        ? "Replay"
        : clock
          ? "Resume"
          : "Play";
  }
  function seek(k: number) {
    edit.revision++;
    if (edit.short) {
      clock = beats[Math.min(k, beats.length - 1)];
      draw();
      if (clock === 175) play(false);
      return;
    }
    clock = world.film
      ? acts[Math.min(acts.length - 1, k)]
      : times[stops[k][2]];
    draw();
    if (clock === duration()) play(false);
  }
  function start(full: boolean, film = false, short = false) {
    show("tour");
    savedLift = lift.progress;
    world.film = film;
    edit.short = short;
    if (film) document.body.dataset.film = "landscape";
    timeline.max = String(duration());
    el("rate").textContent = "1×";
    rate = full ? 84 / 180 : 1;
    clock = 0;
    draw();
    play(false);
  }
  on("free", () => show("free"));
  // Official film entry: play the video when it ships with the build,
  // otherwise fall back to the ten-minute in-engine cinematic tour.
  const officialFilm = debut(abort.signal);
  const hasFilm = (r: Response) =>
    r.ok && (r.headers.get("content-type") ?? "").startsWith("video/");
  on("tour", () =>
    fetch("film384/Island.mp4", { method: "HEAD" }).then(
      (r) => (hasFilm(r) ? officialFilm() : start(false, true)),
      () => start(false, true),
    ),
  );
  for (const id of ["exit", "menuButton"]) on(id, () => show("menu"));
  timeline.addEventListener(
    "input",
    () => {
      edit.revision++;
      clock = Number(timeline.value);
      draw();
      if (clock === duration()) play(false);
    },
    { signal: abort.signal },
  );
  on("rate", () => {
    edit.speed = edit.speed === 4 ? 1 : edit.speed * 2;
    rate = edit.speed;
    edit.revision++;
    el("rate").textContent = rate + "×";
  });
  on("play", () => {
    if (clock === duration()) {
      edit.revision++;
      display.restart();
      clock = 0;
      draw();
    }
    play(!running);
  });
  on("restart", () => {
    edit.revision++;
    display.restart();
    clock = 0;
    draw();
    play(true);
  });
  on("skip", () =>
    seek(
      edit.short
        ? beats.findIndex((v) => v > clock || v === 175)
        : Math.min(world.film ? acts.length - 1 : 7, index + 1),
    ),
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        mode === "tour" &&
        /^[1-8]$/.test(e.key) &&
        !e.metaKey &&
        !e.ctrlKey
      ) {
        seek(+e.key - 1);
        play(false);
      }
      if (document.querySelector("#debut[open]")) return;
      if (e.code === "Escape" && mode !== "free" && !e.repeat) show("menu");
    },
    { signal: abort.signal },
  );
  el("loading").hidden = true;
  show("menu");
  return {
    update(dt: number, elapsed: number) {
      freeClock.advance(elapsed);
      if (!world.film) {
        const h = freeClock.hour;
        const delta = world.preview ? ((world.preview - h + 36) % 24) - 12 : 0;
        previewBlend = T.MathUtils.damp(previewBlend, delta, 4, dt);
        daylight(
          mode === "free"
            ? (h + previewBlend + 24) % 24
            : mode === "tour"
              ? 8 + (clock / 84) * 10.1
              : 9,
        );
      }
      const minute = Math.floor(freeClock.seconds / 60);
      if (minute !== lastMinute) {
        lastMinute = minute;
        watch.textContent =
          String(Math.floor(minute / 60) % 24).padStart(2, "0") +
          ":" +
          String(minute % 60).padStart(2, "0");
        el("period").textContent =
          freeClock.period + " · Day " + (freeClock.day + 1);
      }
      if (mode === "free") {
        controls.update(dt);
        shore(dt);
      }
      if (mode === "tour" && running) {
        clock = Math.min(duration(), clock + elapsed * rate);
        draw();
        if (clock === duration()) play(false);
      }
      book.update(dt, mode, clock, edit.short);
      display.update(mode);
      sound.update();
    },
    capture: book.capture,
    get stopped() {
      return mode === "tour" && !running;
    },
    suspend: (value: boolean) =>
      sound.pause(value || (mode === "tour" && !running)),
    dispose: () => {
      sound.dispose();
      display.dispose();
      clearTimeout(idle);
      abort.abort();
    },
  };
}
