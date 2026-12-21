// ===== "pov: the smartest business duo in town (part 2)" =====
// The umbrella duo is back with a new scheme on the same sunny street. One stall, two halves:
// Purple hands out FREE extra-hot chili samples, Red sells cold water right next to it and raises the price.
// Then a granny eats a chili like it's nothing, Purple tries one to prove it's hot, the water is sold out,
// and the granny sells him her own bottle for $100. One wide, mostly static shot; no voices.
const DUR=15.6, CUTS=[0,117,234,351,468];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1574, BFL=1548, S=1.15, GS=1.06;
const COL={A:'#8E5BD8',B:'#E5483B',C1:'#3D8EEA',C2:'#F07FB0',GR:'#E9B33F'};
const AX=380, BX=780, SA=168, SB=1005;           // Purple, Red, the tasting spot, the buying spot
const PLATE=[300,1316], PRICE=[650,1316], COOL=[872,1316], CASH=[950,1312], TTOP=1316;
const EXB=[944,1250], SWAP=[250,1240];          // where a bottle changes hands at the water, and with the granny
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
 x.beginPath();const n=14;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?62:96;x.lineTo(Math.cos(a)*r*1.5,Math.sin(a)*r*.75)}x.closePath();fs(x,col,6);txt(x,s,0,2,size,'#FFFFFF',INK,10);x.restore()}
// ---------------- the street (same look as the umbrella film) ----------------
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
// a peach corner building on the left, like the umbrella film's
function building(x){x.beginPath();x.rect(-80,380,250,1074);fs(x,'#F6C9A3',6);x.fillStyle='#E7AE84';x.fillRect(146,383,22,1068);
 rr(x,-90,356,272,36,6);fs(x,'#E09B6C',6);rr(x,-90,1100,272,26,4);fs(x,'#E7AE84',5);x.fillStyle='#D9A27A';x.fillRect(-77,1424,245,27);ln(x,[-80,1424],[168,1424],4);
 windowW(x,6,460,104,140,'#86CDEF');windowW(x,6,700,104,140,'#86CDEF');windowW(x,6,940,104,120,'#86CDEF');
 rr(x,12,1170,112,252,6);fs(x,'#A0603A',6);rr(x,28,1190,80,100,4);fs(x,'#8C5232',4);rr(x,28,1306,80,100,4);fs(x,'#8C5232',4);ell(x,104,1312,7,7);fs(x,'#F2C14E',3)}
function shadow(x,X,Y,s){ell(x,X+8,Y+4,58*s,11*s);x.fillStyle='rgba(90,70,50,.22)';x.fill()}

// ---------------- the stall: two halves under two awnings ----------------
function awning(x,x0,x1,y,col){const n=8,w=x1-x0;const aw=()=>{x.beginPath();x.moveTo(x0,y);x.lineTo(x1,y);x.lineTo(x1+10,y+58);for(let i=0;i<n;i++){const xa=x1+10-i*((w+20)/n),xb=x1+10-(i+1)*((w+20)/n);x.quadraticCurveTo((xa+xb)/2,y+88,xb,y+58)}x.closePath()};
 aw();x.fillStyle='#FFF8F0';x.fill();x.save();aw();x.clip();x.fillStyle=col;const sw=(w+20)/n;for(let i=0;i<n;i++)x.fillRect(x0-10+i*sw,y-20,sw/2,130);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(x0-30,y+52,w+60,40);x.restore();aw();fs(x,null,5.5)}
function flameIcon(x,X,Y,s){x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.moveTo(0,-26);x.bezierCurveTo(14,-10,18,2,14,12);x.quadraticCurveTo(8,22,0,22);x.quadraticCurveTo(-10,22,-14,12);x.bezierCurveTo(-18,0,-8,-6,-6,-16);x.quadraticCurveTo(0,-6,2,-4);x.closePath();fs(x,'#FF7A1A',3.5);
 x.beginPath();x.moveTo(0,-4);x.quadraticCurveTo(8,6,6,13);x.quadraticCurveTo(0,18,-6,13);x.quadraticCurveTo(-7,6,0,-4);x.closePath();x.fillStyle='#FFD23F';x.fill();x.restore()}
function chili(x,X,Y,s,a,col='#E8332A'){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);
 x.beginPath();x.moveTo(-34,-10);x.bezierCurveTo(-4,-20,26,-14,40,14);x.quadraticCurveTo(44,24,36,20);x.bezierCurveTo(22,6,-6,10,-34,10);x.quadraticCurveTo(-42,0,-34,-10);x.closePath();fs(x,col,4.5);
 x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.moveTo(-22,-8);x.quadraticCurveTo(4,-14,24,-2);x.quadraticCurveTo(4,-8,-22,-3);x.closePath();x.fill();
 ell(x,-36,0,8,12);fs(x,'#3E9A4A',4);x.beginPath();x.moveTo(-40,0);x.quadraticCurveTo(-54,-2,-56,-16);x.lineWidth=6;x.strokeStyle='#3E9A4A';x.lineCap='round';x.stroke();x.lineWidth=2;x.strokeStyle=INK;x.stroke();x.restore()}
// a water bottle: neck at (0,0), body along +y (a=0 stands it up). a turns it, lvl is how full it is.
// The neck-to-base direction in the world is (-sin a, cos a); a hand grips it 55 units below the neck.
function bottle(x,X,Y,s,a,lvl=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);
 rr(x,-9,-14,18,12,3);fs(x,'#F7F7FA',3.5);
 const body=()=>{x.beginPath();x.moveTo(-8,-2);x.lineTo(8,-2);x.quadraticCurveTo(20,8,21,26);x.lineTo(21,98);x.quadraticCurveTo(21,108,11,108);x.lineTo(-11,108);x.quadraticCurveTo(-21,108,-21,98);x.lineTo(-21,26);x.quadraticCurveTo(-20,8,-8,-2);x.closePath()};
 body();x.fillStyle='rgba(205,236,255,.55)';x.fill();
 if(lvl>.01){x.save();body();x.clip();x.fillStyle='rgba(70,170,240,.75)';if(Math.cos(a)>=0)x.fillRect(-30,108-106*lvl,60,130);else x.fillRect(-30,-10,60,10+106*lvl);x.restore()}
 rr(x,-21,40,42,34,3);x.fillStyle='#3D8EEA';x.fill();x.fillStyle='#fff';ell(x,0,57,9,11);x.fill();
 body();fs(x,null,4.5);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(-15,20,6,70);x.restore()}
function bill(x,X,Y,a,s=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);rr(x,-30,-15,60,30,4);fs(x,'#7CC576',3.5);ell(x,0,0,9,9);fs(x,'#5FA85A',2.5);txt(x,'$',0,1,15,INK);x.restore()}
function cashFan(x,X,Y,a,s,n=4,spread=1){for(let i=0;i<n;i++)bill(x,X,Y-8,a-.5*spread+i*(spread/(n-1||1)),s)}
function mascotChili(x,t){const w=Math.sin(t*2.2)*.03;chili(x,410,770,3.1,-.18+w,'#E8332A');flameIcon(x,560,720,1.5);flameIcon(x,270,736,1.15)}
function mascotBottle(x,t){const w=Math.sin(t*2.0+1)*.025;bottle(x,800,672,1.55,w,.85);
 for(const [X,Y,k] of [[690,760,1],[915,740,.8]]){x.save();x.translate(X,Y);x.scale(k,k);x.beginPath();x.moveTo(0,-26);x.quadraticCurveTo(18,0,16,10);x.arc(0,10,16,0,Math.PI);x.quadraticCurveTo(-18,0,0,-26);x.closePath();fs(x,'#8AD8FF',4,'#2C86C4');x.restore()}}
function board(x,X0,X1,Y0,Y1){rr(x,X0,Y0,X1-X0,Y1-Y0,14);fs(x,'#FFF8EC',6.5)}
function stallBack(x,t){
 for(const X of [206,574,612,970]){rr(x,X-9,1000,18,330,4);fs(x,'#9C5F34',5)}
 awning(x,192,588,986,'#E5483B');awning(x,598,986,986,'#3D8EEA');
 board(x,214,566,842,976);txt(x,'FREE SAMPLES',390,888,50,'#2A2328');txt(x,'EXTRA HOT',390,944,40,'#E5483B');flameIcon(x,250,944,.9);flameIcon(x,530,944,.9);
 board(x,624,960,842,976);txt(x,'COLD WATER',792,900,48,'#2C6FC0');for(const X of [700,792,884]){x.save();x.translate(X,946);x.beginPath();x.moveTo(0,-14);x.quadraticCurveTo(10,0,9,6);x.arc(0,6,9,0,Math.PI);x.quadraticCurveTo(-10,0,0,-14);x.closePath();fs(x,'#8AD8FF',3,'#2C86C4');x.restore()}
 mascotChili(x,t);mascotBottle(x,t)}
function tableFront(x){rr(x,200,1338,775,226,4);fs(x,'#B87644',6);x.strokeStyle='rgba(60,30,15,.35)';x.lineWidth=4;x.beginPath();for(let X=264;X<975;X+=64){x.moveTo(X,1342);x.lineTo(X,1560)}x.stroke();
 rr(x,188,1316,800,26,6);fs(x,'#D79B62',6);ln(x,[588,1342],[588,1560],5,'rgba(60,30,15,.55)')}
// ---------------- what stands on the table ----------------
function plate(x,n){ell(x,PLATE[0],PLATE[1]-6,74,14);fs(x,'#FFFFFF',4.5);ell(x,PLATE[0],PLATE[1]-8,52,8);x.fillStyle='rgba(0,0,0,.05)';x.fill();
 const P=[[-36,-18,-.3],[-12,-22,.25],[14,-16,-.15],[36,-20,.35],[-22,-30,.1],[6,-32,-.35]];for(let i=0;i<n&&i<P.length;i++)chili(x,PLATE[0]+P[i][0],PLATE[1]+P[i][1],.62,P[i][2]);
}
// price card on a little easel; k flips it (0..1) between two faces
function priceCard(x,t){const faces=['$10','$20','SOLD OUT'],F=[[0,0],[3.72,1],[6.87,2]];let i=0;for(const [tt,v] of F)if(t>=tt)i=v;
 let sq=1;for(const [tt] of F.slice(1)){const d=t-tt;if(d>-.09&&d<.09)sq=Math.min(sq,Math.abs(d)/.09)}
 const X=PRICE[0],Y=PRICE[1];ln(x,[X-34,Y],[X-20,Y-128],5,'#7A4A2E');ln(x,[X+34,Y],[X+20,Y-128],5,'#7A4A2E');
 x.save();x.translate(X,Y-72);x.scale(1,Math.max(.06,sq));rr(x,-56,-56,112,104,8);fs(x,'#2F5D50',5.5);rr(x,-48,-48,96,88,4);fs(x,null,2,'rgba(255,255,255,.35)');
 const s=faces[i];if(s=='SOLD OUT'){x.rotate(-.12);txt(x,'SOLD',0,-14,30,'#FF6B5E');txt(x,'OUT',0,20,30,'#FF6B5E')}else txt(x,s,0,2,44,'#FFFFFF');x.restore()}
function cooler(x,n){const X=COOL[0],Y=COOL[1];for(let i=0;i<n;i++)bottle(x,X-24+i*40,Y-118,.78,(i?.08:-.08),1);
 rr(x,X-60,Y-74,120,74,10);fs(x,'#3D8EEA',5.5);rr(x,X-64,Y-84,128,18,6);fs(x,'#F7F7FA',5);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(X-50,Y-62,10,52);txt(x,'ICE',X+6,Y-36,24,'#FFFFFF')}
function cashPile(x,n){for(let i=0;i<n;i++)bill(x,CASH[0]+(i%2?8:-6),CASH[1]-4-i*5,(i%2?.12:-.1),1)}
// ---------------- held things and effects ----------------
function bag(x,H,s){x.save();x.translate(H[0],H[1]);x.scale(s,s);x.beginPath();x.moveTo(-14,0);x.quadraticCurveTo(0,-22,14,0);x.lineWidth=5;x.strokeStyle=INK;x.stroke();
 x.beginPath();x.moveTo(-32,6);x.lineTo(32,6);x.lineTo(40,62);x.quadraticCurveTo(40,70,32,70);x.lineTo(-32,70);x.quadraticCurveTo(-40,70,-40,62);x.closePath();fs(x,'#9A5B34',4.5);rr(x,-10,16,20,12,3);fs(x,'#F2C14E',3);x.restore()}
function priceTag(x,N,t,s=1){const sw=Math.sin(t*5.5)*.12,T=[N[0]+20*s,N[1]+4*s];ln(x,N,T,3,INK);
 x.save();x.translate(T[0],T[1]);x.rotate(.12+sw);x.scale(s,s);x.beginPath();x.moveTo(0,0);x.lineTo(22,-30);x.lineTo(124,-30);x.quadraticCurveTo(132,-30,132,-22);x.lineTo(132,22);x.quadraticCurveTo(132,30,124,30);x.lineTo(22,30);x.closePath();fs(x,'#FFF3C4',4.5);
 ell(x,16,0,5,5);fs(x,'#FFFFFF',3);txt(x,'$100',78,2,38,'#C22F2A');x.restore()}
function card100(x,H,s,a=0){x.save();x.translate(H[0],H[1]);x.rotate(a);x.scale(s,s);rr(x,-58,-74,116,66,6);fs(x,'#E2B77E',5);x.fillStyle='rgba(120,70,30,.2)';x.fillRect(-52,-68,104,8);txt(x,'$100',0,-40,40,'#C22F2A');x.restore()}
function steam(x,head,s,t,k,seed=0){if(k<=0)return;for(const side of [-1,1])for(let i=0;i<6;i++){const ph=frac(t*2.6+i/6+seed*.13),X=head[0]+side*(60+ph*90)*s,Y=head[1]-(4+ph*70)*s,r=(9+ph*24)*s;
  x.globalAlpha=k*(1-ph)*.95;ell(x,X,Y,r,r*.82);fs(x,'#FFFFFF',3,'rgba(35,27,34,.45)')}x.globalAlpha=1}
// flames out of a mouth M, pointing along angle a; k grows them. A cone of flickering tongues.
function tongue(x,len,wd,ang){x.save();x.rotate(ang);x.beginPath();x.moveTo(0,-wd*.25);x.bezierCurveTo(len*.35,-wd*1.1,len*.75,-wd*.6,len,0);x.bezierCurveTo(len*.75,wd*.6,len*.35,wd*1.1,0,wd*.25);x.closePath();x.restore()}
function flames(x,M,a,t,k){if(k<=0)return;x.save();x.translate(M[0],M[1]);x.rotate(a);x.translate(8,0);
 const T=[[-.32,.72,1.3],[-.14,.95,2.1],[0,1.08,.4],[.15,.9,3.3],[.33,.7,4.6]];
 for(const [c,sc,lw] of [['#E8332A',1,4.5],['#FF8A1F',.74,0],['#FFD23F',.46,0]]){
  for(const [an,L,ph] of T){const len=170*k*L*sc*(1+.12*Math.sin(t*31+ph*5)),wd=30*k*sc*(1+.15*Math.sin(t*27+ph*3));tongue(x,len,wd,an*(1+.1*Math.sin(t*23+ph)));x.fillStyle=c;x.fill();if(lw){x.lineWidth=lw;x.strokeStyle=INK;x.lineJoin='round';x.stroke()}}
  if(lw)for(const [an,L,ph] of T){tongue(x,170*k*L*(1+.12*Math.sin(t*31+ph*5)),30*k*(1+.15*Math.sin(t*27+ph*3)),an*(1+.1*Math.sin(t*23+ph)));x.fillStyle=c;x.fill()}}
 x.restore()}
function dust(x,X,Y,u,s=1){if(u<=0||u>=1)return;x.save();x.globalAlpha=(1-u)*.8;const r=(10+22*ease(u))*s;for(const [dx,k] of [[0,1],[-r*.9,.7],[r*.9,.75]]){ell(x,X+dx,Y-r*.4-u*10,r*k,r*k*.75);fs(x,'#EEE8DF',3,'rgba(35,27,34,.4)')}x.restore()}

// ---------------- the people ----------------
const rig=(X,Y,s,w)=>[(w[0]-X)/s,(w[1]-Y)/s];          // world point -> rig coords of someone standing at X on floor Y
const BOT={s:.85,grip:70};                                // bottle drawing scale, grip distance from the neck (rig units)
const CHUGL=[-.862,-.507], CHUGR=[.862,-.507];            // neck-to-base direction while chugging, facing left / right
const chugA=d=>Math.atan2(-d[0],d[1]);                    // bottle angle for a neck-to-base direction
// mouth of a head tilted by tl, facing fdir (rig coords)
const mouthR=(turn,tl)=>{const m=[turn*15,28];return [m[0]*Math.cos(tl)-m[1]*Math.sin(tl),-328+m[0]*Math.sin(tl)+m[1]*Math.cos(tl)]};
const chugHand=(turn,tl,d)=>{const m=mouthR(turn,tl);return [m[0]+d[0]*BOT.grip,m[1]+d[1]*BOT.grip]};
const BLINKS=[1.1,3.9,5.6,8.3,9.9,12.9,14.8];

// a customer: walks in, takes a chili, burns, dashes to the water, pays, chugs, walks off
const W1=walker({x0:-140,x1:SA,t0:.15,t1:1.25,n:4});
const D1=walker({x0:SA,x1:SB,t0:2.56,t1:3.06,n:3,lift:56,g:22,bob:12});
const X1=walker({x0:SB,x1:1270,t0:4.22,t1:4.87,n:2,g:22});
const W2=walker({x0:-140,x1:SA,t0:3.3,t1:4.4,n:4,lift:38,bob:9});
const D2=walker({x0:SA,x1:SB,t0:5.71,t1:6.21,n:3,lift:56,g:22,bob:12});
const X2=walker({x0:SB,x1:1270,t0:7.37,t1:8.02,n:2,g:22});
const CUST=[{id:'c1',col:COL.C1,T:0,W:W1,D:D1,X:X1,bills:1},{id:'c2',col:COL.C2,T:3.15,W:W2,D:D2,X:X2,bills:2}];
function custState(c,t){const tt=t-c.T,f={eyes:'dot',mouth:'smile',turn:.5,blink:blinkAt(t,BLINKS)};
 const p={id:c.id,x:-300,y:FL,s:S,col:c.col,f,turn:.5,hands:{l:[-50,-124],r:[50,-124]}};const o={p,hold:{},steam:0,fire:0,fireA:-.55};
 if(tt<1.25){const w=c.W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;const sw=w.sw||0;p.hands={l:[-50-sw*14,-126],r:[50+sw*14,-126]};f.look=[.6,-.2];if(c.T>0)f.mouth='grin';return o}
 if(tt<2.56){p.x=SA;p.feet={l:[SA-20,FL],r:[SA+20,FL]};
  const pl=rig(SA,FL,S,[PLATE[0],PLATE[1]-16]);let R=[50,-124];
  R=mixA(R,pl,ease(seg(tt,1.26,1.47)));R=mixA(R,[26,-300],ease(seg(tt,1.48,1.64)));R=mixA(R,[50,-130],ease(seg(tt,1.7,1.95)));
  p.hands.r=R;if(tt>=1.44&&tt<1.66)o.hold.r={k:'chili'};f.look=[.5,.4];
  if(tt>=1.66&&tt<2.18){f.mouth='chew';f.chew=Math.abs(Math.sin((tt-1.66)*11));f.eyes='dot';f.look=[0,0]}
  if(tt>=2.18){const k=seg(tt,2.18,2.34);p.red=k;f.eyes='wide';f.brow=1.2;f.mouth='o';f.open=1;
   const j=Math.sin(Math.PI*seg(tt,2.3,2.56));p.y=FL-70*j;p.feet={l:[SA-20,FL-70*j-26*j],r:[SA+20,FL-70*j-26*j]};p.kneeDir=1;
   const up=ease(seg(tt,2.2,2.42)),dn=ease(seg(tt,2.44,2.6));p.hands={l:mixA(mixA([-50,-124],[-96,-330],up),[-30,-200],dn),r:mixA(mixA(R,[96,-330],up),[40,-200],dn)};p.tilt=-.3*up*(1-dn);
   o.fire=Math.sin(Math.PI*seg(tt,2.27,2.62));o.steam=seg(tt,2.22,2.32)}
  return o}
 if(tt<3.06){const w=c.D.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=1;p.lean=.2;p.red=1;f.eyes='wide';f.brow=1.2;f.mouth='o';f.open=1;
  const ph=Math.sin((t-c.D.t0)*16)*Math.min(1,(t-c.D.t0)/.12,(c.D.t1-t)/.12);p.hands={l:[-30+ph*28,-200],r:[40-ph*28,-200]};o.steam=1;o.dash=true;return o}
 // at the water
 p.x=SB;p.feet={l:[SB-25,FL],r:[SB+25,FL]};p.turn=-.6;f.turn=-.6;f.look=[-.6,0];
 if(tt<4.22){const tab=rig(SB,FL,S,[950,1306]),ex=rig(SB,FL,S,EXB);let L=[-30,-200];
  L=mixA(L,tab,ease(seg(tt,3.06,3.16)));p.hands.r=mixA([40,-200],[50,-124],ease(seg(tt,3.06,3.34)));L=mixA(L,ex,ease(seg(tt,3.17,3.25)));
  const tl=.32*ease(seg(tt,3.3,3.42))*(1-ease(seg(tt,3.92,4.12)));
  L=mixA(L,chugHand(-.6,tl,CHUGL),ease(seg(tt,3.28,3.42)));L=mixA(L,[-46,-170],ease(seg(tt,3.92,4.2)));
  p.hands.l=L;p.tilt=tl;if(tt<3.14)o.hold.l={k:'bills',n:c.bills};
  if(tt>=3.25){const chug=seg(tt,3.42,3.92);o.hold.l={k:'bottle',lvl:1-chug,dir:tt<3.4||tt>3.95?null:CHUGL}}
  p.red=1-seg(tt,3.5,3.95);o.steam=1-seg(tt,3.06,3.3);f.eyes=tt<3.42?'wide':tt<3.95?'closed':'happy';f.mouth=tt<3.42?'o':tt<3.95?'flat':'smile';f.open=1;
  if(tt>=3.42&&tt<3.95)f.sweat=.8;return o}
 const w=c.X.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;p.turn=.5;f.turn=.5;f.look=[.5,0];f.eyes='happy';
 p.hands={l:[-46,-170],r:[50+(w.sw||0)*14,-126]};o.hold.l={k:'bottle',lvl:0};return o}

// Purple, behind the samples half
const AP=t=>{const f={eyes:'dot',mouth:'smirk',turn:-.4,look:[-.5,0],blink:blinkAt(t,BLINKS.map(v=>v+.4))};
 const p={id:'A',x:AX,y:BFL,s:S,col:COL.A,f,turn:-.4,feet:{l:[AX-18,BFL],r:[AX+18,BFL]},hands:{l:[-52,-206],r:[52,-206]},noSkate:true};const o={p,hold:{},steam:0,fire:0,fireA:-2.6};
 // rubs his hands at the start
 const rub=seg2(t,.05,.25,.95,1.15);if(rub>0){const w=Math.sin(t*16)*8;p.hands={l:mixA(p.hands.l,[-18+w,-232],rub),r:mixA(p.hands.r,[18-w,-236],rub)};f.mouth='grin'}
 // "go ahead, try one"
 for(const T of [.95,4.1,8.15]){const k=seg2(t,T,T+.18,T+.5,T+.7);if(k>0){p.hands.l=mixA(p.hands.l,[-110,-238],ease(k));f.mouth='grin';f.eyes='happy'}}
 // snickers while a customer burns
 for(const T of [2.3,5.45]){const k=seg2(t,T,T+.1,T+.75,T+.85);if(k>0){f.eyes='happy';f.mouth='grin';p.dy=-Math.abs(Math.sin(t*22))*4*k;f.look=[.4,0]}}
 // thumbs up to the partner
 const th=seg2(t,7.45,7.6,7.95,8.1);if(th>0){p.hands.r=mixA(p.hands.r,[88,-284],ease(th));p.finger={r:-Math.PI/2};f.turn=.4;p.turn=.4;f.look=[.6,0];f.mouth='grin';f.eyes='happy'}
 // waiting for the granny to burn
 if(t>=8.85&&t<9.7){const k=ease(seg(t,8.85,9.1));p.lean=-.06*k;f.mouth='grin';f.look=[-.7,.1]}
 if(t>=9.7&&t<10.9){f.browAng=1.2;f.brow=-.3;f.mouth=t<10.2?'frown':'smirk';f.look=[-.7,0];f.eyes='dot';
  const pl=rig(AX,BFL,S,[PLATE[0]+6,PLATE[1]-16]);let L=p.hands.l;L=mixA(L,pl,ease(seg(t,10.2,10.36)));L=mixA(L,[-38,-296],ease(seg(t,10.38,10.54)));L=mixA(L,[-52,-206],ease(seg(t,10.6,10.85)));p.hands.l=L;
  if(t>=10.34&&t<10.56)o.hold.l={k:'chili'};if(t>=10.56){f.mouth='chew';f.chew=Math.abs(Math.sin((t-10.56)*11))}}
 if(t>=10.9){p.red=seg(t,10.9,11.05)*(1-seg(t,13.7,14.4));f.eyes='wide';f.brow=1.3;f.mouth='o';f.open=1;f.look=[-.4,0];
  const j=Math.sin(Math.PI*seg(t,11.0,11.3));p.y=BFL-56*j;p.feet={l:[AX-18,BFL-56*j],r:[AX+18,BFL-56*j]};
  const up=ease(seg(t,10.92,11.12))*(1-ease(seg(t,11.24,11.44)));p.tilt=.32*up;o.fire=Math.sin(Math.PI*seg(t,10.98,11.42));
  p.hands={l:mixA([-52,-206],[-96,-330],up),r:mixA([52,-206],[96,-330],up)};
  o.steam=seg(t,10.95,11.05)*(1-seg(t,13.6,14.2));
  // fans his mouth
  const fan=seg2(t,11.32,11.42,12.12,12.22);if(fan>0){const w=Math.sin(t*34)*12;p.hands={l:mixA(p.hands.l,[-64+w,-300],fan),r:mixA(p.hands.r,[62-w,-300],fan)}}
  // turns to Red and points at him
  const pt=seg2(t,12.16,12.34,12.55,12.72);if(pt>0){p.turn=.5;f.turn=.5;f.look=[.7,0];p.hands.r=mixA(p.hands.r,[124,-262],ease(pt));p.finger={r:0}}
  // catches the money, hands it to the granny, gets the bottle
  if(t>=12.6&&t<13.35){const c=ease(seg(t,12.75,12.98));p.hands.l=mixA(p.hands.l,[-24,-224],c);p.hands.r=mixA(p.hands.r,[24,-224],c);if(t>=12.98)p.hands.r=mixA([24,-224],[52,-206],ease(seg(t,13.05,13.25)));
   const sw=rig(AX,BFL,S,SWAP);p.hands.l=mixA(p.hands.l,sw,ease(seg(t,13.02,13.28)));f.look=[-.6,0];f.turn=-.4;p.turn=-.4;if(t>=12.98&&t<13.3)o.hold.l={k:'cash'}}
  if(t>=13.3){const tl=.32*ease(seg(t,13.32,13.45))*(1-ease(seg(t,14.22,14.38)));p.tilt=tl;p.hands.r=[52,-206];
   let L=rig(AX,BFL,S,SWAP);L=mixA(L,chugHand(-.4,tl,CHUGL),ease(seg(t,13.3,13.45)));L=mixA(L,[-56,-212],ease(seg(t,14.22,14.42)));p.hands.l=L;
   o.hold.l={k:'bottle',lvl:1-seg(t,13.45,14.2),dir:t>=13.42&&t<14.25?CHUGL:null};f.eyes=t<14.25?'closed':'half';f.mouth=t<14.25?'flat':'wavy';f.sweat=1;f.look=[-.2,0];f.brow=0;f.browAng=-.6}}
 return o};

// Red, behind the water half
const BP=t=>{const f={eyes:'dot',mouth:'smile',turn:-.3,look:[-.4,0],blink:blinkAt(t,BLINKS.map(v=>v+.9))};
 const p={id:'B',x:BX,y:BFL,s:S,col:COL.B,f,turn:-.3,feet:{l:[BX-18,BFL],r:[BX+18,BFL]},hands:{l:[-52,-206],r:[52,-206]},noSkate:true};const o={p,hold:{}};
 if(t<1.0){f.mouth='smirk';f.look=[-.7,0];p.tilt=Math.sin(t*9)*.04*seg2(t,.2,.3,.8,.95)}
 for(const c of CUST){const T=c.T;
  if(t>=2.6+T&&t<3.0+T){f.mouth='bigGrin';f.open=.4;f.eyes='happy'}
  if(t>=2.95+T&&t<3.6+T){p.turn=.5;f.turn=.5;f.look=[.6,.2];f.mouth='grin';
   const co=rig(BX,BFL,S,[COOL[0]-24+(c.T?0:40),COOL[1]-112]),ex=rig(BX,BFL,S,[EXB[0],EXB[1]+2]);
   let R=[52,-206];R=mixA(R,co,ease(seg(t,2.95+T,3.12+T)));R=mixA(R,ex,ease(seg(t,3.13+T,3.24+T)));R=mixA(R,[52,-206],ease(seg(t,3.3+T,3.52+T)));p.hands.r=R;
   if(t>=3.12+T&&t<3.25+T)o.hold.r={k:'bottle',lvl:1}}
  const fl=seg2(t,3.5+T,3.7+T,3.82+T,4.04+T);if(fl>0){p.hands.l=mixA(p.hands.l,rig(BX,BFL,S,[PRICE[0]+10,PRICE[1]-132]),ease(fl));f.look=[-.7,.3];f.mouth='smirk'}}
 // fans the cash
 if(t>=7.12&&t<8.3){const pile=rig(BX,BFL,S,CASH);let R=[52,-206];R=mixA(R,pile,ease(seg(t,7.12,7.26)));R=mixA(R,[74,-300],ease(seg(t,7.27,7.49)));R=mixA(R,pile,ease(seg(t,7.97,8.16)));R=mixA(R,[52,-206],ease(seg(t,8.16,8.3)));
  p.hands.r=R;if(t>=7.26&&t<8.14)o.hold.r={k:'fan',w:Math.sin(t*14)*.15};f.eyes='happy';f.mouth='bigGrin';f.open=.5;f.look=[0,0]}
 if(t>=8.85&&t<9.7){const k=ease(seg(t,8.85,9.1));p.lean=-.05*k;f.mouth='grin';f.look=[-.8,.1]}
 if(t>=9.7&&t<10.9){f.mouth='o';f.open=.3;f.brow=.8;f.look=[-.8,0]}
 if(t>=10.9&&t<11.25){f.eyes='wide';f.mouth='o';f.open=.7;f.brow=1;f.look=[-.8,0]}
 // checks the cooler: empty. Shrugs.
 if(t>=11.25&&t<12.25){const co=rig(BX,BFL,S,[COOL[0],COOL[1]-90]);let R=[52,-206];R=mixA(R,co,ease(seg(t,11.3,11.46)));R=mixA(R,[52,-206],ease(seg(t,11.5,11.62)));
  if(t<11.6){p.turn=.6;f.turn=.6;f.look=[.6,.6];p.lean=.06*ease(seg(t,11.25,11.4));f.eyes='dot';f.mouth='o';f.open=.2}
  else{const sh=seg2(t,11.6,11.74,12.1,12.25);p.hands={l:mixA([-52,-206],[-86,-262],ease(sh)),r:mixA(R,[86,-262],ease(sh))};f.mouth='teeth';f.brow=1;f.look=[-.8,0];p.dy=-6*ease(sh)}
  if(t<11.6)p.hands.r=R}
 // gives up the money: picks up the pile, throws it to Purple, cries
 if(t>=12.25){f.eyes='dot';f.browAng=-1.2;f.mouth='wavy';f.tear=seg(t,12.3,12.5);f.look=[-.7,0];
  const pile=rig(BX,BFL,S,CASH);let R=[52,-206];R=mixA(R,pile,ease(seg(t,12.24,12.4)));R=mixA(R,[96,-286],ease(seg(t,12.41,12.56)));R=mixA(R,[-52,-276],ease(seg(t,12.55,12.64)));R=mixA(R,[52,-206],ease(seg(t,12.8,13.05)));
  p.hands.r=R;if(t>=12.4&&t<12.62)o.hold.r={k:'fan',w:0};if(t>=13.1){f.mouth='frown';f.eyes='closed';p.tilt=.1*ease(seg(t,13.1,13.4))}}
 return o};

// the granny: walks in slowly, eats one like it's nothing, "meh", then sells her own water for $100
const GW=walker({x0:-140,x1:SA,t0:6.5,t1:8.4,n:7,lift:16,g:14,bob:3,s:GS});
const GX=walker({x0:SA,x1:-180,t0:13.72,t1:15.4,n:6,lift:16,g:14,bob:3,s:GS});
const GP=t=>{const f={eyes:'dot',mouth:'smile',turn:.4,look:[.5,0],glasses:true,blush:true,blink:blinkAt(t,BLINKS.map(v=>v+.2))};
 const p={id:'G',x:-300,y:FL,s:GS,col:COL.GR,acc:'gran',f,turn:.4,hands:{l:[-36,-150],r:[48,-126]}};const o={p,hold:{l:{k:'bag'}}};
 if(t<8.4){const w=GW.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;p.hands.r=[48+(w.sw||0)*12,-126];return o}
 if(t>=13.72){const w=GX.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?-1:0;p.turn=-.4;f.turn=-.4;f.look=[-.4,0];f.eyes='happy';f.mouth='grin';
  p.hands.r=[44,-250];o.hold.r={k:'fan',w:Math.sin(t*12)*.18};return o}
 p.x=SA;p.feet={l:[SA-16,FL],r:[SA+16,FL]};
 const pl=rig(SA,FL,GS,[PLATE[0]-8,PLATE[1]-16]);let R=[48,-126];
 R=mixA(R,pl,ease(seg(t,8.41,8.64)));R=mixA(R,[28,-298],ease(seg(t,8.64,8.8)));R=mixA(R,[48,-128],ease(seg(t,8.86,9.1)));
 if(t>=8.6&&t<8.8)o.hold.r={k:'chili'};
 if(t>=8.8&&t<9.6){f.mouth='chew';f.chew=Math.abs(Math.sin((t-8.8)*7));f.eyes='half';f.look=[.2,0]}
 const meh=seg2(t,9.6,9.74,10.12,10.28);if(meh>0){R=mixA(R,[54+Math.sin(t*26)*9,-236],ease(meh));f.mouth='flat';f.eyes='half';f.browL=.7;p.tilt=-.08*meh}
 if(t>=10.28&&t<11.7){f.eyes='half';f.mouth=t>11.0?'smirk':'flat'}
 // the bottle from the bag, the $100 card up high
 if(t>=11.7&&t<13.72){const bg=[-12,-132];R=mixA(R,bg,ease(seg(t,11.72,11.86)));R=mixA(R,[82,-238],ease(seg(t,11.87,12.12)));
  const sw=rig(SA,FL,GS,SWAP);R=mixA(R,sw,ease(seg(t,13.04,13.28)));R=mixA(R,[46,-250],ease(seg(t,13.36,13.6)));
  if(t>=11.86&&t<13.3)o.hold.r={k:'bottle',lvl:1,tag:t>=12.06};if(t>=13.3)o.hold.r={k:'fan',w:Math.sin(t*12)*.18};
  f.eyes=t<13.3?'half':'happy';f.mouth=t<13.3?'smirk':'grin';f.look=[.6,0]}
 p.hands.r=R;return o};

// ---------------- draw the frame ----------------
let tNow=0;
function mouthW(p,h){const tl=(p.lean||0)+(p.tilt||0),tr=(p.f&&p.f.turn)||0,m=[tr*15,28];return [h.head[0]+(m[0]*Math.cos(tl)-m[1]*Math.sin(tl))*p.s,h.head[1]+(m[0]*Math.sin(tl)+m[1]*Math.cos(tl))*p.s]}
function drawHold(x,q,H,p,side){if(!q)return;const s=p.s;
 if(q.k=='chili')chili(x,H[0]+(side=='l'?-4:4),H[1]-8,.62,(p.f.turn||0)<0?-2.4:-.7);
 else if(q.k=='bills')cashFan(x,H[0],H[1],-.2,.8,q.n,q.n>1?.5:0);
 else if(q.k=='cash')cashFan(x,H[0],H[1],-.3,.9,4,1);
 else if(q.k=='fan')cashFan(x,H[0],H[1]-6,-.35+(q.w||0),.95,4,1.1);
 else if(q.k=='bottle'){if(q.dir){const n=[H[0]-q.dir[0]*BOT.grip*s,H[1]-q.dir[1]*BOT.grip*s];bottle(x,n[0],n[1],BOT.s,chugA(q.dir),q.lvl)}else{bottle(x,H[0],H[1]-47,BOT.s,0,q.lvl);if(q.tag)priceTag(x,[H[0]+6,H[1]-54],tNow,1.0*pop(tNow,12.06,99))}}
 else if(q.k=='bag')bag(x,[H[0],H[1]+4],s*.9)}
function drawPerson(x,o,t){const h=guy(x,o.p,t);for(const k of ['l','r'])drawHold(x,o.hold[k],h[k],o.p,k);if(o.card)card100(x,h.l,o.p.s,-.06);o.h=h;return h}
const coolerN=t=>t<3.12?2:t<6.27?1:0;
const plateN=t=>6-(t>=1.44)-(t>=4.59)-(t>=8.6)-(t>=10.34);
const cashN=t=>{if(t>=12.4)return 0;if(t>=7.26&&t<8.14)return 0;return t>=6.29?3:t>=3.14?1:0};
function drawWorld(x,t){tNow=t;
 sky(x,t);skyline(x);building(x);street(x);
 stallBack(x,t);
 const A=AP(t),B=BP(t),G=GP(t),C=CUST.map(c=>custState(c,t));
 drawPerson(x,A,t);drawPerson(x,B,t);
 tableFront(x);plate(x,plateN(t));priceCard(x,t);cooler(x,coolerN(t));cashPile(x,cashN(t));
 const vis=o=>o.p.x>-150&&o.p.x<1230;
 for(const o of [G,...C])if(vis(o))shadow(x,o.p.x,FL,o.p.s);
 if(vis(G))drawPerson(x,G,t);
 for(const o of C)if(vis(o))drawPerson(x,o,t);
 // ---- effects ----
 for(const o of [A,...C]){if(!o.h)continue;if(o.steam>0)steam(x,o.h.head,o.p.s,t,o.steam,o.p.x);if(o.fire>0)flames(x,mouthW(o.p,o.h),o.fireA,t,o.fire)}
 for(const c of CUST){const o=C[CUST.indexOf(c)];if(o.dash&&o.h)speedLines(x,o.p.x-60,o.p.y-330,1,t);
  for(const pt of c.D.plants){const u=(t-pt)/.4;if(u>0&&u<1)dust(x,c.D.at(pt).cx-30,FL-6,u,.8)}
  const u=(t-(c.T+2.56))/.4;if(u>0&&u<1)dust(x,SA,FL-6,u,1)}
 // the money flies from Red to Purple
 if(t>=12.62&&t<12.98){const u=seg(t,12.62,12.98),a=MONEY.a,b=MONEY.b;cashFan(x,lerp(a[0],b[0],u),lerp(a[1],b[1],u)-190*Math.sin(Math.PI*u),-.3+u*TAU*1.5,.95,4,1)}
 if(G.h&&t>9.5&&t<10.4)bubble(x,G.h.head[0]+96,G.h.head[1]-104,'meh.',pop(t,9.62,10.34),{size:42,tail:[-44,48]});
 if(B.h&&t>11.4&&t<12.0){const k=pop(t,11.42,12.0);if(k>0){x.save();x.translate(COOL[0],COOL[1]-150-10*k);x.globalAlpha=k;txt(x,'EMPTY',0,0,30,'#FFFFFF',INK,8);x.restore()}}
}
const MONEY=(()=>{const b=BP(12.62),hb=[b.p.x+b.p.hands.r[0]*S,b.p.y+b.p.hands.r[1]*S];return {a:hb,b:[AX,BFL-224*S]}})();

// ---------------- caption, grade ----------------
const CAPTION=['pov: the smartest business','duo in town (part 2)'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.18)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F336}\uFE0F',56+w2+16,178+78-2);x.restore()}

// ---------------- camera: one wide shot, a small push for the granny, a punch-in on the duo at the end ----------------
const CK=[[0,[540,1110,1.0]],[9.3,[540,1110,1.0]],[9.95,[480,1150,1.14]],[14.0,[480,1150,1.14]],[14.45,[585,1175,1.5]],[15.6,[585,1180,1.53]]];
const CAM=t=>{const v=kv(t,CK);return {x:v[0],y:v[1],z:v[2]}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:.3,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#87CEEB';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {c1:[...W1.plants,...D1.plants,...X1.plants],c2:[...W2.plants,...D2.plants,...X2.plants],gran:[...GW.plants,...GX.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
[...W1.plants,...X1.plants,...W2.plants,...X2.plants].forEach(t=>say(t,'step'));
[...D1.plants,...D2.plants].forEach(t=>say(t,'dashstep'));
[...GW.plants,...GX.plants].forEach(t=>say(t,'stepgran'));
say(.1,'rub');[.98,4.13,8.18].forEach(t=>say(t,'offer'));
[1.44,4.59,8.6,10.34].forEach(t=>say(t,'pick'));[1.66,4.81,8.8,10.56].forEach(t=>say(t,'crunch'));
for(const T of [0,3.15]){say(2.2+T,'burn');say(2.27+T,'fire');say(2.22+T,'steam');say(2.35+T,'snicker');say(2.56+T,'dash');
 say(3.0+T,'grabbottle');say(3.14+T,'slap');say(3.16+T,'kaching');say(3.25+T,'handoff');say(3.42+T,'chug');say(3.95+T,'ahh')}
say(3.72,'flip');say(6.87,'flip');
say(7.3,'fan');say(7.6,'thumbs');
say(8.8,'chew');say(9.62,'meh');say(9.75,'hmph');
say(10.9,'burn');say(10.98,'fire');say(10.95,'steambig');say(10.95,'musicstop');say(11.0,'jump');say(11.3,'land');
say(11.42,'cooler');say(11.7,'shrug');
say(11.76,'bag');say(12.06,'bottleup');
say(12.3,'point');say(12.62,'toss');say(12.98,'catch');say(13.1,'sob');say(13.3,'swap');say(13.45,'chug');say(13.5,'cashfan');
say(13.9,'trombone');
