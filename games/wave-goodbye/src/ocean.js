import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js';
import { ShaderStore } from '@babylonjs/core/Engines/shaderStore.js';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { wave, W, SHORE, ss } from './wave.js';

const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }`;

const SEA = `
uniform float uTime,uH,uTan,uChop,uStrength; uniform vec2 uW;
float ssb(float a,float b,float v){ return smoothstep(a,b,v); }
float chop(vec2 p){ float calm=1.-smoothstep(${(SHORE - 120).toFixed(1)},${(SHORE + 6).toFixed(1)},p.y);
  return uChop*(.15+.85*calm)*(.42*sin(p.x*.13+p.y*.05+uTime*.9)+.34*sin(p.y*.17-p.x*.06-uTime*1.1+1.7)
  +.2*sin(p.x*.31+p.y*.27+uTime*1.6)+.14*sin(p.x*-.43+p.y*.39-uTime*1.9)); }
vec3 ridge(vec2 p){ float u=p.x-uW.x; float q=p.y-(uW.y-uTan*u-.012*u*u);
  float e=1.-smoothstep(${(W * .85).toFixed(3)},${(W * 2.1).toFixed(3)},abs(u));
  e*=(1.-.16*min(u*u/${(W * W).toFixed(1)},1.6))*(1.+.045*sin(u*.5+uTime*1.7)+.03*sin(u*1.15-uTime*2.3));
  float pr=q>0.?exp(-q*q/11.5):exp(-q*q/50.); return vec3(q,pr,e); }
float height(vec2 p){ vec3 r=ridge(p); float k=r.x-7.; return chop(p)+uH*r.z*(r.y-.16*exp(-k*k/14.)); }`;

ShaderStore.ShadersStore.seaVertexShader = `precision highp float;
attribute vec3 position; uniform mat4 viewProjection; varying vec2 vP; varying vec3 vPos; uniform vec2 uCentre;
${SEA}
void main(){ vec2 p=position.xz+uCentre; vec3 r=ridge(p); float y=height(p);
  vP=p; float curl=smoothstep(3.,6.5,uH);
  vPos=vec3(p.x,y,p.y+r.z*r.y*r.y*uH*.28*curl);
  gl_Position=viewProjection*vec4(vPos,1.); }`;

ShaderStore.ShadersStore.seaFragmentShader = `precision highp float;
varying vec2 vP; varying vec3 vPos;
uniform vec3 uCam,uDeep,uLight,uHor,uGlow,uSunDir,uSunCol; uniform vec2 uFog; uniform vec4 uReef[4]; uniform vec4 uWind[3]; uniform float uFoam,uGlit;
${NOISE}${SEA}
void main(){
  float e=.3; float h=height(vP), d=length(vPos-uCam);
  vec3 n=normalize(vec3(h-height(vP+vec2(e,0.)),e,h-height(vP+vec2(0.,e))));
  float far=1.-smoothstep(60.,420.,d);
  float n1=noise(vP*.55+vec2(uTime*.35,-uTime*.2)), n2=noise(vP*1.3-vec2(uTime*.4,uTime*.3));
  vec3 nd=normalize(n+vec3(n1-.5,0.,n2-.5)*(.18+.12*uChop));
  vec3 V=normalize(uCam-vPos);
  float fres=pow(1.-max(dot(nd,V),0.),3.);
  float lit=.42+.9*dot(n,normalize(vec3(-.35,.35,-.8)))*.5+(n1-.5)*.22;
  float band=floor(lit*6.+.5*n2)/6.;
  vec3 col=mix(uDeep,uLight,clamp(mix(lit,band,.6),0.,1.)*.85);
  col=mix(col,uHor,clamp(fres*.75,0.,.7));
  // light on the water
  vec3 R=reflect(-V,nd); float s=max(dot(R,uSunDir),0.);
  float gl=pow(s,26.)*.38+smoothstep(.962,.99,s)*smoothstep(.56,.62,n2)*.62; col+=uSunCol*gl*uGlit;
  // the wave itself
  vec3 r=ridge(vP); float q=r.x,pr=r.y,en=r.z; float u=vP.x-uW.x;
  float tall=clamp((uH-1.)/5.8,0.,1.); float st=uStrength;
  float body=en*pow(pr,.8);
  vec3 glow=mix(vec3(.20,.30,.40),uGlow,.25+.75*st);
  vec3 bodyCol=mix(glow*.5,glow,pow(pr,2.2)*(.65+.35*tall));
  float strk=noise(vec2(u*1.15,q*.16+uTime*1.1)); bodyCol+=glow*.45*smoothstep(.62,.7,strk)*(.35+.65*tall);
  col=mix(col,bodyCol,clamp(body*1.05,0.,.94));
  // sparks of light living in it
  vec2 cg=vec2(u*1.6,q*1.6+uTime*2.2); float sp=hash(floor(cg)); vec2 cf=fract(cg)-.5;
  col+=glow*1.3*step(.93,sp)*smoothstep(.22,.05,length(cf))*body*st*(.5+.5*sin(uTime*4.+sp*90.));
  // foam: crest, spill, trail, and a line showing how far you reach
  float lace=noise(vec2(vP.x*1.7,vP.y*1.7-uTime*.8))*.6+noise(vP*4.1)*.4;
  float crest=smoothstep(.80,.97,pr+(lace-.5)*.24)*smoothstep(.05,.5,en);
  float spill=q>0.?smoothstep(.12,.7,pr)*smoothstep(.52,.66,noise(vec2(u*1.5,q*.5-uTime*2.6)))*tall*en:0.;
  float te=1.-smoothstep(8.,24.,abs(u)+q*-.12);
  float trail=q<0.?smoothstep(.55+min(-q*.011,.4),.62+min(-q*.011,.4),lace)*te*smoothstep(-42.,-6.,q)*(.35+.65*tall):0.;
  float lip=smoothstep(.55,.0,abs(q-7.2+(lace-.5)*1.1))*smoothstep(.1,.6,en)*.5;
  float white=clamp(crest+spill*.7+trail*.55+lip,0.,1.);
  // shallows
  for(int i=0;i<4;i++){ vec4 k=uReef[i]; if(k.z>0.){ float rd=length((vP-k.xy)*vec2(1.,.8))/k.z+(n1-.5)*.35;
    float m=1.-smoothstep(.75,1.,rd); col=mix(col,vec3(.62,.80,.70)*(.55+.45*length(uHor)),m*.62*(1.-body*.7));
    white=max(white,m*smoothstep(.60,.70,lace)*.85); white=max(white,smoothstep(.09,.0,abs(rd-.95))*.6);} }
  // wind on the water
  for(int i=0;i<3;i++){ vec4 k=uWind[i]; if(k.z>0.){ vec2 a=abs(vP-k.xy)/k.zw; float m=(1.-smoothstep(.7,1.,a.x*1.))*(1.-smoothstep(.8,1.,a.y));
    float l=noise(vec2(vP.x*.9,vP.y*.07-uTime*2.4)); col=mix(col,vec3(.75,.95,1.),m*(.16+.55*smoothstep(.56,.68,l))*(1.-body*.5)); } }
  // surf along the coast
  float sh=vP.y-${SHORE.toFixed(1)}+6.*sin(vP.x*.05); float surf=smoothstep(-26.,0.,sh);
  white=max(white,surf*smoothstep(.6,.66,noise(vec2(vP.x*.12,sh*.35-uTime*.5))+lace*.18)*.8*uFoam);
  col=mix(col,mix(vec3(.84,.97,.98),uHor,.12)*(.8+.2*length(uHor)),white*mix(.5,1.,far));
  col=mix(col,uHor,smoothstep(uFog.x,uFog.y,d));
  gl_FragColor=vec4(col,1.);
}`;

ShaderStore.ShadersStore.skyVertexShader = `precision highp float; attribute vec3 position; uniform mat4 worldViewProjection; varying vec3 vD;
void main(){ vD=position; gl_Position=worldViewProjection*vec4(position,1.); }`;
ShaderStore.ShadersStore.skyFragmentShader = `precision highp float; varying vec3 vD;
uniform vec3 uTop,uHor,uSunDir,uSunCol; uniform float uStars,uCloud,uTime,uFlash,uSunSize;
${NOISE}
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
  vec3 col=mix(uHor,uTop,pow(clamp(y*1.9,0.,1.),.62));
  float s=dot(d,uSunDir);
  col+=uSunCol*(pow(max(s,0.),18.)*.28+pow(max(s,0.),220.)*.35);
  vec2 g=vec2(atan(d.x,d.z)*46.,asin(clamp(d.y,-1.,1.))*46.); vec2 c=floor(g); float k=hash(c);
  vec2 o=vec2(hash(c+7.),hash(c+19.))*.6+.2; float tw=.6+.4*sin(uTime*1.6+k*70.);
  col+=vec3(.9,.95,1.)*step(.86,k)*smoothstep(.10,.02,length(fract(g)-o))*uStars*tw*smoothstep(.03,.25,y);
  float disc=smoothstep(uSunSize,uSunSize+.0006,s); col=mix(col,uSunCol*1.15+.12,disc);
  vec2 cp=d.xz/(y+.16)*1.25+vec2(uTime*.012,0.); float f=noise(cp)*.55+noise(cp*2.3+4.)*.3+noise(cp*5.1)*.15;
  float cl=smoothstep(.62-uCloud*.36,.72-uCloud*.30,f)*smoothstep(.0,.05,y)*(1.-smoothstep(.45,.85,y)*(1.-uCloud));
  col=mix(col,mix(uHor,uTop,.45)*(1.-uCloud*.25)+uSunCol*.10+uFlash*.5,cl*(.35+.5*uCloud));
  col+=uFlash*vec3(.35,.42,.55);
  gl_FragColor=vec4(col,1.); }`;

function axis(neg, nearA, nearB, pos, step, grow) {
  const out = []; for (let v = nearA; v <= nearB; v += step) out.push(v);
  let v = nearB, s = step; while (v < pos) { s *= grow; v += s; out.push(v); }
  v = nearA; s = step; while (v > neg) { s *= grow; v -= s; out.unshift(v); }
  return out;
}

export function makeOcean(scene) {
  const xs = axis(-900, -34, 34, 900, .85, 1.17), zs = axis(-60, -12, 24, 1300, .55, 1.09);
  const pos = [], idx = [];
  for (const z of zs) for (const x of xs) pos.push(x, 0, z);
  const n = xs.length;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n + 1, a + 1, a, a + n, a + n + 1); }
  const mesh = new Mesh('sea', scene); const vd = new VertexData(); vd.positions = pos; vd.indices = idx; vd.applyToMesh(mesh);
  mesh.alwaysSelectAsActiveMesh = true; mesh.isPickable = false;
  const mat = new ShaderMaterial('sea', scene, { vertex: 'sea', fragment: 'sea' }, {
    attributes: ['position'],
    uniforms: ['viewProjection', 'uCentre', 'uTime', 'uH', 'uTan', 'uChop', 'uStrength', 'uW', 'uCam', 'uDeep', 'uLight', 'uHor', 'uGlow', 'uSunDir', 'uSunCol', 'uFog', 'uReef', 'uWind', 'uFoam', 'uGlit'],
  });
  mat.backFaceCulling = false; mesh.material = mat;
  const sky = CreateSphere('sky', { diameter: 1000, segments: 24 }, scene);
  sky.infiniteDistance = true; sky.isPickable = false; sky.applyFog = false; sky.alwaysSelectAsActiveMesh = true;
  const sm = new ShaderMaterial('sky', scene, { vertex: 'sky', fragment: 'sky' }, {
    attributes: ['position'], uniforms: ['worldViewProjection', 'uTop', 'uHor', 'uSunDir', 'uSunCol', 'uStars', 'uCloud', 'uTime', 'uFlash', 'uSunSize'],
  });
  sm.backFaceCulling = false; sm.disableDepthWrite = true; sky.material = sm; sky.renderingGroupId = 0; mesh.renderingGroupId = 0;
  return { mesh, mat, sky, skyMat: sm };
}

// colours by how far across you are
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const KEYS = [
  { p: 0, top: '#0c1526', hor: '#33495c', deep: '#0b1c2c', light: '#2a5566', glow: '#3fe0c8', sun: '#9fb8c8', stars: 0, cloud: 1, chop: 1.5, fog: 260, amb: .62, sd: [.1, .4, 1], size: 2 },
  { p: .10, top: '#0b1430', hor: '#2f4d6e', deep: '#0a1b38', light: '#23567a', glow: '#3deccd', sun: '#c6d6e6', stars: .3, cloud: .7, chop: 1.0, fog: 330, amb: .62, sd: [.16, .36, 1], size: .9985 },
  { p: .24, top: '#060b26', hor: '#234a7c', deep: '#07153a', light: '#1a4c80', glow: '#38f2d2', sun: '#e8efff', stars: 1, cloud: .22, chop: .55, fog: 420, amb: .66, sd: [.2, .32, 1], size: .9985 },
  { p: .58, top: '#0d1144', hor: '#4a4a94', deep: '#101a50', light: '#2f63a0', glow: '#48eede', sun: '#ffeccc', stars: .9, cloud: .3, chop: .5, fog: 480, amb: .7, sd: [.24, .2, 1], size: .9985 },
  { p: .82, top: '#2c3480', hor: '#d08a9c', deep: '#29397c', light: '#7d86c8', glow: '#6ff0dc', sun: '#ffc6a0', stars: .3, cloud: .4, chop: .42, fog: 900, amb: .85, sd: [-.1, .05, 1], size: 2 },
  { p: 1, top: '#5a7cc6', hor: '#ffc096', deep: '#35619c', light: '#e0a4a4', glow: '#8cf5de', sun: '#ffd9a0', stars: 0, cloud: .35, chop: .3, fog: 1500, amb: 1, sd: [-.12, .09, 1], size: .9975 },
  { p: 2, top: '#4aa8e6', hor: '#ffeccb', deep: '#1f7f9e', light: '#8adcd2', glow: '#aef7e6', sun: '#fff2d0', stars: 0, cloud: .25, chop: .22, fog: 1500, amb: 1.15, sd: [.5, .6, .4], size: .999 },
].map(k => ({ ...k, top: hex(k.top), hor: hex(k.hor), deep: hex(k.deep), light: hex(k.light), glow: hex(k.glow), sun: hex(k.sun) }));

export function palette(p) {
  let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = ss(a.p, b.p, p), o = {};
  for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * t) : a[k] + (b[k] - a[k]) * t;
  if (a.size > 1 !== b.size > 1) o.size = t > .5 ? b.size : a.size;
  const l = Math.hypot(...o.sd); o.sd = o.sd.map(v => v / l);
  return o;
}
export const v3 = a => new Vector3(a[0], a[1], a[2]);
