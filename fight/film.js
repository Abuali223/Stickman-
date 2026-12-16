// ===== ROOFTOP DUEL: a white stickman (blue lightning) fights a black stickman (red energy). 9:16, 54 s =====
// One world with fixed positions; every shot is a camera on it. Everything is a pure function of time t,
// so any frame renders the same no matter what was rendered before it.
import * as T from 'three';
import {clamp,lerp,ease,seg,V,rng,ik3,gait} from './lib3d.js';

const W=1080,H=1920,FPS=30,DUR=54;
const CUTS=[0,120,198,270,342,420,492,594,678,810,930,1050,1158,1242,1320,1398,1488,1620];
const EV=[],say=(t,k)=>EV.push({t:+t.toFixed(3),k});
const R=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H,false);R.setPixelRatio(1);R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(55,W/H,.08,1500);
const UPV=V(0,1,0),PI=Math.PI;
const hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const pulse=(t,a,b)=>Math.sin(clamp((t-a)/(b-a))*PI);
const decay=(t,t0,k)=>t<t0?0:Math.exp(-(t-t0)*k);
const C=h=>new T.Color(h);
const BLUE=C('#3aa8ff'),BLUE2=C('#8fe3ff'),RED=C('#ff2a2a'),RED2=C('#ff8a3a'),WHITE=C('#ffffff'),PURP=C('#c65bff');

// ---------- light model shared by every lit surface: cool moonlight, dark ambient, three moving energy lights ----------
const U={key:{value:V(-.5,.72,.45).normalize()},keyC:{value:new T.Color(.36,.42,.78)},amb:{value:new T.Color(.12,.1,.22)},
 lp:{value:[V(),V(),V()]},lc:{value:[new T.Color(),new T.Color(),new T.Color()]},li:{value:[0,0,0]},
 fogC:{value:new T.Color(.25,.14,.36)},fogN:{value:30},fogF:{value:420}};
const TV=`varying vec3 vN,vP;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const TF=`uniform vec3 col,rimC,key,keyC,amb,fogC;uniform float rimK,lift,fogN,fogF;uniform vec3 lp[3],lc[3];uniform float li[3];uniform sampler2D map;uniform bool hasMap;
varying vec3 vN,vP;varying vec2 vU;
void main(){vec3 base=col;if(hasMap)base=texture2D(map,vU).rgb;vec3 N=normalize(vN),Vw=normalize(cameraPosition-vP);
 float d=dot(N,key);vec3 L=amb+keyC*(smoothstep(-.05,.05,d)*.6+smoothstep(.5,.56,d)*.32);vec3 E=vec3(0.);
 for(int i=0;i<3;i++){vec3 q=lp[i]-vP;float r=length(q);float a=li[i]/(1.+r*r*.55);E+=lc[i]*a*(.25+.75*smoothstep(-.15,.3,dot(N,q/max(r,1e-3))));}E=min(E,vec3(1.5));
 vec3 c=base*(L+E)+base*lift;float f=1.-max(dot(N,Vw),0.);float rim=smoothstep(.55,.72,f);c+=rim*(rimC*rimK+E*.45);
 vec3 hi=max(c-.78,0.);c=min(c,vec3(.78))+hi/(1.+hi*2.2);c=mix(c,fogC,smoothstep(fogN,fogF,length(cameraPosition-vP)));gl_FragColor=vec4(c,1.);}`;
function toon(c,o={}){return new T.ShaderMaterial({vertexShader:TV,fragmentShader:TF,uniforms:{col:{value:C(c)},rimC:{value:C(o.rim||'#000000')},rimK:{value:o.rimK??0},lift:{value:o.lift??0},map:{value:o.map||null},hasMap:{value:!!o.map},...U}})}
const UVS=`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
function glowMat(c){return new T.ShaderMaterial({vertexShader:UVS,fragmentShader:`uniform vec3 col,fogC;uniform float fogN,fogF;varying vec3 vP;void main(){gl_FragColor=vec4(mix(col,fogC,smoothstep(fogN,fogF,length(cameraPosition-vP))*.6),1.);}`,uniforms:{col:{value:C(c)},fogC:U.fogC,fogN:U.fogN,fogF:U.fogF}})}
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t};

// ---------- sky: night gradient, stars, a big moon in the -x direction (behind the hero) ----------
const MOON=V(-.9,.3,-.3).normalize();
const sky=new T.Mesh(new T.SphereGeometry(1200,40,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{md:{value:MOON}},
 vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
 fragmentShader:`uniform vec3 md;varying vec3 vD;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(vec3(.25,.14,.36),vec3(.03,.025,.09),smoothstep(0.,.6,y));c=mix(c,vec3(.62,.26,.46),smoothstep(.2,0.,y)*.7);
 if(y<0.)c=mix(vec3(.25,.14,.36),vec3(.12,.07,.2),smoothstep(0.,-.25,y));
 vec2 g=vec2(atan(d.z,d.x)*130.,y*130.);vec2 cl=floor(g);vec2 f=fract(g)-.5;c+=vec3(step(.986,h(cl))*smoothstep(.16,0.,length(f))*smoothstep(.06,.4,y))*.9;
 float m=dot(d,md);c+=vec3(1.,.96,.88)*smoothstep(.99935,.9996,m)+vec3(.55,.45,.85)*pow(max(m,0.),400.)*.7+vec3(.4,.25,.5)*pow(max(m,0.),18.)*.3;
 gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-10;sc.add(sky);

// ---------- the city: one instanced draw for every tower, windows drawn by the shader ----------
const GROUND=-80;
const city=(()=>{const r=rng(11),L=[];const add=(x,z,w,d,top)=>L.push([x,z,w,d,top]);
 add(1,0,15,12,-.3);                                               // our own building under the roof slab
 for(let i=0;i<150;i++){const a=r()*PI*2,ds=14+r()*60,x=1+Math.cos(a)*ds,z=Math.sin(a)*ds;if(Math.abs(x-1)<13&&Math.abs(z)<12)continue;add(x,z,5+r()*10,5+r()*10,-55+r()*48)}
 for(let i=0;i<260;i++){const a=r()*PI*2,ds=80+r()*300,x=Math.cos(a)*ds,z=Math.sin(a)*ds;add(x,z,9+r()*18,9+r()*18,-30+Math.pow(r(),1.7)*110)}
 for(let i=0;i<46;i++){const x=-70-r()*230,z=(r()-.5)*300;add(x,z,10+r()*16,10+r()*16,8+r()*95)}   // tall skyline behind the hero
 const m=new T.ShaderMaterial({uniforms:{fogC:U.fogC,fogN:U.fogN,fogF:U.fogF},
  vertexShader:`varying vec3 vP,vL,vN,vS;varying float vK;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vP=w.xyz;vL=position;
   vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vK=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
   vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 fogC;uniform float fogN,fogF;varying vec3 vP,vL,vN,vS;varying float vK;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){vec3 N=normalize(vN);vec3 q=vL*vS;float fd=length(cameraPosition-vP);vec3 base=vec3(.06,.055,.11)+vec3(.02,.015,.04)*vK;
    vec3 c=base*(.7+.5*max(dot(N,normalize(vec3(-.5,.7,.45))),0.));
    if(abs(N.y)<.5){vec2 uv=abs(N.x)>.5?vec2(q.z,q.y):vec2(q.x,q.y);vec2 cs=vec2(1.7,2.4);vec2 cl=floor(uv/cs),f=fract(uv/cs);
     float win=step(.2,f.x)*step(f.x,.8)*step(.25,f.y)*step(f.y,.78);float on=step(.52,h(cl+vK*91.7+N.x*3.1));
     vec3 wc=mix(vec3(1.,.74,.42),vec3(.45,.82,1.),step(.72,h(cl*1.7+vK*13.)));wc=mix(wc,vec3(1.,.4,.8),step(.93,h(cl*2.3+vK)));
     vec3 lit=mix(c,wc*(.55+.45*h(cl+5.)),win*on);float far=smoothstep(90.,380.,fd);c=mix(lit,c+wc*.16*.5,far);
     c*=mix(.55,1.,smoothstep(-80.,-20.,vP.y));}
    c=mix(c,fogC,smoothstep(fogN,fogF,fd));gl_FragColor=vec4(c,1.);}`});
 const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,L.length),M=new T.Matrix4(),Q=new T.Quaternion();
 L.forEach(([x,z,w,d,top],i)=>{M.compose(V(x,(top+GROUND)/2,z),Q,V(w,top-GROUND,d));im.setMatrixAt(i,M)});sc.add(im);
 // neon crowns on some towers
 const nl=L.filter((b,i)=>i>0&&b[4]>-25&&r()<.3),nm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({uniforms:{fogC:U.fogC,fogN:U.fogN,fogF:U.fogF},
  vertexShader:`varying vec3 vP,vC;void main(){vC=instanceColor;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 fogC;uniform float fogN,fogF;varying vec3 vP,vC;void main(){gl_FragColor=vec4(mix(vC,fogC,smoothstep(fogN,fogF,length(cameraPosition-vP))*.55),1.);}`}),nl.length);
 const NC=[C('#3ef2ff'),C('#ff3fd2'),C('#7a5cff'),C('#ffb03a')];
 nl.forEach(([x,z,w,d,top],i)=>{M.compose(V(x,top-1.2,z),Q,V(w*1.01,.5,d*1.01));nm.setMatrixAt(i,M);nm.setColorAt(i,NC[Math.floor(r()*4)])});sc.add(nm);
 // street grid far below
 const gm=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.ShaderMaterial({uniforms:{fogC:U.fogC,fogN:U.fogN,fogF:U.fogF},vertexShader:UVS,
  fragmentShader:`uniform vec3 fogC;uniform float fogN,fogF;varying vec3 vP;void main(){vec2 g=abs(fract(vP.xz/24.+.5)-.5)*24.;float st=smoothstep(1.6,.6,min(g.x,g.y));
   vec3 c=vec3(.04,.03,.07)+vec3(1.,.55,.25)*st*.55;gl_FragColor=vec4(mix(c,fogC,smoothstep(fogN,fogF,length(cameraPosition-vP))),1.);}`}));
 gm.rotation.x=-PI/2;gm.position.y=GROUND;sc.add(gm);return {L}})();

// ---------- the rooftop: slab x -6.5..8.5, z -6..6, top at y 0. Helipad centred at x -0.5 ----------
const RX0=-6.5,RX1=8.5,RZ=6;
const roofTex=tex(1024,820,(g,w,h)=>{g.fillStyle='#4a4f68';g.fillRect(0,0,w,h);const r=rng(3);
 for(let i=0;i<2600;i++){const v=r();g.fillStyle=v<.5?'rgba(20,18,40,.10)':'rgba(140,140,180,.06)';const s=2+r()*10;g.fillRect(r()*w,r()*h,s,s)}
 g.strokeStyle='rgba(22,20,40,.55)';g.lineWidth=3;for(let x=0;x<w;x+=102.4){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=102.4){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 for(let i=0;i<14;i++){g.fillStyle='rgba(15,12,30,.16)';g.beginPath();g.ellipse(r()*w,r()*h,30+r()*90,20+r()*50,r()*3,0,7);g.fill()}
 const cx=(-.5-RX0)/15*w,cy=h/2;g.strokeStyle='#e8c24a';g.lineWidth=16;g.beginPath();g.arc(cx,cy,215,0,7);g.stroke();g.lineWidth=6;g.beginPath();g.arc(cx,cy,180,0,7);g.stroke();
 g.fillStyle='#e8c24a';g.fillRect(cx-90,cy-70,180,30);g.fillRect(cx-90,cy+40,180,30);g.fillRect(cx-15,cy-70,30,140)});
const mRoof=toon('#ffffff',{map:roofTex}),mWall=toon('#3c4058'),mMetal=toon('#6a7090',{rim:'#9fb0ff',rimK:.15}),mDark=toon('#262838');
const box=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);sc.add(o);return o};
const cyl=(r1,r2,h,m,x,y,z,s=20)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,s),m);o.position.set(x,y,z);sc.add(o);return o};
{const sl=new T.Mesh(new T.BoxGeometry(15,.6,12),[mWall,mWall,mRoof,mWall,mWall,mWall]);sl.position.set(1,-.3,0);sc.add(sl);
 const lh=.55,lt=.28;box(15,lh,lt,mWall,1,lh/2,RZ-lt/2);box(15,lh,lt,mWall,1,lh/2,-RZ+lt/2);box(lt,lh,12,mWall,RX0+lt/2,lh/2,0);box(lt,lh,12,mWall,RX1-lt/2,lh/2,0);
 for(const [x,z] of [[3.6,-1.0],[6.9,3.9],[-4.7,4.3]]){box(1.0,.8,.8,mMetal,x,.4,z);cyl(.3,.3,.04,mDark,x,.82,z,18)}
 cyl(.95,.95,1.7,mMetal,-4.1,1.75,-4.3,26);cyl(1.0,.95,.2,mDark,-4.1,2.68,-4.3,26);for(const [a,b] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])cyl(.06,.06,.9,mDark,-4.1+a,.45,-4.3+b,8);
 box(2.4,2.5,2.1,mWall,2.1,1.25,-4.85);box(.9,1.7,.05,glowMat('#ffcf8a'),2.1,.85,-3.79);box(2.6,.15,2.3,mDark,2.1,2.55,-4.85);
 cyl(.07,.1,7,mMetal,6.5,3.5,-4.6,8);for(let i=0;i<5;i++){const b=box(1.1-i*.15,.05,.05,mMetal,6.5,1.2+i*1.2,-4.6)}box(.7,.05,.05,mMetal,6.5,6.4,-4.6).rotation.y=PI/2}
const ANT=V(6.5,7.05,-4.6);

// ---------- energy: additive glow sprites (one instanced draw), glow ribbons for bolts, waves and beams, and smoke ----------
function spriteBatch(N,additive){const pg=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry();g.index=pg.index;g.setAttribute('position',pg.attributes.position);g.setAttribute('uv',pg.attributes.uv);
 const P=new T.InstancedBufferAttribute(new Float32Array(N*3),3),Cc=new T.InstancedBufferAttribute(new Float32Array(N*4),4),S=new T.InstancedBufferAttribute(new Float32Array(N*2),2);
 for(const a of [P,Cc,S])a.setUsage(T.DynamicDrawUsage);g.setAttribute('iP',P);g.setAttribute('iC',Cc);g.setAttribute('iS',S);g.instanceCount=0;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,
  vertexShader:`attribute vec3 iP;attribute vec4 iC;attribute vec2 iS;varying vec4 vC;varying vec2 vU;varying float vK;void main(){vC=iC;vU=uv*2.-1.;vK=iS.y;vec4 mv=viewMatrix*vec4(iP,1.);mv.z+=iS.x*.4;mv.xy+=position.xy*iS.x;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:additive?`varying vec4 vC;varying vec2 vU;varying float vK;void main(){float r=length(vU);if(r>1.)discard;float g=mix(exp(-r*r*4.5)*(1.-r*r),pow(1.-r,5.),vK);gl_FragColor=vec4(vC.rgb*g*vC.a,1.);}`
   :`varying vec4 vC;varying vec2 vU;varying float vK;void main(){float r=length(vU);if(r>1.)discard;float a=smoothstep(1.,.2,r)*vC.a;gl_FragColor=vec4(vC.rgb,a);}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=additive?20:15;sc.add(o);let n=0;
 return {reset(){n=0},add(p,size,c,a=1,sharp=0){if(n>=N||a<=.002)return;P.setXYZ(n,p.x,p.y,p.z);Cc.setXYZW(n,c.r,c.g,c.b,a);S.setXY(n,size,sharp);n++},
  flush(){g.instanceCount=n;P.needsUpdate=Cc.needsUpdate=S.needsUpdate=true;P.addUpdateRange?.(0,n*3);}}}
const GL=spriteBatch(5000,true),SM=spriteBatch(600,false);
const NV=90000,rPos=new Float32Array(NV*3),rCol=new Float32Array(NV*4),rUV=new Float32Array(NV*2),rIdx=new Uint32Array(NV*3);
const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rPos,3).setUsage(T.DynamicDrawUsage));rg.setAttribute('rc',new T.BufferAttribute(rCol,4).setUsage(T.DynamicDrawUsage));
rg.setAttribute('uv',new T.BufferAttribute(rUV,2).setUsage(T.DynamicDrawUsage));rg.setIndex(new T.BufferAttribute(rIdx,1).setUsage(T.DynamicDrawUsage));
const ribbon=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:`attribute vec4 rc;varying vec4 vC;varying vec2 vU;void main(){vC=rc;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec4 vC;varying vec2 vU;void main(){float f=1.-abs(vU.y*2.-1.);gl_FragColor=vec4(vC.rgb*pow(f,1.6)*vC.a,1.);}`}));
ribbon.frustumCulled=false;ribbon.renderOrder=21;sc.add(ribbon);
let nv=0,ni=0;const _a=V(),_b=V(),_s=V(),_v=V();
// a camera-facing strip through points; w and alpha may be numbers or per-point functions of k (0..1 along it)
function strip(pts,w,c,a){const n=pts.length;if(n<2||nv+n*2>=NV)return;const base=nv;
 for(let i=0;i<n;i++){const p=pts[i],q0=pts[Math.max(0,i-1)],q1=pts[Math.min(n-1,i+1)],k=i/(n-1);_a.subVectors(q1,q0);_v.subVectors(cam.position,p);_s.crossVectors(_a,_v).normalize();
  const ww=(typeof w=='function'?w(k):w)*.5,aa=typeof a=='function'?a(k):a;
  for(const sd of [-1,1]){rPos[nv*3]=p.x+_s.x*ww*sd;rPos[nv*3+1]=p.y+_s.y*ww*sd;rPos[nv*3+2]=p.z+_s.z*ww*sd;rCol[nv*4]=c.r;rCol[nv*4+1]=c.g;rCol[nv*4+2]=c.b;rCol[nv*4+3]=aa;rUV[nv*2]=k;rUV[nv*2+1]=sd<0?0:1;nv++}}
 for(let i=0;i<n-1;i++){const v=base+i*2;rIdx[ni++]=v;rIdx[ni++]=v+1;rIdx[ni++]=v+2;rIdx[ni++]=v+1;rIdx[ni++]=v+3;rIdx[ni++]=v+2}}
function jag(a,b,seed,amt,depth){let p=[a.clone(),b.clone()];for(let d=0;d<depth;d++){const np=[p[0]];for(let i=0;i<p.length-1;i++){const m=p[i].clone().add(p[i+1]).multiplyScalar(.5),L=p[i].distanceTo(p[i+1])*amt;
 m.x+=(hs(seed,d*91+i*7)-.5)*L;m.y+=(hs(seed+3.1,d*91+i*7)-.5)*L;m.z+=(hs(seed+7.7,d*91+i*7)-.5)*L;np.push(m,p[i+1])}p=np}return p}
const rv=(s,i)=>V(hs(s,i)-.5,hs(s+1.7,i)-.5,hs(s+4.3,i)-.5).normalize();
// lightning: a jagged core, a wide coloured glow and a few forks. seed changes every two frames so it crackles
function bolt(a,b,seed,w,col,I=1,forks=2,amt=.42){const p=jag(a,b,seed,amt,5);strip(p,w*5,col,I*.5);strip(p,w*1.6,BLUE2.r?col:col,I*.6);strip(p,w*.55,WHITE,I);
 const L=a.distanceTo(b);for(let k=0;k<forks;k++){const i=1+Math.floor(hs(seed,k+40)*(p.length-3)),e=p[i].clone().add(rv(seed+k,9).multiplyScalar(L*.28));const bp=jag(p[i],e,seed+k*5.3,.5,3);strip(bp,w*2.4,col,I*.35);strip(bp,w*.4,WHITE,I*.6)}
 GL.add(a,w*26,col,.7*I);GL.add(b,w*20,col,.6*I);}
// sparks: analytic particles from a burst at t0 (deterministic), drawn as short glowing streaks
function sparks(o,t0,t,n,seed,{spd=5,life=.7,g=-7,col=BLUE,w=.025,I=1,dir=null,spread=1,drag=2.2}={}){const dt=t-t0;if(dt<0||dt>life*1.6)return;
 for(let i=0;i<n;i++){const li=life*(.45+.9*hs(seed,i));if(dt>li)continue;const k=dt/li;let v=rv(seed,i).multiplyScalar(spd*(.35+.65*hs(seed+.5,i)));
  if(dir)v.lerp(dir.clone().multiplyScalar(spd*(.6+.6*hs(seed+.9,i))),1-spread);const P=s=>{const e=(1-Math.exp(-drag*s))/drag;return V(o.x+v.x*e,o.y+v.y*e+.5*g*s*s,o.z+v.z*e)};
  const p1=P(dt),p0=P(Math.max(0,dt-.035));strip([p0,p1],w,col,I*(1-k));GL.add(p1,w*5,col,.5*I*(1-k),.6)}}
// soft smoke puffs (normal blending)
function smoke(o,t0,t,n,seed,{spd=1.5,life=1.6,col=C('#2a2236'),size=.9,a=.6,rise=.6}={}){const dt=t-t0;if(dt<0)return;for(let i=0;i<n;i++){const li=life*(.6+.6*hs(seed,i));if(dt>li)continue;const k=dt/li;
 const v=rv(seed,i);const p=o.clone().add(v.multiplyScalar(spd*(1-Math.exp(-2.5*dt))/1.2));p.y+=rise*dt;SM.add(p,size*(.5+k*1.4)*(.7+.6*hs(seed+2,i)),col,a*Math.sin(Math.min(1,k*3)*PI/2)*(1-k))}}

// ---------- the stick figures ----------
const UA=.29,FA=.29,TH=.44,SH=.44;
const cylG=new T.CylinderGeometry(1,1,1,12,1,true),sphG=new T.SphereGeometry(1,18,12);
function setBone(o,a,b,r){o.position.copy(a).add(b).multiplyScalar(.5);_a.subVectors(b,a);const l=_a.length()||1e-4;o.quaternion.setFromUnitVectors(UPV,_a.divideScalar(l));o.scale.set(r,l,r)}
class Stick{
 constructor(o){this.o=o;const g=this.g=new T.Group();sc.add(g);const m=this.m=toon(o.col,{rim:o.rim,rimK:o.rimK,lift:o.lift});
  const bone=()=>{const x=new T.Mesh(cylG,m);g.add(x);return x},ball=r=>{const x=new T.Mesh(sphG,m);x.scale.setScalar(r);g.add(x);return x};
  this.torso=bone();this.neck=bone();this.pj=ball(.07);this.cj=ball(.072);this.L={};
  for(const k of 'lr')this.L[k]={ua:bone(),fa:bone(),th:bone(),sh:bone(),sj:ball(.052),ej:ball(.047),hj:ball(.066),kj:ball(.054),fj:ball(.058),ij:ball(.056)};
  const hd=this.head=new T.Group();g.add(hd);hd.add(new T.Mesh(new T.SphereGeometry(.2,32,22),m));
  this.eyeM=new T.MeshBasicMaterial({color:C(o.eye)});this.eyes=[];
  for(const s of [-1,1]){const e=new T.Mesh(sphG,this.eyeM);e.position.set(s*.072,.03,.176);e.rotation.set(0,s*.38,0);if(o.villain){e.scale.set(.05,.022,.016);e.rotation.z=-s*.42}else e.scale.set(.03,.047,.016);hd.add(e);this.eyes.push(e)}
  if(!o.villain){this.brows=[];for(const s of [-1,1]){const b=new T.Mesh(sphG,this.eyeM);b.scale.set(.045,.011,.012);b.position.set(s*.075,.1,.17);b.rotation.set(0,s*.4,s*.32);hd.add(b);this.brows.push(b)}
   this.mouth=new T.Mesh(sphG,this.eyeM);this.mouth.position.set(0,-.085,.185);this.mouth.rotation.x=-.4;hd.add(this.mouth)}}
 pose(P){const pel=V(P.x,P.y,P.z),yw=(P.yaw||0)+(P.spin||0),q=new T.Quaternion().setFromEuler(new T.Euler((P.lean||0)+(P.flip||0),yw,P.roll||0,'YXZ')),qy=new T.Quaternion().setFromAxisAngle(UPV,yw);
  const Lw=v=>V(v[0],v[1],v[2]).applyQuaternion(q).add(pel),G=v=>V(v[0],0,v[2]).applyQuaternion(qy).add(V(P.x,.058+(v[1]||0),P.z));
  const sc_=P.scale??1;this.g.visible=sc_>.01;if(!this.g.visible)return {};
  const neck=Lw([0,.5,0]),hc=Lw([0,.72,0]),out={pel,neck,head:hc};setBone(this.torso,pel,neck,.062*sc_);setBone(this.neck,neck,hc,.04*sc_);this.pj.position.copy(pel);this.cj.position.copy(neck);
  for(const k of 'lr'){const s=k=='l'?1:-1,J=this.L[k],sh=Lw([s*.16,.46,0]),hip=Lw([s*.085,-.03,0]);
   const ht=P.handsW?.[k]?P.handsW[k].clone():Lw(P.hands[k]);const ft=P.feetW?.[k]?P.feetW[k].clone():(P.air>0?G(P.feet[k]).lerp(Lw(P.afeet[k]),P.air):G(P.feet[k]));
   const a=ik3(sh,ht,UA,FA,V(s*.45,-.35,-1).applyQuaternion(q)),l=ik3(hip,ft,TH,SH,V(s*.1,.1,1).applyQuaternion(q));
   setBone(J.ua,sh,a.e,.046*sc_);setBone(J.fa,a.e,a.h,.043*sc_);setBone(J.th,hip,l.e,.05*sc_);setBone(J.sh,l.e,l.h,.047*sc_);
   J.sj.position.copy(sh);J.ej.position.copy(a.e);J.hj.position.copy(a.h);J.kj.position.copy(l.e);J.fj.position.copy(l.h);J.ij.position.copy(hip);out['h'+k]=a.h;out['f'+k]=l.h}
  this.head.position.copy(hc);this.head.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(P.hp||0,P.hy||0,P.hr||0,'YXZ')));this.head.scale.setScalar(sc_);
  for(const x of [this.pj,this.cj])x.scale.setScalar(.07*sc_);for(const k of 'lr'){const J=this.L[k];J.sj.scale.setScalar(.052*sc_);J.ej.scale.setScalar(.047*sc_);J.hj.scale.setScalar(.066*sc_);J.kj.scale.setScalar(.054*sc_);J.fj.scale.setScalar(.058*sc_);J.ij.scale.setScalar(.056*sc_)}
  if(this.mouth){const mo=P.mouth||0;this.mouth.visible=mo>.02;this.mouth.scale.set(.045+mo*.012,.008+mo*.042,.014);
   this.brows.forEach((b,i)=>{const s=i?1:-1;b.rotation.z=s*(.32+(P.brow||0)*.25);b.position.y=.1-(P.brow||0)*.012})}
  this.head.updateMatrixWorld(true);out.eyes=this.eyes.map(e=>e.getWorldPosition(V()));
  this.eyeM.color.copy(P.eyeC||C(this.o.eye));return out}}
const hero=new Stick({col:'#eef1ff',rim:'#7fd2ff',rimK:.55,lift:.42,eye:'#141225'});
const vil=new Stick({col:'#17141f',rim:'#ff3a30',rimK:.75,lift:0,eye:'#ff3020',villain:true});

// ---------- poses: hands in body space (x = own left, y up, z forward, from the pelvis); feet in yaw space on the ground ----------
const PO={
 idle:{h:.85,lean:.03,hands:{l:[.25,-.04,.04],r:[-.25,-.04,.04]},feet:{l:[.12,0,.02],r:[-.12,0,-.02]}},
 fight:{h:.76,lean:.12,hands:{l:[.12,.62,.36],r:[-.1,.5,.22]},feet:{l:[.17,0,.3],r:[-.17,0,-.3]}},
 vfight:{h:.74,lean:.2,hands:{l:[.34,.28,.3],r:[-.34,.28,.3]},feet:{l:[.21,0,.3],r:[-.21,0,-.3]}},
 charge:{h:.72,lean:.05,hands:{l:[.05,.3,.22],r:[-.05,.3,.22]},feet:{l:[.21,0,.16],r:[-.21,0,-.16]}},
 blast:{h:.72,lean:.2,hands:{l:[.06,.56,.62],r:[-.06,.56,.62]},feet:{l:[.17,0,.44],r:[-.17,0,-.44]}},
 blastR:{h:.74,lean:.15,hands:{l:[.25,.3,-.06],r:[-.04,.58,.62]},feet:{l:[.17,0,.4],r:[-.17,0,-.4]}},
 windup:{h:.74,lean:.02,hands:{l:[.22,.45,.12],r:[-.34,.55,-.3]},feet:{l:[.17,0,.36],r:[-.17,0,-.36]}},
 throw:{h:.7,lean:.24,hands:{l:[.26,.25,-.2],r:[-.06,.5,.62]},feet:{l:[.17,0,.46],r:[-.17,0,-.42]}},
 land:{h:.36,lean:.8,hands:{l:[.2,.33,.16],r:[-.24,.1,.5]},feet:{l:[.16,0,.4],r:[-.13,0,-.5]}},
 kneel:{h:.42,lean:.42,hands:{l:[.2,.18,.32],r:[-.25,-.12,.48]},feet:{l:[.16,0,.38],r:[-.13,0,-.5]}},
 crouch:{h:.55,lean:.38,hands:{l:[.24,.18,.28],r:[-.24,.18,.28]},feet:{l:[.19,0,.2],r:[-.19,0,-.2]}},
 tuck:{h:1,lean:0,air:1,hands:{l:[.16,.08,.36],r:[-.16,.08,.36]},afeet:{l:[.12,-.28,.3],r:[-.12,-.28,.3]},feet:{l:[.12,0,0],r:[-.12,0,0]}},
 jump:{h:1,lean:-.05,air:1,hands:{l:[.38,.72,.05],r:[-.38,.72,.05]},afeet:{l:[.15,-.76,-.06],r:[-.15,-.72,.1]},feet:{l:[.12,0,0],r:[-.12,0,0]}},
 shield:{h:.72,lean:.08,hands:{l:[.04,.62,.6],r:[-.22,.42,.38]},feet:{l:[.17,0,.36],r:[-.19,0,-.46]}},
 guard:{h:.74,lean:-.1,hands:{l:[.1,.8,.3],r:[-.1,.74,.33]},feet:{l:[.17,0,.24],r:[-.17,0,-.36]}},
 power:{h:.83,lean:-.12,hands:{l:[.5,.08,.1],r:[-.5,.08,.1]},feet:{l:[.23,0,.05],r:[-.23,0,-.05]}},
 thrown:{h:1,lean:-.6,air:1,hands:{l:[.32,.62,.35],r:[-.32,.56,.4]},afeet:{l:[.13,-.6,.45],r:[-.13,-.55,.55]},feet:{l:[.12,0,0],r:[-.12,0,0]}},
 lie:{h:.17,lean:-1.32,hands:{l:[.38,.3,0],r:[-.38,.28,.05]},feet:{l:[.15,0,.82],r:[-.15,0,.72]}},
 sit:{h:.2,lean:-.28,hands:{l:[.3,-.12,-.26],r:[-.3,-.12,-.26]},feet:{l:[.15,0,.74],r:[-.15,0,.64]}},
 overhead:{h:1,lean:-.12,air:1,hands:{l:[.1,1.02,.12],r:[-.1,1.02,.12]},afeet:{l:[.15,-.72,-.1],r:[-.15,-.7,.06]},feet:{l:[.12,0,0],r:[-.12,0,0]}},
 slam:{h:.5,lean:.7,hands:{l:[.08,-.2,.55],r:[-.08,-.2,.55]},feet:{l:[.23,0,.3],r:[-.23,0,-.3]}},
 swipe0:{h:.74,lean:.15,hands:{l:[-.18,.55,.35],r:[-.34,.25,.2]},feet:{l:[.21,0,.3],r:[-.21,0,-.3]}},
 swipe1:{h:.74,lean:.05,hands:{l:[.5,.8,.25],r:[-.34,.25,.2]},feet:{l:[.21,0,.3],r:[-.21,0,-.3]}},
 orbc:{h:.7,lean:.1,hands:{l:[-.12,.2,-.06],r:[-.24,.26,-.12]},feet:{l:[.21,0,.36],r:[-.21,0,-.36]}},
 vwalk:{h:.82,lean:.14,hands:{l:[.34,.05,.14],r:[-.34,.05,.14]},feet:{l:[.12,0,0],r:[-.12,0,0]}},
 clench:{h:.2,lean:-.2,hands:{l:[.3,-.12,-.26],r:[-.18,.2,.3]},feet:{l:[.15,0,.74],r:[-.15,0,.64]}}};
const P=(n,o={})=>{const b=PO[n];return {hy:0,hp:0,roll:0,air:0,...b,...o,hands:{...b.hands,...(o.hands||{})},feet:o.feet||b.feet,afeet:o.afeet||b.afeet||b.feet.map?.(x=>x)||{l:[.12,-.8,0],r:[-.12,-.8,0]}}};
function mix(a,b,u){if(u<=0)return a;if(u>=1)return b;const r={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];
 if(x===undefined){r[k]=y;continue}if(y===undefined){r[k]=x;continue}r[k]=typeof x=='number'?lerp(x,y,u):Array.isArray(x)?x.map((v,i)=>lerp(v,y[i]??v,u)):typeof x=='object'?mix(x,y,u):(u<.5?x:y)}return r}
const track=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return mix(K[i-1][1],K[i][1],ease((t-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[K.length-1][1]};
const kfx=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return lerp(K[i-1][1],K[i][1],ease((t-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[K.length-1][1]};
const lin=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return lerp(K[i-1][1],K[i][1],(t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[K.length-1][1]};
// a run or walk along x with planted feet (no sliding). dir +1 / -1, side offset follows the facing
function stride(t,t0,t1,x0,x1,L,z=0){const u=clamp((t-t0)/(t1-t0)),s=Math.abs(x1-x0)*(u<.5?2*u*u:1-2*(1-u)*(1-u)),d=Math.sign(x1-x0),gq=gait(s+L*.5,L),fx=v=>x0+d*(v-L*.5);
 const moving=t>t0&&t<t1,so=d>0?-1:1;return {x:x0+d*s,moving,bob:moving?gq.bob:0,ph:(gq.n+((s+L*.5)/L-gq.n)),
  feetW:{l:V(fx(gq.l[0]),.058+gq.l[1],z+so*.12),r:V(fx(gq.r[0]),.058+gq.r[1],z-so*.12)}}}

// ---------- the choreography ----------
const HK=[[3.9,P('tuck')],[4.5,P('tuck')],[4.78,P('jump',{hands:{l:[.42,.5,.1],r:[-.42,.5,.1]}})],[4.9,P('land',{h:.42,hp:-.3})],[4.98,P('land',{h:.32,hp:-.35})],[5.25,P('land',{hp:-.62})],[6.9,P('land',{hp:-.62})],
 [7.8,P('idle',{hp:-.06})],[8.6,P('fight')],[14.05,P('fight')],[14.45,P('charge',{hp:-.12,brow:.6})],[16.3,P('charge',{hp:-.05,brow:.6})],[16.5,P('fight',{lean:.32})],[17.72,P('fight',{lean:.32})],
 [17.82,P('crouch')],[17.95,P('tuck')],[18.52,P('tuck')],[18.68,P('jump',{hands:{l:[.36,.42,.22],r:[-.36,.42,.22]}})],[18.8,P('crouch')],[19.35,P('fight')],
 [20.0,P('fight')],[20.25,P('charge',{lean:0})],[20.36,P('blast')],[20.8,P('blast')],[21.5,P('fight')],[22.95,P('fight')],[23.12,P('fight',{roll:-.22,lean:.04})],[23.38,P('fight')],
 [23.47,P('blastR')],[23.72,P('blastR')],[24.05,P('fight')],[24.32,P('charge')],[24.55,P('blast')],[24.8,P('blast')],[24.93,P('guard')],[25.65,P('guard')],[26.35,P('fight')],
 [28.2,P('fight')],[28.45,P('shield')],[29.55,P('shield',{lean:.3})],[29.78,P('crouch')],[30.1,P('kneel')],[35.0,P('kneel')],[35.85,P('power',{hp:-.15})],[37.7,P('power',{hp:-.1})],
 [38.25,P('fight')],[38.68,P('charge')],[38.9,P('blast')],[40.6,P('blast',{lean:.34,h:.68,brow:.7})],[41.45,P('blast',{lean:.36,h:.66,brow:.8})],[43.8,P('blast',{lean:.3,brow:.8})],
 [44.35,P('blast',{lean:.14})],[45.5,P('idle',{lean:.1})],[49.6,P('idle')],[52,P('idle',{hp:-.05})]];
const VK=[[0,P('idle',{hp:.38})],[9.3,P('idle',{hp:.38})],[9.95,P('idle',{hp:-.06})],[10.7,P('vfight')],[16.4,P('vfight')],[16.5,P('vfight',{lean:.32})],[17.25,P('vfight',{lean:.32})],
 [17.38,P('windup')],[17.55,P('throw')],[18.0,P('throw')],[18.6,P('vfight')],[20.1,P('vfight')],[20.22,P('crouch')],[20.55,P('crouch')],[21.2,P('vfight')],
 [22.72,P('vfight')],[22.88,P('windup')],[23.0,P('throw')],[23.3,P('vfight')],[23.45,P('swipe0')],[23.6,P('swipe1')],[23.95,P('vfight')],[24.25,P('orbc')],[24.55,P('blast')],[24.8,P('blast')],
 [24.93,P('guard')],[25.65,P('guard')],[26.35,P('vfight')],[27.0,P('vfight')],[27.18,P('crouch')],[27.3,P('overhead')],[28.2,P('overhead')],[28.32,P('slam')],[28.95,P('slam')],[29.65,P('vfight')],
 [31.1,P('vfight')],[31.4,P('vwalk')],[34.5,P('vwalk')],[35.1,P('vfight')],[35.6,P('guard')],[36.5,P('guard')],[36.62,P('crouch')],[36.72,P('jump')],[37.28,P('jump')],[37.42,P('crouch')],[38.0,P('vfight')],
 [38.68,P('charge')],[38.9,P('blast')],[40.6,P('blast',{lean:.34,h:.68})],[41.6,P('blast',{lean:.28})],[43.9,P('blast',{lean:-.05,h:.75})],[44.1,P('blast',{lean:-.15})],
 [44.16,P('thrown')],[44.92,P('thrown')],[45.02,P('lie')],[46.8,P('lie')],[47.6,P('sit',{hy:.0})],[48.05,P('sit')],[48.3,P('clench')],[48.75,P('clench')]];
const CLASH=[[39.05,-2.2],[40.6,-3.6],[41.5,-3.5],[43.92,.05],[44.1,.6]];
function heroState(t){const b=track(HK,t);let stp=null,x=-3.5,z=0,y=b.h,yaw=PI/2,flip=0,feetW=null,bob=0,hands=b.hands;
 if(t<4.9){const u=clamp((t-4.15)/.75);y=lerp(10,b.h,u*u)}
 if(t>=16.45&&t<17.8){const s=stride(t,16.45,17.72,-3.5,-1.9,.8);x=s.x;feetW=s.feetW;bob=s.bob;stp=s.moving?Math.floor(s.ph):null;const w=Math.sin(s.ph*PI)*.2;hands={l:[.16,.5,.3+w],r:[-.14,.45,.25-w]}}
 else if(t>=17.8&&t<18.8){const u=clamp((t-17.82)/.93);x=lerp(-1.9,-.9,u);y=b.h+(u>0&&u<1?4*1.0*u*(1-u):0);flip=ease(seg(t,17.9,18.66))*PI*2}
 else if(t>=18.8)x=-.9;
 z=kfx([[22.95,0],[23.32,.62],[24.9,.62],[26.0,0]],t);
 if(t>=24.82&&t<28.7)x=kfx([[24.82,-.9],[25.1,-1.18],[26.3,-1.18],[26.9,-.9]],t);
 if(t>=28.7){const u=clamp((t-28.72)/.9);x=-.9-4.3*(1-(1-u)*(1-u));x=lerp(x,-5.4,ease(seg(t,29.62,30.05)))}
 if(t>=38.9)x=kfx([[39.3,-5.4],[40.6,-5.75],[41.65,-5.75],[43.9,-4.95]],t);
 if(t>=49.6){yaw=kfx([[49.75,PI/2],[50.35,-PI/2]],t);const s=stride(t,50.3,51.45,-4.95,-5.9,.62);x=s.x;bob=s.bob;if(s.moving){feetW=s.feetW;stp=Math.floor(s.ph)}}
 let hy=b.hy,hp=b.hp;if(t>30&&t<35.2){hp=kfx([[30.1,.1],[31.0,.42],[32.3,.42],[32.8,.35],[33.4,.35],[33.8,-.08]],t);hy=kfx([[32.3,0],[32.8,1.05],[33.4,1.05],[33.8,0]],t)}
 if(t>32.3&&t<35.2&&t>33.6)hands={...hands,r:[-.24,kfx([[33.6,-.12],[34.2,.18]],t),kfx([[33.6,.48],[34.2,.3]],t)]};
 const breath=(t>8.6&&t<16.4)||(t>45)?Math.sin(t*2.4)*.012:0;
 const mouth=t>14.55&&t<16.05?(t<15.95?.55+.45*Math.abs(Math.sin((t-14.55)*9)):0):(t>40.9&&t<41.9)||(t>43.3&&t<44.15)?.85:t>29.6&&t<30.4?.35:0;
 const eg=ease(seg(t,35.3,35.9))*(1-ease(seg(t,45.2,46.6)));
 return {...b,hands,x,y:y+bob+breath,z,yaw,flip,feetW,stp,hy,hp,mouth,eyeC:eg>0?new T.Color('#141225').lerp(C('#1d8cff'),eg):null}}
function vilState(t){const b=track(VK,t);let stp=null,x=3.5,z=0,y=b.h,yaw=-PI/2,flip=0,spin=0,feetW=null,bob=0,hands=b.hands,scale=1;
 if(t>=16.45&&t<17.35){const s=stride(t,16.45,17.3,3.5,1.9,.8);x=s.x;feetW=s.feetW;bob=s.bob;stp=s.moving?Math.floor(s.ph):null;const w=Math.sin(s.ph*PI)*.2;hands={l:[.3,.3,.3+w],r:[-.3,.3,.3-w]}}
 else if(t>=17.35)x=1.9;
 z=kfx([[20.15,0],[20.55,1.0],[22.62,1.0],[22.95,0]],t);spin=ease(seg(t,20.15,20.62))*PI*2;
 if(t>=24.82)x=kfx([[24.82,1.9],[25.1,2.15],[27.28,2.15],[28.3,2.3]],t);
 if(t>=27.28&&t<28.32){const u=clamp((t-27.28)/1.02);y=b.h+4*2.2*u*(1-u)}
 if(t>=31.3){const s=stride(t,31.35,34.55,2.3,-1.4,.75);x=s.x;bob=s.bob;if(s.moving){feetW=s.feetW;stp=Math.floor(s.ph)}}
 if(t>=35.6)x=kfx([[35.6,-1.4],[36.4,-1.0]],t);
 if(t>=36.7){const u=clamp((t-36.7)/.68);x=lerp(-1.0,1.0,u);y=b.h+(u>0&&u<1?4*.9*u*(1-u):0)}
 if(t>=37.4)x=kfx([[39.3,1.0],[40.6,.85],[41.6,.85],[43.9,1.25]],t);
 if(t>=44.12){const u=clamp((t-44.12)/.86);x=lerp(1.25,6.0,1-(1-u)*(1-u)*.4-.6*(1-u)*(1-u)+0);x=lerp(1.25,6.0,u);y=b.h+(u<1?4*1.1*u*(1-u):0);flip=-ease(seg(t,44.15,44.95))*PI*2;
  if(t>=44.98)x=lerp(6.0,6.6,1-Math.pow(1-clamp((t-44.98)/.65),2))}
 let hy=b.hy,hp=b.hp;if(t>46.6){hy=kfx([[47.2,0],[47.7,.15]],t);hp=kfx([[46.8,-.3],[47.6,0],[48.3,.12]],t)}
 if(t>=48.55)scale=1-ease(seg(t,48.58,48.76));
 const breath=Math.sin(t*2.1+1)*.012;
 let eye=1+.4*Math.sin(t*5);if(t<9.4)eye=.35;else if(t<10.2)eye=lerp(.35,1.4,ease(seg(t,9.4,10.0)));if(t>44.1)eye=t<47?.15:.15+.5*ease(seg(t,47.2,47.9))*(.6+.4*Math.sin(t*23));
 return {...b,hands,x,y:y+bob+breath,z,yaw,spin,flip,feetW,stp,hy,hp,scale,eye}}

// ---------- the cameras, one per shot ----------
const shake=(t,t0,amp,k=5)=>{if(t<t0)return V();const e=amp*Math.exp(-(t-t0)*k);return V(Math.sin(t*61+1)*e,Math.sin(t*47+2)*e,Math.sin(t*53+3)*e*.6)};
let HS={},VS={};
const CAMS=[
 (u,t)=>({p:V(lerp(24,8,ease(u)),lerp(34,5.4,ease(u)),lerp(36,11,ease(u))),l:V(lerp(-8,2.8,ease(u)),lerp(-6,.9,ease(u)),lerp(-12,0,ease(u))),fov:55}),
 (u,t)=>({p:V(-1.05,.4,lerp(3.7,3.3,u)).add(shake(t,4.9,.09,6)),l:V(-3.5,Math.max(1.0,(HS.y??1)*.8+.2),-.2),fov:56}),
 (u,t)=>({p:V(lerp(-1.25,-1.6,u),lerp(.45,.62,u),lerp(1.0,.75,u)),l:V(-3.5,lerp(.95,1.3,ease(u)),0),fov:50}),
 (u,t)=>({p:V(lerp(1.3,1.5,u),1.25,lerp(.7,.6,u)),l:V(3.5,1.35,0),fov:44}),
 (u,t)=>({p:V(lerp(-6.3,-8.6,ease(u)),lerp(1.3,7.8,ease(u)),lerp(1.1,1.0,u)),l:V(lerp(0,.4,u),lerp(1.0,.15,ease(u)),0),fov:55}),
 (u,t)=>({p:V(lerp(-1.55,-1.8,u),1.45,lerp(.55,.45,u)),l:V(-3.45,1.3,0),fov:40}),
 (u,t)=>({p:V(lerp(-6.2,-3.6,ease(u)),1.85,1.25),l:V(lerp(1.0,1.6,ease(u)),.95,0),fov:58}),
 (u,t)=>({p:V(lerp(.9,1.05,u),1.38,lerp(7.1,6.8,u)),l:V(1.0,1.02,-.2),fov:58}),
 (u,t)=>({p:V(lerp(.45,.75,u),1.42,lerp(6.7,6.3,u)).add(shake(t,24.8,.12,4)),l:V(.55,1.08,0),fov:58}),
 (u,t)=>{const hx=HS.x??-.9,ly=kfx([[27.0,1.2],[27.5,2.7],[28.15,2.7],[28.45,.95]],t);const cy=.95+clamp((-1.5-hx)/3)*.65;return {p:V(hx-2.5,cy,1.25).add(shake(t,28.3,.08,5)).add(shake(t,28.75,.1,3)),l:V(lerp(2.3,hx+1.6,ease(seg(t,28.1,28.6))),ly,0),fov:58}},
 (u,t)=>{const vx=VS.x??2.3;return {p:V(vx+2.2,2.3,-.55).lerp(V(-1.2,1.3,-.7),ease(seg(t,34.1,35.0))*.5),l:V(-5.3,.6,0),fov:50}},
 (u,t)=>{const a=lerp(-.2,1.05,ease(u)),r=lerp(3.5,2.9,u);return {p:V(-5.4+Math.cos(a)*r,lerp(.6,1.85,ease(u)),Math.sin(a)*r).add(shake(t,35.9,.05,3)),l:V(-5.4,lerp(1.15,1.3,u),0),fov:50}},
 (u,t)=>({p:V(lerp(-9.0,-8.7,u),2.4,lerp(.9,.8,u)).add(shake(t,38.9,.03,1)),l:V(-1.5,.9,0),fov:52}),
 (u,t)=>{const hx=HS.x??-5.5;return {p:V(hx+1.75,1.35,lerp(1.65,1.4,u)).add(V(Math.sin(t*41)*.012,Math.sin(t*37)*.012,0)),l:V(hx,1.28,0),fov:50}},
 (u,t)=>({p:V(lerp(3.6,5.2,ease(clamp(u*1.5))),1.6,9.2).add(shake(t,44.1,.16,3.5)),l:V(lerp(3.0,6.1,ease(clamp(u*1.5))),.9,0),fov:55}),
 (u,t)=>({p:V(lerp(5.2,5.45,u),lerp(1.25,1.15,u),lerp(2.6,2.3,u)),l:V(6.7,.5,0),fov:46}),
 (u,t)=>({p:V(lerp(-2.7,1.5,ease(u)),lerp(1.5,4.2,ease(u)),lerp(.9,3.0,ease(u))),l:V(lerp(-6.2,-14,ease(u)),lerp(1.3,3.0,ease(u)),lerp(0,-4,ease(u))),fov:lerp(50,56,u)})];

// ---------- post: vignette, flash, fade (one overlay quad) ----------
const post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 uniforms:{fl:{value:new T.Color(0,0,0)},fade:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform vec3 fl;uniform float fade;varying vec2 v;void main(){vec2 q=(v-.5)*vec2(1.,1.6);float vg=smoothstep(.42,1.05,length(q))*.6;float keep=(1.-vg)*(1.-fade);gl_FragColor=vec4(fl*(1.-fade),1.-keep);}`}));
post.frustumCulled=false;const PS=new T.Scene();PS.add(post);const PC=new T.OrthographicCamera(-1,1,1,-1,0,1);

// ---------- effects for the whole film, as functions of t ----------
const LIG=(i,p,c,I)=>{U.lp.value[i].copy(p);U.lc.value[i].copy(c);U.li.value[i]=I};
function antennaAndTraffic(t){const on=(t*1.1)%1<.5;GL.add(ANT,on?.9:.35,RED,on?.9:.25);
 for(let i=0;i<46;i++){const lane=i%4,y=14+lane*7+hs(i,2)*3,sp=(9+hs(i,3)*9)*(i%2?1:-1),L=600,ph=((t*sp+hs(i,4)*L)%L+L)%L-L/2,off=-180+hs(i,5)*360;
  const p=lane%2?V(ph,y,off):V(off,y,ph);GL.add(p,1.8,i%3?C('#ffd9a0'):C('#ff5050'),.8,.4)}
 for(const [x,z] of [[RX0+.15,-5.6],[RX0+.15,5.6],[RX1-.15,-5.6],[RX1-.15,5.6],[1,5.85],[1,-5.85]])GL.add(V(x,.75,z),.7,C('#ffc070'),.55)}
function heroSparks(t,J,I){if(!J.hl)return;for(let k=0;k<2;k++){const hnd=k?J.hr:J.hl,f=Math.floor(t*15),on=hs(f,k*3+1)<.55;if(!on)continue;const s=f*13.7+k*91;
 const a=hnd.clone().add(rv(s,1).multiplyScalar(.06)),b=hnd.clone().add(rv(s,2).multiplyScalar(.22+.12*hs(s,3)));bolt(a,b,s,.012,BLUE,I*.8,0,.6);}
 GL.add(J.hl,.55,BLUE,.35*I);GL.add(J.hr,.55,BLUE,.35*I)}
function villainAura(t,J,I,S){if(!J.pel)return;const c=J.pel.clone().add(J.neck).multiplyScalar(.5);
 for(let i=0;i<26;i++){const ph=(t*.7+hs(i,1))%1,a=hs(i,2)*PI*2,r=.25+hs(i,3)*.25;const p=V(J.pel.x+Math.cos(a)*r,lerp(.1,2.1,ph),J.pel.z+Math.sin(a)*r);GL.add(p,.08+.06*hs(i,4),ph<.5?RED2:RED,I*(1-ph)*.8,.5)}
 GL.add(c,1.9*S,RED,.16*I*(.8+.2*Math.sin(t*7)));GL.add(J.hl,.45,RED,.5*I);GL.add(J.hr,.45,RED,.5*I);
 for(const e of J.eyes||[])GL.add(e,.16,RED,1.2*I*J.eyeK,.3)}
function wave(p0,dir,t,t0,speed,R0,R1,life,hitX,seed,I=1){const dt=t-t0;if(dt<0)return null;let x=p0.x+dir*speed*dt;const hit=hitX!=null&&(dir<0?x<=hitX:x>=hitX);if(hit)return {hit:true,x:hitX};if(dt>life)return null;
 const r=lerp(R0,R1,clamp(dt/life)),pts=[];for(let i=0;i<=18;i++){const a=i/18*PI;pts.push(V(x,Math.sin(a)*r*1.05,p0.z+Math.cos(a)*r*1.15))}
 const fl=.85+.15*Math.sin(t*40);strip(pts,.55,RED,.55*I*fl);strip(pts,.22,RED2,.8*I);strip(pts,.07,WHITE,.8*I);
 for(let i=0;i<10;i++){const k=i/9,a=k*PI;GL.add(V(x,Math.sin(a)*r,p0.z+Math.cos(a)*r*1.1),.7,RED,.25*I)}
 for(let i=0;i<24;i++){const k=hs(seed,i),a=k*PI,back=hs(seed+1,i)*1.2;GL.add(V(x-dir*back,Math.sin(a)*r*(1-back*.2),p0.z+Math.cos(a)*r*1.1),.08,RED2,.8*I*(1-back/1.2),.6)}
 return {x,r}}
function orb(p,c1,c2,size,I=1,trailDir=null){GL.add(p,size*4,c1,.55*I);GL.add(p,size*1.6,c2,.9*I);GL.add(p,size*.7,WHITE,1*I,.3);
 if(trailDir)for(let i=1;i<8;i++)GL.add(p.clone().add(trailDir.clone().multiplyScalar(i*size*.55)),size*(1.6-i*.15),c1,.35*I*(1-i/8))}
function shieldFX(c,t,I,seed){const pts=[];for(let i=0;i<=6;i++){const a=i/6*PI*2+.0;pts.push(c.clone().add(V(0,Math.sin(a)*.62,Math.cos(a)*.62)))}
 strip(pts,.16,BLUE,.6*I);strip(pts,.05,WHITE,.7*I);GL.add(c,1.6,BLUE,.32*I);GL.add(c,.6,BLUE2,.35*I);
 for(let k=0;k<3;k++){const f=Math.floor(t*15)+k*7;const a=hs(f,k)*PI*2,b=a+1+hs(f,k+5)*2;bolt(c.clone().add(V(0,Math.sin(a)*.55,Math.cos(a)*.55)),c.clone().add(V(0,Math.sin(b)*.55,Math.cos(b)*.55)),f*3.3+k,.01,BLUE,.6*I,0,.5)}}
function beam(a,b,col,core,I,seed,t){const n=24,pts=[];for(let i=0;i<=n;i++){const k=i/n,p=a.clone().lerp(b,k);p.y+=Math.sin(k*18-t*40)*.025*Math.sin(k*PI);p.z+=Math.cos(k*15-t*33)*.025*Math.sin(k*PI);pts.push(p)}
 const fl=.9+.1*Math.sin(t*50);strip(pts,k=>.5+.12*Math.sin(k*30-t*45),col,.45*I*fl);strip(pts,.2,core,.75*I);strip(pts,.07,WHITE,I);
 for(let i=0;i<8;i++){const k=((t*3+i/8)%1);GL.add(a.clone().lerp(b,k),.5,col,.3*I)}GL.add(a,.9,col,.7*I)}

const BOLT_TGT=V(3.5,.78,-.75);
function fx(t,H,Vv){GL.reset();SM.reset();nv=0;ni=0;antennaAndTraffic(t);let flash=new T.Color(0,0,0);
 LIG(0,V(0,-50,0),BLUE,0);LIG(1,V(0,-50,0),RED,0);LIG(2,V(0,-50,0),WHITE,0);
 // hero: falling streak, landing shockwave
 if(t>=4&&t<4.92&&H.pel){const top=H.pel.clone().add(V(0,3.5,0));strip([top,H.pel],k=>.08+.5*k,BLUE,.6);strip([top,H.pel],k=>.03+.18*k,WHITE,.7);GL.add(H.pel,1.4,BLUE,.8);LIG(0,H.pel,BLUE,2.5)}
 if(t>=4.9&&t<6){const dt=t-4.9,r=dt*7,a=Math.max(0,1-dt/.55),pts=[];for(let i=0;i<=40;i++){const q=i/40*PI*2;pts.push(V(-3.5+Math.cos(q)*r,.03,Math.sin(q)*r))}
  if(a>0){strip(pts,.45,BLUE,.8*a);strip(pts,.1,WHITE,a)}sparks(V(-3.5,.1,0),4.9,t,70,11,{spd:7,life:.7,col:BLUE,w:.03});LIG(2,V(-3.5,.5,0),BLUE2,6*decay(t,4.9,5));flash.add(BLUE.clone().multiplyScalar(.3*decay(t,4.9,7)))}
 // hero's idle crackle and the charge between his fists
 const heroOn=t>4.9&&t<49.5,ch=(t>14.1&&t<16.45)?1:(t>16.45&&t<18.8)?.6:.45+.2*Math.sin(t*3);
 if(heroOn&&H.hl&&!(t>35&&t<46)){heroSparks(t,H,ch*(t>44?1-seg(t,46,49):1));LIG(0,H.hl.clone().lerp(H.hr,.5),BLUE,1.1*ch)}
 if(t>14.25&&t<16.45&&H.hl){const f=Math.floor(t*15);bolt(H.hl,H.hr,f*7.1,.016,BLUE,1,1,.55);bolt(H.hl,H.hr,f*3.9+2,.012,BLUE,.8,0,.7);GL.add(H.hl.clone().lerp(H.hr,.5),1.2,BLUE,.6);LIG(0,H.hl.clone().lerp(H.hr,.5),BLUE2,2.0)}
 // villain aura
 const vI=t<9.4?.45:t<44.1?lerp(.45,1,ease(seg(t,9.4,10.2)))*(t>31&&t<35?1.35:1):Math.max(0,1-(t-44.1)/.25)+(t>47.2&&t<48.6?.25*ease(seg(t,47.2,47.9)):0);
 if(Vv.pel){Vv.eyeK=VS.eye;villainAura(t,Vv,vI,t>31&&t<35?1.5:1);LIG(1,Vv.pel.clone().add(V(0,.6,0)),RED,(.9+.3*Math.sin(t*6))*vI*(t>31&&t<35?1.8:1))}
 else if(t>=48.55&&t<48.8){}
 // 17.55 the red wave; the hero flips over it; it bursts on the far ledge
 if(t>=17.5){const w=wave(V(1.6,0,0),-1,t,17.55,6.2,.55,.8,2.0,RX0+.3,5);if(w&&!w.hit){LIG(1,V(w.x,.6,0),RED,2.2)}
  if(t>=17.55+(1.6-RX0-.3)/6.2)sparks(V(RX0+.4,.5,0),17.55+(1.6-RX0-.3)/6.2,t,60,17,{spd:6,col:RED2,w:.03,life:.8})}
 if(t>=17.4&&t<17.6&&Vv.hr)orb(Vv.hr,RED,RED2,.12,ease(seg(t,17.4,17.55)));
 // 20.36 lightning bolt; the villain spins away; it scorches the air conditioner
 if(t>=20.34&&t<20.8&&H.hl){const f=Math.floor(t*15),o=H.hl.clone().lerp(H.hr,.5).add(V(.12,0,0));bolt(o,BOLT_TGT,f*5.7,.03,BLUE,1,3);LIG(0,o.clone().lerp(BOLT_TGT,.4),BLUE2,2.5);flash.add(BLUE.clone().multiplyScalar(.06))}
 if(t>=20.36){sparks(BOLT_TGT,20.36,t,60,23,{spd:5,col:BLUE2,w:.03,life:.7});const sc_=Math.max(0,1-(t-20.36)/2.2);GL.add(BOLT_TGT,.8,RED2,.7*sc_);LIG(2,BOLT_TGT,RED2,2*sc_)}
 if(t>20.05&&t<20.7&&Vv.pel){for(let i=0;i<6;i++){const a=(t*20+i)%PI;GL.add(Vv.pel.clone().add(V(Math.cos(a+i)*.5,.4+i*.12,Math.sin(a+i)*.5)),.3,RED,.4)}}
 // 23.0 orb 1 (dodged), 23.6 bolt deflected by a swipe, 24.55 both fire: they collide mid-air
 {const t0=23.0;if(t>=t0&&t<t0+1.2&&VS.x!=null){const a=V(1.4,1.25,0),b=V(RX0+.4,1.25,0),u=(t-t0)/.95;if(u<1){const p=a.clone().lerp(b,u);orb(p,RED,RED2,.15,1,V(1,0,0));LIG(1,p,RED,3)}else sparks(b,t0+.95,t,40,31,{spd:5,col:RED2,w:.03})}}
 if(t>=23.5&&t<23.75&&H.hr){const f=Math.floor(t*15),dv=V(1.75,1.45,.35);bolt(H.hr,dv,f*2.3,.022,BLUE,1,2);bolt(dv,V(5,8,-2.5),f*4.1,.02,BLUE,.8,1);LIG(0,dv,BLUE2,4);sparks(dv,23.55,t,30,37,{spd:4,col:BLUE2})}
 if(t>=23.55)sparks(V(1.75,1.45,.35),23.56,t,40,41,{spd:5,col:RED2,w:.025});
 if(t>=24.3&&t<24.58&&Vv.hl){const p=Vv.hl.clone().lerp(Vv.hr,.5);orb(p,RED,RED2,.1+.12*seg(t,24.3,24.55),1)}
 if(t>=24.55&&t<24.82&&H.hl&&Vv.hl){const u=(t-24.55)/.25,a=Vv.hl.clone().lerp(Vv.hr,.5),m=V(.5,1.3,.3),p=a.clone().lerp(m,u);orb(p,RED,RED2,.24,1,V(1,0,0));
  const f=Math.floor(t*15);bolt(H.hl.clone().lerp(H.hr,.5),p,f*6.1,.03,BLUE,1,2);LIG(0,p,PURP,4)}
 if(t>=24.8){const dt=t-24.8,M=V(.5,1.3,.3),a=Math.max(0,1-dt/.7);GL.add(M,6*Math.min(1,dt*6),PURP,.8*a);GL.add(M,2.5,WHITE,.9*Math.max(0,1-dt/.35));
  const pts=[];for(let i=0;i<=36;i++){const q=i/36*PI*2;pts.push(M.clone().add(V(0,Math.sin(q),Math.cos(q)).multiplyScalar(dt*6)))}if(a>0){strip(pts,.4,PURP,.7*a);strip(pts,.1,WHITE,.8*a)}
  sparks(M,24.8,t,70,43,{spd:8,col:BLUE,w:.03,life:.9});sparks(M,24.8,t,70,47,{spd:8,col:RED2,w:.03,life:.9});smoke(M,24.85,t,14,49,{spd:1.4,life:2.2,col:C('#3b2a4c'),size:1.1,a:.55});
  LIG(2,M,PURP,6*decay(t,24.8,4));flash.add(PURP.clone().multiplyScalar(.38*decay(t,24.8,6)))}
 // 27.3 the villain gathers a red sun over his head, slams the roof: a big ground wave hits the hero's shield
 if(t>=27.3&&t<28.36&&Vv.hl){const p=Vv.hl.clone().lerp(Vv.hr,.5).add(V(0,.25,0)),g=ease(seg(t,27.3,28.1));orb(p,RED,RED2,.12+.3*g,1);LIG(1,p,RED,2+4*g)}
 if(t>=28.3){sparks(V(2.0,.1,0),28.32,t,60,53,{spd:6,col:RED2,w:.03});smoke(V(2.0,.2,0),28.32,t,10,55,{spd:1.6,life:1.6,col:C('#3a2030'),size:1,a:.5});
  const w=wave(V(1.6,0,0),-1,t,28.32,6.0,.8,1.15,1.4,null,57,1.3);const sx=(HS.x??-.9)+.62;
  if(w&&w.x<=sx){} if(t<29.55&&w){const cx=Math.max(w.x,sx);if(w.x<sx+.01){/* pressed against the shield, moving with it */}LIG(1,V(cx,.8,0),RED,2)}
  if(t>=28.72&&t<29.6){const cx=sx+.12;const pts=[];for(let i=0;i<=18;i++){const a=i/18*PI;pts.push(V(cx,Math.sin(a)*1.2,Math.cos(a)*1.3))}strip(pts,.6,RED,.55);strip(pts,.2,RED2,.8);
   sparks(V(cx,.9,.9),28.72,t,50,59,{spd:5,col:RED2});sparks(V(cx,.9,-.9),28.72,t,50,61,{spd:5,col:BLUE})}
  if(t>=29.55){sparks(V(sx+.1,.9,0),29.55,t,70,63,{spd:7,col:RED2,w:.03});smoke(V(sx,.8,0),29.55,t,10,65,{spd:1.2,col:C('#35233f'),a:.5})}
  if(t>=28.72)flash.add(RED2.clone().multiplyScalar(.16*decay(t,28.72,6)))}
 if(t>=28.35&&t<29.65&&H.hl){const c=H.hl.clone().add(V(.18,0,0)),I=ease(seg(t,28.35,28.5))*(1-ease(seg(t,29.45,29.65)));shieldFX(c,t,I,71);LIG(0,c,BLUE,1.5*I)}
 if(t>=28.72&&t<29.7){for(const k of ['fl','fr'])if(H[k]){GL.add(H[k],.35,RED2,.8,.4);sparks(H[k],Math.floor(t*10)/10,t,6,Math.floor(t*10)+(k=='fl'?0:50),{spd:2.5,col:RED2,life:.35,w:.02})}
  for(const z of [-.12,.12]){const xs=-.9-.1,xe=(HS.x??-1)-.1;strip([V(xs,.012,z),V(xe,.012,z)],.05,RED2,.25)}}
 if(t>=29.7&&t<38){for(const z of [-.12,.12]){strip([V(-1.0,.012,z),V(-5.3,.012,z)],.05,RED2,.25*Math.max(0,1-(t-29.7)/6))}}
 // 33.6 a spark comes back in his fist; 35-38.6 the power-up
 if(t>33.6&&t<35.2&&H.hr){const I=ease(seg(t,33.6,34.4));GL.add(H.hr,.5+.4*I,BLUE,.6*I);const f=Math.floor(t*15);if(hs(f,9)<.7)bolt(H.hr,H.hr.clone().add(rv(f,3).multiplyScalar(.25)),f*1.7,.012,BLUE,I,0,.6);LIG(0,H.hr,BLUE,1.5*I)}
 if(t>=35&&t<46&&H.pel){const I=ease(seg(t,35,35.9))*(1-ease(seg(t,44.6,46)))*(t<38.9?1:.7),c=H.pel.clone().add(V(0,.35,0)),f=Math.floor(t*15);
  GL.add(c,3.2,BLUE,.28*I);GL.add(c,1.6,BLUE2,.25*I);for(const e of H.eyes||[])GL.add(e,.2,BLUE2,1.3*I,.3);
  for(let k=0;k<(t<38.9?4:2);k++){const s=f*9.1+k*17,a=hs(s,1)*PI*2,r=.9+hs(s,2)*.9;bolt(c.clone().add(rv(s,4).multiplyScalar(.3)),V(c.x+Math.cos(a)*r,.02,c.z+Math.sin(a)*r),s,.016,BLUE,.9*I,1,.5)}
  for(let i=0;i<40;i++){const ph=(t*.55+hs(i,1))%1,a=hs(i,2)*PI*2,r=.6+hs(i,3)*1.8;GL.add(V(c.x+Math.cos(a)*r,ph*3.2,c.z+Math.sin(a)*r),.05+.04*hs(i,5),i%3?BLUE:WHITE,.9*I*(1-ph),.6)}
  if(t>=35.9){const dt=t-35.9,r=dt*8,a=Math.max(0,1-dt/.6),pts=[];for(let i=0;i<=40;i++){const q=i/40*PI*2;pts.push(V(c.x+Math.cos(q)*r,.04,c.z+Math.sin(q)*r))}if(a>0){strip(pts,.5,BLUE,.8*a);strip(pts,.12,WHITE,a)}}
  LIG(0,c,BLUE2,(2.1+.4*Math.sin(t*30))*I);flash.add(BLUE.clone().multiplyScalar(.05*I))}
 // 38.9-44.1 beam clash
 if(t>=38.9&&t<44.12&&H.hl&&Vv.hl){const ha=H.hl.clone().lerp(H.hr,.5).add(V(.08,0,0)),va=Vv.hl.clone().lerp(Vv.hr,.5).add(V(-.08,0,0)),cx=t<39.05?null:lin(CLASH,t);
  const grow=ease(seg(t,38.9,39.05)),mid=ha.clone().lerp(va,.5),cp=cx==null?mid:V(cx,lerp(ha.y,va.y,.5),0),hb=ha.clone().lerp(cp,grow),vb=va.clone().lerp(cp,grow);
  beam(ha,hb,BLUE,BLUE2,1,1,t);beam(va,vb,RED,RED2,1,2,t);
  if(grow>=1){const f=Math.floor(t*15);GL.add(cp,2.6+.4*Math.sin(t*35),PURP,.7);GL.add(cp,1.0,WHITE,.95);for(let k=0;k<3;k++)bolt(cp,cp.clone().add(rv(f*3+k,1).multiplyScalar(.6+.4*hs(f,k))),f*7+k,.014,k%2?BLUE:RED2,.8,0,.6);
   for(let i=0;i<50;i++){const ph=(t*2.2+hs(i,1))%1,v=rv(i,7);v.x*=.3;const p=cp.clone().add(v.multiplyScalar(ph*2.4));p.y-=ph*ph*.8;GL.add(p,.06,i%2?BLUE2:RED2,1-ph,.6)}LIG(2,cp,PURP,3.2)}
  LIG(0,ha,BLUE,1.8);LIG(1,va,RED,2.2)}
 if(t>=44.1){const dt=t-44.1,M=V(1.25,1.2,0),a=Math.max(0,1-dt/.9);GL.add(M,8*Math.min(1,dt*5),BLUE,.75*a);GL.add(M,3,WHITE,Math.max(0,1-dt/.4));
  const pts=[];for(let i=0;i<=40;i++){const q=i/40*PI*2;pts.push(M.clone().add(V(0,Math.sin(q),Math.cos(q)).multiplyScalar(dt*7)))}if(a>0){strip(pts,.45,BLUE,.7*a);strip(pts,.1,WHITE,.8*a)}
  sparks(M,44.1,t,140,73,{spd:9,col:BLUE2,w:.035,life:1});smoke(M,44.15,t,16,75,{spd:1.6,life:2.6,col:C('#2c2a44'),size:1.2,a:.5});
  LIG(2,M,BLUE2,7*decay(t,44.1,3));flash.add(BLUE2.clone().multiplyScalar(.5*decay(t,44.1,4.5)))}
 if(t>=44.98&&t<45.7&&Vv.pel)sparks(Vv.pel.clone().setY(.1),44.99,t,30,77,{spd:3,col:RED2,w:.02,life:.5});
 // 48.6 the villain vanishes in red smoke
 if(t>=48.58){const p=V(6.6,.6,0);smoke(p,48.58,t,22,81,{spd:1.1,life:1.9,col:C('#5a1f2a'),size:.7,a:.6,rise:.5});smoke(p,48.62,t,12,83,{spd:.8,life:2.2,col:C('#2a1622'),size:.8,a:.45});
  GL.add(p,1.1,RED2,.5*decay(t,48.58,5));sparks(p,48.6,t,50,85,{spd:3,col:RED2,w:.025,life:1.2,g:1.5});LIG(1,p,RED2,1.6*decay(t,48.58,3))}
 if(t>48.8&&t<52)for(let i=0;i<20;i++){const ph=((t-48.8)*.35+hs(i,1))%1,p=V(6.6+(hs(i,2)-.5)*1.4,.3+ph*2.6,(hs(i,3)-.5)*1.4);GL.add(p,.06,RED2,(1-ph)*Math.max(0,1-(t-48.8)/3.2),.6)}
 // the ending: one last spark in his fist
 if(t>51.2&&t<52.4&&H.hr){const I=pulse(t,51.2,52.4);GL.add(H.hr,.6,BLUE,.6*I);const f=Math.floor(t*15);bolt(H.hr,H.hr.clone().add(rv(f,8).multiplyScalar(.2)),f*2.1,.012,BLUE,I,0,.6);LIG(0,H.hr,BLUE,1.5*I)}
 GL.flush();SM.flush();rg.setDrawRange(0,ni);rg.attributes.position.needsUpdate=rg.attributes.rc.needsUpdate=rg.attributes.uv.needsUpdate=true;rg.index.needsUpdate=true;
 return flash}

// ---------- render one frame ----------
window.renderAt=t=>{t=clamp(t,0,DUR-1/60);const f=Math.round(t*FPS);let s=0;while(s<CUTS.length-2&&f>=CUTS[s+1])s++;const u=(f-CUTS[s])/(CUTS[s+1]-CUTS[s]);
 HS=heroState(t);VS=vilState(t);hero.g.visible=t>=4;const H=t>=4?hero.pose(HS):{},Vv=vil.pose(VS);if(t<4)hero.g.visible=false;
 const c=CAMS[s](u,t);cam.fov=c.fov;cam.position.copy(c.p);cam.lookAt(c.l);cam.updateProjectionMatrix();sky.position.copy(cam.position);
 const flash=fx(t,H,Vv);post.material.uniforms.fl.value.copy(flash);post.material.uniforms.fade.value=Math.max(1-seg(t,0,.6),seg(t,DUR-.9,DUR-.05));
 R.setRenderTarget(null);R.clear();R.render(sc,cam);R.render(PS,PC);
 return {t,f,sh:s,people:{},contacts:[],sym:0}};

// ---------- sound events and footsteps on the picture's clock ----------
say(.4,'thunder');say(4.0,'streak');say(4.9,'land');say(9.5,'aura');say(14.1,'charge');say(14.45,'line');say(16.45,'go');
say(17.4,'gather');say(17.55,'wave');say(17.85,'jump');say(17.55+(1.6-RX0-.3)/6.2,'burst');say(18.78,'land2');say(20.15,'spin');say(20.36,'bolt');say(20.4,'hit');
say(22.9,'gather');say(23.0,'orb');say(23.95,'burst');say(23.52,'bolt');say(23.58,'deflect');say(24.3,'gather');say(24.55,'bolt');say(24.55,'orb');say(24.8,'boom');
say(27.2,'jump');say(27.35,'gather2');say(28.32,'slam');say(28.38,'shield');say(28.72,'shieldhit');say(28.75,'scrape');say(29.55,'burst');say(29.7,'kneel');
say(33.6,'spark');say(35.0,'power');say(35.9,'pulse');say(36.7,'jump');say(37.4,'land2');say(38.9,'beam');say(44.1,'blast');say(44.98,'thud');say(48.58,'poof');say(51.2,'spark');
for(const tt of [5.4,6.1,7.3,8.9,10.4,11.8,12.9,13.6])say(tt,'crackle');
const PL={hero:[],vil:[]};{let ph=null,pv=null;for(let f=0;f<DUR*FPS;f++){const t=f/FPS,h=heroState(t),v=vilState(t);
 if(h.stp!=null&&ph!=null&&h.stp!==ph)PL.hero.push(+t.toFixed(3));if(v.stp!=null&&pv!=null&&v.stp!==pv)PL.vil.push(+t.toFixed(3));ph=h.stp;pv=v.stp}}
window.CUTF=CUTS;window.DUR=DUR;window.EVENTS=EV;window.PLANTS=PL;window.READY=true;
