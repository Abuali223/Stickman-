// ===== "pov: the smartest business duo in town (part 3)" =====
// Purple hides behind a hedge with a leaf blower and blows people's hats off. Every hat lands on the stand
// at Red's hat stall, and Red sells each one back to its owner. A bald man only enjoys the breeze, so Purple
// checks the nozzle, blows his own hat onto the stand, and Red sells it to him for $50.
// One wide, mostly static shot on the same sunny street as parts 1 and 2; no voices.
const DUR=15.6, CUTS=[0,117,234,351,468];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1574, BFL=1548, S=1.15;
const COL={A:'#8E5BD8',B:'#E5483B',C1:'#3D8EEA',C2:'#F07FB0',C3:'#3FAE6A'};
const AX=245, ADY=74;                  // Purple, crouched behind the hedge (body lowered by ADY)
const BX=790;                          // Red, behind the counter
const BLAST=520, SB=585, SBA=575;      // where a walker gets blown; where a customer pays; where Purple pays
const STO=[955,1290];                  // a hat's "head centre" when it sits on the stand
const CASHP=[735,1312], HOG=[675,1235];// the cash on the counter; Red's hand when he hands a hat over
const HEDGE=[86,410];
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
 x.beginPath();const n=14;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?62:96;x.lineTo(Math.cos(a)*r*1.5,Math.sin(a)*r*.75)}x.closePath();fs(x,col,6);txt(x,s,0,2,size,'#FFFFFF',INK,10);x.restore()}// ---------------- the street (same look as parts 1 and 2) ----------------
function sky(x,t){const g=x.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#2A90DE');g.addColorStop(1,'#BFE8FB');x.fillStyle=g;x.fillRect(-600,-600,2400,2800);
 const S_=[900,470],gl=x.createRadialGradient(S_[0],S_[1],60,S_[0],S_[1],330);gl.addColorStop(0,'rgba(255,246,180,.85)');gl.addColorStop(1,'rgba(255,246,180,0)');x.fillStyle=gl;x.fillRect(S_[0]-340,S_[1]-340,680,680);
 x.save();x.translate(S_[0],S_[1]);x.rotate(t*.12);x.fillStyle='rgba(255,232,120,.55)';for(let i=0;i<12;i++){x.rotate(TAU/12);x.beginPath();x.moveTo(-16,-102);x.lineTo(16,-102);x.lineTo(0,-170-(i%2)*26);x.closePath();x.fill()}x.restore();
 ell(x,S_[0],S_[1],86,86);fs(x,'#FFD739',6,'#F0A51C');ell(x,S_[0]-20,S_[1]-22,44,40);x.fillStyle='rgba(255,250,200,.55)';x.fill();
 cloud(x,640+t*7,330,.85);cloud(x,1040-t*4,700,.6);cloud(x,330+t*3,30,.7)}
function cloud(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);const p=()=>{x.beginPath();x.moveTo(-120,30);x.arc(-80,10,42,Math.PI*.6,Math.PI*1.6);x.arc(-20,-20,60,Math.PI*1.1,Math.PI*1.9);x.arc(55,-4,48,Math.PI*1.3,Math.PI*.15);x.lineTo(-120,30);x.closePath()};
 p();x.fillStyle='#fff';x.fill();x.save();p();x.clip();x.fillStyle='rgba(150,200,235,.35)';x.fillRect(-200,14,400,60);x.restore();x.restore()}
function skyline(x){const B=[[150,1060,120,'#A7C3E4'],[300,990,110,'#94B4DC'],[520,1040,120,'#A7C3E4'],[630,1130,110,'#94B4DC'],[730,980,140,'#B5CDEB'],[860,1090,100,'#9DBBE0'],[950,1010,150,'#AEC8E8']];
 for(const [X,Y,w,c] of B){rr(x,X,Y,w,1460-Y,4);fs(x,c,3,'#7593BE');x.fillStyle='rgba(255,255,255,.4)';for(let yy=Y+26;yy<1420;yy+=56)for(let xx=X+18;xx<X+w-20;xx+=34)x.fillRect(xx,yy,16,24)}}
function street(x){x.fillStyle='#DCD6CE';x.fillRect(-400,1452,1900,176);x.strokeStyle='#C2BBB1';x.lineWidth=3;
 x.beginPath();x.moveTo(-400,1536);x.lineTo(1500,1536);for(let X=-280;X<1500;X+=140){x.moveTo(X,1452);x.lineTo(X-14,1628)}x.stroke();
 x.fillStyle='#C9C2B8';x.fillRect(-400,1626,1900,18);x.fillStyle='#A39C92';x.fillRect(-400,1644,1900,22);
 const g=x.createLinearGradient(0,1666,0,2100);g.addColorStop(0,'#55575F');g.addColorStop(1,'#686A72');x.fillStyle=g;x.fillRect(-400,1666,1900,700);
 x.fillStyle='#F1EEE6';for(let X=-300;X<1500;X+=220)x.fillRect(X,1812,110,14);ln(x,[-400,1626],[1500,1626],3,'#8F887E')}
function windowW(x,X,Y,w,h,glass){rr(x,X-8,Y-8,w+16,h+16,6);fs(x,'#FFF4E6',5);rr(x,X,Y,w,h,3);fs(x,glass,4);x.save();rr(x,X,Y,w,h,3);x.clip();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(X+w*.2,Y);x.lineTo(X+w*.45,Y);x.lineTo(X,Y+h*.6);x.lineTo(X,Y+h*.3);x.closePath();x.fill();x.restore();
 ln(x,[X+w/2,Y],[X+w/2,Y+h],4);ln(x,[X,Y+h*.45],[X+w,Y+h*.45],4);rr(x,X-14,Y+h+6,w+28,14,4);fs(x,'#EBDCCB',4)}
// the peach corner building from parts 1 and 2 (its door is behind the hedge now)
function building(x){x.beginPath();x.rect(-80,380,250,1074);fs(x,'#F6C9A3',6);x.fillStyle='#E7AE84';x.fillRect(146,383,22,1068);
 rr(x,-90,356,272,36,6);fs(x,'#E09B6C',6);rr(x,-90,1100,272,26,4);fs(x,'#E7AE84',5);x.fillStyle='#D9A27A';x.fillRect(-77,1424,245,27);ln(x,[-80,1424],[168,1424],4);
 windowW(x,6,460,104,140,'#86CDEF');windowW(x,6,700,104,140,'#86CDEF');windowW(x,6,940,104,120,'#86CDEF')}
function shadow(x,X,Y,s){ell(x,X+8,Y+4,58*s,11*s);x.fillStyle='rgba(90,70,50,.22)';x.fill()}

// ---------------- Purple's hiding place: a trimmed hedge ----------------
function hedgePath(x){const [X0,X1]=HEDGE;x.beginPath();x.moveTo(X0,1566);x.lineTo(X0,1336);
 x.quadraticCurveTo(108,1288,150,1312);x.quadraticCurveTo(180,1284,212,1318);x.quadraticCurveTo(246,1306,280,1320);x.quadraticCurveTo(312,1286,346,1312);x.quadraticCurveTo(380,1288,X1,1336);
 x.lineTo(X1,1566);x.closePath()}
function hedge(x){ell(x,248,1566,180,14);x.fillStyle='rgba(90,70,50,.22)';x.fill();
 hedgePath(x);x.fillStyle='#4CA845';x.fill();x.save();hedgePath(x);x.clip();
 x.fillStyle='rgba(0,0,0,.12)';x.fillRect(60,1480,400,100);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(60,1300,400,26);
 x.strokeStyle='rgba(30,90,30,.55)';x.lineWidth=4;x.lineCap='round';
 for(const [X,Y] of [[120,1370],[190,1420],[260,1360],[330,1430],[380,1380],[150,1500],[230,1490],[310,1520],[110,1450],[360,1490],[280,1440],[205,1350]]){x.beginPath();x.arc(X,Y,13,Math.PI*1.1,Math.PI*1.9);x.stroke()}
 x.restore();hedgePath(x);fs(x,null,6)}

// ---------------- the hats ----------------
// a hat's origin is the centre of the head it sits on; size in rig units (head radius 60). dir: which way a cap's peak points.
const HT={cap:{top:88,g:[-62,-40]},sun:{top:110,g:[-70,-54]},bucket:{top:98,g:[-70,-46]}};
function hat(x,type,X,Y,a,s,dir=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);
 if(type=='cap'||type=='green'){const c=type=='cap'?'#FF9F1C':'#3FAE6A',c2=type=='cap'?'#F07F12':'#2F8E52';
  x.beginPath();x.moveTo(-52,-36);x.bezierCurveTo(-52,-104,52,-104,52,-36);x.closePath();fs(x,c,5);
  ln(x,[0,-88],[0,-38],3,'rgba(35,27,34,.35)');ln(x,[-26,-80],[-30,-38],3,'rgba(35,27,34,.25)');ln(x,[26,-80],[30,-38],3,'rgba(35,27,34,.25)');
  ell(x,0,-88,8,5);fs(x,c2,3.5);x.beginPath();x.moveTo(dir*20,-40);x.quadraticCurveTo(dir*70,-46,dir*94,-32);x.quadraticCurveTo(dir*60,-26,dir*20,-32);x.closePath();fs(x,c2,5)}
 else if(type=='sun'){ell(x,0,-54,92,17);fs(x,'#F2D48A',5);x.beginPath();x.moveTo(-46,-56);x.quadraticCurveTo(-48,-112,0,-112);x.quadraticCurveTo(48,-112,46,-56);x.closePath();fs(x,'#F2D48A',5);
  x.fillStyle='#F27BB0';x.fillRect(-46,-74,92,14);x.lineWidth=3.5;x.strokeStyle=INK;x.strokeRect(-46,-74,92,14);
  for(let i=0;i<5;i++){const an=i*TAU/5;ell(x,30+Math.cos(an)*9,-67+Math.sin(an)*9,7,7);fs(x,'#FFFFFF',2.5)}ell(x,30,-67,6,6);fs(x,'#FFD23F',2.5);
  x.strokeStyle='rgba(150,110,40,.35)';x.lineWidth=2.5;for(const q of [-30,-10,10]){x.beginPath();x.moveTo(q,-80);x.lineTo(q*.8,-106);x.stroke()}}
 else if(type=='bucket'){x.beginPath();x.moveTo(-44,-48);x.lineTo(-38,-96);x.quadraticCurveTo(0,-104,38,-96);x.lineTo(44,-48);x.closePath();fs(x,'#5E3BA8',5);
  x.beginPath();x.moveTo(-50,-52);x.lineTo(50,-52);x.lineTo(72,-38);x.quadraticCurveTo(0,-26,-72,-38);x.closePath();fs(x,'#6E48BD',5);
  x.setLineDash([6,6]);ln(x,[-40,-60],[40,-60],2.5,'rgba(255,255,255,.55)');ln(x,[-58,-40],[58,-40],2.5,'rgba(255,255,255,.45)');x.setLineDash([])}
 else if(type=='beanie'){x.beginPath();x.moveTo(-54,-36);x.bezierCurveTo(-54,-104,54,-104,54,-36);x.closePath();x.save();x.clip();for(let i=0;i<6;i++){x.fillStyle=i%2?'#FFFFFF':'#3D8EEA';x.fillRect(-60,-110+i*14,120,14)}x.restore();
  x.beginPath();x.moveTo(-54,-36);x.bezierCurveTo(-54,-104,54,-104,54,-36);x.closePath();fs(x,null,5);rr(x,-58,-46,116,18,8);fs(x,'#3D8EEA',5);ell(x,0,-98,12,12);fs(x,'#FFFFFF',4)}
 x.restore()}

// ---------------- Red's hat stall ----------------
function awning(x,x0,x1,y,col){const n=8,w=x1-x0;const aw=()=>{x.beginPath();x.moveTo(x0,y);x.lineTo(x1,y);x.lineTo(x1+10,y+58);for(let i=0;i<n;i++){const xa=x1+10-i*((w+20)/n),xb=x1+10-(i+1)*((w+20)/n);x.quadraticCurveTo((xa+xb)/2,y+88,xb,y+58)}x.closePath()};
 aw();x.fillStyle='#FFF8F0';x.fill();x.save();aw();x.clip();x.fillStyle=col;const sw=(w+20)/n;for(let i=0;i<n;i++)x.fillRect(x0-10+i*sw,y-20,sw/2,130);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(x0-30,y+52,w+60,40);x.restore();aw();fs(x,null,5.5)}
function board(x,X0,X1,Y0,Y1){rr(x,X0,Y0,X1-X0,Y1-Y0,14);fs(x,'#FFF8EC',6.5)}
function sunIcon(x,X,Y,r){x.save();x.translate(X,Y);x.fillStyle='#FFC43D';for(let i=0;i<8;i++){x.rotate(TAU/8);x.beginPath();x.moveTo(-5,-r-3);x.lineTo(5,-r-3);x.lineTo(0,-r-13);x.closePath();x.fill()}ell(x,0,0,r,r);fs(x,'#FFD739',3.5,'#E89B16');x.restore()}
function stallBack(x,t){
 for(const X of [606,994]){rr(x,X-9,1000,18,330,4);fs(x,'#9C5F34',5)}
 // the back wall of the stall, with two hats on display
 rr(x,612,1030,376,290,6);fs(x,'#F3E3C8',4);x.fillStyle='rgba(120,80,40,.08)';for(let X=630;X<980;X+=44)x.fillRect(X,1034,22,282);
 for(const [X,k,Y] of [[878,'green',1132],[950,'beanie',1140]]){hat(x,k,X,Y,0,.62,1);ell(x,X,1080,6,6);fs(x,'#9C5F34',3)}
 awning(x,592,1008,986,'#E5483B');
 board(x,624,988,842,976);txt(x,'HATS',806,912,74,'#2A2328');sunIcon(x,680,910,22);sunIcon(x,932,910,22);
 const w=Math.sin(t*2.2)*.03;hat(x,'cap',806,900,w,1.45,1)}
// a little stand on the counter: every blown hat lands here
function stand(x){ln(x,[STO[0],STO[1]-16],[STO[0],1312],12,INK);ln(x,[STO[0],STO[1]-16],[STO[0],1312],6,'#B97A45');
 ell(x,STO[0],1312,34,8);fs(x,'#9C5F34',4.5);ell(x,STO[0],STO[1]-22,20,20);fs(x,'#B97A45',4.5)}
// the price tag on the stand: $10, then $20, then $50
function standTag(x,t){const F=[[0,'$10'],[5.95,'$20'],[11.6,'$50']];let s='$10';for(const [tt,v] of F)if(t>=tt)s=v;
 let sq=1;for(const [tt] of F.slice(1)){const d=t-tt;if(d>-.08&&d<.08)sq=Math.min(sq,Math.abs(d)/.08)}
 const N=[946,1346];ln(x,N,[N[0]-4,1366],3.5);ell(x,N[0],N[1],5,5);x.fillStyle=INK;x.fill();x.save();x.translate(N[0]-4,1396);x.scale(1.5*Math.max(.06,sq),1.5);x.rotate(-.05);
 x.beginPath();x.moveTo(30,-18);x.lineTo(-24,-18);x.quadraticCurveTo(-32,-18,-32,-10);x.lineTo(-32,10);x.quadraticCurveTo(-32,18,-24,18);x.lineTo(30,18);x.lineTo(42,0);x.closePath();fs(x,'#FFF3C4',4);
 txt(x,s,-2,1,26,s=='$50'?'#C22F2A':'#2A2328');x.restore()}
function counterFront(x){rr(x,600,1338,400,226,4);fs(x,'#B87644',6);x.strokeStyle='rgba(60,30,15,.35)';x.lineWidth=4;x.beginPath();for(let X=664;X<1000;X+=64){x.moveTo(X,1342);x.lineTo(X,1560)}x.stroke();
 rr(x,588,1316,424,26,6);fs(x,'#D79B62',6)}
function bill(x,X,Y,a,s=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);rr(x,-30,-15,60,30,4);fs(x,'#7CC576',3.5);ell(x,0,0,9,9);fs(x,'#5FA85A',2.5);txt(x,'$',0,1,15,INK);x.restore()}
function cashFan(x,X,Y,a,s,n=4,spread=1){for(let i=0;i<n;i++)bill(x,X,Y-8,a-.5*spread+i*(spread/(n-1||1)),s)}
function cashPile(x,n){for(let i=0;i<n;i++)bill(x,CASHP[0]+(i%2?8:-6),CASHP[1]-4-i*5,(i%2?.12:-.1),1)}
// a price card Red holds up
function cardUp(x,H,s,label){x.save();x.translate(H[0],H[1]);x.scale(s,s);x.rotate(-.06);ln(x,[0,-6],[0,-20],6,'#7A4A2E');rr(x,-58,-86,116,66,6);fs(x,'#FFF3C4',5);txt(x,label,0,-52,42,'#C22F2A');x.restore()}

// ---------------- the leaf blower and its wind ----------------
// b = {B: motor (behind the hedge), C: bend of the tube, T: tube end}; the nozzle points along C->T
function blower(x,b){if(!b)return;const {B,C,T}=b;
 rr(x,B[0]-40,B[1]-24,64,50,12);fs(x,'#F2A23A',5);
 x.beginPath();x.moveTo(B[0],B[1]);x.quadraticCurveTo(C[0],C[1],T[0],T[1]);x.lineCap='round';x.lineWidth=30;x.strokeStyle=INK;x.stroke();x.lineWidth=20;x.strokeStyle='#F2A23A';x.stroke();
 const a=Math.atan2(T[1]-C[1],T[0]-C[0]);x.save();x.translate(T[0],T[1]);x.rotate(a);x.beginPath();x.moveTo(-8,-14);x.lineTo(30,-19);x.lineTo(30,19);x.lineTo(-8,14);x.closePath();fs(x,'#3A3A44',5);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,-12,24,5);x.restore()}
const nozzle=b=>{const a=Math.atan2(b.T[1]-b.C[1],b.T[0]-b.C[0]);return {M:[b.T[0]+Math.cos(a)*30,b.T[1]+Math.sin(a)*30],a}};
function leaf(x,X,Y,a){x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(-13,0);x.quadraticCurveTo(0,-10,13,0);x.quadraticCurveTo(0,10,-13,0);x.closePath();fs(x,'#6CC04A',3);ln(x,[-10,0],[10,0],2,'rgba(35,27,34,.5)');x.restore()}
function wind(x,M,a,len,k,t){if(k<=0)return;x.save();x.translate(M[0],M[1]);x.rotate(a);
 for(let i=0;i<7;i++){const ph=frac(t*3.1+i/7+(i%2)*.37),X=ph*len,yy=(i-3)*7*(.5+ph*1.3),L=34+40*ph;x.globalAlpha=k*Math.min(1,ph*5)*(1-ph*.85);
  x.beginPath();x.moveTo(X,yy);x.quadraticCurveTo(X+L/2,yy+7*Math.sin(t*24+i*2),X+L,yy);x.lineCap='round';x.lineWidth=9;x.strokeStyle=INK;x.stroke();x.lineWidth=4.5;x.strokeStyle='#FFFFFF';x.stroke()}
 for(let i=0;i<3;i++){const ph=frac(t*2.2+i/3),X=ph*len*1.05,yy=(i-1)*14*(.4+ph);x.globalAlpha=k*Math.min(1,ph*6)*(1-ph);leaf(x,X,yy,t*11+i*2)}
 x.restore();x.globalAlpha=1}
function sparkle(x,X,Y,r,a=1){x.save();x.globalAlpha=a;x.translate(X,Y);x.beginPath();for(let i=0;i<8;i++){const rr_=i%2?r*.28:r,an=i*Math.PI/4;x.lineTo(Math.cos(an)*rr_,Math.sin(an)*rr_)}x.closePath();fs(x,'#FFFFFF',3);x.restore()}
function dust(x,X,Y,u,s=1){if(u<=0||u>=1)return;x.save();x.globalAlpha=(1-u)*.8;const r=(10+22*ease(u))*s;for(const [dx,k] of [[0,1],[-r*.9,.7],[r*.9,.75]]){ell(x,X+dx,Y-r*.4-u*10,r*k,r*k*.75);fs(x,'#EEE8DF',3,'rgba(35,27,34,.4)')}x.restore()}
// ---------------- the people ----------------
const rig=(X,Y,s,w)=>[(w[0]-X)/s,(w[1]-Y)/s];          // world point -> rig coords of someone standing at X on floor Y
const BLINKS=[1.1,3.9,5.6,8.3,9.9,12.9,14.8];
const G=18*S;                                           // half a standing stance
const headW=p=>{const dy=(p.dy||0)+(p.bob||0),hc=rot([0,-328+dy],[0,-150+dy],p.lean||0);return [p.x+hc[0]*p.s,p.y+hc[1]*p.s]};
const HO=k=>[HOG[0],HOG[1]+(HT[k].top-8)*S];            // a hat's origin while Red holds it out by the crown
const SGRIP=k=>[STO[0],STO[1]-(HT[k].top-8)*S];          // Red's hand when he lifts a hat off the stand
// the three hats that get blown off: when, where they land, and when Red sells each one back (P)
const HAT=[{who:'c1',type:'cap',off:1.68,land:2.32,P:3.4,arc:260,spin:1},
           {who:'c2',type:'sun',off:5.08,land:5.84,P:6.75,arc:250,spin:1},
           {who:'A',type:'bucket',off:10.56,land:11.46,P:13.75,arc:520,spin:2}];

// buying your own hat back, all with the right hand (the side facing Red): pay, grab the hat by its front edge, lift it onto the head
function buyer(o,P,t,type,bills){const p=o.p,X=p.x,head=[X,FL-328*S],g=[-HT[type].g[0]*S,HT[type].g[1]*S],ho=HO(type),rest=[50,-124];
 const hg=rig(X,FL,S,[ho[0]+g[0],ho[1]+g[1]]);
 let R=rest;R=mixA(R,rig(X,FL,S,[CASHP[0]-12,CASHP[1]-10]),ease(seg(t,P-.12,P+.03)));R=mixA(R,hg,ease(seg(t,P+.08,P+.28)));
 if(t<P+.03&&t>=P-.3)o.hold.r={k:'bills',n:bills};
 if(t>=P+.3&&t<P+.6){const u=ease(seg(t,P+.32,P+.6)),org=[lerp(ho[0],head[0],u),lerp(ho[1],head[1],u)-34*Math.sin(Math.PI*u)];
  R=rig(X,FL,S,[org[0]+g[0],org[1]+g[1]]);o.hat={type,X:org[0],Y:org[1],a:0,dir:1}}
 if(t>=P+.6)R=mixA(rig(X,FL,S,[head[0]+g[0],head[1]+g[1]]),rest,ease(seg(t,P+.62,P+.9)));
 p.hands.r=R}

// two customers: walk in, the hat flies off, pat the head, look around, spot it, buy it back, walk off
const C1={id:'c1',col:COL.C1,hat:0,W:walker({x0:-140,x1:BLAST,t0:.2,t1:1.7,n:5}),M:walker({x0:BLAST,x1:SB,t0:2.78,t1:3.08,n:2}),X:walker({x0:SB,x1:1270,t0:4.3,t1:5.4,n:5}),
 b:[1.55,2.05],look:2.4,see:2.72,bills:1};
const C2={id:'c2',col:COL.C2,hat:1,W:walker({x0:-140,x1:BLAST,t0:3.55,t1:5.05,n:5,lift:38,bob:9}),M:walker({x0:BLAST,x1:SB,t0:6.1,t1:6.4,n:2,lift:38}),X:walker({x0:SB,x1:1270,t0:7.65,t1:8.75,n:5,lift:38}),
 b:[4.95,5.45],look:5.8,see:6.05,bills:2};
const CUST=[C1,C2];
function custState(c,t){const H=HAT[c.hat],f={eyes:'dot',mouth:c.hat?'grin':'smile',turn:.5,look:[.5,0],blink:blinkAt(t,BLINKS.map(v=>v+c.hat*.3))};
 const p={id:c.id,x:-300,y:FL,s:S,col:c.col,f,turn:.5,hands:{l:[-50,-124],r:[50,-124]}};const o={p,hold:{},hat:null};
 if(t<H.off||t>=H.P+.6)o.hat={type:H.type,head:true};
 if(t<c.W.t1){const w=c.W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]};
  if(t>c.b[0]){f.eyes='squeeze';f.mouth='o';f.open=.5}return o}
 if(t<c.M.t0){p.x=BLAST;p.feet={l:[BLAST-G,FL],r:[BLAST+G,FL]};
  p.lean=.1*seg2(t,c.W.t1,c.W.t1+.1,c.b[1]-.05,c.b[1]+.12);
  if(t<c.b[1]){f.eyes='squeeze';f.mouth='o';f.open=.6}
  const ph=seg2(t,c.b[1]-.06,c.b[1]+.18,c.look-.1,c.look+.12);
  if(ph>0){const pat=Math.abs(Math.sin((t-c.b[1])*13))*9*ph;p.hands.l=mixA(p.hands.l,[-42,-372+pat],ease(ph));p.hands.r=mixA(p.hands.r,[42,-372+pat],ease(ph));
   if(t>=c.b[1]){f.eyes='wide';f.mouth='o';f.open=.4;f.look=[0,-.9];f.brow=1}}
  if(t>=c.look&&t<c.see){const u=seg(t,c.look,c.see);f.turn=u<.5?-.5:.5;p.turn=f.turn;f.look=u<.5?[-.8,0]:[.8,-.1];f.mouth='o';f.open=.2;f.brow=.6}
  if(t>=c.see){f.eyes='wide';f.look=[.9,.1];f.mouth='o';f.open=.5;f.brow=1.2}
  return o}
 if(t<c.M.t1){const w=c.M.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;f.look=[.9,.1];f.brow=.6;f.mouth='o';f.open=.2;return o}
 if(t<c.X.t0){p.x=SB;p.feet={l:[SB-G,FL],r:[SB+G,FL]};f.look=[.8,0];buyer(o,H.P,t,H.type,c.bills);
  if(t<H.P+.6){f.mouth='o';f.open=.15;f.brow=.3}else{f.eyes='happy';f.mouth='grin'}return o}
 const w=c.X.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;f.eyes='happy';f.mouth='grin';const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]};return o}

// the bald man: nothing to blow off, he just enjoys the breeze and thanks Purple
const C3={id:'c3',col:COL.C3,W:walker({x0:-140,x1:BLAST,t0:7.0,t1:8.5,n:5}),X:walker({x0:BLAST,x1:1270,t0:9.62,t1:10.62,n:5})};
function baldState(t){const c=C3,f={eyes:'dot',mouth:'smile',turn:.5,look:[.5,0],stache:true,blink:blinkAt(t,BLINKS.map(v=>v+.6))};
 const p={id:'c3',x:-300,y:FL,s:S,col:c.col,f,turn:.5,hands:{l:[-50,-124],r:[50,-124]}};const o={p,hold:{},bald:true};
 if(t<c.W.t1){const w=c.W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]};return o}
 if(t<c.X.t0){p.x=BLAST;p.feet={l:[BLAST-G,FL],r:[BLAST+G,FL]};
  const bl=seg2(t,8.5,8.64,9.1,9.24);if(bl>0){f.eyes='happy';f.mouth='smile';f.blush=true;p.tilt=-.12*ease(bl);p.hands={l:mixA(p.hands.l,[-80,-160],ease(bl)),r:mixA(p.hands.r,[80,-160],ease(bl))}}
  const th=seg2(t,9.22,9.36,9.5,9.62);if(th>0){p.turn=-.5;f.turn=-.5;f.look=[-.8,0];p.hands.l=mixA(p.hands.l,[-112,-262],ease(th));if(th>.6)p.finger={l:-Math.PI/2};f.eyes='happy';f.mouth='grin'}
  return o}
 const w=c.X.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;f.eyes='happy';const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]};return o}

// Purple, crouched behind the hedge with the leaf blower
const AIM={C:[360,1240],T:[426,1206]},FACE={C:[392,1268],T:[330,1248]},DOWN={C:[340,1300],T:[352,1338]};
const BLASTS=[[1.55,2.05],[4.95,5.45],[8.4,9.2]];
const WA=walker({x0:AX,x1:SBA,t0:12.0,t1:12.8,n:4,y:BFL});
const ANG={browAng:1.2,brow:-.2,mouth:'teeth'};
const AP=t=>{const f={eyes:'dot',mouth:'smirk',turn:.4,look:[.6,0],blink:blinkAt(t,BLINKS.map(v=>v+.4))};
 const p={id:'A',x:AX,y:BFL,s:S,col:COL.A,f,turn:.4,dy:ADY,feet:{l:[AX-G,BFL],r:[AX+G,BFL]},hands:{l:[39,-177],r:[67,-181]},noSkate:true,kneeDir:1};
 const H=HAT[2],o={p,hold:{},hat:(t<H.off||t>=H.P+.6)?{type:'bucket',head:true}:null,blower:null,wind:0,front:false};
 if(t<11.75){
  let C=AIM.C,T=AIM.T,k=0;
  for(const [a,b] of BLASTS)k=Math.max(k,seg2(t,a,a+.06,b-.08,b));
  if(t>=9.6&&t<10.02){const j=seg2(t,9.6,9.65,9.95,10.02);T=[T[0]+Math.sin(t*61)*7*j,T[1]+Math.cos(t*47)*6*j]}
  const tu=ease(seg(t,10.0,10.3));C=mixA(C,FACE.C,tu);T=mixA(T,FACE.T,tu);
  const dn=ease(seg(t,11.05,11.45));C=mixA(C,DOWN.C,dn);T=mixA(T,DOWN.T,dn);
  const fk=seg2(t,10.5,10.55,10.9,10.98);if(fk>0)k=fk;
  o.blower={B:[300,1352],C,T};o.wind=k;
  if(t<1.2){f.mouth='grin';f.look=[-.7,0]}
  for(const [a,b] of BLASTS)if(t>=a&&t<Math.min(b+.2,8.8)){f.mouth='teeth';f.look=[.8,-.1]}
  if(k>0)p.dy=ADY+Math.sin(t*70)*1.6;
  for(const T0 of [2.35,5.88]){const q=seg2(t,T0,T0+.08,T0+.55,T0+.65);if(q>0){f.eyes='happy';f.mouth='grin';p.dy=ADY-Math.abs(Math.sin(t*22))*5*q}}
  if(t>=8.8&&t<9.6){f.mouth='o';f.open=.2;f.brow=.8;f.look=[.8,0]}
  if(t>=9.6&&t<10.3){f.mouth='frown';f.brow=.4;f.browAng=.6;f.look=[.7,-.3]}
  if(t>=10.3&&t<10.5){f.eyesL='closed';f.eyesR='wide';f.look=[.9,0];f.mouth='o';f.open=.1}
  if(t>=10.5&&t<10.98){f.eyes='squeeze';f.mouth='o';f.open=1.3;p.tilt=-.26*ease(seg(t,10.5,10.6));p.dy=ADY+Math.sin(t*80)*2}
  if(t>=10.98){p.tilt=-.26*(1-ease(seg(t,10.98,11.25)));f.eyes='half';f.mouth='wavy';f.look=t<11.46?[.3,-.9]:[.9,-.1];
   if(t>=11.5){f.eyes='dot';Object.assign(f,ANG);f.look=[.9,0]}}}
 if(t>=10.98){p.red=.8*seg(t,11.0,12.2)*(1-.6*seg(t,14.4,15.4));f.sweat=seg(t,11.3,11.6)}
 if(t>=11.75&&t<12.0){const u=ease(seg(t,11.75,12.0));p.dy=ADY*(1-u);p.hands={l:mixA([39,-177],[-50,-124],u),r:mixA([67,-181],[50,-124],u)};Object.assign(f,ANG);f.look=[.9,0]}
 if(t>=12.0&&t<12.8){const w=WA.at(t),oy=(FL-BFL)*seg(w.cx,430,SBA);p.dy=0;p.x=w.cx;p.y=BFL+oy;p.feet={l:[w.l[0],w.l[1]+oy],r:[w.r[0],w.r[1]+oy]};p.bob=w.bob;p.kneeDir=w.moving?1:0;
  const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]};Object.assign(f,ANG);f.look=[.8,0];f.turn=.5;p.turn=.5}
 if(t>=12.8){p.dy=0;p.x=SBA;p.y=FL;p.feet={l:[SBA-G,FL],r:[SBA+G,FL]};p.hands={l:[-50,-124],r:[50,-124]};f.turn=.5;p.turn=.5;f.look=[.8,0];
  const pt=seg2(t,12.85,13.0,13.15,13.3);
  if(t<13.3){Object.assign(f,ANG);if(pt>0){p.hands.r=mixA(p.hands.r,[124,-238],ease(pt));if(pt>.6)p.finger={r:0};p.hands.l=mixA(p.hands.l,[-40,-160],ease(pt));f.look=[.9,-.2]}}
  else{f.eyes='half';f.mouth='flat';f.look=[.7,0];buyer(o,H.P,t,'bucket',4)}}
 o.front=p.x>465;return o};

// Red, behind the hat counter
const BP=t=>{const f={eyes:'dot',mouth:'smile',turn:-.3,look:[-.4,0],blink:blinkAt(t,BLINKS.map(v=>v+.9))};
 const p={id:'B',x:BX,y:BFL,s:S,col:COL.B,f,turn:-.3,feet:{l:[BX-G,BFL],r:[BX+G,BFL]},hands:{l:[-52,-206],r:[52,-206]},noSkate:true};const o={p,hold:{},hat:null};
 if(t<1.2){f.mouth='smirk';f.look=[-.9,0];if(t>.5&&t<.85)f.eyesL='closed'}
 for(const T0 of [2.32,5.84])if(t>=T0&&t<T0+.5){f.mouth='bigGrin';f.open=.4;f.eyes='happy';f.look=[.7,0];f.turn=.4;p.turn=.4}
 // holds up a price card
 for(const [a,b,s] of [[5.9,6.42,'$20'],[11.5,12.4,'$50']]){const k=seg2(t,a,a+.15,b-.15,b);if(k>0){p.hands.l=mixA(p.hands.l,[-110,-232],ease(k));if(k>.5)o.hold.l={k:'card',s};f.mouth='smirk';f.eyes='half';f.look=[-.8,0];f.turn=-.3;p.turn=-.3}}
 // the bald man: no hat, no sale
 if(t>=8.6&&t<9.6){f.mouth='o';f.open=.2;f.brow=.8;f.look=[-.8,0]}
 if(t>=9.6&&t<10.5){f.mouth='flat';f.look=[-.8,0]}
 // Purple blows his own hat off: Red laughs
 if(t>=10.56&&t<11.5){f.eyes='happy';f.mouth='bigGrin';f.open=.8;p.dy=-Math.abs(Math.sin(t*19))*6*seg2(t,10.56,10.62,11.4,11.5);p.hands.l=mixA(p.hands.l,[-24,-176],ease(seg2(t,10.56,10.75,11.3,11.5)));f.look=[-.8,0]}
 // a smug shrug when Purple points at his hat
 const sh=seg2(t,12.88,13.0,13.18,13.3);if(sh>0){p.hands={l:mixA(p.hands.l,[-78,-292],ease(sh)),r:mixA(p.hands.r,[78,-292],ease(sh))};f.mouth='smirk';f.eyes='half';p.dy=-6*ease(sh);f.look=[-.8,0]}
 // sells each hat back: lifts it off the stand by the crown, swings it low past his chest, holds it out
 for(const H of HAT){const P=H.P;if(t>=P-.42&&t<P+.5){const restW=[BX+52*S,BFL-206*S];let Hw=restW;
   Hw=mixA(Hw,SGRIP(H.type),ease(seg(t,P-.4,P-.15)));const u=seg(t,P-.1,P+.2);Hw=mixA(Hw,HOG,ease(u));if(u>0&&u<1)Hw=[Hw[0],Hw[1]+60*Math.sin(Math.PI*u)];Hw=mixA(Hw,restW,ease(seg(t,P+.32,P+.5)));
   p.hands.r=rig(BX,BFL,S,Hw);if(t>=P-.15&&t<P+.3)o.hat={type:H.type,X:Hw[0],Y:Hw[1]+(HT[H.type].top-8)*S,a:0,dir:1};
   f.mouth='grin';f.eyes=t<P-.1?'dot':'happy';f.look=t<P-.1?[.7,.2]:[-.7,0];if(t<P-.1){f.turn=.4;p.turn=.4}else{f.turn=-.3;p.turn=-.3}}}
 // counts the money
 if(t>=14.32){const pile=rig(BX,BFL,S,CASHP);let R=[52,-206];R=mixA(R,pile,ease(seg(t,14.32,14.48)));R=mixA(R,[70,-300],ease(seg(t,14.5,14.72)));p.hands.r=R;
  if(t>=14.48)o.hold.r={k:'fan',w:Math.sin(t*14)*.15};f.eyes='happy';f.mouth='bigGrin';f.open=.5;f.look=[-.3,0]}
 return o};
// ---------------- draw the frame ----------------
let tNow=0;
function drawHold(x,q,H,p,side){if(!q)return;
 if(q.k=='bills')cashFan(x,H[0],H[1],-.2,.8,q.n,q.n>1?.7:0);
 else if(q.k=='fan')cashFan(x,H[0],H[1]-6,-.35+(q.w||0),.95,5,1.2);
 else if(q.k=='card')cardUp(x,H,p.s*.95,q.s)}
function drawHat(x,o,h){const q=o.hat;if(!q)return;const p=o.p;
 if(q.head){const a=(p.lean||0)+(p.tilt||0),d=((p.f&&p.f.turn!=null)?p.f.turn:p.turn||0)<0?-1:1;hat(x,q.type,h.head[0],h.head[1],a,p.s,d)}
 else hat(x,q.type,q.X,q.Y,q.a||0,S,q.dir||1)}
function drawPerson(x,o,t){const h=guy(x,o.p,t);for(const k of ['l','r'])drawHold(x,o.hold[k],h[k],o.p,k);drawHat(x,o,h);
 if(o.bald){const k=.8+.2*Math.sin(t*9),a=(o.p.lean||0)+(o.p.tilt||0),q=rot([-30,-42],[0,0],a);sparkle(x,h.head[0]+q[0]*S,h.head[1]+q[1]*S,17*k);sparkle(x,h.head[0]+(q[0]+20)*S,h.head[1]+(q[1]-8)*S,8*k)}
 o.h=h;return h}
// a blown hat between leaving its owner's head and Red lifting it off the stand
function hatFree(H,t){if(t<H.off||t>=H.P-.15)return null;
 if(t<H.land){const u=seg(t,H.off,H.land);const ux=1-(1-u)*(1-u);return {fly:true,X:lerp(H.S0[0],STO[0],ux),Y:lerp(H.S0[1],STO[1],u)-H.arc*Math.sin(Math.PI*u),a:lerp(H.a0,H.spin*TAU,ease(u))}}
 const d=t-H.land;return {fly:false,X:STO[0],Y:STO[1]+5*Math.sin(d*20)*Math.exp(-d*8),a:.2*Math.sin(d*17)*Math.exp(-d*6)}}
const cashN=t=>t>=14.48?0:(t>=3.43?1:0)+(t>=6.78?2:0)+(t>=13.78?4:0);
function drawWorld(x,t){tNow=t;
 sky(x,t);skyline(x);building(x);street(x);stallBack(x,t);
 const A=AP(t),B=BP(t),C=CUST.map(c=>custState(c,t)),D=baldState(t);
 drawPerson(x,B,t);
 stand(x);
 const free=HAT.map(H=>hatFree(H,t));
 HAT.forEach((H,i)=>{const q=free[i];if(q&&!q.fly)hat(x,H.type,q.X,q.Y,q.a,S,1)});
 counterFront(x);standTag(x,t);cashPile(x,cashN(t));
 if(!A.front){drawPerson(x,A,t);blower(x,A.blower)}
 hedge(x);
 const vis=o=>o.p.x>-150&&o.p.x<1230,crowd=[...C,D];if(A.front)crowd.push(A);
 for(const o of crowd)if(vis(o))shadow(x,o.p.x,o.p.y,o.p.s);
 for(const o of crowd)if(vis(o))drawPerson(x,o,t);
 // ---- effects ----
 if(A.blower&&A.wind>0){const n=nozzle(A.blower);wind(x,n.M,n.a,t>=10.4?125:175,A.wind,t)}
 HAT.forEach((H,i)=>{const q=free[i];if(q&&q.fly)hat(x,H.type,q.X,q.Y,q.a,S,1)});
 CUST.forEach((c,i)=>{const o=C[i];if(!o.h)return;
  if(t>c.look-.02&&t<c.see+.06)bubble(x,o.h.head[0]+84,o.h.head[1]-112,'?',pop(t,c.look,c.see+.06),{size:46,tail:[-40,46]});
  if(t>c.see&&t<c.see+.5)bang(x,o.h.head[0]+76,o.h.head[1]-112,pop(t,c.see,c.see+.5),t)});
 if(A.h&&t>9.3&&t<9.98)bubble(x,A.h.head[0]+40,A.h.head[1]-140,'?',pop(t,9.32,9.98),{size:46,tail:[-24,50]});
}
for(const H of HAT){const o=H.who=='A'?AP(H.off):custState(CUST[H.who=='c1'?0:1],H.off);H.S0=headW(o.p);H.a0=(o.p.lean||0)+(o.p.tilt||0)}

// ---------------- caption, grade ----------------
const CAPTION=['pov: the smartest business','duo in town (part 3)'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.18)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F9E2}',56+w2+16,178+78-2);x.restore()}

// ---------------- camera: one wide shot, a small push for the twist, a punch-in on the duo at the end ----------------
const CK=[[0,[540,1110,1.0]],[9.45,[540,1110,1.0]],[10.05,[550,1150,1.1]],[13.85,[550,1150,1.1]],[14.35,[690,1185,1.45]],[15.6,[690,1190,1.48]]];
const CAM=t=>{const v=kv(t,CK);return {x:v[0],y:v[1],z:v[2]}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:.3,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#87CEEB';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {c1:[...C1.W.plants,...C1.M.plants,...C1.X.plants],c2:[...C2.W.plants,...C2.M.plants,...C2.X.plants],c3:[...C3.W.plants,...C3.X.plants],A:[...WA.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
for(const c of [C1,C2])[...c.W.plants,...c.M.plants,...c.X.plants].forEach(t=>say(t,c.id=='c1'?'step':'step2'));
[...C3.W.plants,...C3.X.plants].forEach(t=>say(t,'step3'));
WA.plants.forEach(t=>say(t,'stepA'));
for(const [a,b] of BLASTS){say(a,'blowon');say(b,'blowoff')}
for(const H of HAT){say(H.off,H.who=='A'?'hatoffA':'hatoff');say(H.land,'plop');say(H.P-.15,'grab');say(H.P+.03,'pay');say(H.P+.05,'kaching');say(H.P+.3,'handoff');say(H.P+.6,'puton')}
for(const c of [C1,C2]){say(c.b[1]+.1,'pat');say(c.b[1]+.34,'pat');say(c.look,'huh');say(c.see,'see')}
say(2.35,'snicker');say(5.88,'snicker');
say(5.95,'tag');say(11.6,'tag');say(6.0,'cardup');say(11.6,'cardup');
say(.55,'wink');say(8.55,'bliss');say(9.45,'thumbs');
say(9.32,'confused');say(9.6,'shake');say(10.0,'turn');say(10.3,'peer');say(10.5,'blastface');say(10.5,'musicstop');say(10.6,'laugh');
say(11.75,'standup');say(12.95,'point');say(12.95,'shrug');say(13.95,'trombone');say(14.5,'cashfan');
