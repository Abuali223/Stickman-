// ===== "pov: the smartest business duo in town (part 5)" =====
// Purple sits on a bench "reading the paper" with a clothespin on his nose. Next to him a fan blows pepper from a sack
// onto the pavement. People sneeze and buy tissues at Red's stall. Then the wind turns: the pepper rolls back over the
// stall, Red has sold every tissue, and his giant sneeze blows all the cash into the air. Purple sneezes it out of
// the frame, and it all ends up stuck to the bald man from parts 3 and 4.
// One wide, mostly static shot on the same sunny street as parts 1-4; no voices. The gag is already running on frame 1.
const DUR=15.6, CUTS=[0,117,234,351,468];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1574, BFL=1548, S=1.15;
const COL={A:'#8E5BD8',B:'#E5483B',C1:'#3D8EEA',C2:'#F07FB0',C3:'#3FAE6A'};
const ZX=244;                          // the pepper zone: where people stand and sneeze
const LPX=352, LPY=868;                // the lamp post and the top of it, where the windsock hangs
const PX=565, SEAT=1462;               // Purple on the bench (his hip sits on the seat)
const PY=SEAT+150*S;                   // Purple's rig "ground" so that his hip is on the seat
const PFOOT=1566;                      // Purple's feet on the pavement
const FANX=440, FANY=1402;             // the box fan on the bench (centre of its grill face)
const BX=892;                          // Red, behind the counter
const SB=712;                          // where a customer pays
const CASHP=[800,1312], HOG=[766,1238];// the cash on the counter; where Red hands a tissue over
const BOXP=[985,1316];                 // the tissue box on the counter (bottom centre)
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
// a tiny deterministic random number from an integer
const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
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
 if(p.sit)for(const [ft,side] of [[fl,-1],[fr,1]]){const h=[side*RG.hipX,hip[1]],k=[side*30,hip[1]+18];
  x.beginPath();x.moveTo(h[0],h[1]);x.lineTo(k[0],k[1]);x.lineTo(ft[0],ft[1]);x.lineWidth=lw;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  ell(x,ft[0]+side*6,ft[1]-2,15,8);x.fillStyle=INK;x.fill()}
 else for(const [k,ft,side] of [['l',fl,-1],['r',fr,1]]){const h=[side*RG.hipX,hip[1]],r=ikPick(h,ft,RG.th,RG.sh,kd||side);
  x.beginPath();x.moveTo(h[0],h[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=lw;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  const td=kd||side*.5;ell(x,r.h[0]+td*7,r.h[1]-2,15,8);x.fillStyle=INK;x.fill()}
 // torso
 x.save();if(le){x.translate(hip[0],hip[1]);x.rotate(le);x.translate(-hip[0],-hip[1])}
 const tT=RG.tT+dy,tB=RG.tB+dy;
 const torso=()=>{x.beginPath();x.moveTo(-30,tT);x.lineTo(30,tT);x.quadraticCurveTo(39,tT,40,tT+16);x.lineTo(44,tB-14);x.quadraticCurveTo(45,tB,30,tB);x.lineTo(-30,tB);x.quadraticCurveTo(-45,tB,-44,tB-14);x.lineTo(-40,tT+16);x.quadraticCurveTo(-39,tT,-30,tT);x.closePath()};
 const pf=p.puff||0;if(pf){const cy=(tT+tB)/2;x.translate(0,cy);x.scale(1+.32*pf,1+.07*pf);x.translate(0,-cy)}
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
 if(f.nose){ell(x,fx+3+(f.noseWig||0),9,7,6);fs(x,f.rednose?'#FF6B6B':'#F4DCD6',3.5)}
 else if(f.rednose){ell(x,fx+3,9,9,7.5);fs(x,'#FF5A5A',3.5);ell(x,fx,6,3,2.4);x.fillStyle='rgba(255,255,255,.7)';x.fill()}
 if(f.pin){ell(x,fx-3,8,8,6.5);fs(x,'#F7B5B5',3.5);x.save();x.translate(fx+1,8);x.rotate(.5);pinProngs(x);x.restore()}
 if(f.drip>0){const d=f.drip;x.save();x.globalAlpha=Math.min(1,d*3);drop(x,fx+3,18+d*16,3+3*Math.min(1,d*1.5));x.restore()}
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
 x.beginPath();const n=14;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?62:96;x.lineTo(Math.cos(a)*r*1.5,Math.sin(a)*r*.75)}x.closePath();fs(x,col,6);txt(x,s,0,2,size,'#FFFFFF',INK,10);x.restore()}
// a wooden clothespin: the jaws at the origin pinch, the two prongs open into a V towards the tail
function pinProngs(x){const pr=(y0,y1)=>{x.beginPath();x.moveTo(-3,y0-4);x.lineTo(46,y1-4.5);x.lineTo(46,y1+4.5);x.lineTo(-3,y0+4);x.closePath();fs(x,'#EDB975',3)};
 pr(-4.5,-12);pr(4.5,12);ell(x,17,0,4.5,9.5);x.lineWidth=3.2;x.strokeStyle='#8E96A3';x.stroke()}
// ---------------- the street (same look as parts 1 and 2) ----------------
function sky(x,t){const g=x.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#2A90DE');g.addColorStop(1,'#BFE8FB');x.fillStyle=g;x.fillRect(-600,-600,2400,2800);
 const S_=[900,470],gl=x.createRadialGradient(S_[0],S_[1],60,S_[0],S_[1],330);gl.addColorStop(0,'rgba(255,246,180,.85)');gl.addColorStop(1,'rgba(255,246,180,0)');x.fillStyle=gl;x.fillRect(S_[0]-340,S_[1]-340,680,680);
 x.save();x.translate(S_[0],S_[1]);x.rotate(t*.12);x.fillStyle='rgba(255,232,120,.55)';for(let i=0;i<12;i++){x.rotate(TAU/12);x.beginPath();x.moveTo(-16,-102);x.lineTo(16,-102);x.lineTo(0,-170-(i%2)*26);x.closePath();x.fill()}x.restore();
 ell(x,S_[0],S_[1],86,86);fs(x,'#FFD739',6,'#F0A51C');ell(x,S_[0]-20,S_[1]-22,44,40);x.fillStyle='rgba(255,250,200,.55)';x.fill();
 cloud(x,640+t*7,330,.85);cloud(x,1040-t*4,700,.6);cloud(x,330+t*3,30,.7)}
function cloud(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);const p=()=>{x.beginPath();x.moveTo(-120,30);x.arc(-80,10,42,Math.PI*.6,Math.PI*1.6);x.arc(-20,-20,60,Math.PI*1.1,Math.PI*1.9);x.arc(55,-4,48,Math.PI*1.3,Math.PI*.15);x.lineTo(-120,30);x.closePath()};
 p();x.fillStyle='#fff';x.fill();x.save();p();x.clip();x.fillStyle='rgba(150,200,235,.35)';x.fillRect(-200,14,400,60);x.restore();x.restore()}
function skyline(x){const B=[[150,1060,120,'#A7C3E4'],[300,990,110,'#94B4DC'],[520,1040,120,'#A7C3E4'],[630,1130,110,'#94B4DC'],[730,980,140,'#B5CDEB'],[860,1090,100,'#9DBBE0'],[950,1010,150,'#AEC8E8'],[1100,1060,130,'#9DBBE0']];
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

// ---------------- the corner building (same as parts 1-4, without the balcony) ----------------
function building(x){x.beginPath();x.rect(-80,330,412,1124);fs(x,'#F6C9A3',6);x.fillStyle='#E7AE84';x.fillRect(308,333,22,1118);
 rr(x,-90,306,434,36,6);fs(x,'#E09B6C',6);
 windowW(x,24,420,100,130,'#86CDEF');windowW(x,196,420,100,130,'#86CDEF');
 windowW(x,24,680,100,130,'#86CDEF');windowW(x,196,680,100,130,'#86CDEF');
 rr(x,-90,960,434,22,5);fs(x,'#E09B6C',5);
 // ground floor: a shop window and a door
 windowW(x,24,1140,118,150,'#86CDEF');
 rr(x,186,1196,108,256,4);fs(x,'#8C5A3C',5);rr(x,200,1214,80,90,3);fs(x,'#86CDEF',4);ell(x,272,1330,6,6);fs(x,'#FFD23F',3);
 x.fillStyle='#D9A27A';x.fillRect(-77,1424,407,27);ln(x,[-80,1424],[330,1424],4)}

// ---------------- the wind ----------------
// the natural wind: -1 blows to the left, 0 is still, +1 blows to the right
function windX(t){
 if(t<5.2)return -.85+.07*Math.sin(t*7.3)+.05*Math.sin(t*13.1);
 if(t<5.6){const u=seg(t,5.2,5.6);return lerp(-.85,-.4,u)+.28*Math.sin((t-5.2)*30)*(1-.4*u)}
 if(t<6.6){const u=seg(t,5.6,6.05),tw=seg2(t,6.22,6.3,6.4,6.5);return lerp(-.4,0,u)+.05*Math.sin(t*9)*(1-u)+.16*tw*Math.sin((t-6.2)*34)}
 if(t<6.8)return ease(seg(t,6.6,6.78));
 return lerp(1,.5,seg(t,7.6,11.5))+.1*Math.sin(t*9)+.06*Math.sin(t*15.7)}
// the lamp post by the pepper zone, and the striped windsock on it
function lampPost(x,t){rr(x,LPX-24,1494,48,16,5);fs(x,'#3E4654',4.5);rr(x,LPX-8,LPY,16,630,4);fs(x,'#4A5363',4);
 x.fillStyle='rgba(255,255,255,.22)';x.fillRect(LPX-5,LPY+6,4,620);
 // the lamp on top
 x.beginPath();x.moveTo(LPX-26,LPY-6);x.lineTo(LPX+26,LPY-6);x.lineTo(LPX+18,LPY-58);x.lineTo(LPX-18,LPY-58);x.closePath();fs(x,'#FFF1B8',4.5);
 x.beginPath();x.moveTo(LPX-32,LPY-56);x.lineTo(LPX+32,LPY-56);x.lineTo(LPX,LPY-84);x.closePath();fs(x,'#4A5363',4.5);rr(x,LPX-30,LPY-8,60,14,4);fs(x,'#4A5363',4)}
function windsock(x,t){const w=windX(t),aw=Math.min(1,Math.abs(w));let P=[LPX,LPY+30];const pts=[P];
 for(let i=0;i<5;i++){const sag=(1-aw)*(.18+.12*i),fl=(.05+.12*aw)*Math.sin(t*(13+aw*9)-i*1.15);
  const th=Math.PI/2-Math.sign(w||1)*Math.min(aw,1)*(Math.PI/2)*(1-sag)+fl;P=[P[0]+Math.cos(th)*31,P[1]+Math.sin(th)*31];pts.push(P)}
 // a short arm holds the ring
 ln(x,[LPX,LPY+12],[LPX,LPY+30],7);
 const hw=i=>17-2.2*i;let prev=null;
 for(let i=0;i<5;i++){const a=pts[i],b=pts[i+1],d=norm([b[0]-a[0],b[1]-a[1]]),n=[-d[1],d[0]];
  const A1=[a[0]+n[0]*hw(i),a[1]+n[1]*hw(i)],A2=[a[0]-n[0]*hw(i),a[1]-n[1]*hw(i)],B1=[b[0]+n[0]*hw(i+1),b[1]+n[1]*hw(i+1)],B2=[b[0]-n[0]*hw(i+1),b[1]-n[1]*hw(i+1)];
  x.beginPath();x.moveTo(prev?prev[0][0]:A1[0],prev?prev[0][1]:A1[1]);x.lineTo(B1[0],B1[1]);x.lineTo(B2[0],B2[1]);x.lineTo(prev?prev[1][0]:A2[0],prev?prev[1][1]:A2[1]);x.closePath();fs(x,i%2?'#FFFFFF':'#F0483E',4.5);prev=[B1,B2]}
 const d0=norm([pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]]);ell(x,pts[0][0],pts[0][1],5,17,Math.atan2(d0[1],d0[0]));fs(x,'#F7F3E8',4.5)}
// leaves on the pavement: one tumbles left and stops when the wind dies; all fly off right in the gust
const LEAVES=[{x0:470,y:1556,c:'#E89A3A',s:0},{x0:120,y:1600,c:'#7CC45A',s:1},{x0:660,y:1610,c:'#E0B440',s:2}];
function leafAt(L,t){let X=L.x0,Y=L.y,a=.4+L.s;
 if(L.s==0){const u=seg(t,2.9,5.2);X=L.x0-140*Math.sin(u*Math.PI/2);a+=-u*9;Y-=Math.abs(Math.sin(u*20))*6*(1-u)}
 if(t>=6.62){const u=t-6.62-L.s*.06;if(u>0){X+=1300*u*u+260*u;Y-=180*Math.sin(Math.min(u*3,Math.PI*.9))+u*40;a+=u*14}}
 return [X,Y,a]}
function leaf(x,X,Y,a,c){x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(-15,0);x.quadraticCurveTo(0,-11,15,0);x.quadraticCurveTo(0,11,-15,0);x.closePath();fs(x,c,3);ln(x,[-13,0],[12,0],2,'rgba(35,27,34,.5)');x.restore()}

// ---------------- the bench, the fan and the pepper ----------------
function benchBack(x){for(const X of [398,612]){rr(x,X-7,1322,14,140,3);fs(x,'#6E4A2E',4)}
 for(const Y of [1336,1380]){rr(x,384,Y,244,24,7);fs(x,'#C98A4E',4.5)}}
function benchSeat(x){for(const X of [400,610]){rr(x,X-7,1468,14,98,3);fs(x,'#5A3B24',4)}
 rr(x,376,1450,260,22,7);fs(x,'#D99A5C',5);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(384,1454,244,5)}
// a box fan on the bench, turned to blow left at the pepper zone
const FAN={fx0:384,fx1:446,y0:1348,y1:1452};
function fan(x,t){const {fx0,fx1,y0,y1}=FAN,cx=(fx0+fx1)/2,cy=(y0+y1)/2;
 x.beginPath();x.moveTo(fx1,y0);x.lineTo(fx1+32,y0+9);x.lineTo(fx1+32,y1-3);x.lineTo(fx1,y1);x.closePath();fs(x,'#4FA8BC',5);
 for(let i=0;i<5;i++)ln(x,[fx1+9,y0+24+i*15],[fx1+24,y0+28+i*15],3,'rgba(35,27,34,.35)');
 x.beginPath();x.moveTo(fx0,y0);x.lineTo(fx1,y0);x.lineTo(fx1+32,y0+9);x.lineTo(fx0+32,y0+9);x.closePath();fs(x,'#9EDCE8',4);
 rr(x,fx0,y0,fx1-fx0,y1-y0,8);fs(x,'#8FD3E0',5);
 ell(x,cx,cy,25,45);fs(x,'#E8F7FA',4);
 // the blades, a blur of a fast spin
 x.save();ell(x,cx,cy,24,44);x.clip();x.fillStyle='rgba(120,170,190,.28)';x.fillRect(cx-30,cy-50,60,100);
 for(let i=0;i<3;i++){const a=t*31+i*TAU/3;x.save();x.translate(cx,cy);x.scale(.55,1);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(26,-16,42,-4);x.quadraticCurveTo(30,12,0,0);x.closePath();x.fillStyle='rgba(60,110,140,.55)';x.fill();x.restore()}
 x.restore();ell(x,cx,cy,6,10);fs(x,'#4A5363',3);
 for(const k of [.5,.78])ell(x,cx,cy,25*k,45*k);x.lineWidth=2;x.strokeStyle='rgba(35,27,34,.35)';x.stroke();
 ln(x,[cx-25,cy],[cx+25,cy],2,'rgba(35,27,34,.35)');ln(x,[cx,cy-45],[cx,cy+45],2,'rgba(35,27,34,.35)');
 ell(x,cx,cy,25,45);fs(x,null,4);
 // ribbons tied to the grill stream out to the left
 const RC=['#F0483E','#FFD23F','#3FAE6A'],str=clamp(.75-.6*Math.max(0,windX(t)));
 RC.forEach((c,i)=>{const y=cy-26+i*26;x.beginPath();x.moveTo(fx0+4,y);for(let j=1;j<=4;j++){const X=fx0+4-j*15*str,Y=y+Math.sin(t*26-j*1.3+i)*5*j*.5+j*(1-str)*9;x.lineTo(X,Y)}x.lineWidth=7;x.strokeStyle=INK;x.lineCap='round';x.stroke();x.lineWidth=4;x.strokeStyle=c;x.stroke()})}
// air streaks from the fan, while the fan still wins against the wind
function fanAir(x,t){const k=1-seg(t,6.55,6.75);if(k<=0)return;x.save();
 for(let i=0;i<4;i++){const u=frac(t*1.7+i*.27),X=FAN.fx0-14-u*170,Y=1352+i*26+Math.sin(u*6+i)*6;x.globalAlpha=k*.8*Math.sin(u*Math.PI);
  x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X-24,Y-8,X-50,Y);x.lineWidth=6;x.strokeStyle='#FFFFFF';x.lineCap='round';x.stroke()}x.restore()}
// the PEPPER sack lies on top of the fan, its mouth tipped over the front; tip: Purple shakes more out
function sackGeo(tip){return {C:[430,1302],a:-.3-tip}}
function sack(x,t,tip){const g=sackGeo(tip);x.save();x.translate(g.C[0],g.C[1]);x.rotate(g.a);
 const body=()=>{x.beginPath();x.moveTo(-56,-30);x.quadraticCurveTo(-10,-58,52,-46);x.quadraticCurveTo(84,-40,84,0);x.quadraticCurveTo(84,40,52,48);x.quadraticCurveTo(-10,58,-56,30);x.closePath()};
 body();fs(x,'#D8B47A',5.5);x.save();body();x.clip();x.strokeStyle='rgba(140,100,50,.25)';x.lineWidth=2;for(let X=-60;X<90;X+=9){x.beginPath();x.moveTo(X,-60);x.lineTo(X+8,60);x.stroke()}x.restore();
 // the tied neck and the open mouth
 x.beginPath();x.moveTo(-56,-30);x.lineTo(-74,-18);x.lineTo(-74,18);x.lineTo(-56,30);x.closePath();fs(x,'#CFA66A',5);ln(x,[-62,-26],[-62,26],5,'#8C5A3C');
 ell(x,-80,0,10,26);fs(x,'#5A3A22',5);
 txt(x,'PEPPER',16,2,30,'#7A2E1E');x.restore()}
const sackMouth=tip=>{const g=sackGeo(tip),q=rot([-84,0],[0,0],g.a);return [g.C[0]+q[0],g.C[1]+q[1]]};

// ---------------- the pepper cloud ----------------
// centre x, centre y, thickness 0-1, horizontal stretch
const CLK=[[0,[ZX-6,1170,.85,1]],[4.85,[ZX-6,1170,.85,1]],[5.25,[ZX-12,1164,1,1.15]],[6.6,[ZX,1182,.95,1.12]],[7.0,[500,1196,.95,1.45]],[7.45,[735,1172,.95,2.0]],[9.28,[750,1168,.95,2.05]],
 [9.6,[600,1160,.42,2.3]],[10.62,[560,1196,.32,1.2]],[10.95,[380,1160,0,1.6]],[15.6,[380,1160,0,1.6]]];
function cloudAt(t){const v=kv(t,CLK);return {c:[v[0],v[1]],k:v[2],sx:v[3]}}
const PUFFS=[...Array(13)].map((_,i)=>({dx:(hash(i)*2-1)*105,dy:(hash(i+20)*2-1)*62,r:36+hash(i+40)*28,ph:hash(i+60)*TAU}));
function pepperCloud(x,t,front){const C=cloudAt(t);if(C.k<=.01)return;x.save();
 const blob=(sc,shr)=>{x.beginPath();for(const P of PUFFS){const X=C.c[0]+P.dx*C.sx+Math.sin(t*1.3+P.ph)*10,Y=C.c[1]+P.dy+Math.cos(t*1.1+P.ph)*7,r=P.r*sc*(1+.12*(C.sx-1));x.moveTo(X+r,Y);x.ellipse(X,Y,r,r*.88,0,0,TAU)}};
 if(!front){x.globalAlpha=.55*C.k;blob(1);x.fillStyle='#A88A6C';x.fill();x.globalAlpha=.3*C.k;blob(.6);x.fillStyle='#7E6248';x.fill();x.restore();return}
 x.globalAlpha=.13*C.k;blob(1);x.fillStyle='#A88A6C';x.fill();
 // dark specks of ground pepper swirling inside
 x.globalAlpha=Math.min(1,C.k*1.1);x.fillStyle='#3A2A1E';
 for(let i=0;i<46;i++){const a=hash(i+100)*TAU+t*(.6+hash(i+130)*.8)*(i%2?1:-1),rad=hash(i+160);
  const X=C.c[0]+Math.cos(a)*rad*120*C.sx,Y=C.c[1]+Math.sin(a)*rad*72;ell(x,X,Y,2.6,2.6);x.fill()}
 x.restore()}
// the stream of specks from the sack mouth through the fan into the cloud
function pepperStream(x,t,tip){const C=cloudAt(t),M=sackMouth(tip),N=34;let dens=.85+.6*seg2(t,4.9,5.05,5.3,5.6);if(t>9.3)dens*=.25;
 x.save();x.fillStyle='#3A2A1E';
 for(let i=0;i<N;i++){if(hash(i+300)>dens)continue;const u=frac(t*(.85+.3*hash(i+200))+i/N);
  // first the specks drop from the mouth in front of the grill, then the air takes them to the cloud
  const D=[M[0]-6,FAN.y0+50+hash(i+240)*40],E=[C.c[0]+(hash(i+260)*2-1)*90*C.sx,C.c[1]+(hash(i+280)*2-1)*55];
  let P;if(u<.2){const v=u/.2;P=[lerp(M[0],D[0],v)+Math.sin(i)*4,lerp(M[1],D[1],v*v)]}else{const v=(u-.2)/.8;P=[lerp(D[0],E[0],v),lerp(D[1],E[1],v)-Math.sin(v*Math.PI)*30]}
  x.globalAlpha=Math.min(1,Math.sin(u*Math.PI)*1.6);ell(x,P[0],P[1],2.6,2.6);x.fill()}
 x.restore()}

// ---------------- Red's tissue stall ----------------
function stallBack(x,t){
 for(const X of [666,1044]){rr(x,X-9,1000,18,330,4);fs(x,'#9C5F34',5)}
 rr(x,672,1030,366,290,6);fs(x,'#EAF4FB',4);x.fillStyle='rgba(60,120,170,.07)';for(let X=690;X<1030;X+=44)x.fillRect(X,1034,22,282);
 awning(x,652,1058,986,'#4FA7E8');
 board(x,684,1044,842,976);txt(x,'TISSUES',864,912,60,'#2A2328')}
function counterFront(x){rr(x,660,1338,390,226,4);fs(x,'#B87644',6);x.strokeStyle='rgba(60,30,15,.35)';x.lineWidth=4;x.beginPath();for(let X=724;X<1050;X+=64){x.moveTo(X,1342);x.lineTo(X,1560)}x.stroke();
 rr(x,648,1316,414,26,6);fs(x,'#D79B62',6)}
// a box of tissues: X,Y is the centre of the box; has: a tissue pokes out of the slot
function tissueBox(x,X,Y,a,has,t){x.save();x.translate(X,Y);x.rotate(a);rr(x,-42,-23,84,46,6);fs(x,'#7CC8F2',4.5);
 x.fillStyle='rgba(255,255,255,.75)';for(const [dx,dy] of [[-26,-6],[-6,8],[16,-8],[30,10],[-30,12]]){ell(x,dx,dy,5,5);x.fill()}
 ell(x,0,-23,22,6);fs(x,'#3C7FB0',3);
 if(has){x.beginPath();x.moveTo(-12,-23);x.quadraticCurveTo(-20,-44,-8,-56);x.quadraticCurveTo(0,-48,8,-58);x.quadraticCurveTo(22,-44,12,-23);x.closePath();fs(x,'#FFFFFF',3.5)}
 x.restore()}
// a tissue held by its bottom corner at (X,Y)
function tissue(x,X,Y,a=0,s=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);
 x.beginPath();x.moveTo(-4,2);x.quadraticCurveTo(-20,-12,-18,-36);x.quadraticCurveTo(-7,-31,0,-40);x.quadraticCurveTo(9,-31,20,-38);x.quadraticCurveTo(20,-12,4,2);x.closePath();fs(x,'#FFFFFF',3.5);
 ln(x,[-2,-6],[-7,-27],2,'rgba(110,150,190,.55)');ln(x,[2,-6],[9,-26],2,'rgba(110,150,190,.55)');x.restore()}
// a tissue pressed on a nose (head centre H, facing dir); flap: it flutters out like a flag on a big honk
function noseTissue(x,H,dir,s,flap,t){x.save();x.translate(H[0]+dir*12*s,H[1]+16*s);x.scale(dir*s,s);
 if(flap>0){const L=42*flap;x.beginPath();x.moveTo(10,-14);for(let j=1;j<=4;j++)x.lineTo(10+j*L/4,-16+Math.sin(t*40-j*1.4)*7*j/4);for(let j=4;j>=1;j--)x.lineTo(10+j*L/4,12+Math.sin(t*40-j*1.4+.6)*7*j/4);x.lineTo(10,14);x.closePath();fs(x,'#FFFFFF',3.5)}
 x.beginPath();x.moveTo(-24,-18);x.quadraticCurveTo(0,-30,24,-16);x.quadraticCurveTo(32,4,22,22);x.quadraticCurveTo(0,32,-22,22);x.quadraticCurveTo(-32,2,-24,-18);x.closePath();fs(x,'#FFFFFF',3.5);
 ln(x,[-10,-10],[-4,14],2,'rgba(110,150,190,.55)');ln(x,[8,-12],[12,12],2,'rgba(110,150,190,.55)');x.restore()}
// the price tag on the counter front: $1, then $5; Red's sneeze sets it spinning on its nail
function priceTag(x,t){const s=t>=4.2?'$5':'$1';let sq=1;{const d=t-4.2;if(d>-.08&&d<.08)sq=Math.abs(d)/.08}
 const N=[1010,1346];let a=-.05;if(t>=9.3){const u=t-9.3;a=-.05+(u<1.1?Math.sin(u*14)*1.6*Math.exp(-u*1.6):0)+.42*seg(t,9.3,9.6)}
 x.save();x.translate(N[0],N[1]);x.rotate(a);ln(x,[0,0],[-4,20],3.5);x.translate(-4,50);x.scale(1.5*Math.max(.06,sq),1.5);
 x.beginPath();x.moveTo(30,-18);x.lineTo(-24,-18);x.quadraticCurveTo(-32,-18,-32,-10);x.lineTo(-32,10);x.quadraticCurveTo(-32,18,-24,18);x.lineTo(30,18);x.lineTo(42,0);x.closePath();fs(x,'#FFF3C4',4);
 txt(x,s,-2,1,26,s=='$5'?'#C22F2A':'#2A2328');x.restore();ell(x,N[0],N[1],5,5);x.fillStyle=INK;x.fill()}

// ---------------- props in hands ----------------
// Purple's newspaper: centre C, angle a; flap 0-1 makes the pages ripple in the wind
function newspaper(x,C,a,flap,t){const w=158,h=114;x.save();x.translate(C[0],C[1]);x.rotate(a);
 const wav=j=>flap*Math.sin(t*30+j)*6;
 x.beginPath();x.moveTo(-w/2,-h/2+wav(0));x.lineTo(0,-h/2-3);x.lineTo(w/2,-h/2+wav(2));x.lineTo(w/2,h/2+wav(3));x.lineTo(0,h/2+3);x.lineTo(-w/2,h/2+wav(1));x.closePath();fs(x,'#F7F4EA',4.5);
 ln(x,[0,-h/2-2],[0,h/2+2],2.5,'rgba(35,27,34,.45)');
 txt(x,'NEWS',-w/4,-h/2+17,22,INK);ln(x,[-w/2+8,-h/2+31],[-6,-h/2+31],2.5);
 x.fillStyle='rgba(35,27,34,.28)';for(let i=0;i<5;i++){x.fillRect(-w/2+10,-h/2+40+i*13,w/2-22,5);x.fillRect(10,-h/2+62+i*9,w/2-20,4)}
 rr(x,12,-h/2+12,w/2-22,38,2);fs(x,'#BFD9EE',2.5);
 x.restore()}
// a flying clothespin (popped off Purple's nose)
function pinShape(x,X,Y,a){x.save();x.translate(X,Y);x.rotate(a);x.scale(S,S);x.translate(-22,0);pinProngs(x);x.restore()}

// ---------------- sneezes ----------------
function spray(x,H,dir,u,s){if(u<=0||u>=1)return;x.save();x.globalAlpha=1-u;x.fillStyle='#BFE6FA';x.strokeStyle='#5AA8D8';x.lineWidth=1.5;
 for(let i=0;i<9;i++){const a=(hash(i+400)-.5)*1.1,d=(60+260*hash(i+420))*Math.pow(u,.6)*s;const X=H[0]+dir*(40*s+Math.cos(a)*d),Y=H[1]+20*s+Math.sin(a)*d*.8;ell(x,X,Y,3.4,3.4);x.fill();x.stroke()}x.restore()}
function sniffLines(x,H,dir,s,t){x.save();x.lineWidth=3.5;x.strokeStyle=INK;x.lineCap='round';const o=Math.sin(t*30)*2;
 for(const k of [0,1]){const X=H[0]+dir*(76+k*14+o)*s,Y=H[1]+(2+k*4)*s;x.beginPath();x.arc(X,Y,(9+k*5)*s,dir>0?-.9:Math.PI-.9+1.8- 1.8, dir>0?.9:Math.PI+.9);x.stroke()}x.restore()}
// the shockwave of Red's sneeze, rolling left
function shockwave(x,O,u){if(u<=0||u>=1)return;x.save();for(let k=0;k<3;k++){const r=60+1500*u-k*60;if(r<20)continue;x.globalAlpha=(1-u)*(.9-k*.2);
 x.beginPath();x.arc(O[0],O[1],r,Math.PI-.75,Math.PI+.75);x.lineWidth=14;x.strokeStyle=INK;x.stroke();x.lineWidth=8;x.strokeStyle='#FFFFFF';x.stroke()}x.restore()}

// ---------------- the cash ----------------
const BILLS=[...Array(16)].map((_,i)=>({x0:CASHP[0]+(hash(i+500)*2-1)*24,ax:CASHP[0]-60+(hash(i+520)*2-1)*400,ay:520+hash(i+540)*430,dl:i*.012,sp:(hash(i+560)*2-1)*5,ph:hash(i+580)*TAU}));
function billAt(B,t){const t0=9.3+B.dl,ta=t0+.42;if(t<t0)return null;let X,Y,a;
 if(t<ta){const u=(t-t0)/(ta-t0),e=1-(1-u)*(1-u);X=lerp(B.x0,B.ax,e);Y=lerp(CASHP[1],B.ay,e);a=B.sp*u*2}
 else{const u=t-ta;X=B.ax+28*Math.sin(u*3.1+B.ph);Y=B.ay+125*u;a=B.sp+.6*Math.sin(u*4+B.ph)}
 if(t>10.72){const u=t-10.72;X-=1500*u+1700*u*u;Y-=110*u;a+=u*9}
 return [X,Y,a]}

// ---------------- the people ----------------
const rig=(X,Y,s,w)=>[(w[0]-X)/s,(w[1]-Y)/s];          // world point -> rig coords of someone whose ground is Y
const BLINKS=[1.3,3.9,5.6,8.3,9.9,12.9,14.8];
const G=18*S;                                           // half a standing stance
const headW=p=>{const dy=(p.dy||0)+(p.bob||0),hc=rot([0,-328+dy+(p.headDY||0)],[0,-150+dy],p.lean||0);return [p.x+hc[0]*p.s,p.y+hc[1]*p.s]};
const walkHands=(p,w)=>{const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]}};
// a sneeze: the build-up tips the head back, the snap throws it forward. T: the snap; b: build-up time; k: size
function sneezeAt(t,T,b=.35,k=1){if(t<T-b||t>T+.45)return null;
 if(t<T){const u=ease(seg(t,T-b,T-.02));return {lean:-.1*k*u,tilt:-.17*k*u,open:.3+.5*u,eyes:u>.6?'squeeze':'half',brow:.8*u,snap:0}}
 const u=seg(t,T,T+.06),r=ease(seg(t,T+.12,T+.45));return {lean:lerp(-.1*k,.24*k,u)*(1-r),tilt:lerp(-.17*k,.12*k,u)*(1-r),open:1-.6*r,eyes:r<.7?'squeeze':'dot',brow:.4*(1-r),snap:1-r}}
function applySneeze(p,f,z,dir){if(!z)return;p.lean=(p.lean||0)+dir*z.lean;p.tilt=(p.tilt||0)+dir*z.tilt;f.eyes=z.eyes;f.mouth='o';f.open=z.open;f.brow=z.brow;f.look=[dir*.3,.2];
 const fl=z.snap;if(fl>0){p.hands.l=mixA(p.hands.l,[-74,-150],fl*.8);p.hands.r=mixA(p.hands.r,[74,-150],fl*.8)}}
const sneezeList=(t,L,b,k)=>{for(const T of L){const z=sneezeAt(t,T,b,k);if(z)return z}return null};
const sniffing=(t,a,b)=>t>=a&&t<b;
const NOSE_R=[46,-300],NOSE_L=[-30,-298];               // hands holding a tissue at the nose

// ---- customer 1 (blue): already sneezing in the pepper on frame 1 ----
const C1={id:'c1',col:COL.C1,M:walker({x0:ZX-30,x1:SB,t0:1.05,t1:1.72,n:4,lift:34}),X:walker({x0:SB,x1:1270,t0:3.05,t1:3.95,n:5}),P:1.82,SN:[-.06,.72],see:.95,blow:[2.2,2.85]};
// ---- customer 2 (pink): walks in, sniffs, sneezes three times ----
const C2={id:'c2',col:COL.C2,W:walker({x0:-140,x1:ZX,t0:2.3,t1:3.3,n:5,lift:38,bob:9}),M:walker({x0:ZX-30,x1:SB,t0:4.92,t1:5.42,n:3,lift:40}),X:walker({x0:SB,x1:1270,t0:6.25,t1:7.05,n:5,lift:38}),P:5.52,SN:[3.62,4.2,4.78],see:4.88,blow:[5.86,6.02]};
const CUST=[C1,C2];
const recoil=(c,t)=>c===C1?ZX+6-22*ease(seg(t,0,.22))-14*ease(seg(t,.72,.85)):ZX-c.SN.reduce((s,T)=>s+10*ease(seg(t,T,T+.12)),0);
// paying with the right hand, taking the tissue from Red, then up to the nose
function buyer(o,c,t){const p=o.p,X=p.x,P=c.P,rest=[50,-124],hg=rig(X,FL,S,HOG);
 let R=rest;R=mixA(R,rig(X,FL,S,[CASHP[0]-12,CASHP[1]-10]),ease(seg(t,P-.12,P+.03)));R=mixA(R,hg,ease(seg(t,P+.08,P+.28)));
 if(t<P+.03&&t>=P-.3)o.hold.r={k:'bills',n:1};
 if(t>=P+.28){const u=ease(seg(t,P+.3,P+.44));R=mixA(hg,NOSE_R,u);o.hold.r={k:'tissue',a:-.2};
  if(t>=c.blow[0]-.04&&t<c.blow[1]){o.hold.r=null;o.blow={flap:c===C1?seg2(t,2.28,2.36,2.72,2.85):0}}
  if(t>=c.blow[1])R=mixA(NOSE_R,[58,-205],ease(seg(t,c.blow[1],c.blow[1]+.2)))}
 if(t>=c.blow[0]-.25&&t<c.blow[1]+.22){p.hands.l=mixA(p.hands.l,NOSE_L,ease(seg(t,c.blow[0]-.25,c.blow[0]))*(1-ease(seg(t,c.blow[1],c.blow[1]+.2))))}
 p.hands.r=R}
function custState(c,t){const f={eyes:'dot',mouth:'smile',turn:.5,look:[.5,0],blink:blinkAt(t,BLINKS.map(v=>v+(c===C2?.3:0)))};
 const p={id:c.id,x:-300,y:FL,s:S,col:c.col,f,turn:.5,hands:{l:[-50,-124],r:[50,-124]}};const o={p,hold:{},sniff:false,c};
 if(c.W&&t<c.W.t1){const w=c.W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);
  if(w.cx>ZX-120){f.eyes='half';f.mouth='wavy';o.sniff=true;f.brow=.4}return o}
 if(t<c.M.t0){const X=recoil(c,t);p.x=X;p.feet={l:[X-G,FL],r:[X+G,FL]};p.noSkate=true;f.tear=1;f.look=[.4,.1];
  f.eyes='half';f.mouth='wavy';
  if(c===C2&&t<c.SN[0]-.3){o.sniff=true;p.tilt=-.05*Math.sin(t*16);f.brow=.6}
  applySneeze(p,f,sneezeList(t,c.SN,c===C2?.32:.3,c===C2?.85:(t<.4?1:.6)),1);
  if(t>=c.see){const k=1-seg(t,c.see,c.see+.14);f.eyes='wide';f.look=[.9,-.2];f.mouth='o';f.open=.4;f.brow=1;p.tilt=(p.tilt||0)*k;p.lean=(p.lean||0)*k}
  return o}
 if(t<c.M.t1){const w=c.M.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);
  f.eyes='wide';f.look=[.9,0];f.mouth='o';f.open=.5;f.brow=.8;f.tear=1;return o}
 if(t<c.X.t0){p.x=SB;p.feet={l:[SB-G,FL],r:[SB+G,FL]};f.look=[.8,0];f.tear=1-seg(t,c.blow[1],c.blow[1]+.3);buyer(o,c,t);
  f.eyes='wide';f.mouth='o';f.open=.3;f.brow=.5;
  if(t>=c.blow[0]-.04&&t<c.blow[1]){f.eyes='squeeze';f.mouth='flat';const u=(t-c.blow[0]);if(c===C1){p.dy=-6*Math.abs(Math.sin(u*13));p.tilt=.06*Math.sin(u*26)}else{p.dy=-2*Math.abs(Math.sin(u*20))}}
  if(t>=c.blow[1]){f.eyes='happy';f.mouth='smile';f.blush=true;f.brow=.3}
  return o}
 const w=c.X.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);p.hands.r=[58,-205];o.hold.r={k:'tissue',a:-.2};
 f.eyes='happy';f.mouth='grin';f.blush=true;return o}

// ---- the bald man from parts 3 and 4: the cash lands on him; he polishes his head with a bill ----
const C3={id:'c3',col:COL.C3,W:walker({x0:-140,x1:300,t0:11.8,t1:12.6,n:5}),X:walker({x0:300,x1:-170,t0:13.7,t1:14.6,n:5})};
const TING=13.14;
function baldState(t){const c=C3,f={eyes:'dot',mouth:'grin',turn:.5,look:[.5,0],stache:true,blink:blinkAt(t,BLINKS.map(v=>v+.6))};
 const p={id:'c3',x:-300,y:FL,s:S,col:c.col,f,turn:.5,hands:{l:[-50,-124],r:[50,-124]}};const o={p,hold:{},bald:true,shirtBill:true};
 if(t<c.W.t1){const w=c.W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);f.eyes='happy';f.blush=true;return o}
 if(t<c.X.t0){p.x=300;p.feet={l:[300-G,FL],r:[300+G,FL]};f.look=[.3,-.2];
  // peel the bill off his shirt, rub his head with it
  const pe=ease(seg(t,12.6,12.76)),up=ease(seg(t,12.76,12.98)),dn=ease(seg(t,13.12,13.32));
  let R=mixA([50,-124],[22,-196],pe);if(t>=12.76){o.shirtBill=false;o.hold.r={k:'bill',a:.3};const rb=seg2(t,12.98,13.01,13.08,13.12);R=mixA([22,-196],[84+Math.sin((t-12.98)*30)*7*rb,-350+Math.cos((t-12.98)*30)*7*rb],up)}
  if(t>=13.12)R=mixA([84,-350],[58,-205],dn);p.hands.r=R;
  p.tilt=(p.tilt||0)+.32*ease(seg(t,12.72,12.94))*(1-ease(seg(t,13.12,13.32)));
  if(t>=12.76&&t<13.2){f.eyes='happy';f.blush=true;f.mouth='grin'}
  const th=seg2(t,13.24,13.44,13.52,13.68);if(th>0){p.hands.l=mixA(p.hands.l,[-112,-262],ease(th));if(th>.6)p.finger={l:-Math.PI/2};f.eyes='happy';f.mouth='bigGrin';f.open=.3}
  if(t>=13.6){p.turn=-.5;f.turn=-.5;f.look=[-.5,0]}
  return o}
 const w=c.X.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);p.turn=-.5;f.turn=-.5;f.look=[-.5,0];
 p.hands.r=[58,-205];o.hold.r={k:'bill',a:.3};o.shirtBill=false;f.eyes='happy';f.blush=true;return o}
const BALD_HEAD=o=>{const h=headW(o.p),a=(o.p.lean||0)+(o.p.tilt||0),q=rot([-6,-60],[0,0],a);return [h[0]+q[0]*S,h[1]+q[1]*S]};

// ---- Purple on the bench, "reading the paper", a clothespin on his nose ----
const READ_L=[-66,-222],READ_R=[66,-222],HIDE_L=[-62,-330],HIDE_R=[62,-330],PEEK_L=[-62,-264],PEEK_R=[62,-264],LAP_L=[-60,-196],LAP_R=[60,-196];
const PIN_OFF=9.44;                                     // the shockwave reaches Purple and pops the clothespin off
const AP=t=>{const f={eyes:'dot',mouth:'smirk',turn:.25,look:[.1,.85],pin:t<PIN_OFF,rednose:t>=10.72,blink:blinkAt(t,BLINKS.map(v=>v+.4))};
 const p={id:'A',x:PX,y:PY,s:S,col:COL.A,f,turn:.25,sit:true,feet:{l:[PX-30,PFOOT],r:[PX+30,PFOOT]},hands:{l:READ_L,r:READ_R},noSkate:true};
 const o={p,hold:{},paper:{mode:'both',flap:0},tip:0};
 let L=READ_L,R=READ_R;
 // hide behind the paper while the first customer walks past
 const hd=seg2(t,1.05,1.2,1.55,1.75);L=mixA(L,HIDE_L,ease(hd));R=mixA(R,HIDE_R,ease(hd));
 // lower the paper, snicker, thumbs up to Red
 const sn=seg2(t,2.3,2.42,2.95,3.1);L=mixA(L,[-66,-200],sn);R=mixA(R,[66,-200],sn);
 if(sn>0){f.eyes='happy';f.mouth='grin';f.look=[.6,-.1];p.dy=-Math.abs(Math.sin(t*22))*4*sn}
 const th=seg2(t,2.62,2.76,3.12,3.26);if(th>0){R=mixA(R,[88,-300],ease(th));o.paper.mode='L';o.paper.w=ease(th);if(th>.6)p.finger={r:-Math.PI/2};f.look=[.9,-.3]}
 // reach over and shake more pepper out of the sack
 const sk=seg2(t,4.82,4.96,5.16,5.3);if(sk>0){o.tip=.42*seg2(t,4.96,5.03,5.12,5.22)+.05*Math.sin(t*40)*seg2(t,4.98,5.0,5.12,5.14);
  const g=sackGeo(o.tip),E=[g.C[0]+Math.cos(g.a)*70-Math.sin(g.a)*(-20),g.C[1]+Math.sin(g.a)*70+Math.cos(g.a)*(-20)];
  L=mixA(L,rig(PX,PY,S,E),ease(sk));o.paper.mode='R';o.paper.w=ease(sk);f.look=[-.7,-.2];f.mouth='grin'}
 // the gust: the paper flaps
 o.paper.flap=seg2(t,6.6,6.72,7.2,7.5)+seg2(t,9.4,9.5,9.8,10.1);
 // engulfed: calm, taps the clothespin
 const tp=seg2(t,7.1,7.22,7.45,7.58);if(tp>0){R=mixA(R,[74+3*Math.sin(t*50)*(tp>.9?1:0),-300],ease(tp));if(tp>.6)p.finger={r:Math.PI+.15};o.paper.mode='L';o.paper.w=ease(tp);f.eyes='half';f.mouth='smirk';f.look=[.1,.2]}
 // peeks over the paper at Red's build-up
 const pk=seg2(t,7.95,8.12,9.3,9.45);L=mixA(L,PEEK_L,ease(pk));R=mixA(R,PEEK_R,ease(pk));
 // the end: the paper sinks to his lap
 const lp=ease(seg(t,10.9,11.3));L=mixA(L,LAP_L,lp);R=mixA(R,LAP_R,lp);
 // faces
 if(t<1.05){f.look=[-.85,.1];f.eyes='half'}
 if(t>=3.3&&t<4.82){f.look=t%1.6<.9?[-.8,.1]:[.1,.85];f.eyes=t%1.6<.9?'half':'dot'}
 if(t>=5.3&&t<7.0){f.look=[.1,.85];f.mouth='smirk'}
 if(t>=7.0&&t<7.1){f.look=[-.4,-.4];f.mouth='o';f.open=.1}
 if(t>=7.58&&t<7.95){f.look=[.6,-.1];f.mouth='smirk'}
 if(t>=7.95&&t<9.44){f.eyes='wide';f.look=[.9,-.15];f.brow=1;f.sweat=seg(t,8.2,8.5);f.mouth='flat'}
 if(t>=9.44&&t<9.8){f.eyes='wide';f.mouth='o';f.open=.6;f.brow=1.3;f.look=[0,0];p.lean=-.12*seg2(t,9.44,9.5,9.6,9.8)}
 if(t>=9.8&&t<10.18){f.eyes=t<10.0?'dot':'wide';f.mouth='o';f.open=.2;f.brow=.5+seg(t,9.9,10.1);f.look=[0,-.8]}
 if(t>=10.0&&t<10.2)o.sniff=true;
 const z=sneezeAt(t,10.72,.52,1.1);if(z){f.turn=-.6;p.turn=-.6;applySneeze(p,f,z,-1)}
 if(t>=10.72&&t<10.95)f.look=[-.6,0];
 if(t>=11.17&&t<13.4){f.eyes='dot';f.mouth='flat';f.look=[-.9,t<11.8?-.4:.1];f.turn=-.4;p.turn=-.4}
 if(t>=13.4){f.eyes='half';f.mouth='wavy';f.browAng=-.9;f.brow=.4;f.look=[.3,.5];f.turn=.1;p.turn=.1}
 const z2=sneezeAt(t,15.04,.24,.45);if(z2)applySneeze(p,f,z2,1);
 p.hands={l:L,r:R};
 return o};

// ---- Red behind the tissue counter ----
const DISP=[-100,-298];                                   // Red's left hand waving a tissue up high
const CEN=[852,1236];                                     // where a tissue goes from his right hand to his left
const PULL=[{t:.4,last:false},{t:4.45,last:true}];      // pulling a tissue out of the box
const SALE=[C1.P,C2.P];
const BOX0=[BOXP[0],BOXP[1]-23];                          // the box's centre on the counter
const boxHas=t=>t<PULL[1].t+.15;
const BP=t=>{const f={eyes:'dot',mouth:'grin',turn:-.3,look:[-.5,.1],blink:blinkAt(t,BLINKS.map(v=>v+.9))};
 const p={id:'B',x:BX,y:BFL,s:S,col:COL.B,f,turn:-.3,feet:{l:[BX-G,BFL],r:[BX+G,BFL]},hands:{l:[-52,-206],r:[52,-206]},noSkate:true};
 const o={p,hold:{},box:null};
 const RS=[52,-206],LS=[-52,-206],wave=[DISP[0]+Math.sin(t*9)*8,DISP[1]+Math.cos(t*9)*5],boxTop=rig(BX,BFL,S,[BOXP[0],BOXP[1]-52]);
 let L=LS,R=RS,holdL=false;
 // pull a tissue out of the box, pass it to the left hand, wave it
 for(const q of PULL){const T=q.t;if(t>=T&&t<T+.66){
  let Rw=RS;Rw=mixA(Rw,boxTop,ease(seg(t,T,T+.15)));Rw=mixA(Rw,[70,-340],ease(seg(t,T+.15,T+.32)));Rw=mixA(Rw,rig(BX,BFL,S,CEN),ease(seg(t,T+.32,T+.5)));Rw=mixA(Rw,RS,ease(seg(t,T+.52,T+.66)));R=Rw;
  if(t>=T+.13&&t<T+.52)o.hold.r={k:'tissue',a:.1+.3*Math.sin(t*20)*seg(t,T+.15,T+.32)};
  if(t>=T+.36){L=mixA(LS,rig(BX,BFL,S,CEN),ease(seg(t,T+.36,T+.5)));if(t>=T+.52){holdL=true;L=mixA(rig(BX,BFL,S,CEN),wave,ease(seg(t,T+.52,T+.66)))}}
  f.look=t<T+.32?[.7,.3]:[-.5,0];if(t<T+.32){f.turn=.3;p.turn=.3}}
  if(t>=T+.66&&t<SALE[PULL.indexOf(q)]+.3){holdL=true;L=wave}}
 // hand the tissue over
 for(const P of SALE){if(t>=P-.4&&t<P+.3){holdL=true;L=mixA(wave,rig(BX,BFL,S,HOG),ease(seg(t,P-.4,P-.08)));f.look=[-.8,.1]}
  if(t>=P+.3&&t<P+.5)L=mixA(rig(BX,BFL,S,HOG),LS,ease(seg(t,P+.3,P+.5)))}
 for(const P of SALE)if(t>=P&&t<P+.5){f.eyes='happy';f.mouth='bigGrin';f.open=.4}
 if(t<.4){f.look=[-.9,.1]}
 if(t>=2.2&&t<2.55){f.eyes='wide';f.brow=1;f.mouth='o';f.open=.3;f.look=[-.9,.1]}
 if(t>=2.55&&t<2.95){f.eyes='happy';f.mouth='bigGrin';f.open=.5;f.look=[-.9,.1]}
 if(t>=3.0&&t<3.4){f.eyesL='closed';f.mouth='smirk';f.look=[-.9,.45];f.brow=.3}
 if(t>=3.5&&t<4.45&&!(t>=4.0&&t<4.42)){f.look=[-.95,.05];f.mouth='smirk';f.eyes='half'}
 // flip the price tag to $5
 const tg=seg2(t,4.0,4.14,4.26,4.42);if(tg>0){R=mixA(R,rig(BX,BFL,S,[994,1350]),ease(tg));f.look=[.6,.6];f.mouth='smirk';f.eyes='half';f.turn=.2;p.turn=.2}
 // count the money, not looking at anything else
 const cm=seg2(t,6.0,6.15,6.95,7.1);if(cm>0){L=mixA(L,[-30,-214],ease(cm));R=mixA(R,[14+4*Math.sin(t*26),-222],ease(cm));o.hold.l={k:'bills',n:3};f.eyes='happy';f.mouth='grin';f.look=[-.2,.9]}
 // the cloud arrives: a twitch of the nose, the box, empty
 if(t>=7.1&&t<7.3){f.look=[-.3,-.4];f.mouth='o';f.open=.1;f.brow=.6}
 if(t>=7.18&&t<7.45){o.sniff=true;f.nose=true;f.noseWig=Math.sin(t*60)*2;f.mouth='wavy';f.eyes='half'}
 let boxC=null,boxA=0;
 if(t>=7.3&&t<7.45){R=mixA(RS,rig(BX,BFL,S,[BOX0[0]+42,BOX0[1]]),ease(seg(t,7.3,7.45)))}
 if(t>=7.45&&t<7.72){const u=ease(seg(t,7.45,7.6)),v=ease(seg(t,7.6,7.72));boxC=mixA(mixA(BOX0,[930,1205],u),[917,1247],v);boxA=Math.PI*v;
  R=rig(BX,BFL,S,[boxC[0]+42,boxC[1]]);L=mixA(LS,rig(BX,BFL,S,[boxC[0]-42,boxC[1]]),v);f.look=[.7,.45];f.mouth='o';f.open=.25;f.brow=1;f.eyes='wide'}
 const lean0=t>=7.72&&t<9.9;
 if(lean0){boxA=Math.PI;const sh=seg2(t,7.72,7.74,7.86,7.9)*Math.sin(t*120)*7;boxC=[905,1247+sh]}
 // the build-up in three stages, then the big one
 const RK=[[7.8,[0,0,0,0]],[8.05,[.08,.12,-4,.25]],[8.3,[.08,.12,-4,.25]],[8.55,[.15,.22,-10,.55]],[8.8,[.15,.22,-10,.55]],[9.12,[.23,.33,-20,1]],[9.27,[.25,.35,-22,1]],[9.37,[-.34,-.2,6,0]],[9.5,[-.3,-.18,6,0]],[9.85,[0,0,0,0]]];
 const rk=kv(t,RK);if(t>=7.8&&t<9.85){p.lean=rk[0];p.tilt=rk[1];p.dy=rk[2];p.puff=rk[3]}
 if(t>=7.86&&t<9.3){f.mouth='o';f.open=.35+.65*seg(t,7.9,9.2);f.eyes=t<8.3?'half':t<8.8?'squeeze':'closed';f.brow=.5+.8*seg(t,7.9,9.2);f.look=[0,-.6];f.nose=true;f.noseWig=Math.sin(t*50)*1.5}
 if(t>=9.3&&t<9.5){f.eyes='squeeze';f.mouth='o';f.open=1.25;f.brow=.2}
 if(t>=9.5&&t<10.72){f.eyes='half';f.mouth='wavy';f.look=[-.2,-.8];f.brow=.2}
 if(t>=10.72&&t<11.0){f.eyes='wide';f.brow=1;f.mouth='o';f.open=.3;f.look=[-.9,0]}
 if(t>=11.0&&t<13.4){f.eyes='dot';f.mouth='flat';f.look=[-.9,t<11.8?-.4:.15];f.turn=-.5;p.turn=-.5;f.drip=t<11.7?seg(t,11.05,11.6):0}
 if(t>=12.95&&t<13.4){f.mouth='o';f.open=.5;f.brow=1;f.eyes='wide'}
 if(t>=13.4){f.eyes='half';f.mouth='frown';f.browAng=-.9;f.brow=.4;f.look=[-.3,.5];f.turn=-.2;p.turn=-.2}
 if(t>=9.9){boxA=Math.PI*(1-ease(seg(t,9.9,10.15)));boxC=[917,1247]}
 // hold the box against his chest, moving with the body
 if(boxC&&t>=7.72){const dy=p.dy||0,le=p.lean||0,hip=[0,-150+dy],c=rot([22,-262+dy],hip,le);boxC=toW(p,c);boxA+=le;L=rot([-15,-262],[0,-150],le);R=rot([59,-262],[0,-150],le)}
 const z2=sneezeAt(t,15.04,.24,.45);if(z2)applySneeze(p,f,z2,-1);
 // hands rise and sink with the body
 const d=p.dy||0;p.hands={l:[L[0],L[1]+d],r:[R[0],R[1]+d]};
 if(holdL)o.hold.l={k:'tissue',a:-.15+.25*Math.sin(t*9)};
 if(boxC)o.box={C:boxC,a:boxA};
 return o};

// ---------------- draw the frame ----------------
let tNow=0;
function drawHold(x,q,H,p,side){if(!q)return;
 if(q.k=='bills')cashFan(x,H[0],H[1],-.2,.8,q.n,q.n>1?.7:0);
 else if(q.k=='tissue')tissue(x,H[0],H[1]+4,q.a||0,1);
 else if(q.k=='bill')bill(x,H[0],H[1],q.a||0,.9)}
function stuckBills(x,o){const p=o.p,h=headW(p),a=(p.lean||0)+(p.tilt||0);
 for(const [dx,dy,ba] of [[-24,-50,-.55],[24,-47,.5]]){const q=rot([dx,dy],[0,0],a);bill(x,h[0]+q[0]*S,h[1]+q[1]*S,ba+a,.85)}
 const d=(p.dy||0)+(p.bob||0);bill(x,...toW(p,[-18,-236+d]),-.3,.85);if(o.shirtBill)bill(x,...toW(p,[22,-196+d]),.25,.85)}
function drawPerson(x,o,t){const h=guy(x,o.p,t);for(const k of ['l','r'])drawHold(x,o.hold[k],h[k],o.p,k);o.h=h;
 const dir=(o.p.turn||0)<0?-1:1;
 if(o.blow)noseTissue(x,h.head,dir,S,o.blow.flap,t);
 if(o.bald)stuckBills(x,o);
 return h}
const cashN=t=>t>=9.3?0:6+(t>=C1.P+.03?1:0)+(t>=C2.P+.03?1:0);
function boom(x,s,X,Y,sc,k,t,size=54){if(k<=0)return;x.save();x.translate(X,Y);x.scale(sc,sc);burst(x,0,0,s,k,t,'#FFE14D',size);x.restore()}
let PIN0=null;
function drawWorld(x,t){tNow=t;
 const A=AP(t),B=BP(t),C=CUST.map(c=>custState(c,t)),D=baldState(t);
 sky(x,t);skyline(x);building(x);street(x);
 lampPost(x,t);windsock(x,t);
 // Red's stall
 stallBack(x,t);pepperCloud(x,t,false);drawPerson(x,B,t);
 counterFront(x);cashPile(x,cashN(t));if(!B.box)tissueBox(x,BOX0[0],BOX0[1],0,boxHas(t),t);priceTag(x,t);
 if(B.box){tissueBox(x,B.box.C[0],B.box.C[1],B.box.a,false,t);for(const k of ['l','r']){ell(x,B.h[k][0],B.h[k][1],9.5,9.5);x.fillStyle=INK;x.fill()}
  const du=seg(t,7.74,8.15);if(du>0&&du<1){const q=rot([0,-23],[0,0],B.box.a),O=[B.box.C[0]+q[0],B.box.C[1]+q[1]];puff(x,O[0]+6,O[1]+18+du*40,du,.55);puff(x,O[0]-8,O[1]+8+du*26,Math.min(.99,du*1.2),.4)}}
 // the bench, the fan, the sack and Purple
 benchBack(x);benchSeat(x);fan(x,t);sack(x,t,A.tip);
 const ha=drawPerson(x,A,t);
 {const P=A.paper,w=P.w||0;let Cn,a;
  if(P.mode=='L'){a=.2*w;Cn=[ha.l[0]+Math.cos(a)*76,ha.l[1]+Math.sin(a)*76]}
  else if(P.mode=='R'){a=-.2*w;Cn=[ha.r[0]-Math.cos(a)*76,ha.r[1]-Math.sin(a)*76]}
  else{Cn=[(ha.l[0]+ha.r[0])/2,(ha.l[1]+ha.r[1])/2];a=Math.atan2(ha.r[1]-ha.l[1],ha.r[0]-ha.l[0])}
  newspaper(x,Cn,a,P.flap,t);x.fillStyle=INK;
  if(P.mode!='R'){ell(x,ha.l[0],ha.l[1],9.5,9.5);x.fill()}if(P.mode!='L'){ell(x,ha.r[0],ha.r[1],9.5,9.5);x.fill()}}
 // the street
 const vis=o=>o.p.x>-150&&o.p.x<1230,crowd=[...C,D].filter(vis);
 for(const o of crowd)shadow(x,o.p.x,o.p.y,o.p.s);
 for(const o of crowd)drawPerson(x,o,t);
 for(const L of LEAVES){const [X,Y,a]=leafAt(L,t);if(X<1200)leaf(x,X,Y,a,L.c)}
 // the clothespin pops off and lands on the road
 if(t>=PIN_OFF){if(!PIN0){const p=AP(PIN_OFF).p,h=headW(p);PIN0=[h[0]+26*S,h[1]+16*S]}
  const u=Math.min(t-PIN_OFF,1.393),X=PIN0[0]-330*u,Y=PIN0[1]-950*u+900*u*u;pinShape(x,X,Y,u<1.393?.36+16*u:.2)}
 // the pepper
 pepperStream(x,t,A.tip);pepperCloud(x,t,true);fanAir(x,t);
 // the cash in the air
 for(const Bl of BILLS){const q=billAt(Bl,t);if(q&&q[0]>-120)bill(x,q[0],q[1],q[2],1.05)}
 // Red's nose drips onto the counter
 if(t>=11.6&&t<11.86&&B.h){const u=seg(t,11.6,11.86),h=B.h.head;x.save();drop(x,h[0]-6+3*S,h[1]+34*S+u*u*(1320-h[1]-34*S),5);x.restore()}
 // ---- sneezes and reactions ----
 const [c1,c2]=C;
 if(c1.h){if(t<.44)boom(x,'ACHOO!',c1.h.head[0]+104,c1.h.head[1]-190,1.02,1-seg(t,.36,.44)*.999,t);
  spray(x,c1.h.head,1,seg(t,-.06,.32),S);spray(x,c1.h.head,1,seg(t,.72,1.0),S*.7);
  boom(x,'achoo!',c1.h.head[0]+90,c1.h.head[1]-150,.55,pop(t,.72,1.02),t,50);
  if(t>C1.see&&t<C1.see+.5)bang(x,c1.h.head[0]+70,c1.h.head[1]-112,pop(t,C1.see,C1.see+.5),t)}
 if(c2.h){C2.SN.forEach((T,i)=>{boom(x,'ACHOO!',c2.h.head[0]+(i%2?60:100),c2.h.head[1]-160-i*14,.6+.1*i,pop(t,T,T+.36),t);spray(x,c2.h.head,1,seg(t,T,T+.3),S*.8)});
  bubble(x,c2.h.head[0]+40,c2.h.head[1]-120,'a-a-a...',pop(t,3.3,3.58),{size:34,tail:[-26,46]});
  if(t>C2.see&&t<C2.see+.45)bang(x,c2.h.head[0]+70,c2.h.head[1]-112,pop(t,C2.see,C2.see+.45),t)}
 for(const o of [...C,A,B])if(o.sniff&&o.h)sniffLines(x,o.h.head,(o.p.turn||0)<0?-1:o===A?-1:1,S,t);
 if(B.h){const h=B.h.head;
  bubble(x,h[0]-150,h[1]-118,'aah...',pop(t,7.9,8.28),{size:32,tail:[44,40]});
  bubble(x,h[0]-170,h[1]-132,'aaah...',pop(t,8.36,8.78),{size:40,tail:[54,44]});
  bubble(x,h[0]-190,h[1]-150,'AAAH...',pop(t,8.84,9.28),{size:50,tail:[62,48]});
  if(t>=9.3&&t<9.95)boom(x,'ACHOO!!!',h[0]-250,h[1]-170,1.22,pop(t,9.3,9.95),t,50);
  spray(x,h,-1,seg(t,9.3,9.62),S*1.4);shockwave(x,[h[0]-36,h[1]+26],seg(t,9.3,9.7))}
 if(A.h){const h=A.h.head;
  bubble(x,h[0]-130,h[1]-118,'a-a-a...',pop(t,10.22,10.68),{size:36,tail:[40,44]});
  if(t>=10.72&&t<11.2)boom(x,'ACHOO!',h[0]-190,h[1]-60,.9,pop(t,10.72,11.2),t);spray(x,h,-1,seg(t,10.72,11.0),S*1.1);
  boom(x,'achoo',h[0]-20,h[1]-140,.56,pop(t,15.04,15.5),t,58)}
 if(B.h)boom(x,'achoo',B.h.head[0]+10,B.h.head[1]-150,.56,pop(t,15.06,15.52),t,58);
 // the bald man's shiny head
 if(D.h){const R0=BALD_HEAD(D);if(t>=TING-.02&&t<TING+.4)sparkle(x,R0[0]+4,R0[1]+2,22*Math.sin(seg(t,TING-.02,TING+.4)*Math.PI),1)}
}

// ---------------- caption, grade ----------------
const CAPTION=['pov: the smartest business','duo in town (part 5)'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.18)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F927}',56+w2+16,178+78-2);x.restore()}

// ---------------- camera: one wide shot with a jolt on each big sneeze, then a punch-in on the duo ----------------
const CK=[[0,[540,1110,1.0]],[13.35,[540,1110,1.0]],[13.9,[720,1160,1.22]],[15.6,[720,1156,1.24]]];
const shakeA=t=>t<.28?7*(1-t/.28):t>=9.3&&t<9.8?22*(1-(t-9.3)/.5):t>=10.72&&t<10.95?7*(1-(t-10.72)/.23):0;
const CAM=t=>{const v=kv(t,CK),a=shakeA(t);return {x:v[0]+Math.sin(t*93)*a,y:v[1]+Math.cos(t*71)*a,z:v[2]}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:0,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#87CEEB';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {c1:[...C1.M.plants,...C1.X.plants],c2:[...C2.W.plants,...C2.M.plants,...C2.X.plants],c3:[...C3.W.plants,...C3.X.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
[...C1.M.plants,...C1.X.plants].forEach(t=>say(t,'step'));
[...C2.W.plants,...C2.M.plants,...C2.X.plants].forEach(t=>say(t,'step2'));
[...C3.W.plants,...C3.X.plants].forEach(t=>say(t,'step3'));
say(0,'hook');say(C1.SN[1],'sneeze1b');say(C2.SN[0]-.22,'sneezeW');
for(const q of PULL)say(q.t+.16,'fwip');
for(const c of CUST){say(c.see,'see');say(c.P+.03,'pay');say(c.P+.05,'kaching');say(c.P+.3,'handoff')}
say(C1.blow[0],'honk');say(C2.blow[0],'toot');
say(2.32,'snicker');say(2.72,'thumbs');say(3.05,'wink');say(4.2,'tag');say(4.98,'pour');
say(5.2,'windtwitch');say(6.6,'gust');say(7.0,'scratch');say(7.25,'tap');say(7.18,'sniffR');
say(7.45,'boxgrab');say(7.74,'boxshake');say(7.76,'dust');say(7.85,'build');say(9.3,'big');say(PIN_OFF,'ping');
say(9.7,'flutter');say(10.0,'sniffP');say(10.72,'psneeze');say(11.72,'drip');
say(13.0,'polish');say(TING,'ting');say(13.06,'mmm');say(13.38,'thumbs3');say(13.42,'trombone');say(15.04,'end');
