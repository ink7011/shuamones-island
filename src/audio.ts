import { edit } from "./film";
import { filmSound } from "./filmSound";
import { pit } from "./lounge";
import * as T from "three";
import { world } from "./clock";
import { immersion } from "./light";

// "Trade Wind Letters" — original sixteen-bar score in D, 78 bpm.
// Bass, then four open chord tones. The last eight bars answer the first.
const chords = [
  [38, 57, 61, 66, 76],
  [37, 57, 61, 64, 71],
  [35, 54, 57, 62, 69],
  [33, 52, 57, 62, 66],
  [31, 55, 59, 62, 69],
  [42, 57, 62, 66, 69],
  [40, 55, 59, 62, 66],
  [33, 55, 61, 64, 71],
  [38, 54, 61, 64, 69],
  [42, 54, 57, 61, 68],
  [43, 55, 59, 62, 66],
  [45, 57, 62, 64, 71],
  [35, 54, 57, 62, 66],
  [40, 55, 59, 64, 71],
  [33, 55, 61, 64, 69],
  [38, 57, 62, 66, 76],
];
const melody = [
  [78, 0, 76, 73],
  [0, 71, 73, 0],
  [74, 78, 81, 0],
  [76, 0, 0, 0],
  [71, 74, 0, 78],
  [76, 74, 69, 0],
  [71, 0, 69, 66],
  [64, 0, 0, 0],
  [0, 69, 73, 76],
  [80, 0, 76, 73],
  [71, 74, 78, 81],
  [83, 81, 0, 76],
  [78, 0, 74, 73],
  [71, 69, 66, 0],
  [64, 69, 73, 0],
  [74, 0, 0, 0],
];
const sliders = [
  "master",
  "music",
  "ambient",
  "effects",
  "bgm",
  "mute",
] as const;
const el = (id: string) => document.getElementById(id) as HTMLInputElement;
export function audioManager(camera: T.Camera, signal: AbortSignal) {
  let engine: ReturnType<typeof create> | undefined;
  const prefs = {
    master: 0.67,
    music: 0.49,
    ambient: 0.55,
    effects: 0.56,
    mute: false,
    bgm: true,
  };
  for (const id of sliders) {
    const control = el(id);
    try {
      const stored = localStorage.getItem("sound." + id);
      if (stored !== null) {
        if (id === "mute" || id === "bgm") prefs[id] = stored === "true";
        else if (+stored >= 0 && +stored <= 1) prefs[id] = +stored;
      }
    } catch {}
    if (id === "mute" || id === "bgm") control.checked = prefs[id];
    else control.value = String(prefs[id]);
    control.addEventListener(
      "input",
      () => {
        if (id === "mute" || id === "bgm") prefs[id] = control.checked;
        else prefs[id] = control.valueAsNumber;
        try {
          localStorage.setItem("sound." + id, String(prefs[id]));
        } catch {}
        engine?.mix();
      },
      { signal },
    );
  }
  function create() {
    const ctx = new AudioContext(),
      master = ctx.createGain(),
      music = ctx.createGain(),
      ambient = ctx.createGain(),
      effects = ctx.createGain();
    const filter = ctx.createBiquadFilter(),
      score = ctx.createGain(),
      rhythm = ctx.createGain(),
      delay = ctx.createDelay(),
      send = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const airEQ = ctx.createBiquadFilter();
    airEQ.frequency.value = 18000;
    const beds = ctx.createGain(),
      foley = ctx.createGain();
    music.connect(master);
    beds.connect(master);
    foley.connect(master);
    ambient.connect(airEQ).connect(beds);
    const effectsEQ = ctx.createBiquadFilter();
    effectsEQ.frequency.value = 18000;
    effects.connect(effectsEQ).connect(foley);
    score.connect(filter);
    rhythm.connect(score);
    const freeBus=ctx.createGain();filter.connect(freeBus).connect(music);
    delay.delayTime.value = 0.38;
    send.gain.value = 0.14;
    score.connect(delay).connect(send).connect(filter);
    const fade = (param: AudioParam, value: number, sec = 0.32) =>
      param.setTargetAtTime(value, ctx.currentTime, sec);
    const mix = () => {
      fade(master.gain, prefs.mute ? 0 : prefs.master, 0.05);
      for (const [id, node] of [
        ["music", music],
        ["ambient", ambient],
        ["effects", effects],
      ] as const)
        if (id === "music") {
          node.gain.cancelScheduledValues(ctx.currentTime);
          node.gain.setValueAtTime(node.gain.value, ctx.currentTime);
          node.gain.linearRampToValueAtTime(
            prefs.bgm ? prefs.music : 0,
            ctx.currentTime + 0.14,
          );
        } else fade(node.gain, prefs[id], 0.05);
    };
    mix();
    const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    // Persistent directional buses shared by loops and short environmental voices.

    const room = ctx.createConvolver(),
      wet = ctx.createGain();
    const response = ctx.createBuffer(
      2,
      Math.floor(ctx.sampleRate * 0.49),
      ctx.sampleRate,
    );
    for (let k = 0; k < 2; k++) {
      const data = response.getChannelData(k);
      for (let i = 550; i < data.length; i++)
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
    room.buffer = response;
    wet.gain.value = 0.12;
    room.connect(wet).connect(ambient);
    const transient = new WeakSet<AudioNode>();
    function source(
      x: number,
      y: number,
      z: number,
      ref = 12,
      reflect = false,
    ) {
      const node = ctx.createPanner();
      node.panningModel = "HRTF";
      node.distanceModel = "inverse";
      node.refDistance = ref;
      node.positionX.value = x;
      node.positionY.value = y;
      node.positionZ.value = z;
      node.connect(ambient);
      if (reflect) node.connect(room);
      return { node };
    }
    const forward = new T.Vector3(),
      up = new T.Vector3();
    const forest = source(46, 20, 156, 60),
      coast = source(228, 0, 397, 36),
      ocean = source(204, 0, 447, 70),
      reef = source(232, -5, 437, 45),
      west = source(-140, -4, 427, 55);
    const spots = [
      [222, 10, 339, 23, 440, source(222, 10, 339, 8, true).node],
      [216, 8, 359, 18, 1560, source(216, 8, 359).node],
      [209, 1, 421, 22, 256, source(209, 1, 421).node],
      [-90, 152, -100, 58, 620, source(-90, 152, -100, 22).node],
      [124, 3, 453, 43, 215, source(124, 3, 453).node],
    ] as const;
    const fire = source(pit.x, pit.y, pit.z),
      shop = source(18, 7, 318, 12, true),
      quay = source(155, 2, 474),
      cascade = source(0, 15, 107, 55, true);
    function wash(
      frequency: number,
      type: BiquadFilterType,
      bus: AudioNode = ambient,
    ) {
      const src = ctx.createBufferSource(),
        band = ctx.createBiquadFilter(),
        level = ctx.createGain();
      src.buffer = noise;
      src.loop = true;
      band.type = type;
      band.frequency.value = frequency;
      band.Q.value = 0.58;
      level.gain.value = 0;
      src.connect(band).connect(level).connect(bus);
      src.start(0, Math.random() * 4);
      return level.gain;
    }
    const film = filmSound(ctx, music, master, effects, noise);
    const dawn = source(218, 9, 461, 16, true);
    let sung = -1;
    const mist = wash(3200, "bandpass", source(-6, 18, 108, 48, true).node),
      impact = wash(180, "lowpass", source(6, 4, 110, 48, true).node);
    const surf = wash(480, "lowpass"),
      hearth = wash(810, "bandpass", fire.node),
      foam = wash(2700, "bandpass", coast.node),
      swell = wash(93, "lowpass", ocean.node),
      wind = wash(165, "lowpass"),
      leaves = wash(3400, "bandpass", forest.node),
      falls = wash(1120, "bandpass", cascade.node),
      street = wash(285, "bandpass");
    function tone(
      bus: AudioNode,
      t: number,
      note: number,
      end: number,
      level: number,
      length: number,
      attack = 0.012,
      type: OscillatorType = "sine",
    ) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(440 * 2 ** ((note - 69) / 12), t);
      o.frequency.exponentialRampToValueAtTime(
        440 * 2 ** ((end - 69) / 12),
        t + Math.min(0.21, length * 0.72),
      );
      g.gain.setValueAtTime(0.00001, t);
      g.gain.linearRampToValueAtTime(level, t + attack);
      g.gain.exponentialRampToValueAtTime(0.00001, t + length);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + length + 0.03);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    }
    function hiss(
      bus: AudioNode,
      t: number,
      frequency: number,
      amplitude: number,
      len: number,
    ) {
      const src = ctx.createBufferSource(),
        g = ctx.createGain(),
        lp = ctx.createBiquadFilter();
      src.buffer = noise;
      lp.frequency.value = frequency;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amplitude, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(lp).connect(g).connect(bus);
      src.start(t, 0, len + 0.02);
      src.onended = () => {
        src.disconnect();
        lp.disconnect();
        g.disconnect();
        if (transient.has(bus)) bus.disconnect();
      };
    }
    const offset = new T.Vector3();
    function burst(p: T.Vector3, launch: boolean) {
      offset.copy(p);
      offset.y += launch ? 2 : 73;

      const pan = ctx.createPanner();
      pan.positionX.value = offset.x;
      pan.positionY.value = offset.y;
      pan.positionZ.value = offset.z;
      pan.panningModel = "HRTF";
      transient.add(pan);
      pan.refDistance = 85;
      pan.connect(effects);
      const at = ctx.currentTime + offset.distanceTo(camera.position) / 343;
      const level = 1 - 0.78 * immersion.value;
      hiss(
        pan,
        at,
        launch ? 1850 : 720,
        (launch ? 0.075 : 0.24) * level,
        launch ? 0.52 : 0.37,
      );
      if (!launch) {
        const echo = ctx.createPanner();
        echo.positionX.value = offset.x;
        echo.positionY.value = offset.y;
        echo.positionZ.value = offset.z;
        echo.panningModel = "HRTF";
        transient.add(echo);
        echo.refDistance = 85;
        echo.connect(effects);
        hiss(echo, at + 0.24, 122, 0.49 * level, 1.85);
      }
    }
    let wildlife = 0,
      water = 0,
      local = 0,
      next = 0,
      tick = 0,
      last = -1;
    const step = 30 / 78;
    function update() {
      const now = ctx.currentTime;
      const listener = ctx.listener,
        pos = camera.position;
      forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
      up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      listener.positionX.value = pos.x;
      listener.positionY.value = pos.y;
      listener.positionZ.value = pos.z;
      listener.forwardX.value = forward.x;
      listener.forwardY.value = forward.y;
      listener.forwardZ.value = forward.z;
      listener.upX.value = up.x;
      listener.upY.value = up.y;
      listener.upZ.value = up.z;
      freeBus.gain.value = world.film ? 0 : 1;
      film(prefs.bgm);
      if (edit.short && edit.t < 11) {
        const beat = Math.floor(edit.t / 2.33);
        if (beat !== sung) {
          sung = beat;
          for (let i = 0; i < 5; i++)
            tone(
              dawn.node,
              now + 0.11 * i,
              92 + 5 * Math.sin(i * 2 + beat),
              i % 2 ? 88 : 101,
              0.068 - i * 0.007,
              0.156,
              0.018,
            );
        }
      } else sung = -1;
      if (now - last < 0.085) return;
      last = now;
      const p = camera.position,
        n = world.night.value,
        sub = immersion.value,
        dry = 1 - sub;
      const near = (x: number, y: number, z: number, r: number) =>
        Math.max(0, 1 - Math.hypot(x - p.x, y - p.y, z - p.z) / r) ** 2;
      fade(airEQ.frequency, 18000 - 17100 * sub, 0.16);
      fade(effectsEQ.frequency, 18000 - 17200 * sub, 0.16);
      fade(mist, 0.09 * near(2, 10, 111, 47) * dry);
      fade(impact, 0.46 * near(0, 4, 110, 56));
      const port = near(124, 3, 453, 82),
        town = near(0, 7, 329, 146),
        cafe = near(18, 7, 320, 17),
        yacht = near(155, 6, 474, 37);
      const shore =
        Math.max(0, 1 - Math.abs(Math.hypot(p.x, p.z) - 420) / 98) *
        Math.max(0, 1 - Math.abs(p.y) / 46);
      const beat = Math.exp(-(((world.hour - 14) / 3) ** 2));
      fade(filter.frequency, 550 + dry * (6100 - 3500 * n));
      fade(score.gain, world.film ? 0 : (1 - 0.48 * sub) * (0.86 - 0.19 * n));
      fade(
        rhythm.gain,
        dry * (0.52 + 0.42 * beat) * (1 - 0.82 * world.lamps.value),
      );
      fade(
        surf,
        (0.07 + 0.29 * shore + 0.12 * port + 0.11 * yacht) *
          dry *
          (0.69 + 0.24 * Math.sin(now * 0.71) + 0.1 * Math.sin(now * 1.41)),
      );
      const heat = near(pit.x, pit.y, pit.z, 13) * world.lamps.value * dry;
      const canopy = near(45, 20, 156, 174);
      // Move the surf bed along the coastline, never through the listener.
      const azimuth = Math.atan2(p.x, p.z);
      const radius =
        444 + 24 * Math.sin(5 * azimuth) + 18 * Math.cos(9 * azimuth);
      const east = T.MathUtils.smoothstep(p.x, 100, 180);
      const shoreX = T.MathUtils.lerp(radius * Math.sin(azimuth), 228, east);
      const shoreZ = T.MathUtils.lerp(
        radius * Math.cos(azimuth),
        397,
        east * T.MathUtils.smoothstep(p.z, 300, 365),
      );
      fade(
        coast.node.positionX,
        T.MathUtils.lerp(
          radius * Math.sin(azimuth),
          shoreX,
          T.MathUtils.smoothstep(p.z, 300, 365),
        ),
        0.35,
      );
      fade(coast.node.positionZ, shoreZ, 0.35);
      const breaker =
        Math.max(0, Math.sin(now * 0.74 + 0.41 * Math.sin(now * 0.51))) ** 2;
      fade(foam, 0.065 * dry * shore * breaker, 0.21);
      fade(swell, 0.19 * sub + 0.135 * dry * shore * (1 - breaker), 0.66);
      if (now >= water) {
        water = now + 0.53 + Math.random() * 1.9;
        for (const [x, y, z, r, hz, node] of spots) {
          const level = near(x, y, z, r) * dry;
          if (level > 0.005)
            hiss(node, now, hz, 0.16 * level, 0.48 + Math.random() * 0.64);
        }
        if (sub > 0.04)
          for (let i = 0; i < 3; i++) {
            const note = 55 + Math.random() * 19;
            tone(
              p.x > 0 ? reef.node : west.node,
              now + i * 0.109,
              note,
              note + 13,
              0.034 * sub,
              0.135,
            );
          }
        if ((port + yacht) * dry > 0.015) {
          const level = Math.min(1, port + yacht) * dry;
          hiss(quay.node, now, 370, 0.22 * level, 0.62);
          if (Math.random() < 0.4)
            tone(
              quay.node,
              now + 0.36,
              66,
              62,
              0.013 * level,
              0.71,
              0.19,
              "triangle",
            );
        }
      }
      if (now >= wildlife) {
        wildlife = now + 0.9 + Math.random() * 3.8;
        const land = dry * Math.max(canopy, shore * 0.4, town * 0.25);
        if (land > 0.002) {
          const call = 89 + Math.random() * 9;
          for (let i = 0; i < 3; i++) {
            if (n < 0.95)
              tone(
                canopy > shore ? forest.node : coast.node,
                now + 0.159 * i,
                call + i * 2,
                call + (i === 2 ? -5 : 7),
                0.029 * land * (1 - n),
                0.22,
              );
            if (n > 0.05)
              tone(ambient, now + 0.099 * i, 109, 110, 0.009 * land * n, 0.08);
          }
          if (shore > 0.16 && Math.random() < 0.29)
            tone(coast.node, now, 83, 74, 0.018 * shore * dry, 1.04, 0.17);
        }
      }
      if (now >= local) {
        local = now + 1.22 + Math.random() * 2.75;
        if (cafe * dry > 0.01) {
          tone(shop.node, now, 91, 91, 0.025 * cafe * dry, 0.32);
          hiss(shop.node, now + 0.18, 2400, 0.094 * cafe * dry, 0.88);
          for (let i = 0; i < 5; i++)
            hiss(
              shop.node,
              now + 0.8 + i * 0.16,
              420 + Math.random() * 380,
              0.058 * cafe * dry,
              0.29,
            );
        }
        if (heat > 0.01) hiss(fire.node, now, 267, 0.19 * heat, 0.49);
      }
      fade(hearth, heat * 0.21);
      if (heat > 0.01 && Math.random() < 0.24)
        hiss(
          fire.node,
          now,
          1400 + Math.random() * 3200,
          heat * 0.14,
          0.045 + Math.random() * 0.14,
        );
      fade(wind, 0.12 + sub * 0.31);
      fade(
        leaves,
        0.017 * dry * (0.7 + 0.3 * Math.sin(now * 0.42)) * (1 - yacht),
      );
      fade(falls, 0.48 * near(0, 15, 107, 73));
      fade(
        street,
        dry * (0.08 * town + 0.12 * cafe + 0.06 * port) * (1 - 0.71 * n),
      );
      if (world.film) return;
      if (next < now) next = now + 0.045;
      while (next < now + 0.24) {
        const i = tick % 8,
          b = Math.floor(tick / 8) % 16,
          c = chords[b],
          t = next + (i % 2 ? 0.027 : 0);
        const verse = Math.floor(tick / 128) % 4;
        const m = melody[b][i >> 1];
        // Leave space for the shore between musical phrases.
        if (!prefs.bgm || prefs.music === 0 || (verse % 2 === 1 && b >= 14)) {
          next += step;
          tick++;
          continue;
        }
        if (i === 0 || i === 5) tone(score, t, c[0], c[0], 0.135, 1.82, 0.054);
        if (i === 0)
          for (let j = 1; j <= 3; j++)
            tone(
              score,
              t,
              c[j],
              c[j],
              0.025 + 0.034 * n + 0.04 * sub,
              4.25,
              0.65,
            );
        if (verse === 2 ? i === 1 || i === 5 : i === 0 || i === 3 || i === 6)
          for (let j = 1; j <= 4; j++) {
            const at = t + j * 0.012;
            tone(rhythm, at, c[j] + 0.08, c[j], 0.047, 1.05, 0.006, "triangle");
            tone(rhythm, at, c[j] + 12, c[j] + 12, 0.012, 0.34);
          }
        if (verse === 1 && i === 7)
          tone(score, t, c[2] + 12, c[2] + 12, 0.022, 0.65);
        if (i % 2 === 0 && m && !(verse === 3 && b % 4 === 2)) {
          const note =
            m + (verse === 2 || (verse === 1 && b % 4 === 1) ? -12 : 0);
          tone(score, t, note - 0.57, note, 0.068, 2.05, 0.094);
          tone(score, t + 0.006, note + 12, note + 12, 0.013, 0.72, 0.042);
        }
        if (i % 2) hiss(rhythm, t, 5900, 0.025, 0.132);
        if (i === 2 || i === 6) tone(rhythm, t, 56, 40, 0.077, 0.36);
        next += step;
        tick++;
      }
    }
    return { ctx, burst, mix, update };
  }
  let suspended = false;
  function unlock() {
    if (!window.AudioContext || suspended) return;
    engine ??= create();
    if (engine.ctx.state === "suspended") void engine.ctx.resume();
  }
  window.addEventListener("pointerdown", unlock, { signal });
  window.addEventListener("keydown", unlock, { signal });
  return {
    update: () => engine?.update(),
    burst: (p: T.Vector3, launch: boolean) => engine?.burst(p, launch),
    pause(value: boolean) {
      if (value === suspended) return;
      suspended = value;
      if (engine) void (value ? engine.ctx.suspend() : engine.ctx.resume());
    },
    dispose() {
      if (engine) void engine.ctx.close();
    },
  };
}
