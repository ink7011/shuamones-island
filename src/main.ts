import { languages } from "./locale";
import { events, shipPoint } from "./islandEvents";
languages();
import { filmOverlay } from "./filmOverlay";
import { edit } from "./film";
import { ridge } from "./ridge";
import { motorCourt, galleryGround } from "./motor";
import { lounge } from "./lounge";
import { world, freeClock } from "./clock";
import {
  estate,
  villaViews,
  reserve,
  yachtViews,
} from "../world/regions/private-estate";
import { town, roomViews } from "./interiors";
import { Resources, Ownership } from "./resources";
import { architecture, loadDetails } from "./detail";
import { coast } from "./coast";
import { reef } from "./reef";
import { atmosphere, offshore } from "./ecology";
import { night } from "./light";
import { modes } from "./modes";
import { createControls } from "./controls";
import * as T from "three";
import { TerrainManager, height, level, radius, S, C } from "./terrain";
import { LightingManager, OceanManager, time, dusk } from "./light";
import { AssetManager, ChunkManager, VegetationManager } from "./assets";
import { EnvironmentManager } from "./environment";
const renderer = new T.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
});
document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.info.autoReset = false;
const camera = new T.PerspectiveCamera(63, 1, 0.15, 6500);
camera.rotation.order = "YXZ";
class PerformanceManager {
  short = false;
  aspect = 0;
  scale = 1;
  last = 0;
  frames = 0;
  resize() {
    this.short = edit.short;
    const aspect = world.film ? 16 / 9 : innerWidth / innerHeight;
    const w = Math.round(Math.min(innerWidth, innerHeight * aspect));
    camera.aspect = aspect;
    this.aspect = aspect;

    camera.updateProjectionMatrix();
    renderer.setPixelRatio(edit.short ? 1 : this.scale);
    renderer.setSize(w, Math.round(w / aspect));
  }
  sample(now: number) {
    if (!this.last) {
      this.last = now;
      return;
    }
    if (edit.short) return;
    this.frames++;
    if (now - this.last < 1100) return;
    const fps = (this.frames * 1000) / (now - this.last);
    const { calls, triangles } = renderer.info.render;
    document.body.dataset.stats = JSON.stringify({
      fps: +fps.toFixed(1),
      calls,
      triangles,
      scale: this.scale,
    });
    const next = T.MathUtils.clamp(
      this.scale + (fps < 42 ? -0.1 : fps > 57 ? 0.05 : 0),
      0.65,
      1,
    );
    if (next !== this.scale) {
      this.scale = next;
      this.resize();
    }
    this.frames = 0;
    this.last = now;
  }
}
const roadPoint = (t: number) =>
  [radius(t) * S(t), level(t) + 3, radius(t) * C(t)] as const;
const views: [string, ...number[]][] = [
  ["The island", 300, 678, 615, 0, 8, 0],
  ["Coral Street", -45, 8, 339, 10, 8, 332],
  ["White Sands", -166, 6, 420, -60, 4, 438],
  ["Coast Road", ...roadPoint(1.18), ...roadPoint(1.32)],
  ["Rainforest", 48, height(48, 157) + 9, 157, 16, 2, 144],
  ["Cascade Lagoon", 7, 6, 150, 0, 10, 102],
  ["South Harbour", 114, 10, 464, 83, 4, 417],
  ["West Ridge", -343, 117, 0, 360, 145, 90],
  ["Waterline", -140, 0, 390, -130, -0.4, 390],
  ["Coral Garden · 2 m", -140, -2, 410, -132, -2.9, 410],
  ["Reef Wall · 5 m", -140, -5, 429, -133, -5.6, 429],
  ["Blue Channel · 10 m", -140, -10, 454, -132, -10.6, 454],
  ["Outer Reef · 20 m", -140, -20, 489, -130, -20.9, 489],
  [
    "Frangipani Swing",
    -66.4,
    height(-66.4, 409) + 1.55,
    409,
    -67,
    height(-67, 416) + 2.46,
    416,
  ],
  ["Offshore · 14 m", -135, -14, 955, -135, -14, 923],
  ...roomViews,
  ...villaViews,
  ...yachtViews,
  ["Provence · X-01", 226.5, 7.58, 315.5, 222, 6.8, 319],
  ["Motor Gallery · M to operate lift", 209, 7.85, 315, 217, 7.45, 315],
  ["Private jetty", 216, 3, 414, 209, 1, 421],
  ["Private reef", 232, -4, 437, 235, -4, 439],
  ["Sunset Coaster", -127, 174, -172, -84, 145, -104],
  ["Estate swing", 229, 2.6, 382, 228, 2, 388],
];
function preset(i: number) {
  if (i === -1) {
    world.preview = world.preview ? 0 : night.value > 0.5 ? 12 : 21;
    document.getElementById("night")!.textContent = world.preview
      ? "Live · N"
      : "Preview · N";
    return;
  }
  const [label, x, y, z, a, b, c] = views[i];
  camera.position.set(x, y, z);
  if (i >= 32 && i < 38 && i !== 34) {
    shipPoint(camera.position);
    camera.lookAt(shipPoint(new T.Vector3(a, b, c)));
  } else camera.lookAt(a, b, c);

  document.querySelector("strong")!.textContent = label;
}
class WorldManager {
  scene = new T.Scene();
  lighting = new LightingManager(this.scene);
  chunks = new ChunkManager();
  perf = new PerformanceManager();
  async start() {
    const resources = new Resources(renderer),
      owners = new Ownership();
    const assets = new AssetManager(resources);
    const pack = loadDetails(resources);
    const [rock, env, mineral] = await Promise.all([
      assets.load("basalt"),
      resources.texture("coast-sky"),
      resources.texture("mineral"),
    ]);
    mineral.wrapS = mineral.wrapT = T.RepeatWrapping;
    new TerrainManager(this.scene, time, mineral, night);
    const ocean = new OceanManager(this.scene);
    camera.layers.enable(1);
    ocean.water.getReflectionCamera(camera).layers.set(0);
    this.chunks.reserve = (x, z) =>
      reserve(x, z) || (Math.abs(x + 90) < 27 && Math.abs(z + 100) < 15);
    new VegetationManager(this.chunks, rock);
    this.chunks.reserve = undefined;
    const privateEstate = estate(this.scene, assets, owners, env, mineral);
    const houses: T.BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) houses.push(await assets.load("town" + i));
    new EnvironmentManager(this.scene, this.chunks, rock, houses);
    this.chunks.flush(this.scene);
    architecture(
      this.scene,
      this.chunks.batches.map(([m]) => m),
      houses,
      rock,
      env,
      mineral,
    );
    const rooms = town(
      this.scene,
      owners,
      resources,
      this.chunks.batches.map(([m]) => m),
      houses,
      (root) => {
        // The ocean mirror and the display use different output programs.
        const target = renderer.getRenderTarget();
        try {
          void renderer.compileAsync(root, camera, this.scene);
          renderer.setRenderTarget(ocean.water.getRenderTarget());
          void renderer.compileAsync(root, camera, this.scene);
        } finally {
          renderer.setRenderTarget(target);
        }
      },
    );
    const motors = motorCourt(this.scene, assets, owners, env, rooms.walls);
    const court = lounge(this.scene, rooms.walls);
    offshore(this.scene);
    const air = atmosphere(this.scene, camera);
    const models = await pack;
    const shore = coast(this.scene, models, rock);
    let marine: ReturnType<typeof reef> | undefined,
      loading = false,
      disposed = false;
    let lastNear = -Infinity,
      retryAt = 0;
    const stream = (p: T.Vector3, dt: number) => {
      const near =
        (edit.short && edit.t > 101 && edit.t < 143) ||
        (world.film && world.seconds > 422 && world.seconds < 521) ||
        (p.y < 18 && p.z > 375 && p.z < 560 && Math.abs(p.x - 232) < 70) ||
        (p.y < 15 && p.z > 290 && Math.abs(p.x + 140) < 116);
      if (near) lastNear = time.value;
      if (!near && marine && time.value - lastNear > 1.1) {
        marine.dispose();
        marine = undefined;
        this.lighting.sun.shadow.needsUpdate = true;
      }
      if (near && !loading && !marine && time.value >= retryAt) {
        loading = true;
        Promise.all([
          loadDetails(resources, "marine"),
          loadDetails(resources, "hero/reef"),
        ])
          .then(([base, hero]) => ({ ...base, ...hero }))
          .then((models) => {
            if (disposed || time.value - lastNear > 1.1) {
              Object.values(models).forEach((g) => g.dispose());
              return;
            }
            marine = reef(this.scene, models, rock, owners);
            this.lighting.sun.shadow.needsUpdate = true;
          })
          .catch((e) => {
            retryAt = time.value + 10;
            console.error("Marine pack unavailable", e);
          })
          .finally(() => {
            loading = false;
          });
      }
      marine?.update(p, camera, dt);
    };
    preset(2);
    this.perf.resize();
    const obstacles = this.chunks.batches
      .map(([mesh]) => mesh)
      .filter((m) => m.geometry === rock);
    this.scene.traverse((o) => {
      if (o instanceof T.InstancedMesh && o.geometry === models.yacht)
        obstacles.push(o);
    });
    const controls = createControls(
      camera,
      renderer.domElement,
      preset,
      galleryGround,
      obstacles,
      rooms.walls,
    );
    const experience = modes(this.scene, camera, controls, preset);
    const ride = ridge(this.scene);
    const spillway = this.scene.getObjectByName("Cascade • permanent spillway");
    if (spillway) void renderer.compileAsync(spillway, camera, this.scene);
    const island = events(this.scene);
    const overlay = filmOverlay(this.scene);
    const releaseBase = owners.retain(this.scene);
    const resize = () => this.perf.resize();
    addEventListener("resize", resize);
    let prev = performance.now();
    let frozen = false;
    const freeze = () => {
      experience.suspend(true);
      frozen = true;
      freeClock.paused = true;
    };
    const resume = () => {
      frozen = false;
      resetTime();
    };
    document.addEventListener("freeze", freeze);
    const resetTime = () => {
      experience.suspend(document.hidden || controls.paused);
      prev = performance.now();
      freeClock.paused =
        frozen ||
        document.hidden ||
        controls.paused ||
        document.body.dataset.mode !== "free";
    };
    document.addEventListener("visibilitychange", resetTime);
    document.addEventListener("resume", resume);
    const screening = document.querySelector<HTMLDialogElement>("#debut")!;
    renderer.setAnimationLoop((now) => {
      const elapsed = now - prev > 1000 ? 0 : Math.max(0, (now - prev) * 0.001);
      const dt = Math.min(0.08, elapsed);
      prev = now;
      freeClock.paused =
        frozen ||
        document.hidden ||
        controls.paused ||
        document.body.dataset.mode !== "free";
      experience.suspend(screening.open || frozen || controls.paused || document.hidden);
      if (screening.open) return;
      if (frozen || controls.paused || document.hidden) return;
      time.value += dt;
      island.step(dt, document.body.dataset.mode === "free", camera);
      experience.update(dt, elapsed);
      (this.scene.fog as T.FogExp2).density = T.MathUtils.lerp(
        0.00125,
        0.00038,
        T.MathUtils.smoothstep(camera.position.y, 165, 410),
      );
      if (
        this.perf.short !== edit.short ||
        this.perf.aspect !== (world.film ? 16 / 9 : innerWidth / innerHeight)
      )
        this.perf.resize();
      overlay();
      this.lighting.update(camera.position);
      this.chunks.update(camera.position);
      air();
      ride(time.value, camera.position);
      shore(camera.position);
      court(camera.position);
      motors.update(camera, dt, document.body.dataset.mode === "free");
      stream(camera.position, experience.stopped ? 0 : dt);
      rooms.update(camera.position);
      privateEstate.update(camera.position);
      renderer.info.reset();
      renderer.render(this.scene, camera);
      experience.capture(renderer.domElement);
      this.perf.sample(now);
    });
    addEventListener("pagehide", (e) => {
      if (e.persisted) return;
      disposed = true;
      document.removeEventListener("freeze", freeze);
      document.removeEventListener("visibilitychange", resetTime);
      document.removeEventListener("resume", resume);
      experience.dispose();
      controls.dispose();
      removeEventListener("resize", resize);
      renderer.setAnimationLoop(null);
      marine?.dispose();
      island.dispose();
      motors.dispose();
      privateEstate.dispose();
      rooms.dispose();
      releaseBase();
      mineral.dispose();
      resources.dispose();
      ocean.depth.dispose();
      ocean.water.dispose();
      this.lighting.sun.shadow.dispose();
      renderer.dispose();
    });
  }
}
new WorldManager().start();
