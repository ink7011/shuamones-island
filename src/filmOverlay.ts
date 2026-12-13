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
 float hash(vec2 x){return fract(sin(dot(x,vec2(71.7,105.3)))*4394.81);}
 void main(){
 if(cover>0.){gl_FragColor=vec4(texture2D(card,v).rgb,cover);return;}
 vec2 uv=v;float d=0.;
 for(int i=1;i<4;i++){
 float k=float(i);vec2 q=vec2((uv.x-.11*uv.y)*56.,uv.y*10.+clock*12.)*k;
 d+=step(.83,hash(floor(q)))*(1.-smoothstep(0.,.09,abs(fract(q.x)-.5)))*sin(3.14*fract(q.y));
 }
 vec2 z=uv-vec2(.5,-.04);float a=atan(z.x,z.y);
 float w=sin(clock*5.)*1.04;
 vec2 p=uv*vec2(35.,19.);p.y+=clock*.94;
 vec2 cell=floor(p);float r=length(fract(p)-.28-.41*vec2(hash(cell),hash(cell+13.)));
 float bead=(1.-smoothstep(.05,.16,r))*step(.63,hash(floor(p)))*smoothstep(.1,.5,abs(a-w));
 float blade=(1.-smoothstep(.009,.019,abs(a-w)))*step(length(z),.82);
 vec3 c=vec3(.21,.32,.4)+d*.46+bead*.82;
 gl_FragColor=vec4(mix(c,vec3(.035),blade*inside),rain*min(.92,.32+d*.6+inside*(blade+bead*.82)));
 }`,
  });
  const o = new T.Mesh(new T.PlaneGeometry(2, 2), m);
  o.layers.set(1);
  o.frustumCulled = false;
  o.renderOrder = 9999;
  scene.add(o);
  return () => {
    const t = edit.t;
    uniforms.clock.value = t;
    uniforms.rain.value = edit.rain;
    uniforms.inside.value =
      edit.drive && edit.roof > 0.98 && (!edit.short || edit.t >= 53) ? 1 : 0;
    uniforms.cover.value = edit.short
      ? T.MathUtils.smoothstep(t, 168.6, 170)
      : 0;
    o.visible = world.film && (edit.rain > 0 || uniforms.cover.value > 0);
  };
}
