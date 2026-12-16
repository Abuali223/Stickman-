// ===== "pov: the gym is full but you have a 200 iq plan" =====
// One bright gym, one wide shot with a few punch-ins. Every machine is hogged, so our guy puts up a fake
// "FREE PROTEIN SHAKES" sign and empties the gym... then gets pinned under the bench with nobody left to spot him.
const DUR=50, CUTS=[0,250,500,750,1000,1250,1500];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FLB=1430, FLF=1730, TRD=1390, CS=1, MS=1.28, BENCH=1640;
const COL={H:'#33B864',M:'#E5483B',T:'#F07FB0',S:'#FFC531'};
const HOOK=[620,1480], LX=745, PIVY=1588, BARX=645, CHEST=1534;   // bench press geometry (side view)
const TAU=Math.PI*2;
const frac=v=>v-Math.floor(v);
const hash=n=>frac(Math.sin(n*127.1+311.7)*43758.5453);
function shade(hex,k){const n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,f=v=>Math.round(v*(1-k));return `rgb(${f(r)},${f(g)},${f(b)})`}
function rr(x,X,Y,w,h,r){x.beginPath();x.roundRect(X,Y,w,h,r)}
function fs(x,fill,lw=6,stroke=INK){if(fill){x.fillStyle=fill;x.fill()}if(lw){x.lineWidth=lw;x.strokeStyle=stroke;x.lineJoin='round';x.lineCap='round';x.stroke()}}
function seg2(t,a,b,c,d){return seg(t,a,b)*(1-seg(t,c,d))}
function ln(x,a,b,w,c=INK){x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineWidth=w;x.strokeStyle=c;x.lineCap='round';x.stroke()}
function ell(x,X,Y,rx,ry,a=0){x.beginPath();x.ellipse(X,Y,Math.max(.1,rx),Math.max(.1,ry),a,0,TAU)}
// kv: keyframes for arrays (hand poses), eased between keys, held outside
function kv(t,K){if(t<=K[0][0])return K[0][1].slice();for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i],u=ease((t-a[0])/(b[0]-a[0]));return a[1].map((v,j)=>lerp(v,b[1][j],u))}return K[K.length-1][1].slice()}
const mixA=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function txt(x,s,X,Y,size,fill,stroke,lw=0,align='center'){x.font=`${size}px Pop, sans-serif`;x.textAlign=align;x.textBaseline='middle';if(stroke&&lw){x.lineJoin='round';x.lineWidth=lw;x.strokeStyle=stroke;x.strokeText(s,X,Y)}x.fillStyle=fill;x.fillText(s,X,Y)}

// ---------------- walking: planted feet, one foot at a time ----------------
function walker(o){const D=o.x1-o.x0,dir=Math.sign(D)||1,N=o.n+1,dt=(o.t1-o.t0)/N,lead=dir>0?'r':'l',trail=dir>0?'l':'r',g=o.g||18,lift=o.lift||30;
 const ev=[];const pos={l:0,r:0};for(let k=1;k<=N;k++){let f,to;if(k<=o.n){f=k%2?lead:trail;to=k==o.n?D:D*Math.min(1,(k+.5)/o.n)}else{f=o.n%2?trail:lead;to=D}ev.push({k,f,from:pos[f],to});pos[f]=to}
 const w={o,dir,t0:o.t0,t1:o.t1,plants:ev.map(e=>o.t0+e.k*dt),
  at(t){const tt=clamp(t,o.t0,o.t1),q=(tt-o.t0)/dt;let k=Math.min(N,Math.floor(q)+1),f=q-(k-1);if(t>=o.t1){k=N;f=1}
   const cur={l:0,r:0};let lifted=null,lf=0;for(const e of ev){if(e.k<k)cur[e.f]=e.to;else if(e.k==k){cur[e.f]=lerp(e.from,e.to,ease(f));lifted=e.f;lf=Math.sin(f*Math.PI)}}
   const s=o.s||CS,moving=t>o.t0&&t<o.t1,cx=o.x0+D*ramp(t,o.t0,o.t1,.18);
   const L=[o.x0+cur.l-g*s,(o.fy||FLF)-(lifted=='l'&&moving?lf*lift*s:0)],R=[o.x0+cur.r+g*s,(o.fy||FLF)-(lifted=='r'&&moving?lf*lift*s:0)];
   const sw=moving?clamp(((cur.r-cur.l)*dir)/(Math.abs(D)/o.n+1e-6),-1,1):0;
   return {cx,l:L,r:R,bob:moving?-Math.abs(Math.sin(f*Math.PI))*(o.bob||5):0,moving,sw,dir}}};
 return w}
function walkAt(list,t){let w=list[0];for(const v of list)if(t>=v.t0)w=v;return w.at(t)}
// walking in place on the treadmill: the planted foot slides back with the belt
function tread(t,cx,fy,per=1.05){const ph=frac(t/per),A=20;const foot=q=>{const u=frac(ph+q);if(u<.5)return [lerp(A,-A,u/.5),0];const v=(u-.5)/.5;return [lerp(-A,A,ease(v)),Math.sin(v*Math.PI)*22]};
 const L=foot(0),R=foot(.5);return {l:[cx-8+L[0],fy-L[1]],r:[cx+8+R[0],fy-R[1]],bob:-Math.abs(Math.sin(ph*TAU))*3}}

// ---------------- the stick guy ----------------
const RG={hipY:-150,hipX:13,shY:-250,shX:31,ua:70,fa:68,th:82,sh:80,tT:-276,tB:-136,hY:-328,hr:60};
function rot(p,c,a){if(!a)return p;const s=Math.sin(a),k=Math.cos(a),dx=p[0]-c[0],dy=p[1]-c[1];return [c[0]+dx*k-dy*s,c[1]+dx*s+dy*k]}
function ikPick(s0,t,a,b,want){const A=ik(s0,t,a,b,1),B=ik(s0,t,a,b,-1),mx=(s0[0]+t[0])/2;return ((A.e[0]-mx)*want>=(B.e[0]-mx)*want)?A:B}
const toRig=(p,w)=>[(w[0]-p.x)/p.s,(w[1]-p.y)/p.s];
const toW=(p,r)=>[p.x+r[0]*p.s,p.y+r[1]*p.s];
const pivotOf=p=>[p.x,p.y+RG.hipY*p.s];
const w2r=(p,w)=>toRig(p,p.rot?rot(w,pivotOf(p),-p.rot):w);       // world point -> rig, for a body turned by p.rot
const r2w=(p,r)=>p.rot?rot(toW(p,r),pivotOf(p),p.rot):toW(p,r);
/* guy(x,p,t): p = {x,y (ground, world), s, col, dy, bob, lean, rot (whole body about the hip), feet:{l,r} world,
   hands:{l,r} rig, kneeDir, turn, tilt, f (face), bulk, lw, shX, acc, red, finger:{l,r} angle} */
function guy(x,p,t){const s=p.s,dy=(p.dy||0)+(p.bob||0),hip=[0,RG.hipY+dy],le=p.lean||0,bk=p.bulk||1,lw=p.lw||9.5,shX=(p.shX??RG.shX)*bk;
 const pv=pivotOf(p);x.save();if(p.rot){x.translate(pv[0],pv[1]);x.rotate(p.rot);x.translate(-pv[0],-pv[1])}
 x.translate(p.x,p.y);x.scale(s,s);
 // legs
 const fl=p.feet?w2r(p,p.feet.l):[-20,0],fr=p.feet?w2r(p,p.feet.r):[20,0],kd=p.kneeDir||0;
 for(const [k,ft,side] of [['l',fl,-1],['r',fr,1]]){const h=[side*RG.hipX*bk,hip[1]],r=ikPick(h,ft,RG.th,RG.sh,kd||side);
  x.beginPath();x.moveTo(h[0],h[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=lw;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  const td=kd||side*.5;ell(x,r.h[0]+td*7,r.h[1]-2,15,8);x.fillStyle=INK;x.fill()}
 // torso
 x.save();if(le){x.translate(hip[0],hip[1]);x.rotate(le);x.translate(-hip[0],-hip[1])}
 const tT=RG.tT+dy,tB=RG.tB+dy;
 x.save();x.scale(bk,1);
 const torso=()=>{x.beginPath();x.moveTo(-30,tT);x.lineTo(30,tT);x.quadraticCurveTo(39,tT,40,tT+16);x.lineTo(44,tB-14);x.quadraticCurveTo(45,tB,30,tB);x.lineTo(-30,tB);x.quadraticCurveTo(-45,tB,-44,tB-14);x.lineTo(-40,tT+16);x.quadraticCurveTo(-39,tT,-30,tT);x.closePath()};
 torso();x.fillStyle=p.col;x.fill();x.save();torso();x.clip();x.fillStyle='rgba(0,0,0,.13)';x.fillRect(18,tT-5,40,200);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(-40,tT-5,12,200);
 x.fillStyle='rgba(0,0,0,.14)';x.beginPath();x.moveTo(-14,tT);x.lineTo(0,tT+16);x.lineTo(14,tT);x.closePath();x.fill();x.restore();
 torso();fs(x,null,6.5);x.restore();x.restore();
 // head
 const hc=rot([0,RG.hY+dy+(p.headDY||0)],hip,le);
 x.save();x.translate(hc[0],hc[1]);x.rotate(le+(p.tilt||0));
 if(p.acc=='pony'){x.save();x.rotate(.5);ell(x,0,-66,16,10);fs(x,'#F07FB0',4);x.beginPath();x.moveTo(-6,-72);x.quadraticCurveTo(30,-110,8,-150);x.quadraticCurveTo(-22,-112,-6,-72);x.closePath();fs(x,'#5A3A2A',5);x.restore()}
 ell(x,0,0,RG.hr,RG.hr);x.fillStyle='#E9E8EF';x.fill();x.save();ell(x,0,0,RG.hr,RG.hr);x.clip();ell(x,-8,-8,RG.hr,RG.hr);x.fillStyle='#FFFFFF';x.fill();
 if(p.red){x.fillStyle=`rgba(255,80,70,${.42*clamp(p.red)})`;x.fillRect(-70,-70,140,140)}
 if(p.acc=='pony'){x.beginPath();x.moveTo(-70,-44);x.quadraticCurveTo(0,-30,70,-44);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle='#5A3A2A';x.fill();x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-44);x.quadraticCurveTo(0,-30,70,-44);x.stroke()}
 if(p.acc=='cap'){x.beginPath();x.moveTo(-70,-40);x.quadraticCurveTo(0,-30,70,-40);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle='#E5483B';x.fill();x.lineWidth=4.5;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-40);x.quadraticCurveTo(0,-30,70,-40);x.stroke();x.fillStyle='rgba(255,255,255,.25)';x.fillRect(-40,-70,14,26)}
 if(p.acc=='band'){x.fillStyle='#FFFFFF';x.fillRect(-70,-56,140,16);x.fillStyle='#2F6FD6';x.fillRect(-70,-51,140,6);x.lineWidth=3.5;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-56);x.lineTo(70,-56);x.moveTo(-70,-40);x.lineTo(70,-40);x.stroke()}
 x.restore();ell(x,0,0,RG.hr,RG.hr);fs(x,null,6.5);
 if(p.acc=='cap'){ell(x,0,-58,7,5);fs(x,'#E5483B',3.5)}
 face(x,p.f||{},t);
 x.restore();
 // arms
 const hands={},overs={};
 for(const [k,side] of [['l',-1],['r',1]]){const sh0=rot([side*shX,RG.shY+dy],hip,le);const tg=(p.hands&&p.hands[k])||[side*50,-124+dy*.6];
  const r=ikPick(sh0,tg,RG.ua,RG.fa,p.elbow&&p.elbow[k]?p.elbow[k]:side);overs[k]=r.over;
  x.beginPath();x.moveTo(sh0[0],sh0[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=lw;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  if(bk>1){const m=[(sh0[0]*.45+r.e[0]*.55),(sh0[1]*.45+r.e[1]*.55)],a=Math.atan2(r.e[1]-sh0[1],r.e[0]-sh0[0]);ell(x,m[0],m[1],17,11,a);x.fillStyle=INK;x.fill()}
  ell(x,r.h[0],r.h[1],lw,lw);x.fillStyle=INK;x.fill();
  const fa=p.finger&&p.finger[k];if(fa!=null){const L=19;ln(x,r.h,[r.h[0]+Math.cos(fa)*L,r.h[1]+Math.sin(fa)*L],lw*.75)}
  if(p.peace&&k==p.peace){for(const d of [-.28,.28])ln(x,r.h,[r.h[0]+Math.cos(-Math.PI/2+d)*20,r.h[1]+Math.sin(-Math.PI/2+d)*20],lw*.7)}
  hands[k]=r.h}
 x.restore();
 if(p.id)report(p.id,{x:p.x,y:p.y,s:s,face:1,_h:hands,_over:overs,_w:(p.feet&&!p.noSkate)?{l:p.feet.l,r:p.feet.r}:null});
 return {l:r2w(p,hands.l),r:r2w(p,hands.r),head:r2w(p,hc)}}
function drop(x,X,Y,r){x.beginPath();x.moveTo(X,Y-r*1.8);x.quadraticCurveTo(X+r,Y-r*.2,X+r,Y+r*.3);x.arc(X,Y+r*.3,r,0,Math.PI);x.quadraticCurveTo(X-r,Y-r*.2,X,Y-r*1.8);x.closePath();x.fillStyle='#8AD8FF';x.fill();x.lineWidth=2.2;x.strokeStyle='#2C86C4';x.stroke()}

// face: eyes, brows, mouth, sweat. Head centre is (0,0), radius 60.
function face(x,f,t){const fx=(f.turn||0)*15,lk=f.look||[0,0],ey=-6+lk[1]*5;x.lineCap='round';x.lineJoin='round';
 for(const side of [-1,1]){const ex=fx+side*19+lk[0]*5,typ=(side<0?f.eyesL:f.eyesR)||f.eyes||'dot',bl=f.blink||0;
  if(typ=='dot'){ell(x,ex,ey,7.5,10*(1-bl*.9)+.5);x.fillStyle=INK;x.fill();if(bl<.5){ell(x,ex-2.2,ey-3.5,2.3,2.3);x.fillStyle='#fff';x.fill()}}
  else if(typ=='happy'){x.beginPath();x.arc(ex,ey+5,8.5,Math.PI*1.05,Math.PI*1.95);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
  else if(typ=='squeeze'){x.beginPath();x.moveTo(ex-side*8,ey-8);x.lineTo(ex+side*6,ey);x.lineTo(ex-side*8,ey+8);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
  else if(typ=='wide'){ell(x,ex,ey,12.5,13.5);fs(x,'#fff',4);ell(x,ex+lk[0]*4,ey+lk[1]*4,4.8,4.8);x.fillStyle=INK;x.fill()}
  else if(typ=='half'){x.beginPath();x.arc(ex,ey-1,11,0,Math.PI);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=4;x.strokeStyle=INK;x.stroke();ell(x,ex+lk[0]*3,ey+4+(bl?-2:0),4.6,4.6*(1-bl*.8));x.fillStyle=INK;x.fill();ln(x,[ex-13,ey-1],[ex+13,ey-1],5)}
  else if(typ=='closed'){ln(x,[ex-9,ey],[ex+9,ey],5)}
  const raise=(f.brow||0)+(side<0?(f.browL||0):(f.browR||0)),ang=f.browAng||0,cx=ex-lk[0]*2,cy=-32-raise*9;
  ln(x,[cx+side*11,cy-ang*7],[cx-side*11,cy+ang*7],6)}
 const mx=fx+lk[0]*3,m=f.mouth||'smile',o=f.open||0;
 if(m=='smile'){x.beginPath();x.arc(mx,12,17,.22*Math.PI,.78*Math.PI);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
 else if(m=='grin'||m=='bigGrin'){const w=m=='grin'?20:25,d=m=='grin'?22:32+o*6;const sh=()=>{x.beginPath();x.moveTo(mx-w,18);x.quadraticCurveTo(mx,22,mx+w,18);x.quadraticCurveTo(mx+w*.9,18+d,mx,18+d);x.quadraticCurveTo(mx-w*.9,18+d,mx-w,18);x.closePath()};
  sh();x.fillStyle='#5B1E2B';x.fill();x.save();sh();x.clip();x.fillStyle='#fff';x.fillRect(mx-w,14,w*2,9);ell(x,mx,18+d,w*.55,d*.38);x.fillStyle='#F0727E';x.fill();x.restore();sh();fs(x,null,5)}
 else if(m=='o'){ell(x,mx,29,6+o*5,8+o*6);fs(x,'#5B1E2B',5)}
 else if(m=='pucker'){ell(x,mx+4,28,5,5);fs(x,null,4.5)}
 else if(m=='wide'){ell(x,mx,30,14,18+o*3);fs(x,'#5B1E2B',5);x.save();ell(x,mx,30,14,18);x.clip();ell(x,mx,44,9,6);x.fillStyle='#F0727E';x.fill();x.restore()}
 else if(m=='flat'){ln(x,[mx-13,29],[mx+13,29],5.5)}
 else if(m=='frown'){x.beginPath();x.arc(mx,46,16,1.22*Math.PI,1.78*Math.PI);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
 else if(m=='smirk'){x.beginPath();x.moveTo(mx-15,27);x.quadraticCurveTo(mx+4,34,mx+17,20);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
 else if(m=='wavy'){x.beginPath();x.moveTo(mx-17,29);for(let i=1;i<=6;i++)x.lineTo(mx-17+i*34/6,29+(i%2?-4:4));x.lineWidth=5;x.strokeStyle=INK;x.stroke()}
 else if(m=='teeth'){rr(x,mx-22,17,44,21,8);fs(x,'#fff',5);ln(x,[mx-20,27.5],[mx+20,27.5],3);for(const q of [-11,0,11])ln(x,[mx+q,18],[mx+q,37],3)}
 if(f.sweat){const a=clamp(f.sweat);x.globalAlpha=a;drop(x,fx+50,-26+frac(t*.7)*10,8);x.globalAlpha=1}
 if(f.blush){x.fillStyle='rgba(255,110,130,.35)';ell(x,mx-34,12,11,6);x.fill();ell(x,mx+34,12,11,6);x.fill()}}

// ---------------- the room ----------------
function room(x,t){
 x.fillStyle='#E4E9F0';x.fillRect(-500,-500,2100,800);
 for(const X of [180,540,900]){x.beginPath();x.moveTo(X-70,300);x.lineTo(X-46,268);x.lineTo(X+46,268);x.lineTo(X+70,300);x.closePath();fs(x,'#FFFFFF',5);ell(x,X,300,58,9);x.fillStyle='rgba(255,246,200,.9)';x.fill()}
 const g=x.createLinearGradient(0,300,0,1340);g.addColorStop(0,'#FFF3DA');g.addColorStop(1,'#FCE3BE');x.fillStyle=g;x.fillRect(-500,300,2100,1040);ln(x,[-500,300],[1600,300],6);
 x.fillStyle='#FF8C42';x.fillRect(-500,1236,2100,34);ln(x,[-500,1236],[1600,1236],4);ln(x,[-500,1270],[1600,1270],4);
 // window with a sunny sky
 x.save();x.translate(0,120);rr(x,322,462,296,266,10);fs(x,'#FFFFFF',6);rr(x,338,478,264,234,4);const sk=x.createLinearGradient(0,478,0,712);sk.addColorStop(0,'#3A9BE8');sk.addColorStop(1,'#BFE8FB');x.fillStyle=sk;x.fill();
 x.save();rr(x,338,478,264,234,4);x.clip();ell(x,532,548,40,40);fs(x,'#FFD739',5,'#F0A51C');x.save();x.translate(532,548);x.rotate(t*.15);x.fillStyle='rgba(255,226,110,.6)';for(let i=0;i<10;i++){x.rotate(TAU/10);x.beginPath();x.moveTo(-8,-50);x.lineTo(8,-50);x.lineTo(0,-78);x.closePath();x.fill()}x.restore();
 x.fillStyle='#fff';for(const [cx,cy,k] of [[400+((t*6)%300),640,.8],[560+((t*4)%260)-130,690,.6]]){ell(x,cx,cy,40*k,18*k);x.fill();ell(x,cx-26*k,cy+4,22*k,14*k);x.fill();ell(x,cx+24*k,cy-6,26*k,18*k);x.fill()}
 x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.moveTo(380,478);x.lineTo(430,478);x.lineTo(338,640);x.lineTo(338,560);x.closePath();x.fill();x.restore();
 ln(x,[470,478],[470,712],6);ln(x,[338,595],[602,595],6);rr(x,322,722,296,16,5);fs(x,'#FFFFFF',5);x.restore();
 // banner
 rr(x,236,456,520,94,16);fs(x,'#2A2D3A',6);txt(x,'IRON GYM',496,505,66,'#FFD23F');
 for(const X of [268,724]){ln(x,[X-14,503],[X+14,503],7,'#FFD23F');rr(x,X-22,489,8,28,2);fs(x,'#FFD23F',0);rr(x,X+14,489,8,28,2);fs(x,'#FFD23F',0)}
 // exit sign
 rr(x,62,600,170,66,10);fs(x,'#2FA35A',6);txt(x,'EXIT',126,634,38,'#FFFFFF');arrow(x,204,634,-1,21,'#FFFFFF');
 // clock, peak hours, house rule poster
 clock(x,900,506,t);rr(x,400,878,184,50,10);fs(x,'#E5483B',5);txt(x,'PEAK HOURS',492,904,28,'#FFFFFF');
 rr(x,400,944,184,220,10);fs(x,'#FFFFFF',5);rr(x,410,954,164,200,6);fs(x,null,4,'#E5483B');
 txt(x,'PLEASE',492,988,28,INK);txt(x,"DON'T HOG",492,1032,30,'#E5483B');txt(x,'THE',492,1072,25,INK);txt(x,'EQUIPMENT',492,1112,27,INK);
 // mirror and dumbbell rack
 rr(x,636,576,428,720,12);fs(x,'#C9D3DE',7);rr(x,652,592,396,688,6);const mg=x.createLinearGradient(652,0,1048,0);mg.addColorStop(0,'#E6F6FF');mg.addColorStop(1,'#B9DDF3');x.fillStyle=mg;x.fill();
 x.save();rr(x,652,592,396,688,6);x.clip();x.fillStyle='rgba(255,255,255,.55)';for(const [a,w] of [[700,60],[790,22],[930,50]]){x.beginPath();x.moveTo(a,592);x.lineTo(a+w,592);x.lineTo(a+w-260,1280);x.lineTo(a-260,1280);x.closePath();x.fill()}x.restore();
 for(const y of [1302,1366]){rr(x,646,y,412,16,5);fs(x,'#5A6170',5)}for(const X of [660,1040]){rr(x,X-6,1302,14,128,4);fs(x,'#5A6170',5)}
 for(let i=0;i<6;i++){const X=690+i*64;dumbbell(x,X,1288,.8+i*.04);dumbbell(x,X,1352,1+i*.05)}
 // floor
 x.fillStyle='#F4D7B0';x.fillRect(-500,1326,2100,22);ln(x,[-500,1326],[1600,1326],4);
 const fg=x.createLinearGradient(0,1348,0,1960);fg.addColorStop(0,'#E0A466');fg.addColorStop(1,'#CF8C50');x.fillStyle=fg;x.fillRect(-500,1348,2100,1200);
 x.strokeStyle='rgba(120,70,30,.28)';x.lineWidth=3;x.beginPath();for(let i=0,y=1348;y<2400;i++,y+=34+i*6){x.moveTo(-500,y);x.lineTo(1600,y);for(let X=-460+(i%2)*90;X<1600;X+=180){x.moveTo(X,y);x.lineTo(X,y+34+i*6)}}x.stroke();ln(x,[-500,1348],[1600,1348],4);
 rr(x,404,1694,516,78,18);fs(x,'#4A4F5A',5);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(420,1700,484,12)}
function arrow(x,X,Y,dir,s,col){x.save();x.translate(X,Y);x.scale(dir,1);x.beginPath();x.moveTo(s*1.2,0);x.lineTo(s*.1,-s*.9);x.lineTo(s*.1,-s*.38);x.lineTo(-s*1.1,-s*.38);x.lineTo(-s*1.1,s*.38);x.lineTo(s*.1,s*.38);x.lineTo(s*.1,s*.9);x.closePath();x.fillStyle=col;x.fill();x.restore()}
function dumbbell(x,X,Y,k){const w=22*k;ln(x,[X-w,Y],[X+w,Y],6,'#3B3F4A');for(const d of [-1,1]){rr(x,X+d*w-(d>0?0:12*k),Y-13*k,12*k,26*k,3);fs(x,'#3B3F4A',3)}}
function clock(x,X,Y,t){const mins=45*ease(seg(t,8.35,9.25))+(t>9.6?(t-9.6)*.13:0);ell(x,X,Y,58,58);fs(x,'#FFFFFF',6);
 for(let i=0;i<12;i++){const a=i*TAU/12;ln(x,[X+Math.cos(a)*44,Y+Math.sin(a)*44],[X+Math.cos(a)*50,Y+Math.sin(a)*50],i%3?3:5)}
 const ma=-Math.PI/2+mins/60*TAU,ha=-Math.PI/2+(6+mins/60)/12*TAU;ln(x,[X,Y],[X+Math.cos(ha)*26,Y+Math.sin(ha)*26],7);ln(x,[X,Y],[X+Math.cos(ma)*40,Y+Math.sin(ma)*40],5,'#E5483B');ell(x,X,Y,6,6);x.fillStyle=INK;x.fill()}
function treadmill(x,t,run){x.save();x.translate(20,0);ln(x,[312,1392],[330,1150],18);ln(x,[312,1392],[330,1150],8,'#9AA5B1');
 rr(x,268,1098,104,64,10);fs(x,'#3B3F4A',5);rr(x,280,1108,80,32,5);fs(x,'#7CF0B0',3);txt(x,'0.5',320,1125,24,'#1F5E3D');
 ln(x,[300,1160],[226,1238],9);ln(x,[226,1238],[150,1238],9);ln(x,[300,1160],[226,1238],4,'#9AA5B1');ln(x,[226,1238],[150,1238],4,'#9AA5B1');
 rr(x,36,1388,310,40,16);fs(x,'#3B3F4A',5);rr(x,48,1384,286,12,6);fs(x,'#22252C',3);
 x.save();rr(x,48,1384,286,12,6);x.clip();x.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<9;k++){const X=48+frac(k/9-t*run*.9)*300;x.fillRect(X,1387,12,6)}x.restore();
 ell(x,58,1408,10,10);fs(x,'#9AA5B1',3);ell(x,324,1408,10,10);fs(x,'#9AA5B1',3);x.restore()}
function rackPost(x){rr(x,648,1400,20,330,5);fs(x,'#4A4F5A',5);rr(x,618,1718,82,14,5);fs(x,'#4A4F5A',5);
 x.beginPath();x.moveTo(652,1496);x.lineTo(612,1496);x.lineTo(604,1470);x.lineWidth=12;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();x.lineWidth=5;x.strokeStyle='#9AA5B1';x.stroke()}
function bench(x){for(const X of [500,808]){rr(x,X-8,1660,16,72,4);fs(x,'#3B3F4A',4)}rr(x,478,1670,350,14,5);fs(x,'#3B3F4A',4);
 rr(x,462,1640,384,32,14);fs(x,'#3D4A6B',5.5);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(476,1646,356,7)}
const TREE=940;
function plateTree(x,giantOn){rr(x,TREE-9,1462,18,268,5);fs(x,'#4A4F5A',5);ell(x,TREE,1730,58,10);fs(x,'#4A4F5A',4);
 for(const [dx,dy] of [[8,-6],[0,0]])plate(x,[TREE+dx,1508+dy],38,'#2F6FD6','10',0);ln(x,[TREE,1630],[TREE+29,1630],8);
 if(giantOn)plate(x,[TREE,1630],92,'#E5483B','100',0)}
function plate(x,C,r,col,label,a){x.save();x.translate(C[0],C[1]);x.rotate(a);ell(x,0,0,r,r);fs(x,col,6);ell(x,0,0,r*.78,r*.78);fs(x,shade(col,.12),3);
 if(label){x.fillStyle='#FFFFFF';x.font=`${Math.round(r*.46)}px Pop, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(label,0,-r*.36);if(r>60){x.font=`${Math.round(r*.22)}px Pop, sans-serif`;x.fillText('KG',0,r*.44)}}
 ell(x,0,0,r*.2,r*.2);fs(x,'#C7CED8',4);x.restore()}
function easel(x,C,legs){const bw=240,bh=210,top=C[1]-bh/2,bot=C[1]+bh/2;
 for(const [a,b] of [[[C[0]-70,bot-12],[C[0]-98,bot+legs]],[[C[0]+70,bot-12],[C[0]+98,bot+legs]]]){ln(x,a,b,15);ln(x,a,b,7,'#B07A48')}
 rr(x,C[0]-bw/2,top,bw,bh,12);fs(x,'#FFFDF5',6);rr(x,C[0]-bw/2+10,top+10,bw-20,bh-20,7);fs(x,null,4,'#33B864');
 txt(x,'FREE',C[0],top+44,40,'#E5483B');txt(x,'PROTEIN',C[0],top+92,42,INK);txt(x,'SHAKES',C[0],top+138,42,INK);arrow(x,C[0],top+178,-1,24,'#33B864')}
function phone(x,P,a,front,cracked){x.save();x.translate(P[0],P[1]);x.rotate(a);rr(x,-13,-22,26,44,6);fs(x,'#2A2D3A',4);
 if(front){rr(x,-9,-17,18,32,3);x.fillStyle='#7FD3FF';x.fill();if(cracked){ln(x,[-8,-12],[2,-2],2,'#fff');ln(x,[2,-2],[-4,6],2,'#fff');ln(x,[2,-2],[8,10],2,'#fff')}}else{ell(x,-5,-14,3.5,3.5);x.fillStyle='#9AA5B1';x.fill()}x.restore()}
function shadow(x,X,Y,s){ell(x,X+6,Y+4,56*s,10*s);x.fillStyle='rgba(90,55,25,.22)';x.fill()}

// ---------------- the bar and the giant plate ----------------
function barAt(t){if(t<37.8)return HOOK.slice();
 let X=kf(t,[[37.8,620],[38.2,BARX],[47.2,BARX],[47.7,700]]),Y;
 if(t<40.0)Y=kf(t,[[37.8,1480],[38.2,1458],[38.4,1458],[38.9,CHEST],[39.5,1458],[40.0,1458]]);
 else if(t<40.45){const u=seg(t,40.0,40.45);Y=lerp(1458,CHEST,u*u)}
 else if(t<47.2){const push=t<43||t>44.3&&t<46.6?1:.3;Y=CHEST-Math.abs(Math.sin(t*8.5))*4*push}
 else Y=kf(t,[[47.2,CHEST],[47.7,1330]])+(t>47.7?Math.sin((t-47.7)*2.6)*3:0);
 return [X,Y]}
function giantAt(t){if(t<33.25)return {c:[TREE,1630],a:0,tree:true};
 if(t<33.7){const u=ease(seg(t,33.25,33.7));return {c:[lerp(TREE,865,u),lerp(1630,1638,u)-26*Math.sin(u*Math.PI)],a:0}}
 if(t<35.0){const X=865-225*ramp(t,33.7,35.0,.18);return {c:[X,1638],a:-(865-X)/92}}
 if(t<35.6){const u=ease(seg(t,35.0,35.6));return {c:[lerp(640,HOOK[0],u),lerp(1638,HOOK[1],u)-18*Math.sin(u*Math.PI)],a:lerp(-225/92,-TAU,u)}}
 return {on:true}}
function drawBar(x,t){const B=barAt(t);plate(x,B,62,'#2F6FD6','20',0);if(t>=35.6)plate(x,B,92,'#E5483B','100',0);ell(x,B[0],B[1],13,13);fs(x,'#C7CED8',5);return B}

// ---------------- the cast ----------------
const HW=[walker({x0:-150,x1:380,t0:.2,t1:3.0,n:7}),walker({x0:380,x1:-170,t0:16.3,t1:18.6,n:6,lift:44,g:15}),
 walker({x0:-170,x1:365,t0:19.8,t1:22.0,n:8}),
 walker({x0:365,x1:968,t0:31.6,t1:33.1,n:6}),walker({x0:968,x1:LX,t0:33.7,t1:35.0,n:5,lift:22})];
const MW=[walker({x0:770,x1:-260,t0:27.35,t1:29.2,n:7,lift:58,bob:12,s:MS,g:20}),walker({x0:-260,x1:870,t0:44.4,t1:46.8,n:8,s:MS})];
const TW=walker({x0:200,x1:-200,t0:26.7,t1:27.9,n:5,fy:TRD,lift:44,bob:9});
const SW=walker({x0:950,x1:-220,t0:26.1,t1:27.95,n:7,fy:FLB,lift:46,bob:9});
const EZX=195,EZY=1530;
// the sign: carried at the hero's left side (its right edge in his hands), then set down there
function signAt(t,hx){const u=ease(seg(t,22.0,22.4)),c0=[hx-170,FLF-218+Math.sin(t*9)*3*(1-seg(t,21.7,22.0))];return {c:[lerp(c0[0],EZX,u),lerp(c0[1],EZY,u)],legs:lerp(8,95,u)}}
function signGrip(t,hx){const c=signAt(t,hx).c;return [c[0]+114-hx,c[1]-40-FLF,c[0]+118-hx,c[1]+50-FLF]}
const REST=[-50,-124,50,-124], CARRY=[-56,-258,-52,-168], CLAW=[-40,-212,40,-214], RUB=[-14,-216,14,-214];
const setH=(p,A)=>{p.hands={l:[A[0],A[1]],r:[A[2],A[3]]}};
const rub=t=>[-14+Math.sin(t*15)*9,-216+Math.cos(t*15)*3,14-Math.sin(t*15)*9,-214-Math.cos(t*15)*3];

function hero(t){const w=walkAt(HW,t),p={id:'hero',x:w.cx,y:FLF,s:CS,col:COL.H,feet:{l:w.l,r:w.r},bob:w.bob,kneeDir:w.moving?w.dir:0,turn:0,f:{},finger:{}};
 if(!w.moving)p.bob=Math.sin(t*2.6)*1.4;
 const walkA=[-50+w.sw*24,-124,50-w.sw*24,-124];let A=walkA;
 if(t<3.0){p.turn=.6;p.f={eyes:'happy',mouth:'pucker',brow:.4}}
 else if(t<6.2){p.turn=.7;A=kv(t,[[3.2,REST],[3.45,[-50,-124,80,-206]],[4.9,[-50,-124,80,-206]],[5.15,REST]]);
  p.f=t<4.95?{look:[1,-.1],mouth:'smile',brow:.7}:t<5.4?{look:[1,-.1],mouth:'o',brow:.3}:{look:[1,0],eyes:'half',mouth:'flat'}}
 else if(t<8.35){p.turn=.6;A=kv(t,[[6.2,REST],[6.5,[36,-196,-38,-208]]]);
  if(t>6.6){const tap=Math.max(0,Math.sin((t-6.6)*15));p.feet.r=[w.r[0]+6,FLF-14*tap]}
  p.f={look:[1,0],eyes:'half',mouth:'flat',browAng:.35}}
 else if(t<15.4){const k=ease(seg(t,8.35,9.2)),sit=[-82,-126,16,-262];
  p.y=lerp(FLF,FLF+138,k);p.feet={l:[lerp(w.l[0],w.cx-62,k),FLF],r:[lerp(w.r[0],w.cx+62,k),FLF]};p.turn=lerp(.6,.25,k);
  A=kv(t,[[8.35,[36,-196,-38,-208]],[9.2,sit],[14.3,sit],[14.6,RUB]]);if(t>14.6)A=mixA(RUB,rub(t),ease(seg(t,14.6,14.8)));
  if(t<13.6){const lk=t>11.8&&t<12.5?[-1,-.2]:t>12.5&&t<13.2?[1,-.6]:[.6,-.1];p.f={look:lk,eyes:'half',mouth:'flat',blink:blinkAt(t,[10.4,13.3])}}
  else if(t<13.9)p.f={eyes:'wide',mouth:'o',open:.4,brow:1.2,look:[0,-.4]};
  else p.f={look:[.5,0],mouth:'smirk',browAng:.5,brow:.2}}
 else if(t<16.3){const k=ease(seg(t,15.4,16.2));p.y=lerp(FLF+138,FLF,k);p.feet={l:[lerp(w.cx-62,w.l[0],k),FLF],r:[lerp(w.cx+62,w.r[0],k),FLF]};p.turn=lerp(.25,-.5,k);
  A=mixA(mixA(RUB,rub(t),1-ease(seg(t,15.4,15.6))),CLAW,ease(seg(t,15.55,16.2)));p.f={look:[-.6,0],mouth:'smirk',browAng:.5}}
 else if(t<19.8){p.turn=-.6;p.dy=16*ease(seg(t,16.25,16.45));const wg=Math.sin(t*20)*4;A=mixA([-40+wg,-212,40-wg,-214],CARRY,ease(seg(t,18.7,19.7)));
  p.f={look:[-1,0],eyes:'half',mouth:'smirk',browAng:.45}}
 else if(t<22.6){p.turn=t<22.0?.5:lerp(.5,-.2,ease(seg(t,22.0,22.3)));const rel=ease(seg(t,22.45,22.6));p.dy=16*(1-ease(seg(t,19.8,20.1)));
  A=mixA(signGrip(Math.min(t,22.45),w.cx),REST,rel);p.f=t<22.0?{look:[.6,0],mouth:'smirk',eyes:'happy',brow:.3}:{look:[-.8,.4],mouth:'smirk',eyes:'happy',brow:.3}}
 else if(t<31.6){
  p.turn=t<24.2?0:t<30?lerp(0,-.3,ease(seg(t,24.2,24.5))):lerp(-.3,0,ease(seg(t,30,30.3)));
  if(t>23.4){const R=kv(t,[[23.45,[50,-124]],[23.7,[12,-278]],[24.2,[12,-278]],[24.45,[50,-124]]]),L=kv(t,[[24.2,[-50,-124]],[24.5,[-134,-236]],[29.7,[-134,-236]],[30.05,[-50,-124]]]);A=[L[0],L[1],R[0],R[1]];
   if(t>30.05)A=kv(t,[[30.05,REST],[30.25,[-8,-206,8,-206]],[30.4,[-40,-196,40,-196]],[30.55,[-8,-206,8,-206]],[30.7,[-40,-196,40,-196]],[30.85,[-8,-206,8,-206]],[31.15,REST]])}
  if(t>24.35&&t<29.8)p.finger.l=Math.PI+.12;
  p.lean=-.14*seg2(t,28.15,28.35,28.5,28.8);
  p.f=t<23.6?{mouth:'smile'}:t<24.2?{eyes:'closed',mouth:'flat',brow:.2}:t<25?{look:[-1,0],mouth:'grin',browAng:.3}:t<27.3?{look:[1,-.3],mouth:'grin',eyes:'happy'}:t<29.6?{eyes:'wide',mouth:'o',open:.5,look:[-.6,0],brow:1}:{eyes:'happy',mouth:'bigGrin',brow:.5}}
 else if(t<33.1){p.turn=.7;p.f={look:[1,0],mouth:'grin',browAng:.3}}
 else if(t<35.85){const G=giantAt(t),c=G.on?HOOK:G.c,h1=toRig(p,[c[0]+46,c[1]-60]),h2=toRig(p,[c[0]+72,c[1]-34]);p.turn=-.6;p.dy=14*seg2(t,33.1,33.3,34.9,35.1);
  A=mixA(mixA(walkA,[h1[0],h1[1],h2[0],h2[1]],ease(seg(t,33.1,33.28))),REST,ease(seg(t,35.6,35.85)));
  p.f=t<33.7?{look:[-1,.2],mouth:'teeth',eyes:'squeeze'}:t<35?{look:[-1,.2],mouth:'grin'}:t<35.6?{eyes:'squeeze',mouth:'teeth'}:{eyes:'happy',mouth:'grin'};p.red=.3*seg2(t,35,35.2,35.5,35.8)}
 else{ // the bench
  const sitK=ease(seg(t,36.0,36.45)),lieK=ease(seg(t,36.45,37.25)),w0=HW[4].at(35.1);
  p.x=LX;p.turn=lerp(-.6,0,ease(seg(t,35.6,36.0)));p.kneeDir=1;
  p.y=lerp(lerp(FLF,BENCH+150,sitK),PIVY+150,lieK);p.rot=-Math.PI/2*lieK;p.shX=lerp(31,8,lieK);
  const kick=(t>40.6&&t<43)||(t>44.4&&t<46.8)?(t<43?26:12):0;
  p.feet={l:[lerp(lerp(w0.l[0],722,sitK),815,lieK),FLF-kick*Math.max(0,Math.sin(t*14))-40*Math.sin(Math.PI*lieK)],r:[lerp(lerp(w0.r[0],775,sitK),790,lieK),FLF-kick*Math.max(0,Math.sin(t*14+Math.PI))]};
  if(lieK>.5)p.elbow={l:1,r:1};
  if(t<37.25)A=REST;
  else{const B=barAt(t),g=ease(seg(t,37.25,37.7)),rel=ease(seg(t,47.15,47.45)),chest=[[655,1548],[690,1550]];
   let L=[B[0]-5,B[1]],R=[B[0]+5,B[1]];const r0L=r2w(p,[REST[0],REST[1]]),r0R=r2w(p,[REST[2],REST[3]]);
   L=mixA(mixA(r0L,L,g),chest[0],rel);R=mixA(mixA(r0R,R,g),chest[1],rel);
   const up=ease(seg(t,47.9,48.2));R=mixA(R,[728,1492],up);if(up>.6)p.finger.r=0;
   const l=w2r(p,L),r=w2r(p,R);A=[l[0],l[1],r[0],r[1]]}
  p.red=kf(t,[[38.9,0],[39.3,.35],[39.5,0],[40.45,0],[41.5,.7],[46.9,.75],[47.6,.2],[49,.1]]);
  if(t<37.25)p.f={look:[0,0],mouth:'grin',browAng:.3};
  else if(t<37.8)p.f={mouth:'smirk',browAng:.5};
  else if(t<38.4)p.f={eyes:'squeeze',mouth:'teeth'};
  else if(t<38.9)p.f={mouth:'o',look:[1,0]};
  else if(t<39.5)p.f={eyes:'squeeze',mouth:'teeth'};
  else if(t<40.0)p.f={eyes:'happy',mouth:'bigGrin',brow:.6};
  else if(t<40.45)p.f={eyes:'wide',mouth:'o',open:.6,brow:1.2,look:[1,0]};
  else if(t<45.4){const lk=t>41.7&&t<42.2?[0,-1]:t>42.2&&t<42.7?[0,1]:[.6,0];p.f=t>41.7&&t<43?{eyes:'wide',look:lk,mouth:'wavy',brow:1,sweat:1}:{eyes:'squeeze',mouth:'wavy',brow:.3,browAng:.4,sweat:1}}
  else if(t<46.4)p.f={eyes:'wide',look:[0,-1],mouth:'smile',brow:1,sweat:1};
  else if(t<47.2)p.f={eyes:'wide',look:[.7,.6],mouth:'o',brow:1,sweat:1};
  else if(t<47.9)p.f={eyes:'wide',look:[.8,.6],mouth:'o',open:.5,brow:1.1};
  else p.f={look:[.3,.4],mouth:'teeth',brow:.6,browAng:-.3,sweat:seg(t,48,48.3)}}
 setH(p,A);p.f.turn=p.f.turn??p.turn;return p}

function muscle(t){let p,A;
 if(t<27.35){const sitY=BENCH+150*MS,k=ease(seg(t,26.95,27.35)),w0=MW[0].at(27.35);
  p={x:770,y:lerp(sitY,FLF,k),feet:(()=>{const kl=ease(seg(t,26.95,27.15)),kr=ease(seg(t,27.13,27.35));return {l:[lerp(712,w0.l[0],kl),FLF-26*Math.sin(Math.PI*kl)],r:[lerp(828,w0.r[0],kr),FLF-26*Math.sin(Math.PI*kr)]}})(),kneeDir:0,bob:Math.sin(t*2.2)*1.5*(1-k),turn:-.15};
  const scroll=Math.sin(t*7)*3*(t%3<1.6?1:0),PH=[-20,-206,16,-200+scroll];
  A=kv(t,[[4.85,PH],[5.1,[-20,-206,94,-318]],[6.4,[-20,-206,94,-318]],[6.65,PH]]);if(t>6.65)A=PH;
  if(t>25.3)A=mixA(PH,[-80,-240,80,-240],ease(seg(t,25.3,25.5)));
  if(t>26.95)A=mixA([-80,-240,80,-240],[-54,-168,54,-168],k);
  p.finger=t>5.0&&t<6.5?{r:-Math.PI/2}:{};
  if(t>10.8&&t<11.7)p.dy=Math.abs(Math.sin(t*28))*-4;
  p.f=t<10.8?{look:[-.25,.9],eyes:'half',mouth:'flat'}:t<11.7?{eyes:'happy',mouth:'bigGrin',open:.4}:t<24.9?{look:[-.25,.9],eyes:'half',mouth:'flat'}:t<26.95?{look:[-1,-.2],eyes:'wide',mouth:'o',open:.6,brow:1.2}:{eyes:'wide',mouth:'bigGrin',open:.6,look:[-1,0],brow:1}}
 else{const w=walkAt(MW,t),back=t>44;p={x:w.cx,y:FLF,feet:{l:w.l,r:w.r},bob:w.bob,kneeDir:w.moving?w.dir:0,finger:{}};
  if(!back){p.turn=-.7;p.lean=-.15*ease(seg(t,27.35,27.55));A=[-54-w.sw*22,-168+w.sw*16,54-w.sw*22,-168-w.sw*16];p.f={eyes:'wide',mouth:'bigGrin',open:.6,look:[-1,0],brow:1}}
  else if(t<46.8){p.turn=.7;A=[-52+w.sw*26,-126,52-w.sw*26,-126];p.f={look:[1,0],mouth:'frown',browAng:.7}}
  else{p.turn=lerp(.7,-.3,ease(seg(t,46.8,47.05)));if(!w.moving)p.bob=Math.sin(t*2.2)*1.4;
   const B=barAt(t),tip=toRig({x:p.x,y:p.y,s:MS},[B[0]+27,B[1]+13]);p.lean=-.36*ease(seg(t,46.8,47.1))*(1-ease(seg(t,47.2,47.7)));
   let L=kv(t,[[46.8,[-52,-126]],[47.15,tip]]);if(t>47.15)L=tip;
   const R=kv(t,[[46.8,[52,-126]],[47.1,[60,-170]]]);A=[L[0],L[1],R[0],R[1]];
   if(t>46.95)p.finger.l=-2.4;
   if(t>48.6)p.turn=lerp(-.3,0,ease(seg(t,48.6,48.9)));
   p.f=t<47.7?{look:[-.8,.6],eyes:'half',mouth:'flat',browL:.9}:t<48.6?{look:[-.9,-.1],eyes:'half',mouth:'smirk'}:{look:[0,0],eyes:'half',mouth:'flat',browR:.9,blink:blinkAt(t,[49.3])}}}
 Object.assign(p,{id:'muscle',s:MS,col:COL.M,bulk:1.3,lw:13,acc:'band'});setH(p,A);p.f.turn=p.f.turn??p.turn;return p}

function lady(t){let p,A;const PH=[-16,-204,14,-200+Math.sin(t*16)*2];
 if(t<26.7){const g=tread(t,200,TRD);p={x:200,y:TRD,feet:{l:g.l,r:g.r},bob:g.bob,kneeDir:1,noSkate:true,turn:t<25.25?.5:-.3};A=PH;
  p.f=t<25.25?{look:[.2,.9],mouth:'smile'}:{look:[-1,-.1],eyes:'wide',mouth:'o',open:.5,brow:1.1}}
 else{const w=TW.at(t);p={x:w.cx,y:TRD,feet:{l:w.l,r:w.r},bob:w.bob,kneeDir:w.moving?w.dir:0,turn:-.7};
  A=mixA(PH,[-50-w.sw*26,-170+w.sw*20,50-w.sw*26,-170-w.sw*20],ease(seg(t,26.7,26.95)));p.lean=-.12;p.f={eyes:'wide',mouth:'bigGrin',open:.4,look:[-1,0]}}
 Object.assign(p,{id:'lady',s:CS,col:COL.T,acc:'pony'});setH(p,A);p.f.turn=p.f.turn??p.turn;return p}

const SP=[[-80,-292],[-52,-164],[-38,-342]];      // flex, hand on hip, peace sign
function selfiePose(t){const per=1.9,i=Math.floor(t/per),u=frac(t/per),a=SP[i%3],b=SP[(i+1)%3],k=ease(seg(u,.8,1));return {h:[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],idx:(k>.5?i+1:i)%3,flash:i>0&&u<.08}}
function selfie(t){let p,A;const w=SW.at(t);p={x:w.cx,y:FLB,feet:{l:w.l,r:w.r},bob:w.bob,kneeDir:w.moving?w.dir:0};
 if(t<26.1){const P=selfiePose(Math.min(t,24.9)),ph=[66,-322+Math.sin(t*3)*3];p.bob=Math.sin(t*2.4)*1.4;p.turn=-.2;
  A=[P.h[0],P.h[1],ph[0],ph[1]];if(t>25.65)A=mixA(A,[-70,-226,66,-300],ease(seg(t,25.65,25.85)));
  if(P.idx==2&&t<25.65)p.peace='l';
  p.f=t<25.65?{look:[.5,-.4],eyes:'half',mouth:'pucker',brow:.4}:{look:[-1,-.1],eyes:'wide',mouth:'o',open:.6,brow:1.2}}
 else{p.turn=-.7;p.lean=-.12;A=mixA([-70,-226,66,-300],[-50-w.sw*18,-170+w.sw*14,50-w.sw*18,-170-w.sw*14],ease(seg(t,26.1,26.3)));p.f={eyes:'wide',mouth:'bigGrin',open:.5,look:[-1,0]}}
 Object.assign(p,{id:'selfie',s:CS,col:COL.S,acc:'cap'});setH(p,A);p.f.turn=p.f.turn??p.turn;return p}

// ---------------- effects ----------------
function bubble(x,X,Y,s,k,o={}){if(k<=0)return;const size=o.size||44;x.save();x.font=`${size}px Pop, sans-serif`;const w=x.measureText(s).width+size*1.1,h=size*1.65;
 const sc=k<1?ease(k)*(1+.18*Math.sin(k*Math.PI)):1;x.translate(X,Y);x.scale(sc,sc);const tl=o.tail||[-w*.22,h*.95];
 const body=()=>{x.beginPath();x.roundRect(-w/2,-h/2,w,h,h*.46)};body();x.fillStyle='#fff';x.fill();x.lineWidth=5;x.strokeStyle=INK;x.stroke();
 x.beginPath();x.moveTo(tl[0]*.35-15,h/2-3);x.lineTo(tl[0],tl[1]);x.lineTo(tl[0]*.35+15,h/2-3);x.fillStyle='#fff';x.fill();x.stroke();x.fillRect(tl[0]*.35-12,h/2-7,24,8);
 txt(x,s,0,2,size,o.col||INK);x.restore()}
const pop=(t,a,b)=>Math.min(seg(t,a,a+.18),1-seg(t,b-.12,b));
function bang(x,X,Y,k,t){if(k<=0)return;const sc=k<1?ease(k)*(1+.3*Math.sin(k*Math.PI)):1;x.save();x.translate(X,Y+Math.sin(t*10)*3);x.scale(sc,sc);x.rotate(.1);txt(x,'!',0,0,120,'#FFE14D',INK,14);x.restore()}
function bulb(x,X,Y,k,t){if(k<=0)return;const sc=k<1?ease(k)*(1+.25*Math.sin(k*Math.PI)):1;x.save();x.translate(X,Y);x.scale(sc,sc);
 const g=x.createRadialGradient(0,0,20,0,0,130);g.addColorStop(0,'rgba(255,240,140,.85)');g.addColorStop(1,'rgba(255,240,140,0)');x.fillStyle=g;x.fillRect(-140,-140,280,280);
 x.save();x.rotate(t*.8);x.fillStyle='rgba(255,215,60,.85)';for(let i=0;i<10;i++){x.rotate(TAU/10);x.beginPath();x.moveTo(-6,-58);x.lineTo(6,-58);x.lineTo(0,-92);x.closePath();x.fill()}x.restore();
 x.beginPath();x.arc(0,-6,36,Math.PI*.8,Math.PI*2.2);x.lineTo(14,34);x.lineTo(-14,34);x.closePath();fs(x,'#FFE14D',5);
 x.beginPath();x.moveTo(-10,22);x.lineTo(-6,4);x.lineTo(0,14);x.lineTo(6,4);x.lineTo(10,22);x.lineWidth=3.5;x.strokeStyle='#E09B1C';x.stroke();
 rr(x,-16,34,32,22,5);fs(x,'#C7CED8',4.5);ln(x,[-14,42],[14,42],3);ln(x,[-14,49],[14,49],3);ell(x,-14,-18,7,11,-.5);x.fillStyle='rgba(255,255,255,.75)';x.fill();x.restore()}
function puff(x,X,Y,u,s=1){if(u<=0||u>=1)return;x.save();x.globalAlpha=(1-u)*.9;const r=(14+30*ease(u))*s;for(const [dx,dy,k] of [[0,0,1],[-r*.8,r*.2,.7],[r*.8,r*.25,.75]]){ell(x,X+dx+u*30*s,Y+dy-u*14,r*k,r*k*.8);fs(x,'#F3EEE6',3,'rgba(35,27,34,.5)')}x.restore()}
function note(x,X,Y,a){x.save();x.globalAlpha=a;x.translate(X,Y);x.rotate(-.2);ell(x,0,0,9,7,-.4);x.fillStyle=INK;x.fill();ln(x,[8,-2],[8,-36],4);x.beginPath();x.moveTo(8,-36);x.quadraticCurveTo(22,-30,20,-16);x.lineWidth=4;x.strokeStyle=INK;x.stroke();x.restore()}
function star(x,X,Y,r,a){x.save();x.globalAlpha=a;x.translate(X,Y);x.beginPath();for(let i=0;i<8;i++){const rr_=i%2?r*.32:r,an=i*Math.PI/4;x.lineTo(Math.cos(an)*rr_,Math.sin(an)*rr_)}x.closePath();fs(x,'#FFE14D',3);x.restore()}
function cobweb(x,hd,a){if(a<=0)return;x.save();x.globalAlpha=a;x.strokeStyle='rgba(120,128,140,.85)';x.lineWidth=2.5;
 // strands only leave the top and the left edge of the head, so none cross the face
 const S=[[hd[0]-48,hd[1]+6],[hd[0]-30,hd[1]-42],[hd[0]+18,hd[1]-50]],E=[[hd[0]-180,FLF-4],[hd[0]-120,hd[1]-200],[hd[0]+70,hd[1]-230]];
 x.beginPath();for(let k=0;k<3;k++){x.moveTo(S[k][0],S[k][1]);x.lineTo(E[k][0],E[k][1])}
 for(const u of [.3,.55,.8]){const P=S.map((s0,k)=>[lerp(s0[0],E[k][0],u),lerp(s0[1],E[k][1],u)]);x.moveTo(P[0][0],P[0][1]);
  for(let k=1;k<3;k++){const m=[(P[k-1][0]+P[k][0])/2,(P[k-1][1]+P[k][1])/2],q=[hd[0]-m[0],hd[1]-m[1]],L=Math.hypot(q[0],q[1])||1;x.quadraticCurveTo(m[0]+q[0]/L*12,m[1]+q[1]/L*12,P[k][0],P[k][1])}}x.stroke();
 const C=E[1],sp=[C[0]+2,C[1]+60+Math.sin(tNow*2)*6];ln(x,C,sp,1.5,'rgba(120,128,140,.9)');ell(x,sp[0],sp[1],7,7);x.fillStyle=INK;x.fill();for(const d of [-1,1])for(const q of [-3,2])ln(x,[sp[0],sp[1]+q],[sp[0]+d*11,sp[1]+q+4],1.6);x.restore()}
function steam(x,hd,t){for(let i=0;i<4;i++){const u=frac(t*2.2+i/4);puff(x,hd[0]+(i%2?36:-36)+Math.sin(u*6)*6,hd[1]-70-u*70,u,.55)}}
function speedLines(x,hd,dir,t){x.save();x.globalAlpha=.55;for(let i=0;i<3;i++){const y=hd[1]+60+i*70,X=hd[0]-dir*(70+((t*900+i*40)%60));ln(x,[X,y],[X-dir*120,y],5,'#FFFFFF');ln(x,[X,y],[X-dir*120,y],2,INK)}x.restore()}
function card(x,t){const k=seg(t,8.1,8.35),o=seg(t,9.35,9.6);if(k<=0||o>=1)return;const X=k<1?W*(1-ease(k)):-W*ease(o);
 x.save();x.setTransform(1,0,0,1,0,0);x.translate(X,0);x.fillStyle='#FFD23F';x.fillRect(0,0,W,H);x.fillStyle='rgba(255,140,66,.35)';for(let i=-6;i<14;i++){x.beginPath();x.moveTo(i*140,0);x.lineTo(i*140+70,0);x.lineTo(i*140-520,H);x.lineTo(i*140-590,H);x.closePath();x.fill()}
 txt(x,'45 MINUTES',W/2,900,110,'#FFFFFF',INK,16);txt(x,'LATER...',W/2,1040,110,'#FFFFFF',INK,16);x.restore()}

// ---------------- draw the frame ----------------
let tNow=0;
function drawWorld(x,t){tNow=t;room(x,t);treadmill(x,t,1);
 const HD={};
 // back row
 const T=lady(t);if(T.x>-120){const h=guy(x,T,t);HD.lady=h.head;phone(x,[(h.l[0]+h.r[0])/2,(h.l[1]+h.r[1])/2-6],.15,false)}
 const S=selfie(t);if(S.x>-120){shadow(x,S.x,FLB,1);const h=guy(x,S,t);HD.selfie=h.head;phone(x,[h.r[0]-4,h.r[1]-20],-.1,false);
  const P=selfiePose(t);if(t<25&&P.flash){x.save();x.globalAlpha=.85;star(x,h.r[0]-8,h.r[1]-30,46,.9);x.restore()}}
 // front: furniture behind the people
 rackPost(x);const G=giantAt(t);plateTree(x,!!G.tree);bench(x);
 const B=drawBar(x,t);
 if(!G.on&&!G.tree)plate(x,G.c,92,'#E5483B','100',G.a);
 // the phone the big guy drops
 if(t>25.3){const u=seg(t,25.3,25.62),b=seg(t,25.62,25.82),X=lerp(752,690,seg(t,25.3,25.82)),Y=u<1?lerp(1572,1720,u*u):1720-24*Math.sin(b*Math.PI);
  phone(x,[X,Y],u<1?u*5:b<1?5+b*3:Math.PI*2.5,true,t>34.37);if(t>34.37&&t<34.8)for(let i=0;i<3;i++)star(x,690+(i-1)*34,1690-i%2*20,14,1-seg(t,34.37,34.8))}
 if(t>18.6){const S=signAt(t,walkAt(HW,t).cx);easel(x,S.c,S.legs)}
 const Hh=hero(t);if(Hh.x>-130){if(!Hh.rot&&Hh.y==FLF)shadow(x,Hh.x,FLF,1);const h=guy(x,Hh,t);HD.hero=h.head;
}
 const M=muscle(t);if(M.x>-160){if(M.y==FLF)shadow(x,M.x,FLF,MS);const h=guy(x,M,t);HD.muscle=h.head;if(t<25.3)phone(x,[h.l[0]+23,h.l[1]-6],-.12,true)}
 // effects on top
 if(t>.4&&t<2.9&&HD.hero)for(let i=0;i<5;i++){const u=frac(t*1.1+i/5);note(x,HD.hero[0]+40+u*50+Math.sin(u*7+i)*10,HD.hero[1]+10-u*120,Math.sin(u*Math.PI)*.95)}
 if(HD.hero){bubble(x,HD.hero[0]+70,HD.hero[1]-150,'Using this?',pop(t,3.45,4.95),{tail:[-60,95]});
  bubble(x,HD.hero[0]+40,HD.hero[1]-150,'AHEM!',pop(t,23.62,24.5),{size:50,tail:[-40,95]});
  bubble(x,HD.hero[0]-30,HD.hero[1]-120,'help...',pop(t,42.6,43.7),{size:30,tail:[30,62]});
  cobweb(x,HD.hero,seg2(t,9.6,10.2,15.4,15.5));
  bulb(x,HD.hero[0]+6,HD.hero[1]-150,pop(t,13.72,15.3),t);
  if(t>39.55&&t<40.05)for(let i=0;i<3;i++)star(x,HD.hero[0]-70+i*60,HD.hero[1]-90-(i%2)*30,18+6*Math.sin(t*30+i),1-seg(t,39.85,40.05))}
 if(HD.muscle){bubble(x,HD.muscle[0],HD.muscle[1]-160,'1 MORE SET',pop(t,4.95,6.6),{tail:[-30,100]});
  bubble(x,Math.max(230,HD.muscle[0]+30),HD.muscle[1]-170,'NO SHAKES?!',pop(t,45.35,46.6),{size:46,col:'#E5483B',tail:[-40,100]});
  bang(x,HD.muscle[0]+10,HD.muscle[1]-130,pop(t,25.0,26.7),t);if(t>44.6&&t<46.4)steam(x,HD.muscle,t);
  if(t>27.4&&t<29.2)speedLines(x,HD.muscle,-1,t)}
 if(HD.lady){bang(x,HD.lady[0]+10,HD.lady[1]-120,pop(t,25.3,26.75),t);if(t>26.8&&t<27.9)speedLines(x,HD.lady,-1,t)}
 if(HD.selfie){bang(x,HD.selfie[0]+10,HD.selfie[1]-120,pop(t,25.65,26.35),t);if(t>26.25&&t<27.95)speedLines(x,HD.selfie,-1,t)}
 for(const [W_,fy,s] of [[MW[0],FLF,MS],[TW,TRD,1],[SW,FLB,1]])for(const pt of W_.plants){const u=(t-pt)/.5;if(u>0&&u<1)puff(x,W_.at(pt).cx+30*s,fy-10,u,s)}
 // the clang
 if(t>40.45&&t<41.1){const k=seg(t,40.45,40.6);x.save();x.translate(B[0]+30,B[1]-20);x.globalAlpha=1-seg(t,40.85,41.1);for(let i=0;i<10;i++){const a=i*TAU/10;ln(x,[Math.cos(a)*40,Math.sin(a)*40],[Math.cos(a)*(40+60*k),Math.sin(a)*(40+60*k)],6,'#FFE14D')}
  x.rotate(-.15);x.scale(.6+.4*ease(k),.6+.4*ease(k));txt(x,'CLANG!',110,-80,64,'#FFE14D',INK,12);x.restore()}}

const CAPTION=['pov: the gym is full but you','have a 200 iq plan'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.16)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F9E0}',56+w2+16,178+78-2);x.restore()}

const B0=[540,1080,1.1],CK=[[13.55,B0],[13.95,[410,1310,1.5]],[15.55,[410,1310,1.5]],[16.0,B0],[40.9,B0],[41.3,[640,1350,1.4]],[43.0,[640,1350,1.4]],[43.2,B0],[48.5,B0],[49.1,[700,1340,1.42]]];
const CAM=t=>{const v=kv(t,CK);return {x:v[0],y:v[1],z:v[2]}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:.4,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#FFF3DA';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0);card(ctx,t)},
 plants(){return {hero:HW.flatMap(w=>w.plants),muscle:MW.flatMap(w=>w.plants),lady:TW.plants,selfie:SW.plants}}};

// sound cues (seconds); audio_mix.py places the effects on these
say(.3,'whistle');say(3.45,'pop');say(4.95,'pop');say(8.1,'whoosh');say(8.35,'tick');say(9.35,'whoosh');say(11.0,'laugh');
say(13.62,'gasp1');say(13.72,'ding');say(14.6,'rub');say(16.3,'sneak');say(22.2,'thud');say(23.62,'ahem');
say(25.0,'gasp');say(25.62,'phonedrop');say(26.2,'stampede');say(28.3,'whooshby');say(30.25,'clap');say(30.55,'clap');say(30.85,'clap');
say(33.3,'clank');say(33.7,'roll');say(34.37,'crunch');say(35.55,'clank');say(36.2,'sit');say(37.75,'unrack');say(38.9,'strain1');say(39.6,'sparkle');
say(40.0,'uhoh');say(40.45,'clang');say(40.6,'musicstop');say(40.7,'strain');say(42.6,'help');say(43.2,'crickets');say(44.4,'steps');say(45.35,'huff');
say(47.2,'lift');say(47.7,'ting');say(47.75,'phew');say(48.2,'thumb');say(48.4,'trombone');
for(let i=1;i*1.9<25;i++)say(i*1.9,'shutter');
