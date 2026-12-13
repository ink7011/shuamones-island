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
) {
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
    if (t < start - 6 || t >= end + 1) return;
    if (!a) {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(voice ? speech : filter);
      tracks.set(id, (a = { gain, loading: true }));
      const current = a;
      fetch((edit.short ? "reel/" : "film/") + id + (voice ? ".wav" : ".m4a"))
        .then((r) => {
          if (!r.ok) throw Error(id);
          return r.arrayBuffer();
        })
        .then((d) => ctx.decodeAudioData(d))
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
    const n = ctx.createPanner();
    n.panningModel = "HRTF";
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
    let active = false;
    return (v: number, hz = f) => {
      if (!active && v > 0) {
        source.start();
        active = true;
      }
      if (!active) return;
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
  let last = -1;
  return (bgm: boolean) => {
    const t = edit.t,
      s = edit.short;
    const now = ctx.currentTime;
    if (now - last < 0.035) return;
    last = now;
    const enabled = world.film;
    for (const [id, a] of tracks) {
      if (
        !enabled ||
        a.revision !== edit.revision ||
        (!bgm && !id.startsWith("line"))
      ) {
        if (a.source) {
          a.source.stop();
          a.source.disconnect();
          a.source = undefined;
        }
        if (!enabled) {
          a.gain.disconnect();
          tracks.delete(id);
        }
      } else a.gain.gain.setTargetAtTime(0, now, 0.1);
    }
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
    const x = edit.drive ? 1 : 0,
      r = edit.roof;
    position(vehicle, edit.car);
    position(rail, edit.train);
    cab.frequency.setTargetAtTime(6900 - 5800 * r, now, 0.12);
    const phase = (t - 36) / 25,
      rev = 1 - 0.276 * Math.cos(phase * 2 * Math.PI);
    const gears = t < 41 ? 1 : t < 47 ? 0.79 : 0.623;
    const load =
      0.72 +
      0.28 * smooth(Math.min(Math.abs(t - 41), Math.abs(t - 47)), 0, 0.42);
    const hz = s
      ? rev * 133 * gears + 2 * Math.sin(24 * t)
      : 76 + 24 * Math.sin(t * 1.22) + 7 * Math.sin(t * 0.4);
    motor(x * (s ? 0.114 * load : 0.071), hz);
    exhaust(s ? x * 0.182 * load : 0, hz * 1.51);
    third(s ? x * 0.039 * load : 0, hz * 3.014);
    hydraulic(
      s ? 0.076 * smooth(t, 65, 66) * (1 - smooth(t, 72, 74)) : 0,
      124 + 33 * Math.sin(t * 1.7),
    );
    lock(s ? 0.29 * Math.exp(-(((t - 66) * 8) ** 2)) : 0);
    harmonic(x * 0.033, hz * 2);
    tyres(x * 0.13);
    wind(x * (0.31 - 0.26 * r));
    rain(edit.rain * (0.04 + 0.17 * r));
    wiper(
      edit.rain * r * 0.2 * Math.pow(Math.abs(Math.cos(t * 5)), 6),
      730 + 340 * Math.sin(5 * t),
    );
    roof(0.058 * Math.sin(Math.PI * r), 146 + 35 * r);
    const passing = enabled && (s ? t >= 28 && t < 36 : t > 90 && t < 123);
    friction(passing ? 0.22 : 0, 1420 + 250 * Math.sin(t * 4));
    rolling(passing ? 0.56 : 0);
  };
}
