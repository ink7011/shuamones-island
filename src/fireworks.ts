import { writeText } from "./locale";
import { edit } from "./film";
import * as T from "three";
import { DailyShow, freeClock, world } from "./clock";

// Times are seconds within the display. Slots are recycled after each fade.
const shortCues = [0, 2.2, 4.4, 6, 7, 8.5, 10, 11.3, 12, 13, 13, 13];
const cues = [
  0, 3.8, 8, 13, 18, 19, 20, 23, 24, 27, 31, 33, 35, 37, 38, 39, 40, 45, 49, 51,
  54, 58, 59, 62, 65, 67, 69, 70, 71, 73, 73, 73,
];
const palette = [0xffb555, 0x75deff, 0xff7773, 0xffecb5, 0xa99aff];
const count = 432 * 20;
function pool() {
  const geo = new T.BufferGeometry(),
    seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seeds[3 * i] = i;
    seeds[3 * i + 1] = (i * 0.618034) % 1;
    seeds[3 * i + 2] = (i * 0.754878) % 1;
  }
  geo.setAttribute("position", new T.BufferAttribute(seeds, 3));
  const slots = Array.from({ length: 8 }, () => {
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        age: { value: 0 },
        pattern: { value: 0 },
        tint: { value: new T.Color() },
      },
      vertexShader: `
 uniform vec3 tint; uniform float age,pattern;
 varying vec3 hue; varying float alpha,smoke;
 void main(){
 float id=floor(position.x/20.), trail=mod(position.x,20.)/19.;
 float t=age-1.55;
 float seed=fract(id*.75487766);
 float delay=pattern==1.?0.:pattern==3.?1.22:pattern==2.?.23:.56;
 float s=max(0.,t-delay*trail);
 float ring=floor(id/144.);
 float h=(mod(id,144.)+.5)/72.-1.;
 float a=id*2.399963;
 vec3 axis=vec3(cos(a)*sqrt(1.-h*h),h,sin(a)*sqrt(1.-h*h));
 float radius=50.-ring*14.;
 vec3 drift=axis*radius*(1.-exp(-1.57*s));
 hue=mix(vec3(1.,.43,.085),tint,step(.5,ring));
 if(pattern==1.){
  drift*=1.06;
  hue=mix(tint,vec3(1.,.92,.62),step(1.5,ring));
 }else if(pattern==2. && ring>0.){
  float k=floor((id-144.)/32.);
  float b=k*2.39996;
  float y=(k-4.)*.205;
  float d=max(0.,s-.68);
  float ny=(mod(id-144.,32.)+.5)/16.-1.;
  vec3 local=vec3(cos(a)*sqrt(1.-ny*ny),ny,sin(a)*sqrt(1.-ny*ny));
  drift=vec3(cos(b)*sqrt(1.-y*y),y,sin(b)*sqrt(1.-y*y))*43.*(1.-exp(-2.*s))+local*14.*(1.-exp(-3.*d));

  hue=.53+.45*cos(k*2.+vec3(0.,2.,4.));
 }else if(pattern==3.){
  drift.y=abs(drift.y)*.66;
  hue=vec3(.92,.41,.065);
 }
 vec3 p=vec3(5.,73.,0.)+drift;
 p.y-=s*s*(pattern==3.?4.35:2.85);p.x+=s*1.65;
 float life=(pattern==3.?4.25:pattern==1.?1.75:3.12)-seed*.65;
 alpha=(1.-smoothstep(life*.45,life,s))*(1.-trail)*(.83+.17*sin(16.*s+id))*step(delay*trail,t);
 if(pattern==3.)alpha*=.53;
 if(pattern==1. && trail>0.)alpha=0.;
 if(pattern==2. && ring>0.)alpha*=smoothstep(.59,.7,s);
 hue=mix(hue,vec3(1.,.28,.065),smoothstep(.54,1.,s/life));
 float size=mix(pattern==1.?9.:6.,1.,trail)*(.82+.42*seed);
 smoke=step(430.,id)*step(.99,trail);
 if(smoke>.5){
 p=vec3(5.,73.,0.)+axis*12.*s+vec3(s*3.,s*1.5,0.);
 alpha=.105*smoothstep(0.,1.,s)*(1.-smoothstep(1.4,4.3,s));size=43.*s;
 }
 if(t<0.){
 float q=clamp(age/1.55-seed*.27,0.,1.);
 p=vec3(5.*q*q,96.*q-23.*q*q,0.)+axis*seed*.62;
 alpha=(1.-seed)*step(.001,q)*step(id,31.)*step(trail,0.);smoke=0.;size=4.;hue=vec3(1.,.62,.22);
 }
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(size*210./max(1.,-mv.z),1.,100.);
 }`,
      fragmentShader: `uniform vec3 tint;varying vec3 hue; varying float alpha,smoke;
 void main(){float r=length(gl_PointCoord-.5);
 vec3 c=mix(hue*1.32+vec3(.36)*(1.-smoothstep(.02,.21,r)),vec3(.41,.46,.55),smoke);
 gl_FragColor=vec4(c,alpha*(1.-smoothstep(.025,.5,r)));}`,
    });
    const o = new T.Points(geo, mat);
    o.frustumCulled = false;
    o.name = "Offshore burst";
    return o;
  });
  return {
    slots,
    dispose() {
      geo.dispose();
      for (const o of slots) {
        o.removeFromParent();
        o.material.dispose();
      }
    },
  };
}
export function fireworks(
  scene: T.Scene,
  camera: T.Camera,
  signal: AbortSignal,
  sound: (p: T.Vector3, launch: boolean) => void,
) {
  const free = new DailyShow();
  const enabled = document.querySelector<HTMLInputElement>("#fireworks")!;
  const notices = document.querySelector<HTMLInputElement>("#notices")!;
  for (const input of [enabled, notices]) {
    try {
      input.checked = localStorage.getItem(input.id) !== "off";
    } catch {}
    input.addEventListener(
      "change",
      () => {
        try {
          localStorage.setItem(input.id, input.checked ? "on" : "off");
        } catch {}
      },
      { signal },
    );
  }
  let bursts: ReturnType<typeof pool> | undefined,
    previous = -1;
  function clear() {
    bursts?.dispose();
    bursts = undefined;
    previous = -1;
    world.flash.value = 0;
  }
  return {
    restart() {
      clear();
    },
    dispose() {
      clear();
    },
    update(mode: string) {
      const event = free;
      const age = world.film
        ? enabled.checked
          ? world.seconds - 540
          : Infinity
        : mode === "free"
          ? event.sample(
              freeClock.seconds,
              freeClock.activeSeconds,
              enabled.checked,
            )
          : Infinity;
      const notice = document.getElementById("notice")!;
      const h = freeClock.hour;
      const text =
        mode !== "free" || !notices.checked
          ? ""
          : h >= 16.5 && h < 16.58
            ? "Blue hour begins"
            : h >= 19.9 && h < 19.98 && enabled.checked
              ? "Fireworks soon · Estate beach"
              : h < 0.08
                ? "A new day begins"
                : age < 5
                  ? "Fireworks · Estate beach"
                  : "";
      writeText(notice, text);
      if (age >= 80 || age < 0) {
        if (bursts) clear();
        return;
      }
      if (!bursts) {
        bursts = pool();
        scene.add(...bursts.slots);
      }
      let n = 0,
        flash = 0;
      for (let i = 0; i < (edit.short ? shortCues : cues).length; i++) {
        const cue = edit.short
            ? shortCues[i]
            : cues[i] * (world.film ? 0.735 : 1),
          t = age - cue;
        if (t < 0 || t >= 6) continue;
        const o = bursts.slots[n++],
          j = i + (world.film ? 0 : event.day * 7);
        o.visible = true;
        o.position.set(
          295 + Math.sin(j * 2.4) * 13,
          0,
          373 + Math.cos(j * 2.1) * 17,
        );
        const u = o.material.uniforms;
        u.age.value = t;
        u.pattern.value = j % 4;
        u.tint.value.set(palette[j % 5]);
        flash += Math.exp(-4 * Math.abs(t - 1.55));
        if (previous < cue) sound(o.position, true);
        if (previous < cue + 1.55 && t >= 1.55) sound(o.position, false);
      }
      for (; n < bursts.slots.length; n++) bursts.slots[n].visible = false;
      world.flash.value = Math.min(1, flash);
      previous = age;
    },
  };
}
