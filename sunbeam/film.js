// ===== "pov: the smartest business duo in town (part 4)" =====
// Purple stands on a balcony with a big mirror and bounces the sun onto people on the street. They melt, so they
// buy ice cream at Red's stall right next door. Then a bald man walks into the beam: the light bounces off his shiny
// head and melts Red's whole stall. Purple waves sorry with the mirror and fries Red himself.
// One wide, mostly static shot on the same sunny street as parts 1-3; no voices. The gag is already running on frame 1.
const DUR=15.6, CUTS=[0,117,234,351,468];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1574, BFL=1548, S=1.15;
const COL={A:'#8E5BD8',B:'#E5483B',C1:'#3D8EEA',C2:'#F07FB0',C3:'#3FAE6A'};
const AX=190, BAL=960;                 // Purple on the balcony (feet on the balcony floor)
const BX=790;                          // Red, behind the counter
const HS=370, SB=585;                  // the hot spot in the beam; where a customer pays
const SUN=[900,470];                   // the sun in the sky
const MC0=[296,689], MR=70;            // the mirror's centre while Purple aims it, and its radius
const GSPOT=[378,1578];                // where the beam lands on the pavement
const CASHP=[735,1312], HOG=[675,1238];// the cash on the counter; Red's hand when he hands a cone over
const SLOTS=[878,910,942], SLOTY=1288; // the cone stand on the counter: a cone's grip point in each slot
const TAU=Math.PI*2;
const frac=v=>v-Math.floor(v);
const norm=v=>{const l=Math.hypot(v[0],v[1])||1;return [v[0]/l,v[1]/l]};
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
function shadow(x,X,Y,s){ell(x,X+8,Y+4,58*s,11*s);x.fillStyle='rgba(90,70,50,.22)';x.fill()}

function awning(x,x0,x1,y,col){const n=8,w=x1-x0;const aw=()=>{x.beginPath();x.moveTo(x0,y);x.lineTo(x1,y);x.lineTo(x1+10,y+58);for(let i=0;i<n;i++){const xa=x1+10-i*((w+20)/n),xb=x1+10-(i+1)*((w+20)/n);x.quadraticCurveTo((xa+xb)/2,y+88,xb,y+58)}x.closePath()};
 aw();x.fillStyle='#FFF8F0';x.fill();x.save();aw();x.clip();x.fillStyle=col;const sw=(w+20)/n;for(let i=0;i<n;i++)x.fillRect(x0-10+i*sw,y-20,sw/2,130);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(x0-30,y+52,w+60,40);x.restore();aw();fs(x,null,5.5)}
function board(x,X0,X1,Y0,Y1){rr(x,X0,Y0,X1-X0,Y1-Y0,14);fs(x,'#FFF8EC',6.5)}
function counterFront(x){rr(x,600,1338,400,226,4);fs(x,'#B87644',6);x.strokeStyle='rgba(60,30,15,.35)';x.lineWidth=4;x.beginPath();for(let X=664;X<1000;X+=64){x.moveTo(X,1342);x.lineTo(X,1560)}x.stroke();
 rr(x,588,1316,424,26,6);fs(x,'#D79B62',6)}
function bill(x,X,Y,a,s=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);rr(x,-30,-15,60,30,4);fs(x,'#7CC576',3.5);ell(x,0,0,9,9);fs(x,'#5FA85A',2.5);txt(x,'$',0,1,15,INK);x.restore()}
function cashFan(x,X,Y,a,s,n=4,spread=1){for(let i=0;i<n;i++)bill(x,X,Y-8,a-.5*spread+i*(spread/(n-1||1)),s)}
function cashPile(x,n){for(let i=0;i<n;i++)bill(x,CASHP[0]+(i%2?8:-6),CASHP[1]-4-i*5,(i%2?.12:-.1),1)}
// a price card Red holds up
function cardUp(x,H,s,label){x.save();x.translate(H[0],H[1]);x.scale(s,s);x.rotate(-.06);ln(x,[0,-6],[0,-20],6,'#7A4A2E');rr(x,-58,-86,116,66,6);fs(x,'#FFF3C4',5);txt(x,label,0,-52,42,'#C22F2A');x.restore()}

function sparkle(x,X,Y,r,a=1){x.save();x.globalAlpha=a;x.translate(X,Y);x.beginPath();for(let i=0;i<8;i++){const rr_=i%2?r*.28:r,an=i*Math.PI/4;x.lineTo(Math.cos(an)*rr_,Math.sin(an)*rr_)}x.closePath();fs(x,'#FFFFFF',3);x.restore()}

// ---------------- the corner building, now with Purple's balcony on the first floor ----------------
function building(x){x.beginPath();x.rect(-80,330,412,1124);fs(x,'#F6C9A3',6);x.fillStyle='#E7AE84';x.fillRect(308,333,22,1118);
 rr(x,-90,306,434,36,6);fs(x,'#E09B6C',6);
 windowW(x,24,420,100,130,'#86CDEF');windowW(x,196,420,100,130,'#86CDEF');
 // the balcony door behind Purple
 rr(x,100,694,170,266,6);fs(x,'#FFF4E6',5);rr(x,114,708,142,252,3);fs(x,'#86CDEF',4);ln(x,[185,708],[185,960],4);
 x.save();rr(x,114,708,142,252,3);x.clip();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(130,708);x.lineTo(170,708);x.lineTo(114,800);x.lineTo(114,760);x.closePath();x.fill();x.restore();
 // ground floor: a shop window and a door
 windowW(x,24,1140,118,150,'#86CDEF');
 rr(x,186,1196,108,256,4);fs(x,'#8C5A3C',5);rr(x,200,1214,80,90,3);fs(x,'#86CDEF',4);ell(x,272,1330,6,6);fs(x,'#FFD23F',3);
 x.fillStyle='#D9A27A';x.fillRect(-77,1424,407,27);ln(x,[-80,1424],[330,1424],4)}
// the balcony slab and its low wall, drawn in front of Purple's legs
function balconyFront(x){rr(x,30,958,342,28,4);fs(x,'#E7AE84',5);
 rr(x,40,868,322,94,6);fs(x,'#FFF1E2',5);x.fillStyle='rgba(200,150,110,.25)';x.fillRect(46,930,310,28);
 rr(x,30,856,342,18,7);fs(x,'#E09B6C',5);
 // a flower pot on the wall
 x.beginPath();x.moveTo(66,856);x.lineTo(108,856);x.lineTo(102,822);x.lineTo(72,822);x.closePath();fs(x,'#D9774A',4);
 for(const [dx,dy,c] of [[-14,-14,'#FF6FA8'],[0,-26,'#FFD23F'],[14,-12,'#FF6FA8']]){ln(x,[87,822],[87+dx,822+dy+8],3,'#3E8E3A');ell(x,87+dx,822+dy,9,9);fs(x,c,3)}}

// ---------------- ice cream ----------------
const FLAV={pink:['#FF9CC2','#E06F9C'],mint:['#9BE7C4','#4FB487'],choc:['#9A5B3A','#6E3A22'],van:['#FFF0B8','#E2BC5A']};
// a cone held at its middle (X,Y); a: tilt; m: how melted the scoop is (0-1); scoop: false once it has fallen off
function cone(x,X,Y,a,s,fl,m=0,scoop=true){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);
 x.beginPath();x.moveTo(-19,-20);x.lineTo(19,-20);x.lineTo(0,40);x.closePath();fs(x,'#E9B266',4);
 x.save();x.beginPath();x.moveTo(-19,-20);x.lineTo(19,-20);x.lineTo(0,40);x.closePath();x.clip();x.strokeStyle='rgba(150,90,30,.55)';x.lineWidth=2.5;
 for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(i*11-20,-22);x.lineTo(i*11+20,42);x.moveTo(i*11+20,-22);x.lineTo(i*11-20,42);x.stroke()}x.restore();
 if(scoop){const [c,c2]=FLAV[fl];
  for(const [dx,L] of [[-13,22],[1,36],[12,27]])if(m>0){const l=L*m;ln(x,[dx,-20],[dx,-20+l],9,INK);ln(x,[dx,-20],[dx,-20+l],5,c);ell(x,dx,-20+l,5,5.5);fs(x,c,2.5)}
  x.save();x.translate(0,-22+m*9);x.scale(1+.3*m,1-.42*m);ell(x,0,-15,23,22);fs(x,c,4);ell(x,0,0,25,7);fs(x,c2,3.5);ell(x,-8,-22,7,5);x.fillStyle='rgba(255,255,255,.55)';x.fill();x.restore()}
 x.restore()}
// a scoop on its own, falling (u 0-1) and then a splat on the counter
function fallingScoop(x,A,B,u,fl){const [c]=FLAV[fl];if(u<1){const X=lerp(A[0],B[0],u),Y=lerp(A[1],B[1],u*u);ell(x,X,Y,21,19);fs(x,c,4)}else{ell(x,B[0],B[1]+2,36,9);fs(x,c,4);ell(x,B[0]-10,B[1]-2,9,3);x.fillStyle='rgba(255,255,255,.5)';x.fill()}}
// the giant cone on top of Red's sign; m melts it down over the sign
function mascot(x,t,m){const X=806,w=Math.sin(t*2.2)*.03*(1-m);x.save();x.translate(X,842);x.rotate(w);
 x.beginPath();x.moveTo(-44,-84);x.lineTo(44,-84);x.lineTo(0,2);x.closePath();fs(x,'#E9B266',6);
 x.save();x.beginPath();x.moveTo(-44,-84);x.lineTo(44,-84);x.lineTo(0,2);x.closePath();x.clip();x.strokeStyle='rgba(150,90,30,.55)';x.lineWidth=4;
 for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(i*22-44,-88);x.lineTo(i*22+44,4);x.moveTo(i*22+44,-88);x.lineTo(i*22-44,4);x.stroke()}x.restore();
 // drips run from the rim and the tip, down over the sign
 const D=[[-44,-84,'#FF9CC2',150],[-27,-80,'#9BE7C4',100],[29,-80,'#FF9CC2',125],[45,-84,'#9BE7C4',165],[1,0,'#FF9CC2',62]];
 if(m>0)for(const [dx,y0,c,L] of D){const l=L*ease(seg(m,.08,1));if(l<=1)continue;ln(x,[dx,y0],[dx,y0+l],13,INK);ln(x,[dx,y0],[dx,y0+l],8,c);ell(x,dx,y0+l,7.5,8.5);fs(x,c,3.5)}
 // two scoops that slump into a flat melted dome over the rim
 const sl=ease(m);x.save();x.translate(0,-86+sl*14);x.scale(1+.35*sl,1-.5*sl);ell(x,0,-30,44,40);fs(x,'#FF9CC2',6);ell(x,0,0,48,12);fs(x,'#E06F9C',5);x.restore();
 x.save();x.translate(0,-150+sl*52);x.scale(1+.3*sl,1-.6*sl);ell(x,0,-26,36,34);fs(x,'#9BE7C4',6);ell(x,-12,-38,10,7);x.fillStyle='rgba(255,255,255,.55)';x.fill();x.restore()
 x.restore()}
function snowflake(x,X,Y,r,c='#7FC8F0'){x.save();x.translate(X,Y);for(let i=0;i<3;i++){x.rotate(Math.PI/3);ln(x,[-r,0],[r,0],4,c)}x.restore()}
function stallBack(x,t,m){
 for(const X of [606,994]){rr(x,X-9,1000,18,330,4);fs(x,'#9C5F34',5)}
 rr(x,612,1030,376,290,6);fs(x,'#F3E3C8',4);x.fillStyle='rgba(120,80,40,.08)';for(let X=630;X<980;X+=44)x.fillRect(X,1034,22,282);
 // a little flavour menu on the back wall
 rr(x,866,1052,108,132,6);fs(x,'#FFFFFF',4);txt(x,'MENU',920,1074,22,'#2A2328');
 for(const [i,f] of [[0,'pink'],[1,'mint'],[2,'choc']]){ell(x,890+i*30,1112,11,11);fs(x,FLAV[f][0],3);x.beginPath();x.moveTo(881+i*30,1120);x.lineTo(899+i*30,1120);x.lineTo(890+i*30,1146);x.closePath();fs(x,'#E9B266',3)}
 snowflake(x,920,1166,10);
 awning(x,592,1008,986,'#E5483B');
 board(x,624,988,842,976);txt(x,'ICE CREAM',806,912,60,'#2A2328');
 mascot(x,t,m)}
// the wooden cone stand on the counter
function coneStand(x){rr(x,856,1288,108,30,6);fs(x,'#B97A45',5);for(const X of SLOTS){ell(x,X,1294,14,5);x.fillStyle='#6E4024';x.fill()}}
// the price tag on the counter front: $5, then $10
function priceTag(x,t){const F=[[0,'$5'],[4.2,'$10']];let s='$5';for(const [tt,v] of F)if(t>=tt)s=v;
 let sq=1;for(const [tt] of F.slice(1)){const d=t-tt;if(d>-.08&&d<.08)sq=Math.min(sq,Math.abs(d)/.08)}
 const N=[946,1346];ln(x,N,[N[0]-4,1366],3.5);ell(x,N[0],N[1],5,5);x.fillStyle=INK;x.fill();x.save();x.translate(N[0]-4,1396);x.scale(1.5*Math.max(.06,sq),1.5);x.rotate(-.05);
 x.beginPath();x.moveTo(30,-18);x.lineTo(-24,-18);x.quadraticCurveTo(-32,-18,-32,-10);x.lineTo(-32,10);x.quadraticCurveTo(-32,18,-24,18);x.lineTo(30,18);x.lineTo(42,0);x.closePath();fs(x,'#FFF3C4',4);
 txt(x,s,-2,1,26,s=='$10'?'#C22F2A':'#2A2328');x.restore()}
// melted ice cream running down the counter front
function counterDrips(x,k){if(k<=0)return;for(const [X,c,L] of [[884,'#FFF0B8',70],[912,'#9A5B3A',40],[700,'#9A5B3A',95],[668,'#FF9CC2',55]]){const l=L*k;ln(x,[X,1338],[X,1338+l],12,INK);ln(x,[X,1338],[X,1338+l],7,c);ell(x,X,1338+l,7,8);fs(x,c,3)}}

// ---------------- the mirror and the light ----------------
// mirror geometry: centre C turned so the sun bounces towards T. n: the mirror's normal, u: along its face (pointing down)
function mirrorGeo(C,T){const a=norm([SUN[0]-C[0],SUN[1]-C[1]]),b=norm([T[0]-C[0],T[1]-C[1]]),n=norm([a[0]+b[0],a[1]+b[1]]);let u=[-n[1],n[0]];if(u[1]<0)u=[-u[0],-u[1]];return {C,n,u}}
function mirror(x,g,glow,t){const {C,u}=g,ang=Math.atan2(u[1],u[0]);
 const h0=[C[0]+u[0]*MR,C[1]+u[1]*MR],h1=[C[0]+u[0]*(MR+46),C[1]+u[1]*(MR+46)];ln(x,h0,h1,16,INK);ln(x,h0,h1,9,'#B97A45');
 x.save();x.translate(C[0],C[1]);x.rotate(ang);ell(x,0,0,MR+9,31);fs(x,'#E9A43C',5);ell(x,0,0,MR-3,22);fs(x,'#BFE6FA',4);
 x.save();ell(x,0,0,MR-3,22);x.clip();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.moveTo(-30,-26);x.lineTo(-12,-26);x.lineTo(-38,26);x.lineTo(-56,26);x.closePath();x.fill();x.beginPath();x.moveTo(0,-26);x.lineTo(8,-26);x.lineTo(-18,26);x.lineTo(-26,26);x.closePath();x.fill();
 if(glow>0){const gr=x.createRadialGradient(10,0,4,10,0,70);gr.addColorStop(0,`rgba(255,255,220,${glow})`);gr.addColorStop(1,'rgba(255,240,150,0)');x.fillStyle=gr;x.fillRect(-80,-30,160,60)}
 x.restore();x.restore();
 if(glow>0)sparkle(x,C[0]+12+Math.sin(t*9)*3,C[1]-8,16*glow*(.8+.2*Math.sin(t*13)))}
// a beam of light from a source segment (A,B) to a target with width w at the far end; k fades it
function lightQuad(x,A,B,T,w,k,a0,a1){if(k<=0)return;const M=[(A[0]+B[0])/2,(A[1]+B[1])/2],d=norm([T[0]-M[0],T[1]-M[1]]),p=[-d[1],d[0]];
 const sA=(A[0]-M[0])*p[0]+(A[1]-M[1])*p[1]>0,E1=[T[0]+p[0]*w/2,T[1]+p[1]*w/2],E2=[T[0]-p[0]*w/2,T[1]-p[1]*w/2];
 const Q=sA?[A,B,E2,E1]:[A,B,E1,E2];x.save();const gr=x.createLinearGradient(M[0],M[1],T[0],T[1]);gr.addColorStop(0,`rgba(255,252,200,${a0*k})`);gr.addColorStop(1,`rgba(255,228,90,${a1*k})`);
 x.globalCompositeOperation='screen';x.beginPath();x.moveTo(Q[0][0],Q[0][1]);x.lineTo(Q[1][0],Q[1][1]);x.lineTo(Q[2][0],Q[2][1]);x.lineTo(Q[3][0],Q[3][1]);x.closePath();x.fillStyle=gr;x.fill();x.globalCompositeOperation='source-over';
 x.globalAlpha=.55*k;x.lineWidth=3;x.strokeStyle='#FFF6B0';x.beginPath();x.moveTo(Q[1][0],Q[1][1]);x.lineTo(Q[2][0],Q[2][1]);x.moveTo(Q[0][0],Q[0][1]);x.lineTo(Q[3][0],Q[3][1]);x.stroke();x.restore()}
// little sparkles running along a beam, so it reads as light going one way
function beamMotes(x,A,T,k,t,n=5){if(k<=0)return;for(let i=0;i<n;i++){const u=frac(t*1.4+i/n),X=lerp(A[0],T[0],u)+Math.sin(i*7.3)*14,Y=lerp(A[1],T[1],u);sparkle(x,X,Y,7+3*Math.sin(i),k*Math.sin(Math.PI*u))}}
function sunRay(x,g,k){if(k<=0)return;const {C,u}=g;lightQuad(x,[SUN[0]-14,SUN[1]-14],[SUN[0]+14,SUN[1]+14],C,2*MR*.8,k,.1,.28)}
function hotGlow(x,X,Y,rx,ry,k){if(k<=0)return;x.save();const gr=x.createRadialGradient(X,Y,4,X,Y,rx);gr.addColorStop(0,`rgba(255,250,200,${.9*k})`);gr.addColorStop(1,'rgba(255,220,80,0)');x.fillStyle=gr;x.translate(X,Y);x.scale(1,ry/rx);x.beginPath();x.arc(0,0,rx,0,TAU);x.fill();x.restore()}
function shimmer(x,X,Y,k,t){if(k<=0)return;x.save();x.globalAlpha=.6*k;x.strokeStyle='#FFFFFF';x.lineWidth=3.5;x.lineCap='round';
 for(let i=0;i<4;i++){const ph=frac(t*.9+i/4),x0=X-54+i*36,y0=Y-10-ph*150;x.globalAlpha=.55*k*Math.sin(Math.PI*ph);x.beginPath();for(let j=0;j<=10;j++){const yy=y0-j*6;x.lineTo(x0+Math.sin(j*.9+t*9+i)*6,yy)}x.stroke()}x.restore()}
function ting(x,X,Y,k,t){if(k<=0)return;x.save();x.translate(X,Y);const s=k*(1+.15*Math.sin(t*30));x.scale(s,s);x.rotate(t*2);
 const gr=x.createRadialGradient(0,0,2,0,0,46);gr.addColorStop(0,'rgba(255,255,230,.95)');gr.addColorStop(1,'rgba(255,240,150,0)');x.fillStyle=gr;x.beginPath();x.arc(0,0,46,0,TAU);x.fill();
 x.beginPath();for(let i=0;i<8;i++){const r=i%2?9:40,an=i*Math.PI/4;x.lineTo(Math.cos(an)*r,Math.sin(an)*r)}x.closePath();fs(x,'#FFFFFF',3.5);x.restore()}

// ---------------- heat ----------------
function steam(x,head,s,t,k,seed=0){if(k<=0)return;for(const side of [-1,1])for(let i=0;i<6;i++){const ph=frac(t*2.6+i/6+seed*.13),X=head[0]+side*(60+ph*90)*s,Y=head[1]-(4+ph*70)*s,r=(9+ph*24)*s;
  x.globalAlpha=k*(1-ph)*.95;ell(x,X,Y,r,r*.82);fs(x,'#FFFFFF',3,'rgba(35,27,34,.45)')}x.globalAlpha=1}
// sweat flying off a hot head
function sweatSpray(x,head,s,t,k,seed=0){if(k<=0)return;for(let i=0;i<7;i++){const ph=frac(t*1.9+i/7+seed*.31),an=-Math.PI*(.12+.76*((i*.37+seed*.2)%1)),v=150*s,
  X=head[0]+Math.cos(an)*(50*s+v*ph),Y=head[1]+Math.sin(an)*(50*s+v*ph)+260*ph*ph;x.globalAlpha=k*Math.min(1,ph*6)*(1-ph);drop(x,X,Y,7*s)}x.globalAlpha=1}
function puddle(x,X,k){if(k<=0)return;ell(x,X+6,FL+4,22+52*k,5+9*k);x.fillStyle='rgba(138,216,255,.85)';x.fill();x.lineWidth=3;x.strokeStyle='#2C86C4';x.stroke();ell(x,X-8,FL+1,10*k,2.5*k);x.fillStyle='rgba(255,255,255,.7)';x.fill()}
function coolBurst(x,head,s,t,k){if(k<=0)return;for(let i=0;i<5;i++){const an=-Math.PI*(.15+.7*i/4),r=(90+30*Math.sin(t*6+i))*s;x.save();x.globalAlpha=k;snowflake(x,head[0]+Math.cos(an)*r,head[1]+Math.sin(an)*r*.9,9*s,'#6CC3F2');x.restore()}}
// ---------------- the people ----------------
const rig=(X,Y,s,w)=>[(w[0]-X)/s,(w[1]-Y)/s];          // world point -> rig coords of someone standing at X on floor Y
const BLINKS=[1.3,3.9,5.6,8.3,9.9,12.9,14.8];
const G=18*S;                                           // half a standing stance
const headW=p=>{const dy=(p.dy||0)+(p.bob||0),hc=rot([0,-328+dy],[0,-150+dy],p.lean||0);return [p.x+hc[0]*p.s,p.y+hc[1]*p.s]};
const LICK=[64,-268], HOLD=[58,-205];                   // a customer's hand: cone at the mouth; cone held in front
const walkHands=(p,w)=>{const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]}};

// buying a cone with the right hand: pay, take the cone from Red, lick it
function buyer(o,P,t,fl,bills){const p=o.p,X=p.x,rest=[50,-124],hg=rig(X,FL,S,HOG);
 let R=rest;R=mixA(R,rig(X,FL,S,[CASHP[0]-12,CASHP[1]-10]),ease(seg(t,P-.12,P+.03)));R=mixA(R,hg,ease(seg(t,P+.08,P+.28)));
 if(t<P+.03&&t>=P-.3)o.hold.r={k:'bills',n:bills};
 if(t>=P+.3){const u=ease(seg(t,P+.32,P+.5));R=mixA(hg,LICK,u);
  const lk=seg2(t,P+.5,P+.56,P+1.02,P+1.1);if(lk>0)R=[LICK[0]-6*lk*Math.abs(Math.sin((t-P-.5)*8.5)),LICK[1]];
  R=mixA(R,HOLD,ease(seg(t,P+1.1,P+1.3)));o.hold.r={k:'cone',fl,a:-.22*u*(1-ease(seg(t,P+1.1,P+1.3)))}}
 p.hands.r=R}

// a customer: melts in the beam, spots the ice cream, hurries over, buys a cone, cools down, walks off licking it
const C1={id:'c1',col:COL.C1,M:walker({x0:HS,x1:SB,t0:.95,t1:1.5,n:3}),X:walker({x0:SB,x1:1270,t0:3.1,t1:4.2,n:5}),see:.78,P:1.8,fl:'pink',bills:1,seed:0};
const C2={id:'c2',col:COL.C2,W:walker({x0:-140,x1:HS,t0:2.3,t1:3.7,n:5,lift:38,bob:9}),M:walker({x0:HS,x1:SB,t0:4.38,t1:4.93,n:3,lift:38}),X:walker({x0:SB,x1:1270,t0:6.6,t1:7.6,n:5,lift:38}),see:4.1,P:5.3,fl:'mint',bills:2,seed:1};
const CUST=[C1,C2];
const sinkAt=(c,t)=>c.seed?32*seg(t,c.W.t1,c.W.t1+.7):18+28*seg(t,0,.9);
function custState(c,t){const f={eyes:'dot',mouth:'smile',turn:.5,look:[.5,0],blink:blinkAt(t,BLINKS.map(v=>v+c.seed*.3))};
 const p={id:c.id,x:-300,y:FL,s:S,col:c.col,f,turn:.5,hands:{l:[-50,-124],r:[50,-124]}};const o={p,hold:{},heat:0,cool:0};
 if(c.W&&t<c.W.t1){const w=c.W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);
  if(w.cx>HS-90){const k=seg(w.cx,HS-90,HS);o.heat=k;p.red=.6*k;f.sweat=k;f.eyes='squeeze';f.mouth='o';f.open=.4}return o}
 const t0=c.W?c.W.t1:-1.2;                               // when they stepped into the beam (C1 is already there on frame 1)
 if(t<c.M.t0){p.x=HS;p.feet={l:[HS-G,FL],r:[HS+G,FL]};const k=clamp((t-t0)/.25);o.heat=k;
  p.dy=sinkAt(c,t);p.red=.95*k;f.sweat=k;f.eyes='squeeze';f.mouth='o';f.open=.7;f.look=[.2,.6];
  const fb=c.W?ease(clamp((t-t0)/.24)):1;p.hands.r=mixA([50,-126],[86+7*Math.sin(t*24),-318],fb);p.hands.l=mixA([-50,-126],[-62,-132],fb);p.tilt=.06*Math.sin(t*5);
  if(t>=c.see){f.eyes='wide';f.look=[.9,-.1];f.open=.5;f.brow=1;p.tilt=0}
  return o}
 if(t<c.M.t1){const w=c.M.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);const mb=ease(seg(t,c.M.t0,c.M.t0+.24));p.hands.r=mixA([86,-318],p.hands.r,mb);p.hands.l=mixA([-62,-132],p.hands.l,mb);
  o.heat=1-seg(t,c.M.t0,c.M.t0+.25);p.dy=sinkAt(c,c.M.t0)*(1-ease(seg(t,c.M.t0,c.M.t0+.3)));p.red=.95;f.sweat=1;f.eyes='wide';f.look=[.9,0];f.mouth='o';f.open=.5;f.brow=.8;return o}
 const P=c.P;
 if(t<c.X.t0){p.x=SB;p.feet={l:[SB-G,FL],r:[SB+G,FL]};f.look=[.8,0];buyer(o,P,t,c.fl,c.bills);
  const cool=ease(seg(t,P+.52,P+.95));p.red=.95*(1-cool);f.sweat=1-cool;
  if(t<P+.52){f.mouth='o';f.open=.4;f.brow=.4;f.eyes='wide'}else{f.eyes='happy';f.mouth=t<P+1.1?'o':'grin';f.open=.25;f.blush=true;f.turn=.8;p.turn=.6;o.cool=seg2(t,P+.52,P+.7,P+1.2,P+1.5)}
  return o}
 const w=c.X.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);p.hands.r=HOLD;o.hold.r={k:'cone',fl:c.fl,a:0};
 f.eyes='happy';f.mouth='grin';f.blush=true;return o}

// the bald man from part 3: the beam bounces off his head; he loves the warmth, puts on sunglasses, thumbs up, leaves
const C3={id:'c3',col:COL.C3,W:walker({x0:-140,x1:HS,t0:5.75,t1:7.15,n:5}),X:walker({x0:HS,x1:1270,t0:10.35,t1:11.5,n:6})};
const TING=7.15, REFL=[7.15,9.45];
function baldState(t){const c=C3,f={eyes:'dot',mouth:'smile',turn:.5,look:[.5,0],stache:true,glasses:t>=8.18,blink:blinkAt(t,BLINKS.map(v=>v+.6))};
 const p={id:'c3',x:-300,y:FL,s:S,col:c.col,f,turn:.5,hands:{l:[-50,-124],r:[50,-124]}};const o={p,hold:{},bald:true};
 if(t<c.W.t1){const w=c.W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);f.mouth='smile';return o}
 if(t<c.X.t0){p.x=HS;p.feet={l:[HS-G,FL],r:[HS+G,FL]};
  const bl=seg2(t,TING+.05,TING+.25,REFL[1]-.05,REFL[1]+.1);
  if(bl>0){f.eyes='happy';f.mouth='smile';f.blush=true;f.look=[0,-.4];p.tilt=-.1*ease(bl)+.07*Math.sin((t-TING)*3.2)*bl;p.hands={l:mixA(p.hands.l,[-82,-160],ease(bl)),r:mixA(p.hands.r,[82,-160],ease(bl))}}
  const gl=seg2(t,7.9,8.14,8.24,8.5);if(gl>0)p.hands.r=mixA(p.hands.r,[72,-332],ease(gl));
  if(t>=REFL[1]){f.look=[-.6,-.7];f.mouth='o';f.open=.2;p.turn=-.4;f.turn=-.4}
  const th=seg2(t,9.78,10.0,10.15,10.36);if(th>0){p.hands.l=mixA(p.hands.l,[-112,-262],ease(th));if(th>.6)p.finger={l:-Math.PI/2};f.mouth='grin'}
  return o}
 const w=c.X.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);f.mouth='grin';return o}
const BALD_HEAD=o=>{const h=headW(o.p),a=(o.p.lean||0)+(o.p.tilt||0),q=rot([-6,-60],[0,0],a);return [h[0]+q[0]*S,h[1]+q[1]*S]};
// where the light bounced off the bald head points: up at the sign, down onto Red, across the cones, back
const T2K=[[7.15,[806,722]],[7.82,[790,740]],[8.18,[790,1160]],[8.7,[796,1150]],[8.95,[902,1262]],[9.12,[884,1262]],[9.32,[682,1196]],[9.45,[690,1190]]];
const T2=t=>{const v=kv(t,T2K);return [v[0]+Math.sin(t*7)*6,v[1]+Math.cos(t*6)*5]};
const MELT={mascot:t=>seg(t,7.25,7.9),slot:t=>seg(t,8.85,9.1),disp:t=>seg(t,9.12,9.38)};
const SCOOPFALL=10.3;

// Purple on the balcony with the mirror
const ANG={browAng:1.2,brow:-.2,mouth:'teeth'};
const TH_DOWN=Math.PI*.94;                                // the mirror lowered flat, handle towards Purple
const thOf=(C,T)=>{let u=mirrorGeo(C,T).u;if(u[0]>0)u=[-u[0],-u[1]];return Math.atan2(u[1],u[0])};
const geoTh=(C,th)=>{const u=[Math.cos(th),Math.sin(th)];return {C,u,n:[u[1],-u[0]]}};
// the bounced light: reflect the sunlight about the mirror's normal; null if the sun hits the back of the mirror
const bounce=g=>{const d=norm([g.C[0]-SUN[0],g.C[1]-SUN[1]]),dn=d[0]*g.n[0]+d[1]*g.n[1];if(dn>=0)return null;return [d[0]-2*dn*g.n[0],d[1]-2*dn*g.n[1]]};
const AP=t=>{const f={eyes:'dot',mouth:'smirk',turn:.4,look:[.4,.7],blink:blinkAt(t,BLINKS.map(v=>v+.4))};
 const p={id:'A',x:AX,y:BAL,s:S,col:COL.A,f,turn:.4,feet:{l:[AX-G,BAL],r:[AX+G,BAL]},hands:{l:[-54,-160],r:[50,-124]},noSkate:true};
 const o={p,hold:{}};
 // the mirror: where it is, which way it faces, how far the light goes
 const GS=[GSPOT[0]+Math.sin(t*3.1)*4,GSPOT[1]];let C=MC0.slice(),th=thOf(C,GS),k=1,L=Math.hypot(GS[0]-C[0],GS[1]-C[1]),onRed=false;
 if(t>=9.25&&t<11.75){const u=ease(seg(t,9.25,9.55));C=mixA(C,[345,730],u);th=lerp(thOf(MC0,GSPOT),TH_DOWN,u);k=1-seg(t,9.25,9.4)}
 if(t>=11.75){const RH=headW(BP(t).p),w=seg2(t,11.75,11.85,11.95,12.05);C=mixA([345,730],[296,680],ease(seg(t,11.75,11.95)));C=[C[0],C[1]-14*w*Math.sin((t-11.75)*30)];
  const thR=thOf(C,RH),u=ease(seg(t,11.8,12.12));th=lerp(TH_DOWN,thR,u);k=seg(t,11.86,11.96);L=Math.hypot(RH[0]-C[0],RH[1]-C[1]);onRed=u>=1}
 const g=geoTh(C,th),r=bounce(g);if(!r)k=0;else if(t>=11.75)k*=clamp((r[0]-.12)/.2);const T=r?[C[0]+r[0]*L,C[1]+r[1]*L]:C;
 o.mir={g,T,k,onRed,ground:t<9.3};
 const hp=[C[0]+g.u[0]*(MR+26),C[1]+g.u[1]*(MR+26)];p.hands.r=rig(AX,BAL,S,hp);
 // faces
 if(t<7.15){f.mouth='smirk';f.look=[.3,.8];
  for(const T0 of [2.4,5.8]){const q=seg2(t,T0,T0+.08,T0+.55,T0+.65);if(q>0){f.eyes='happy';f.mouth='grin';f.look=[.6,.5];p.dy=-Math.abs(Math.sin(t*22))*5*q}}
  if(t>=6.6){f.mouth='grin';f.look=[.2,.8]}}
 else if(t<7.35){f.mouth='o';f.open=.2;f.brow=.8;f.look=[.4,.8]}
 else if(t<8.3){f.eyes='wide';f.mouth='teeth';f.look=[.9,.3];f.sweat=seg(t,7.4,7.6)}
 else if(t<9.5){f.eyes='wide';f.mouth='o';f.open=.9;f.brow=1.2;f.look=[.9,.2];f.sweat=1;p.x=AX+Math.sin(t*55)*2.5}
 else if(t<11.0){f.mouth='wavy';f.look=[.9,.4];f.sweat=1;f.brow=.4}
 else if(t<12.1){f.mouth='teeth';f.brow=.9;f.look=[.9,.4];f.sweat=1;f.eyes=t<11.75?'dot':'happy'}
 else{f.eyes='wide';f.mouth='teeth';f.brow=1.3;f.look=[.9,.5];f.sweat=1;p.dy=6*seg(t,12.1,12.3)}
 return o};

// Red, behind the ice cream counter
const DISP=[-100,-298];                                   // Red's left hand holding a cone up for the street to see
const CEN=[760,1236];                                     // where Red passes a fresh cone from his right hand to his left
const REFILL=[{P:1.8,slot:2,fl:'mint'},{P:5.3,slot:1,fl:'choc'}];
const SALE=[{P:1.8,fl:'pink'},{P:5.3,fl:'mint'}];
const slotGone=i=>t=>{for(const r of REFILL)if(r.slot===i&&t>=r.P+.8)return true;return false};
const BP=t=>{const f={eyes:'dot',mouth:'grin',turn:-.3,look:[-.5,.1],blink:blinkAt(t,BLINKS.map(v=>v+.9))};
 const p={id:'B',x:BX,y:BFL,s:S,col:COL.B,f,turn:-.3,feet:{l:[BX-G,BFL],r:[BX+G,BFL]},hands:{l:[-52,-206],r:[52,-206]},noSkate:true};const o={p,hold:{}};
 const wave=[DISP[0]+Math.sin(t*5)*7,DISP[1]+Math.cos(t*5)*4];
 // which cone the left hand holds: pink at the start, then each refill
 let dfl='pink';for(const r of REFILL)if(t>=r.P+.98)dfl=r.fl;
 let L=wave,R=[52,-206],holdL=true;
 for(const s of SALE){const P=s.P;
  if(t>=P-.4&&t<P+.3){L=mixA(wave,rig(BX,BFL,S,HOG),ease(seg(t,P-.4,P-.08)));f.look=[-.8,.1]}
  if(t>=P+.3&&t<P+1.25){holdL=false;L=mixA(rig(BX,BFL,S,HOG),[-52,-206],ease(seg(t,P+.32,P+.5)))}}
 for(const r of REFILL){const P=r.P;if(t>=P+.55&&t<P+1.3){
  const sg=[SLOTS[r.slot],SLOTY];let Rw=[BX+52*S,BFL-206*S];Rw=mixA(Rw,sg,ease(seg(t,P+.6,P+.8)));Rw=mixA(Rw,CEN,ease(seg(t,P+.8,P+.98)));Rw=mixA(Rw,[BX+52*S,BFL-206*S],ease(seg(t,P+.98,P+1.15)));R=rig(BX,BFL,S,Rw);
  if(t>=P+.8&&t<P+.98)o.hold.r={k:'cone',fl:r.fl,a:0};
  if(t>=P+.86){L=mixA([-52,-206],rig(BX,BFL,S,CEN),ease(seg(t,P+.86,P+.98)));if(t>=P+.98){holdL=true;L=mixA(rig(BX,BFL,S,CEN),wave,ease(seg(t,P+.98,P+1.25)))}}
  f.look=t<P+.85?[.7,.3]:[-.5,.1];if(t<P+.85){f.turn=.3;p.turn=.3}}}
 // faces through the selling
 for(const s of SALE)if(t>=s.P&&t<s.P+.5){f.eyes='happy';f.mouth='bigGrin';f.open=.4}
 if(t<.9){f.mouth='grin';f.look=[-.8,.1]}
 // the $10 card for the second customer
 const cd=seg2(t,4.05,4.2,4.75,4.9);if(cd>0){R=mixA(R,[110,-246],ease(cd));if(cd>.5)o.hold.r={k:'card',s:'$10'};f.mouth='smirk';f.eyes='half';f.look=[-.8,0]}
 // the twist
 const heat=seg(t,8.15,8.7),sink=38*heat+50*seg(t,12.2,13.0);
 if(t>=7.15&&t<7.3){f.mouth='o';f.open=.2;f.look=[-.8,.1]}
 if(t>=7.3&&t<8.15){f.mouth='o';f.open=.5;f.brow=1;f.eyes='wide';f.look=[0,-1]}
 if(t>=8.15&&t<8.75){f.eyes='squeeze';f.mouth='o';f.open=.9}
 if(t>=8.75&&t<9.3){f.eyes='wide';f.mouth='o';f.open=.7;f.brow=1.2;f.look=t<9.05?[.8,.4]:[-.8,.1]}
 if(t>=9.3&&t<11.0){f.eyes='half';f.mouth='wavy';f.look=[-.8,.3];L=mixA(L,[-96,-262],ease(seg(t,9.3,9.6)))}
 if(t>=11.0&&t<12.12){f.eyes='dot';Object.assign(f,ANG);f.look=[-.85,-.65];f.turn=-.5;p.turn=-.5;L=[-96,-262]}
 if(t>=12.12&&t<13.0){f.eyes='squeeze';f.mouth='o';f.open=1;L=[-96,-262]}
 if(t>=13.0){f.eyes='half';f.browAng=1.2;f.brow=-.2;f.mouth='flat';f.look=[-.85,-.7];f.turn=-.5;p.turn=-.5;L=[-96,-262]}
 if(t>=8.15){p.red=.95*heat;f.sweat=heat;p.dy=sink;o.steam=.8*heat*(t<12.12?1-.5*seg(t,9.6,11):1)+.4*seg(t,12.12,12.4)}
 // hands sink with the body
 const d=p.dy||0;p.hands={l:[L[0],L[1]+d],r:[R[0],R[1]+d]};
 if(holdL)o.hold.l={k:'cone',fl:dfl,a:0,m:t>=9.12&&dfl=='choc'?MELT.disp(t):0,scoop:!(dfl=='choc'&&t>=SCOOPFALL)};
 return o};

// ---------------- draw the frame ----------------
let tNow=0;
function drawHold(x,q,H,p,side){if(!q)return;
 if(q.k=='bills')cashFan(x,H[0],H[1],-.2,.8,q.n,q.n>1?.7:0);
 else if(q.k=='cone')cone(x,H[0],H[1]+4,q.a||0,1,q.fl,q.m||0,q.scoop!==false);
 else if(q.k=='card')cardUp(x,H,p.s*.95,q.s)}
function drawPerson(x,o,t){const h=guy(x,o.p,t);for(const k of ['l','r'])drawHold(x,o.hold[k],h[k],o.p,k);o.h=h;return h}
// the sweat puddle on the hot spot: grows while someone melts there, then dries up in the sun
const spotPuddle=t=>Math.max(.35+.65*seg(t,0,.9),0)*(1-seg(t,1.0,2.6))+seg(t,3.7,4.35)*(1-seg(t,4.45,6.0));
const cashN=t=>(t>=1.83?1:0)+(t>=5.33?2:0);
let SPLAT=null;
function drawWorld(x,t){tNow=t;
 const A=AP(t),B=BP(t),C=CUST.map(c=>custState(c,t)),D=baldState(t);
 sky(x,t);skyline(x);building(x);street(x);stallBack(x,t,MELT.mascot(t));
 drawPerson(x,B,t);
 // the cone stand and what is left on it
 coneStand(x);const SF=['van','choc','mint'];for(let i=0;i<3;i++)if(!slotGone(i)(t))cone(x,SLOTS[i],SLOTY,0,1,SF[i],i==0?MELT.slot(t):0);
 counterFront(x);priceTag(x,t);cashPile(x,cashN(t));counterDrips(x,seg(t,8.9,9.8));
 // Red's chocolate scoop drops off the melted cone
 if(t>=SCOOPFALL&&B.h){if(!SPLAT){const bp=BP(SCOOPFALL),hb=[bp.p.x+bp.p.hands.l[0]*S,bp.p.y+bp.p.hands.l[1]*S];SPLAT=[[hb[0],hb[1]-34],[hb[0]+4,1314]]}fallingScoop(x,SPLAT[0],SPLAT[1],seg(t,SCOOPFALL,SCOOPFALL+.2),'choc')}
 // Purple on the balcony
 const M=A.mir;sunRay(x,M.g,M.k);const ha=drawPerson(x,A,t);mirror(x,M.g,M.k,t);ell(x,ha.r[0],ha.r[1],9.5,9.5);x.fillStyle=INK;x.fill();balconyFront(x);
 // the street
 puddle(x,HS,spotPuddle(t));
 const vis=o=>o.p.x>-150&&o.p.x<1230,crowd=[...C,D].filter(vis);
 for(const o of crowd)shadow(x,o.p.x,o.p.y,o.p.s);
 for(const o of crowd)drawPerson(x,o,t);
 // ---- light and heat ----
 const mA=[M.g.C[0]-M.g.u[0]*MR*.85,M.g.C[1]-M.g.u[1]*MR*.85],mB=[M.g.C[0]+M.g.u[0]*MR*.85,M.g.C[1]+M.g.u[1]*MR*.85];
 if(M.k>0){lightQuad(x,mA,mB,M.T,M.ground?190:150,M.k,.72,.62);beamMotes(x,M.g.C,M.T,M.k,t,6);
  if(M.ground){hotGlow(x,M.T[0],M.T[1]-2,120,26,M.k);shimmer(x,M.T[0],M.T[1],M.k,t)}else hotGlow(x,M.T[0],M.T[1],95,95,M.k*.8)}
 C.forEach((o,i)=>{if(!o.h)return;const k=o.heat;sweatSpray(x,o.h.head,S,t,k,i);steam(x,o.h.head,S,t,k*.8,i);coolBurst(x,o.h.head,S,t,o.cool)});
 if(B.h){steam(x,B.h.head,S,t,B.steam||0,3);if(t>=8.15&&t<8.75||t>=12.12&&t<13.2)sweatSpray(x,B.h.head,S,t,1,2)}
 // the bald head: a glint as he walks in, a big TING, then the light bounces off it into the stall
 if(D.h){const R0=BALD_HEAD(D);
  if(t<TING&&t>5.9)sparkle(x,R0[0]+8,R0[1]+6,12*(.6+.4*Math.sin(t*9)),.9);
  const k2=seg2(t,REFL[0],REFL[0]+.07,REFL[1]-.1,REFL[1]);if(k2>0){const T2p=T2(t),d=norm([T2p[0]-R0[0],T2p[1]-R0[1]]),pp=[-d[1]*12,d[0]*12];
   lightQuad(x,[R0[0]+pp[0],R0[1]+pp[1]],[R0[0]-pp[0],R0[1]-pp[1]],T2p,96,k2,.95,.8);beamMotes(x,R0,T2p,k2,t,4);hotGlow(x,T2p[0],T2p[1],80,80,k2*.85)}
  ting(x,R0[0],R0[1],seg2(t,TING-.02,TING+.06,TING+.3,TING+.45),t);if(t>REFL[0]&&t<REFL[1])sparkle(x,R0[0],R0[1],14*(.8+.2*Math.sin(t*20)))}
 // reactions
 CUST.forEach((c,i)=>{const o=C[i];if(o.h&&t>c.see&&t<c.see+.5)bang(x,o.h.head[0]+76,o.h.head[1]-112,pop(t,c.see,c.see+.5),t)});
 if(A.h&&t>7.2&&t<7.75)bubble(x,A.h.head[0]+70,A.h.head[1]-112,'?',pop(t,7.22,7.75),{size:58,tail:[-30,48]});
 if(B.h&&t>7.3&&t<7.85)bang(x,B.h.head[0]-70,B.h.head[1]-110,pop(t,7.32,7.85),t);
}

// ---------------- caption, grade ----------------
const CAPTION=['pov: the smartest business','duo in town (part 4)'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.18)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F366}',56+w2+16,178+78-2);x.restore()}

// ---------------- camera: one wide shot, then a punch-in on the duo when Red is fried ----------------
const CK=[[0,[540,1110,1.0]],[12.95,[540,1110,1.0]],[13.45,[558,1012,1.17]],[15.6,[558,1008,1.19]]];
const CAM=t=>{const v=kv(t,CK);return {x:v[0],y:v[1],z:v[2]}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:0,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#87CEEB';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {c1:[...C1.M.plants,...C1.X.plants],c2:[...C2.W.plants,...C2.M.plants,...C2.X.plants],c3:[...C3.W.plants,...C3.X.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
[...C1.M.plants,...C1.X.plants].forEach(t=>say(t,'step'));
[...C2.W.plants,...C2.M.plants,...C2.X.plants].forEach(t=>say(t,'step2'));
[...C3.W.plants,...C3.X.plants].forEach(t=>say(t,'step3'));
say(0,'hook');say(C2.W.t1-.15,'heat2');
for(const c of CUST){say(c.see,'see');say(c.P+.03,'pay');say(c.P+.05,'kaching');say(c.P+.3,'handoff');say(c.P+.5,'lick');say(c.P+.55,'yum')}
for(const r of REFILL){say(r.P+.8,'grab');say(r.P+.98,'pass')}
say(2.4,'snicker');say(5.8,'snicker');say(4.2,'tag');say(4.15,'cardup');
say(5.95,'glint');say(TING,'ting');say(TING+.1,'bliss');say(7.22,'confused');say(7.32,'shock');
say(7.25,'meltA');say(8.15,'heatRed');say(8.85,'meltB');say(9.12,'meltC');say(8.2,'glasses');
say(9.25,'lower');say(9.9,'thumbs');say(SCOOPFALL+.2,'splat');say(11.0,'glare');
say(11.8,'wave');say(12.12,'zap');say(12.2,'sink');say(13.4,'trombone');
