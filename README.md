<div align="center">

# SHUAMONE'S ISLAND

**A world worth getting lost in.**

A browser-native 3D private island — modeled in Blender, rendered with Three.js,
scored with a fully synthesized Web Audio soundtrack. No game engine. No third-party assets.

[▶ **Play in your browser**](https://ink7011.github.io/shuamones-island/) ·
[Run locally](#run-locally) ·
[Design cards](#design-cards)

</div>

---

<p align="center">
  <a href="docs/design-cards/luxury-world.png">
    <img src="docs/design-cards/luxury-world.png" alt="SHUAMONE'S ISLAND — A Private Island Living World" width="800" />
  </a>
  <br/>
  <em>① A Private Living World — the island's art direction</em>
</p>

## What is this?

SHUAMONE'S ISLAND is a small, complete 3D world you can walk, drive, fly and dive through:

- **Cinematic Experience** — the official film *HEAR. SEE. FEEL.* (1:55, English narration with English / 简体中文 / bilingual subtitles) where bundled; otherwise a ten-minute in-engine guided tour of the island.
- **Free exploration** — a full day cycle from 06:00 morning to night, with weather, fireworks events, coastal guides, a vinyl lounge turntable and a botanical field guide.
- **A living coast** — coral reef with clownfish, butterflyfish and sea turtles, an articulated Reef sunbird, waterfalls, a swing, and a café.
- **Signature machines** — the X-01 / X-02 convertibles with a two-piece folding hardtop, the K-01 rotating underground garage, the S-01 superyacht, and the AIR-01 private aircraft.
- **Original everything** — every model is authored in Blender for this project (source `.blend` and generation scripts included), the terrain and foliage are procedural, the soundtrack *Trade Wind Letters* and all sound effects are synthesized at runtime, and the film narration is generated locally with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M).

> **Note on the film** — the 160 MB film master is not stored in this repository. `public/film384/` ships the poster and subtitles; when the video file is absent (as on the web version), the film entry automatically falls back to the in-engine tour.

## Run locally

Requirements: [Node.js](https://nodejs.org) 20+ and a WebGL2-capable browser (Chrome recommended, desktop).

```bash
npm ci        # install dependencies
npm run dev   # start Vite dev server → http://localhost:5173
```

Production build:

```bash
npm run build      # TypeScript check + Vite bundle → dist/ (base set for GitHub Pages)
npm run textures   # regenerate KTX2 textures from textures/source
```

The compiled `dist/` is fully static — host it anywhere. Building for a different
root path? `npm run build -- --base=/`

### Controls

| Key | Action |
|---|---|
| **WASD / Arrows** | Move · **Shift** fast · **Q / E** down / up |
| **Drag / Two-finger scroll** | Rotate camera / zoom |
| **1–8** | Views · **Esc** pause · **H** hide UI |
| **I** Interiors · **V** Estate · **Y** Yacht · **B** Highlights · **M** Lift |
| **O** Offshore · **R** Reef · **F** Swing · **N** Night preview · **G** Guides |

## Design cards

Seven approved concept boards define the island — from the world itself, through its living ecosystem, to the signature assets you can walk in, drive and fly. [Full resolution in `docs/design-cards/`](docs/design-cards/).

② The Visual Bible maps all seven core assets and the visitor's experience flow — from arrival to finale:

<p align="center">
  <a href="docs/design-cards/visual-bible.png">
    <img src="docs/design-cards/visual-bible.png" alt="Visual Bible — core assets and experience flow" width="640" />
  </a>
</p>

③ A living, breathing natural world:

<p align="center">
  <a href="docs/design-cards/natural-ecosystem.png">
    <img src="docs/design-cards/natural-ecosystem.png" alt="Natural Ecosystem — waterfall rainforest, coral reef and island wildlife" width="640" />
  </a>
</p>

The signature series — ④ where you live, ⑤ how you drive, ⑥ how you sail:

| ④ Signature Villa | ⑤ Signature Vehicles |
|---|---|
| <a href="docs/design-cards/signature-villa.png"><img src="docs/design-cards/signature-villa.png" alt="Signature Villa — glass and stone residence with infinity pool" width="320" /></a> | <a href="docs/design-cards/signature-vehicles.png"><img src="docs/design-cards/signature-vehicles.png" alt="Signature Vehicles — X-01 and X-02 hypercars" width="320" /></a> |

| ⑥ S-01 Superyacht | ⑦ Kinetic Arrival & Aerial |
|---|---|
| <a href="docs/design-cards/superyacht-visual-bible.png"><img src="docs/design-cards/superyacht-visual-bible.png" alt="S-01 Superyacht — 42 m signature series flagship" width="320" /></a> | <a href="docs/design-cards/kinetic-arrival-aerial.png"><img src="docs/design-cards/kinetic-arrival-aerial.png" alt="K-01 Kinetic Garage and AIR-01 helicopter — arrival and aerial experience" width="320" /></a> |

## Project layout

```
src/        TypeScript game code (terrain, ecology, audio, cinema, controls…)
world/      Private-estate region: runtime modules + model sources + GLBs
blender/    Blender 5.3 scenes and generation scripts (run with -P to rebuild GLBs)
public/     Shipped assets: GLB models, KTX2 textures, audio, Basis transcoder
textures/   Source TGAs for the compressed textures
tools/      Texture build script
docs/       Approved screenshots and design cards
```

## Licenses

- **Code** — [MIT](LICENSE)
- **Game assets** (models, textures, audio, screenshots, design cards) — [CC BY-NC 4.0](LICENSE-ASSETS.md)
- Third-party components keep their own licenses — see [CREDITS.md](CREDITS.md).

---

<div align="center">

**SHUAMONE** — independent AI-native projects, tools & experiments.

More: [ink7011](https://github.com/ink7011) ·
[AI PM Exam Games](https://github.com/ink7011/ai-pm-exam-games) ·
[GameTower](https://github.com/ink7011/gametower)

</div>
