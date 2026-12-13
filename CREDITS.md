# Credits

SHUAMONE'S ISLAND is an original project by **SHUAMONE** ([@ink7011](https://github.com/ink7011)).

## Original work

- **3D models** — authored in Blender 5.3 for this project. The `.blend` scenes and the Python
  generation scripts that export the shipped GLBs are included under `blender/` and `world/`.
- **Terrain, foliage, water, reef, birds and effects** — procedural geometry and shaders written in TypeScript.
- **Music** — *Trade Wind Letters*, an original instrumental composition generated live with
  Web Audio oscillators and synthesized noise (`src/audio.ts`). All sound effects
  (surf, wind, foliage, harbour, café, fireworks, vehicles) are synthesized at runtime.
- **Film narration** — English voice lines synthesized locally with
  [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0) via
  [kokoro-js](https://www.npmjs.com/package/kokoro-js). Only rendered WAVs are shipped;
  no model weights are included.
- **Visual design cards** — the seven approved art-direction boards in `docs/design-cards/`.

## Third-party components

| Component | License | Notes |
|---|---|---|
| [three.js](https://threejs.org) (r187, incl. GLTFLoader, Reflector, BufferGeometryUtils) | MIT | rendering engine |
| [Basis Universal](https://github.com/BinomialLLC/basis_universal) transcoder (WASM/JS in `public/basis/`) | Apache 2.0 | KTX2 texture decoding; see `public/basis/LICENSE` |
| [@gpu-tex-enc/basis](https://www.npmjs.com/package/@gpu-tex-enc/basis) | see package | texture encode tool used by `npm run textures` |
| [Vite](https://vitejs.dev) / [TypeScript](https://www.typescriptlang.org) | MIT / Apache-2.0 | build toolchain |
| [Blender](https://www.blender.org) | GPL | used offline as a modeling tool; not distributed with this repository |

No third-party model packs, texture packs, sample libraries or commercial artwork are used.

## Licensing of this repository

- Source code — [MIT](LICENSE)
- Game assets (models, textures, audio, screenshots, design cards) — [CC BY-NC 4.0](LICENSE-ASSETS.md)
- The **SHUAMONE** name and brand are not covered by either license grant.
