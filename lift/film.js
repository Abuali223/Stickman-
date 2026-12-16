// LIFT (9:16, 1080x1920). Narrated: vo.mp3 is laid in at .5 s, so film time = voice time + .5.
// Four fixed worlds, each its own set: hall G, the car, the shaft, hall 7. Every shot is a camera on one of them,
// and every pose is a pure function of the one film clock.

const HF=1560, CF=1640, IF=1480, SITF=1700;   // floor lines: hall, car, inside the car seen from the hall, sitting
const SH=.9, SC=.95, SI=.82;                  // scales: hall, car, inside the car seen from the hall
const SAMX=320, MIAX=720;                     // where they stand in the car
const T={open0:8.72,open1:9.3,close0:12.85,close1:13.3,flick0:14.75,out:15.14,stop:17.06,on:34.58,open7:36.95,open7e:37.5};
const WORLD=['G','G','G','G','C','C','S','C','C','C','C','C','C','C','7','7','7','7','7','7','7','7'];

// ---------- small helpers ----------
const txt=(x,s,px,py,size,col,al='center',wt=800)=>{x.font=`${wt} ${size}px Arial, Helvetica, sans-serif`;x.textAlign=al;x.textBaseline='alphabetic';x.fillStyle=col;x.fillText(s,px,py)};
const rr=(x,x0,y0,w,h,r,col)=>{x.fillStyle=col;x.beginPath();x.roundRect(x0,y0,w,h,r);x.fill()};
const quad=(x,a,b,c,d,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c[0],c[1]);x.lineTo(d[0],d[1]);x.closePath();x.fill()};
const stepK=(t,k)=>{let v=k[0][1];for(const [a,b] of k)if(t>=a)v=b;return v};          // hold each key (flicker)
function clockAt(x,cx,cy,r,h,m,t){const sec=Math.floor(t)%60;drawClock(x,cx,cy,r,sec/60*6.283,(m+sec/60)/60*6.283,((h%12)+m/60)/12*6.283)}

// ---------- the story's switches ----------
function dark(t){if(t<T.flick0)return 0;if(t<T.out)return stepK(t,[[14.75,0],[14.82,.85],[14.98,.12],[15.12,1]]);
 if(t<T.on)return 1;return stepK(t,[[34.58,1],[34.62,.2],[34.74,.8],[34.86,0]])}
function floorNo(t){if(t<13.55)return 'G';if(t<14.1)return '1';if(t<14.6)return '2';if(t<15.0)return '3';if(t<35.5)return '4';if(t<35.9)return '5';if(t<36.3)return '6';return '7'}
const moving=t=>(t>13.45&&t<T.out)||(t>35.35&&t<36.45);
function carY(t){const s=T.stop;if(t<s)return 150+(s-t)*620;const u=t-s;return 150-46*Math.exp(-5.5*u)*Math.sin(u*22)}

// ================= HALL (floor G and floor 7 share it) =================
const LDOOR={l:270,r:810,top:600,c:540},BTN_G=[190,1112];
function carThroughDoor(x,lit){const L0=LDOOR.l,R0=LDOOR.r,T0=LDOOR.top,B0=1500,bl=330,br=750,bt=690,bb=1430;
 x.fillStyle='#3A2E58';x.fillRect(L0,T0,R0-L0,B0-T0);
 let g=x.createLinearGradient(0,bt,0,bb);g.addColorStop(0,'#8E7EB2');g.addColorStop(1,'#6A5A8A');x.fillStyle=g;x.fillRect(bl,bt,br-bl,bb-bt);
 quad(x,[L0,T0],[bl,bt],[bl,bb],[L0,B0],'#5B4A7C');quad(x,[R0,T0],[br,bt],[br,bb],[R0,B0],'#5B4A7C');quad(x,[bl,bb],[br,bb],[R0,B0],[L0,B0],'#4A3A62');
 x.fillStyle='#B07A52';x.fillRect(bl,1150,br-bl,12);x.fillStyle='rgba(30,20,50,.3)';x.fillRect(468,bt,5,bb-bt);x.fillRect(608,bt,5,bb-bt);
 quad(x,[400,648],[680,648],[702,672],[378,672],'#FFE9C4');
 g=x.createLinearGradient(0,T0,0,B0);g.addColorStop(0,`rgba(255,226,180,${.28*lit})`);g.addColorStop(1,'rgba(255,226,180,0)');x.fillStyle=g;x.fillRect(L0,T0,R0-L0,B0-T0)}
function hallBack(x,t,fl,open){
 let g=x.createLinearGradient(0,-600,0,1500);g.addColorStop(0,'#33295F');g.addColorStop(1,'#6A4386');x.fillStyle=g;x.fillRect(-2600,-2600,6000,4100);
 for(const sx of (fl=='G'?[-1180,1020]:[-1100,1260])){g=x.createRadialGradient(sx,800,10,sx,800,430);g.addColorStop(0,'rgba(255,196,130,.34)');g.addColorStop(1,'rgba(255,170,110,0)');x.fillStyle=g;x.fillRect(sx-440,370,880,860);rr(x,sx-26,740,52,110,10,'#2A1F42');rr(x,sx-18,750,36,90,8,'#FFD9A0')}
 x.fillStyle='#237F80';x.fillRect(-2600,1180,6000,320);x.fillStyle='#2F9A98';x.fillRect(-2600,1170,6000,14);
 x.fillStyle='rgba(10,30,40,.18)';for(let px=-2600;px<3400;px+=170)x.fillRect(px,1200,6,300);
 g=x.createLinearGradient(0,1500,0,2300);g.addColorStop(0,'#5A3B6E');g.addColorStop(1,'#24183A');x.fillStyle=g;x.fillRect(-2600,1500,6000,1400);
 x.fillStyle='rgba(255,220,200,.10)';x.fillRect(-2600,1500,6000,6);
 rr(x,LDOOR.l-46,LDOOR.top-46,LDOOR.r-LDOOR.l+92,1500-LDOOR.top+46,6,'#2A1F42');
 if(open>0){x.save();x.beginPath();x.rect(LDOOR.l,LDOOR.top,LDOOR.r-LDOOR.l,1500-LDOOR.top);x.clip();carThroughDoor(x,1);x.restore()}}
function hallFront(x,t,fl,open,btn){
 const hw=(LDOOR.r-LDOOR.l)/2,sh=open*hw;x.save();x.beginPath();x.rect(LDOOR.l,LDOOR.top,LDOOR.r-LDOOR.l,1500-LDOOR.top);x.clip();
 for(const [a,b] of [[LDOOR.l-sh,LDOOR.c-sh],[LDOOR.c+sh,LDOOR.r+sh]]){const g=x.createLinearGradient(a,0,b,0);g.addColorStop(0,'#A79FBF');g.addColorStop(.5,'#C9C2DA');g.addColorStop(1,'#8E86A6');x.fillStyle=g;x.fillRect(a,LDOOR.top,b-a,1500-LDOOR.top);x.fillStyle='rgba(40,30,60,.35)';x.fillRect(b-3,LDOOR.top,3,1500-LDOOR.top)}
 x.restore();x.strokeStyle='#17122A';x.lineWidth=10;x.strokeRect(LDOOR.l-5,LDOOR.top-5,LDOOR.r-LDOOR.l+10,1500-LDOOR.top+5);
 rr(x,430,452,220,104,14,'#1B1430');txt(x,fl,566,532,76,'#FFC66E');
 rr(x,158,1070,64,150,12,'#9C94B4');rr(x,172,1094,36,36,10,btn>0?'#FFC66E':'#5A5170');rr(x,172,1150,36,36,10,'#5A5170');
 if(fl=='G'){
  // the premise, readable in one glance
  rr(x,-772,572,424,316,10,'#241736');rr(x,-760,584,400,292,6,'#F2E3C8');
  const h1=ease(seg(t,6.15,6.55)),h2=ease(seg(t,7.25,7.65));x.fillStyle='rgba(255,198,110,.8)';
  if(h1>0)x.fillRect(-700,714,280*h1,58);if(h2>0)x.fillRect(-700,802,280*h2,58);
  txt(x,'JOB INTERVIEWS',-560,650,38,'#1c1a2b');txt(x,'FLOOR 7',-560,762,64,'#E4493F');txt(x,'9:00 AM',-560,850,64,'#1c1a2b');
  clockAt(x,-560,445,80,8,55,t)}
 else{
  txt(x,'7',965,1000,300,'rgba(255,214,160,.22)');
  // the interview room door, and a clock that says they are both late
  const dl=-720,dr=-480,glow=ease(seg(t,49.2,50.0));rr(x,dl-22,736,dr-dl+44,764,6,'#241736');
  let g=x.createLinearGradient(dl,0,dr,0);g.addColorStop(0,'#9A5444');g.addColorStop(1,'#7A3E32');x.fillStyle=g;x.fillRect(dl,760,dr-dl,740);
  rr(x,dl+30,800,dr-dl-60,300,6,`rgb(${Math.round(lerp(206,255,glow))},${Math.round(lerp(186,224,glow))},${Math.round(lerp(176,168,glow))})`);
  rr(x,dl+38,880,dr-dl-76,112,6,'#F2E3C8');txt(x,'INTERVIEW',(dl+dr)/2,928,26,'#1c1a2b');txt(x,'1 POSITION',(dl+dr)/2,972,22,'#E4493F');
  rr(x,dr-34,1170,14,60,6,'#E7B57E');
  if(glow>0){g=x.createLinearGradient(0,1500,0,1700);g.addColorStop(0,`rgba(255,224,170,${.3*glow})`);g.addColorStop(1,'rgba(255,224,170,0)');x.fillStyle=g;x.fillRect(dl-60,1500,dr-dl+120,200)}
  clockAt(x,-150,560,72,9,12,t)}}
function spill(x,k){const g=x.createLinearGradient(0,1500,0,1940);g.addColorStop(0,`rgba(255,214,150,${.3*k})`);g.addColorStop(1,'rgba(255,214,150,0)');x.fillStyle=g;x.beginPath();x.moveTo(LDOOR.l,1500);x.lineTo(LDOOR.r,1500);x.lineTo(LDOOR.r+220,1960);x.lineTo(LDOOR.l-220,1960);x.closePath();x.fill()}

// ================= THE CAR, seen from its doors =================
const wallPt=(sd,f,y)=>[540+sd*350*f,935+(y-935)*f];       // side wall point: sd -1 left, +1 right, f 1 at the back wall
const PANEL=(u,v)=>wallPt(-1,lerp(1.05,1.25,u),lerp(1000,1290,v));
const btnC=i=>PANEL(.3+(i%2)*.4,.15+Math.floor(i/2)*.22);
const PRESS=[687,695,703,711,719,727].map((f,k)=>[f/30,[6,7,4,5,2,3][k]]);
function drawCar(x,t,dk,spl){
 x.fillStyle='#2A2040';x.fillRect(-700,-900,2500,3600);
 const c0=wallPt(-1,3,420),c1=wallPt(1,3,420);quad(x,c0,c1,[890,420],[190,420],'#3A2E58');
 quad(x,[330,300],[750,300],[800,372],[280,372],dk<.5?'#FFE9C4':'#4A4266');
 let g=x.createLinearGradient(0,420,0,1450);g.addColorStop(0,'#8E7EB2');g.addColorStop(1,'#6A5A8A');x.fillStyle=g;x.fillRect(190,420,700,1030);
 x.fillStyle='rgba(30,20,50,.28)';x.fillRect(420,420,6,1030);x.fillRect(654,420,6,1030);
 rr(x,440,470,200,104,14,'#1B1430');
 if(dk<.5){txt(x,floorNo(t),566,552,74,'#FFC66E');if(moving(t)){x.fillStyle='#FFC66E';x.beginPath();x.moveTo(468,540);x.lineTo(490,506);x.lineTo(512,540);x.closePath();x.fill()}}
 rr(x,200,1062,680,18,8,'#B07A52');x.fillStyle='rgba(255,230,200,.35)';x.fillRect(206,1064,668,4);
 for(const sd of [-1,1]){const a=wallPt(sd,1,420),b=wallPt(sd,1,1450),c=wallPt(sd,3,1450),d=wallPt(sd,3,420);
  g=x.createLinearGradient(a[0],0,c[0],0);g.addColorStop(0,'#7A6A9C');g.addColorStop(1,'#4E3F6E');x.fillStyle=g;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(d[0],d[1]);x.lineTo(c[0],c[1]);x.lineTo(b[0],b[1]);x.closePath();x.fill();
  const r0=wallPt(sd,1,1071),r1=wallPt(sd,3,1071);x.strokeStyle='#B07A52';x.lineWidth=16;x.lineCap='butt';x.beginPath();x.moveTo(r0[0],r0[1]);x.lineTo(r1[0],r1[1]);x.stroke()}
 const f0=wallPt(-1,3,1450),f1=wallPt(1,3,1450);g=x.createLinearGradient(0,1450,0,2300);g.addColorStop(0,'#4E3E66');g.addColorStop(1,'#271D3C');
 x.fillStyle=g;x.beginPath();x.moveTo(190,1450);x.lineTo(890,1450);x.lineTo(f1[0],f1[1]);x.lineTo(f0[0],f0[1]);x.closePath();x.fill();
 x.strokeStyle='rgba(20,12,34,.35)';x.lineWidth=3;for(let i=1;i<6;i++){x.beginPath();x.moveTo(190+i*700/6,1450);x.lineTo(f0[0]+i*(f1[0]-f0[0])/6,f0[1]);x.stroke()}
 // the button panel on the left wall. In the dark nothing lights up, however hard he presses.
 quad(x,PANEL(0,0),PANEL(1,0),PANEL(1,1),PANEL(0,1),'#9C94B4');
 for(let i=0;i<8;i++){const c=btnC(i),f=lerp(1.05,1.25,.3+(i%2)*.4),lit=dk<.5&&((i==0&&t>10.2&&t<13.4)||(i==7&&t<13.5&&t>11));rr(x,c[0]-13*f,c[1]-13*f,26*f,26*f,7*f,lit?'#FFC66E':'#5A5170')}
 if(spl>0){g=x.createLinearGradient(0,1940,0,1300);g.addColorStop(0,`rgba(255,214,150,${.4*spl})`);g.addColorStop(1,'rgba(255,214,150,0)');x.fillStyle=g;x.fillRect(-700,1300,2500,1400)}
 if(dk<.5){g=x.createLinearGradient(0,300,0,1400);g.addColorStop(0,'rgba(255,230,190,.2)');g.addColorStop(1,'rgba(255,230,190,0)');x.fillStyle=g;x.fillRect(-700,300,2500,1100)}}

// ================= THE SHAFT =================
function drawShaft(x,t){
 x.fillStyle='#1E1630';x.fillRect(-900,-5000,2900,10000);
 for(const n of [3,4,5,6]){const Y=900-1300*(n-4);rr(x,340,Y-900,400,900,4,'#2E2446');x.fillStyle='#1E1630';x.fillRect(538,Y-900,4,900);
  txt(x,String(n),185,Y-470,140,'rgba(217,210,222,.55)');x.fillStyle='#4A3D60';x.fillRect(-900,Y,2900,100);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(-900,Y,2900,6)}
 x.fillStyle='#3A2F4E';x.fillRect(150,-5000,20,10000);x.fillRect(910,-5000,20,10000);
 x.fillStyle='#2A2140';x.fillRect(-900,-5000,1020,10000);x.fillRect(960,-5000,1040,10000);
 x.fillStyle='rgba(255,255,255,.04)';for(let y=-5000;y<5000;y+=140){x.fillRect(-900,y,1020,4);x.fillRect(960,y,1040,4)}
 const cy=carY(t),top=cy-1000,wob=t>T.stop?Math.exp(-4*(t-T.stop))*Math.sin((t-T.stop)*30)*7:0;
 x.strokeStyle='#8E86A6';x.lineWidth=6;for(const cx of [500,540,580]){x.beginPath();x.moveTo(cx,top-40);x.quadraticCurveTo(cx+wob*(cx-520)/20,top-1500,cx,-5200);x.stroke()}
 rr(x,230,top-50,620,50,6,'#17122A');
 let g=x.createLinearGradient(260,0,820,0);g.addColorStop(0,'#5B4A7C');g.addColorStop(.5,'#7A6A9C');g.addColorStop(1,'#4E3F6E');x.fillStyle=g;x.fillRect(260,top,560,1000);
 x.fillStyle='#17122A';x.fillRect(536,top+70,8,900);x.strokeStyle='#17122A';x.lineWidth=8;x.strokeRect(300,top+70,480,900);rr(x,240,cy-14,600,34,6,'#17122A');
 g=x.createLinearGradient(0,cy-1900,0,cy+700);g.addColorStop(0,'rgba(120,140,220,.2)');g.addColorStop(1,'rgba(120,140,220,0)');x.fillStyle=g;x.fillRect(-900,cy-1900,2900,2600)}

// ================= PEOPLE =================
const WALK={
 g0:makeWalk({pts:[[-1180,HF],[-40,HF]],t0:-.7,t1:3.2,steps:7,s:SH}),
 g1:makeWalk({pts:[[60,HF],[540,HF]],t0:8.5,t1:9.98,steps:4,s:SH}),
 mc:makeWalk({pts:[[1330,CF],[MIAX,CF]],t0:10.55,t1:12.2,steps:4,s:SC}),
 s7:makeWalk({pts:[[150,HF],[-380,HF]],t0:40.3,t1:41.95,steps:4,s:SH}),
 m7:makeWalk({pts:[[470,HF],[-130,HF]],t0:42.1,t1:43.6,steps:4,s:SH})};
function person(x,id,ch,p,cam,floorY,rim='rgba(255,196,150,1)',side=1,shw=118){softShadow(x,p.x,floorY+6,shw*p.s,13*p.s,.36);return actor(x,id,ch,p,cam,rim,side)}

// --- hall G: Sam, late, finds the lift
function samG(t){const w=t<8.6?WALK.g0:WALK.g1,q=w.at(t);
 const p={x:q.c[0],y:standY(q.c[1],q.s),s:q.s,face:1,breath:t*(t<9?3.4:3),
  look:kf(t,[[0,.35],[3.0,.35],[3.3,.6],[4.25,-.55],[5.2,-.55],[5.5,.55]]),lookY:kf(t,[[0,0],[4.1,0],[4.35,-.85],[5.2,-.85],[5.5,0]]),
  brow:kf(t,[[0,.45],[8.7,.45],[8.95,.9],[10,.7]]),sad:kf(t,[[0,.35],[8.7,.35],[8.95,0]]),mouth:kf(t,[[0,-.3],[8.7,-.3],[8.95,.7]]),mouthW:22,blink:blinkAt(t,[1.6,4.0,5.45,7.9])};
 walkPose(p,q);
 const r=ease(seg(t,3.1,3.5))*(1-ease(seg(t,3.75,4.15)));p._press=r;
 if(r>0){const tg=w2l(p,BTN_G);p.hands=Object.assign(p.hands||{},{r:[lerp(97.5,tg[0],r),lerp(220,tg[1],r)]});p.showH={r:true}}
 return p}

// --- the car
function jab(t){const k=ease(seg(t,22.5,22.85))*(1-ease(seg(t,24.45,24.8)));if(k<=0)return null;let h;
 if(t<=PRESS[0][0])h=btnC(PRESS[0][1]);
 else if(t>=PRESS[5][0]){const c=btnC(PRESS[5][1]);h=[c[0]+ease(seg(t,PRESS[5][0],PRESS[5][0]+.15))*20,c[1]]}
 else{let i=0;while(t>PRESS[i+1][0])i++;const a=btnC(PRESS[i][1]),c=btnC(PRESS[i+1][1]),u=(t-PRESS[i][0])/(PRESS[i+1][0]-PRESS[i][0]);h=[lerp(a[0],c[0],ease(u))+22*Math.sin(u*Math.PI),lerp(a[1],c[1],ease(u))]}
 return {h,k}}
function sitPose(x,face,t){const p={x,y:SITF-252*SC,s:SC,face,breath:t*2.2,brow:.45,sad:0,mouth:.65,mouthW:24};
 p.feet={l:[-128,216],r:[128,216]};p.noLegs=true;return p}
// cross-legged: the hoodie hides the legs, only the shoes peek out at the sides
function sitShoes(x,ch,p){x.save();x.translate(p.x,p.y);x.scale(p.s,p.s);x.fillStyle=ch.shoe;x.beginPath();x.roundRect(-128-58,222,78,28,13);x.roundRect(128-20,222,78,28,13);x.fill();x.restore()}
function samC(t){
 if(t>=31.5){const p=sitPose(330,1,t);p.blink=blinkAt(t,[32.3,35.2]);
  if(t<34.58){p.look=.75;p.lookY=.1;p.open=talk(t,31.75,32.7,10);
   const gk=ease(seg(t,31.55,31.9))*(1-ease(seg(t,32.65,33.0)));if(gk>0){p.hands={r:[lerp(97.5,150+Math.sin(t*6)*18,gk),lerp(220,150+Math.cos(t*6)*12,gk)]};p.showH={r:gk>.3}}
  p.laugh=t>33.5;if(p.laugh){p.open=.4+.2*Math.abs(Math.sin(t*9));p.headY=-4*Math.abs(Math.sin(t*9))}}
  else{p.look=kf(t,[[34.58,.3],[34.75,0],[35.6,0],[35.85,.75]]);p.lookY=kf(t,[[34.58,0],[34.72,-.9],[35.6,-.9],[35.85,0]]);p.wide=kf(t,[[34.6,0],[34.75,.7],[35.6,.7],[35.85,0]]);
   p.open=kf(t,[[34.6,0],[34.75,.3],[35.5,.3],[35.7,0]]);p.brow=kf(t,[[34.6,.45],[34.75,1],[35.7,.6]]);p.mouth=kf(t,[[35.6,.5],[35.9,.85]])}
  return p}
 const p={x:SAMX,y:standY(CF,SC),s:SC,face:1,breath:t*2.6,look:0,lookY:0,brow:.3,sad:.1,mouth:.45,mouthW:22,blink:blinkAt(t,[11.6,14.2,17.0,19.0,21.0,23.6,26.4,30.6])};
 if(t<13.4){p.breath=t*4.2;p.open=kf(t,[[10,.25],[11.2,.12],[11.4,0]]);p.mouth=kf(t,[[10,.3],[12.4,.3],[12.7,.65],[13.2,.5]]);
  p.look=kf(t,[[10,.1],[11.0,.1],[11.2,.75],[12.9,.75],[13.2,.1]]);p.brow=kf(t,[[10,.5],[11.1,.5],[11.3,.8],[12,.4]])}
 else if(t<18.4){p.look=kf(t,[[13.4,.1],[14.6,0]]);p.lookY=kf(t,[[14.7,0],[14.9,-.9]]);p.wide=kf(t,[[14.8,0],[15.1,.7]]);
  p.open=kf(t,[[15.1,0],[15.3,.35],[16.5,.3]]);p.brow=kf(t,[[14.7,.3],[14.95,1]])}
 else if(t<22.2){p.mouth=-.15;p.mouthW=16;p.brow=.35;p.sad=.3;p.look=kf(t,[[18.4,0],[19.6,0],[19.8,.75],[20.6,.75],[20.75,-.5],[21.6,-.5],[21.8,0]]);p.lookY=kf(t,[[18.4,-.3],[19.0,0]])}
 else if(t<25.4){p.face=-1;p.look=-.35;p.brow=.8;p.sad=.45;p.mouth=-.35;p.mouthW=18;
  if(t>24.85){const k=ease(seg(t,24.85,25.2));p.sad=lerp(.45,.9,k);p.brow=lerp(.8,.35,k);p.mouth=lerp(-.35,-.55,k);p.lookY=.5*k;p.tilt=.1*k}
  const j=jab(t);if(j){const tg=w2l(p,j.h);p.hands={l:[lerp(-97.5,tg[0],j.k),lerp(220,tg[1],j.k)]};p.showH={l:j.k>.2};p._jab=j}}
 else if(t<28.6){p.look=.8;p.sad=0;p.brow=kf(t,[[25.4,.5],[25.9,.9],[27.6,.9],[28.0,1]]);p.open=talk(t,25.9,28.05,11);p.mouth=kf(t,[[25.4,.55],[28.0,.55],[28.2,.8]]);
  const gk=ease(seg(t,26.0,26.3))*(1-ease(seg(t,27.9,28.3)));if(gk>0){p.hands={r:[lerp(97.5,150,gk),lerp(220,118+Math.sin(t*7)*8,gk)]};p.showH={r:gk>.3}}}
 else{const L=t>29.95;p.look=kf(t,[[28.6,.8],[30.0,.6]]);p.laugh=L;p.open=L?.45+.2*Math.abs(Math.sin(t*9)):0;p.mouth=.8;p.brow=L?.7:.6;p.sad=0;
  p.tilt=L?-.06+.05*Math.sin(t*9):0;p.headY=L?-4*Math.abs(Math.sin(t*9)):0}
 return p}
function miaC(t){
 if(t>=31.5){const p=sitPose(750,-1,t);p.blink=blinkAt(t,[31.9,34.1,36.2]);
  if(t<34.58){p.look=-.75;p.lookY=.1;p.open=talk(t,32.75,33.45,9);
   const mk=ease(seg(t,32.6,32.9))*(1-ease(seg(t,33.4,33.75)));if(mk>0){p.hands={l:[lerp(-97.5,-150-Math.sin(t*7)*16,mk),lerp(220,140+Math.cos(t*7)*12,mk)]};p.showH={l:mk>.3}}
  p.laugh=t>33.45;if(p.laugh){p.open=.45+.2*Math.abs(Math.sin(t*10));p.headY=-5*Math.abs(Math.sin(t*10));p.tilt=.06*Math.sin(t*10)}}
  else{p.look=kf(t,[[34.58,-.3],[34.75,0],[35.6,0],[35.85,-.75]]);p.lookY=kf(t,[[34.58,0],[34.72,-.9],[35.6,-.9],[35.85,0]]);p.wide=kf(t,[[34.6,0],[34.75,.8],[35.6,.8],[35.85,0]]);
   p.open=kf(t,[[34.6,0],[34.75,.3],[35.5,.3],[35.7,0]]);p.brow=kf(t,[[34.6,.45],[34.75,1],[35.7,.6]]);p.mouth=kf(t,[[35.6,.5],[35.9,.85]])}
  return p}
 const q=WALK.mc.at(t),p={x:q.c[0],y:standY(q.c[1],q.s),s:q.s,face:t<13.4?-1:1,breath:t*2.4,look:0,lookY:0,brow:.3,sad:.05,mouth:.45,mouthW:20,blink:blinkAt(t,[12.6,15.6,18.9,20.2,22.8,26.9,31.1])};
 walkPose(p,q);
 if(t<13.4){p.look=kf(t,[[10.5,-.2],[12.3,-.2],[12.5,-.7],[12.95,-.7],[13.2,-.1]]);p.mouth=kf(t,[[10.5,.3],[12.4,.3],[12.6,.6]]);p.breath=t*3.4}
 else if(t<18.4){p.look=kf(t,[[13.4,-.1],[14.6,0]]);p.lookY=kf(t,[[14.75,0],[14.95,-.9]]);p.wide=kf(t,[[14.85,0],[15.15,.8]]);p.open=kf(t,[[15.15,0],[15.35,.3]]);p.brow=kf(t,[[14.75,.3],[15,1]])}
 else if(t<22.2){p.mouth=-.15;p.mouthW=15;p.sad=.25;p.brow=.35;p.look=kf(t,[[18.4,0],[19.4,0],[19.6,.55],[20.85,.55],[21.0,-.75],[21.4,-.75],[21.6,.5]]);p.lookY=kf(t,[[18.4,-.3],[19,0]])}
 else if(t<25.4){p.look=-.7;p.brow=kf(t,[[22.2,.4],[23.5,.75]]);p.sad=.1;p.mouth=kf(t,[[22.2,-.12],[24.9,-.12],[25.2,.35]]);p.mouthW=18}
 else if(t<28.6){p.look=-.75;p.brow=kf(t,[[25.4,.3],[27.5,.3],[27.8,.8]]);p.mouth=kf(t,[[25.4,.15],[27.6,.15],[28.0,.5]])}
 else{p.look=kf(t,[[28.6,-.6],[29.6,-.3]]);p.laugh=t>28.82&&t<31.3;p.open=p.laugh?.5+.22*Math.abs(Math.sin(t*10)):0;p.mouth=.8;p.brow=.7;p.tilt=p.laugh?.08+.06*Math.sin(t*10):0;p.headY=p.laugh?-5*Math.abs(Math.sin(t*10)):0}
 return p}

// --- hall 7
function samH7(t){
 if(t<39.0)return {x:420,y:standY(IF,SI),s:SI,face:1,breath:t*2.2,look:kf(t,[[36.8,.15],[37.55,.15],[37.75,.7],[38.4,.7],[38.6,.1]]),brow:kf(t,[[36.8,.4],[37.3,.7]]),mouth:.7,mouthW:24,blink:blinkAt(t,[37.2,38.7])};
 if(t<40.3){const p={x:150,y:standY(HF,SH),s:SH,face:1,breath:t*2.2,look:.8,lookY:-.05,brow:.6,mouth:.85,mouthW:26,blink:blinkAt(t,[39.9])};
  const k=ease(seg(t,39.0,39.5))*(1-ease(seg(t,39.85,40.28)));p.hands={r:[lerp(97.5,165+Math.sin(t*13)*14,k),lerp(220,-80,k)]};p._wave=k;return p}
 const q=WALK.s7.at(t),p={x:q.c[0],y:standY(q.c[1],q.s),s:q.s,face:-1,breath:t*2.4,look:-.25,brow:.4,mouth:.6,mouthW:24,blink:blinkAt(t,[41.3,43.0,46.0,48.6,50.4])};
 walkPose(p,q);
 if(t>=42.1&&t<44.5){p.look=kf(t,[[42.1,-.25],[43.25,-.25],[43.4,.8],[43.65,.8],[43.8,-.3],[43.95,-.3],[44.1,.9]]);p.wide=kf(t,[[43.9,0],[44.15,.6]]);p.brow=kf(t,[[43.3,.4],[43.5,.8]])}
 else if(t>=44.5&&t<45.6){p.look=.9;p.wide=.9;p.brow=1;p.open=kf(t,[[44.5,.3],[45.1,.35],[45.3,0]]);p.mouth=kf(t,[[44.5,.2],[45.15,.2],[45.35,-.3]]);p.mouthW=18}
 else if(t>=45.6&&t<47.8){p.look=.9;p.wide=.5;p.brow=.7;p.mouth=-.3;p.mouthW=18}
 else if(t>=47.8){p.face=1;p.look=.6;p.brow=kf(t,[[47.8,.4],[48.4,.05]]);p.sad=kf(t,[[47.8,0],[48.4,-.35]]);p.mouth=kf(t,[[47.8,.2],[48.3,.6]]);p.mouthW=22;p.blink=Math.max(p.blink,kf(t,[[48.2,0],[48.6,.32]]))}
 return p}
function miaH7(t){
 if(t<42.1)return {x:660,y:standY(IF,SI),s:SI,face:1,breath:t*2.2,look:kf(t,[[36.8,-.15],[37.55,-.15],[37.75,-.7],[38.4,-.7],[38.6,-.1],[39.0,-.85]]),brow:.4,mouth:kf(t,[[36.8,.6],[39.2,.6],[39.5,.85]]),mouthW:22,blink:blinkAt(t,[37.9,39.8,41.2])};
 const q=WALK.m7.at(t),p={x:q.c[0],y:standY(q.c[1],q.s),s:q.s,face:-1,breath:t*2.4,look:-.2,brow:.4,mouth:.6,mouthW:20,blink:blinkAt(t,[42.9,45.2,47.1,49.4])};
 walkPose(p,q);
 if(t>=44.5&&t<45.6)p.look=-.6;
 else if(t>=45.6&&t<47.8){p.look=-.9;p.wide=kf(t,[[45.6,.5],[46.1,.2]]);p.brow=kf(t,[[45.6,.8],[46.15,.15]]);p.sad=kf(t,[[45.6,0],[46.2,-.3]]);p.mouth=kf(t,[[45.6,.2],[46.1,.2],[46.35,.6]])}
 else if(t>=47.8){p.look=-.6;p.brow=kf(t,[[47.8,.15],[48.4,.05]]);p.sad=-.35;p.mouth=.6;p.blink=Math.max(p.blink,kf(t,[[48.0,0],[48.5,.32]]))}
 return p}
function waveHand(x,p,t){const h=h2w(p,'r');openHand(x,h[0],h[1],.08+.07*Math.sin(t*13),HERO,p.s*.95)}

// ================= SHOTS =================
function drawHallShot(t,cam,fl){
 const open=fl=='G'?ease(seg(t,T.open0,T.open1)):ease(seg(t,T.open7,T.open7e)),btn=fl=='G'?ease(seg(t,3.45,3.55)):0;
 const b=layer('bg',cam);hallBack(b,t,fl,open);
 if(fl=='7'){if(t<42.1)person(b,'mia',WOMAN,miaH7(t),cam,IF,undefined,-1);if(t<39.0)person(b,'sam',HERO,samH7(t),cam,IF)}
 hallFront(b,t,fl,open,btn);if(open>0)spill(b,open);
 const a=layer('act',cam);
 if(fl=='G'){const p=person(a,'sam',HERO,samG(t),cam,HF);if(p._press>=1)contact('hand-button',h2w(p,'r'),BTN_G)}
 else{if(t>=39.0){const p=person(a,'sam',HERO,samH7(t),cam,HF);if(p._wave>0)waveHand(a,p,t)}if(t>=42.1)person(a,'mia',WOMAN,miaH7(t),cam,HF,undefined,-1)}
 comp([['bg',cam.b[0]],['act',cam.b[1]]])}
function drawCarShot(t,cam,s){
 const dk=dark(t),spl=s==4?1-ease(seg(t,T.close0,T.close1)):0;
 const b=layer('bg',cam);drawCar(b,t,dk,spl);
 const a=layer('act',cam),rim=dk>.5?'rgba(140,165,255,1)':'rgba(255,196,150,1)',sit=t>=31.5,fy=sit?SITF:CF,sw=sit?190:118;
 const sq=samC(t),mq=miaC(t);if(sit){sitShoes(a,HERO,sq);sitShoes(a,WOMAN,mq)}
 const sp=person(a,'sam',HERO,sq,cam,fy,rim,1,sw);person(a,'mia',WOMAN,mq,cam,fy,rim,-1,sw);
 if(sp._jab&&sp._jab.k>=1){const f=Math.round(t*30);for(const [pt,i] of PRESS)if(Math.round(pt*30)===f)contact('finger-button',h2w(sp,'l'),btnC(i))}
 comp([['bg',cam.b[0]],['act',cam.b[1]]]);
 if(dk>0){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=`rgba(6,8,30,${.5*dk})`;ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='screen';const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(80,100,190,${.3*dk})`);g.addColorStop(.7,`rgba(40,50,120,${.1*dk})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
  ctx.save();camT(ctx,cam);ctx.globalAlpha=dk;rr(ctx,490,388,100,18,6,'#E6ECFF');ctx.restore()}}
function drawShaftShot(t,cam){const b=layer('bg',cam);drawShaft(b,t);comp([['bg',0]])}

const CAMS=[
 (u,t)=>({x:lerp(-1000,-150,ramp(t,-.7,3.6,.3)),y:1135,z:1.22,b:[2,0]}),       // 0 hall G: Sam hurries in
 (u,t)=>({x:-40,y:1005,z:lerp(2.5,2.62,u),b:[16,0]}),                          // 1 his worried face
 (u,t)=>({x:-560,y:680,z:lerp(1.72,1.9,ease(u)),b:[0,0]}),                      // 2 the notice and the clock
 (u,t)=>({x:300,y:1045,z:lerp(1.02,1.07,u),b:[0,0]}),                           // 3 wide: the lift opens
 (u,t)=>({x:540,y:1035,z:lerp(1.0,1.05,u),b:[1.5,0]}),                          // 4 the car: a stranger squeezes in
 (u,t)=>({x:532,y:1135,z:lerp(1.28,1.36,u),b:[3,0]}),                           // 5 going up, lights die
 (u,t)=>{const k=t>T.stop?Math.exp(-3*(t-T.stop))*16:0;return {x:540+Math.sin(t*61)*k,y:carY(t-.1)-500+Math.sin(t*47+1)*k,z:.95,b:[0,0]}}, // 6 the shaft
 (u,t)=>({x:540,y:1080,z:lerp(1.02,1.13,ease(u)),b:[1.5,0]}),                   // 7 stuck, silence
 (u,t)=>({x:262,y:1130,z:lerp(1.7,1.8,u),b:[6,0]}),                             // 8 every button
 (u,t)=>({x:450,y:1105,z:lerp(1.5,1.58,u),b:[5,0]}),                            // 9 the joke
 (u,t)=>({x:722,y:1030,z:lerp(2.5,2.66,u),b:[14,0]}),                           // 10 she laughs
 (u,t)=>({x:535,y:1120,z:lerp(1.3,1.37,u),b:[4,0]}),                            // 11 he laughs
 (u,t)=>({x:lerp(515,565,u),y:lerp(1425,1375,u),z:lerp(1.18,1.36,ease(u)),b:[3,0]}),                            // 12 ten minutes later
 (u,t)=>({x:540,y:1160,z:lerp(1.0,1.05,u),b:[1.5,0]}),                          // 13 lights back on
 (u,t)=>({x:540,y:1060,z:lerp(1.02,1.07,u),b:[0,0]}),                           // 14 hall 7: doors open
 (u,t)=>({x:400,y:1085,z:1.22,b:[1,0]}),                                        // 15 goodbye wave
 (u,t)=>({x:lerp(240,-190,ramp(t,40.3,42.0,.3)),y:1095,z:1.2,b:[1,0]}),        // 16 he walks to the room
 (u,t)=>({x:-210,y:1105,z:lerp(1.15,1.19,u),b:[1,0]}),                          // 17 she walks right beside him
 (u,t)=>({x:-380,y:1000,z:lerp(2.55,2.66,u),b:[14,0]}),                         // 18 same floor
 (u,t)=>({x:-130,y:1000,z:lerp(2.55,2.66,u),b:[14,0]}),                         // 19 same room
 (u,t)=>({x:-600,y:935,z:lerp(3.0,3.25,u),b:[0,10]}),                           // 20 same job
 (u,t)=>({x:-255,y:1040,z:lerp(1.45,1.7,ease(u)),b:[6,0]})];                    // 21 only one of them

FILM={dur:51.6,cuts:[0,120,183,258,300,402,483,552,666,762,858,897,945,1032,1104,1170,1209,1263,1335,1368,1401,1434,1548],fadeIn:.35,fadeOut:.8,
 cam(s,u,t){return CAMS[s](u,t)},
 draw(t,cam,s,u){const w=WORLD[s];if(w=='C')drawCarShot(t,cam,s);else if(w=='S')drawShaftShot(t,cam);else drawHallShot(t,cam,w);
  fadeTo(ctx,Math.max(0,1-Math.abs(t-31.5)/.2)*.9)},          // a short dip marks "ten minutes later"
 plants(){return {sam0:WALK.g0.plants(),sam1:WALK.g1.plants(),mia:WALK.mc.plants(),sam7:WALK.s7.plants(),mia7:WALK.m7.plants()}}};

// sound events on the picture's clock
say(3.5,'btn');for(const s of [5,6,7,8])say(s,'tick');say(8.72,'ding');say(8.8,'slide');say(12.85,'slide');say(13.3,'thud');
say(13.45,'motor');say(14.75,'buzz');say(15.12,'power');say(T.stop,'jolt');say(17.3,'creak');say(18.0,'creak');
for(const [pt] of PRESS)say(pt,'press');say(24.95,'sigh');say(31.5,'cloth');
say(T.on,'ding');say(34.6,'powerup');say(35.35,'motor');say(36.6,'ding2');say(36.95,'slide');say(49.2,'doorlight');
