// NAPOLEON AND THE RABBITS (9:16, 1080x1920). Narrated: vo.mp3 sits at .5 s, so film time = voice time + .5.
// Five worlds: HILL (the conqueror), RAFT (peace at Tilsit), FIELD (the hunt, from the cages to the carriage),
// FARM (where the rabbits came from) and STUDY (the general writing it down). Every shot is a camera on one of them,
// and every pose and every rabbit is a pure function of the one film clock.

const CUTS=[0,99,186,291,360,447,522,597,645,708,768,837,930,1035,1134,1251,1362,1458,1530,1668];
const WORLD='HHRFFFFFFFFMFFFFFFS';

// ---------- helpers ----------
const txt=(x,s,px,py,size,col,al='center',wt=800)=>{x.font=`${wt} ${size}px Arial, Helvetica, sans-serif`;x.textAlign=al;x.textBaseline='alphabetic';x.fillStyle=col;x.fillText(s,px,py)};
const otxt=(x,s,px,py,size,col,out,lw)=>{x.font=`900 ${size}px Arial, Helvetica, sans-serif`;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';x.strokeStyle=out;x.lineWidth=lw;x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)};
const rr=(x,x0,y0,w,h,r,col)=>{x.fillStyle=col;x.beginPath();x.roundRect(x0,y0,w,h,r);x.fill()};
const ell=(x,cx,cy,rx,ry,col,a=0)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),a,0,7);x.fill()};
const dot=(x,cx,cy,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(cx,cy,Math.max(.1,r),0,7);x.fill()};
const poly=(x,pts,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.closePath();x.fill()};
const seg2=(x,a,b,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()};
const frac=v=>v-Math.floor(v);
// hand point to world, including a hip bend (h2w in chars.js ignores the bend)
function hw(p,k){let hx=p._h[k][0],hy=p._h[k][1];if(p.bend){const c=Math.cos(p.bend),s=Math.sin(p.bend),py=TH-14,dy=hy-py;const nx=hx*c-dy*s,ny=py+hx*s+dy*c;hx=nx;hy=ny}return [p.x+hx*p.s,p.y+hy*p.s]}
function person(x,id,ch,p,cam,floorY,rim,side=1,shw=118){if(floorY)softShadow(x,p.x,floorY+6,shw*p.s,13*p.s,.34);return actor(x,id,ch,p,cam,rim||'rgba(255,196,150,1)',side)}
function skyGrad(x,stops,y0,y1){const g=x.createLinearGradient(0,y0,0,y1);for(const [o,c] of stops)g.addColorStop(o,c);x.fillStyle=g;x.fillRect(-6000,-6000,14000,14000)}
function sunGlow(x,cx,cy,r,a=1){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(255,236,190,${a})`);g.addColorStop(.07,`rgba(255,220,160,${.85*a})`);g.addColorStop(.3,`rgba(255,160,110,${.3*a})`);g.addColorStop(1,'rgba(255,140,110,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}
function cloudBand(x,cx,cy,w,h,col){rr(x,cx-w/2,cy-h/2,w,h,h/2,col)}
const BUMPS=(()=>{const r=rng(31),a=[];let px=-4200;while(px<5200){const w=50+r()*70;a.push({x:px,w,h:30+r()*80});px+=w*(.7+r()*.25)}return a})();
function treeline(x,y,col,sc=1){x.fillStyle=col;x.beginPath();x.moveTo(-4200,y+60);x.lineTo(-4200,y);for(const b of BUMPS){x.lineTo(b.x,y);x.quadraticCurveTo(b.x+b.w*sc*.5,y-b.h*sc*2,b.x+b.w*sc,y)}x.lineTo(5400,y);x.lineTo(5400,y+60);x.closePath();x.fill()}

// ---------- characters ----------
const GOLD='#E2B44E',WHITE='#F4F1E8';
const NAP={skin:'#F3DCC0',cloth:'#2B3F7A',hood:'#1C2A55',hand:WHITE,face:INK,leg:'#EDE5D2',shoe:'#15121C',boot:'#15121C',finger:'#9A93A6',coat:true};
const BER={skin:'#EFD2B2',cloth:'#4C70B4',hood:'#304F8C',hand:WHITE,face:INK,leg:'#EDE5D2',shoe:'#15121C',boot:'#15121C',finger:'#9A93A6',coat:true};
const ALEX={skin:'#F6E2CB',cloth:'#245E49',hood:'#174535',hand:WHITE,face:INK,leg:'#EDE5D2',shoe:'#15121C',boot:'#15121C',finger:'#9A93A6',coat:true};
const HUN=[{skin:'#E7C29C',cloth:'#2F6B4F',hood:'#1F4C38',hand:'#E7C29C',face:INK,leg:'#D8C9A8',shoe:'#2A1E18',boot:'#3A2A20',finger:INK,coat:true},
           {skin:'#C69670',cloth:'#2A6248',hood:'#1B4533',hand:'#C69670',face:INK,leg:'#D8C9A8',shoe:'#2A1E18',boot:'#3A2A20',finger:INK,coat:true}];
const FARM={skin:'#E2B48A',cloth:'#B8743E',hood:'#8E5528',hand:'#E2B48A',face:INK,leg:'#5A4636',shoe:'#2A1E18',finger:INK};
const GEN={skin:'#EFCDB0',cloth:'#2B3F7A',hood:'#1C2A55',hand:'#EFCDB0',face:INK,leg:'#EDE5D2',shoe:'#15121C',finger:INK,coat:true};

function bicorne(x,o={}){x.save();x.translate(o.dx||0,o.dy||0);x.rotate(o.r||0);
 x.fillStyle='#15121C';x.beginPath();x.moveTo(-205,-44);x.quadraticCurveTo(-160,-200,0,-208);x.quadraticCurveTo(160,-200,205,-44);x.quadraticCurveTo(0,-96,-205,-44);x.closePath();x.fill();
 if(o.trim){x.strokeStyle=o.trim;x.lineWidth=o.tw||10;x.lineCap='round';x.beginPath();x.moveTo(-196,-52);x.quadraticCurveTo(-156,-194,0,-202);x.quadraticCurveTo(156,-194,196,-52);x.stroke()}
 if(o.plume){x.fillStyle=o.plume;x.beginPath();x.moveTo(-26,-198);x.quadraticCurveTo(-70,-300,6,-336);x.quadraticCurveTo(46,-282,24,-198);x.closePath();x.fill()}
 if(o.cock){dot(x,112,-118,26,'#C8343A');dot(x,112,-118,17,WHITE);dot(x,112,-118,9,'#2B4F9A')}
 x.strokeStyle='rgba(255,200,160,.3)';x.lineWidth=5;x.beginPath();x.moveTo(-188,-50);x.quadraticCurveTo(0,-90,188,-50);x.stroke();x.restore()}
function tricorne(x){x.fillStyle='#1E1A26';x.beginPath();x.moveTo(-150,-66);x.quadraticCurveTo(-150,-150,-62,-158);x.quadraticCurveTo(0,-136,62,-158);x.quadraticCurveTo(150,-150,150,-66);x.quadraticCurveTo(70,-92,0,-60);x.quadraticCurveTo(-70,-92,-150,-66);x.closePath();x.fill();
 x.strokeStyle=GOLD;x.lineWidth=6;x.beginPath();x.moveTo(-144,-70);x.quadraticCurveTo(-70,-94,0,-64);x.quadraticCurveTo(70,-94,144,-70);x.stroke()}
function strawHat(x){ell(x,0,-74,178,30,'#D9B36A');x.fillStyle='#D9B36A';x.beginPath();x.roundRect(-84,-166,168,98,[46,46,6,6]);x.fill();x.fillStyle='#8E3B2F';x.fillRect(-84,-98,168,18);
 x.strokeStyle='rgba(120,80,30,.35)';x.lineWidth=3;for(const y of [-148,-128,-114]){x.beginPath();x.moveTo(-72,y);x.lineTo(72,y);x.stroke()}}
function sideHair(x,p,col,w=18,top=-56,h=58){const lk=p.look||0;x.fillStyle=col;for(const s of [-1,1])if(lk*s<.3){x.beginPath();x.roundRect(s*(HR-12)-w/2,top,w,h,w/2);x.fill()}}
function napHead(x,p){const lk=p.look||0,o=lk*30;sideHair(x,p,'#3A2A24');
 x.fillStyle='#3A2A24';x.beginPath();x.moveTo(-28+o,-74);x.quadraticCurveTo(-34+o,-36,-2+o,-42);x.quadraticCurveTo(-16+o,-52,-8+o,-74);x.closePath();x.fill();
 if(p.sweat>0){const sy=-30+frac(p.sweat)*70,sx=-lk*20+(lk>0?-86:86);x.globalAlpha=clamp(1.4-frac(p.sweat)*1.4);x.fillStyle='#CFE6FF';x.beginPath();x.moveTo(sx,sy-22);x.quadraticCurveTo(sx+14,sy,sx,sy+10);x.quadraticCurveTo(sx-14,sy,sx,sy-22);x.fill();x.globalAlpha=1}
 if(!p.noHat)bicorne(x,{cock:true,r:p.hatR||0,dx:p.hatDX||0,dy:p.hatDY||0});if(p.onHat)p.onHat(x,p)}
function napTorso(x,p){poly(x,[[-34,-4],[34,-4],[18,150],[-18,150]],'#F2EEE4');
 x.fillStyle='#B8343A';x.beginPath();x.moveTo(-64,-14);x.quadraticCurveTo(0,8,64,-14);x.lineTo(58,8);x.quadraticCurveTo(0,26,-58,8);x.closePath();x.fill();
 for(const y of [44,88,132]){dot(x,-48,y,6.5,GOLD);dot(x,48,y,6.5,GOLD)}}
function epaulettes(x,p,sh){for(const k of ['l','r']){const s=sh[k];ell(x,s[0],s[1]-10,46,16,GOLD);x.strokeStyle=GOLD;x.lineWidth=5;x.lineCap='round';for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(s[0]+i*11,s[1]-2);x.lineTo(s[0]+i*11,s[1]+16);x.stroke()}}}
function berHead(x,p){sideHair(x,p,'#6A4A34',22,-60,64);bicorne(x,{trim:WHITE,tw:16,r:p.hatR||0})}
function alexHead(x,p){sideHair(x,p,'#E6C26E',24,-62,66);bicorne(x,{plume:WHITE,trim:GOLD,tw:6})}
function hunHead(x,p){sideHair(x,p,'#4A3226');if(p.noHat){x.fillStyle='#4A3226';x.beginPath();x.ellipse(0,-58,88,46,0,Math.PI,0);x.fill()}else tricorne(x)}
function farmHead(x,p){sideHair(x,p,'#5A3A26');strawHat(x)}
function farmTorso(x){poly(x,[[-46,-8],[46,-8],[0,52]],'#C8343A')}
function genHead(x,p){const lk=p.look||0,fx=lk*46,fy=(p.lookY||0)*18+6;x.fillStyle='#ECE8E2';
 for(const s of [-1,1])if(lk*s<.45){x.beginPath();x.ellipse(s*(HR-4),-20,28,42,s*.3,0,7);x.fill()}
 x.strokeStyle='#F2EEE8';x.lineWidth=16;x.lineCap='round';x.beginPath();x.moveTo(fx-4,fy+30);x.quadraticCurveTo(fx-30,fy+20,fx-54,fy+38);x.moveTo(fx+4,fy+30);x.quadraticCurveTo(fx+30,fy+20,fx+54,fy+38);x.stroke()}
const NAPFX={fxT:napTorso,fxS:epaulettes,fxH:napHead},BERFX={fxT:napTorso,fxS:epaulettes,fxH:berHead},ALEXFX={fxT:napTorso,fxS:epaulettes,fxH:alexHead};

// ---------- rabbits ----------
const RC=[['#F5F0E8','#DCD2C6'],['#BDB5C3','#9E95A9'],['#BE8E64','#9A6D49'],['#DDB78C','#C29A6E'],['#77697A','#5D5062'],['#E9DCCB','#CDBBA5']];
// X,Y = ground point under the rabbit. o: c colour, hy hop height, st stretch(+)/squash(-), up sit-up 0..1, tw twitch, ear, wide, happy, rot
function rabbit(x,X,Y,s,face,o={}){const c=RC[o.c||0],st=o.st||0,up=o.up||0;
 x.save();x.translate(X,Y-(o.hy||0)*s);x.scale(s*face,s);if(o.rot)x.rotate(o.rot);
 dot(x,-92+up*14,-66-up*30,21,'#FBF8F2');
 ell(x,-8+up*8,-64-up*26,86+st*16,56-st*7+up*4,c[0],-up*.75);
 ell(x,-34-st*14,-12,50+st*8,14,c[1]);
 ell(x,52+st*24,-11-up*44,16,12,c[0]);
 const hx=56-up*14+st*10,hy=-114-up*72,ea=(o.ear??0)-.32+st*.25;
 for(const [dx,back] of [[-14,1],[10,0]]){x.save();x.translate(hx+dx,hy-26);x.rotate(ea-(back?.22:0)+Math.sin(o.tw||0)*.04);ell(x,0,-56,17,58,back?c[1]:c[0]);if(!back)ell(x,1,-54,7.5,42,'#F0A6B2');x.restore()}
 ell(x,hx,hy,48,42,c[0]);
 if(o.happy){x.strokeStyle=INK;x.lineWidth=6;x.lineCap='round';x.beginPath();x.arc(hx+18,hy-2,9,Math.PI*1.1,Math.PI*1.9);x.stroke()}
 else{ell(x,hx+18,hy-6,8,10+(o.wide||0)*3,INK);dot(x,hx+21,hy-10,3,'rgba(255,255,255,.9)')}
 ell(x,hx+45,hy+4+Math.sin(o.tw||0)*1.6,7,5,'#E9879A');x.restore()}
function bunShadow(x,X,Y,s,hy){ell(x,X,Y+2,74*s*(1-clamp(hy/140)*.4),11*s,'rgba(18,10,28,.26)')}
function hopShape(f,H){f=frac(f);if(f<.72){const k=Math.sin(f/.72*Math.PI);return {hy:k*H,st:k*.9}}return {hy:0,st:-Math.sin((f-.72)/.28*Math.PI)*.45}}

// ================= FIELD: one world for the whole hunt =================
const HZ=1000,NF=1500,SN=.6,NX=0;
const DS=y=>SN*(y-HZ)/(NF-HZ),RS=y=>DS(y)*.78;
const CAGE_Y=1235,CS=DS(CAGE_Y);
const CAGES=[0,1,2,3,4,5,6].map(i=>({x:560+i*192,open:20.72+i*.07}));
const HUNT=[{x:250,f:1482},{x:455,f:1466}],BX=-420,BF=1446;
const CX=-1300,CF=1452,CSC=DS(CF);                        // the carriage, door at its centre
const RUN0=45.55,RUN1=48.45;
const RUNW=makeWalk({pts:[[NX,NF],[CX+80,1468]],t0:RUN0,t1:RUN1,steps:12,scale:DS,r:.12});
const runX=t=>RUNW.at(t).c[0],runY=t=>RUNW.at(t).c[1];
const sq=t=>lerp(1,.58,ease(seg(t,34.6,35.8)));            // "they swarmed his boots": the ring tightens
const spot=i=>{const a=i*2.39996+.6,rd=100+33*Math.sqrt(i);return [Math.cos(a)*rd*1.6,Math.sin(a)*rd*.5+40]};
const HERO_SPOT=[205,112];
const BUNS=(()=>{const r=rng(1807),L=[];
 CAGES.forEach((c,ci)=>{for(let j=0;j<5;j++){const sx=(j-2)*96+(r()-.5)*24;
  L.push({ci,sx,s0:[c.x+sx*CS,CAGE_Y],p1:[c.x+sx*CS*.8+(r()-.5)*40,CAGE_Y+34+r()*80],tOut:c.open+.4+j*.12+r()*.4,tRun:25.75+r()*.95,c:Math.floor(r()*6),ph:r()*6.283,w:.7+r()*.7,f0:r()<.5?-1:1,lag:.35+r()*1.3})}});
 for(let i=0;i<46;i++){const ts=lerp(26.7,44.4,Math.pow(i/45,.9))+r()*.3,s0=[1760+r()*620,1255+r()*150];
  L.push({ci:-1,s0,p1:s0,tOut:ts,tRun:ts,c:Math.floor(r()*6),ph:r()*6.283,w:.7+r()*.7,f0:-1,lag:.35+r()*1.3})}
 for(const b of L){const d=Math.hypot(b.p1[0]-NX,b.p1[1]-NF);b.tArr=b.tRun+.75+d/950}
 const ord=[...L].sort((a,b)=>a.tArr-b.tArr);
 // the first one out of the first crate is the rabbit we meet up close
 const hero=L.find(b=>b.ci==0&&b.sx>-50&&b.sx<50)||L[2];hero.o=HERO_SPOT;hero.c=0;hero.hero=true;hero.tRun=25.75;hero.tArr=hero.tRun+.75+Math.hypot(hero.p1[0],hero.p1[1]-NF)/950;
 let k=0;for(const b of ord){if(b.hero)continue;let sp;do{sp=spot(k++)}while(Math.hypot(sp[0]-HERO_SPOT[0],(sp[1]-HERO_SPOT[1])*1.6)<120);b.o=sp}
 // four quick ones stay at his heels and follow him into the carriage
 const J=ord.filter(b=>!b.hero&&b.ci>=0).slice(1,5);J.forEach((b,n)=>{b.o=[70+n*60,70+n*18];b.lag=.18+n*.07;b.jump=49.55+n*.2;b.hat=n==2});
 return L})();
function tgt(b,t){const q=sq(t),dx=runX(t-b.lag)-NX,dy=runY(t-b.lag)-NF;return [NX+b.o[0]*q+dx,NF+b.o[1]*(.5+.5*q)+dy]}
// door of the carriage in world space (when parked)
const DOOR={l:CX-165*CSC,r:CX+165*CSC,t:CF-940*CSC,b:CF-380*CSC};
function bunState(b,t){
 if(t<b.tOut)return b.ci>=0?{cage:true}:null;
 let X,Y,face=-1,hy=0,st=0,up=0,tw=t*24+b.ph,wide=0,inside=false,rot=0;
 if(b.ci>=0&&t<b.tOut+.5){const u=seg(t,b.tOut,b.tOut+.5);X=lerp(b.s0[0],b.p1[0],u);Y=lerp(b.s0[1],b.p1[1],u);const h=hopShape(u*1.38,70);hy=h.hy;st=h.st;face=b.p1[0]>=b.s0[0]?1:-1}
 else if(t<b.tRun){X=b.p1[0];Y=b.p1[1];face=t>24.5?-1:b.f0;up=t>23.9?.85:.3+.3*Math.sin(t*1.1+b.ph);tw=t*(t>24.5?40:18)+b.ph}
 else if(t<b.tArr){const T=tgt(b,t),u=ramp(t,b.tRun,b.tArr,.08),d=u*Math.hypot(T[0]-b.p1[0],T[1]-b.p1[1]);X=lerp(b.p1[0],T[0],u);Y=lerp(b.p1[1],T[1],u);
  const h=hopShape(d/(240*RS(Y))+b.ph,52);hy=h.hy;st=h.st;face=T[0]<b.p1[0]?-1:1}
 else{const T=tgt(b,t),ch=NX-runX(t-b.lag);X=T[0];Y=T[1];
  if(ch>1){face=-1;const h=hopShape(ch/(240*RS(Y))+b.ph,46);hy=h.hy;st=h.st}
  else{face=b.o[0]>0?-1:1;const ag=t>34.6?1.8:1,g=frac(t*b.w*.55*ag+b.ph/6.283);if(g<.3){const h=hopShape(g/.3*.72,14*ag);hy=h.hy;st=h.st}up=clamp(.35+.5*Math.sin(t*.8+b.ph));tw=t*30+b.ph}}
 let s=RS(Y),dz=Y;
 if(b.jump&&t>=b.jump){ // leap into the carriage door after him
  const u=seg(t,b.jump,b.jump+.42),P=b.hat?napDoorHat(b.jump+.42):[DOOR.l+50,DOOR.b-16],s0=tgt(b,b.jump),k=ease(u);
  if(u>=1&&b.hat)return {hat:true};
  X=lerp(s0[0],P[0],u);Y=lerp(s0[1],P[1],k);s=lerp(RS(s0[1]),RS(CF),u);dz=lerp(s0[1],CF+1,u);hy=Math.sin(u*Math.PI)*130/s;st=Math.sin(u*Math.PI)*.8;face=-1;up=0;
  if(u>=1){X=P[0]-seg(t,b.jump+.42,b.jump+.7)*130;hy=0;st=0}inside=u>.55}
 return {X,Y,s,dz,face,hy,st,up,tw,wide,c:b.c,inside,rot}}
// climbers: rabbits that get up his legs (rig units on Napoleon) and fall off when he runs
const CLIMB=[[-60,440,.6],[58,430,.7],[-52,340,1.0],[62,330,1.2],[-40,236,2.4],[48,170,3.4],[-26,104,4.6]];
function climberStates(p,t){const out=[];CLIMB.forEach((c,i)=>{const t0=36.3+i*.17;if(t<t0)return;const ft=RUN0+.03+i*.06,col=(i*3+1)%6;
 const u=ease(seg(t,t0,t0+c[2])),rx=lerp(c[0]*1.4,c[0],u),ry=lerp(470,c[1],u),side=rx<0?1:-1;
 if(t<ft){out.push({X:p.x+rx*p.s,Y:p.y+ry*p.s,s:RS(NF)*.95,face:side,rot:-1.15-Math.sin(t*9+i)*.08,c:col,tw:t*30+i,body:true});return}
 const q=napField(ft),sx=q.x+rx*q.s,sy=q.y+ry*q.s,land=NF+18+i*10,v=seg(t,ft,ft+.38),y=lerp(sy,land,v*v),xx=sx+v*40*side;
 if(v<1){out.push({X:xx,Y:y,s:RS(NF),face:side,rot:lerp(-1.15,0,v),c:col,tw:t*30,body:false,gy:land});return}
 const lx=sx+40*side,lag=.45+i*.09,X=lx+(runX(t-lag)-NX),ch=NX-runX(t-lag),Y=land+(runY(t-lag)-NF),h=hopShape(ch/(240*RS(Y))+i*.3,46);
 out.push({X,Y,s:RS(Y),face:-1,hy:h.hy,st:h.st,c:col,tw:t*30,body:false,gy:Y})});return out}

// ---------- Napoleon in the field ----------
const NAPBL=[10.1,13.2,16.4,19.6,23.1,28.4,31.6,35.3,39.2,42.6,44.0,47.0];
function napField(t){
 if(t>=RUN0){const q=RUNW.at(t),p=Object.assign({x:q.c[0],y:standY(q.c[1],q.s),s:q.s,face:-1,breath:t*5,time:t,flut:1,look:-.5,lookY:0,brow:1,sad:.55,wide:.6,open:.45,mouth:-.3,mouthW:18,blink:0,bend:-.14},NAPFX);
  walkPose(p,q,{arms:false});const ph=RUNW.U(t)*12*Math.PI,bk=ease(seg(t,RUN0,RUN0+.2));p.hands={l:[lerp(-120,-136,bk),lerp(70,-140,bk)],r:[lerp(120,70+Math.sin(ph)*55,bk),lerp(70,175+Math.cos(ph)*25,bk)]};p.showH={l:true};p.hatR=Math.sin(ph)*.06;p.hatDY=Math.abs(Math.sin(ph))*-8;
  if(t<RUN0+.12){p.face=1;p.look=-.9}
  if(t>=RUN1){const k=ease(seg(t,RUN1,RUN1+.16));p.y-=k*70;p.x-=k*40;p.bend=lerp(-.14,-.45,k);p.feet={l:[-40,lerp(485,430,k)],r:[60,lerp(485,400,k)]}}
  return p}
 const p=Object.assign({x:NX,y:standY(NF,SN),s:SN,face:1,breath:t*2.2,time:t,flut:.15,look:.35,lookY:0,brow:.3,sad:0,mouth:.4,mouthW:22,blink:blinkAt(t,NAPBL),tuck:{r:true}},NAPFX);
 const coat=[22,128],back=[-30,196];let L=back,R=coat,showL=false,showR=false;
 // 9.7-12: he wants a hunt
 if(t<12.4){const fk=ease(seg(t,10.2,10.45))*(1-ease(seg(t,10.85,11.05))),pk=ease(seg(t,10.95,11.2))*(1-ease(seg(t,11.9,12.3)));
  R=[lerp(lerp(coat[0],120,fk),205,pk),lerp(lerp(coat[1],-50+Math.sin(t*18)*10*fk,fk),82,pk)];showR=fk>.3||pk>.3;if(fk+pk>.2)p.tuck={};
  p.mouth=kf(t,[[9.7,.5],[10.2,.9]]);p.brow=kf(t,[[9.7,.4],[10.2,.75]]);p.laugh=t>10.25&&t<10.95;p.open=p.laugh?.4+.2*Math.abs(Math.sin(t*12)):0;p.look=kf(t,[[9.7,.3],[10.9,.3],[11.1,.75]]);p.headY=p.laugh?-5*Math.abs(Math.sin(t*12)):0}
 else if(t<25.6){p.look=kf(t,[[12.4,.35],[20.4,.35],[20.7,.7]]);p.mouth=.45;p.brow=kf(t,[[22.2,.3],[22.6,.45]]);p.tilt=-.04}
 else if(t<27.9){const k=ease(seg(t,26.65,26.9));p.look=kf(t,[[25.6,.7],[26.6,.5]]);p.lookY=kf(t,[[25.6,0],[27.2,.35]]);p.brow=kf(t,[[25.6,.45],[26.2,.8],[26.7,1]]);p.mouth=kf(t,[[25.6,.4],[26.2,0],[26.7,-.4]]);p.wide=k*.9;p.open=k*.55;p.sad=k*.35;p.headY=-k*8;
  const ok=ease(seg(t,26.0,26.6));R=[lerp(coat[0],60,ok),lerp(coat[1],150,ok)];if(ok>.1)p.tuck={};
  L=[lerp(back[0],-150,k),lerp(back[1],-10+Math.sin(t*30)*6,k)];R=[lerp(R[0],150,k),lerp(R[1],-10+Math.cos(t*30)*6,k)];showL=showR=k>.3}
 else if(t<41.7){p.tuck={};const f=ease(seg(t,34.4,34.9)),w=t*11;p.lookY=.75;p.look=kf(t,[[27.9,.25],[31,.4],[33,.15],[34.5,.3]]);p.brow=kf(t,[[27.9,.8],[34.5,.8],[34.9,1]]);p.sad=kf(t,[[27.9,.3],[34.5,.3],[34.9,.6]]);p.mouth=-.35;p.mouthW=18;p.wide=lerp(.3,.6,f);p.open=f*(.3+.15*Math.abs(Math.sin(t*7)));
  L=[lerp(-140,-150+Math.sin(w)*36,f),lerp(60,-60+Math.cos(w)*34,f)];R=[lerp(140,150+Math.sin(w+2)*36,f),lerp(60,-60+Math.cos(w+2)*34,f)];showL=showR=true;
  p.hatR=f*.1*Math.sin(t*3);if(t>34.6){const s=Math.sin(t*9);p.feet={l:[-48,485-Math.max(0,s)*34],r:[48,485-Math.max(0,-s)*34]}}}
 else{p.tuck={};p.look=kf(t,[[41.7,.25],[43.55,.25],[43.75,-.9],[44.2,-.9],[44.35,.35],[44.6,.35],[44.75,-.95]]);p.lookY=kf(t,[[41.7,.6],[42.6,.1]]);p.brow=.95;p.sad=.85;p.mouth=-.45+.08*Math.sin(t*14);p.mouthW=16;p.wide=.45;p.sweat=t>42.2?(t-42.2)*.7:0;
  p.headY=-kf(t,[[44.7,0],[44.85,7],[45.05,0]]);L=[-120+Math.sin(t*20)*4,70];R=[120+Math.cos(t*20)*4,70];showL=showR=true;p.hatR=.08}
 p.hands={l:L,r:R};p.showH={l:showL,r:showR};return p}
// head and shoulders in the carriage door
function napDoor(t){const rise=ease(seg(t,49.05,49.4)),back=ease(seg(t,50.16,50.46));const p=Object.assign({x:CX+40-back*40,y:CF-300+(1-rise)*260+back*320,s:SN,face:1,breath:t*4,noLegs:true,look:.6,lookY:-.1,brow:1,sad:.5,wide:.8,open:.5,mouth:-.3,blink:0},NAPFX);
 for(const j of [49.55,49.75,49.95,50.15]){const k=Math.max(0,1-Math.abs(t-j-.3)/.18);p.headY=(p.headY||0)+k*26;p.look-=k*.4}
 if(t>50.37-.1){p.lookY=-.7;p.look=.2;p.wide=1;p.open=.6}
 p.hands={l:[-82,224],r:[82,224]};return p}
function napDoorHat(t){const p=napDoor(t);return [p.x+(p.headX||0)*p.s,p.y+(-HR-20+(p.headY||0)-200)*p.s]}
// ---------- the hunters, Berthier ----------
const HUNBL=[[11.4,15.8,21.0,27.4,33.2,39.6,44.4],[12.9,18.1,24.2,30.6,36.8,42.2,46.5]];
function gunPose(k1,k2){let b=[lerp(30,-20,k1),lerp(260,147,k1)],a=lerp(-1.3,-.35,k1);b=[lerp(b[0],-130,k2),lerp(b[1],482,k2)];a=lerp(a,-Math.PI/2,k2);const d=[Math.cos(a),Math.sin(a)],fr=lerp(130,262,k2);
 return {b,a,rear:[b[0]+d[0]*80,b[1]+d[1]*80],front:[b[0]+d[0]*fr,b[1]+d[1]*fr]}}
function hunter(i,t){const H=HUNT[i],s=DS(H.f),p={x:H.x,y:standY(H.f,s),s,face:1,breath:t*2.1+i,time:t,flut:.1,look:.45,lookY:-.05,brow:.3,sad:0,mouth:.2,mouthW:18,blink:blinkAt(t,HUNBL[i]),fxH:hunHead};
 const k1=ease(seg(t,22.05+i*.1,22.5+i*.1))*(1-ease(seg(t,26.5+i*.15,27.1+i*.15))),k2=ease(seg(t,37.7,38.05+i*.08)),shoo=t>=37.8&&t<45.6,k3=ease(seg(t,45.6,45.95+i*.06));
 if(t>=37.8)p.face=-1;
 const g=gunPose(k1,k2),m=v=>[v[0]*p.face,v[1]];p._gun={b:m(g.b),a:g.a};p._k2=k2;
 let R=g.rear,Lh=g.front;
 if(k2>0){const w=t*12+i*2;R=[lerp(R[0],112+Math.sin(w)*30,k2),lerp(R[1],-40+Math.cos(w)*22,k2)];R=[lerp(R[0],86,k3),lerp(R[1],222,k3)];p._wave=k2>.6&&k3<.5?w:null}
 p.hands=p.face>0?{r:R,l:Lh}:{l:m(R),r:m(Lh)};
 if(t>25.9&&t<37.8){p.look=kf(t,[[25.9,.45],[26.3,-.6],[30,-.45]]);p.wide=kf(t,[[25.9,0],[26.4,.7],[29,.3]]);p.brow=kf(t,[[25.9,.3],[26.3,.9],[30,.6]]);p.mouth=kf(t,[[25.9,.2],[26.4,-.2]]);p.open=kf(t,[[26.2,0],[26.4,.3],[27.4,0]])}
 if(shoo){p.look=.5;p.lookY=.5;p.brow=.5;p.sad=-.25;p.mouth=.1;p.open=talk(t,38.6+i*.12,40.6,13)*.8}
 if(t>=45.6){p.look=.75;p.lookY=.1;p.brow=.9;p.sad=.2;p.wide=.6;p.open=.3}
 return p}
function drawMusket(x,B,a,s,face){x.save();x.translate(B[0],B[1]);x.scale(s*face,s);x.rotate(a);
 x.fillStyle='#6B3A22';x.beginPath();x.moveTo(-14,-22);x.lineTo(260,-12);x.lineTo(520,-9);x.lineTo(520,6);x.lineTo(260,10);x.lineTo(80,16);x.quadraticCurveTo(18,44,-14,34);x.closePath();x.fill();
 x.fillStyle='#3A3646';x.fillRect(170,-20,610,11);x.fillStyle='#8E8A9A';x.fillRect(170,-15,46,15);x.restore()}
function hunterDraw(x,i,t,cam){const p=hunter(i,t),H=HUNT[i];person(x,'hunter'+i,HUN[i],p,cam,H.f,undefined,1,120);
 if(p._gun){const B=[p.x+p._gun.b[0]*p.s,p.y+p._gun.b[1]*p.s];drawMusket(x,B,p._gun.a,p.s,p.face);
  const fk=p.face>0?'l':'r',rk=p.face>0?'r':'l',ga=p.face>0?p._gun.a:Math.PI-p._gun.a;for(const k of (p._k2>.05?[fk]:[fk,rk])){const h=hw(p,k);gripHand(x,h[0],h[1],ga,HUN[i],p.s*.9)}
  const fl=lerp(130,262,p._k2);contact('hunter'+i+'-gun',hw(p,fk),[B[0]+Math.cos(p._gun.a)*p.face*fl*p.s,B[1]+Math.sin(p._gun.a)*fl*p.s])}
 if(p._wave!=null){const h=hw(p,p.face>0?'r':'l');openHand(x,h[0],h[1],.1+.25*Math.sin(p._wave),HUN[i],p.s*.8)}}
const BERBL=[12.6,14.6,18.8,24.9,30.0,35.9,41.3,46.8];
function berField(t){const s=DS(BF),p=Object.assign({x:BX,y:standY(BF,s),s,face:1,breath:t*2.1,time:t,flut:.12,look:.5,lookY:.1,brow:.45,sad:0,mouth:.55,mouthW:22,blink:blinkAt(t,BERBL)},BERFX);
 p.bend=kf(t,[[13.15,0],[13.45,.13],[13.9,.13],[14.2,0]]);p.tilt=kf(t,[[14.15,0],[14.4,-.07],[15.5,-.07],[16,0]]);
 if(t>13.3&&t<14.2)p.blink=Math.max(p.blink,.8);
 const BH0={l:[34,118],r:[124,114]},BH1={r:[110,150],l:[-30,200]},bl=(A,B,k)=>({l:[lerp(A.l[0],B.l[0],k),lerp(A.l[1],B.l[1],k)],r:[lerp(A.r[0],B.r[0],k),lerp(A.r[1],B.r[1],k)]});
 if(t<26.6){p.hands=BH0;p._scroll='open'}
 else{p._scroll='roll';p.look=kf(t,[[26.6,.5],[27,.8]]);p.wide=kf(t,[[26.6,0],[26.9,.7],[30,.3]]);p.brow=kf(t,[[26.6,.45],[26.9,1],[31,.7]]);p.mouth=kf(t,[[26.6,.55],[26.9,-.2]]);p.open=kf(t,[[26.7,0],[26.9,.35],[28,.1]]);p.sad=.2;
  if(t>=37.6&&t<46){const w=t*10,wk=ease(seg(t,37.6,37.95))*(1-ease(seg(t,45.6,45.95)));p.hands=bl(BH1,{r:[118+Math.sin(w)*30,-96+Math.cos(w)*18],l:[-120,60+Math.sin(w+1)*20]},wk);p.showH={l:wk>.3};p.open=talk(t,38.5,41.5,12)*.8;p.look=.6;p.lookY=.4;p.brow=.6;p.sad=-.15}
  else p.hands=bl(BH0,BH1,ease(seg(t,26.6,26.85)));
  if(t>=45.6){p.look=-.8;p.brow=1;p.wide=.6;p.open=.35}}
 return p}
function scrollDraw(x,p,ch){if(p._scroll=='open'){const a=hw(p,'l'),b=hw(p,'r'),s=p.s,len=170*s;
  x.fillStyle='#F2E6C8';x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(b[0]+6*s,b[1]+len);x.lineTo(a[0]+6*s,a[1]+len);x.closePath();x.fill();
  x.strokeStyle='rgba(60,40,30,.55)';x.lineWidth=4*s;for(let i=0;i<5;i++){const y=48+i*24,w=i==4?.4:.8;x.beginPath();x.moveTo(lerp(a[0],b[0],.12)+3*s,lerp(a[1],b[1],.12)+y*s);x.lineTo(lerp(a[0],b[0],.12+w*.76)+3*s,lerp(a[1],b[1],.12+w*.76)+y*s);x.stroke()}
  txt(x,'HUNT',(a[0]+b[0])/2+3*s,(a[1]+b[1])/2+34*s,26*s,'#B8343A');
  x.strokeStyle='#C9B48A';x.lineWidth=16*s;x.lineCap='round';x.beginPath();x.moveTo(a[0]-8*s,a[1]);x.lineTo(b[0]+8*s,b[1]);x.moveTo(a[0]-2*s,a[1]+len);x.lineTo(b[0]+14*s,b[1]+len);x.stroke();
  gripHand(x,a[0],a[1],0,ch,s*.8);gripHand(x,b[0],b[1],0,ch,s*.8)}
 else{const h=hw(p,'r'),s=p.s,a=p.hands.r[1]<0?-1.9+Math.sin(p.time*10)*.4:-.4;x.save();x.translate(h[0],h[1]);x.rotate(a);rr(x,-14*s,-90*s,28*s,170*s,10*s,'#F2E6C8');rr(x,-18*s,-96*s,36*s,14*s,6*s,'#C9B48A');rr(x,-18*s,72*s,36*s,14*s,6*s,'#C9B48A');x.restore();gripHand(x,h[0],h[1],a,ch,s*.8)}}

// ---------- field set ----------
function fieldSky(x){skyGrad(x,[[0,'#2A1F5E'],[.5,'#8A4C82'],[.8,'#E3786E'],[1,'#FFB872']],-1400,1080);sunGlow(x,1500,1010,1100,.95);
 for(const [cx,cy,w,h,a] of [[-300,300,900,40,.10],[700,520,1200,34,.12],[1500,760,700,26,.16],[100,820,600,22,.12],[1100,160,800,44,.08]])cloudBand(x,cx,cy,w,h,`rgba(255,200,190,${a})`)}
const TUFTS=(()=>{const r=rng(5),a=[];for(let i=0;i<240;i++){const y=1560+Math.pow(r(),.8)*1100;a.push({x:-2600+r()*5200,y,h:30+r()*40,n:3+Math.floor(r()*3),c:r()})}return a.sort((a,b)=>a.y-b.y)})();
function tuft(x,X,Y,s,h,n,col){x.strokeStyle=col;x.lineCap='round';x.lineWidth=7*s;for(let i=0;i<n;i++){const a=(i/(n-1||1)-.5)*1.1;x.beginPath();x.moveTo(X+i*5*s,Y);x.quadraticCurveTo(X+i*5*s+Math.sin(a)*h*s*.4,Y-h*s*.6,X+i*5*s+Math.sin(a)*h*s,Y-h*s);x.stroke()}}
function fieldBack(x,t){treeline(x,HZ+10,'#4A3B70',1.1);treeline(x,HZ+30,'#3B4A5E',.8);
 const g=x.createLinearGradient(0,HZ,0,2300);g.addColorStop(0,'#A9A060');g.addColorStop(.12,'#86904F');g.addColorStop(.4,'#58734A');g.addColorStop(1,'#2E4532');x.fillStyle=g;x.fillRect(-4200,HZ+18,9600,3000);
 x.fillStyle='rgba(255,226,160,.07)';for(let k=0;k<13;k++){const y0=HZ+18+6*Math.pow(1.5,k),y1=HZ+18+6*Math.pow(1.5,k+.5);x.fillRect(-4200,y0,9600,y1-y0)}
 for(const tf of TUFTS)if(tf.y<1560)tuft(x,tf.x,tf.y,DS(tf.y),tf.h,tf.n,'#3D5A3A');
 tent(x,-860,1262,DS(1262));
 for(const c of CAGES)crate(x,c,t)}
function tent(x,cx,cy,s){x.save();x.translate(cx,cy);x.scale(s,s);const w=260,h=230;
 for(let i=0;i<6;i++){const a=-w+i*(2*w/6),b=a+2*w/6;poly(x,[[a,0],[b,0],[b*.92,-h],[a*.92,-h]],i%2?'#EDE2D2':'#3E5AA0')}
 for(let i=0;i<6;i++){const a=-w*1.08+i*(2.16*w/6),b=a+2.16*w/6;poly(x,[[a,-h],[b,-h],[0,-h-200]],i%2?'#E2D6C4':'#34508F')}
 poly(x,[[-56,0],[56,0],[0,-170]],'#1E1830');seg2(x,[0,-h-200],[0,-h-310],9,'#3A2E2A');poly(x,[[0,-h-310],[100,-h-288],[0,-h-266]],'#C8343A');x.restore()}
function crate(x,c,t){const o=ease(seg(t,c.open,c.open+.32));x.save();x.translate(c.x,CAGE_Y);x.scale(CS,CS);
 rr(x,-290,-372,580,372,12,'#2A1D27');
 // rabbits still inside, crate-local (rabbit scale .78 = RS/DS)
 for(const b of BUNS)if(b.ci==CAGES.indexOf(c)&&t<b.tOut){const up=clamp(.45+.55*Math.sin(t*1.4+b.ph));rabbit(x,b.sx,-2,.78,b.f0,{c:b.c,up,tw:t*20+b.ph,ear:Math.sin(t*2+b.ph)*.1})}
 x.strokeStyle='#5A4030';x.lineWidth=8;for(let i=0;i<9;i++){const sx=-262+i*65;x.beginPath();x.moveTo(sx,-372);x.lineTo(sx,-200);x.stroke()}
 const th=o*1.75,top=-200*Math.cos(th),sh=Math.cos(th)<0?.3:0;x.fillStyle=sh?'#8E6644':'#A87B52';
 for(let i=0;i<9;i++){const sx=-268+i*63;x.fillRect(sx,Math.min(0,top),32,Math.abs(top)+.5)}
 const rt=5+16*Math.abs(Math.cos(th));x.fillStyle=sh?'#6E4E34':'#7E5638';x.fillRect(-286,top<0?-rt:0,572,rt);x.fillRect(-286,top<0?top:top-rt,572,rt);
 rr(x,-306,-382,36,382,6,'#5E3F2A');rr(x,270,-382,36,382,6,'#5E3F2A');rr(x,-312,-400,624,40,8,'#7A5236');
 if(o<.05)rr(x,-26,-262,52,24,6,'#B9B4C4');else{x.save();x.translate(0,-372);x.rotate(.9);rr(x,-8,0,16,60,5,'#B9B4C4');x.restore()}
 x.restore()}
// ---------- carriage and horse (rig units, ground y=0, facing left) ----------
function horse(x,t,mv){const tr=mv*t*7,leg=(lx,ph)=>{const sw=Math.sin(tr+ph)*mv*.45,k=[lx+Math.sin(sw)*120,-260+Math.abs(Math.sin(tr+ph))*mv*30],f=[lx+Math.sin(sw)*190,-Math.max(0,Math.sin(tr+ph))*mv*40];limb(x,[lx,-560],k,64,48,'#6A3E26');limb(x,k,f,48,40,'#6A3E26');rr(x,f[0]-26,f[1]-24,52,26,8,'#1A1410')};
 leg(-210,0);leg(230,Math.PI);
 x.strokeStyle='#2A1A14';x.lineWidth=40;x.lineCap='round';x.beginPath();x.moveTo(320,-690);x.quadraticCurveTo(420,-560,370,-360);x.stroke();
 ell(x,0,-640,340,155,'#7A4A2E');
 poly(x,[[-240,-720],[-160,-560],[-380,-930],[-470,-1010]],'#7A4A2E');ell(x,-300,-700,120,140,'#7A4A2E',.5);
 x.save();x.translate(-470,-980);x.rotate(.55);ell(x,0,0,150,72,'#7A4A2E');ell(x,-110,10,40,30,'#5A3420');x.restore();
 poly(x,[[-430,-1060],[-400,-1150],[-370,-1050]],'#5A3420');ell(x,-500,-1010,10,12,INK);
 x.strokeStyle='#2A1A14';x.lineWidth=34;x.beginPath();x.moveTo(-430,-1040);x.quadraticCurveTo(-300,-900,-210,-700);x.stroke();
 leg(-160,Math.PI);leg(280,0);
 x.fillStyle='#3A2A20';x.fillRect(-160,-700,220,40)}
function carriage(x,t,o){ // o: {open 0..1, rock, travel, inner(x)}
 const mv=clamp((o.travel||0)/30);x.save();x.translate(CX-(o.travel||0),CF);x.scale(CSC,CSC);
 // horse and shafts
 x.save();x.translate(-1080,0);horse(x,t,mv);x.restore();seg2(x,[-560,-440],[-1120,-640],18,'#4A2E20');
 const wr=(cx,r)=>{const a=-(o.travel||0)/(r*CSC);ell(x,cx,-r,r,r,'#2A1E1A');ell(x,cx,-r,r-26,r-26,'#7A2E2A');x.strokeStyle='#C99A3E';x.lineWidth=12;for(let i=0;i<8;i++){const q=a+i*Math.PI/4;x.beginPath();x.moveTo(cx,-r);x.lineTo(cx+Math.cos(q)*(r-24),-r+Math.sin(q)*(r-24));x.stroke()}dot(x,cx,-r,30,'#C99A3E')};
 wr(330,300);
 x.save();x.translate(0,-330);x.rotate(o.rock||0);x.translate(0,330);
 // interior first, then whatever is inside the door, then the body with the door cut out
 rr(x,-170,-945,340,570,8,'#160F1E');
 if(o.inner&&o.open>.02){x.save();x.beginPath();x.rect(-165,-940,330,560);x.clip();x.scale(1/CSC,1/CSC);x.translate(-(CX-(o.travel||0)),-CF);o.inner(x);x.restore()}
 x.fillStyle='#263F37';x.beginPath();x.moveTo(-560,-1000);x.lineTo(560,-1000);x.lineTo(600,-520);x.quadraticCurveTo(560,-330,420,-330);x.lineTo(-420,-330);x.quadraticCurveTo(-560,-330,-600,-520);x.closePath();
 if(o.open>.02)x.rect(165,-940,-330,560);x.fill('evenodd');
 rr(x,-600,-1060,1200,70,24,'#15121C');x.strokeStyle=GOLD;x.lineWidth=12;x.strokeRect(-520,-960,1040,590);
 rr(x,250,-900,230,210,16,'#2C3B66');rr(x,-480,-900,230,210,16,'#2C3B66');x.fillStyle='rgba(255,210,170,.25)';x.fillRect(262,-890,60,190);x.fillRect(-468,-890,60,190);
 // the door leaf, hinged on the left of the opening, swings toward us
 const th=o.open*2.2,w=330*Math.cos(th),sk=110*Math.sin(th);x.fillStyle=th>Math.PI/2?'#1F362E':'#2E4A40';x.beginPath();x.moveTo(-165,-940);x.lineTo(-165+w,-940-sk*.35);x.lineTo(-165+w,-380+sk);x.lineTo(-165,-380);x.closePath();x.fill();
 if(o.open<.12){x.strokeStyle=GOLD;x.lineWidth=8;x.strokeRect(-150,-920,300,520);txt(x,'N',0,-560,170,GOLD,'center',900)}
 dot(x,-640,-860,26,'#C99A3E');dot(x,640,-860,26,'#C99A3E');x.restore();
 wr(-330,240);x.restore()}

// ---------- field: the shot's actors in depth order ----------
function fieldAct(x,t,cam,s){const items=[];
 const inCar=t>=48.6;
 // Napoleon (outside the carriage)
 if(!inCar){items.push({y:t>=RUN0?RUNW.at(t).c[1]:NF,d:x=>{const p=napField(t);person(x,'napoleon',NAP,p,cam,t>=RUN0?RUNW.at(t).c[1]:NF,undefined,1,110);for(const c of climberStates(p,t))if(c.body)rabbit(x,c.X,c.Y,c.s,c.face,c)}})}
 // the falling climbers are ground rabbits
 if(t>=RUN0&&t<52)for(const c of climberStates(napField(Math.min(t,RUN0)),t))if(!c.body)items.push({y:c.gy||c.Y,d:x=>{bunShadow(x,c.X,c.gy||c.Y,c.s,0);rabbit(x,c.X,c.Y,c.s,c.face,c)}});
 for(let i=0;i<2;i++)items.push({y:HUNT[i].f,d:x=>hunterDraw(x,i,t,cam)});
 items.push({y:BF,d:x=>{const p=berField(t);person(x,'berthier',BER,p,cam,BF,undefined,1,112);scrollDraw(x,p,BER)}});
 // carriage, with the door scene inside it
 const open=1-ease(seg(t,50.36,50.56)),rock=[48.7,49.7,49.9,50.1,50.3,50.55].reduce((a,e)=>a+(t>e?Math.exp(-(t-e)*7)*Math.sin((t-e)*26)*.02:0),0),travel=t>50.6?240*Math.pow(t-50.6,2):0;
 items.push({y:CF,d:x=>{carriage(x,t,{open,rock,travel,inner:x=>{
  if(t>=48.6&&t<48.95){const p=napField(t),k=seg(t,48.6,48.95);p.x-=k*220;p.y-=k*40;p.bend=-.5-k*.3;person(x,'napoleon',NAP,p,cam,0)}
  for(const b of BUNS)if(b.jump){const r=bunState(b,t);if(r&&r.inside)rabbit(x,r.X,r.Y,r.s,r.face,r)}}});
  if(t>=49.05&&t<50.5){const p=napDoor(t),hb=BUNS.find(b=>b.hat);if(t>hb.jump+.42)p.onHat=(x,q)=>rabbit(x,0,-196,.78,1,{c:hb.c,up:.6,wide:1,tw:t*40});x.save();x.beginPath();x.rect(DOOR.l-400,0,DOOR.r-DOOR.l+800,DOOR.b-2);x.clip();person(x,'napoleon',NAP,p,cam,0);x.restore()}}});
 for(const b of BUNS){const r=bunState(b,t);if(!r||r.cage||r.hat||r.inside)continue;items.push({y:r.dz,d:x=>{if(r.dz==r.Y)bunShadow(x,r.X,r.Y,r.s,r.hy);rabbit(x,r.X,r.Y,r.s,r.face,r)}})}
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.d(x)}
function grassFG(x){for(const tf of TUFTS)if(tf.y>=1700)tuft(x,tf.x,tf.y,DS(tf.y),tf.h,tf.n,tf.c<.5?'#263A2A':'#2F4632')}
function drawField(t,cam,s){const k=layer('sky',cam,.3);fieldSky(k);const b=layer('bg',cam);fieldBack(b,t);const a=layer('act',cam);fieldAct(a,t,cam,s);const f=layer('fg',cam,1.12);grassFG(f);
 comp([['sky',cam.b[0]],['bg',cam.b[1]],['act',0],['fg',cam.b[2]??5]])}

// ================= HILL =================
const moundY=x=>1497+.00045*(x-540)*(x-540);
const ARMY=(()=>{const r=rng(9),a=[];for(let row=0;row<5;row++){const y=1150+row*40,s=.07+row*.022;for(let px=-1100;px<2300;px+=34+row*14)a.push({x:px+r()*10,y,s,flag:r()<.05,ph:r()*6})}return a})();
function soldier(x,X,Y,s,col){x.fillStyle=col;x.fillRect(X-40*s,Y-330*s,80*s,250*s);x.fillRect(X-30*s,Y-80*s,22*s,80*s);x.fillRect(X+8*s,Y-80*s,22*s,80*s);dot(x,X,Y-380*s,44*s,col);x.fillRect(X-38*s,Y-470*s,76*s,70*s);x.fillRect(X+44*s,Y-500*s,6*s,240*s)}
function flag(x,px,py,w,h,t,cols,horiz=false){const n=14;for(let i=0;i<cols.length;i++){x.fillStyle=cols[i];x.beginPath();
  if(!horiz){const a=i/cols.length,b=(i+1)/cols.length;const P=(u,v)=>[px+u*w,py+v*h+Math.sin(u*5-t*6)*14*u];let q=P(a,0);x.moveTo(q[0],q[1]);for(let k=1;k<=n;k++){const u=lerp(a,b,k/n);q=P(u,0);x.lineTo(q[0],q[1])}for(let k=n;k>=0;k--){const u=lerp(a,b,k/n);q=P(u,1);x.lineTo(q[0],q[1])}}
  else{const a=i/cols.length,b=(i+1)/cols.length;const P=(u,v)=>[px+u*w,py+v*h+Math.sin(u*5-t*6)*14*u];let q=P(0,a);x.moveTo(q[0],q[1]);for(let k=1;k<=n;k++){q=P(k/n,a);x.lineTo(q[0],q[1])}for(let k=n;k>=0;k--){q=P(k/n,b);x.lineTo(q[0],q[1])}}
  x.closePath();x.fill()}}
function napHill(t){const p=Object.assign({x:540,y:standY(1500,.72),s:.72,face:1,breath:t*2,time:t,flut:.5,look:.45,lookY:-.12,brow:.25,sad:0,mouth:.3,mouthW:22,tilt:-.05,blink:blinkAt(t,[1.6,3.9,5.9]),tuck:{r:true},hands:{r:[22,128],l:[-30,196]}},NAPFX);
 if(t>4.95){const k=ease(seg(t,4.95,5.35));p.look=lerp(.45,.5,k);p.lookY=lerp(-.12,.95,k);p.brow=lerp(.25,.85,k);p.mouth=lerp(.3,-.1,k);p.tilt=lerp(-.05,.08,k);p.mouthW=lerp(22,14,k)}
 return p}
function hillBun(t){const u=ramp(t,3.3,4.85,.1),X=lerp(1260,690,u),Y=moundY(X),h=t<4.85?hopShape(u*7,60):{hy:0,st:0};return {X,Y,s:.56,face:-1,hy:h.hy,st:h.st,up:t>4.9?ease(seg(t,4.9,5.15)):0,tw:t*30,c:0,ear:t>5.6?Math.sin(t*3)*.08:0}}
function drawHill(t,cam,s){const k=layer('sky',cam,.3);skyGrad(k,[[0,'#2A1D5A'],[.5,'#9A4C7E'],[.82,'#F08A6A'],[1,'#FFC27C']],-1100,1120);sunGlow(k,250,1090,1000);
 for(const [cx,cy,w,h,a] of [[300,560,900,38,.14],[900,380,700,30,.1],[-100,760,600,26,.16]])cloudBand(k,cx,cy,w,h,`rgba(255,200,190,${a})`);
 const b=layer('bg',cam);treeline(b,1110,'#4E3A70',.9);
 const g=b.createLinearGradient(0,1110,0,1500);g.addColorStop(0,'#8E7A72');g.addColorStop(1,'#5E5A56');b.fillStyle=g;b.fillRect(-3000,1116,7000,1200);
 for(const a of ARMY){const col=`rgba(52,36,78,${.55+a.s*2.5})`;soldier(b,a.x,a.y,a.s,col);if(a.flag)flag(b,a.x+3*a.s*10,a.y-560*a.s,170*a.s*4,110*a.s*4,t+a.ph,['#2B4F9A','#F4F1E8','#C8343A'])}
 for(const [y,h,al] of [[1160,40,.16],[1230,60,.12]]){b.fillStyle=`rgba(255,210,180,${al})`;b.fillRect(-3000,y,7000,h)}
 b.fillStyle='#3E4A3A';b.beginPath();b.moveTo(-3000,3200);for(let px=-1600;px<=2700;px+=40)b.lineTo(px,moundY(px));b.lineTo(4000,3200);b.closePath();b.fill();
 b.fillStyle='rgba(255,200,140,.12)';b.beginPath();for(let px=-400;px<=1500;px+=40)b.lineTo(px,moundY(px));for(let px=1500;px>=-400;px-=40)b.lineTo(px,moundY(px)+18);b.fill();
 seg2(b,[850,1505],[850,800],10,'#3A2E2A');flag(b,855,815,300,190,t,['#2B4F9A','#F4F1E8','#C8343A']);dot(b,850,794,13,GOLD);
 const a=layer('act',cam);person(a,'napoleon',NAP,napHill(t),cam,1500,'rgba(255,200,150,1)',-1,110);
 if(t>3.3){const r=hillBun(t);bunShadow(a,r.X,r.Y,r.s,r.hy);rabbit(a,r.X,r.Y,r.s,r.face,r)}
 const f=layer('fg',cam,1.1);for(const tf of TUFTS)if(tf.y>1800)tuft(f,tf.x*.6+540,tf.y+150,.8,tf.h,tf.n,'#26332A');
 comp([['sky',cam.b[0]],['bg',cam.b[1]],['act',0],['fg',5]])}

// ================= RAFT at Tilsit =================
const RAFT_F=1480;
function napRaft(t){const reach=ease(seg(t,8.1,8.5)),p=Object.assign({x:404,y:standY(RAFT_F,.62)+Math.sin(t*1.3)*4,s:.62,face:1,breath:t*2,time:t,flut:.2,look:.7,lookY:0,brow:.45,sad:0,mouth:.75,mouthW:24,blink:blinkAt(t,[7.1,9.4]),tuck:{r:reach<.1}},NAPFX);
 p.hands={l:[-30,196],r:[lerp(22,0,reach)+reach*0,lerp(128,0,reach)]};if(reach>0){const G=shakeAt(t);p.hands.r=[lerp(22,(G[0]-p.x)/p.s,reach),lerp(128,(G[1]-p.y)/p.s,reach)]}p.laugh=t>8.7&&t<9.4;p.open=p.laugh?.35+.15*Math.abs(Math.sin(t*12)):0;return p}
function alexRaft(t){const reach=ease(seg(t,8.15,8.55)),p=Object.assign({x:690,y:standY(RAFT_F,.62)+Math.sin(t*1.3)*4,s:.62,face:-1,breath:t*2+1,time:t,flut:.2,look:-.7,lookY:0,brow:.5,sad:0,mouth:.8,mouthW:24,blink:blinkAt(t,[6.6,8.9])},ALEXFX);
 p.hands={r:[24,200]};const G=shakeAt(t);p.hands.l=[lerp(-24,(G[0]-p.x)/p.s,reach),lerp(200,(G[1]-p.y)/p.s,reach)];return p}
const shakeAt=t=>[545,1250+Math.sin(t*1.3)*4+(t>8.6?Math.sin((t-8.6)*15)*10*(1-seg(t,9.2,9.6)):0)];
function drawRaft(t,cam){const k=layer('sky',cam,.3);skyGrad(k,[[0,'#2E2262'],[.55,'#A0507C'],[.85,'#F2906C'],[1,'#FFC27C']],-1100,1150);sunGlow(k,820,1130,900,.9);
 for(const [cx,cy,w,h,a] of [[200,500,800,34,.13],[850,700,600,26,.15],[500,300,900,40,.08]])cloudBand(k,cx,cy,w,h,`rgba(255,200,190,${a})`);
 const b=layer('bg',cam);treeline(b,1150,'#46366A',.9);b.fillStyle='#3E3460';b.fillRect(-3000,1146,7000,20);
 const g=b.createLinearGradient(0,1160,0,2200);g.addColorStop(0,'#B0708A');g.addColorStop(.25,'#6A4E86');g.addColorStop(1,'#2A2450');b.fillStyle=g;b.fillRect(-3000,1162,7000,1800);
 const r=rng(3);for(let i=0;i<90;i++){const y=1170+Math.pow(r(),1.4)*800,w=30+r()*90*(y-1100)/400,x0=-400+r()*1900+Math.sin(t*.8+i)*14;b.fillStyle=`rgba(255,210,180,${.10+r()*.12})`;b.fillRect(x0,y,w,3+(y-1160)/160)}
 const bob=Math.sin(t*1.3)*4;b.save();b.translate(0,bob);
 // pavilion with the two monograms
 rr(b,290,990,500,490,6,'#EFE6D6');b.fillStyle='rgba(120,80,60,.18)';for(let i=0;i<6;i++)b.fillRect(310+i*88,1000,14,480);
 poly(b,[[262,995],[818,995],[540,850]],'#E7DCC8');b.strokeStyle=GOLD;b.lineWidth=10;b.beginPath();b.moveTo(262,995);b.lineTo(540,850);b.lineTo(818,995);b.closePath();b.stroke();
 for(const [cx,l] of [[440,'N'],[640,'A']]){dot(b,cx,1080,44,GOLD);dot(b,cx,1080,34,'#2B3F7A');txt(b,l,cx,1102,58,GOLD,'center',900)}
 seg2(b,[230,1480],[230,880],9,'#3A2E2A');flag(b,234,890,190,120,t,['#2B4F9A','#F4F1E8','#C8343A']);
 seg2(b,[850,1480],[850,880],9,'#3A2E2A');flag(b,854,890,190,120,t+1,['#F4F1E8','#2B4F9A','#C8343A'],true);
 // deck and logs
 for(let i=0;i<8;i++)rr(b,70+i*120,1515,112,70,30,'#5A3A2A');rr(b,40,1470,1000,52,8,'#8A5A3A');b.fillStyle='rgba(40,20,20,.35)';for(let i=1;i<12;i++)b.fillRect(40+i*84,1472,4,48);
 b.restore();b.fillStyle='rgba(255,220,200,.25)';for(let i=0;i<6;i++)b.fillRect(20+i*180+Math.sin(t*2+i)*10,1580+bob,90,4);
 const a=layer('act',cam);const np=person(a,'napoleon',NAP,napRaft(t),cam,RAFT_F+bob,'rgba(255,200,150,1)',1,105),ap=person(a,'alex',ALEX,alexRaft(t),cam,RAFT_F+bob,'rgba(255,200,150,1)',1,105);
 if(t>8.1){const G=shakeAt(t);gripHand(a,hw(np,'r')[0],hw(np,'r')[1],0,NAP,.55);gripHand(a,hw(ap,'l')[0],hw(ap,'l')[1],Math.PI,ALEX,.55);if(t>8.55)contact('handshake',hw(np,'r'),hw(ap,'l'))}
 comp([['sky',cam.b[0]],['bg',cam.b[1]],['act',0]]);
 // title: the year
 const k1=ease(seg(t,6.45,6.8));if(k1>0){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=k1;const sc=lerp(1.25,1,k1);ctx.translate(540,380);ctx.scale(sc,sc);otxt(ctx,'1807',0,0,190,'#FFD48A','#2A1B3E',18);ctx.globalAlpha=ease(seg(t,7.0,7.4));otxt(ctx,'TILSIT, PEACE WITH RUSSIA',0,78,40,'#FFF2DC','#2A1B3E',9);ctx.restore()}}

// ================= FARM (insert: where the rabbits came from) =================
const FF=1540,FS=.64,BARREL=[520,1352];
function farmer(t){const p={x:668,y:standY(FF,FS),s:FS,face:-1,breath:t*2.2,time:t,look:-.5,lookY:.25,brow:.5,sad:0,mouth:.7,mouthW:24,blink:blinkAt(t,[28.6,30.4]),fxH:farmHead,fxT:farmTorso};
 const pet=1-ease(seg(t,29.15,29.4)),take=ease(seg(t,29.35,29.6)),home=ease(seg(t,29.75,30.05));
 const pt=[(BARREL[0]+18+Math.sin(t*5)*20-p.x)/p.s,(BARREL[1]-58-p.y)/p.s],pu=[(PURSE()[0]-p.x)/p.s,(PURSE()[1]-p.y)/p.s],hm=[-70,150+Math.sin(t*20)*8*(t>30.05?1:0)];
 p.hands={l:[lerp(lerp(pt[0],pu[0],take),hm[0],home),lerp(lerp(pt[1],pu[1],take),hm[1],home)],r:[30,200]};p.showH={l:pet>.5};p._purse=take>.98;
 if(t>29.9){p.laugh=t>30.1;p.open=p.laugh?.35+.12*Math.abs(Math.sin(t*12)):0;p.mouth=.9;p.brow=.7}return p}
function berFarm(t){const p=Object.assign({x:372,y:standY(FF,FS),s:FS,face:1,breath:t*2.1,time:t,look:.55,lookY:.1,brow:.45,sad:0,mouth:.5,mouthW:22,blink:blinkAt(t,[28.3,30.7])},BERFX);
 const out=ease(seg(t,28.75,29.25))*(1-ease(seg(t,29.6,29.8))),pat=ease(seg(t,30.05,30.35));const P=PURSE();
 p.hands={r:[lerp(lerp(40,(P[0]-p.x)/p.s,out),(BARREL[0]-10+Math.sin(t*6)*12-p.x)/p.s,pat),lerp(lerp(205,(P[1]-p.y)/p.s,out),(BARREL[1]-60-p.y)/p.s,pat)],l:[-30,200]};p.showH={r:pat>.5};p._hasPurse=t<29.55;
 if(t>30.1){p.mouth=.85;p.brow=.6;p.look=.4;p.lookY=.5}return p}
const PURSE=()=>[512,1262];
function purse(x,X,Y,s,jing){x.save();x.translate(X,Y);x.scale(s,s);x.rotate(Math.sin(jing)*.2);ell(x,0,28,46,40,'#8A5A34');poly(x,[[-20,-4],[20,-4],[30,-30],[-30,-30]],'#8A5A34');seg2(x,[-22,-6],[22,-6],8,GOLD);dot(x,16,30,7,'#E8C66A');x.restore()}
function drawFarm(t,cam){const k=layer('sky',cam,.3);skyGrad(k,[[0,'#2E2262'],[.55,'#9A4C7E'],[.85,'#F2906C'],[1,'#FFC27C']],-900,1150);sunGlow(k,900,1120,800,.8);
 const b=layer('bg',cam);treeline(b,1160,'#47386C',1);
 // barn
 rr(b,-120,760,520,420,6,'#8E3B32');poly(b,[[-150,775],[430,775],[140,560]],'#4A2430');rr(b,40,900,200,280,4,'#6E2A26');b.strokeStyle='#F2E6D8';b.lineWidth=12;b.strokeRect(40,900,200,280);b.beginPath();b.moveTo(40,900);b.lineTo(240,1180);b.moveTo(240,900);b.lineTo(40,1180);b.stroke();
 const g=b.createLinearGradient(0,1170,0,2000);g.addColorStop(0,'#9A7A52');g.addColorStop(.4,'#7A5A3E');g.addColorStop(1,'#4A3426');b.fillStyle=g;b.fillRect(-2000,1176,5000,1200);
 for(let i=0;i<10;i++){const px=-100+i*140;rr(b,px,1240,22,150,6,'#6A4A34')}rr(b,-120,1268,1400,16,6,'#7E5A40');rr(b,-120,1330,1400,16,6,'#7E5A40');
 // cart full of crates of rabbits
 rr(b,780,1300,300,40,8,'#6A4A34');ell(b,830,1380,52,52,'#3A2A20');ell(b,1030,1380,52,52,'#3A2A20');
 for(const [cx,cy] of [[860,1300],[1000,1300],[930,1190]]){rr(b,cx-62,cy-100,124,100,6,'#2A1D27');rabbit(b,cx-20,cy-4,.26,1,{c:(cx/10|0)%6,up:.7,tw:t*20+cx});rabbit(b,cx+26,cy-4,.26,-1,{c:(cx/7|0)%6,up:.4+.4*Math.sin(t+cx),tw:t*22});b.fillStyle='#A87B52';for(let i=0;i<5;i++)b.fillRect(cx-58+i*26,cy-56,12,56)}
 // barrel with a tame rabbit on it
 rr(b,BARREL[0]-62,BARREL[1],124,FF-BARREL[1],18,'#7E5236');b.fillStyle='#4A3022';b.fillRect(BARREL[0]-62,BARREL[1]+40,124,10);b.fillRect(BARREL[0]-62,BARREL[1]+130,124,10);ell(b,BARREL[0],BARREL[1],62,14,'#9A6A44');
 const pet=t<29.2||t>30.1;rabbit(b,BARREL[0]+6,BARREL[1]+4,.5,-1,{c:3,up:.1,happy:pet,tw:t*(pet?10:30),ear:pet?-.15:0});
 const a=layer('act',cam);
 const fp=person(a,'farmer',FARM,farmer(t),cam,FF,undefined,-1,112),bp=person(a,'berthier',BER,berFarm(t),cam,FF,undefined,1,112);
 if(bp._hasPurse){const h=hw(bp,'r');purse(a,h[0]+4,h[1]-6,FS*.8,0);gripHand(a,h[0],h[1],0,BER,FS*.8);if(t>29.1)contact('purse-ber',h,hw(bp,'r'))}
 else if(fp._purse){const h=hw(fp,'l');purse(a,h[0]-2,h[1]-6,FS*.8,t*20);gripHand(a,h[0],h[1],Math.PI,FARM,FS*.8)}
 comp([['sky',cam.b[0]],['bg',cam.b[1]],['act',0]])}

// ================= the rabbit's idea (field close-up) =================
function thought(x,t,cx0,cy0,k,food,sc=.55){if(k<=0)return;x.save();x.translate(cx0,cy0);x.scale(sc,sc);const cx=0,cy=0;x.globalAlpha=k;
 for(const [dx,dy,r] of [[-70,300,12],[-50,226,18],[-30,150,26]])dot(x,cx+dx,cy+dy,r,'#FBF6EE');
 x.fillStyle='#FBF6EE';x.beginPath();x.roundRect(cx-120,cy-80,240,170,70);x.fill();for(let i=0;i<7;i++){const a=i/7*6.283;dot(x,cx+Math.cos(a)*112,cy+5+Math.sin(a)*78,36,'#FBF6EE')}
 // a little person holding a carrot, then just the carrot, bigger
 const pk=1-food,ck=lerp(.55,1.15,food);
 if(pk>0){x.globalAlpha=k*pk;x.strokeStyle=INK;x.lineWidth=7;x.lineCap='round';dot(x,cx-38,cy-30,16,INK);x.beginPath();x.moveTo(cx-38,cy-14);x.lineTo(cx-38,cy+30);x.moveTo(cx-38,cy+30);x.lineTo(cx-52,cy+62);x.moveTo(cx-38,cy+30);x.lineTo(cx-24,cy+62);x.moveTo(cx-38,cy);x.lineTo(cx-8,cy+8);x.stroke()}
 x.globalAlpha=k;x.save();x.translate(cx+lerp(14,0,food),cy+lerp(10,0,food));x.rotate(lerp(-.5,-.25,food));x.scale(ck,ck);poly(x,[[-14,-40],[14,-40],[0,62]],'#F08A3A');x.strokeStyle='rgba(160,70,20,.6)';x.lineWidth=3;for(const y of [-20,0,20]){x.beginPath();x.moveTo(-8,y);x.lineTo(6,y+4);x.stroke()}
 for(const a of [-.5,0,.5]){x.save();x.translate(0,-40);x.rotate(a);ell(x,0,-24,8,24,'#4E9A4A');x.restore()}x.restore();x.restore()}

// ================= STUDY: years later =================
const DESK=1440;
function general(t){const p={x:560,y:DESK-235*.95,s:.95,face:1,noLegs:true,breath:t*2,look:.3,lookY:.8,brow:.45,sad:0,mouth:.55,mouthW:22,blink:blinkAt(t,[51.6,52.9,55.1]),fxH:genHead};
 const wr=t<53.0?1:0;p.hands={r:[160+Math.sin(t*9)*5*wr,200+Math.cos(t*13)*4*wr],l:[-80,222]};p.showH={l:true,r:true};
 if(t>52.95&&t<54.2){p.laugh=true;p.open=.4+.2*Math.abs(Math.sin(t*10));p.headY=-6*Math.abs(Math.sin(t*10));p.lookY=kf(t,[[52.95,.6],[53.3,0]]);p.look=.2;p.brow=.6;p.mouth=.9}
 if(t>=54.2){p.look=kf(t,[[54.2,.15],[54.5,0]]);p.lookY=0;p.brow=kf(t,[[54.2,.6],[54.5,1.1]]);p.mouth=.85;p.tilt=kf(t,[[54.2,0],[54.6,-.06]])}
 return p}
function drawStudy(t,cam){const b=layer('bg',cam);
 const g=b.createLinearGradient(0,0,0,1500);g.addColorStop(0,'#24142E');g.addColorStop(1,'#3E2238');b.fillStyle=g;b.fillRect(-1000,-1000,3200,2600);
 b.fillStyle='#2E1A24';b.fillRect(-1000,1100,3200,400);b.fillStyle='rgba(255,200,150,.08)';b.fillRect(-1000,1096,3200,8);
 // window, shelves, the emperor on the wall
 rr(b,760,420,240,420,10,'#1A1026');const wg=b.createLinearGradient(0,440,0,820);wg.addColorStop(0,'#1E2A5A');wg.addColorStop(1,'#4A3A78');b.fillStyle=wg;b.fillRect(776,436,208,388);b.fillStyle='#1A1026';b.fillRect(874,436,12,388);b.fillRect(776,624,208,12);
 rr(b,40,360,280,760,6,'#2A1820');const bc=['#7A2E2A','#2E4A6A','#6A5A2A','#4A2E5A','#2E5A4A','#8A5A3A'];for(let s=0;s<4;s++){let px=56;const r=rng(s+4);while(px<300){const w=16+r()*20,h=120+r()*40;rr(b,px,500+s*180-h,w-3,h,3,bc[Math.floor(r()*6)]);px+=w}rr(b,40,500+s*180,280,14,3,'#4A2E24')}
 rr(b,410,330,250,300,8,'#B8893E');rr(b,428,348,214,264,4,'#2B3F7A');b.save();b.translate(535,520);b.scale(.6,.6);ell(b,0,210,180,120,'#1C2A55');ell(b,0,0,96,96,'#F3DCC0');bicorne(b,{cock:true});b.restore();
 const fl=1+Math.sin(t*23)*.04+Math.sin(t*37)*.03;
 const a=layer('act',cam);const p=person(a,'general',GEN,general(t),cam,0);
 // desk surface, book, quill, candle
 const d=layer('desk',cam);d.fillStyle='#5A3426';d.beginPath();d.moveTo(-200,DESK);d.lineTo(1280,DESK);d.lineTo(1400,1620);d.lineTo(-320,1620);d.closePath();d.fill();d.fillStyle='#3E2219';d.fillRect(-400,1620,1900,500);d.fillStyle='rgba(255,190,130,.15)';d.fillRect(-400,1620,1900,8);
 poly(d,[[430,DESK+4],[650,DESK+8],[640,1572],[392,1560]],'#EFE2C4');poly(d,[[650,DESK+8],[870,DESK+4],[910,1560],[660,1572]],'#F4E8CC');seg2(d,[650,DESK+8],[650,1570],4,'rgba(120,90,60,.5)');
 txt(d,'MEMOIRS',540,DESK+48,30,'#6A2A22');d.strokeStyle='rgba(60,40,40,.5)';d.lineWidth=3;for(let i=0;i<5;i++){d.beginPath();d.moveTo(440+i*-4,DESK+72+i*20);d.lineTo(630,DESK+76+i*20);d.stroke()}
 // the doodle, drawn while he writes
 const dk=seg(t,51.3,52.9);d.save();d.translate(735,DESK+60);d.strokeStyle='#2A1A1A';d.lineWidth=3.5;d.lineCap='round';d.setLineDash([600*dk,1000]);d.beginPath();d.ellipse(0,20,34,22,0,Math.PI*.2,Math.PI*2.1);d.moveTo(26,4);d.ellipse(36,-6,14,12,0,Math.PI*.9,Math.PI*2.9);d.moveTo(32,-16);d.lineTo(28,-52);d.moveTo(40,-16);d.lineTo(46,-50);d.stroke();d.restore();
 d.strokeStyle='rgba(60,40,40,.45)';d.lineWidth=3;for(let i=0;i<3;i++){d.beginPath();d.moveTo(690,DESK+124+i*20);d.lineTo(880,DESK+120+i*20);d.stroke()}
 const h=hw(p,'r'),lh=hw(p,'l');gripHand(d,lh[0],lh[1],0,GEN,.85);
 d.save();d.translate(h[0],h[1]);d.rotate(-.55);d.fillStyle='#F4F0E8';d.beginPath();d.moveTo(-60,0);d.quadraticCurveTo(80,-40,200,-6);d.quadraticCurveTo(80,24,-60,0);d.fill();seg2(d,[-70,2],[190,-4],3,'#BBB2A8');d.restore();gripHand(d,h[0],h[1],-.55,GEN,.85);
 rr(d,838,1500,64,56,10,'#1A1420');rr(d,850,1490,40,14,4,'#2A2430');
 rr(d,200,1500,110,24,8,'#B8893E');rr(d,228,1340,54,166,8,'#F2E8D8');seg2(d,[255,1340],[255,1318],4,'#2A1A1A');
 d.save();d.translate(255,1316);d.scale(fl,fl);d.fillStyle='#FFB04A';d.beginPath();d.moveTo(0,-74);d.quadraticCurveTo(26,-22,0,4);d.quadraticCurveTo(-26,-22,0,-74);d.fill();d.fillStyle='#FFF2C4';d.beginPath();d.moveTo(0,-44);d.quadraticCurveTo(12,-14,0,0);d.quadraticCurveTo(-12,-14,0,-44);d.fill();d.restore();
 comp([['bg',cam.b[0]],['act',0],['desk',0]]);
 ctx.save();camT(ctx,cam);ctx.globalCompositeOperation='screen';const cg=ctx.createRadialGradient(255,1290,10,255,1290,900*fl);cg.addColorStop(0,'rgba(255,170,90,.42)');cg.addColorStop(.4,'rgba(255,140,80,.14)');cg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=cg;ctx.fillRect(-1000,0,3000,2600);ctx.restore()}

// ================= SHOTS =================
const CAMS=[
 (u,t)=>({x:lerp(640,600,ease(u)),y:lerp(1170,1140,ease(u)),z:lerp(.74,.95,ease(u)),b:[2,0]}),                 // 0 the conqueror on his hill
 (u,t)=>({x:640,y:lerp(1300,1290,u),z:lerp(1.3,1.42,u),b:[5,1.5]}),                                            // 1 a rabbit hops up to him
 (u,t)=>({x:545,y:1150,z:lerp(.98,1.08,u),b:[2,0]}),                                                           // 2 the raft at Tilsit
 (u,t)=>({x:lerp(40,60,u),y:lerp(1180,1170,u),z:lerp(2.0,2.15,u),b:[8,3,6]}),                                  // 3 he wants a hunt
 (u,t)=>({x:-370,y:lerp(1200,1190,u),z:lerp(2.1,2.25,u),b:[8,3,6]}),                                           // 4 Berthier set it up
 (u,t)=>({x:lerp(1000,1240,easeIO(u)),y:1150,z:2.6,b:[6,0,6]}),                                                 // 5 cages, cages, cages
 (u,t)=>({x:lerp(540,480,u),y:lerp(1220,1240,u),z:lerp(.62,.55,ease(u)),b:[2,0,4]}),                           // 6 wide: the field
 (u,t)=>({x:944,y:1170,z:lerp(3.2,3.35,u),b:[8,0,6]}),                                                         // 7 the cages open
 (u,t)=>({x:250,y:1270,z:lerp(1.28,1.36,u),b:[6,1,6]}),                                                        // 8 the hunters raise their guns
 (u,t)=>({x:lerp(980,940,u),y:1230,z:lerp(2.0,2.1,u),b:[6,0,6]}),                                              // 9 the rabbits do not run
 (u,t)=>({x:lerp(300,140,easeIO(seg(u,.12,1))),y:lerp(1295,1255,easeIO(seg(u,.12,1))),z:lerp(.97,1.34,easeIO(seg(u,.12,1))),b:[3,0,5]}), // 10 straight at Napoleon
 (u,t)=>({x:lerp(515,530,u),y:1260,z:lerp(1.24,1.32,u),b:[3,0]}),                                              // 11 the farm
 (u,t)=>({x:lerp(110,125,u),y:lerp(1385,1375,u),z:lerp(2.55,2.7,u),b:[6,0,8]}),                                // 12 people mean food
 (u,t)=>({x:0,y:lerp(1310,1290,u),z:lerp(1.7,1.82,u),b:[5,0,7]}),                                              // 13 boots, then legs
 (u,t)=>({x:lerp(170,140,u),y:1230,z:lerp(.86,.8,u),b:[2,0,4]}),                                              // 14 wide: shoo
 (u,t)=>({x:lerp(0,8,u),y:lerp(1150,1118,ease(u)),z:lerp(2.6,3.5,ease(u)),b:[10,0,10]}),                       // 15 he did something he rarely did
 (u,t)=>({x:lerp(-90,CX+300,ease(seg(t,45.45,48.6))),y:1250,z:.9,b:[2,0,4]}),                            // 16 the retreat
 (u,t)=>({x:CX+70,y:lerp(1150,1140,u),z:lerp(1.55,1.62,u),b:[4,0,6]}),                                         // 17 rabbits jump in after him
 (u,t)=>({x:lerp(560,590,ease(u)),y:lerp(1170,1200,ease(u)),z:lerp(1.06,1.26,ease(u)),b:[2,0]})];              // 18 years later

FILM={dur:CUTS[CUTS.length-1]/30,cuts:CUTS,fadeIn:.3,fadeOut:1.0,
 cam(s,u,t){return CAMS[s](u,t)},
 warm(t){return t>51?.5:0},
 draw(t,cam,s,u){const w=WORLD[s];
  if(w=='H')drawHill(t,cam,s);else if(w=='R')drawRaft(t,cam);else if(w=='M')drawFarm(t,cam);else if(w=='S')drawStudy(t,cam);
  else{drawField(t,cam,s);
   if(s==12){ctx.save();camT(ctx,cam);thought(ctx,t,236,1300,ease(seg(t,31.85,32.2)),ease(seg(t,33.55,33.95)));ctx.restore()}}
  // name card for Berthier
  if(s==4){const k=ease(seg(t,12.9,13.3));if(k>0){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=k;ctx.translate(lerp(-60,0,k),0);rr(ctx,70,1470,560,150,24,'rgba(26,18,40,.82)');rr(ctx,70,1470,14,150,6,GOLD);txt(ctx,'BERTHIER',110,1540,62,'#FFF2DC','left',900);txt(ctx,'Chief of staff',112,1592,38,'#FFD48A','left',700);ctx.restore()}}},
 plants(){return {run:RUNW.plants()}}};

// ---------- sound events on the picture's clock ----------
say(.1,'army');say(3.3,'whoosh');for(const h of [3.55,3.85,4.15,4.45,4.75])say(h,'hop',{g:.5});say(5.2,'boing');
say(6.2,'whoosh');say(6.5,'title');say(8.15,'cloth');say(8.6,'clasp');
say(9.7,'whoosh');say(10.3,'cheer');say(11.2,'horn');say(13.3,'bow');say(14.3,'paper');
for(const c of CAGES)say(c.open-.05,'latch',{p:(c.x-1100)/900});for(const c of CAGES)say(c.open+.28,'thunk',{p:(c.x-1100)/900});
say(22.1,'gunup');say(22.35,'click');say(22.5,'click');say(25.3,'beat');say(25.7,'stampede');say(26.75,'gasp');
say(27.9,'whoosh');say(29.65,'coins');say(30.1,'coins');say(31.85,'thought');say(33.6,'ding');
say(34.5,'swarm');say(36.3,'scrabble');for(let i=0;i<7;i++)say(36.3+i*.17,'claw');
for(let i=0;i<9;i++)say(38.5+i*.38,'shoo',{p:i%2?.3:-.2});say(41.7,'tension');say(44.85,'gulp');say(45.55,'whoosh');
for(let i=0;i<7;i++)say(RUN0+.05+i*.06,'plop');say(48.5,'leap');say(48.7,'thudin');
for(const j of [49.55,49.75,49.95,50.15])say(j,'boing',{g:.6}),say(j+.42,'thudin',{g:.7});say(50.45,'slam');say(50.6,'hooves');
say(51.0,'whoosh');say(51.2,'quill');say(52.95,'chuckle');say(54.3,'sting');
