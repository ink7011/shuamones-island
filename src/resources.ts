import * as T from "three";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Cache transport bytes, not decoded scene graphs. Region re-entry reuses the
// original response even when the region's GPU buffers have been released.
export class Resources {
  private bytes = new Map<string, Promise<ArrayBuffer>>();
  private basis: KTX2Loader;
  constructor(renderer: T.WebGLRenderer) {
    this.basis = new KTX2Loader()
      .setTranscoderPath("basis/")
      .setWorkerLimit(1)
      .detectSupport(renderer);
  }
  async model(name: string) {
    let data = this.bytes.get(name);
    if (!data) {
      data = fetch(name.endsWith(".glb") ? name : name + ".glb")
        .then((r) => {
          if (!r.ok) throw new Error(name + " " + r.status);
          return r.arrayBuffer();
        })
        .catch((e) => {
          this.bytes.delete(name);
          throw e;
        });
      this.bytes.set(name, data);
    }
    return new GLTFLoader()
      .setKTX2Loader(this.basis)
      .parseAsync(await data, "");
  }
  async texture(name: string) {
    const texture = await this.basis.loadAsync("textures/" + name + ".ktx2");
    texture.name = name;
    return texture;
  }
  dispose() {
    this.bytes.clear();
    this.basis.dispose();
  }
}

// Count ownership per subtree rather than per instance. Texture uniforms
// owned by the ocean and the shared mineral sampler have explicit owners.
export class Ownership {
  private refs = new Map<{ dispose(): void }, number>();
  retain(root: T.Object3D) {
    const held = new Set<{ dispose(): void }>();
    root.traverse((o) => {
      if (!(o instanceof T.Mesh || o instanceof T.Points)) return;
      if (o instanceof T.InstancedMesh) held.add(o);
      held.add(o.geometry);
      if (o.geometry.userData.alternate)
        held.add(o.geometry.userData.alternate);
      if ((o as T.Mesh & { isReflector?: boolean }).isReflector) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        held.add(m);
        for (const v of Object.values(m))
          if (v instanceof T.Texture) held.add(v);
      }
    });
    for (const item of held)
      this.refs.set(item, 1 + (this.refs.get(item) ?? 0));
    return () => {
      for (const item of held) {
        const n = this.refs.get(item)! - 1;
        if (n) this.refs.set(item, n);
        else {
          this.refs.delete(item);
          item.dispose();
        }
      }
      held.clear();
    };
  }
}
