import { copyFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
const encoder =
  "node_modules/@gpu-tex-enc/basis/bin/" +
  process.platform +
  "-" +
  process.arch +
  "/basisu" +
  (process.platform === "win32" ? ".exe" : "");
for (const file of [
  "basis_transcoder.js",
  "basis_transcoder.wasm",
  "README.md",
]) {
  copyFileSync(
    "node_modules/three/examples/jsm/libs/basis/" + file,
    "public/basis/" + file,
  );
}
function bake(name, w, h, pixel, linear) {
  const src = "textures/source/" + name + ".tga",
    dest = "public/textures/" + name + ".ktx2";
  if (!existsSync(src) || process.argv.includes("--regenerate")) {
    const buf = Buffer.alloc(18 + w * h * 3);
    buf[2] = 2;
    buf.writeUInt16LE(w, 12);
    buf.writeUInt16LE(h, 14);
    buf[16] = 24;
    buf[17] = 32;
    let i = 18;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [r, g, b] = pixel(x, y);
        buf[i++] = b;
        buf[i++] = g;
        buf[i++] = r;
      }
    writeFileSync(src, buf);
  }
  execFileSync(
    encoder,
    [
      "-ktx2",
      "-mipmap",
      "-no_multithreading",
      "-q",
      "195",
      ...(linear ? ["-linear"] : []),
      "-file",
      src,
      "-output_file",
      dest,
    ],
    { stdio: "pipe" },
  );
  console.log(name, statSync(src).size, "->", statSync(dest).size);
}
const stops = [
  [0, 22, 116, 193],
  [0.48, 255, 245, 214],
  [0.51, 34, 141, 148],
  [1, 73, 54, 34],
];
bake(
  "coast-sky",
  256,
  128,
  (x, y) => {
    if (
      y >= 58 + 6 * Math.sin((x >> 2) * 5) &&
      y < 72 + 6 * Math.sin((x >> 2) * 5)
    )
      return [20, 61, 52];
    const t = y / 128,
      i = stops.findIndex((a) => a[0] > t),
      a = stops[i - 1],
      b = stops[i];
    return a
      .slice(1)
      .map((v, j) => v + ((b[j + 1] - v) * (t - a[0])) / (b[0] - a[0]));
  },
  false,
);
let seed = 145;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const tiles = [8, 16, 32, 64, 128, 256, 512].map((n) => [
  n,
  Float32Array.from({ length: n * n }, () => random() - 0.5),
]);
bake(
  "mineral",
  1024,
  1024,
  (x, y) => {
    let v = 128;
    for (const [n, grid] of tiles) {
      const u = (x * n) / 1024,
        w = (y * n) / 1024,
        a = Math.floor(u),
        b = Math.floor(w),
        r = u - a,
        s = w - b;
      const row = (k) =>
        grid[k * n + a] * (1 - r) + grid[k * n + ((a + 1) % n)] * r;
      v += 35 * ((1 - s) * row(b) + s * row((b + 1) % n));
    }
    v += 30 * (random() - 0.5);
    return [v, v, v];
  },
  true,
);
