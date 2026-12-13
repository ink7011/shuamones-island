import * as T from "three";
import { world } from "./clock";

// Shared sky and lamp response. Registered on materials so streamed areas
// need no global list of callbacks or retained scene references.
export function finishLight(m: T.MeshStandardMaterial, inside = false) {
  const base = m.envMapIntensity,
    light = m.name === "Alabaster",
    pool = m.name === "Pool";
  const window =
    m.name === "Glazing" || m.name === "Smoke" || m.name === "Shopfront";
  if (pool) m.emissive.set(0x15bfde);
  else if (window) m.emissive.set(0xffad62);
  else if (inside && !light && m.name !== "Display")
    m.emissive.copy(m.color).multiply(new T.Color(0xffbf83));
  else if (m.name === "Teak") m.emissive.set(0xffae66);
  const deck =
    m.name === "Ivory" || m.name === "Boucle" || m.name === "Porcelain";
  if (deck && !inside) m.emissive.set(0xffd2a1);
  const factor = light
    ? 2.6
    : pool
      ? 0.49
      : window
        ? m.name === "Smoke"
          ? 0.16
          : 0.28
        : inside
          ? 0.44
          : m.name === "Teak"
            ? 0.079
            : deck
              ? 0.055
              : 0;
  m.onBeforeRender = () => {
    m.envMapIntensity = base * (1 - world.night.value * 0.86);
    if (factor)
      m.emissiveIntensity = (light ? 0.29 : 0) + factor * world.lamps.value;
  };
}
export function boutique(m: T.MeshStandardMaterial) {
  m.onBeforeCompile = (s) => {
    s.uniforms.lamps = world.lamps;
    s.vertexShader =
      "varying vec3 roomP;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nroomP=position;",
      );
    s.fragmentShader =
      "uniform float lamps; varying vec3 roomP;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
 float glow=smoothstep(.87,.98,vColor.r)*(1.-smoothstep(.4,.7,vColor.b))*smoothstep(.54,.69,vColor.g);
 float pool=exp(-.36*pow(abs(roomP.z+1.28),2.));
 totalEmissiveRadiance+=vec3(1.,.64,.3)*(glow*(.32+lamps)+vColor.rgb*(.055+.52*lamps)*(.53+pool));
 diffuseColor.rgb*=.74+.26*smoothstep(0.,.24,roomP.y);
 float board=roomP.x*14.+sin(roomP.z*3.);
 diffuseColor.rgb*=1.-.043*pow(abs(sin(board)),8.)*(1.-smoothstep(.12,1.,fwidth(board)));
 `,
      );
  };
}
