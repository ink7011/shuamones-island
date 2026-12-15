import { cruise, sea, shipPoint, berth, storm, weather } from "./islandEvents";
import { emitter } from "./spatial";
import { player, lift, liftHeight } from "./vehicle";
import * as T from "three";
import { world } from "./clock";
import { edit } from "./film";
import { immersion } from "./light";

const smooth = T.MathUtils.smoothstep;
const lines = [7.9, 36.6, 47, 75, 141, 170, 2.1];
type Track = {
  source?: AudioBufferSourceNode;
  gain: GainNode;
  data?: AudioBuffer;
  loading?: boolean;
  revision?: number;
  start?: number;
};
export function filmSound(
  ctx: AudioContext,
  music: AudioNode,
  master: AudioNode,
  effects: AudioNode,
  noise: AudioBuffer,
  camera: T.Camera,
  scene: T.Scene,
  decode: (url: string) => Promise<AudioBuffer>,
) {
  let cut = edit.short;
  const tracks = new Map<string, Track>();
  const speech = ctx.createGain();
  speech.connect(master);
  const filter = ctx.createBiquadFilter();
  filter.frequency.value = 12500;
  filter.connect(music);
  function track(
    id: string,
    start: number,
    end: number,
    level: number,
    voice = false,
  ) {
    const t = edit.t;
    let a = tracks.get(id);
    if (t >= end && a?.source) {
      a.source.stop();
      a.source.disconnect();
      a.source = undefined;
    }
    if (t < start - 6 || t >= end) return;
    if (!a) {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(voice ? speech : filter);
      tracks.set(id, (a = { gain, loading: true }));
      const current = a;
      decode(
        (edit.short ? "reel/" : "film/") + id + (voice ? ".wav" : ".m4a"),
      )
        .then((buf) => {
          current.data = buf;
        })
        .catch((e) => console.error("Film sound", id, e))
        .finally(() => (current.loading = false));
    }
    if (!a.data || t < start || t >= end) return;
    const offset = t - start;
    if (voice && offset >= a.data.duration) return;
    if (!a.source || a.revision !== edit.revision || a.start !== start) {
      a.source?.stop();
      const src = ctx.createBufferSource();
      src.buffer = a.data;
      src.loop = !voice;
      src.playbackRate.value = edit.speed;
      src.connect(a.gain);
      src.start(0, offset % a.data.duration);
      a.source = src;
      a.revision = edit.revision;
      a.start = start;
    }
    a.gain.gain.setTargetAtTime(level, ctx.currentTime, voice ? 0.018 : 0.13);
  }
  function spatial(ref: number) {
    const n = emitter(ctx);
    n.refDistance = ref;
    n.connect(effects);
    return n;
  }
  const vehicle = spatial(6),
    rail = spatial(24);
  const hoist = spatial(10);
  position(hoist, new T.Vector3(209, 6, 315));
  function position(n: PannerNode, p: T.Vector3) {
    n.positionX.value = p.x;
    n.positionY.value = p.y;
    n.positionZ.value = p.z;
  }
  const cab = ctx.createBiquadFilter();
  cab.type = "lowpass";
  cab.connect(vehicle);
  function layer(target: AudioNode, f: number, wave?: OscillatorType) {
    const gain = ctx.createGain(),
      band = ctx.createBiquadFilter();
    gain.gain.value = 0;
    gain.connect(target);
    band.type = "bandpass";
    band.frequency.value = f;
    band.connect(gain);
    const source = wave ? ctx.createOscillator() : ctx.createBufferSource();
    if (source instanceof OscillatorNode) {
      source.type = wave!;
      source.frequency.value = f;
      source.connect(gain);
    } else {
      source.loop = true;
      source.buffer = noise;
      source.connect(band);
    }
    let active = false,
      prior = -1;
    return (v: number, hz = f) => {
      if (!active && v > 0) {
        source.start();
        active = true;
      }
      if (!active) return;
      if (v === 0 && prior === 0) return;
      prior = v;
      gain.gain.setTargetAtTime(v, ctx.currentTime, 0.055);
      const frequency =
        source instanceof OscillatorNode ? source.frequency : band.frequency;
      frequency.setTargetAtTime(hz, ctx.currentTime, 0.04);
    };
  }
  const hydraulic = layer(hoist, 188, "triangle"),
    lock = layer(hoist, 470),
    exhaust = layer(cab, 128),
    third = layer(cab, 370, "triangle");
  const motor = layer(cab, 86, "triangle"),
    harmonic = layer(cab, 172, "sine"),
    tyres = layer(cab, 780),
    wind = layer(cab, 410),
    rain = layer(vehicle, 3300),
    wiper = layer(vehicle, 900),
    roof = layer(vehicle, 155, "triangle"),
    friction = layer(rail, 1380),
    rolling = layer(rail, 140);
  const turn = layer(hoist, 310),
    steel = layer(hoist, 66, "sine");
  const chamber = ctx.createDelay(),
    returnGain = ctx.createGain(),
    damp = ctx.createBiquadFilter();
  chamber.delayTime.value = 0.076;
  returnGain.gain.value = 0;
  damp.frequency.value = 1250;
  hoist.connect(chamber).connect(damp).connect(returnGain).connect(effects);
  returnGain.connect(chamber);
  const ship = spatial(11),
    stern = spatial(14);
  ship.rolloffFactor = 0.48;
  stern.rolloffFactor = 0.64;
  const diesel = layer(ship, 52, "triangle"),
    deckWind = layer(ship,630),
    wake = layer(stern, 312),
    slap = layer(ship, 960);
  const yz = new T.Vector3(),
    firing = layer(ship, 121, "triangle"),
    turbine = layer(ship, 420);
  let priorSpeed = 0,
    revs = 44,
    gear = 0,
    shift = -1,
    start = -1;
  let last = -1,
    travel = lift.progress,
    clank = -1,
    moving = false,
    distance = 0,
    revId = -1;

  return (bgm: boolean, dip: (seconds: number) => void) => {
    const t = edit.t,
      s = edit.short;
    const now = ctx.currentTime;
    if (now - last < 0.035) return;
    const dt = now - last;
    last = now;
    const p = camera.position;
    const rift = lift.progress,
      delta = Math.abs(rift - travel),
      run = delta > 0 && delta < 0.6 && revId === edit.revision;
    hoist.positionY.value = liftHeight();
    if (run !== moving) {
      clank = now;
      if (run) start = now;
      if (run && Math.hypot(p.x - 209, p.z - 315) < 30) dip(2);
    }
    moving = run;
    travel = rift;
    const spin = Math.sin(Math.PI * smooth(rift, 0.8, 4.6)),
      down = Math.sin(Math.PI * smooth(rift, 3, 7.7));
    hydraulic(
      run ? (0.039 + 0.029 * down) * smooth(now - start, 0, 0.32) : 0,
      65 + 23 * smooth(now - start, 0, 0.43) + 55 * down + 26 * spin,
    );
    turn(run ? 0.11 * spin : 0, 290 + spin * 110);
    steel(run ? 0.045 * down : 0, 61 + down * 13);
    lock(
      (run ? 0.16 : 0.28) * Math.exp(-19 * (now - clank)) +
        (!run ? 0.12 * Math.exp(-25 * Math.abs(now - clank - 0.17)) : 0),
      run ? 640 : 330,
    );
    returnGain.gain.setTargetAtTime(
      0.055 + 0.36 * (1 - smooth(p.y, 3, 6)),
      now,
      0.15,
    );
    // Navigation coordinates survive LOD swaps and culled meshes.
    yz.copy(sea);
    const sail = Math.min(1,Math.sqrt(cruise.speed / 16)),
      near = 1 - smooth(yz.distanceTo(p), 55, 215);
    if (sail > 0.1 && near > 0.6) dip(0.55);
    position(ship, yz);
    yz.copy(berth);
    yz.x -= 18;
    position(stern, shipPoint(yz));
    const rpm = 49 + 27*sail + 1.1*Math.sin(now*3)+3*Math.sin(now*.74);
    diesel(near * sail * 0.21, rpm);
    firing(near * sail * 0.145, rpm * 2.013);
    turbine(near * sail * 0.14, rpm * 5.1);
    deckWind(near*sail*(.16+.05*Math.sin(now*.85)),550+135*sail);
    wake(near * (0.055 + 0.61 * sail), 312 + 404*sail);
    slap(near * (0.023 + 0.018 * Math.sin(now * 1.31)));
    const dist = p.distanceTo(player.free ? player.car : edit.car);
    const radial =
      revId === edit.revision && dt < 0.16 ? (distance - dist) / dt : 0;
    revId = edit.revision;
    distance = dist;
    const approach = Math.abs(radial) < 48 ? radial : 0;
    const doppler = 1 + approach / 343;
    if (approach > 10 && dist < 22 && (player.driving || edit.drive)) dip(0.55);

    const enabled = world.film;
    for (const [id, a] of tracks) {
      if (
        cut !== s ||
        !enabled ||
        a.revision !== edit.revision ||
        (!bgm && !id.startsWith("line"))
      ) {
        if (a.source) {
          a.source.stop();
          a.source.disconnect();
          a.source = undefined;
        }
        if (cut !== s || !enabled) {
          a.gain.disconnect();
          tracks.delete(id);
        }
      } else a.gain.gain.setTargetAtTime(0, now, 0.1);
    }
    cut = s;
    if (enabled) {
      const u = immersion.value;
      filter.frequency.setTargetAtTime(12400 - 11300 * u, now, 0.18);
      let duck = 1;
      if (s)
        lines.forEach((at, i) => {
          const id = "line" + i,
            d = tracks.get(id)?.data?.duration || 9;
          track(id, at, at + d, 0.8, true);
          if (t > at - 0.5 && t < at + d + 0.25) duck = 0.43;
        });
      const b = s ? 59 : 178,
        c = s ? 108 : 389,
        end = s ? 175 : 600;
      const quiet = (lo: number, hi: number) =>
        1 - smooth(t, lo - 3, lo) * (1 - smooth(t, hi, hi + 3));
      const breath =
        quiet(s ? 16 : 143, s ? 25 : 155) * quiet(s ? 97 : 339, s ? 105 : 351);
      if (bgm) {
        track(
          "california",
          0,
          b + 5,
          0.68 *
            duck *
            breath *
            smooth(t, 2, 8) *
            (1 - smooth(t, b - 3, b + 5)),
        );
        track(
          "estate",
          b - 3,
          c + 6,
          0.72 *
            duck *
            breath *
            smooth(t, b - 3, b + 5) *
            (1 - smooth(t, c - 4, c + 6)),
        );
        track(
          "blue",
          c - 4,
          end,
          0.62 *
            duck *
            (1 - 0.3 * u) *
            smooth(t, c - 4, c + 6) *
            (1 - smooth(t, end - 6, end)) *
            (1 + 0.24 * smooth(t, end - 25, end - 12)),
        );
      }
    }
    if (player.free) {
      const active =
          player.phase === "GARAGE_RETURN_SEQUENCE" ? 0.36 : +player.driving,
        v = Math.abs(player.speed),
        r = player.roof,
        cabin = player.view === 2;
      position(vehicle, player.car);
      cab.frequency.setTargetAtTime(cabin ? 6700 - 5200 * r : 8400, now, 0.1);
      const acceleration = (v - priorSpeed) / dt;
      priorSpeed = v;
      if (gear < 3 && v > 10 + gear * 8) {
        gear++;
        shift = now;
      } else if (gear > 0 && v < 7 + (gear - 1) * 8) {
        gear--;
        shift = now;
      }
      const load = player.brake ? 0 : player.load,
        cut = 1 - 0.44 * (1 - smooth(now - shift, 0, 0.18));
      revs = T.MathUtils.damp(
        revs,
        43 +
          (v * 7.3) / (1 + 0.31 * gear) +
          12 * load +
          1.1 * Math.sin(now * 13) * Math.exp(-v),
        acceleration < 0 ? 6 : 11,
        dt,
      );
      const hz = revs * doppler;
      const coast = +(acceleration < -0.5 && v > 4);

      motor(active * (0.034 + 0.046 * load) * cut, hz);
      exhaust(
        active *
          (0.028 + v * 0.0025 + 0.026 * coast * (1 + 0.5 * Math.sin(now * 29))),
        hz * 1.5,
      );
      third(active * (0.007 + 0.023 * load) * cut, hz * 3.013);
      harmonic(active * (0.015 + 0.012 * load), hz * 2);
      tyres(
        active *
          Math.min(
            0.15,
            v * (0.0045 + 0.003 * storm.value) +
              (player.brake && v > 1 ? 0.065 : 0),
          ),
        player.brake ? 1200 : 680,
      );
      wind(active * v * 0.007 * (cabin ? 1 - 0.83 * r : 1));
      roof(0.058 * Math.sin(Math.PI * r), 146 + 35 * r);

      friction(0);
      rolling(0);
      const wet = storm.value * active * r;
      rain(wet * (cabin ? 0.126 : 0.055), cabin ? 1630 : 3100);
      wiper(
        wet * 0.16 * Math.abs(Math.cos(weather.clock * 5)) ** 6,
        840 + 270 * Math.sin(weather.clock * 5),
      );
      return;
    }
    const x = edit.drive ? 1 : 0,
      r = edit.roof;
    position(vehicle, edit.car);
    position(rail, edit.train);
    const closed = edit.drive && r > 0.98 && (!s || t >= 53);
    cab.frequency.setTargetAtTime(closed ? 1500 : 7400, now, 0.12);
    const phase = (t - 36) / 25,
      rev = 1 - 0.276 * Math.cos(phase * 2 * Math.PI);
    const gears = t < 41 ? 1 : t < 47 ? 0.79 : 0.623;
    const load =
      0.72 +
      0.28 * smooth(Math.min(Math.abs(t - 41), Math.abs(t - 47)), 0, 0.42);
    const hz =
      doppler *
      (s
        ? rev * 133 * gears + 2 * Math.sin(24 * t)
        : 76 + 24 * Math.sin(t * 1.22) + 7 * Math.sin(t * 0.4));
    motor(x * (s ? 0.114 * load : 0.071), hz);
    exhaust(s ? x * 0.182 * load : 0, hz * 1.51);
    third(s ? x * 0.039 * load : 0, hz * 3.014);
    harmonic(x * 0.033, hz * 2);
    tyres(x * 0.13);
    wind(x * (0.31 - 0.26 * r));
    rain(edit.rain * (closed ? 0.135 : 0.18), closed ? 1800 : 3400);
    wiper(
      edit.rain * +closed * 0.2 * Math.pow(Math.abs(Math.cos(t * 5)), 6),
      730 + 340 * Math.sin(5 * t),
    );
    roof(0.058 * Math.sin(Math.PI * r), 146 + 35 * r);
    const passing = enabled && (s ? t >= 28 && t < 36 : t > 90 && t < 123);
    friction(passing ? 0.22 : 0, 1420 + 250 * Math.sin(t * 4));
    rolling(passing ? 0.56 : 0);
  };
}
