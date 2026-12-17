// ===== "pov: it's -20° outside, but the jail has heating" =====
// One cut-away set: a snowy street on the left, the police station opened up on the right with a warm cell.
// A freezing guy steals the cop's donut on purpose, gets arrested ("Finally!"), loves his heated cell... until the
// cop says grandma paid his bail. Back out in the snow, grandma gives him a scarf, and he steals the next donut.
// Lines, word times and mouth shapes come from dialog.js (made by make_dialog.py from the voices).
const DUR=28.3, CUTS=[0,212,425,637,849];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1330, S=1.0;
const COL={guy:'#4CB663',cop:'#2D4E8E',gran:'#B07BEA'};
const TAU=Math.PI*2;
const frac=v=>v-Math.floor(v);
function rr(x,X,Y,w,h,r){x.beginPath();x.roundRect(X,Y,w,h,r)}
function fs(x,fill,lw=6,stroke=INK){if(fill){x.fillStyle=fill;x.fill()}if(lw){x.lineWidth=lw;x.strokeStyle=stroke;x.lineJoin='round';x.lineCap='round';x.stroke()}}
function seg2(t,a,b,c,d){return seg(t,a,b)*(1-seg(t,c,d))}
function ln(x,a,b,w,c=INK){x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineWidth=w;x.strokeStyle=c;x.lineCap='round';x.stroke()}
function ell(x,X,Y,rx,ry,a=0){x.beginPath();x.ellipse(X,Y,Math.max(.1,rx),Math.max(.1,ry),a,0,TAU)}
function kv(t,K){if(t<=K[0][0])return K[0][1].slice();for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i],u=ease((t-a[0])/(b[0]-a[0]));return a[1].map((v,j)=>lerp(v,b[1][j],u))}return K[K.length-1][1].slice()}
const mixA=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function txt(x,s,X,Y,size,fill,stroke,lw=0,align='center'){x.font=`${size}px Pop, sans-serif`;x.textAlign=align;x.textBaseline='middle';if(stroke&&lw){x.lineJoin='round';x.lineWidth=lw;x.strokeStyle=stroke;x.strokeText(s,X,Y)}x.fillStyle=fill;x.fillText(s,X,Y)}

// ---------------- walking: planted feet, one foot at a time ----------------
function walker(o){const D=o.x1-o.x0,dir=Math.sign(D)||1,N=o.n+1,dt=(o.t1-o.t0)/N,lead=dir>0?'r':'l',trail=dir>0?'l':'r',g=o.g||18,lift=o.lift||30,Y=o.y||FL,s=o.s||S;
 const ev=[];const pos={l:0,r:0};for(let k=1;k<=N;k++){let f,to;if(k<=o.n){f=k%2?lead:trail;to=k==o.n?D:D*Math.min(1,(k+.5)/o.n)}else{f=o.n%2?trail:lead;to=D}ev.push({k,f,from:pos[f],to});pos[f]=to}
 const w={o,dir,t0:o.t0,t1:o.t1,plants:ev.map(e=>o.t0+e.k*dt),
  at(t){const tt=clamp(t,o.t0,o.t1),q=(tt-o.t0)/dt;let k=Math.min(N,Math.floor(q)+1),f=q-(k-1);if(t>=o.t1){k=N;f=1}
   const cur={l:0,r:0};let lifted=null,lf=0;for(const e of ev){if(e.k<k)cur[e.f]=e.to;else if(e.k==k){cur[e.f]=lerp(e.from,e.to,ease(f));lifted=e.f;lf=Math.sin(f*Math.PI)}}
   const moving=t>o.t0&&t<o.t1,cx=o.x0+D*ramp(t,o.t0,o.t1,.18);
   const L=[o.x0+cur.l-g*s,Y-(lifted=='l'&&moving?lf*lift*s:0)],R=[o.x0+cur.r+g*s,Y-(lifted=='r'&&moving?lf*lift*s:0)];
   const sw=moving?clamp(((cur.r-cur.l)*dir)/(Math.abs(D)/o.n+1e-6),-1,1):0;
   return {cx,l:L,r:R,bob:moving?-Math.abs(Math.sin(f*Math.PI))*(o.bob||5):0,moving,sw,dir}}};
 return w}
function walkAt(list,t){let w=list[0];for(const v of list)if(t>=v.t0)w=v;return w.at(t)}

// ---------------- the stick guy ----------------
const RG={hipY:-150,hipX:13,shY:-250,shX:31,ua:70,fa:68,th:82,sh:80,tT:-276,tB:-136,hY:-328,hr:60};
function rot(p,c,a){if(!a)return p;const s=Math.sin(a),k=Math.cos(a),dx=p[0]-c[0],dy=p[1]-c[1];return [c[0]+dx*k-dy*s,c[1]+dx*s+dy*k]}
function ikPick(s0,t,a,b,want){const A=ik(s0,t,a,b,1),B=ik(s0,t,a,b,-1),mx=(s0[0]+t[0])/2;return ((A.e[0]-mx)*want>=(B.e[0]-mx)*want)?A:B}
const toRig=(p,w)=>[(w[0]-p.x)/p.s,(w[1]-p.y)/p.s];
const toW=(p,r)=>[p.x+r[0]*p.s,p.y+r[1]*p.s];
/* guy(x,p,t): p = {x,y (ground), s, col, dy, bob, lean, feet:{l,r} world, hands:{l,r} rig, kneeDir, turn, tilt, f (face), acc, finger:{l,r} angle} */
function guy(x,p,t){const s=p.s,dy=(p.dy||0)+(p.bob||0),hip=[0,RG.hipY+dy],le=p.lean||0,lw=9.5,shX=RG.shX,dir=(p.f&&p.f.turn!=null?p.f.turn:p.turn||0)<0?-1:1;
 x.save();x.translate(p.x,p.y);x.scale(s,s);
 // legs
 const fl=p.feet?toRig(p,p.feet.l):[-20,0],fr=p.feet?toRig(p,p.feet.r):[20,0],kd=p.kneeDir||0;
 for(const [k,ft,side] of [['l',fl,-1],['r',fr,1]]){const h=[side*RG.hipX,hip[1]],r=ikPick(h,ft,RG.th,RG.sh,kd||side);
  x.beginPath();x.moveTo(h[0],h[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=lw;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  const td=kd||side*.5;ell(x,r.h[0]+td*7,r.h[1]-2,15,8);x.fillStyle=INK;x.fill()}
 // torso
 x.save();if(le){x.translate(hip[0],hip[1]);x.rotate(le);x.translate(-hip[0],-hip[1])}
 const tT=RG.tT+dy,tB=RG.tB+dy;
 const torso=()=>{x.beginPath();x.moveTo(-30,tT);x.lineTo(30,tT);x.quadraticCurveTo(39,tT,40,tT+16);x.lineTo(44,tB-14);x.quadraticCurveTo(45,tB,30,tB);x.lineTo(-30,tB);x.quadraticCurveTo(-45,tB,-44,tB-14);x.lineTo(-40,tT+16);x.quadraticCurveTo(-39,tT,-30,tT);x.closePath()};
 torso();x.fillStyle=p.col;x.fill();x.save();torso();x.clip();x.fillStyle='rgba(0,0,0,.13)';x.fillRect(18,tT-5,40,200);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(-40,tT-5,12,200);
 x.fillStyle='rgba(0,0,0,.14)';x.beginPath();x.moveTo(-14,tT);x.lineTo(0,tT+16);x.lineTo(14,tT);x.closePath();x.fill();
 if(p.acc=='lg'){x.beginPath();x.moveTo(-16,tT+2);x.lineTo(0,tT+44);x.lineTo(16,tT+2);x.lineWidth=2.5;x.strokeStyle='#F7F3E8';x.stroke();rr(x,-9,tT+40,22,13,5);fs(x,'#FFD23F',3)}
 if(p.acc=='cop'){x.save();x.translate(-20,tT+42);x.beginPath();for(let i=0;i<10;i++){const r_=i%2?6:14,a=-Math.PI/2+i*Math.PI/5;x.lineTo(Math.cos(a)*r_,Math.sin(a)*r_)}x.closePath();fs(x,'#FFD23F',3);x.restore();x.fillStyle='#15161C';x.fillRect(-46,tB-24,92,14);rr(x,-9,tB-26,18,18,3);fs(x,'#E9C46A',3)}
 if(p.acc=='gran'){for(const y of [30,64,98]){ell(x,0,tT+y,4.5,4.5);fs(x,'#FFFFFF',2.5)}}
 x.restore();torso();fs(x,null,6.5);if(p.scarf)scarfOn(x,tT,t);x.restore();
 // head
 const hc=rot([0,RG.hY+dy+(p.headDY||0)],hip,le);
 x.save();x.translate(hc[0],hc[1]);x.rotate(le+(p.tilt||0));
 ell(x,0,0,RG.hr,RG.hr);x.fillStyle='#E9E8EF';x.fill();x.save();ell(x,0,0,RG.hr,RG.hr);x.clip();ell(x,-8,-8,RG.hr,RG.hr);x.fillStyle='#FFFFFF';x.fill();
 if(p.red){x.fillStyle=`rgba(255,80,70,${.42*clamp(p.red)})`;x.fillRect(-70,-70,140,140)}
 if(p.pale){x.fillStyle=`rgba(110,185,255,${.5*clamp(p.pale)})`;x.fillRect(-70,-70,140,140)}
 if(p.acc=='lg'){x.beginPath();x.moveTo(-70,-30);for(let i=0;i<=8;i++){const X=-62+i*15.5;x.lineTo(X,-44-(i%2?16:4))}x.lineTo(70,-30);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle='#F5C84B';x.fill();x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(-62,-34);for(let i=0;i<=8;i++){const X=-62+i*15.5;x.lineTo(X,-44-(i%2?16:4))}x.stroke()}
 if(p.acc=='kid'||p.acc=='man'){const c=p.acc=='kid'?'#7A4A2A':'#3A2A22',lo=p.acc=='kid'?-36:-40;x.beginPath();x.moveTo(-70,lo);x.quadraticCurveTo(-20,lo-24,dir*14,lo-10);x.quadraticCurveTo(40,lo-26,70,lo);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle=c;x.fill();x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,lo);x.quadraticCurveTo(-20,lo-24,dir*14,lo-10);x.quadraticCurveTo(40,lo-26,70,lo);x.stroke()}
 if(p.acc=='swim'){x.beginPath();x.moveTo(-70,-22);x.quadraticCurveTo(0,-36,70,-22);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle=p.capCol||'#FF5A4E';x.fill();x.lineWidth=4.5;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-22);x.quadraticCurveTo(0,-36,70,-22);x.stroke();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-30,-58,16,22)}
 if(p.acc=='gran'){x.beginPath();x.moveTo(-70,-30);x.quadraticCurveTo(-30,-60,0,-44);x.quadraticCurveTo(30,-60,70,-30);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle='#DAD8E2';x.fill();x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-30);x.quadraticCurveTo(-30,-60,0,-44);x.quadraticCurveTo(30,-60,70,-30);x.stroke()}
 x.restore();ell(x,0,0,RG.hr,RG.hr);fs(x,null,6.5);
 if(p.acc=='hat'){const up=p.hatUp||0;x.save();x.translate(0,-up);x.rotate((p.hatSpin||0));ell(x,0,-44,104,22);fs(x,'#F2D48A',5);x.beginPath();x.moveTo(-50,-46);x.quadraticCurveTo(-50,-104,0,-104);x.quadraticCurveTo(50,-104,50,-46);x.closePath();fs(x,'#F2D48A',5);x.fillStyle='#F27BB0';x.fillRect(-50,-62,100,13);x.lineWidth=3;x.strokeStyle=INK;x.strokeRect(-50,-62,100,13);x.restore()}
 if(p.acc=='beanie'){x.beginPath();x.moveTo(-61,-24);x.bezierCurveTo(-60,-106,60,-106,61,-24);x.closePath();fs(x,'#E8433A',5);for(const q of [-30,0,30])ln(x,[q,-42],[q*.75,-82],3,'rgba(35,27,34,.3)');rr(x,-64,-38,128,22,10);fs(x,'#F7F3E8',5);ell(x,0,-96,15,15);fs(x,'#FFFFFF',4.5);
  if(p.snowcap>0){x.save();x.globalAlpha=clamp(p.snowcap);x.beginPath();x.moveTo(-44,-74);x.quadraticCurveTo(-36,-96,-12,-100);x.quadraticCurveTo(0,-124,24,-110);x.quadraticCurveTo(46,-104,46,-74);x.quadraticCurveTo(0,-84,-44,-74);x.closePath();fs(x,'#FFFFFF',3.5,'rgba(35,27,34,.55)');x.restore()}}
 if(p.acc=='cop'){x.beginPath();x.moveTo(-58,-34);x.lineTo(-66,-84);x.quadraticCurveTo(0,-106,66,-84);x.lineTo(58,-34);x.closePath();fs(x,'#22386A',5);x.fillStyle='#15161C';x.fillRect(-58,-48,116,13);x.lineWidth=4;x.strokeStyle=INK;x.strokeRect(-58,-48,116,13);ell(x,0,-70,9,11);fs(x,'#FFD23F',3);ell(x,dir*40,-34,42,8);fs(x,'#15161C',4)}
 if(p.acc=='gran'){ell(x,0,-74,25,20);fs(x,'#DAD8E2',4.5);ln(x,[-12,-80],[10,-68],3,'rgba(35,27,34,.4)')}
 face(x,p.f||{},t);
 x.restore();
 // arms
 const hands={},overs={};
 for(const [k,side] of [['l',-1],['r',1]]){const sh0=rot([side*shX,RG.shY+dy],hip,le);const tg=(p.hands&&p.hands[k])||[side*50,-124+dy*.6];
  const r=ikPick(sh0,tg,RG.ua,RG.fa,p.elbow&&p.elbow[k]?p.elbow[k]:side);overs[k]=r.over;
  x.beginPath();x.moveTo(sh0[0],sh0[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=lw;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  ell(x,r.h[0],r.h[1],lw,lw);x.fillStyle=INK;x.fill();
  const fa=p.finger&&p.finger[k];if(fa!=null){const L=19;ln(x,r.h,[r.h[0]+Math.cos(fa)*L,r.h[1]+Math.sin(fa)*L],lw*.75)}
  hands[k]=r.h}
 x.restore();
 if(p.id)report(p.id,{x:p.x,y:p.y,s:s,face:1,_h:hands,_over:overs,_w:(p.feet&&!p.noSkate)?{l:p.feet.l,r:p.feet.r}:null});
 return {l:toW(p,hands.l),r:toW(p,hands.r),head:toW(p,hc)}}
function drop(x,X,Y,r){x.beginPath();x.moveTo(X,Y-r*1.8);x.quadraticCurveTo(X+r,Y-r*.2,X+r,Y+r*.3);x.arc(X,Y+r*.3,r,0,Math.PI);x.quadraticCurveTo(X-r,Y-r*.2,X,Y-r*1.8);x.closePath();x.fillStyle='#8AD8FF';x.fill();x.lineWidth=2.2;x.strokeStyle='#2C86C4';x.stroke()}

// face: eyes, brows, mouth, sweat, glasses. Head centre is (0,0), radius 60. f.talk opens the mouth with the voice.
function face(x,f,t){const fx=(f.turn||0)*15,lk=f.look||[0,0],ey=-6+lk[1]*5;x.lineCap='round';x.lineJoin='round';
 for(const side of [-1,1]){const ex=fx+side*19+lk[0]*5,typ=(side<0?f.eyesL:f.eyesR)||f.eyes||'dot',bl=f.blink||0;
  if(typ=='dot'){ell(x,ex,ey,7.5,10*(1-bl*.9)+.5);x.fillStyle=INK;x.fill();if(bl<.5){ell(x,ex-2.2,ey-3.5,2.3,2.3);x.fillStyle='#fff';x.fill()}}
  else if(typ=='happy'){x.beginPath();x.arc(ex,ey+5,8.5,Math.PI*1.05,Math.PI*1.95);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
  else if(typ=='squeeze'){x.beginPath();x.moveTo(ex-side*8,ey-8);x.lineTo(ex+side*6,ey);x.lineTo(ex-side*8,ey+8);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
  else if(typ=='wide'){ell(x,ex,ey,12.5,13.5);fs(x,'#fff',4);ell(x,ex+lk[0]*4,ey+lk[1]*4,4.8,4.8);x.fillStyle=INK;x.fill()}
  else if(typ=='half'){x.beginPath();x.arc(ex,ey-1,11,0,Math.PI);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=4;x.strokeStyle=INK;x.stroke();ell(x,ex+lk[0]*3,ey+4+(bl?-2:0),4.6,4.6*(1-bl*.8));x.fillStyle=INK;x.fill();ln(x,[ex-13,ey-1],[ex+13,ey-1],5)}
  else if(typ=='closed'){ln(x,[ex-9,ey],[ex+9,ey],5)}
  const raise=(f.brow||0)+(side<0?(f.browL||0):(f.browR||0)),ang=f.browAng||0,cx=ex-lk[0]*2,cy=-32-raise*9-(f.glasses?4:0);
  ln(x,[cx+side*11,cy-ang*7],[cx-side*11,cy+ang*7],6)}
 if(f.glasses){const gy=-6+(f.gdy||0);x.save();x.translate(0,gy+6);x.rotate(f.gtilt||0);x.translate(0,-gy-6);
  for(const side of [-1,1]){const gx=fx+side*20;ell(x,gx,gy,16,15);x.fillStyle='rgba(200,235,255,.28)';x.fill();x.lineWidth=4.5;x.strokeStyle=INK;x.stroke()}
  ln(x,[fx-5,gy-2],[fx+5,gy-2],4);const back=(f.turn||0)>=0?-1:1;ln(x,[fx+back*36,gy-3],[back*58,gy-6],4);x.restore()}
 if(f.shades!=null){const k=clamp(f.shades),gy=lerp(-56,-6,k)+(f.shDY||0);x.save();x.translate(fx*(.6+.4*k),0);
  for(const side of [-1,1]){const gx=side*20;rr(x,gx-18,gy-12,36,26,11);fs(x,'#1E2230',4.5);x.fillStyle='rgba(255,255,255,.38)';x.beginPath();x.moveTo(gx-10,gy-7);x.lineTo(gx-2,gy-7);x.lineTo(gx-11,gy+6);x.closePath();x.fill()}
  ln(x,[-3,gy-4],[3,gy-4],4.5);x.restore()}
 const mx=fx+lk[0]*3+(f.chatter?Math.sin(t*70)*2.4:0);let m=f.mouth||'smile',o=f.open||0;const tk=f.talk||0;
 if(tk>.1){if(m=='grin'||m=='bigGrin'){m='bigGrin';o=tk*1.4}else m='talk'}
 if(m=='smile'){x.beginPath();x.arc(mx,12,17,.22*Math.PI,.78*Math.PI);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
 else if(m=='grin'||m=='bigGrin'){const w=m=='grin'?20:25,d=m=='grin'?22:24+o*14;const sh=()=>{x.beginPath();x.moveTo(mx-w,18);x.quadraticCurveTo(mx,22,mx+w,18);x.quadraticCurveTo(mx+w*.9,18+d,mx,18+d);x.quadraticCurveTo(mx-w*.9,18+d,mx-w,18);x.closePath()};
  sh();x.fillStyle='#5B1E2B';x.fill();x.save();sh();x.clip();x.fillStyle='#fff';x.fillRect(mx-w,14,w*2,9);ell(x,mx,18+d,w*.55,d*.38);x.fillStyle='#F0727E';x.fill();x.restore();sh();fs(x,null,5)}
 else if(m=='talk'){const w=11+7*tk,h=4+18*tk;ell(x,mx,28,w,h);fs(x,'#5B1E2B',5);if(h>9){x.save();ell(x,mx,28,w,h);x.clip();ell(x,mx,28+h*.8,w*.7,h*.45);x.fillStyle='#F0727E';x.fill();x.restore();ell(x,mx,28,w,h);fs(x,null,5)}}
 else if(m=='o'){ell(x,mx,29,6+o*5,8+o*6);fs(x,'#5B1E2B',5)}
 else if(m=='pucker'){ell(x,mx+4,28,5,5);fs(x,null,4.5)}
 else if(m=='flat'){ln(x,[mx-13,29],[mx+13,29],5.5)}
 else if(m=='frown'){x.beginPath();x.arc(mx,46,16,1.22*Math.PI,1.78*Math.PI);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
 else if(m=='smirk'){x.beginPath();x.moveTo(mx-15,27);x.quadraticCurveTo(mx+4,34,mx+17,20);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
 else if(m=='wavy'){x.beginPath();x.moveTo(mx-17,29);for(let i=1;i<=6;i++)x.lineTo(mx-17+i*34/6,29+(i%2?-4:4));x.lineWidth=5;x.strokeStyle=INK;x.stroke()}
 else if(m=='teeth'){rr(x,mx-22,17,44,21,8);fs(x,'#fff',5);ln(x,[mx-20,27.5],[mx+20,27.5],3);for(const q of [-11,0,11])ln(x,[mx+q,18],[mx+q,37],3)}
 else if(m=='chew'){const c=f.chew||0,side=(f.turn||0)>=0?1:-1;ell(x,mx+side*26,20,9+5*c,8+5*c);fs(x,'#FFFFFF',4);x.beginPath();x.moveTo(mx-12,29);x.quadraticCurveTo(mx,33-6*c,mx+12,29);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
 if(f.stache){x.beginPath();x.moveTo(mx-31,25);x.quadraticCurveTo(mx-18,4,mx,15);x.quadraticCurveTo(mx+18,4,mx+31,25);x.quadraticCurveTo(mx+14,19,mx,23);x.quadraticCurveTo(mx-14,19,mx-31,25);x.closePath();fs(x,'#5A3B28',3.5)}
 if(f.sweat){const a=clamp(f.sweat);x.globalAlpha=a;drop(x,fx+50,-26+frac(t*.7)*10,8);if(a>.6)drop(x,fx-52,-34+frac(t*.9+.4)*12,6);x.globalAlpha=1}
 if(f.tear){x.globalAlpha=clamp(f.tear);drop(x,fx+22,14+frac(t*.6)*26,6);x.globalAlpha=1}
 if(f.blush){x.fillStyle='rgba(255,110,130,.35)';ell(x,mx-34,12,11,6);x.fill();ell(x,mx+34,12,11,6);x.fill()}}

// mouth from the voice: LINES (dialog.js) holds a 30 fps envelope per line, 0..9
function talkOf(who,t){for(const L of LINES){if(L.who!=who||t<L.t0||t>=L.t1)continue;const q=(t-L.t0)*30,i=Math.floor(q),a=+(L.env[i]||0),b=+(L.env[i+1]||0);return lerp(a,b,q-i)/9}return 0}


function bubble(x,X,Y,s,k,o={}){if(k<=0)return;const size=o.size||44;x.save();x.font=`${size}px Pop, sans-serif`;const w=x.measureText(s).width+size*1.1,h=size*1.65;
 const sc=k<1?ease(k)*(1+.18*Math.sin(k*Math.PI)):1;x.translate(X,Y);x.scale(sc,sc);const tl=o.tail||[-w*.22,h*.95];
 const body=()=>{x.beginPath();x.roundRect(-w/2,-h/2,w,h,h*.46)};body();x.fillStyle='#fff';x.fill();x.lineWidth=5;x.strokeStyle=INK;x.stroke();
 x.beginPath();x.moveTo(tl[0]*.35-15,h/2-3);x.lineTo(tl[0],tl[1]);x.lineTo(tl[0]*.35+15,h/2-3);x.fillStyle='#fff';x.fill();x.stroke();x.fillRect(tl[0]*.35-12,h/2-7,24,8);
 txt(x,s,0,2,size,o.col||INK);x.restore()}
const pop=(t,a,b)=>Math.min(seg(t,a,a+.18),1-seg(t,b-.12,b));
function bang(x,X,Y,k,t){if(k<=0)return;const sc=k<1?ease(k)*(1+.3*Math.sin(k*Math.PI)):1;x.save();x.translate(X,Y+Math.sin(t*10)*3);x.scale(sc,sc);x.rotate(.1);txt(x,'!',0,0,120,'#FFE14D',INK,14);x.restore()}
function puff(x,X,Y,u,s=1){if(u<=0||u>=1)return;x.save();x.globalAlpha=(1-u)*.9;const r=(14+30*ease(u))*s;for(const [dx,dy,k] of [[0,0,1],[-r*.8,r*.2,.7],[r*.8,r*.25,.75]]){ell(x,X+dx-u*30*s,Y+dy-u*14,r*k,r*k*.8);fs(x,'#F3EEE6',3,'rgba(35,27,34,.5)')}x.restore()}
function star(x,X,Y,r,a){x.save();x.globalAlpha=a;x.translate(X,Y);x.beginPath();for(let i=0;i<8;i++){const rr_=i%2?r*.32:r,an=i*Math.PI/4;x.lineTo(Math.cos(an)*rr_,Math.sin(an)*rr_)}x.closePath();fs(x,'#FFE14D',3);x.restore()}
function speedLines(x,X,Y,dir,t){x.save();x.globalAlpha=.6;for(let i=0;i<3;i++){const y=Y+i*60,X0=X-dir*(40+((t*900+i*40)%60));ln(x,[X0,y],[X0-dir*130,y],6,'#FFFFFF');ln(x,[X0,y],[X0-dir*130,y],2.5,INK)}x.restore()}
function burst(x,X,Y,s,k,t,col='#FFE14D',size=54){if(k<=0)return;const sc=k<1?ease(k)*(1+.3*Math.sin(k*Math.PI)):1;x.save();x.translate(X,Y);x.scale(sc,sc);x.rotate(-.08+Math.sin(t*30)*.03);
 x.beginPath();const n=14;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?62:96;x.lineTo(Math.cos(a)*r*1.5,Math.sin(a)*r*.75)}x.closePath();fs(x,col,6);txt(x,s,0,2,size,'#FFFFFF',INK,10);x.restore()}function cloud(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);x.beginPath();x.arc(-62,8,40,Math.PI*.5,Math.PI*1.5);x.arc(-8,-20,54,Math.PI*1.05,Math.PI*1.95);x.arc(54,2,40,Math.PI*1.35,Math.PI*.5);x.closePath();fs(x,'#FFFFFF',5);x.restore()}

// ---------------- the world: a snowy street on the left, the police station cut open on the right ----------------
// Outside x < 600. The station's outer wall (600..630) has a tall doorway. Inside: a corridor (630..720), then the
// cell behind front bars (720..1080) with a radiator, a lamp, a bed and a barred window. The right wall is 1080..1110.
const WX=600,WT=30,LINT=890,CEIL=860,ROOF=785,CB=722,CR=1078,HINGE=730,DOORW=112,RW=1080;
const SNOWY=t=>0;
function sky(x,t){const g=x.createLinearGradient(0,0,0,FL);g.addColorStop(0,'#5FB2EC');g.addColorStop(.7,'#A9DBF6');g.addColorStop(1,'#E2F4FC');x.fillStyle=g;x.fillRect(-600,-600,2400,FL+600);
 x.save();x.translate(960,520);for(let i=0;i<12;i++){x.rotate(TAU/12);ln(x,[0,-92],[0,-124],7,'#FFD84A')}x.restore();
 ell(x,960,520,72,72);fs(x,'#FFE36B',6);ell(x,960,520,112,112);x.fillStyle='rgba(255,236,150,.18)';x.fill();
 for(const [X,Y,k,v] of [[140,360,.9,7],[560,260,.7,5],[-260,470,.8,6],[1320,380,.8,6]])cloud(x,((X+t*v)+700)%2200-700,Y,k)}
// distant snowy town behind the street
function town(x,t){const B=[[-320,150,780,'#A9BCDD'],[-170,130,840,'#C5D2EA'],[-40,160,760,'#B7C7E6'],[120,140,815,'#9FB4D8'],[260,150,770,'#C0CDE8'],[410,170,830,'#AFC1E2'],[1110,160,790,'#B7C7E6'],[1270,150,830,'#A9BCDD'],[1420,170,770,'#C5D2EA']];
 for(const [X,w,top,c] of B){rr(x,X,top,w,FL-top,4);fs(x,c,5);
  x.beginPath();x.moveTo(X-8,top+6);x.quadraticCurveTo(X+w*.5,top-26,X+w+8,top+6);x.quadraticCurveTo(X+w*.5,top+4,X-8,top+6);x.closePath();fs(x,'#FFFFFF',4);
  for(let r=0;r<3;r++)for(let c_=0;c_<2;c_++){const wx=X+w*.22+c_*w*.36,wy=top+44+r*86;if(wy>FL-90)continue;rr(x,wx,wy,w*.2,40,4);fs(x,(r+c_)%2?'#FFE7A0':'#FFD46B',3.5)}}}
function ground(x,t){rr(x,-600,FL-34,2400,900,0);fs(x,'#F4F8FD',0);ln(x,[-600,FL-34],[1800,FL-34],5);
 x.fillStyle='rgba(120,160,215,.18)';for(let i=0;i<14;i++){const X=-400+i*170;ell(x,X,FL+60+(i%3)*40,90,10);x.fill()}
 // the curb line
 ln(x,[-600,FL+150],[1800,FL+150],4,'rgba(35,27,34,.25)')}
function snowbank(x,X,Y,w,h){x.beginPath();x.moveTo(X-w/2,Y);x.bezierCurveTo(X-w*.45,Y-h*1.1,X-w*.1,Y-h*1.2,X,Y-h);x.bezierCurveTo(X+w*.15,Y-h*1.25,X+w*.45,Y-h*1.0,X+w/2,Y);x.closePath();fs(x,'#FFFFFF',5);
 x.fillStyle='rgba(120,160,215,.22)';ell(x,X+w*.12,Y-h*.25,w*.32,h*.22);x.fill()}
function snowman(x,X,Y){ell(x,X,Y-60,62,58);fs(x,'#FFFFFF',5);ell(x,X,Y-150,44,42);fs(x,'#FFFFFF',5);ell(x,X,Y-222,32,30);fs(x,'#FFFFFF',5);
 for(const s_ of [-1,1]){ell(x,X+s_*11,Y-228,4,5);x.fillStyle=INK;x.fill()}x.beginPath();x.moveTo(X,Y-218);x.lineTo(X+34,Y-212);x.lineTo(X,Y-208);x.closePath();fs(x,'#FF8A2A',3);
 rr(x,X-26,Y-262,52,12,3);fs(x,'#2A2A33',3.5);rr(x,X-18,Y-300,36,40,3);fs(x,'#2A2A33',3.5);for(const y of [-160,-135])ell(x,X,Y+y,4,4),x.fillStyle=INK,x.fill()}
// the bank-style temperature sign: explains the gag
function tempSign(x,t){x.save();x.translate(200,-96);ln(x,[118,FL+66],[118,970],12);ln(x,[118,FL+66],[118,970],5,'#7C8696');
 rr(x,18,846,200,124,16);fs(x,'#1B1D26',6);rr(x,30,858,176,100,10);fs(x,'#262A36',3);
 const fl=.85+.15*Math.sin(t*9);x.save();x.shadowColor='rgba(255,70,60,.8)';x.shadowBlur=14;txt(x,'-20°',118,910,72,`rgba(255,${80+30*fl|0},70,1)`);x.restore();
 x.beginPath();x.moveTo(14,850);x.quadraticCurveTo(118,816,222,850);x.quadraticCurveTo(118,840,14,850);x.closePath();fs(x,'#FFFFFF',4);x.restore()}
// the police car, parked facing right, roof lights flash during the arrest
const CARX=10,CARW=330,BOX=[392,FL-178];
function carLights(t){return t>6.95&&t<11.6}
function policeCar(x,t){x.save();x.translate(CARX,FL);x.scale(1.22,1.22);x.translate(-CARX,-FL);const X=CARX,Y=FL-24,on=carLights(t),ph=Math.floor(t*6)%2;
 ell(x,X+CARW/2,Y+4,CARW*.55,14);x.fillStyle='rgba(60,80,120,.18)';x.fill();
 // body
 x.beginPath();x.moveTo(X+8,Y-38);x.lineTo(X+10,Y-118);x.quadraticCurveTo(X+14,Y-132,X+40,Y-134);x.lineTo(X+86,Y-136);x.lineTo(X+124,Y-206);x.quadraticCurveTo(X+130,Y-214,X+146,Y-214);x.lineTo(X+238,Y-214);x.quadraticCurveTo(X+254,Y-214,X+262,Y-204);x.lineTo(X+298,Y-140);x.quadraticCurveTo(X+CARW,Y-134,X+CARW,Y-108);x.lineTo(X+CARW,Y-40);x.quadraticCurveTo(X+CARW,Y-30,X+CARW-12,Y-30);x.lineTo(X+18,Y-30);x.quadraticCurveTo(X+8,Y-30,X+8,Y-38);x.closePath();fs(x,'#FAFAFC',6);
 // windows
 x.beginPath();x.moveTo(X+104,Y-138);x.lineTo(X+136,Y-198);x.lineTo(X+184,Y-198);x.lineTo(X+184,Y-138);x.closePath();fs(x,'#9FD6F2',4.5);
 x.beginPath();x.moveTo(X+196,Y-138);x.lineTo(X+196,Y-198);x.lineTo(X+240,Y-198);x.lineTo(X+276,Y-138);x.closePath();fs(x,'#9FD6F2',4.5);
 // stripe and lettering
 x.save();x.beginPath();x.rect(X+8,Y-106,CARW-8,30);x.clip();x.fillStyle='#2D59B8';x.fillRect(X,Y-106,CARW+10,30);x.restore();ln(x,[X+9,Y-106],[X+CARW,Y-106],4);ln(x,[X+9,Y-76],[X+CARW,Y-76],4);
 txt(x,'POLICE',X+190,Y-91,25,'#FFFFFF');ln(x,[X+190,Y-136],[X+190,Y-36],3.5,'rgba(35,27,34,.5)');
 // wheels
 for(const wx of [X+76,X+262]){ell(x,wx,Y-28,36,36);fs(x,'#2B2C33',6);ell(x,wx,Y-28,15,15);fs(x,'#C9CED8',4)}
 // light bar
 rr(x,X+160,Y-232,72,18,7);fs(x,'#E9ECF2',4.5);rr(x,X+164,Y-230,30,14,6);fs(x,on&&ph?'#FF3B3B':'#C04A4A',3);rr(x,X+198,Y-230,30,14,6);fs(x,on&&!ph?'#3B7BFF':'#4A5FA8',3);
 if(on){x.save();x.globalCompositeOperation='lighter';const c=ph?'rgba(255,60,60,':'rgba(60,120,255,',gx=ph?X+178:X+212;const g=x.createRadialGradient(gx,Y-222,4,gx,Y-222,170);g.addColorStop(0,c+'.55)');g.addColorStop(1,c+'0)');x.fillStyle=g;x.fillRect(gx-180,Y-400,360,360);x.restore()}
 // snow on the roof and hood, and the donut box
 x.beginPath();x.moveTo(X+128,Y-212);x.quadraticCurveTo(X+190,Y-232,X+250,Y-212);x.quadraticCurveTo(X+190,Y-220,X+128,Y-212);x.closePath();fs(x,'#FFFFFF',3.5);
 x.beginPath();x.moveTo(X+250,Y-160);x.quadraticCurveTo(X+300,Y-150,X+326,Y-128);x.quadraticCurveTo(X+300,Y-138,X+256,Y-148);x.closePath();fs(x,'#FFFFFF',3.5);
 x.restore();donutBox(x,BOX[0],BOX[1],t)}
function donutBox(x,X,Y,t){rr(x,X-34,Y-40,70,40,5);fs(x,'#FF9EC4',4.5);ln(x,[X-34,Y-28],[X+36,Y-28],3);txt(x,'DONUTS',X+1,Y-13,15,'#FFFFFF',INK,4)}
// the station
function station(x,t){
 // back walls: corridor and cell, warm
 rr(x,WX,CEIL,RW-WX,FL-CEIL,0);fs(x,'#F6D7A6',0);
 x.fillStyle='#F4C58A';x.fillRect(CB,CEIL,RW-CB,FL-CEIL);
 x.fillStyle='rgba(0,0,0,.05)';for(let y=CEIL+40;y<FL;y+=58)x.fillRect(CB,y,RW-CB,3);
 const g=x.createRadialGradient(840,FL-190,10,840,FL-190,330);g.addColorStop(0,'rgba(255,214,110,.55)');g.addColorStop(1,'rgba(255,214,110,0)');x.fillStyle=g;x.fillRect(CB,CEIL,RW-CB,FL-CEIL);
 ln(x,[CB,CEIL],[CB,FL],4,'rgba(35,27,34,.35)');
 // door frame
 for(const X of [WX+3,WX+WT-3])ln(x,[X,LINT],[X,FL-14],6,'#8E4A35');
 // floor
 x.fillStyle='#C98F5B';x.fillRect(WX,FL-14,RW-WX+WT,14);ln(x,[WX,FL-14],[RW+WT,FL-14],4);
 // corridor: a clock
 ell(x,675,960,26,26);fs(x,'#FFFFFF',5);ln(x,[675,960],[675,942],4);ln(x,[675,960],[688,966],4);
 // window in the cell with snow outside
 const wx=950,wy=950,ww=96,wh=96;rr(x,wx,wy,ww,wh,6);fs(x,'#BFE6FA',5);
 x.save();rr(x,wx,wy,ww,wh,6);x.clip();snowfall(x,t,wx,wy,ww,wh,14,.7);x.restore();
 for(const q of [1,2,3])ln(x,[wx+q*ww/4,wy],[wx+q*ww/4,wy+wh],6);rr(x,wx,wy,ww,wh,6);fs(x,null,6);
 // radiator with heat waves
 rr(x,738,FL-122,64,104,6);fs(x,'#F0E7DA',5);for(let i=1;i<5;i++)ln(x,[738+i*12.8,FL-116],[738+i*12.8,FL-24],4,'rgba(35,27,34,.6)');
 x.fillStyle='rgba(255,90,40,.18)';x.fillRect(740,FL-120,60,100);
 x.save();x.globalAlpha=.55;for(let i=0;i<3;i++){const k=frac(t*.7+i/3),X0=752+i*18;x.globalAlpha=.6*(1-k);x.beginPath();for(let j=0;j<=10;j++){const y=FL-130-j*7-k*60;x.lineTo(X0+Math.sin(j*.9+t*5+i)*5,y)}x.lineWidth=4;x.strokeStyle='#FF8A4A';x.stroke()}x.restore();
 // nightstand and lamp
 rr(x,806,FL-112,50,98,4);fs(x,'#B97A48',5);ln(x,[810,FL-70],[852,FL-70],3.5);ell(x,831,FL-48,4,4);x.fillStyle=INK;x.fill();
 ln(x,[822,FL-112],[822,FL-178],5);rr(x,800,FL-214,46,40,6);fs(x,'#FFD66B',5);
 // bed
 rr(x,862,FL-252,20,238,6);fs(x,'#A96A3C',5);rr(x,1056,FL-160,16,146,5);fs(x,'#A96A3C',5);
 rr(x,866,FL-124,196,42,10);fs(x,'#FFFFFF',5);
 rr(x,884,FL-162,84,42,18);fs(x,'#FFFFFF',5);ln(x,[900,FL-140],[952,FL-140],3,'rgba(35,27,34,.25)')}
// the quilt goes over the legs of whoever is in bed
function quilt(x,t){x.save();x.beginPath();x.moveTo(878,FL-150);x.quadraticCurveTo(940,FL-160,990,FL-148);x.quadraticCurveTo(1020,FL-176,1048,FL-150);x.quadraticCurveTo(1066,FL-148,1066,FL-120);x.lineTo(1066,FL-74);x.lineTo(878,FL-74);x.closePath();
 x.fillStyle='#D95C4A';x.fill();x.clip();const C=['#E9A23B','#5C8FD6','#D95C4A','#6CBB6A'];for(let i=0;i<6;i++)for(let j=0;j<3;j++){x.fillStyle=C[(i+j)%4];x.fillRect(878+i*32,FL-180+j*36,32,36)}
 x.restore();x.beginPath();x.moveTo(878,FL-150);x.quadraticCurveTo(940,FL-160,990,FL-148);x.quadraticCurveTo(1020,FL-176,1048,FL-150);x.quadraticCurveTo(1066,FL-148,1066,FL-120);x.lineTo(1066,FL-74);x.lineTo(878,FL-74);x.closePath();fs(x,null,5);
 for(let i=1;i<6;i++)ln(x,[878+i*32,FL-150],[878+i*32,FL-76],2.5,'rgba(35,27,34,.3)')}
// cell door angle: 0 shut, 1 open (swung toward us)
function doorK(t){return t<10.9?1:t<11.05?1-ease(seg(t,10.9,11.05)):t<16.25?0:ease(seg(t,16.25,16.5))}
const doorEdge=t=>HINGE+DOORW*Math.cos(doorK(t)*1.42);
function bars(x,t){const BC='#4B5262',bw=7;
 const bar=(X,y0,y1,w=bw)=>{ln(x,[X,y0],[X,y1],w+5);ln(x,[X,y0],[X,y1],w,BC);ln(x,[X-1.5,y0+4],[X-1.5,y1-4],2,'rgba(255,255,255,.35)')};
 // fixed part
 for(const X of [846,978,1030])bar(X,CEIL+16,FL-12);
 bar(CB,CEIL+10,FL-12,12);bar(CR,CEIL+10,FL-12,12);
 for(const y of [CEIL+18,FL-186,FL-16]){ln(x,[846,y],[CR,y],13);ln(x,[846,y],[CR,y],8,BC)}
 ln(x,[CB,CEIL+18],[846,CEIL+18],13);ln(x,[CB,CEIL+18],[846,CEIL+18],8,BC);
 // the door, hinged at the left post
 const k=doorK(t),e=doorEdge(t),sk=Math.sin(k*1.42)*26;
 const P=(u,y)=>[lerp(HINGE,e,u),y+(y>1100?1:-1)*sk*u*.35];
 for(const u of [0,1/3,2/3,1]){const a=P(u,CEIL+26),b=P(u,FL-14);ln(x,a,b,u==0||u==1?16:12);ln(x,a,b,u==0||u==1?10:7,BC)}
 for(const y of [CEIL+26,FL-186,FL-14]){const a=P(0,y),b=P(1,y);ln(x,a,b,13);ln(x,a,b,8,BC)}
 // lock box
 const lb=P(.95,FL-250);rr(x,lb[0]-12,lb[1]-18,24,36,4);fs(x,'#6B7385',4)}
function heatedSign(x,t){rr(x,824,CEIL+30,176,54,12);fs(x,'#E8433A',5);txt(x,'HEATED CELL',912,CEIL+58,27,'#FFFFFF');
 for(const s_ of [-1,1]){x.beginPath();for(let j=0;j<=6;j++)x.lineTo(912+s_*104+Math.sin(j*1.3+t*6)*4,CEIL+80-j*8);x.lineWidth=4;x.strokeStyle='#FF8A4A';x.stroke()}}
function walls(x,t){const WC='#C76B4E';
 // facade band and roof
 rr(x,WX-14,ROOF,RW+WT-WX+28,CEIL-ROOF,4);fs(x,WC,6);
 for(let r=0;r<2;r++)for(let i=0;i<14;i++){const X=WX+(r%2?18:0)+i*38;if(X>RW+WT-30)continue;ln(x,[X,ROOF+12+r*34],[X+30,ROOF+12+r*34],3,'rgba(0,0,0,.14)')}
 rr(x,760,ROOF+12,240,52,10);fs(x,'#2D4E8E',5);txt(x,'POLICE STATION',880,ROOF+39,30,'#FFFFFF');
 x.beginPath();x.moveTo(WX-24,ROOF+4);x.quadraticCurveTo(WX+260,ROOF-38,RW+WT+24,ROOF+4);x.quadraticCurveTo(WX+260,ROOF-8,WX-24,ROOF+4);x.closePath();fs(x,'#FFFFFF',5);
 // left wall above the doorway, right wall
 rr(x,WX,CEIL,WT,LINT-CEIL,0);fs(x,WC,5);rr(x,RW,CEIL,WT,FL-CEIL,0);fs(x,WC,5);
 rr(x,WX-6,LINT-4,WT+12,14,3);fs(x,'#8E4A35',4);
 // snow on the doorstep
 snowbank(x,WX-30,FL-28,90,16)}
// falling snow, inside a box
function snowfall(x,t,X,Y,w,h,n,sz=1){const r=rng(31+Math.round(X));x.save();
 for(let i=0;i<n;i++){const x0=r()*w,y0=r()*h,v=60+r()*70,s=(3+r()*5)*sz,dr=r()*TAU;const yy=Y+((y0+t*v)%h),xx=X+((x0+Math.sin(t*1.3+dr)*16+t*22)%w+w)%w;
  ell(x,xx,yy,s,s);x.fillStyle='#FFFFFF';x.fill();x.lineWidth=1.6;x.strokeStyle='rgba(90,120,160,.45)';x.stroke()}x.restore()}
function snowOutside(x,t){x.save();x.beginPath();x.rect(-700,-200,WX+700,FL+700);x.rect(RW+WT,-200,900,FL+700);x.clip();snowfall(x,t,-700,-200,2600,FL+800,170);x.restore()}

// ---------------- props ----------------
function donut(x,P,bites=0,s=1){x.save();x.translate(P[0],P[1]);x.scale(s,s);
 const cut=()=>{x.beginPath();x.rect(-60,-60,120,120);const B=[[20,-12],[26,6],[8,-20]];for(let i=0;i<Math.min(bites,3);i++){x.moveTo(B[i][0]+12,B[i][1]);x.arc(B[i][0],B[i][1],12,0,TAU)}};
 cut();x.clip('evenodd');ell(x,0,0,24,18);fs(x,'#E3A15A',4.5);ell(x,0,-3,20,13);fs(x,'#FF8FB8',3.5);
 for(const [a,b,c] of [[-12,-6,'#FFFFFF'],[-2,-12,'#5BD1D7'],[10,-4,'#FFE14D'],[-8,4,'#7ED957'],[6,6,'#FFFFFF']])ln(x,[a,b],[a+5,b-2],3.2,c);
 ell(x,0,-2,6,4);fs(x,'#B97A3A',3);x.restore()}
function cuffs(x,L,R){ln(x,L,R,3.5,'#8C96A3');for(const P of [L,R]){ell(x,P[0],P[1],12,12);x.lineWidth=9;x.strokeStyle=INK;x.stroke();ell(x,P[0],P[1],12,12);x.lineWidth=5;x.strokeStyle='#B9C2CF';x.stroke()}}
function bowl(x,P,t,steam=1){x.save();x.translate(P[0],P[1]);
 if(steam>0){x.globalAlpha=.7*steam;for(let i=0;i<2;i++){const k=frac(t*.8+i*.5);x.globalAlpha=.6*(1-k)*steam;x.beginPath();for(let j=0;j<=8;j++)x.lineTo(-8+i*16+Math.sin(j*1.1+t*4+i)*5,-12-j*6-k*30);x.lineWidth=4;x.strokeStyle='#FFFFFF';x.stroke()}x.globalAlpha=1}
 x.beginPath();x.moveTo(-32,-6);x.quadraticCurveTo(-30,26,0,26);x.quadraticCurveTo(30,26,32,-6);x.closePath();fs(x,'#FFFFFF',4.5);x.fillStyle='#5C8FD6';x.fillRect(-28,4,56,5);ell(x,0,-6,32,9);fs(x,'#F2A541',4.5);x.restore()}
function spoon(x,P,a){x.save();x.translate(P[0],P[1]);x.rotate(a);ln(x,[0,0],[0,-34],5,'#C9CED8');ln(x,[0,0],[0,-34],2,'#EEF1F6');ell(x,0,-40,7,9);fs(x,'#C9CED8',3);x.restore()}
function scarfOn(x,tT,t){const sw=Math.sin(t*3)*3;rr(x,-50,tT-18,100,28,13);fs(x,'#E23B3B',5);for(const q of [-26,0,26])ln(x,[q,tT-16],[q,tT+8],5,'#3DAA5A');
 x.save();x.translate(24,tT+4);x.rotate(.12+sw*.01);rr(x,-13,0,26,84,6);fs(x,'#E23B3B',5);for(const y of [22,46])ln(x,[-11,y],[11,y],5,'#3DAA5A');for(const q of [-8,0,8])ln(x,[q,84],[q,96],3);x.restore()}
function scarfHeld(x,H,t){x.save();x.translate(H[0],H[1]);x.rotate(Math.sin(t*4)*.05);rr(x,-13,-4,26,92,6);fs(x,'#E23B3B',5);for(const y of [24,52])ln(x,[-11,y],[11,y],5,'#3DAA5A');for(const q of [-8,0,8])ln(x,[q,88],[q,100],3);x.restore()}
function receipt(x,P,a){x.save();x.translate(P[0],P[1]);x.rotate(a);rr(x,-40,-56,80,62,4);fs(x,'#FFFFFF',4);for(const y of [-44,-34])ln(x,[-30,y],[30,y],3,'rgba(35,27,34,.35)');
 x.save();x.rotate(-.18);rr(x,-30,-28,60,26,4);fs(x,null,4,'#E23B3B');txt(x,'PAID',0,-14,20,'#E23B3B');x.restore();x.restore()}
function bulb(x,X,Y,k,t){if(k<=0)return;const sc=k<1?ease(k)*(1+.3*Math.sin(k*Math.PI)):1;x.save();x.translate(X,Y);x.scale(sc,sc);
 for(let i=0;i<7;i++){const a=-Math.PI*(.1+i*.8/6);ln(x,[Math.cos(a)*44,Math.sin(a)*44-6],[Math.cos(a)*62,Math.sin(a)*62-6],5,'#FFC83A')}
 ell(x,0,-6,26,28);fs(x,'#FFE36B',5);rr(x,-12,18,24,16,3);fs(x,'#B9C2CF',4);ln(x,[-6,4],[0,-6],3.5);ln(x,[0,-6],[6,4],3.5);x.restore()}
function qmark(x,X,Y,k,t){if(k<=0)return;const sc=k<1?ease(k)*(1+.3*Math.sin(k*Math.PI)):1;x.save();x.translate(X,Y+Math.sin(t*8)*3);x.scale(sc,sc);txt(x,'?',0,0,84,'#FFFFFF',INK,12);x.restore()}
function breath(x,X,Y,t,dir){for(let i=0;i<3;i++){const k=frac(t*.9+i/3);if(k>.75)continue;const u=k/.75;x.save();x.globalAlpha=.75*(1-u);ell(x,X+dir*(10+u*40),Y-u*26,8+u*16,6+u*12);fs(x,'#FFFFFF',2.5,'rgba(80,110,150,.5)');x.restore()}}
function shiverMarks(x,X,Y,t){x.save();x.globalAlpha=.7;for(const s_ of [-1,1]){const o=Math.sin(t*40)*2;for(let j=0;j<2;j++){const xx=X+s_*(78+j*16)+o;ln(x,[xx,Y-20+j*10],[xx+s_*6,Y-6+j*10],4);ln(x,[xx+s_*6,Y-6+j*10],[xx,Y+8+j*10],4)}}x.restore()}

// ---------------- the cast ----------------
const SNOW_X=560,LAND_X=480,GRAB=390,GRX=600,COPX2=300;
const GW2=walker({x0:SNOW_X,x1:885,t0:9.25,t1:10.85,n:7,lift:30,g:16,bob:6});
const CW1=walker({x0:430,x1:715,t0:9.4,t1:10.9,n:6,lift:28,g:17,bob:4});
const CW3=walker({x0:715,x1:765,t0:16.5,t1:16.85,n:2,lift:22,g:17});
const CWB=walker({x0:715,x1:650,t0:11.25,t1:11.7,n:2,lift:20,g:17}),CWF=walker({x0:650,x1:715,t0:15.85,t1:16.2,n:2,lift:20,g:17});
const CW2=walker({x0:765,x1:COPX2,t0:21.95,t1:23.6,n:7,lift:28,g:17,bob:4});
const GRW=walker({x0:-140,x1:GRX,t0:14.5,t1:16.6,n:8,lift:22,g:15,s:.9,bob:5});
const BED={x:905,dy:32,feet:[[985,FL-118],[1008,FL-118]]};
const shiver=(t,k=1)=>Math.sin(t*61)*2.4*k;
function sitSnow(p,X){p.x=X;p.y=FL;p.dy=110;p.feet={l:[X+40,FL],r:[X+66,FL]};p.noSkate=true;p.kneeDir=1}
const HUG={l:[26,-124],r:[52,-118]};

function guyState(t){const tl=talkOf('guy',t),bl=blinkAt(t,[1.2,5.6,12.2,14.4,23.2,27.0]);
 const p={x:SNOW_X,y:FL,s:S,col:COL.guy,acc:'beanie',finger:{},kneeDir:0,id:'guy',f:{blink:bl,talk:tl}},f=p.f;const o={p};
 if(t<3.95){                                    // freezing in the snowbank
  sitSnow(p,SNOW_X);p.x+=shiver(t);p.pale=1;p.snowcap=1;p.hands={l:HUG.l,r:HUG.r};
  f.eyes='half';f.browAng=-.55;f.brow=.2;f.mouth=tl>.35?'talk':'teeth';f.talk=tl*.7;f.chatter=1;
  const tu=t<1.9?0:t<2.9?.45:-.45;f.turn=tu;p.turn=tu;f.look=t<1.9?[0,.3]:t<2.9?[1,-.3]:[-1,.1];
  if(t>2.0&&t<2.9){f.eyes='dot';f.browAng=-.3}                // eyes the warm cell
  if(t>3.0)f.eyes='dot';
  if(t>3.72){f.eyes='wide';f.brow=.9;f.browAng=0;f.mouth='o';f.open=.3;f.chatter=0;p.x=SNOW_X}   // an idea
  o.cold=1;
 }else if(t<4.3){                               // up on his feet
  const u=ease(seg(t,3.95,4.25));p.x=SNOW_X;p.dy=lerp(110,0,u);p.feet={l:[lerp(SNOW_X+40,SNOW_X-16,u),FL],r:[lerp(SNOW_X+66,SNOW_X+16,u),FL]};p.kneeDir=u<.6?1:0;p.noSkate=true;p.pale=1-u*.4;p.snowcap=1-u;
  p.hands={l:mixA(HUG.l,[-52,-150],u),r:mixA(HUG.r,[52,-150],u)};f.eyes='happy';f.mouth='grin';f.turn=-.45;p.turn=-.45;o.cold=1;
 }else if(t<7.7){                               // snatch the donut, bite, chew, stare
  p.x=SNOW_X;p.feet={l:[SNOW_X-16,FL],r:[SNOW_X+16,FL]};p.pale=.6;p.turn=-.5;f.turn=-.5;
  let L=[-52,-150];
  L=mixA(L,[-78,-206],ease(seg(t,4.6,4.78)));L=mixA(L,[-26,-294],ease(seg(t,4.82,5.0)));L=mixA(L,[-50,-226],ease(seg(t,5.14,5.42)));
  p.hands={l:L,r:[50,-148]};o.donut=t>=4.78?{hand:'l',bites:t>=5.0?3:2}:null;
  f.eyes='half';f.mouth=t<4.98?'smirk':'chew';f.chew=Math.abs(Math.sin((t-5)*9));f.look=[-1,0];f.browL=.6;
  if(t>4.98&&t<5.12){f.mouth='o';f.open=.6}
  o.cold=.6;
 }else if(t<9.25){                              // "Finally!" then wrists out
  p.x=SNOW_X;p.feet={l:[SNOW_X-16,FL],r:[SNOW_X+16,FL]};p.pale=.4;p.turn=-.4;f.turn=-.4;
  const up=ease(seg(t,7.7,8.14))*(1-ease(seg(t,8.22,8.48)));
  let L=mixA([-50,-226],[-48,-368],up),R=mixA([50,-148],[72,-362],up);
  L=mixA(L,[-24,-296],ease(seg(t,8.26,8.42)));
  L=mixA(L,[-78,-198],ease(seg(t,8.46,8.68)));R=mixA(R,[-46,-198],ease(seg(t,8.44,8.68)));
  if(t>8.95){L=mixA(L,[-16,-178],ease(seg(t,8.95,9.2)));R=mixA(R,[16,-178],ease(seg(t,8.95,9.2)))}
  p.hands={l:L,r:R};p.lean=-.05*up;o.donut=t<8.42?{hand:'l',bites:3}:null;o.cuffs=t>=8.68;
  f.eyes=up>.4?'happy':'dot';f.mouth=tl>.1?'talk':'grin';f.talk=tl;f.brow=.6;if(t>8.42&&t<8.95){f.mouth='chew';f.chew=1}
  o.cold=.4;
 }else if(t<10.85){                             // marched into the station, very happy
  const w=GW2.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.turn=.5;f.turn=.5;p.kneeDir=w.moving?1:0;p.pale=lerp(.4,0,seg(t,9.6,10.6));
  p.hands={l:[-16,-178],r:[16,-178]};o.cuffs=true;f.eyes='happy';f.mouth='grin';
 }else if(t<11.35){                             // hop into bed
  const u=seg(t,10.85,11.3),e=ease(u),a=Math.sin(u*Math.PI);p.x=lerp(885,BED.x,e);p.dy=lerp(0,BED.dy,e)-a*70;p.noSkate=true;p.id=null;
  p.feet={l:mixA([869,FL],BED.feet[0],e),r:mixA([901,FL],BED.feet[1],e)};
  p.hands={l:mixA([-16,-178],[-62,-252],a),r:mixA([16,-178],[62,-252],a)};f.eyes='happy';f.mouth='bigGrin';f.open=.4;o.inBed=e;o.cuffs=t<10.95;f.turn=.2;
 }else if(t<21.3){                              // the best hotel in town
  p.x=BED.x;p.dy=BED.dy;p.feet={l:BED.feet[0],r:BED.feet[1]};p.noSkate=true;o.inBed=1;
  let L=[-16,-178],R=[16,-178];
  L=mixA(L,[-74,-122],ease(seg(t,11.35,11.5)));L=mixA(L,[-42,-192],ease(seg(t,11.52,11.72)));          // takes the soup
  R=mixA(R,[18,-206],ease(seg(t,11.45,11.6)));R=mixA(R,[10,-290],ease(seg(t,11.6,11.74)));R=mixA(R,[18,-206],ease(seg(t,11.8,11.98)));   // a spoonful
  if(t>12.35){const k=ease(seg(t,12.35,12.55))*(1-ease(seg(t,13.3,13.5)));R=mixA(R,[88,-166+Math.abs(Math.sin((t-12.35)*13))*-20],k)}  // pats the warm bed
  if(t>13.6)L=mixA(L,[-48,-252],ease(seg(t,13.6,13.8))*(1-ease(seg(t,14.55,14.75))));                      // free soup!
  const ba=ease(seg(t,14.85,15.1))*(1-ease(seg(t,16.15,16.4)));R=mixA(R,[116,-270],ba);p.lean=-.1*ba;     // best hotel in town
  const drop=ease(seg(t,18.64,18.82));L=mixA(L,[-44,-156],drop);R=mixA(R,[44,-156],drop);
  const no=ease(seg(t,19.3,19.58)),sh=Math.sin(t*30)*10;L=mixA(L,[-76,-330+sh],no);R=mixA(R,[76,-330-sh],no);p.lean=lerp(p.lean,.06,ease(seg(t,20.3,20.45)));
  p.hands={l:L,r:R};
  o.bowl=t<11.5?'stand':t<18.66?'l':'quilt';o.spoon=t<18.66?'r':'fall';
  f.eyes='happy';f.mouth=tl>.08?'talk':'smile';f.talk=tl;f.blush=1;
  if(t>11.62&&t<11.78){f.mouth='pucker'}
  if(t>14.85&&t<16.2)f.eyes='closed';
  if(t>16.2){f.turn=-.5;p.turn=-.5;f.look=[-1,0];f.eyes='dot';f.brow=.5;f.mouth=tl>.08?'talk':'smile'}
  if(t>17.82){f.eyes='wide';f.brow=.4;f.mouth='flat'}
  if(t>18.62){f.eyes='wide';f.brow=1;f.mouth='o';f.open=.7;f.blush=0;p.pale=ease(seg(t,18.62,19.1))}
  if(t>19.35){f.mouth=tl>.06?'talk':'o';f.talk=Math.max(tl,.3);if(t>20.38&&t<21.1)f.eyes='squeeze'}
 }else if(t<21.95){                             // flung out, head first
  const u=seg(t,21.32,21.86);p.id=null;p.noSkate=true;o.fly={c:[lerp(905,LAND_X,u),lerp(FL-160,FL-130,u)-Math.sin(u*Math.PI)*40],a:-TAU*u};
  sitSnow(p,o.fly.c[0]);p.y=o.fly.c[1]+130;p.feet={l:[p.x+40,p.y],r:[p.x+66,p.y]};p.hands={l:HUG.l,r:HUG.r};p.pale=1;
  f.eyes='squeeze';f.mouth='talk';f.talk=.8;f.turn=0;
 }else if(t<24.95){                             // back in the snow, now with a scarf
  sitSnow(p,LAND_X);const k=ease(seg(t,22.05,22.6));p.x+=shiver(t,k);p.pale=k;p.snowcap=1;p.hands={l:HUG.l,r:HUG.r};
  f.eyes='half';f.browAng=-.45;f.mouth='flat';f.turn=-.4;p.turn=-.4;f.look=[-1,.1];f.chatter=k*.6;
  if(t<22.25){f.eyes='squeeze';f.mouth='wavy'}
  if(t>24.4){f.eyes='dot';f.look=[-1,-.2];f.brow=.4;f.browAng=0}
  if(t>24.72){f.eyes='wide';f.mouth='smirk';f.chatter=0}
  p.scarf=t>=22.38;o.cold=k;
 }else{                                         // ...and again
  const u=ease(seg(t,24.95,25.12)),bk=ease(seg(t,25.45,25.75));p.x=lerp(LAND_X,GRAB,u)+50*bk;p.dy=lerp(110,0,u);p.feet={l:[lerp(LAND_X+40,GRAB-16,u)+50*ease(seg(t,25.45,25.62)),FL-Math.sin(seg(t,25.45,25.62)*Math.PI)*18],r:[lerp(LAND_X+66,GRAB+16,u)+50*ease(seg(t,25.58,25.75)),FL-Math.sin(seg(t,25.58,25.75)*Math.PI)*18]};p.kneeDir=u<.6?1:0;
  p.noSkate=t<25.8;if(t<25.15)p.id=null;p.snowcap=1-u;p.scarf=true;p.pale=.5;
  let L=mixA(HUG.l,[-46,-240],ease(seg(t,24.97,25.1)));L=mixA(L,[-26,-294],ease(seg(t,25.12,25.3)));L=mixA(L,[-50,-226],ease(seg(t,25.44,25.72)));
  p.hands={l:L,r:mixA(HUG.r,[50,-148],u)};o.donut=t>=25.08?{hand:'l',bites:t>=25.3?1:0}:null;
  f.eyes='half';f.mouth=t<25.28?'smirk':'chew';f.chew=Math.abs(Math.sin((t-25.3)*9));f.turn=-.45;p.turn=-.45;f.look=[-1,0];f.browL=.6;
  if(t>25.28&&t<25.42){f.mouth='o';f.open=.6}
  if(t>27.2){f.eyes='happy'}
  o.cold=.4;
 }
 return o}

function copState(t){const tl=talkOf('cop',t),bl=blinkAt(t,[2.0,6.0,9.6,13.5,17.3,23.0,27.4]);
 const p={x:430,y:FL,s:S,col:COL.cop,acc:'cop',finger:{},kneeDir:0,id:'cop',f:{blink:bl,talk:tl,stache:1}},f=p.f;const o={p};
 if(t<9.4){                                     // by his car with a donut
  p.feet={l:[414,FL],r:[446,FL]};p.turn=.35;f.turn=.35;let R=[56,-205],L=[-48,-148];
  for(const b of [0.8,2.45])R=mixA(R,[22,-296],ease(seg(t,b,b+.18))*(1-ease(seg(t,b+.3,b+.5))));
  if(t>6.95)L=mixA(L,[-30,-196],ease(seg(t,6.95,7.2)));                       // the cuffs come out
  if(t>8.4){L=mixA(L,[60,-200],ease(seg(t,8.44,8.66)));R=mixA(R,[66,-192],ease(seg(t,8.44,8.66)))}
  if(t>8.75){L=mixA(L,[-48,-148],ease(seg(t,8.75,9.05)));R=mixA(R,[50,-148],ease(seg(t,8.75,9.05)))}
  p.hands={l:L,r:R};o.donut=t<4.78?{hand:'r',bites:t>2.65?2:t>1.0?1:0}:null;o.cuffs=t>6.95&&t<8.68;
  f.eyes='half';f.mouth='chew';f.chew=t<4.78&&t>1.0?Math.abs(Math.sin(t*7)):0;f.look=[0,.2];
  if(t>4.78){f.mouth='flat';f.look=[.4,.9];f.eyes='dot'}
  if(t>5.3){f.look=[1,0];f.eyes='half';f.brow=-.1}
  if(tl>.08){f.mouth='talk';f.talk=tl*.8}
 }else if(t<10.9){const w=CW1.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.turn=.5;f.turn=.5;p.kneeDir=w.moving?1:0;const sw=w.moving?Math.sin((t-9.4)*11)*12:0;
  p.hands={l:[-50,-148+sw],r:[50,-148-sw]};f.eyes='half';f.mouth='flat';
 }else if(t<16.5){                              // shuts the cell, waits
  const w=t<13?CWB.at(t):CWF.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.turn=.5;f.turn=.5;const edge=doorEdge(t);
  let R=[50,-148],L=[-50,-148];
  const hold=ease(seg(t,10.84,10.95))*(1-ease(seg(t,11.08,11.24)));R=mixA(R,[edge-715,-206],hold);
  const cross=ease(seg(t,11.7,11.95))*(1-ease(seg(t,15.75,15.95)));L=mixA(L,[24,-196],cross);R=mixA(R,[-24,-190],cross);
  const op=ease(seg(t,16.04,16.27));R=mixA(R,[edge-715,-206],op);
  p.hands={l:L,r:R};f.eyes='half';f.mouth='flat';
  if(t>14.9&&t<15.9){f.turn=-.5;p.turn=-.5;f.look=[-1,0]}
 }else if(t<21.95){                             // in the cell door: the news, then out he goes
  const w=CW3.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.turn=.5;f.turn=.5;
  let L=[-50,-148],R=mixA([32,-206],[50,-148],ease(seg(t,16.5,16.7)));
  L=mixA(L,[66,-236],ease(seg(t,18.1,18.3))*(1-ease(seg(t,19.3,19.5))));          // the bail receipt
  const pt=ease(seg(t,20.3,20.5))*(1-ease(seg(t,20.95,21.2)));L=mixA(L,[-100,-252],pt);p.finger={l:pt>.5?Math.PI:null};   // out
  const grab=ease(seg(t,21.08,21.24));R=mixA(R,[136,-246],grab);
  const fling=ease(seg(t,21.26,21.4));R=mixA(R,[-96,-262],fling);p.lean=-.08*fling*(1-seg(t,21.5,21.8));
  if(t>21.6)R=mixA(R,[50,-148],ease(seg(t,21.6,21.9)));
  p.hands={l:L,r:R};o.receipt=t>18.1&&t<19.5;
  f.eyes='half';f.mouth=tl>.08?'talk':'flat';f.talk=tl*.8;
 }else if(t<23.6){const w=CW2.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.turn=-.5;f.turn=-.5;p.kneeDir=w.moving?-1:0;const sw=w.moving?Math.sin((t-21.95)*11)*12:0;
  p.hands={l:[-50,-148+sw],r:[50,-148-sw]};f.eyes='half';f.mouth='flat';
 }else{                                         // a fresh donut... and gone again
  p.x=COPX2;p.feet={l:[COPX2-16,FL],r:[COPX2+16,FL]};p.turn=t<23.62?-.5:.35;f.turn=p.turn;
  let R=[50,-148],L=[-50,-148];
  R=mixA(R,[88,-176],ease(seg(t,23.65,23.92)));R=mixA(R,[56,-212],ease(seg(t,24.0,24.3)));R=mixA(R,[44,-242],ease(seg(t,24.7,24.9)));
  const palm=ease(seg(t,25.84,26.16));L=mixA(L,[6,-330],palm);p.tilt=.12*palm;
  p.hands={l:L,r:R};o.donut=t>23.9&&t<25.08?{hand:'r',bites:0}:null;
  f.eyes='half';f.mouth=t<25.08?'smile':'flat';if(t>24.5&&t<25.08){f.mouth='o';f.open=.5}
  if(t>25.1&&t<25.9){f.eyes='dot';f.look=[.4,.9]}
  if(tl>.08){f.mouth='talk';f.talk=tl*.8}
 }
 return o}

function granState(t){if(t<14.5)return null;const tl=talkOf('gran',t),bl=blinkAt(t,[17.6,21.0,26.0]);
 const p={x:GRX,y:FL,s:.9,col:COL.gran,acc:'gran',finger:{},kneeDir:0,id:'gran',f:{blink:bl,talk:tl,glasses:1}},f=p.f;const o={p};
 if(t<16.6){const w=GRW.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.turn=.5;f.turn=.5;p.kneeDir=w.moving?1:0;const sw=w.moving?Math.sin((t-14.5)*10)*10:0;
  p.hands={l:[-48,-150+sw],r:[46,-172]};o.scarf='r';
 }else{p.x=GRX;p.feet={l:[GRX-14,FL],r:[GRX+14,FL]};const lt=t>21.85;p.turn=lt?-.4:.4;f.turn=p.turn;let L=[-46,-150],R=[46,-172];
  if(t>18.2&&t<19.45)R=mixA(R,[72,-300+Math.sin(t*14)*14],ease(seg(t,18.2,18.4))*(1-ease(seg(t,19.15,19.45))));   // waves to the station
  const wrap=ease(seg(t,21.95,22.25));L=mixA(L,[-133,-196],wrap);R=mixA(R,[-88,-192],wrap);
  const tog=ease(seg(t,22.45,22.72));L=mixA(L,[-16,-178],tog);R=mixA(R,[16,-178],tog);
  if(t>25.35){const c=Math.abs(Math.sin((t-25.35)*11))*(1-ease(seg(t,26.5,26.75))),k=ease(seg(t,25.35,25.5));L=mixA(L,[-6-c*22,-214],k);R=mixA(R,[6+c*22,-214],k)}   // claps
  p.hands={l:L,r:R};o.scarf=t<21.95?'r':t<22.38?'l':null;
 }
 f.eyes='happy';f.mouth=tl>.08?'talk':'smile';f.talk=tl;f.blush=1;if(t>22.3&&t<24.8)p.tilt=.07*Math.sin((t-22.3)*2.4);
 return o}

// ---------------- draw the frame ----------------
let tNow=0;
function heldProps(x,o,h,t){
 if(o.donut){const H=h[o.donut.hand];donut(x,[H[0]+(o.donut.hand=='l'?-4:4),H[1]-14],o.donut.bites)}
 if(o.cuffs===true)cuffs(x,h.l,h.r);
 if(o.scarf){const H=h[o.scarf];scarfHeld(x,H,t)}
 if(o.receipt)receipt(x,[h.l[0]+4,h.l[1]-6],-.12)}
function drawGuy(x,G,t){let h;
 if(G.fly){const c=G.fly.c;x.save();x.translate(c[0],c[1]);x.rotate(G.fly.a);x.translate(-c[0],-c[1]);h=guy(x,G.p,t);x.restore();return null}
 h=guy(x,G.p,t);
 if(G.bowl=='l'){bowl(x,[h.l[0]+8,h.l[1]-10],t)}
 if(G.spoon=='r'){spoon(x,[h.r[0],h.r[1]+4],-.25)}
 heldProps(x,G,h,t);return h}
function drawWorld(x,t){tNow=t;
 sky(x,t);town(x,t);ground(x,t);tempSign(x,t);snowman(x,1215,FL+20);
 station(x,t);
 const G=guyState(t),C=copState(t),M=granState(t);
 if(t<11.5)bowl(x,[831,FL-124],t);
 policeCar(x,t);
 const copFront=t>=9.4&&t<21.95;let ch=null,mh=null,gh=null;
 if(!copFront){ch=guy(x,C.p,t);heldProps(x,C,ch,t);if(C.cuffs)cuffs(x,ch.l,[ch.l[0]+12,ch.l[1]+28])}
 if(M){mh=guy(x,M.p,t);heldProps(x,M,mh,t)}
 if(!G.fly)gh=drawGuy(x,G,t);
 if(G.inBed)quilt(x,t);
 if(G.bowl=='quilt'){const u=seg(t,18.66,18.86);bowl(x,[lerp(gh?gh.l[0]+8:870,940,u),lerp(gh?gh.l[1]-10:1150,FL-166,u)+Math.sin(u*Math.PI)*-20],t,1-u)}
 if(G.spoon=='fall'){const u=seg(t,18.66,18.8);if(u<1)spoon(x,[lerp(949,975,u),lerp(1174,FL-150,u*u)],-.25+u*2.4);else spoon(x,[984,FL-150],1.4)}
 bars(x,t);heatedSign(x,t);
 if(copFront){ch=guy(x,C.p,t);heldProps(x,C,ch,t)}
 if(G.fly)drawGuy(x,G,t);
 walls(x,t);
 snowbank(x,520,FL+22,250,40);snowbank(x,180,FL+60,300,36);snowbank(x,1240,FL+40,260,40);
 snowOutside(x,t);
 // ---- effects ----
 if(gh&&G.cold>.3&&!G.inBed){const d=G.p.turn<0?-1:G.p.turn>0?1:1;breath(x,gh.head[0]+d*24,gh.head[1]+24,t,d)}
 if(gh&&G.cold>=.99&&G.p.dy>100)shiverMarks(x,gh.head[0],gh.head[1]+70,t);
 if(gh&&t>3.8&&t<4.5)bulb(x,gh.head[0]+6,gh.head[1]-138,pop(t,3.85,4.5),t);
 if(ch&&t>4.82&&t<5.7)qmark(x,ch.head[0]-4,ch.head[1]-130,pop(t,4.85,5.7),t);
 if(G.fly)speedLines(x,G.fly.c[0]+150,G.fly.c[1]-70,-1,t);
 if(t>21.84&&t<22.6)for(let i=0;i<5;i++)puff(x,LAND_X+(i-2)*46,FL-30-(i%2)*40,seg(t,21.86+i*.03,22.55),1.3);
 if(t>4.0&&t<4.6)for(let i=0;i<3;i++)puff(x,SNOW_X+(i-1)*44,FL-12,seg(t,4.02+i*.04,4.6),.6);
 if(t>24.95&&t<25.6)for(let i=0;i<3;i++)puff(x,LAND_X+(i-1)*44,FL-12,seg(t,24.97+i*.04,25.6),.6);
 for(const W_ of [GW2,CW1,CW2,GRW])for(const pt of W_.plants){const X=W_.at(pt).cx;if(X>WX)continue;const u=(t-pt)/.45;if(u>0&&u<1)puff(x,X-26*W_.dir,FL-8,u,.42)}
 if(t>10.98&&t<11.3){const k=1-seg(t,10.98,11.3);star(x,846,FL-250,30*k,k)}
}

// ---------------- caption, subtitles, grade ----------------
const CAPTION=["pov: it's -20\u00B0 outside,",'but the jail has heating'];
function subtitle(x,t){let L=null,c=null;
 for(let li=0;li<LINES.length;li++){const ln_=LINES[li],nx=LINES[li+1];for(let ci=0;ci<ln_.chunks.length;ci++){const ch=ln_.chunks[ci],w0=ln_.words[ch[0]],wl=ln_.words[ch[ch.length-1]],nc=ln_.chunks[ci+1];
   const a=w0[1]-.06,b=nc?ln_.words[nc[0]][1]-.04:Math.min(wl[2]+.45,nx?nx.words[0][1]-.06:99);if(t>=a&&t<b){L=ln_;c=ch}}}
 if(!L)return;const words=c.map(i=>L.words[i]);
 x.save();x.font='62px Pop, sans-serif';x.textBaseline='middle';x.textAlign='left';x.lineJoin='round';
 const sp=26,ws=words.map(w=>x.measureText(w[0]).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1),sc=Math.min(1,960/tot);
 x.translate(W/2,1440);x.scale(sc,sc);let X=-tot/2;
 const st=words[0][1],k=seg(t,st-.06,st+.06);x.globalAlpha=k;
 words.forEach((w,i)=>{const on=t>=w[1]&&(i==words.length-1?t<w[2]+.25:t<words[i+1][1]),col=on?'#FFE14D':'#FFFFFF',up=on?1.08:1;
  x.save();x.translate(X+ws[i]/2,0);x.scale(up,up);x.lineWidth=13;x.strokeStyle='#000';x.strokeText(w[0],-ws[i]/2,0);x.fillStyle=col;x.fillText(w[0],-ws[i]/2,0);x.restore();X+=ws[i]+sp});
 x.restore()}
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.16)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F976}',56+w2+16,178+78-2);x.restore();
 subtitle(x,t)}

// ---------------- camera: one cut-away set, slow pushes, a pan into the station and one punch-in ----------------
const CK=[[0,[560,1070,1.15]],[1.0,[560,1070,1.15]],[3.6,[520,1110,1.6]],[4.5,[495,1125,1.95]],[8.95,[495,1125,1.95]],[10.4,[740,1120,1.6]],[11.3,[950,1115,2.15]],
 [16.0,[950,1115,2.15]],[16.6,[820,1110,1.7]],[19.3,[830,1105,1.75]],[19.45,[905,1060,2.5]],[21.15,[905,1062,2.58]],[21.32,[720,1110,1.5]],[22.0,[480,1120,1.85]],[24.8,[470,1120,1.9]],[28.3,[465,1125,2.0]]];
const CAM=t=>{const v=kv(t,CK);return {x:v[0]+Math.sin(t*.7)*3,y:v[1]+Math.cos(t*.55)*2.5,z:v[2]*(1+.007*Math.sin(t*.43))}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:.4,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#A9DBF6';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {guy:[...GW2.plants],cop:[...CW1.plants,...CWB.plants,...CWF.plants,...CW3.plants,...CW2.plants],gran:[...GRW.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
say(0.85,'copbite');say(2.5,'copbite');
say(3.88,'idea');say(4.0,'standup');say(4.78,'snatch');say(5.0,'munch');
say(6.95,'chirp');say(7.0,'cuffsout');say(8.44,'gulp');say(8.68,'cuffs');
GW2.plants.forEach(t=>say(t,GW2.at(t).cx>WX?'stepin':'stepsnow'));
CW1.plants.forEach(t=>say(t,CW1.at(t).cx>WX?'stepin2':'stepsnow2'));
say(11.0,'clank');say(11.22,'boing');say(11.62,'slurp');
[12.59,12.83,13.07,13.31].forEach(t=>say(t,'pat'));
say(16.25,'creak');[...CWB.plants,...CWF.plants,...CW3.plants].forEach(t=>say(t,'stepin2'));
say(18.75,'spoon');say(18.92,'scratch');
say(21.22,'grab');say(21.32,'fling');say(21.86,'thud');
CW2.plants.forEach(t=>say(t,CW2.at(t).cx>WX?'stepin2':'stepsnow2'));
GRW.plants.forEach(t=>say(t,'stepgran'));
say(22.3,'scarf');say(22.3,'musicback');
say(23.8,'box');say(25.0,'snatch2');say(25.3,'munch2');
[25.64,25.92,26.21,26.49].forEach(t=>say(t,'clap'));
say(26.08,'facepalm');
