import { storm } from "./islandEvents";
import { world } from "./clock";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { height } from "./terrain";
export const time = { value: 0 },
  dusk = world.dusk;
export const night = world.night,
  immersion = { value: 0 },
  wake = { value: new T.Vector3(0, 0, -100) };
const noise = `
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fb(vec2 p){return .53*n(p)+.27*n(p*2.2)+.13*n(p*4.7)+.07*n(p*10.);}
`;
const end = (fog: string) => `
#include <tonemapping_fragment>
#include <colorspace_fragment>
${fog}
}`;
import { edit } from "./film";
const solar = { value: new T.Vector3() },
  flash = world.flash;
export class LightingManager {
  lastShadow = -1;
  sun = new T.DirectionalLight(0xffedce, 2.35);
  sky = new T.Mesh(
    new T.SphereGeometry(5700, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        dusk,
        night,
        solar,
        flash,
        immersion,
        storm: { value: 0 },
        waterFog: { value: new T.Color() },
      },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        noise +
        `varying vec3 v;uniform float storm;uniform vec3 waterFog;uniform float immersion;uniform float dusk,night,flash;uniform vec3 solar;
 void main(){
 vec3 d=normalize(v);float h=max(d.y,0.);
 vec3 sky=mix(mix(vec3(.79,.92,1.),vec3(.025,.31,.7),pow(h,.42)),mix(vec3(1.6,.52,.21),vec3(.105,.09,.28),pow(h,.55)),dusk);
 float a=distance(d,solar);
 float f=fb(d.xz*3./(h+.07));
 sky=mix(sky,mix(vec3(1.35),vec3(1.,.46,.31),dusk)*(.65+f*.55),smoothstep(.52,.71,f)*smoothstep(.02,.18,h));
 float blue=smoothstep(.12,.65,night);
 vec3 violet=mix(vec3(.82,.285,.155),vec3(.041,.073,.385),smoothstep(0.,.19,h));
 sky=mix(sky,violet*(.82+.45*f),blue);
 sky=mix(sky,vec3(.006,.012,.044)+vec3(.014,.02,.056)*f+step(.9993,hash(floor(d.xz*600.)))*smoothstep(.08,.3,h),night*night);
 sky+=vec3(.084,.058,.23)*4.*night*(1.-night)*smoothstep(0.,.27,h);
 sky=mix(sky,vec3(.18,.246,.30)*(.48+f),storm*.86);
 sky+=flash*vec3(.065,.028,.016)*pow(max(0.,dot(d,normalize(vec3(295.,74.,373.)-cameraPosition))),18.);
 gl_FragColor=vec4(sky+(1.-night)*vec3(1.,.74,.4)*(.032/(.025+a)+6.*(1.-smoothstep(.018,.021,a))),1.);
 ` +
        end(
          "gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(waterFog,1.)).rgb,immersion);",
        ),
    }),
  );
  constructor(public scene: T.Scene) {
    const s = this.sun;
    s.castShadow = true;
    s.shadow.autoUpdate = false;
    s.shadow.mapSize.set(2048, 2048);
    Object.assign(s.shadow.camera, {
      left: -85,
      right: 85,
      top: 85,
      bottom: -85,
      far: 500,
    });
    s.shadow.normalBias = 0.07;
    scene.add(
      s,
      s.target,
      this.sky,
      new T.HemisphereLight(0xd1eeff, 0x968266, 1.52),
    );
    scene.fog = new T.FogExp2(0xc4e4ec, 0.00125);
    this.sky.material.uniforms.waterFog.value = scene.fog.color;
  }
  update(p: T.Vector3) {
    this.sky.position.copy(p);
    // Refresh moving foliage shadows at 12 Hz, and immediately on a camera cut.
    if (time.value - this.lastShadow >= 1 / 12) {
      this.sun.shadow.needsUpdate = true;
      this.lastShadow = time.value;
    }
    const s = this.sun;
    this.sky.material.uniforms.storm.value = edit.short
      ? edit.rain
      : storm.value;
    const angle = ((world.hour - 6) * Math.PI) / 12;
    solar.value.set(-Math.cos(angle), Math.sin(angle) + 0.07, 0.27).normalize();
    if (
      Math.hypot(
        s.target.position.x - p.x,
        s.target.position.y - Math.min(p.y, 95),
        s.target.position.z - p.z,
      ) > 10
    ) {
      s.target.position.copy(p);
      s.target.position.y = Math.min(p.y, 95);
      s.shadow.needsUpdate = true;
    }
    s.position.copy(s.target.position).addScaledVector(solar.value, 210);
    s.shadow.intensity = (1 - night.value) * 0.88;
  }
}
export class OceanManager {
  water = new Reflector(new T.PlaneGeometry(9000, 9000, 256, 256), {
    textureWidth: 512,
    textureHeight: 512,
  });
  depth = new T.DataTexture(new Uint8Array(1024 ** 2), 1024, 1024, T.RedFormat);
  constructor(scene: T.Scene) {
    const w = this.water,
      m = w.material as T.ShaderMaterial,
      b = this.depth;
    for (let i = 0; i < 1024 ** 2; i++)
      b.image.data![i] = Math.min(
        255,
        Math.max(
          0,
          16 - height((i % 1024) - 511.5, Math.floor(i / 1024) - 511.5) * 12,
        ),
      );
    b.magFilter = b.minFilter = T.LinearFilter;
    b.needsUpdate = true;
    Object.assign(m.uniforms, {
      time,
      dusk,
      solar,
      flash,
      night,
      immersion,
      wake,
      bathy: { value: b },
      waterFog: { value: scene.fog!.color },
    });
    m.transparent = true;
    m.depthWrite = false;
    m.side = T.DoubleSide;
    m.forceSinglePass = true;
    m.vertexShader = `uniform mat4 textureMatrix;uniform float time;varying vec4 uvR;varying vec3 p;
 void main(){vec3 a=position;a.z+=.082*sin(time*.84+a.y*.041+a.x*.027)+.047*sin(a.x*.067-time*.73);
 p=(modelMatrix*vec4(a,1.)).xyz;uvR=textureMatrix*vec4(a,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
    m.fragmentShader =
      noise +
      `uniform sampler2D tDiffuse,bathy;uniform float time,dusk,night,immersion;uniform vec3 solar,wake,waterFog;uniform float flash;varying vec4 uvR;varying vec3 p;
 void main(){
 vec2 q=p.xz;vec3 eye=normalize(cameraPosition-p);
 float dep=texture2D(bathy,q/1024.+.5).r*21.25-1.333;
 dep=mix(dep,18.,smoothstep(483.,512.,max(abs(q.x),abs(q.y))));
 float swell=sin(q.y*.64+q.x*.19-time*1.1);
 float rip=fb(q*vec2(.65,1.8)+time*.45+.24*swell)+.33*n(q*5.-time);
 vec3 norm=normalize(vec3((rip-.65)*.29,1.,(n(q*1.7-time*.6)-.5)*.14));
 vec3 ref=texture2D(tDiffuse,uvR.xy/max(.0001,uvR.w)+norm.xz*.17).rgb;
 ref=mix(waterFog,ref,smoothstep(.025,.33,cameraPosition.y));
 vec3 c=mix(vec3(.14,.88,.72),vec3(.004,.38,.43),smoothstep(0.,4.,dep));
 c=mix(c,vec3(.004,.064,.18),smoothstep(3.,12.,dep))*(.69+.48*rip+.24*n(q*.22));
 c=mix(c*(1.-.6*dusk),ref,.065+.64*pow(1.-max(0.,dot(eye,norm)),3.));
 float spec=max(0.,dot(reflect(-eye,norm),solar));
 c+=vec3(1.,.78,.44)*pow(spec,480.)*4.;
 float swash=dep+.16*swell+.14*sin(time*1.8+q.x*.22)+.48*(rip-.6);
 float foam=(1.-smoothstep(.07,.35,swash))*(.65+.35*smoothstep(.31,.74,rip));
 foam+=.42*(1.-smoothstep(.02,.11,abs(swash-.45)))*smoothstep(.4,.69,rip);
 c=mix(c, mix(vec3(.58,.79,.89),vec3(1.,.49,.27),dusk),smoothstep(850.,3200.,length(q))*.94);
 float glow=pow(smoothstep(.51,.94,rip),2.)*(1.-smoothstep(.1,1.5,dep))*smoothstep(-.22,.02,dep);
 float trail=exp(-distance(q,wake.xy)*1.6-max(0.,time-wake.z)*1.4)*rip;
 c=mix(c,vec3(1.4),foam*.88);
 c=mix(c,c*.055+ref*.29+vec3(.002,.48,1.2)*(glow+trail),night);
 vec2 bearing=normalize(vec2(295.,373.)-cameraPosition.xz);
 float path=pow(max(0.,dot(normalize(q-cameraPosition.xz),bearing)),90.);
 c+=vec3(.86,.34,.13)*flash*path*pow(rip,3.)*smoothstep(0.,4.,dep);
 vec3 below=mix(vec3(.006,.155,.24),vec3(.39,.95,1.12),smoothstep(.42,.86,-eye.y+rip*.22))*(.5+.65*rip)*(1.-.88*night);
 float span=length(cameraPosition-p);
 float extinction=1.-exp(-span*(.068+.003*max(0.,-cameraPosition.y)));
 float edge=smoothstep(.025,.31,abs(cameraPosition.y));
 float coverage=mix(smoothstep(.12,2.1,span)*.34,1.,edge);
 c=mix(waterFog,c,edge);
 below=mix(waterFog,below,edge);
 gl_FragColor=vec4(mix(c,below,immersion),coverage*mix(clamp(.44+.56*smoothstep(0.,1.6,dep)+foam,0.,1.),1.,immersion));
 ` +
      end(`
 // Fog and the scene clear are in output space, after tone mapping.
 gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(waterFog,1.)).rgb,immersion*extinction);
 `);
    w.rotation.x = -Math.PI / 2;
    scene.add(w);
  }
}
