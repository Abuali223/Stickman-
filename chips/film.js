// ===== "pov: the smartest business duo in town (part 7)" =====
// A wide green valley on a sunny day. Purple gives away FREE (extra salty) chips from a table on the left, people munch
// them on a picnic blanket up on the hill, and Red sells water for $5 at a stand on the right. All at once the whole
// picnic gets thirsty and stampedes to the water: Red flips the price to $30. They gasp, but they have to pay; one man
// refuses, wilts in the sun and crawls back. The partners split the money... then Purple eats the last chip.
// One wide, mostly static shot; no voices. The gag is already running on frame 1.
const DUR=15.6, CUTS=[0,117,234,351,468];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', S=1.15, FL=1600, SH=.8;   // foreground scale, floor; people up on the hill are smaller
const COL={A:'#8E5BD8',B:'#E5483B',C1:'#3D8EEA',C2:'#F07FB0',C3:'#46B866'};
const TX0=20, TX1=320, TTOP=1400;             // Purple's chip table
const AX=170;                                 // Purple behind it
const SX0=725, SX1=990, BX=860;               // Red's water stand, Red behind the counter
const HILLY=1345;                             // the top of the green hill where the picnic is
const GY=X=>FL;                               // the foreground is flat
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
const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const bez=(a,c,b,u)=>[(1-u)*(1-u)*a[0]+2*(1-u)*u*c[0]+u*u*b[0],(1-u)*(1-u)*a[1]+2*(1-u)*u*c[1]+u*u*b[1]];
const easeOut=u=>1-(1-u)*(1-u);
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
function ikUp(s0,t,a,b){const A=ik(s0,t,a,b,1),B=ik(s0,t,a,b,-1);return A.e[1]<=B.e[1]?A:B}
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
 else for(const [k,ft,side] of [['l',fl,-1],['r',fr,1]]){const h=[side*RG.hipX,hip[1]],r=p.kneeUp?ikUp(h,ft,RG.th,RG.sh):ikPick(h,ft,RG.th,RG.sh,kd||side);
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
 x.restore();torso();fs(x,null,6.5);if(p.scarf){SCARF_NOW=p.scarf;scarfOn(x,tT,t)}x.restore();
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
 if(p.acc=='beanie'){x.beginPath();x.moveTo(-61,-24);x.bezierCurveTo(-60,-106,60,-106,61,-24);x.closePath();fs(x,p.capCol||'#E8433A',5);for(const q of [-30,0,30])ln(x,[q,-42],[q*.75,-82],3,'rgba(35,27,34,.3)');rr(x,-64,-38,128,22,10);fs(x,'#F7F3E8',5);ell(x,0,-96,15,15);fs(x,'#FFFFFF',4.5);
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
  else if(typ=='spiral'){x.beginPath();for(let i=0;i<=34;i++){const an=i*.5+t*10*side,r=1+i*.33;x.lineTo(ex+Math.cos(an)*r,ey+Math.sin(an)*r)}x.lineWidth=3.6;x.strokeStyle=INK;x.stroke()}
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
 if(f.tongue>0){const k=clamp(f.tongue),L=6+20*k,ty=m=='o'?29+6:30;x.save();x.translate(mx+2,ty);x.rotate(Math.sin(t*9)*.08);rr(x,-9,-4,18,L,9);fs(x,'#F0727E',4);ln(x,[0,0],[0,L-8],2.5,'#C24E5C');x.restore()}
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

function scarfOn(x,tT,t){const c=SCARF_NOW||['#FFD23F','#F7F3E8'];const sw=Math.sin(t*3)*3;rr(x,-50,tT-18,100,28,13);fs(x,c[0],5);for(const q of [-26,0,26])ln(x,[q,tT-16],[q,tT+8],5,c[1]);
 x.save();x.translate(24,tT+4);x.rotate(.12+sw*.01);rr(x,-13,0,26,78,6);fs(x,c[0],5);for(const y of [22,46])ln(x,[-11,y],[11,y],5,c[1]);for(const q of [-8,0,8])ln(x,[q,78],[q,90],3);x.restore()}
let SCARF_NOW=null;

// ---------------- the valley ----------------
const SUN=[175,640];
const sunK=t=>seg2(t,5.45,5.8,6.55,6.9);          // the sun glares at the man who refuses to pay
function sky(x,t){const g=x.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#2A90DE');g.addColorStop(1,'#CDEEFC');x.fillStyle=g;x.fillRect(-600,-600,2600,2900);
 const k=sunK(t),R=86*(1+.28*k),S_=SUN,gl=x.createRadialGradient(S_[0],S_[1],60,S_[0],S_[1],330+120*k);gl.addColorStop(0,`rgba(255,${246-40*k},${180-80*k},.85)`);gl.addColorStop(1,'rgba(255,246,180,0)');x.fillStyle=gl;x.fillRect(S_[0]-460,S_[1]-460,920,920);
 x.save();x.translate(S_[0],S_[1]);x.rotate(t*.12+k*t*1.5);x.fillStyle=`rgba(255,${232-60*k},${120-60*k},${.55+.3*k})`;for(let i=0;i<12;i++){x.rotate(TAU/12);x.beginPath();x.moveTo(-16,-R-16);x.lineTo(16,-R-16);x.lineTo(0,-R-84-(i%2)*26-50*k);x.closePath();x.fill()}x.restore();
 ell(x,S_[0],S_[1],R,R);fs(x,k>0?`rgb(255,${215-70*k},${57-20*k})`:'#FFD739',6,'#F0A51C');ell(x,S_[0]-20*(1+k*.3),S_[1]-22*(1+k*.3),44,40);x.fillStyle='rgba(255,250,200,.55)';x.fill();
 if(k>0){x.save();x.globalAlpha=clamp(k*1.5);const e=[S_[0]+14,S_[1]+8];   // a mean little face, looking down at him
  for(const sd of [-1,1]){ell(x,e[0]+sd*28,e[1],8,10);x.fillStyle=INK;x.fill();ln(x,[e[0]+sd*42,e[1]-26],[e[0]+sd*14,e[1]-16],6)}
  x.beginPath();x.moveTo(e[0]-24,e[1]+34);x.quadraticCurveTo(e[0]+4,e[1]+52,e[0]+30,e[1]+28);x.lineWidth=6;x.strokeStyle=INK;x.stroke();x.restore()}
 cloud(x,640+t*7,620,.8);cloud(x,1000-t*4,470,.6);cloud(x,430+t*3,820,.5)}
function cloud(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);const p=()=>{x.beginPath();x.moveTo(-120,30);x.arc(-80,10,42,Math.PI*.6,Math.PI*1.6);x.arc(-20,-20,60,Math.PI*1.1,Math.PI*1.9);x.arc(55,-4,48,Math.PI*1.3,Math.PI*.15);x.lineTo(-120,30);x.closePath()};
 p();x.fillStyle='#fff';x.fill();x.save();p();x.clip();x.fillStyle='rgba(150,200,235,.35)';x.fillRect(-200,14,400,60);x.restore();x.restore()}
// far hills that close the valley in
function mountains(x){const M=[[-300,1240,300,930,'#9FC0E6'],[80,1240,700,880,'#8DB2DE'],[520,1240,1120,950,'#A6C6EA'],[900,1240,1500,900,'#94B8E0']];
 for(const [a,y,b,top,c] of M){const m=(a+b)/2;x.beginPath();x.moveTo(a,y);x.bezierCurveTo(a+(m-a)*.5,top+40,m-90,top,m,top);x.bezierCurveTo(m+90,top,b-(b-m)*.5,top+40,b,y);x.closePath();fs(x,c,5,'rgba(35,27,34,.35)')}}
// the valley floor far away: patchwork fields, rows of little trees, a dirt road
function valley(x){x.beginPath();x.moveTo(-300,1225);x.bezierCurveTo(200,1195,800,1215,1400,1190);x.lineTo(1400,1700);x.lineTo(-300,1700);x.closePath();fs(x,'#9BD36A',5,'rgba(35,27,34,.45)');
 const F=[[-260,1236,'#B8E07A'],[40,1226,'#7FC45A'],[330,1222,'#D9E58A'],[600,1222,'#8ACD62'],[880,1214,'#C3E27E'],[1150,1206,'#7DC157']];
 for(let i=0;i<F.length;i++){const [X,Y,c]=F[i],w=300;x.beginPath();x.moveTo(X,Y+8);x.lineTo(X+w,Y+4);x.lineTo(X+w+40,Y+56);x.lineTo(X-30,Y+62);x.closePath();fs(x,c,3,'rgba(35,27,34,.28)');
  x.save();x.globalAlpha=.25;for(let j=1;j<4;j++)ln(x,[X+j*w/4,Y+8],[X+j*w/4+j*6-10,Y+58],2.5,'#4E8A33');x.restore()}
 for(let i=0;i<16;i++){const X=-200+i*95+hash(i)*30,Y=1222+hash(i+3)*8;ell(x,X,Y-14,16,15);fs(x,i%2?'#4FA24A':'#5DB352',3,'rgba(35,27,34,.45)')}
 x.beginPath();x.moveTo(960,1210);x.bezierCurveTo(900,1240,1040,1262,940,1300);x.lineWidth=12;x.strokeStyle='#E6CF9A';x.lineCap='round';x.stroke()}
// the green hill in the middle of the shot, with the picnic blanket on top
const HL=[[-120,1600],[110,1470],[300,1350],[640,1350],[860,1460],[1140,1600]];
function hillPath(x){x.beginPath();x.moveTo(-200,1700);x.lineTo(-120,1600);x.bezierCurveTo(60,1440,160,1352,300,1346);x.lineTo(620,1346);x.bezierCurveTo(790,1350,960,1450,1150,1600);x.lineTo(1250,1700);x.closePath()}
function hill(x){hillPath(x);fs(x,'#74BF4C',6);x.save();hillPath(x);x.clip();x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.ellipse(430,1380,330,40,0,0,TAU);x.fill();
 for(let i=0;i<22;i++){const X=-60+i*58+hash(i+20)*30,Y=1400+hash(i+40)*150;flower(x,X,Y,hash(i+60))}x.restore()}
function flower(x,X,Y,h){const c=h<.33?'#FFFFFF':h<.66?'#FFD23F':'#FF8FB8';for(let i=0;i<5;i++){const a=i*TAU/5;ell(x,X+Math.cos(a)*5,Y+Math.sin(a)*5,4,4);x.fillStyle=c;x.fill()}ell(x,X,Y,3,3);x.fillStyle='#F29B38';x.fill()}
// the picnic blanket (red and white squares) in perspective on top of the hill
function blanket(x){const y0=1328,y1=1366,a0=300,a1=625,sk=26;x.save();x.beginPath();x.moveTo(a0+sk,y0);x.lineTo(a1-sk,y0);x.lineTo(a1,y1);x.lineTo(a0,y1);x.closePath();x.fillStyle='#FFFFFF';x.fill();x.clip();
 for(let i=0;i<10;i++)for(let j=0;j<2;j++){if((i+j)%2)continue;const u0=i/10,u1=(i+1)/10,yA=y0+(y1-y0)*j/2,yB=y0+(y1-y0)*(j+1)/2;const X=(u,y)=>lerp(a0+sk*(1-(y-y0)/(y1-y0)),a1-sk*(1-(y-y0)/(y1-y0)),u);
  x.beginPath();x.moveTo(X(u0,yA),yA);x.lineTo(X(u1,yA),yA);x.lineTo(X(u1,yB),yB);x.lineTo(X(u0,yB),yB);x.closePath();x.fillStyle='#E8483E';x.fill()}
 x.restore();x.beginPath();x.moveTo(a0+sk,y0);x.lineTo(a1-sk,y0);x.lineTo(a1,y1);x.lineTo(a0,y1);x.closePath();fs(x,null,4.5)}
// the foreground grass
function ground(x){x.fillStyle='#9AD86A';x.fillRect(-300,1572,1700,600);ln(x,[-300,1572],[1400,1572],5,'rgba(35,27,34,.35)');
 x.fillStyle='rgba(60,130,40,.25)';for(let i=0;i<26;i++){const X=-40+i*47+hash(i+80)*20,Y=1620+hash(i+90)*60;x.beginPath();x.moveTo(X-8,Y);x.lineTo(X-3,Y-16);x.lineTo(X,Y);x.lineTo(X+4,Y-14);x.lineTo(X+8,Y);x.closePath();x.fill()}}
function shadowS(x,X,Y,s,k=1){ell(x,X+6,Y+3,58*s*k,10*s);x.fillStyle='rgba(50,90,40,.22)';x.fill()}

// ---------------- props ----------------
// a bag of chips: yellow pillow, red band, a chip on the front. (X,Y) is its middle
function chipBag(x,X,Y,s,a=0,open=0){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);
 const body=()=>{x.beginPath();x.moveTo(-26,-38);x.lineTo(26,-38);x.quadraticCurveTo(34,0,26,38);x.lineTo(-26,38);x.quadraticCurveTo(-34,0,-26,-38);x.closePath()};
 body();x.fillStyle='#FFD23F';x.fill();x.save();body();x.clip();x.fillStyle='#E8483E';x.fillRect(-40,-14,80,22);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(-22,-36,8,72);x.restore();body();fs(x,null,4);
 ell(x,0,-3,11,8,.3);fs(x,'#F7B733',3);
 for(const yy of [-38,38]){x.beginPath();for(let i=0;i<=8;i++){const X_=-26+i*52/8;x.lineTo(X_,yy+(i%2?(yy<0?-5:5):0))}x.lineWidth=3.5;x.strokeStyle=INK;x.stroke()}
 if(open>0){ell(x,0,-40,22*open,7*open);fs(x,'#5B3A1E',3)}
 x.restore()}
function chip(x,X,Y,s,a=0){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);x.beginPath();x.moveTo(-14,-2);x.quadraticCurveTo(-6,-14,10,-9);x.quadraticCurveTo(18,0,10,9);x.quadraticCurveTo(-8,12,-14,-2);x.closePath();fs(x,'#F7C548',3);x.restore()}
// a big glass salt shaker with a metal cap. (X,Y) is where it is held; a = 0 upright, PI upside down
function shaker(x,X,Y,s,a=0){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);rr(x,-20,-30,40,64,10);fs(x,'#F3F7FB',4.5);x.fillStyle='#FFFFFF';x.fillRect(-15,-6,30,36);
 rr(x,-22,-46,44,18,7);fs(x,'#B9C2CF',4.5);for(const q of [-9,0,9]){ell(x,q,-41,2.2,2.2);x.fillStyle=INK;x.fill()}x.fillStyle='rgba(255,255,255,.7)';x.fillRect(-14,-24,6,40);txt(x,'S',3,6,22,'#8E96A3');x.restore()}
function salt(x,X,Y,t,k){if(k<=0)return;x.save();x.globalAlpha=k;x.fillStyle='#FFFFFF';x.strokeStyle='rgba(35,27,34,.45)';x.lineWidth=1.5;
 for(let i=0;i<18;i++){const u=frac(t*2.4+i/18),dx=(hash(i)-.5)*30+u*(hash(i+5)-.5)*20;x.beginPath();x.rect(X+dx-2.5,Y+u*80,5,5);x.fill();x.stroke()}x.restore()}
// a plastic water bottle. (X,Y) is its middle, a its angle (0: cap up), lvl how full
const BN=50;                                       // middle to cap, in bottle units
function bottle(x,X,Y,s,a=0,lvl=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);
 const sh=()=>{x.beginPath();x.moveTo(-8,-46);x.lineTo(-8,-38);x.quadraticCurveTo(-18,-32,-18,-20);x.lineTo(-18,40);x.quadraticCurveTo(-18,46,-12,46);x.lineTo(12,46);x.quadraticCurveTo(18,46,18,40);x.lineTo(18,-20);x.quadraticCurveTo(18,-32,8,-38);x.lineTo(8,-46);x.closePath()};
 sh();x.fillStyle='rgba(215,240,255,.9)';x.fill();
 if(lvl>0){x.save();sh();x.clip();x.rotate(-a);const top=lerp(48,-40,lvl);x.fillStyle='rgba(80,170,240,.7)';x.fillRect(-80,top,160,140);x.restore()}
 x.save();sh();x.clip();x.fillStyle='#3D8EEA';x.fillRect(-20,-6,40,22);x.fillStyle='#FFFFFF';ell(x,0,5,6,8);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.fillRect(-13,-28,5,66);x.restore();
 sh();fs(x,null,4);rr(x,-10,-56,20,12,3);fs(x,'#3D8EEA',3.5);x.restore()}
// a wooden crate of bottles on the counter
function crate(x,X,Y,n){for(let i=0;i<n;i++){const k=i%3;bottle(x,X-28+k*28,Y-64-(i>2?-8:0),.82,(k-1)*.06,1)}rr(x,X-48,Y-44,96,44,4);fs(x,'#C98A4B',4.5);ln(x,[X-48,Y-22],[X+48,Y-22],3,'rgba(35,27,34,.4)');}
function bill(x,X,Y,a,s=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);rr(x,-30,-15,60,30,4);fs(x,'#7CC576',3.5);ell(x,0,0,9,9);fs(x,'#5FA85A',2.5);txt(x,'$',0,1,15,INK);x.restore()}
function cashFan(x,X,Y,a,s,n=4,spread=1){for(let i=0;i<n;i++)bill(x,X,Y-8,a-.5*spread+i*(spread/(n-1||1)),s)}
function cashPile(x,X,Y,n){for(let i=0;i<n;i++)bill(x,X+(i%2?7:-6)+(i%3-1)*3,Y-4-i*5,(i%2?.12:-.1),1)}
function wallet(x,X,Y,s,a=0){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);rr(x,-26,-18,52,36,6);fs(x,'#8A5A34',4);ln(x,[-26,-2],[26,-2],3,'rgba(35,27,34,.45)');bill(x,4,-20,.1,.55);x.restore()}
function priceTagOn(x,N,t,s,label){const sw=Math.sin(t*5)*.1,T=[N[0]+24*s,N[1]+10*s];ln(x,N,T,3);x.save();x.translate(T[0],T[1]);x.rotate(.25+sw);x.scale(s,s);rr(x,-4,-16,64,32,6);fs(x,'#FFF8EC',3.5);txt(x,label,28,1,24,'#E5483B');x.restore()}

// ---------------- Purple's table ----------------
function tableBack(x){}
function tableFront(x){rr(x,TX0-8,TTOP-10,TX1-TX0+16,18,5);fs(x,'#C98A4B',5);
 rr(x,TX0,TTOP+8,TX1-TX0,FL-TTOP-8,4);fs(x,'#E8B04B',5.5);x.strokeStyle='rgba(60,30,15,.3)';x.lineWidth=3;for(let i=1;i<4;i++){const X=TX0+i*(TX1-TX0)/4;ln(x,[X,TTOP+60],[X,FL-6],3,'rgba(60,30,15,.25)')}
 rr(x,TX0+10,TTOP+30,TX1-TX0-20,120,10);fs(x,'#FFFFFF',5);
 txt(x,'FREE CHIPS!',(TX0+TX1)/2,TTOP+68,43,'#E5483B',INK,0);
 txt(x,'EXTRA SALTY',(TX0+TX1)/2,TTOP+120,32,'#3D8EEA');
 for(const sd of [-1,1])shaker(x,(TX0+TX1)/2+sd*124,TTOP+116,.42,0)}
// the box of chip bags on the table, and the shaker when Purple is not holding it
const BOXX=245;
function chipBox(x,n){for(let i=0;i<n;i++)chipBag(x,BOXX-30+(i%3)*30,TTOP-58-(i>2?12:0),.62,(i%3-1)*.25);rr(x,BOXX-52,TTOP-46,104,48,5);fs(x,'#C98A4B',5);txt(x,'FREE',BOXX,TTOP-22,22,'#FFF8EC')}

// ---------------- Red's water stand ----------------
function standBack(x){for(const X of [SX0+12,SX1-12]){rr(x,X-8,1078,16,FL-1078-200,4);fs(x,'#C98A4B',4.5)}
 // the awning
 const y0=1060,y1=1118,a0=SX0-22,a1=SX1+22,n=8,w=(a1-a0)/n;
 for(let i=0;i<n;i++){x.beginPath();x.moveTo(a0+i*w,y0);x.lineTo(a0+(i+1)*w,y0);x.lineTo(a0+(i+1)*w,y1-14);x.quadraticCurveTo(a0+(i+.5)*w,y1+12,a0+i*w,y1-14);x.closePath();fs(x,i%2?'#FFFFFF':'#3D8EEA',4.5)}
 rr(x,a0-4,y0-10,a1-a0+8,16,5);fs(x,'#2F74C8',4.5);
 // the sign on top
 rr(x,SX0+10,970,SX1-SX0-20,82,12);fs(x,'#FFFFFF',6);drop(x,SX0+50,1018,13);txt(x,'WATER',(SX0+SX1)/2+16,1012,54,'#2F74C8')}
function counterFront(x){rr(x,SX0-8,TTOP-10,SX1-SX0+16,18,5);fs(x,'#C98A4B',5);rr(x,SX0,TTOP+8,SX1-SX0,FL-TTOP-8,4);fs(x,'#86CBF2',5.5);
 x.save();rr(x,SX0,TTOP+8,SX1-SX0,FL-TTOP-8,4);x.clip();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=6;for(let j=0;j<3;j++){x.beginPath();for(let i=0;i<=20;i++){const X=SX0+i*(SX1-SX0)/20;x.lineTo(X,TTOP+70+j*46+Math.sin(i*1.2)*7)}x.stroke()}x.restore();
 for(let i=0;i<3;i++)drop(x,SX0+60+i*72,TTOP+160,10)}
// the price card standing on the counter: Red flips it from $5 to $30
const FLIP=[2.4,2.64];
function priceCard(x,t,lift){const X=BX,Y=TTOP-8,u=seg(t,FLIP[0],FLIP[1]),sq=Math.abs(Math.cos(u*Math.PI)),lab=u<.5?'$5':'$30';
 x.save();x.translate(X,Y-lift);x.scale(Math.max(.04,sq),1);x.beginPath();x.moveTo(-78,0);x.lineTo(-70,-86);x.lineTo(70,-86);x.lineTo(78,0);x.closePath();fs(x,'#FFF8EC',5.5);
 rr(x,-60,-78,120,70,8);fs(x,null,3,'#E5483B');txt(x,lab,0,-42,lab=='$5'?60:56,'#E5483B');x.restore();
 if(u>.5&&t<FLIP[1]+.5){const k=1-seg(t,FLIP[1],FLIP[1]+.5);for(let i=0;i<4;i++){const a=i*TAU/4+.6;sparkleS(x,X+Math.cos(a)*(96+30*(1-k)),Y-48+Math.sin(a)*60,16*k)}}}
function sparkleS(x,X,Y,r){if(r<=0)return;x.save();x.translate(X,Y);x.beginPath();for(let i=0;i<8;i++){const rr_=i%2?r*.3:r,an=i*Math.PI/4;x.lineTo(Math.cos(an)*rr_,Math.sin(an)*rr_)}x.closePath();fs(x,'#FFE14D',3);x.restore()}

// ---------------- effects ----------------
function dust(x,X,Y,u,s=1){if(u<=0||u>=1)return;x.save();x.globalAlpha=(1-u)*.85;const r=(10+24*ease(u))*s;for(const [dx,dy,k] of [[0,0,1],[-r*.9,r*.15,.7],[r*.9,r*.2,.75]]){ell(x,X+dx,Y+dy-u*16*s,r*k,r*k*.7);fs(x,'#E9DDC2',3,'rgba(35,27,34,.45)')}x.restore()}
function heat(x,H,t,k){if(k<=0)return;x.save();x.globalAlpha=.7*k;for(let i=0;i<3;i++){const X=H[0]-40+i*40,u=frac(t*1.4+i*.33);x.beginPath();for(let j=0;j<=10;j++){const y=H[1]-80-j*9-u*30;x.lineTo(X+Math.sin(j*1.3+t*9+i)*7,y)}x.lineWidth=4;x.strokeStyle='#FF8A3D';x.lineCap='round';x.stroke()}x.restore()}
function motionLines(x,X,Y,dir,t,k=1){if(k<=0)return;x.save();x.globalAlpha=.7*k;for(let i=0;i<3;i++){const y=Y+i*30-30,X0=X-dir*(30+((t*800+i*37)%40));ln(x,[X0,y],[X0-dir*110,y],7,'#FFFFFF');ln(x,[X0,y],[X0-dir*110,y],2.5,'#8FB0D6')}x.restore()}
function note(x,X,Y,a,k=1){if(k<=0)return;x.save();x.globalAlpha=k;x.translate(X,Y);x.rotate(a);ell(x,0,0,9,7,-.4);x.fillStyle=INK;x.fill();ln(x,[8,-2],[8,-36],4);x.beginPath();x.moveTo(8,-36);x.quadraticCurveTo(22,-30,20,-16);x.lineWidth=4;x.strokeStyle=INK;x.stroke();x.restore()}

// ---------------- the people ----------------
const BLINKS=[1.3,3.9,5.6,8.3,9.9,12.9,14.8];
const G=18*S;
const toR=(p,w)=>[(w[0]-p.x)/p.s,(w[1]-p.y)/p.s];
const headW=p=>{const dy=(p.dy||0)+(p.bob||0),hc=rot([0,-328+dy+(p.headDY||0)],[0,-150+dy],p.lean||0);return [p.x+hc[0]*p.s,p.y+hc[1]*p.s]};
// the mouth in rig coords, with lean, tilt and turn
function mouthR(p){const dy=(p.dy||0)+(p.bob||0),hc=rot([0,-328+dy+(p.headDY||0)],[0,-150+dy],p.lean||0),f=p.f||{},tl=(p.lean||0)+(p.tilt||0),m=[(f.turn||0)*15+((f.look||[0,0])[0])*3,28];
 return [hc[0]+m[0]*Math.cos(tl)-m[1]*Math.sin(tl),hc[1]+m[0]*Math.sin(tl)+m[1]*Math.cos(tl)]}
// where the hand goes so that the bottle's cap is at the mouth (bottle tipped up, base forward)
const BS=.82;                                        // a bottle at full scale (person scale S)
function chugHand(p,dir){const M=mouthR(p),n=norm([-dir*.55,.83]),L=BN*BS/S;return {h:[M[0]-n[0]*L,M[1]-n[1]*L],a:Math.atan2(n[0],-n[1])}}
function standAt(p,X,Y=FL,s=S){p.noSkate=false;p.sit=false;p.x=X;p.y=Y;p.s=s;p.dy=0;p.lean=0;p.kneeUp=false;const g=18*s;p.feet={l:[X-g,Y],r:[X+g,Y]};p.hands={l:[-50,-124],r:[50,-124]};return p}
// sitting on the blanket, knees up, feet forward
function sitAt(p,X,Y,s,dir){p.noSkate=true;p.x=X;p.y=Y;p.s=s;p.dy=118;p.lean=-dir*.06;p.kneeUp=true;p.kneeDir=dir;
 const f1=[X+dir*80*s,Y-3*s],f2=[X+dir*60*s,Y-5*s];p.feet=dir>0?{l:f2,r:f1}:{l:f1,r:f2};p.hands={l:[-44,-60],r:[44,-60]};return p}
// running (or walking, k<1) at any spot on the way down the hill
function runAt(p,X,Y,s,ph,dir,k=1){p.noSkate=true;p.sit=false;p.x=X;p.y=Y;p.s=s;p.kneeUp=false;p.kneeDir=dir;p.lean=dir*.16*k;p.bob=-Math.abs(Math.sin(ph))*10*k;p.dy=0;
 const ft=i=>{const a=ph+i*Math.PI;return [X+dir*Math.sin(a)*40*s*k,Y-Math.max(0,Math.cos(a))*34*s*k]};p.feet={l:ft(0),r:ft(1)};
 const sw=Math.sin(ph)*40*k;p.hands={l:[-26+dir*sw,-176-Math.abs(sw)*.3],r:[26-dir*sw,-176-Math.abs(sw)*.3]};return p}
function blendPose(A,B,k){const p=Object.assign({},A);for(const n of ['x','y','s','dy','lean','bob'])p[n]=lerp(A[n]||0,B[n]||0,k);
 p.feet={l:mixA(A.feet.l,B.feet.l,k),r:mixA(A.feet.r,B.feet.r,k)};p.hands={l:mixA(A.hands.l,B.hands.l,k),r:mixA(A.hands.r,B.hands.r,k)};
 for(const n of ['kneeUp','kneeDir','noSkate','sit'])p[n]=k<.5?A[n]:B[n];return p}
const crossArms=p=>{p.hands={l:[26,-206],r:[-26,-200]}};

// ---------------- the picnic crowd ----------------
const FREEZE=1.55, TONGUE=1.8, LOOKR=1.95, JUMP=2.05, RUN1=3.15, WHAT=3.3, PER=.62;
const C1={id:'c1',col:COL.C1,acc:'kid',sitX:560,lineX:675,lineY:1600,lineS:1.15,del:0,bite:-.186,back:9.4,bite2:10.62,bo:.2},
      C2={id:'c2',col:COL.C2,acc:'hat',sitX:455,lineX:550,lineY:1580,lineS:1.08,del:.05,bite:.2,back:9.42,bite2:10.78,bo:.55},
      C3={id:'c3',col:COL.C3,acc:'man',stache:true,sitX:350,lineX:425,lineY:1560,lineS:1.02,del:.1,bite:.95,back:9.45,bite2:10.95,bo:.9};
const CUST=[C1,C2,C3];
const CATCH3=.35;                                    // C3 catches the bag Purple throws
const RETD=.95, SITD=.2;                             // walking back up, sitting down
function munchK(t,b){if(t<b)return 0;const u=frac((t-b)/PER);return u<.3?ease(u/.3):u<.42?1:u<.7?1-ease((u-.42)/.28):0}
function crunchTimes(b,t0,t1){const r=[];for(let n=-2;n<30;n++){const T=b+n*PER+.3*PER;if(T>=t0&&T<t1&&T>=b+.3*PER-.001)r.push(T)}return r}
// C3 walks away from the stand, wilts in the sun, and comes back
const W3A=walker({x0:425,x1:388,t0:4.35,t1:5.05,n:3,y:1560,s:1.02});
const W3B=walker({x0:388,x1:425,t0:6.62,t1:7.42,n:4,lift:18,bob:8,y:1560,s:1.02});
const PAYW=[735,1345], CASHW=[785,1386];
function onPath(c,u){return {X:lerp(c.sitX,c.lineX,u),Y:lerp(HILLY,c.lineY,u),s:lerp(SH,c.lineS,u)}}
function custState(c,t){const p={id:c.id,col:c.col,acc:c.acc,s:S},f={eyes:'dot',mouth:'smile',turn:.4,look:[0,0],blink:blinkAt(t,BLINKS.map(v=>v+c.bo)),stache:c.stache};p.f=f;
 const o={c,p,hold:{l:null,r:null}},R1=RUN1,R0=JUMP+.2+c.del;
 // ---- on the blanket: munching before the rush, and again at the end
 if(t<JUMP+c.del||t>=c.back+RETD+SITD){const late=t>=c.back+RETD,b=late?c.bite2:c.bite;
  sitAt(p,c.sitX,HILLY,SH,1);const ear=[20,-176],bagR=[26,-60],top=[30,-86];
  let k=late?munchK(t,b):munchK(Math.min(t,FREEZE),b);
  if(!late&&c===C3&&t<b){const cu=seg(t,-.2,CATCH3),op=seg(t,.5,.68);   // catching the bag, then ripping it open
   p.hands.l=t<CATCH3?mixA([-44,-60],[-30,-250],ease(cu)):mixA([-30,-250],bagR.map((v,i)=>i?v:-v*.2),ease(seg(t,CATCH3+.05,.55)));p.hands.r=mixA([44,-60],[10,-70],op);
   f.turn=lerp(-.5,.35,seg(t,.3,.6));f.look=[lerp(-.6,.2,seg(t,.3,.6)),lerp(-.6,.2,seg(t,.3,.6))];f.mouth=t<.4?'o':'grin';f.open=.4;
   o.hold.l={k:'bag',a:t<CATCH3?.4:.1,open:seg(t,.5,.68),s:.6};if(t<CATCH3)o.hold.l=null}
  else{p.hands.l=[-4,-60];p.hands.r=mixA(top,ear,k);o.hold.l={k:'bag',a:.1,open:1,s:.6};if(k>.05)o.hold.r={k:'chip',a:-.3}
   f.turn=c===C1?-.25:.35;f.look=c===C1?[-.4,.1]:[.3,.1];f.mouth=k>.85?'o':'chew';f.open=.3;f.chew=Math.abs(Math.sin(t*19+c.bo*5));f.eyes=k>.85?'happy':'dot'}
  if(!late&&t>=FREEZE){const fz=seg(t,FREEZE,FREEZE+.08);f.eyes='wide';f.mouth='o';f.open=.6*fz;f.brow=1.2*fz;f.chew=0;
   if(t>=TONGUE){f.tongue=seg(t,TONGUE,TONGUE+.15);f.sweat=1;o.hold.r=null;p.hands.r=mixA(p.hands.r,[40,-70],seg(t,TONGUE,TONGUE+.15))}
   if(t>=LOOKR){const lk=seg(t,LOOKR,LOOKR+.08);f.turn=lerp(f.turn,.55,lk);f.look=mixA(f.look,[.85,-.15],lk)}}
  if(late&&t<c.back+RETD+SITD+.2){f.eyes='happy';f.mouth='grin'}
  if(late){o.bottleDown=true}
  return o}
 // ---- standing up and running down the hill
 if(t<R1+c.del*.3){const stand=standAt({},c.sitX,HILLY,SH);
  f.eyes='wide';f.mouth='o';f.open=.7;f.tongue=1;f.sweat=1;f.turn=.55;f.look=[.8,.2];f.brow=1;
  if(t<R0){const u=ease(seg(t,JUMP+c.del,R0)),sp=sitAt({},c.sitX,HILLY,SH,1);sp.hands={l:[-4,-60],r:[40,-70]};stand.hands={l:[-40,-190],r:[40,-190]};
   Object.assign(p,blendPose(sp,stand,u));p.bob=-Math.sin(u*Math.PI)*26;p.f=f;o.bagDrop=true;return o}
  const u=ramp(t,R0,R1+c.del*.3,.12),q=onPath(c,u);runAt(p,q.X,q.Y,q.s,(t-R0)*TAU*3.3,1,1);o.running=1;o.bagDrop=true;return o}
 o.bagDrop=true;
 // ---- in the line in front of the stand
 if(t<c.back){standAt(p,c.lineX,c.lineY,c.lineS);f.turn=.45;
  const sk=seg(t,R1,R1+.16);if(t<R1+.3){p.lean=-.22*(1-ease(seg(t,R1+.1,R1+.3)));p.noSkate=true;p.feet.r=[c.lineX+34*c.lineS/S,c.lineY];p.feet.l=[c.lineX-10,c.lineY];o.skid=1-sk}
  f.eyes='wide';f.mouth='o';f.open=.7;f.tongue=1;f.sweat=1;f.look=[.8,.3];
  if(t>=WHAT&&t<3.75){const k=ease(seg(t,WHAT,WHAT+.17))*(1-ease(seg(t,3.54,3.75)));p.hands={l:mixA([-50,-124],[-58,-296],k),r:mixA([50,-124],[58,-296],k)};f.open=1;f.brow=1.4;f.tongue=0;f.look=[.75,.55]}
  if(t>=3.75)Object.assign(o,lineTrack(c,t,p,f));
  return o}
 // ---- walking back up the hill and sitting down again
 if(t<c.back+RETD){const u=ramp(t,c.back,c.back+RETD,.15),q=onPath(c,1-u);runAt(p,q.X,q.Y,q.s,(t-c.back)*TAU*1.9,-1,.62);
  f.turn=-.4;f.look=[-.4,0];f.eyes='happy';f.mouth='grin';o.hold[c===C3?'r':'r']={k:'bottle',a:.5,lvl:0};p.hands.r=[34,-150];return o}
 const u=ease(seg(t,c.back+RETD,c.back+RETD+SITD)),st=standAt({},c.sitX,HILLY,SH),sp=sitAt({},c.sitX,HILLY,SH,1);st.hands={l:[-40,-130],r:[34,-150]};sp.hands={l:[-4,-60],r:[30,-86]};
 Object.assign(p,blendPose(st,sp,u));p.noSkate=true;p.f=f;f.turn=.3;f.eyes='happy';f.mouth='grin';o.bottleDown=u>.6;if(u<=.6)o.hold.r={k:'bottle',a:.5,lvl:0};return o}

// what each one does in the line, from 3.75 on (rig coords; the stand is to the right)
function lineTrack(c,t,p,f){const o={hold:{l:null,r:null}};f.tongue=0;f.sweat=.6;f.eyes='dot';f.mouth='frown';f.brow=.6;f.look=[.6,.2];
 const H=p.hands;
 if(c===C1){
  if(t<4.3){H.r=kv(t,[[3.75,[50,-124]],[3.88,[36,-150]],[3.92,[36,-150]],[4.0,[52,-222]],[4.06,[52,-222]],[4.2,[44,-196]],[4.3,[61,-230]]]);if(t>=3.92&&t<4.04)o.hold.r={k:'fan',n:3}}
  else if(t<5.62){const ch=chugHand(p,1);o.hold.r={k:'bottle',a:0,lvl:1};
   if(t<4.45){const k=ease(seg(t,4.32,4.45));p.tilt=-.25*k;const c2=chugHand(p,1);H.r=mixA([61,-230],c2.h,k);o.hold.r.a=lerp(0,c2.a,k)}
   else if(t<5.35){p.tilt=-.25;const c2=chugHand(p,1);H.r=c2.h;o.hold.r.a=c2.a;o.hold.r.lvl=1-seg(t,4.5,5.3);f.eyes='closed';f.mouth='o';f.open=.2;f.sweat=0;o.gulp=1}
   else{const k=ease(seg(t,5.35,5.62));p.tilt=-.25*(1-k);const c2=chugHand(p,1);H.r=mixA(c2.h,[40,-140],k);o.hold.r.a=lerp(c2.a,.3,k);o.hold.r.lvl=0}}
  else{H.r=[40,-140];o.hold.r={k:'bottle',a:.3,lvl:0}}
  if(t>=5.38){f.sweat=0;f.brow=0;if(t<6.2){f.eyes='happy';f.mouth='bigGrin';f.open=.4}else{f.mouth='smile';f.turn=lerp(.45,-.3,seg(t,6.2,6.4));f.look=[-.6,0]}}}
 if(c===C2){
  if(t<4.45){H.r=kv(t,[[3.75,[50,-124]],[3.9,[36,-150]],[3.95,[36,-150]],[4.12,[-6,-300]],[4.26,[46,-312]],[4.3,[46,-312]],[4.45,[44,-200]]]);if(t>=3.95&&t<4.27)o.hold.r={k:'wad'}}
  else if(t<5.08){H.r=kv(t,[[4.45,[44,-200]],[4.9,[30,-318]]]);f.look=[.7,-.5];f.mouth='o';f.open=.4}
  else if(t<6.27){o.hold.r={k:'bottle',a:0,lvl:1};
   if(t<5.2){const k=ease(seg(t,5.08,5.2));p.tilt=-.25*k;const c2=chugHand(p,1);H.r=mixA([30,-318],c2.h,k);o.hold.r.a=lerp(-.3,c2.a,k)}
   else if(t<6.0){p.tilt=-.25;const c2=chugHand(p,1);H.r=c2.h;o.hold.r.a=c2.a;o.hold.r.lvl=1-seg(t,5.25,5.95);f.eyes='closed';f.mouth='o';f.open=.2;f.sweat=0;o.gulp=1}
   else{const k=ease(seg(t,6.0,6.27));p.tilt=-.25*(1-k);const c2=chugHand(p,1);H.r=mixA(c2.h,[40,-140],k);o.hold.r.a=lerp(c2.a,.3,k);o.hold.r.lvl=0}}
  else{H.r=[40,-140];o.hold.r={k:'bottle',a:.3,lvl:0}}
  if(t>=6.02){f.sweat=0;f.brow=0;if(t<6.8){f.eyes='happy';f.mouth='bigGrin';f.open=.4}else{f.mouth='smile';f.turn=lerp(.45,-.3,seg(t,6.8,7.0));f.look=[-.6,0]}}}
 if(c===C3){
  const crossK=ease(seg(t,3.75,3.88))*(1-ease(seg(t,5.85,6.15)));
  const hang={l:[-30,-112],r:[34,-116]},rest={l:[-50,-124],r:[50,-124]};
  if(t<6.62){
   if(t>=4.35){const w=W3A.at(t);p.x=w.cx;p.bob=w.bob;p.feet={l:w.l,r:w.r}}
   p.hands={l:mixA(t<5.9?rest.l:hang.l,[26,-206],crossK),r:mixA(t<5.9?rest.r:hang.r,[-26,-200],crossK)};
   f.mouth='frown';f.eyes='closed';f.look=[-.5,-.6];p.tilt=-.12*crossK;f.turn=lerp(.45,-.5,seg(t,4.0,4.3));f.brow=-.3;f.browAng=.6;f.sweat=0;
   if(t>=5.6){f.eyes='half';f.sweat=seg(t,5.6,6.0);f.browAng=0;f.brow=.6;f.look=[-.3,.2]}
   if(t>=5.95){const w=ease(seg(t,5.95,6.4));p.dy=36*w;p.lean=-.12*w;p.tilt=0;f.tongue=seg(t,6.0,6.15);f.mouth='o';f.open=.5}
   if(t>=6.22){f.eyes='wide';f.look=[-.8,.1];f.brow=1.3}
   if(t>=6.32&&t<6.5){f.turn=-.5+Math.sin((t-6.32)*45)*.35;f.mouth='o';f.open=.9;o.shake=1}
   if(t>=6.5){f.turn=lerp(-.5,.5,seg(t,6.5,6.6));f.look=[.8,0]}}
  else if(t<7.45){const w=W3B.at(t);p.x=w.cx;p.bob=w.bob;p.feet={l:w.l,r:w.r};p.dy=34;p.lean=.14;
   p.hands={l:[46,-196],r:[58,-206]};f.eyes='wide';f.mouth='o';f.open=.5;f.tongue=1;f.sweat=1;f.brow=1.3;f.look=[.8,0];f.turn=.5}
  else if(t<8.35){p.x=425;p.dy=lerp(34,20,seg(t,7.45,8.3));p.lean=.1;f.turn=.5;f.eyes='wide';f.tongue=1;f.sweat=1;f.brow=1.2;f.mouth='o';f.open=.5;
   p.hands.l=[46,-196];p.hands.r=kv(t,[[7.45,[58,-206]],[7.56,[36,-150]],[7.58,[36,-150]],[7.64,[50,-300]],[7.68,[50,-300]],[8.2,[30,-318]]]);
   if(t>=7.56&&t<7.65)o.hold.r={k:'wallet'};if(t>=7.68){f.look=[.6,-.6];p.hands.l=kv(t,[[7.68,[46,-196]],[8.2,[0,-300]]])}}
  else if(t<9.42){p.x=425;p.dy=20*(1-seg(t,8.35,8.8));o.hold.r={k:'bottle',a:0,lvl:1};p.hands.l=kv(t,[[8.35,[0,-300]],[8.6,[-50,-124]]]);
   if(t<8.47){const k=ease(seg(t,8.35,8.47));p.tilt=-.3*k;const c2=chugHand(p,1);p.hands.r=mixA([30,-318],c2.h,k);o.hold.r.a=lerp(-.3,c2.a,k);f.eyes='wide'}
   else if(t<9.2){p.tilt=-.3;const c2=chugHand(p,1);p.hands.r=c2.h;o.hold.r.a=c2.a;o.hold.r.lvl=1-seg(t,8.5,9.15);f.eyes='closed';f.mouth='o';f.open=.25;f.sweat=.5;o.gulp=1;f.tongue=0}
   else{const k=ease(seg(t,9.2,9.42));p.tilt=-.3*(1-k);const c2=chugHand(p,1);p.hands.r=mixA(c2.h,[40,-140],k);o.hold.r.a=lerp(c2.a,.3,k);o.hold.r.lvl=0;f.eyes='happy';f.mouth='bigGrin';f.open=.5;f.sweat=0;f.brow=0;f.tongue=0}}
  else{p.x=425;p.hands.r=[40,-140];o.hold.r={k:'bottle',a:.3,lvl:0};f.eyes='happy';f.mouth='bigGrin';f.open=.5;f.sweat=0;f.brow=0;f.tongue=0}
  if(t<6.62&&t>=4.35){}else if(t>=7.45||t<4.35){const g=18*p.s;p.feet={l:[p.x-g,p.y],r:[p.x+g,p.y]}}}
 return o}

// ---------------- Purple ----------------
const PX2=670;                                       // where Purple stands at the stand for the split
const PW=walker({x0:AX,x1:PX2,t0:9.95,t1:10.95,n:5});
const SHK=[305,1356];                                 // the salt shaker's place on the table
const PAYP=[745,1335], HI5=[765,1168], PALM=[752,1335], BOT=[790,1354];
const DEALS=[11.05,11.24,11.43,11.62,11.81,12.0], DEALT=.36;
const fanP=t=>DEALS.filter((T,i)=>i%2==0&&t>=T+.2).length;     // bills in Purple's hand
function AP(t){const p={id:'a',col:COL.A,s:S},f={eyes:'dot',mouth:'smirk',turn:.3,look:[.3,0],blink:blinkAt(t,BLINKS.map(v=>v+.4))};p.f=f;const o={p,hold:{l:null,r:null}};
 if(t<PW.t0)standAt(p,AX);else{const w=PW.at(t);standAt(p,w.cx);p.bob=w.bob;p.feet={l:w.l,r:w.r}}
 const sR=[(SHK[0]-AX)/S,(SHK[1]-FL)/S],over=[84,-318],rest={l:[-44,-180],r:[44,-180]};
 let L=kv(t,[[0,rest.l],[2.3,rest.l],[2.4,[-14,-212]],[3.3,[-14,-212]],[3.45,rest.l],[9.8,rest.l],[9.95,[-50,-126]]]);
 let R=kv(t,[[-.2,[104,-261]],[.05,[104,-261]],[.42,sR],[.47,sR],[.6,over],[1.45,over],[1.62,sR],[1.67,sR],[1.8,rest.r],[2.3,rest.r],[2.4,[14,-212]],[3.3,[14,-212]],[3.45,rest.r],[4.05,rest.r],[4.2,[64,-300]],[4.6,[64,-300]],[4.8,rest.r],
  [6.0,rest.r],[6.12,[80,-226]],[6.3,[103,-266]],[6.55,[103,-266]],[6.75,[80,-226]],[6.9,rest.r],[9.8,rest.r],[9.95,[50,-126]]]);
 if(t>=.62&&t<1.45){R=[R[0],R[1]+Math.sin(t*34)*12];o.salt=1}
 if(t>=2.4&&t<3.3){const r=Math.sin(t*22)*10;L=[L[0]+r,L[1]];R=[R[0]-r,R[1]]}
 if(t>=.45&&t<1.66)o.hold.r={k:'shaker',a:lerp(0,-Math.PI,ease(seg(t,.47,.6)))*(1-ease(seg(t,1.45,1.62)))};
 if(t>=6.12&&t<6.75)o.hold.r={k:'bag',a:-.2,open:0,s:.62};
 if(t>=4.2&&t<4.6)p.finger={r:-Math.PI/2};
 // walking over, then the split and the last chip
 if(t>=PW.t0){const w=PW.at(t),sw=w.sw||0;L=[-50-sw*14,-126];R=[50+sw*14,-126]}
 if(t>=PW.t1){L=kv(t,[[PW.t1,[-50,-126]],[11.0,[-44,-140]],[12.45,[-44,-140]],[12.58,[-34,-150]],[12.66,[-34,-150]],[12.88,[2,-298]],[12.95,[2,-298]],[13.2,[-44,-140]]]);
  R=kv(t,[[PW.t1,[50,-126]],[11.05,[78,-230]],[12.27,[78,-230]],[12.4,[83,-376]],[12.5,[83,-376]],[12.72,[50,-196]],[13.88,[50,-196]],[14.03,[78,-184]],[14.08,[78,-184]],[14.22,[85,-290]],[14.27,[85,-290]]]);
  const n=fanP(t);if(n>0&&t<14.05)o.hold.r={k:'fan',n:Math.min(3,n),s:.8};
  if(t>=12.58&&t<12.92)o.hold.l={k:'chip',a:-.3};
  if(t>=14.27){o.hold.r={k:'bottle',a:0,lvl:1};
   if(t<14.4){const k=ease(seg(t,14.27,14.4));p.tilt=-.25*k;const c2=chugHand(p,1);R=mixA([85,-290],c2.h,k);o.hold.r.a=lerp(0,c2.a,k)}
   else if(t<15.2){p.tilt=-.25;const c2=chugHand(p,1);R=c2.h;o.hold.r.a=c2.a;o.hold.r.lvl=1-seg(t,14.42,15.15);o.gulp=1}
   else{const k=ease(seg(t,15.2,15.46));p.tilt=-.25*(1-k);const c2=chugHand(p,1);R=mixA(c2.h,[44,-150],k);o.hold.r.a=lerp(c2.a,.3,k);o.hold.r.lvl=0}}}
 p.hands={l:L,r:R};
 // the face
 if(t<1.5){f.eyes=t>.6?'happy':'dot';f.mouth='smirk';f.turn=.15;f.look=[.2,.15]}
 else if(t<2.25){f.look=[.7,-.3];f.brow=.6;f.mouth='smirk'}
 else if(t<3.35){f.mouth='bigGrin';f.open=.3;f.look=[.7,-.1];f.eyes='happy'}
 else if(t<3.72){f.eyesL='closed';f.eyesR='dot';f.mouth='smirk';f.turn=0;f.look=[0,.1]}
 else if(t<4.6){f.mouth='grin';f.look=[.8,0]}
 else if(t<5.3){f.mouth='flat';f.brow=1;f.look=[.8,.2]}
 else if(t<6.0){f.mouth='smirk';f.look=[.6,.1]}
 else if(t<6.6){f.mouth='bigGrin';f.open=.4;f.brow=1;f.look=[.6,0]}
 else if(t<7.0){f.eyes='happy';f.mouth='grin'}
 else if(t<PW.t1){f.mouth='grin';f.look=[.7,0]}
 else if(t<12.42){f.eyes='happy';f.mouth='bigGrin';f.open=.3;f.look=[.5,.4]}
 else if(t<12.58){f.eyes='happy';f.mouth='bigGrin';f.open=.6}
 else if(t<12.92){f.mouth='smile';f.look=[-.1,.3]}
 else if(t<13.22){f.eyes='happy';f.mouth='chew';f.chew=Math.abs(Math.sin(t*19))}
 else if(t<14.0){f.eyes='wide';f.mouth='o';f.open=.6;f.brow=1.2;if(t>=13.4){f.tongue=seg(t,13.4,13.55);f.sweat=seg(t,13.4,13.7)}
  f.look=t<13.62?[.8,0]:t<13.8?[.8,-.25]:[.4,.7];if(t>=13.8){f.brow=.4;f.browAng=-.5;f.eyes='dot'}}
 else if(t<14.3){f.eyes='closed';f.mouth='wavy';f.sweat=1;f.browAng=-.5}
 else if(t<15.2){f.eyes='closed';f.mouth='o';f.open=.2;f.sweat=.6}
 else{f.eyes='half';f.mouth='wavy';f.look=[.7,0];f.browAng=-.4}
 return o}

// ---------------- Red ----------------
const STACKW=[872,1388], MINE=[950,1388], CFAN=[760,1388];
function BP(t){const p={id:'b',col:COL.B,s:S},f={eyes:'dot',mouth:'smile',turn:-.3,look:[-.4,0],blink:blinkAt(t,BLINKS.map(v=>v+.9))};p.f=f;const o={p,hold:{l:null,r:null}};
 standAt(p,BX);const rest={l:[-44,-180],r:[44,-180]},rr_=w=>toR(p,w),crateR=[74,-235],pile=rr_([CASHW[0],1386]);
 let L=kv(t,[[0,rest.l],[2.85,rest.l],[2.97,[-14,-212]],[3.3,[-14,-212]],[3.45,rest.l],[3.85,rest.l],[4.0,rr_(PAYW)],[4.04,rr_(PAYW)],[4.14,pile],[4.18,pile],[4.32,rest.l],
  [4.95,rest.l],[5.1,[26,-206]],[7.8,[26,-206]],[7.95,rest.l],[8.3,rest.l],[8.42,pile],[8.47,pile],[8.6,[-40,-215]],[10.8,[-40,-215]],[10.95,rr_(STACKW)]]);
 let R=kv(t,[[0,rest.r],[2.3,rest.r],[2.4,[34,-262]],[2.64,[-26,-262]],[2.7,[-26,-262]],[2.85,rest.r],[2.97,[14,-212]],[3.3,[14,-212]],[3.45,rest.r],
  [3.98,rest.r],[4.1,crateR],[4.13,crateR],[4.28,[-100,-230]],[4.33,[-100,-230]],[4.48,rest.r],[4.56,crateR],[4.66,crateR],[4.76,[-30,-270]],[4.8,[-30,-270]],[4.95,rest.r],[5.1,[-26,-200]],[7.8,[-26,-200]],
  [7.88,crateR],[7.97,crateR],[8.08,[-30,-270]],[8.12,[-30,-270]],[8.25,rest.r],[8.6,[-18,-224]],[10.8,[-18,-224]],[10.95,rest.r]]);
 if(t>=2.97&&t<3.3){const r=Math.sin(t*22)*10;L=[L[0]+r,L[1]];R=[R[0]-r,R[1]]}
 if(t>=8.6&&t<10.8){R=[R[0]+Math.max(0,Math.sin(t*16))*12,R[1]-Math.max(0,Math.sin(t*16))*8];o.flick=1}
 if(t>=4.1&&t<4.33){p.lean=-.12*seg2(t,4.13,4.25,4.3,4.4)}
 if(t>=4.02&&t<4.15)o.hold.l={k:'fan',n:3};
 if((t>=4.12&&t<4.31)||(t>=4.64&&t<4.8)||(t>=7.95&&t<8.12))o.hold.r={k:'bottle',a:(t>=4.64?-.4:0),lvl:1};
 if(t>=8.45&&t<10.95)o.hold.l={k:'stack'};
 // the split: left hand to Purple, right hand to his own pile
 if(t>=10.95){const st=rr_(STACKW);L=kv(t,[[10.95,st],[11.05,st]]);R=kv(t,[[10.95,rest.r],[11.12,st]]);
  DEALS.forEach((T,i)=>{if(t<T||t>=T+DEALT)return;const u=(t-T)/DEALT,tg=i%2==0?rr_(PAYP):rr_(MINE),hp=u<.55?mixA(st,tg,ease(u/.55)):mixA(tg,st,ease((u-.55)/.45));
   if(i%2==0){L=hp;if(u<.55)o.hold.l={k:'bill'}}else{R=hp;if(u<.55)o.hold.r={k:'bill'}}});
  if(t>=12.17){const BH=[-80,-290],CF=rr_(CFAN),MN=rr_(MINE);
   L=kv(t,[[12.17,st],[12.28,[-90,-250]],[12.4,[-83,-376]],[12.5,[-83,-376]],[12.74,rest.l],[13.3,rest.l],[13.42,[-62,-166]],[13.45,[-62,-166]],[13.62,BH],[14.27,BH],[14.42,CF],[14.47,CF],[14.65,[-56,-296]]]);
   if(t>=12.36)R=kv(t,[[12.36,st],[12.52,rest.r],[14.0,rest.r],[14.15,MN],[14.2,MN],[14.42,[56,-300]]]);
   if(t>=13.5&&t<14.27)o.hold.l={k:'bottle',a:0,lvl:1};
   if(t>=14.2)o.hold.r={k:'fan',n:3,s:.85};
   if(t>=14.47)o.hold.l={k:'fan',n:3,s:.85};
   if(t>=14.5){const w=Math.sin(t*14)*.18;o.fanA=w;L=[L[0]+Math.sin(t*14)*8*seg(t,14.6,14.7),L[1]];R=[R[0]-Math.sin(t*14)*8,R[1]]}}}
 p.hands={l:L,r:R};
 // the face
 if(t<2.12){f.eyes='half';f.mouth='flat';f.look=[-.3,.2]}
 else if(t<2.3){f.eyes='wide';f.mouth='o';f.open=.5;f.look=[-.7,-.3];f.brow=1}
 else if(t<3.85){f.mouth='bigGrin';f.open=.3;f.browAng=.5;f.look=[-.7,0]}
 else if(t<4.95){f.mouth='grin';f.look=[-.8,.1]}
 else if(t<7.9){f.mouth='smirk';f.eyes='half';f.look=[-.8,0];if(t>6.55)f.mouth='grin'}
 else if(t<8.45){f.mouth='bigGrin';f.open=.3;f.look=[-.8,0]}
 else if(t<10.85){f.eyes='happy';f.mouth='grin';f.look=[-.2,.5]}
 else if(t<12.36){f.mouth='grin';f.look=[-.6,.3]}
 else if(t<12.6){f.eyes='happy';f.mouth='bigGrin';f.open=.5}
 else if(t<14.05){f.mouth='smirk';f.eyes='half';f.look=[-.7,0]}
 else{f.eyes='happy';f.mouth='bigGrin';f.open=.4;f.turn=0;f.look=[0,.15]}
 return o}

// ---------------- draw the frame ----------------
let tNow=0;
function drawHold(x,q,H,o){if(!q)return;const s=o.p.s/S;
 if(q.k=='bag')chipBag(x,H[0],H[1]-6*s,(q.s||.6)*s,q.a||0,q.open||0);
 else if(q.k=='chip')chip(x,H[0]+6*s,H[1]-4*s,1.1*s,q.a||0);
 else if(q.k=='bill')bill(x,H[0],H[1]-4,-.15,.85);
 else if(q.k=='fan')cashFan(x,H[0],H[1],-.2+(o.fanA||0),(q.s||.85)*s,q.n||3,.7);
 else if(q.k=='wad'){for(let i=0;i<3;i++)bill(x,H[0]+i*3-3,H[1]-4-i*4,.3*i-.3,.72*s)}
 else if(q.k=='stack')cashPile(x,H[0],H[1]+10,7);
 else if(q.k=='wallet')wallet(x,H[0],H[1]-4,.85*s,-.2);
 else if(q.k=='shaker')shaker(x,H[0],H[1],1.05,q.a||0);
 else if(q.k=='bottle'){bottle(x,H[0],H[1],BS*s,q.a||0,q.lvl==null?1:q.lvl);if(q.tag)priceTagOn(x,[H[0]+4,H[1]-BN*BS+6],tNow,1,'$30')}}
function drawPerson(x,o,t,noHold){const h=guy(x,o.p,t);o.h=h;if(!noHold)for(const k of ['l','r'])drawHold(x,o.hold[k],h[k],o);return h}
function boom(x,s,X,Y,sc,k,t,size=54,col='#FFE14D'){if(k<=0)return;x.save();x.translate(X,Y);x.scale(sc,sc);burst(x,0,0,s,k,t,col,size);x.restore()}
// hands are averaged over a few frames so that quick key changes never jump
function SM(fn,t){const o=fn(t);if(!o.p.hands)return o;const L=[...o.p.hands.l],R=[...o.p.hands.r];let n=1;
 for(let i=1;i<4;i++){const q=fn(t-i/30);if(!q.p.hands||Math.abs(q.p.s-o.p.s)>.02||Math.abs(q.p.x-o.p.x)>30)continue;L[0]+=q.p.hands.l[0];L[1]+=q.p.hands.l[1];R[0]+=q.p.hands.r[0];R[1]+=q.p.hands.r[1];n++}
 o.p.hands={l:[L[0]/n,L[1]/n],r:[R[0]/n,R[1]/n]};return o}
const handW=(o,k)=>toW(o.p,o.p.hands[k]);
// things that fly from one hand to another
const RAW={c3:u=>custState(C3,u),c2:u=>custState(C2,u),a:AP,b:BP};
function flight(from,to,ctl,u){return bez(from,ctl,to,u)}
const FLY=(()=>{const hw=(k,tt,side)=>handW(RAW[k](tt),side);const L=[];
 L.push({k:'bag',t0:-.15,t1:CATCH3,a:[290,1300],b:hw('c3',CATCH3,'l'),c:[330,1060],spin:7});
 L.push({k:'wad',t0:4.26,t1:4.6,a:hw('c2',4.26,'r'),b:[CASHW[0],CASHW[1]-14],c:[700,1080],spin:6});
 L.push({k:'bottle',t0:4.8,t1:5.08,a:hw('b',4.8,'r'),b:hw('c2',5.08,'r'),c:[720,1080],spin:-8});
 L.push({k:'wallet',t0:7.64,t1:7.94,a:hw('c3',7.64,'r'),b:[CASHW[0]+4,CASHW[1]-16],c:[640,1060],spin:8});
 L.push({k:'bottle',t0:8.12,t1:8.35,a:hw('b',8.12,'r'),b:hw('c3',8.35,'r'),c:[650,1070],spin:-8});
 return L})();
function drawFlying(x,t){for(const F of FLY){if(t<F.t0||t>=F.t1)continue;const u=(t-F.t0)/(F.t1-F.t0),P=flight(F.a,F.b,F.c,u),a=(u-.5)*F.spin*.4;
 if(F.k=='bag')chipBag(x,P[0],P[1],.5,a*2,0);else if(F.k=='wad'){for(let i=0;i<3;i++)bill(x,P[0]+i*3,P[1]-i*4,a+i*.3,.75)}else if(F.k=='wallet')wallet(x,P[0],P[1],.85,a);else bottle(x,P[0],P[1],BS,a*1.5,1)}}
// money on the counter
const cashN=t=>t>=8.42?0:3+(t>=4.14?3:0)+(t>=4.6?3:0);
const mineN=t=>DEALS.filter((T,i)=>i%2==1&&t>=T+.2).length;
const stackN=t=>t<10.95?0:Math.max(0,6-DEALS.filter(T=>t>=T+.2).length);
function drawWorld(x,t){tNow=t;
 const A=SM(AP,t),B=SM(BP,t),C=CUST.map(c=>SM(u=>custState(c,u),t));
 sky(x,t);mountains(x);valley(x);hill(x);blanket(x);ground(x);
 // bags and bottles left on the blanket
 C.forEach((o,i)=>{const c=o.c;if(o.bagDrop)chipBag(x,c.sitX+18,HILLY-14,.48,1.25,1);if(o.bottleDown)bottle(x,c.sitX-30,HILLY-10,BS*.8*SH/1,1.45,0)});
 const far=C.filter(o=>o.p.y<1500).sort((a,b)=>a.p.y-b.p.y),near=C.filter(o=>o.p.y>=1500).sort((a,b)=>a.p.y-b.p.y);
 for(const o of far){shadowS(x,o.p.x,o.p.y,o.p.s,.8)}
 for(const o of far){if(o.running)motionLines(x,o.p.x-70*o.p.s,o.p.y-150*o.p.s,1,t,.8);drawPerson(x,o,t)}
 // Red's stand
 standBack(x);drawPerson(x,B,t,true);counterFront(x);
 cashPile(x,CASHW[0],CASHW[1],cashN(t));if(t>=7.94&&t<8.42)wallet(x,CASHW[0]+4,CASHW[1]-26,.85,.15);
 crate(x,945,TTOP-6,6);cashPile(x,MINE[0],MINE[1],t<14.15?mineN(t):0);cashPile(x,STACKW[0],STACKW[1],stackN(t));
 priceCard(x,t,0);if(t>=14.05&&t<14.47)cashFan(x,CFAN[0],CFAN[1],-.2,.8,3,.7);
 for(const k of ['l','r'])drawHold(x,B.hold[k],B.h[k],B);   // what Red holds is in front of the counter
 // Purple behind his table, until he walks out
 const behind=A.p.x<370;
 const drawA=()=>{drawPerson(x,A,t,true);};
 if(behind){drawA();tableFront(x);chipBox(x,6);if(!A.hold.r||A.hold.r.k!='shaker')shaker(x,SHK[0],SHK[1],1.05,0);for(const k of ['l','r'])drawHold(x,A.hold[k],A.h[k],A);
  if(A.salt)salt(x,A.h.r[0],A.h.r[1]+40,t,1)}
 else{tableFront(x);chipBox(x,6);shaker(x,SHK[0],SHK[1],1.05,0)}
 // the people in front
 for(const o of near){shadowS(x,o.p.x,o.p.y,o.p.s);if(o.skid>0)dust(x,o.p.x+30,o.p.y-6,1-o.skid,1.1)}
 for(const o of near)drawPerson(x,o,t);
 if(!behind){shadowS(x,A.p.x,FL,S);drawA();for(const k of ['l','r'])drawHold(x,A.hold[k],A.h[k],A)}
 // dust behind the runners
 for(const o of C){if(!o.running)continue;for(let i=0;i<3;i++){const T=JUMP+.25+i*.28+o.c.del,u=(t-T)/.5;if(u>0&&u<1){const q=onPath(o.c,clamp(ramp(T,JUMP+.2+o.c.del,RUN1,.12)));dust(x,q.X-20,q.Y-4,u,q.s)}}}
 drawFlying(x,t);
 effects(x,t,A,B,C)}

function effects(x,t,A,B,C){
 // the hook: everyone is crunching
 if(t<.62)boom(x,'CRUNCH!',505,1010,1.05,Math.min(1,pop(t,-.3,.62)),t);
 // all at once: thirsty
 if(t>=TONGUE&&t<2.3)for(const o of C)if(o.h)bang(x,o.h.head[0]+8,o.h.head[1]-110*o.p.s/S,pop(t,TONGUE,2.3),t+o.c.bo);
 if(t>=WHAT+.02&&t<4.0)boom(x,'WHAT?!',500,1000,1.0,pop(t,WHAT+.02,4.0),t);
 const c3=C[2];
 if(t>=3.85&&t<4.4&&c3.h)boom(x,'HMPH!',c3.h.head[0]-40,c3.h.head[1]-130,.62,pop(t,3.85,4.4),t,54,'#FFFFFF');
 if(c3.h)heat(x,c3.h.head,t,sunK(t));
 if(t>=6.27&&t<6.6&&A.h)boom(x,'FREE!',262,1112,.55,pop(t,6.27,6.6),t,54,'#FFFFFF');
 if(t>=13.58&&t<13.95&&B.h){const k=1-seg(t,13.58,13.95);sparkleS(x,B.h.l[0]-24,B.h.l[1]-58,18*k);sparkleS(x,B.h.l[0]+20,B.h.l[1]-30,11*k)}
 if(t>=12.42&&t<12.75){const k=1-seg(t,12.42,12.75);sparkleS(x,HI5[0],HI5[1]-10,40*k);for(let i=0;i<5;i++){const a=i*TAU/5-.3;sparkleS(x,HI5[0]+Math.cos(a)*(40+60*(1-k)),HI5[1]+Math.sin(a)*(40+60*(1-k)),14*k)}}
 if(t>=4.2&&t<4.6&&A.h)sparkleS(x,A.h.r[0]+2,A.h.r[1]-40,12+4*Math.sin(t*20))}

// ---------------- caption, grade ----------------
const CAPTION=['pov: the smartest business','duo in town (part 7)'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.18)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F35F}',56+w2+16,178+78-2);x.restore()}

// ---------------- camera: one wide shot, a bump on the rush, then a push-in on the duo ----------------
const CK=[[0,[540,1130,1.0]],[13.15,[540,1130,1.0]],[13.75,[742,1272,1.5]],[15.6,[744,1270,1.52]]];
function shakeA(t){let a=0;const hit=(T,A,d)=>{if(t>=T&&t<T+d)a=Math.max(a,A*(1-(t-T)/d))};
 hit(-.01,6,.25);hit(RUN1,6,.25);hit(7.94,3,.15);hit(14.05,3,.15);return a}
const CAM=t=>{const v=kv(t,CK),a=shakeA(t);return {x:v[0]+Math.sin(t*93)*a,y:v[1]+Math.cos(t*71)*a,z:v[2]}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:0,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#87CEEB';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {c3:[...W3A.plants,...W3B.plants],a:[...PW.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
say(0,'hook');
for(const c of CUST){crunchTimes(c.bite,.05,FREEZE).forEach(T=>say(T,'crunch'));crunchTimes(c.bite2,c.bite2,DUR).forEach(T=>say(T,'crunchL'))}
say(CATCH3,'catch');say(.52,'rip');say(.6,'shake');say(FREEZE,'freeze');say(FREEZE+.03,'gulp');say(TONGUE,'bang');say(JUMP,'stampede');
say(FLIP[0],'flip');say(FLIP[0]+.16,'ding');say(RUN1-.03,'skid');say(WHAT,'what');
say(3.9,'pocket');say(4.02,'kaching');say(4.3,'handoff');say(4.45,'chug1');say(4.26,'throw');say(4.6,'kaching2');say(4.8,'toss');say(5.08,'catch2');say(5.2,'chug2');say(5.4,'ahh1');say(6.05,'ahh2');
say(3.85,'hmph');W3A.plants.forEach(T=>say(T,'step3'));W3B.plants.forEach(T=>say(T,'step3b'));say(5.45,'sizzle');say(5.95,'pant');say(6.15,'offer');say(6.32,'shakeno');
say(7.64,'throw');say(7.94,'wallet');say(8.12,'toss');say(8.35,'catch2');say(8.47,'chug3');say(9.2,'ahh3');
for(const c of CUST){say(c.back+RETD+SITD*.6,'sit')}
PW.plants.forEach(T=>say(T,'stepP'));say(8.6,'count');
DEALS.forEach(T=>say(T+.18,'deal'));say(12.44,'clap');say(12.62,'pocketP');say(12.92,'crunchP');say(13.22,'gulpP');say(13.6,'show');
say(14.05,'slap');say(14.1,'trombone');say(14.4,'chugP');say(14.45,'snicker');say(15.32,'loop');
