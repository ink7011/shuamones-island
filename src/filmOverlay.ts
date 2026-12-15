import { storm, weather } from "./islandEvents";
import { player } from "./vehicle";
import { immersion } from "./light";
import * as T from "three";
import { edit } from "./film";
import { world } from "./clock";
export function filmOverlay(scene: T.Scene) {
  const label = document.createElement("canvas");
  label.width = 1920;
  label.height = 1080;
  const g = label.getContext("2d")!;
  g.fillStyle = "#07151c";
  g.fillRect(0, 0, 1920, 1080);
  g.fillStyle = "#f4e5c8";
  g.textAlign = "center";
  g.font = "69px Georgia";
  g.fillText("SHUAMONE’S ISLAND", 960, 520);
  g.font = "italic 40px Georgia";
  g.fillText("A world of your own.", 960, 615);
  const map = new T.CanvasTexture(label);
  const uniforms = {
    card: { value: map },
    clock: { value: 0 },
    rain: { value: 0 },
    cover: { value: 0 },
    inside: { value: 0 },
  };
  const m = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v;uniform sampler2D card;uniform float clock,rain,cover,inside;
 void main(){
 if(cover>0.){gl_FragColor=vec4(texture2D(card,v).rgb,cover);return;}
 vec2 z=v-vec2(.5,-.04);float a=atan(z.x,z.y);
 float w=sin(clock*5.)*1.04;
 float blade=(1.-smoothstep(.009,.019,abs(a-w)))*step(length(z),.82);

 gl_FragColor=vec4(vec3(.035),rain*blade*inside);
 }`,
  });
  const o = new T.Mesh(new T.PlaneGeometry(2, 2), m);
  o.layers.set(1);
  o.frustumCulled = false;
  o.renderOrder = 9999;
  scene.add(o);
  // Rain occupies a wrapping volume in world space. The depth buffer hides it behind surfaces.
  const vertices = new Float32Array(2400 * 6);
  for (let i = 0; i < vertices.length; i += 6) {
    for (let j=0; j<3; j++) vertices[i+j]=vertices[i+j+3]=Math.random()*32;
    vertices[i+3]-=0.034;
    vertices[i+4]+=0.38;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(vertices,3));
  const showers = new T.LineSegments(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`uniform float clock,inside;varying float strength;
    void main(){
      vec3 head=position;
      vec3 wind=vec3(1.3,-14.,.3)*clock;
      vec3 centre=position-vec3(-.034,.38,0.)*mod(float(gl_VertexID),2.);
      vec3 offset=mod(centre+wind-cameraPosition+16.,32.)-16.;
      strength=smoothstep(.92,2.6,length(offset))*(1.-smoothstep(10.,16.,length(offset)));
      gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+offset+head-centre,1.);
    }`,
    fragmentShader:`uniform float rain;varying float strength;
    void main(){gl_FragColor=vec4(.72,.82,.9,.32*strength*rain);}`
  }));
  showers.layers.set(1);
  showers.frustumCulled=false;
  scene.add(showers);
  return () => {
    const t = edit.t;
    uniforms.clock.value = world.film ? t : weather.clock;
    uniforms.rain.value = world.film
      ? edit.rain
      : storm.value * (1 - immersion.value) * (weather.inside ? 0 : 1);
    uniforms.inside.value = player.free
      ? +(player.driving && player.roof > 0.98 && player.view === 2)
      : edit.drive && edit.roof > 0.98 && (!edit.short || edit.t >= 53)
        ? 1
        : 0;
    uniforms.cover.value = edit.short
      ? T.MathUtils.smoothstep(t, 168.6, 170)
      : 0;
    showers.visible = uniforms.rain.value > 0.001;
    o.visible = (showers.visible && !!uniforms.inside.value) || uniforms.cover.value > 0;
  };
}
