export const periods = ["Morning", "Afternoon", "Blue hour", "Night"] as const;
export function period(hour: number) {
  return periods[
    hour < 6 ? 3 : hour < 11 ? 0 : hour < 16.5 ? 1 : hour < 19.5 ? 2 : 3
  ];
}
export class WorldClock {
  private elapsed = 0;
  private compensation = 0;
  paused = true;
  constructor(private initialHour = 6) {}
  get activeSeconds() {
    return this.elapsed;
  }
  get seconds() {
    return this.initialHour * 3600 + this.elapsed * 24;
  }
  get day() {
    return Math.floor(this.seconds / 86400);
  }
  get normalized() {
    return this.seconds / 86400 - this.day;
  }
  get hour() {
    return (this.seconds % 86400) / 3600;
  }
  get period() {
    return period(this.hour);
  }
  get progressing() {
    return !this.paused;
  }
  advance(dt: number) {
    if (this.paused || dt <= 0 || !Number.isFinite(dt)) return;
    // Compensated elapsed seconds keep boundaries stable across fractional frames.
    const step = dt - this.compensation,
      next = this.elapsed + step;
    this.compensation = next - this.elapsed - step;
    this.elapsed = next;
  }
}
export const freeClock = new WorldClock();
export const world = {
  hour: 6,
  film: false,
  seconds: 0,
  preview: 0,
  night: { value: 0 },
  dusk: { value: 0 },
  lamps: { value: 0 },
  flash: { value: 0 },
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export function daylight(hour: number) {
  world.hour = hour % 24;
  const h = world.hour;
  world.night.value = 1 - smooth(4.9, 6.55, h) + smooth(17.55, 19.85, h);
  world.dusk.value = 1 - smooth(6, 9, h) + smooth(16, 18.5, h);
  world.lamps.value = 1 - smooth(5.45, 7, h) + smooth(16.55, 18.5, h);
}
export class DailyShow {
  day = -1;
  start = -Infinity;
  previous = 0;
  reset() {
    this.day = -1;
    this.start = -Infinity;
    this.previous = 0;
  }
  sample(gameSeconds: number, activeSeconds: number, enabled: boolean) {
    const day = Math.floor(gameSeconds / 86400),
      at = day * 86400 + 72000;
    if (this.previous < at && gameSeconds >= at && day > this.day) {
      this.day = day;
      this.start = enabled ? activeSeconds : -Infinity;
    }
    this.previous = gameSeconds;
    if (!enabled) this.start = -Infinity;
    return activeSeconds - this.start;
  }
}
