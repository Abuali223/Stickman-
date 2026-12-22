// ===== "pov: the smartest business duo in town (part 6)" =====
// A snowy park on a sunny winter day. Purple hides behind a snowman and sprays a garden hose on the path down the hill:
// a "SHORTCUT" sign sends people onto the fresh ice, they slip and slide straight to Red's "SKATES" stall at the bottom
// and buy skates. Purple cranks the hose to MAX, the ice spreads under the stall, and a giant customer slides into it:
// the stall skids into a snowbank with Red, Purple laughs, slips on his own ice and lands head first in the snow.
// One wide, mostly static shot; no voices. The gag is already running on frame 1.
const DUR=15.6, CUTS=[0,117,234,351,468];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', S=1.15, FL=1600;
const COL={A:'#8E5BD8',B:'#E5483B',C1:'#3D8EEA',C2:'#F07FB0',C3:'#F29B38'};
// the hill: a flat top on the left, a slope, a flat bottom on the right
const TOPY=1470, BOTY=1600, SX0=290, SX1=560;
const sm=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
const GY=X=>TOPY+(BOTY-TOPY)*sm((X-SX0)/(SX1-SX0));
const GA=X=>{const u=(X-SX0)/(SX1-SX0);if(u<=0||u>=1)return 0;return Math.atan((BOTY-TOPY)*6*u*(1-u)/(SX1-SX0))};
const SMX=110;                         // the snowman
const PX=195;                          // Purple crouches behind it
const SIGNX=430;                       // the SHORTCUT sign at the top of the icy path
const STX0=640, STX1=880, BX=760, BFL=1590;   // the stall and Red behind its counter
const STOP=540;                        // where a sliding customer comes to rest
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
// ---------------- the winter park ----------------
function sky(x,t){const g=x.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#2A90DE');g.addColorStop(1,'#CDEEFC');x.fillStyle=g;x.fillRect(-600,-600,2600,2900);
 const S_=[190,650],gl=x.createRadialGradient(S_[0],S_[1],60,S_[0],S_[1],330);gl.addColorStop(0,'rgba(255,246,180,.85)');gl.addColorStop(1,'rgba(255,246,180,0)');x.fillStyle=gl;x.fillRect(S_[0]-340,S_[1]-340,680,680);
 x.save();x.translate(S_[0],S_[1]);x.rotate(t*.12);x.fillStyle='rgba(255,232,120,.55)';for(let i=0;i<12;i++){x.rotate(TAU/12);x.beginPath();x.moveTo(-16,-102);x.lineTo(16,-102);x.lineTo(0,-170-(i%2)*26);x.closePath();x.fill()}x.restore();
 ell(x,S_[0],S_[1],86,86);fs(x,'#FFD739',6,'#F0A51C');ell(x,S_[0]-20,S_[1]-22,44,40);x.fillStyle='rgba(255,250,200,.55)';x.fill();
 cloud(x,600+t*7,640,.8);cloud(x,960-t*4,470,.6);cloud(x,420+t*3,800,.55)}
function cloud(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);const p=()=>{x.beginPath();x.moveTo(-120,30);x.arc(-80,10,42,Math.PI*.6,Math.PI*1.6);x.arc(-20,-20,60,Math.PI*1.1,Math.PI*1.9);x.arc(55,-4,48,Math.PI*1.3,Math.PI*.15);x.lineTo(-120,30);x.closePath()};
 p();x.fillStyle='#fff';x.fill();x.save();p();x.clip();x.fillStyle='rgba(150,200,235,.35)';x.fillRect(-200,14,400,60);x.restore();x.restore()}
// snowy mountains far away
function mountains(x){const M=[[-200,1400,430,860,'#A3C3E8'],[150,1400,720,740,'#90B4DF'],[540,1400,1060,830,'#A9C8EB'],[860,1400,1440,720,'#96B9E2']];
 for(const [x0,yb,x1,py,c] of M){const mx=(x0+x1)/2;x.beginPath();x.moveTo(x0,yb);x.lineTo(mx,py);x.lineTo(x1,yb);x.closePath();fs(x,c,4,'#7193C0');
  const k=.34,P=(f,g)=>[mx+(f<0?(mx-x0):(x1-mx))*f*k,py+(yb-py)*k*g];
  x.beginPath();x.moveTo(mx,py);for(const [f,g] of [[1,1],[.62,.8],[.3,1.04],[-.05,.82],[-.42,1.02],[-.75,.84],[-1,1]]){const q=P(f,g);x.lineTo(q[0],q[1])}x.closePath();fs(x,'#FFFFFF',4,'#7193C0')}}
function farField(x){x.beginPath();x.moveTo(-300,1430);for(let X=-300;X<=1500;X+=40)x.lineTo(X,1392+Math.sin(X*.006)*20+Math.sin(X*.017)*7);x.lineTo(1500,2300);x.lineTo(-300,2300);x.closePath();fs(x,'#EEF5FD',4,'#BCD2EA')}
function pine(x,X,Y,h){x.save();x.translate(X,Y);rr(x,-9,-26,18,30,3);fs(x,'#7A4E33',4);
 for(let i=0;i<3;i++){const w=h*(.4-.09*i),y0=-22-i*h*.24,y1=y0-h*.4;x.beginPath();x.moveTo(-w,y0);x.lineTo(0,y1);x.lineTo(w,y0);x.closePath();fs(x,'#2E8A5E',4.5,'#1C5A3D');
  const m=y0-(y0-y1)*.46;x.beginPath();x.moveTo(-w*.54,m);x.lineTo(0,y1);x.lineTo(w*.54,m);x.quadraticCurveTo(w*.22,m+8,0,m-4);x.quadraticCurveTo(-w*.22,m+8,-w*.54,m);x.closePath();fs(x,'#FFFFFF',3,'#BCD2EA')}
 x.restore()}
function pines(x){for(const [X,Y,h] of [[-70,1412,250],[300,1398,130],[560,1398,120],[985,1398,250],[1130,1404,210]])pine(x,X,Y,h)}
// the near snow, following the hill
function groundPath(x,x0,x1){x.moveTo(x0,GY(x0));for(let X=x0;X<=x1;X+=8)x.lineTo(X,GY(X));x.lineTo(x1,GY(x1))}
function ground(x){x.beginPath();groundPath(x,-300,1500);x.lineTo(1500,2300);x.lineTo(-300,2300);x.closePath();
 const g=x.createLinearGradient(0,1460,0,2100);g.addColorStop(0,'#FFFFFF');g.addColorStop(1,'#D9E8F7');x.fillStyle=g;x.fill();
 x.fillStyle='rgba(150,185,225,.28)';for(const [X,Y,w] of [[40,1580,100],[300,1720,130],[760,1700,150],[160,1880,120],[1000,1820,110],[600,1960,170],[980,1640,70]]){ell(x,X,Y,w,11);x.fill()}
 x.beginPath();groundPath(x,-300,1500);x.lineWidth=5;x.strokeStyle='#A9C3E0';x.stroke()}
// the ice: a glassy strip along the path, spreading under the stall when Purple turns the hose up
const IX1=t=>lerp(566,960,ease(seg(t,5.2,6.0)));
const ICEX0=SX0-18;
function icePath(x,a,b,d){x.beginPath();x.moveTo(a,GY(a)-1);for(let X=a;X<=b;X+=6)x.lineTo(X,GY(X)-1);for(let X=b;X>=a;X-=6)x.lineTo(X,GY(X)+d)}
function ice(x,t){const a=ICEX0,b=IX1(t);x.save();
 icePath(x,a,b,30);x.closePath();const g=x.createLinearGradient(0,1460,0,1630);g.addColorStop(0,'#E4F7FF');g.addColorStop(1,'#A6DAF5');x.fillStyle=g;x.fill();
 x.save();icePath(x,a,b,30);x.closePath();x.clip();
 x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=4;x.lineCap='round';for(let X=a+20;X<b;X+=62){const y=GY(X);x.beginPath();x.moveTo(X,y+18);x.lineTo(X+16,y+4);x.stroke();x.beginPath();x.moveTo(X+14,y+20);x.lineTo(X+22,y+11);x.stroke()}
 x.fillStyle='rgba(255,255,255,.55)';x.fillRect(a,0,b-a,0);x.restore();
 icePath(x,a,b,30);x.closePath();x.lineWidth=3.5;x.strokeStyle='#6FAED6';x.stroke();
 // glints
 for(let i=0;i<9;i++){const X=a+30+i*((b-a-40)/8),y=GY(X)+6,k=Math.max(0,Math.sin(t*3.2+i*1.9));if(k>.5)sparkle(x,X,y,10*k,.95)}
 // the freezing front races to the right while the ice spreads
 const sp=seg(t,5.2,6.0);if(sp>0&&sp<1){for(let i=0;i<3;i++){const X=b-i*22;sparkle(x,X,GY(X)+8-i*6,16-i*4,.95)}}
 // cracks where the giant lands
 const ck=ease(seg(t,7.22,7.36));if(ck>0){const O=[342,GY(342)+8];x.lineWidth=3;x.strokeStyle='#4F86B4';x.lineJoin='round';
  for(const [dir,n,len] of [[1,4,150],[-1,3,70],[1,3,95]]){x.beginPath();x.moveTo(O[0],O[1]);let X=O[0];for(let i=1;i<=n;i++){X=O[0]+dir*len*ck*i/n;x.lineTo(X,GY(X)+5+((i+n)%2?10:-2)*ck)}x.stroke()}}
 x.restore()}
function sparkle(x,X,Y,r,a=1){x.save();x.globalAlpha=a;x.translate(X,Y);x.beginPath();for(let i=0;i<8;i++){const rr_=i%2?r*.28:r,an=i*Math.PI/4;x.lineTo(Math.cos(an)*rr_,Math.sin(an)*rr_)}x.closePath();fs(x,'#FFFFFF',3);x.restore()}
function shadowS(x,X,Y,s,k=1){ell(x,X+6,Y+3,58*s*k,10*s);x.fillStyle='rgba(90,120,170,.2)';x.fill()}
// ---------------- the snowman Purple hides behind ----------------
function snowman(x,t,wob){x.save();x.translate(SMX,TOPY+4);x.rotate(wob);
 const ball=(X,Y,r)=>{ell(x,X,Y,r,r*.96);x.fillStyle='#FFFFFF';x.fill();x.save();ell(x,X,Y,r,r*.96);x.clip();ell(x,X+r*.42,Y+r*.3,r,r);x.fillStyle='rgba(150,185,225,.34)';x.fill();x.restore();ell(x,X,Y,r,r*.96);fs(x,null,6)};
 ln(x,[-48,-222],[-120,-292],8,INK);ln(x,[-48,-222],[-120,-292],4,'#7A4E33');ln(x,[-98,-270],[-124,-262],6,INK);ln(x,[-98,-270],[-124,-262],2.5,'#7A4E33');
 ball(0,-82,86);ball(2,-210,64);
 for(const y of [-238,-206,-174]){ell(x,6,y,6,6);x.fillStyle=INK;x.fill()}
 ball(4,-314,50);
 // scarf
 rr(x,-46,-276,98,22,10);fs(x,'#3FAE6A',5);x.save();x.translate(-30,-266);x.rotate(.25+Math.sin(t*3)*.04);rr(x,-11,0,22,58,6);fs(x,'#3FAE6A',5);ln(x,[-9,22],[9,22],4,'#F7F3E8');x.restore();
 // face
 ell(x,-10,-326,5.5,6.5);x.fillStyle=INK;x.fill();ell(x,20,-326,5.5,6.5);x.fill();
 x.beginPath();x.moveTo(10,-316);x.lineTo(58,-308);x.lineTo(10,-304);x.closePath();fs(x,'#F28C28',4);
 for(const [X,Y] of [[-14,-298],[-4,-292],[8,-290],[20,-293]]){ell(x,X,Y,3.2,3.2);x.fillStyle=INK;x.fill()}
 // top hat
 ell(x,6,-358,54,10);fs(x,'#2A2530',5);rr(x,-26,-424,64,66,5);fs(x,'#2A2530',5);x.fillStyle='#E5483B';x.fillRect(-26,-378,64,12);x.lineWidth=3;x.strokeStyle=INK;x.strokeRect(-26,-378,64,12);
 x.restore()}
// ---------------- the hose ----------------
function hoseLine(x,A){x.beginPath();x.moveTo(A[0],A[1]);x.bezierCurveTo(A[0]-50,A[1]+50,A[0]-30,TOPY-4,A[0]-110,TOPY-8);x.bezierCurveTo(20,TOPY-2,-60,TOPY-14,-220,TOPY-8);
 x.lineWidth=16;x.strokeStyle=INK;x.lineCap='round';x.stroke();x.lineWidth=9;x.strokeStyle='#3FB24E';x.stroke()}
// a pistol nozzle from the back end A, pointing at angle a; returns the tip
function nozzle(x,A,a,s=1){x.save();x.translate(A[0],A[1]);x.rotate(a);x.scale(s,s);rr(x,-8,-10,46,20,7);fs(x,'#F2C94C',4.5);rr(x,36,-7,18,14,3);fs(x,'#B9C2CE',4);ln(x,[8,9],[2,26],7);ln(x,[8,9],[2,26],3,'#F2C94C');x.restore();
 return [A[0]+Math.cos(a)*54*s,A[1]+Math.sin(a)*54*s]}
function water(x,N,L,w,t,on){if(on<=.01)return;const C=[(N[0]+L[0])/2,Math.min(N[1],L[1])-110-(L[0]-N[0])*.12];
 x.save();x.lineCap='round';x.globalAlpha=Math.min(1,on*1.4);
 x.beginPath();x.moveTo(N[0],N[1]);x.quadraticCurveTo(C[0],C[1],L[0],L[1]);x.lineWidth=w+5;x.strokeStyle='rgba(60,140,210,.55)';x.stroke();x.lineWidth=w;x.strokeStyle='rgba(140,205,250,.95)';x.stroke();x.lineWidth=w*.35;x.strokeStyle='rgba(255,255,255,.95)';x.stroke();
 for(let i=0;i<12;i++){const u=frac(t*2.4+i/12),q=bez(N,C,L,u);ell(x,q[0]+Math.sin(i*7.3)*w*.7,q[1]+Math.cos(i*5.1)*w*.7,w*.22+1,w*.22+1);x.fillStyle='rgba(170,220,255,.95)';x.fill()}
 for(let i=0;i<6;i++){const u=frac(t*3.1+i/6),dx=(i-2.5)*9*u;ell(x,L[0]+dx,L[1]-Math.sin(u*Math.PI)*(18+w)-2,(w*.3+2)*(1-u)+.6,(w*.3+2)*(1-u)+.6);x.fillStyle='rgba(170,220,255,.95)';x.fill()}
 x.restore()}
// ---------------- the sign that sends people onto the ice ----------------
function shortcutSign(x){rr(x,SIGNX-7,1214,14,GY(SIGNX)-1210,4);fs(x,'#8A5A3B',4.5);
 x.save();x.translate(SIGNX+4,1222);x.rotate(.09);x.beginPath();x.moveTo(-112,-31);x.lineTo(84,-31);x.lineTo(120,0);x.lineTo(84,31);x.lineTo(-112,31);x.closePath();fs(x,'#F7E3B5',6);
 txt(x,'SHORTCUT',-12,2,36,'#C22F2A');x.beginPath();x.moveTo(-108,-31);x.quadraticCurveTo(-60,-46,-10,-36);x.quadraticCurveTo(30,-46,80,-31);x.closePath();fs(x,'#FFFFFF',3.5,'#A9C3E0');x.restore()}
// ---------------- Red's stall ----------------
function stallT(t){const sl=seg(t,7.85,8.35),bk=seg(t,8.35,8.62);
 return {dx:90*easeOut(sl)+(t>5.88&&t<6.1?3*Math.sin((t-5.88)*60)*(1-seg(t,5.88,6.1)):0),rot:.085*Math.sin(bk*Math.PI*.5)*(1+.25*Math.sin(bk*Math.PI)),
  bump:t>=7.22&&t<7.5?-14*Math.sin(seg(t,7.22,7.5)*Math.PI):0}}
function stallTf(x,T){x.translate(T.dx,T.bump);x.translate(STX1,BOTY);x.rotate(T.rot);x.translate(-STX1,-BOTY)}
const HANG=[[STX0+40,1084],[STX1-40,1084]];
function stallBack(x,t,T,racks){x.save();stallTf(x,T);
 rr(x,STX0+16,1060,STX1-STX0-32,BOTY-1060,4);fs(x,'#A4724C',5);x.strokeStyle='rgba(60,30,15,.3)';x.lineWidth=4;x.beginPath();for(let X=STX0+60;X<STX1-20;X+=46){x.moveTo(X,1064);x.lineTo(X,BOTY-4)}x.stroke();
 ln(x,[STX0+24,1076],[STX1-24,1076],6,'#6B4226');
 racks.forEach((on,i)=>{if(on){const [X,Y]=HANG[i];skatePair(x,X,Y,0,t+i,.85)}});
 for(const X of [STX0+8,STX1-26]){rr(x,X,1036,18,BOTY-1036,4);fs(x,'#8A5A3B',4.5)}
 // roof with snow on it
 x.beginPath();x.moveTo(STX0-26,1064);x.lineTo(STX1+26,1064);x.lineTo(STX1+4,1012);x.lineTo(STX0-4,1012);x.closePath();fs(x,'#C0563F',5.5);
 x.beginPath();x.moveTo(STX0-8,1014);x.quadraticCurveTo(STX0+60,990,STX0+130,1004);x.quadraticCurveTo(STX1-60,986,STX1+8,1014);x.closePath();fs(x,'#FFFFFF',4,'#A9C3E0');
 // the sign
 rr(x,STX0+16,894,STX1-STX0-32,98,14);fs(x,'#FFF8EC',6.5);txt(x,'SKATES',(STX0+STX1)/2,946,60,INK);
 x.beginPath();x.moveTo(STX0+22,898);x.quadraticCurveTo(STX0+90,878,STX0+150,892);x.quadraticCurveTo(STX1-70,876,STX1-22,898);x.closePath();fs(x,'#FFFFFF',3.5,'#A9C3E0');
 x.restore()}
function counterFront(x,T){x.save();stallTf(x,T);rr(x,STX0,1378,STX1-STX0,BOTY-1378,4);fs(x,'#B87644',6);x.strokeStyle='rgba(60,30,15,.35)';x.lineWidth=4;x.beginPath();for(let X=STX0+52;X<STX1;X+=52){x.moveTo(X,1382);x.lineTo(X,BOTY-4)}x.stroke();
 rr(x,STX0-12,1356,STX1-STX0+24,26,6);fs(x,'#D79B62',6);x.restore()}
// price tag on the left post, facing the hill: $5, then $10
function priceTag(x,t,T){const flip=seg(t,4.42,4.62),sq=Math.abs(Math.cos(flip*Math.PI)),lab=flip<.5?'$5':'$10';
 const sw=t>=7.85&&t<9.2?Math.sin((t-7.85)*14)*.5*(1-seg(t,7.85,9.2)):Math.sin(t*2)*.04;
 x.save();stallTf(x,T);const N=[STX1-17,1252];ell(x,N[0],N[1],4,4);x.fillStyle=INK;x.fill();x.translate(N[0],N[1]);x.rotate(sw);
 ln(x,[0,0],[-14,22],3);ln(x,[0,0],[14,22],3);x.scale(1,Math.max(.08,sq));rr(x,-42,20,84,50,8);fs(x,'#FFF3C4',5);txt(x,lab,0,46,34,'#C22F2A');x.restore()}
function bill(x,X,Y,a,s=1){x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);rr(x,-30,-15,60,30,4);fs(x,'#7CC576',3.5);ell(x,0,0,9,9);fs(x,'#5FA85A',2.5);txt(x,'$',0,1,15,INK);x.restore()}
function cashFan(x,X,Y,a,s,n=4,spread=1){for(let i=0;i<n;i++)bill(x,X,Y-8,a-.5*spread+i*(spread/(n-1||1)),s)}
const CASHP=[830,1348];
function cashPile(x,n,T){x.save();stallTf(x,T);for(let i=0;i<n;i++)bill(x,CASHP[0]+(i%2?8:-6),CASHP[1]-4-i*5,(i%2?.12:-.1),1);x.restore()}
// ---------------- skates ----------------
// one skate: X,Y = the middle of the blade's bottom; dir 1 = toe to the right
function skate(x,X,Y,a,s=1,dir=1,col='#FFFFFF'){x.save();x.translate(X,Y);x.rotate(a);x.scale(dir*s,s);
 rr(x,-27,-4,56,7,3.5);fs(x,'#D6DDE6',3.5);ln(x,[-14,-4],[-14,-12],4);ln(x,[14,-4],[14,-12],4);
 x.beginPath();x.moveTo(-22,-11);x.lineTo(22,-11);x.quadraticCurveTo(31,-13,26,-22);x.lineTo(4,-27);x.lineTo(0,-48);x.lineTo(-22,-48);x.closePath();fs(x,col,4.5);
 ln(x,[-8,-32],[4,-31],2.6);ln(x,[-8,-40],[1,-39],2.6);x.restore()}
// a pair hanging by the laces from H
function skatePair(x,X,Y,a,t,s=1){const sw=Math.sin(t*2.6)*.06+a;x.save();x.translate(X,Y);x.rotate(sw);
 ln(x,[0,0],[-14,26*s],2.6);ln(x,[0,0],[14,26*s],2.6);skate(x,-15*s,74*s,.12,s,-1);skate(x,15*s,78*s,-.1,s,1);x.restore()}
// ---------------- the snowbank on the right ----------------
function bankSub(x){x.moveTo(935,BOTY+2);x.bezierCurveTo(958,1470,1000,1380,1060,1374);x.bezierCurveTo(1130,1368,1190,1440,1250,BOTY+2);x.closePath()}
function bankPath(x){x.beginPath();bankSub(x)}
function snowbank(x){bankPath(x);x.fillStyle='#FFFFFF';x.fill();x.save();bankPath(x);x.clip();ell(x,1120,1520,150,120);x.fillStyle='rgba(150,185,225,.33)';x.fill();x.restore();bankPath(x);fs(x,null,5.5,'#8FB0D6')}
// ---------------- little effects ----------------
function snowPuff(x,X,Y,u,s=1){if(u<=0||u>=1)return;x.save();x.globalAlpha=Math.min(1,(1-u)*1.3);const r=(16+34*ease(u))*s;
 for(const [dx,dy,k] of [[0,0,1],[-r*.9,r*.25,.72],[r*.9,r*.3,.76],[-r*.3,-r*.5,.6],[r*.45,-r*.45,.55]]){ell(x,X+dx*(1+u*.4),Y+dy-u*18*s,r*k,r*k*.85);fs(x,'#FFFFFF',3.5,'#A9C3E0')}x.restore()}
function chips(x,X,Y,u,s=1,dir=1){if(u<=0||u>=1)return;x.save();x.globalAlpha=1-u;for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.32*dir,v=(120+60*hash(i))*s;ell(x,X+Math.cos(a)*v*u+dir*30*u,Y+Math.sin(a)*v*u+260*u*u,5,4);fs(x,'#E4F7FF',2.5,'#6FAED6')}x.restore()}
function dizzy(x,H,t,k=1){if(k<=0)return;for(let i=0;i<3;i++){const a=t*6+i*TAU/3;const X=H[0]+Math.cos(a)*70,Y=H[1]-80+Math.sin(a)*16;x.save();x.globalAlpha=k;x.translate(X,Y);x.rotate(t*4);x.beginPath();for(let j=0;j<10;j++){const r=j%2?6:15,b=j*Math.PI/5;x.lineTo(Math.cos(b)*r,Math.sin(b)*r)}x.closePath();fs(x,'#FFD23F',3.5);x.restore()}}
function note(x,X,Y,a,k=1){if(k<=0)return;x.save();x.globalAlpha=k;x.translate(X,Y);x.rotate(a);ell(x,0,0,9,7,-.4);x.fillStyle=INK;x.fill();ln(x,[8,-2],[8,-36],4);x.beginPath();x.moveTo(8,-36);x.quadraticCurveTo(22,-30,20,-16);x.lineWidth=4;x.strokeStyle=INK;x.stroke();x.restore()}
function motionLines(x,X,Y,dir,t,k=1){if(k<=0)return;x.save();x.globalAlpha=.7*k;for(let i=0;i<3;i++){const y=Y+i*30-30,X0=X-dir*(30+((t*800+i*37)%40));ln(x,[X0,y],[X0-dir*110,y],7,'#FFFFFF');ln(x,[X0,y],[X0-dir*110,y],2.5,'#8FB0D6')}x.restore()}
// ---------------- the people ----------------
const rig=(X,Y,s,w)=>[(w[0]-X)/s,(w[1]-Y)/s];          // world point -> rig coords of someone standing at X with ground Y
const BLINKS=[1.3,3.9,5.6,8.3,9.9,12.9,14.8];
const G=18*S;
const headW=p=>{const dy=(p.dy||0)+(p.bob||0),hc=rot([0,-328+dy+(p.headDY||0)],[0,-150+dy],p.lean||0);return [p.x+hc[0]*p.s,p.y+hc[1]*p.s]};
const hipW=p=>{const dy=(p.dy||0)+(p.bob||0);return [p.x,p.y+(-150+dy)*p.s]};
// a hand placed relative to its shoulder (rig coords), so it follows lean and crouch
function armRel(p,side,off){const dy=(p.dy||0)+(p.bob||0),sh=rot([side*31,-250+dy],[0,-150+dy],p.lean||0);return [sh[0]+off[0],sh[1]+off[1]]}
function walkHands(p,w){const sw=w.sw||0,d=(p.dy||0)+(p.bob||0);p.hands={l:[-50-sw*14,-126+d],r:[50+sw*14,-126+d]}}
function standPose(p,X,lift=0){p.noSkate=false;p.x=X;p.y=GY(X)-lift;p.dy=0;p.lean=0;p.kneeUp=false;const g=18*p.s;p.feet={l:[X-g,GY(X-g)-lift],r:[X+g,GY(X+g)-lift]};p.hands={l:[-50,-124],r:[50,-124]};return p}
function mixPose(A,B,k){const p=Object.assign({},A);p.x=lerp(A.x,B.x,k);p.y=lerp(A.y,B.y,k);p.dy=lerp(A.dy||0,B.dy||0,k);p.lean=lerp(A.lean||0,B.lean||0,k);
 p.feet={l:mixA(A.feet.l,B.feet.l,k),r:mixA(A.feet.r,B.feet.r,k)};p.hands={l:mixA(A.hands.l,B.hands.l,k),r:mixA(A.hands.r,B.hands.r,k)};p.kneeUp=k<.5?A.kneeUp:B.kneeUp;p.kneeDir=k<.5?A.kneeDir:B.kneeDir;return p}
const clone=p=>Object.assign({},p,{f:p.f});
// sitting on the ice, legs forward down the slope, arms up
function sitPose(p,X,t,o={}){p.noSkate=true;const a=GA(X);p.x=X;p.y=GY(X);p.dy=128;p.lean=(o.back==null?-.32:o.back)+a;p.kneeUp=true;
 const H=hipW(p),L=(o.L||160)*p.s,d=[Math.cos(a+.05),Math.sin(a+.05)],L2=L-(o.bend||30)*p.s;
 const f1=[H[0]+d[0]*L,H[1]+d[1]*L-6*p.s],f2=[H[0]+d[0]*L2,H[1]+d[1]*L2-28*p.s];
 for(const f of [f1,f2])f[1]=Math.min(f[1],GY(f[0])-5);
 p.feet={l:f2,r:f1};const w=o.wave==null?Math.sin(t*13)*22:o.wave;p.hands={l:armRel(p,-1,o.hl||[-34,-74+w]),r:armRel(p,1,o.hr||[30,-84-w])};return p}
// the feet go: u 0 (standing on the ice) .. 1 (sitting on it)
function airPose(p,X,u,t,a1){p.noSkate=true;p.x=X;p.y=GY(X);const up=Math.sin(Math.PI*Math.min(1,u*1.05));
 p.dy=lerp(0,128,u*u)-70*up;p.lean=u<.45?lerp(0,-.8,ease(u/.45)):lerp(-.8,-.32+a1,ease((u-.45)/.55));p.kneeUp=true;
 const H=hipW(p),L=160*p.s,th=u<.35?lerp(Math.PI/2,-.45,ease(u/.35)):lerp(-.45,a1+.05,ease((u-.35)/.65));
 const f1=[H[0]+Math.cos(th)*L,H[1]+Math.sin(th)*L],f2=[H[0]+Math.cos(th+.3)*(L-26*p.s),H[1]+Math.sin(th+.3)*(L-26*p.s)];
 for(const f of [f1,f2])f[1]=Math.min(f[1],GY(f[0])-5);
 p.feet={l:f2,r:f1};const w=Math.sin(t*14)*30;p.hands={l:armRel(p,-1,[-62,-66+w]),r:armRel(p,1,[56,-90-w])};return p}
// skating away: crouched, one foot pushing back at a time, one hand behind the back
function skatePose(p,X,t,dir=1,k=1,drop=0){p.noSkate=true;p.x=X;p.y=GY(X)-11+drop;p.dy=70*k;p.lean=dir*.6*k;p.kneeDir=dir;p.kneeUp=false;
 const ph=t*8,foot=i=>{const b=(1-Math.cos(ph+i*Math.PI))/2,fx=X+dir*(14-92*b*k);return [fx,GY(fx)-11+drop-22*b*b*k]};
 const f0=foot(0),f1=foot(1);p.feet=dir>0?{l:f0,r:f1}:{l:f1,r:f0};const sw=Math.sin(ph)*26*k;
 const back=armRel(p,-dir,[-dir*30,66]),front=armRel(p,dir,[dir*(24+sw),58]);p.hands=dir>0?{l:back,r:front}:{l:front,r:back};return p}
// arms flung out, wobbling on the ice
function wobble(p,t,k){p.lean=(p.lean||0)+Math.sin(t*15)*.13*k;const w=Math.sin(t*15)*20;p.hands={l:armRel(p,-1,[-88,-8+w]),r:armRel(p,1,[88,-14-w])}}
// windmilling arms and running feet on the spot
function scramble(p,X,t,k){standPose(p,X);p.noSkate=true;p.lean=Math.sin(t*11)*.22*k-.05;const ph=t*16;
 for(const [s_,i] of [['l',0],['r',1]]){const b=Math.sin(ph+i*Math.PI);const fx=X+b*34;p.feet[s_]=[fx,GY(fx)-Math.max(0,b)*26]}
 const a=t*15;p.hands={l:armRel(p,-1,[Math.cos(a)*70,Math.sin(a)*70-40]),r:armRel(p,1,[Math.cos(a+2.2)*70,Math.sin(a+2.2)*70-40])};return p}
const PAYW=[652,1336];                   // where money and skates change hands, over the corner of the counter
const SKP=[640,1590];                    // the pair of skates that lands in the snow by the giant
// ---- customers: slip at the top, slide to the stall, buy skates, skate away ----
const C1={id:'c1',col:COL.C1,cap:'#FFD23F',scarf:['#2D5DA8','#F7F3E8'],bo:0,
 slip:[-.14,.26,384,420],slide:1.16,up:[1.3,1.58],pay:1.62,take:1.86,pop:1.98,go:[2.02,2.9]};
const C2={id:'c2',col:COL.C2,cap:'#3FC1C9',scarf:['#FFFFFF','#F07FB0'],bo:.3,W:walker({x0:-150,x1:280,t0:2.45,t1:3.4,n:5,y:TOPY,lift:34,bob:7}),
 read:[3.4,3.62],step:[3.62,3.8],scr:[3.8,4.2],slip:[4.2,4.42,326,366],slide:5.1,up:[5.14,5.42],pay:5.44,take:5.62,pop:5.74,go:[5.78,6.7]};
function custState(c,t){const f={eyes:'dot',mouth:'smile',turn:.5,look:[.5,0],blink:blinkAt(t,BLINKS.map(v=>v+c.bo))};
 let p={id:c.id,x:-400,y:TOPY,s:S,col:c.col,f,turn:.5,acc:'beanie',capCol:c.cap,scarf:c.scarf};const o={p,hold:{},skates:false,c};
 const [s0,s1,sx0,sx1]=c.slip;
 if(c.W&&t<c.read[0]){const w=c.W.at(t);p.x=w.cx;p.y=TOPY;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);f.mouth='smile';o.vis=t>=c.W.t0-.01;return o}
 if(c.read&&t<c.step[0]){standPose(p,280);f.look=[.7,-.7];f.mouth=t>c.read[0]+.1?'o':'smile';f.open=.15;f.brow=.6;return o}
 if(c.step&&t<c.step[1]){const u=ease(seg(t,c.step[0],c.step[1]));standPose(p,lerp(280,306,u));p.feet.l=[280-G,GY(280-G)];p.feet.r=[lerp(280+G,332,u),GY(lerp(280+G,332,u))-Math.sin(u*Math.PI)*20];f.mouth='smile';f.look=[.5,.2];return o}
 if(c.scr&&t<c.scr[1]){const k=seg(t,c.scr[0],c.scr[0]+.12);scramble(p,lerp(306,326,seg(t,c.scr[0],c.scr[1])),t,k);f.eyes='wide';f.mouth='o';f.open=.6;f.brow=1;return o}
 if(t<s1){const u=clamp((t-s0)/(s1-s0));airPose(p,lerp(sx0,sx1,u),u,t,GA(sx1));f.eyes='wide';f.mouth='o';f.open=.8;f.brow=1.2;f.look=[-.2,-.4];o.air=true;return o}
 if(t<c.slide){const u=seg(t,s1,c.slide),X=lerp(sx1,STOP,1-Math.pow(1-u,2.2)*(1-u*.25)-(u<1?0:0));sitPose(p,X,t);
  const near=seg(t,c.slide-.4,c.slide);f.eyes=t<s1+.07?'squeeze':(near>.5?'dot':'wide');f.mouth='o';f.open=lerp(.6,.2,near);f.brow=lerp(1,.4,near);f.look=[lerp(-.3,.7,near),0];o.sliding=1-near;return o}
 const sit=sitPose(clone(p),STOP,t,{wave:0,back:-.22,hl:[-20,30],hr:[26,24]});
 if(t<c.up[0]){Object.assign(p,sit);f.look=[.7,-.1];f.mouth=t>c.slide+.08?'grin':'o';f.brow=.6;return o}
 const st=standPose(clone(p),STOP);
 if(t<c.up[1]){Object.assign(p,mixPose(sit,st,ease(seg(t,c.up[0],c.up[1]))));f.look=[.7,-.2];f.mouth='grin';return o}
 if(t<c.go[0]){const sk=t>=c.pop;Object.assign(p,standPose(p,STOP,sk?11:0));f.look=[.6,-.1];f.mouth='grin';
  const PR=rig(STOP,GY(STOP),S,PAYW);
  if(t<c.pay+.14){const k=ease(seg(t,c.pay-.2,c.pay));p.hands.r=mixA([50,-124],PR,k);if(t<c.pay+.08)o.hold.r={k:'bill',a:-.3}}
  else if(t<c.pop){const k=ease(seg(t,c.take-.18,c.take));p.hands.r=mixA(mixA(PR,[50,-124],ease(seg(t,c.pay+.14,c.pay+.3))),[PR[0]-4,PR[1]+6],k);if(t>=c.take)o.hold.r={k:'pair'}}
  else{p.hands.r=mixA([PR[0]-4,PR[1]+6],[50,-124],ease(seg(t,c.pop,c.pop+.1)))}
  o.skates=sk;if(sk){f.eyes='happy';f.blush=true}return o}
 // skate off to the right
 const u=seg(t,c.go[0],c.go[1]),X=STOP+(1290-STOP)*Math.pow(u,1.6),k=ease(seg(t,c.go[0],c.go[0]+.22));
 Object.assign(p,mixPose(standPose(clone(p),STOP,11),skatePose(clone(p),X,t,1,1,140*Math.pow(u,.8)),k));p.x=X;p.noSkate=true;
 o.skates=true;f.eyes='happy';f.mouth='grin';f.blush=true;f.look=[.6,0];o.vis=X<1260;return o}
// the beanie that flies off the first customer's head on frame 1 and lands back on it
function beanieAt(x,X,Y,a,col){x.save();x.translate(X,Y);x.rotate(a);x.scale(S,S);x.beginPath();x.moveTo(-61,-24);x.bezierCurveTo(-60,-106,60,-106,61,-24);x.closePath();fs(x,col,5);
 for(const q of [-30,0,30])ln(x,[q,-42],[q*.75,-82],3,'rgba(35,27,34,.3)');rr(x,-64,-38,128,22,10);fs(x,'#F7F3E8',5);ell(x,0,-96,15,15);fs(x,'#FFFFFF',4.5);x.restore()}
let BEANIE_END=null;
function c1Beanie(x,t,o){const L=1.24;if(t>=L)return false;
 if(!BEANIE_END){const q=custState(C1,L).p;BEANIE_END={h:headW(q),a:(q.lean||0)}}
 const P0=[384,1036],C=[470,700],P1=BEANIE_END.h,u=clamp(t/L),uu=u<.3?u/.3*.42:.42+(u-.3)/.7*.58,q=bez(P0,C,P1,uu);
 beanieAt(x,q[0],q[1],lerp(-.9,BEANIE_END.a,ease(u))+Math.sin(u*9)*.3*(1-u),C1.cap);return true}
// ---- the giant: walks in, steps on the ice, BOOM, slides into the stall ----
const C3={id:'c3',col:COL.C3,s:1.42,W:walker({x0:-280,x1:276,t0:5.4,t1:6.7,n:4,y:TOPY,lift:26,bob:10,g:21,s:1.42}),
 edge:[6.7,7.0],slip:[7.0,7.22,320,342],hit:7.85,stop:8.35,poke:10.0,wake:11.4,up:[11.72,12.02],pick:[12.04,12.26],look:[12.3,12.55],pop:12.62,go:[12.72,13.75]};
const BIGX=560;
function bigState(t){const c=C3,f={eyes:'dot',mouth:'smile',turn:.5,look:[.5,0],blink:blinkAt(t,BLINKS.map(v=>v+.6)),brow:-.2};
 const p={id:'c3',x:-400,y:TOPY,s:c.s,col:c.col,f,turn:.5,puff:1,acc:'beanie',capCol:'#4A4E69',scarf:['#2E8A5E','#F7F3E8']};const o={p,hold:{},skates:false,big:true};
 if(t<c.W.t1){const w=c.W.at(t);p.x=w.cx;p.y=TOPY;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;walkHands(p,w);o.vis=t>c.W.t0-.01;f.mouth='smile';return o}
 if(t<c.edge[1]){const u=ease(seg(t,c.edge[0],c.edge[0]+.16));standPose(p,lerp(276,300,u));p.feet.l=[276-21*1.42,GY(276-21*1.42)];p.feet.r=[lerp(276+21*1.42,350,u),GY(lerp(276+21*1.42,350,u))-Math.sin(u*Math.PI)*24];wobble(p,t,seg(t,c.edge[0]+.1,c.edge[0]+.22));f.eyes='wide';f.mouth='o';f.open=.2;f.sweat=seg(t,6.8,6.9);f.brow=1;return o}
 const [s0,s1,sx0,sx1]=c.slip;
 if(t<s1){const u=clamp((t-s0)/(s1-s0));airPose(p,lerp(sx0,sx1,u),u,t,GA(sx1));f.eyes='wide';f.mouth='o';f.open=1;f.brow=1.3;o.air=true;return o}
 if(t<c.hit){const u=seg(t,s1,c.hit),X=lerp(sx1,427,u*u*.6+u*.4);sitPose(p,X,t,{L:150});f.eyes=t<s1+.1?'squeeze':'wide';f.mouth='o';f.open=.9;f.brow=1.2;o.sliding=1;return o}
 if(t<c.stop){const u=seg(t,c.hit,c.stop),X=lerp(427,BIGX,easeOut(u));sitPose(p,X,t,{L:150,wave:0,hl:[-40,-40],hr:[40,-50]});f.eyes='squeeze';f.mouth='o';f.open=.6;o.sliding=.6;return o}
 const sitA=sitPose(clone(p),BIGX,t,{L:150,wave:0,hl:[-40,-40],hr:[40,-50]}),sitB=sitPose(clone(p),BIGX,t,{L:118,bend:44,back:-.12,wave:0,hl:[-22,36],hr:[30,40]});
 if(t<c.up[0]){Object.assign(p,mixPose(sitA,sitB,ease(seg(t,c.stop,c.stop+.25))));
  if(t<c.wake){f.eyes='spiral';f.mouth='wavy';o.dizzy=seg(t,c.stop+.05,c.stop+.25)*(1-seg(t,c.wake-.2,c.wake))}
  else{p.tilt=Math.sin((t-c.wake)*30)*.16*(1-seg(t,c.wake,c.wake+.3));f.eyes=t<c.wake+.3?'squeeze':'dot';f.mouth='flat'}
  const pk=seg2(t,c.poke,c.poke+.06,c.poke+.12,c.poke+.4);if(pk>0){p.lean+=.28*pk;f.eyes='wide';f.mouth='o';f.open=.5}
  return o}
 const st=standPose(clone(p),BIGX);
 if(t<c.up[1]){Object.assign(p,mixPose(sitB,st,ease(seg(t,c.up[0],c.up[1]))));f.mouth='flat';return o}
 if(t<c.go[0]){const sk=t>=c.pop;Object.assign(p,standPose(p,BIGX,sk?11:0));
  const bend=seg2(t,c.pick[0],c.pick[0]+.12,c.pick[1]-.02,c.pick[1]+.12);p.lean=.6*ease(bend);p.dy=50*ease(bend);
  const SR=rig(BIGX,GY(BIGX),c.s,[SKP[0]-6,SKP[1]-64]);p.hands.r=mixA(mixA(mixA([50,-124],SR,ease(seg(t,c.pick[0],c.pick[0]+.12))),armRel(p,1,[60,10]),ease(seg(t,c.pick[1],c.pick[1]+.12))),[50,-124],ease(seg(t,c.pop-.04,c.go[0])));
  if(t>=c.pick[1]-.02&&!sk)o.hold.r={k:'pair'};
  f.look=t<c.look[0]?[.6,.3]:[0,0];f.turn=t<c.look[0]?.5:.05;f.mouth=t<c.look[0]+.1?'flat':'grin';if(t>=c.look[0]+.1){f.eyes='happy';f.blush=true}
  o.skates=sk;return o}
 const u=seg(t,c.go[0],c.go[1]),X=BIGX+(-300-BIGX)*Math.pow(u,1.5),k=ease(seg(t,c.go[0],c.go[0]+.22));
 Object.assign(p,mixPose(standPose(clone(p),BIGX,11),skatePose(clone(p),X,t,-1,.7,100*Math.pow(u,.8)),k));p.x=X;p.noSkate=true;p.turn=-.5;f.turn=-.5;f.look=[-.6,0];
 o.skates=true;f.eyes='happy';f.mouth='grin';f.blush=true;o.vis=X>-280;return o}
// ---- Purple: crouched behind the snowman with the hose ----
const PUR={duck1:[2.45,3.45],max:[4.98,5.5],duck2:[5.4,6.7],drop:8.4,laugh:[8.62,9.25],W:walker({x0:226,x1:286,t0:9.22,t1:9.52,n:2,y:TOPY,lift:26}),
 slip:[9.52,9.7,286,302],hit:10.0,fly:[10.0,10.68]};
const LEGS=[962,1318];                  // where Purple ends up, legs sticking out of the snowbank
let FLY0=null;
function AP(t){const f={eyes:'dot',mouth:'smirk',turn:.3,look:[.6,.25],blink:blinkAt(t,BLINKS.map(v=>v+.4))};
 const p={id:'a',x:PX,y:TOPY,s:S,col:COL.A,f,turn:.3,scarf:['#FFD23F','#8E5BD8']};const o={p,hold:{},spray:0,maxK:0};
 o.maxK=ease(seg(t,5.05,5.35));
 if(t<PUR.drop){standPose(p,PX);let dy=70,X=PX;
  const d0=t<.6?1-seg(t,.32,.58):0,d1=seg2(t,2.45,2.7,4.06,4.3),d2=seg2(t,5.42,5.62,6.55,6.75);dy+=58*ease(d1)+34*ease(d2)+58*ease(d0);X-=46*ease(d1)+18*ease(d2)+46*ease(d0);
  const jolt=t>=7.22&&t<7.42?-16*Math.sin(seg(t,7.22,7.42)*Math.PI):0;
  p.x=X;p.y=TOPY;p.dy=dy+jolt;p.feet={l:[PX-40,TOPY],r:[PX+22,TOPY]};p.kneeDir=1;
  // both hands on the nozzle, aimed down the path; hidden behind his back while someone walks past
  const aimL=armRel(p,-1,[44,62]),aimR=armRel(p,1,[50,52]),hideL=armRel(p,-1,[-40,74]),hideR=armRel(p,1,[-38,78]);
  const hk=ease(d1);p.hands={l:mixA(aimL,hideL,hk),r:mixA(aimR,hideR,hk)};
  o.spray=1-seg(t,2.48,2.62)+seg(t,4.14,4.3);if(t>=2.62&&t<4.14)o.spray=0;o.nozzle=hk<.5;
  // thumbs up to Red after the first sale
  const th=seg2(t,1.95,2.08,2.32,2.45);if(th>0){p.hands.l=mixA(p.hands.l,armRel(p,-1,[-26,-74]),ease(th));if(th>.6)p.finger={l:-Math.PI/2}}
  // twist the nozzle up to MAX
  const mx=seg(t,PUR.max[0],PUR.max[1]);if(mx>0&&mx<1){p.hands.r=[p.hands.r[0]+Math.sin(mx*Math.PI*3)*8,p.hands.r[1]-Math.sin(mx*Math.PI)*10]}
  if(t>=1.75&&t<2.25){f.eyes='happy';f.mouth='smirk';p.dy+=Math.sin(t*40)*3}
  if(d0>.3){f.eyes='happy';f.mouth='grin';f.look=[.6,-.3]}
  else if(d1>.2){f.look=[.3,-.9];f.mouth='pucker';f.eyes='dot';o.notes=d1}
  else if(t>=4.2&&t<4.9){f.mouth='grin'}
  else if(t>=PUR.max[0]-.05&&t<5.45){f.eyes='half';f.mouth='bigGrin';f.open=.2;f.browAng=.7}
  else if(d2>.2){f.eyes='wide';f.mouth='o';f.open=.1;f.sweat=d2;f.look=[-.2,-.3]}
  else if(t>=6.75&&t<7.85){f.eyes='wide';f.mouth=t<7.22?'o':'o';f.open=t<7.22?.15:.6;f.look=[.6,.3];if(t>=7.22&&t<7.32)f.eyes='squeeze'}
  else if(t>=7.85){f.eyes='wide';f.mouth='o';f.open=.9;f.look=[.7,.1]}
  return o}
 // drops the hose, stands up laughing
 if(t<PUR.W.t0){const u=ease(seg(t,PUR.drop,PUR.drop+.22)),X=lerp(PX,226,u);standPose(p,X);p.dy=70*(1-u);const hop=Math.sin(u*Math.PI)*18;p.feet={l:[lerp(PX-40,226-21,u),TOPY-hop],r:[lerp(PX+22,226+21,u),TOPY-hop]};
  const L=seg(t,PUR.laugh[0],PUR.laugh[0]+.1);p.lean=Math.sin(t*16)*.05*L-.06*L;p.dy+=Math.abs(Math.sin(t*16))*-4*L;
  p.hands={l:mixA(armRel(p,-1,[44,62]),armRel(p,-1,[16,66]),L),r:mixA(armRel(p,1,[50,52]),armRel(p,1,[104,-28]),L)};if(L>.6)p.finger={r:-.15};
  f.eyes=t<PUR.laugh[0]?'wide':'happy';f.mouth=t<PUR.laugh[0]?'o':'bigGrin';f.open=t<PUR.laugh[0]?.4:.7+.3*Math.sin(t*16);f.brow=.4;o.front=u>.4;return o}
 if(t<PUR.W.t1){const w=PUR.W.at(t);p.x=w.cx;p.y=TOPY;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=1;walkHands(p,w);p.hands.r=armRel(p,1,[96,-24]);p.finger={r:-.15};p.hands.l=armRel(p,-1,[16,66]);
  f.eyes='happy';f.mouth='bigGrin';f.open=.7+.3*Math.sin(t*16);o.front=true;return o}
 const [s0,s1,sx0,sx1]=PUR.slip;o.front=true;
 if(t<s1){const u=clamp((t-s0)/(s1-s0));airPose(p,lerp(sx0,sx1,u),u,t,GA(sx1));f.eyes='wide';f.mouth='o';f.open=.9;f.brow=1.3;o.air=true;return o}
 if(t<PUR.hit){const u=seg(t,s1,PUR.hit),X=lerp(sx1,340,u*u*.5+u*.5);sitPose(p,X,t);f.eyes='wide';f.mouth='o';f.open=.7;f.brow=1.1;o.sliding=1;return o}
 if(t<PUR.fly[1]){const u=seg(t,PUR.fly[0],PUR.fly[1]);
  if(!FLY0){const q=sitPose(clone(p),340,PUR.hit);FLY0={h:hipW(q),a:q.lean}}
  const H=bez(FLY0.h,[690,640],[LEGS[0],LEGS[1]],u),th=lerp(FLY0.a,Math.PI*3,ease(u)*.9+u*.1);
  p.x=H[0];p.y=H[1]+150*S;p.dy=0;p.lean=th;p.kneeUp=false;p.noSkate=true;
  p.feet={l:rot([H[0]-13*S,H[1]+158*S],H,th),r:rot([H[0]+13*S,H[1]+150*S],H,th)};
  const w=Math.sin(t*24)*20;p.hands={l:armRel(p,-1,rot([-50,-80+w],[0,0],th)),r:armRel(p,1,rot([50,-90-w],[0,0],th))};
  f.eyes='wide';f.mouth='o';f.open=1;f.brow=1.4;o.flying=u;return o}
 o.legsOut=true;o.vis=false;return o}
// ---- Red behind the counter ----
const SALES=[{pay:C1.pay,take:C1.take},{pay:C2.pay,take:C2.take}];
function BP(t){const T=stallT(t),f={eyes:'dot',mouth:'grin',turn:-.3,look:[-.5,.1],blink:blinkAt(t,BLINKS.map(v=>v+.9))};
 const p={id:'b',x:BX+T.dx,y:BFL+T.bump,s:S,col:COL.B,f,turn:-.3,scarf:['#2E8A5E','#F7F3E8']};const o={p,hold:{},T};
 p.feet={l:[p.x-G,p.y],r:[p.x+G,p.y]};p.lean=T.rot*.6;p.noSkate=t>=7.84&&t<8.66;
 const SHOW=[-88,-286],REST=[52,-206],PILE=rig(BX,BFL,S,[CASHP[0],CASHP[1]-8]),PR=rig(BX,BFL,S,[PAYW[0]+6,PAYW[1]-4]),LOW=[-30,-150];
 let L=SHOW,R=REST;const sway=Math.sin(t*2.6)*6;L=[SHOW[0],SHOW[1]+sway];o.hold.l={k:'pair'};
 for(const s of SALES){
  // offer the skates, take the money, hand the skates over, fetch a new pair from under the counter
  const off=seg2(t,s.pay-.7,s.pay-.35,s.take+.02,s.take+.16);if(off>0){L=mixA(L,PR,ease(off));p.lean-=.14*ease(off)}
  const cash=seg2(t,s.pay-.16,s.pay,s.pay+.1,s.pay+.28);if(cash>0)R=mixA(R,[PR[0]+16,PR[1]+12],ease(cash));
  if(t>=s.pay+.1&&t<s.pay+.4){const k=seg(t,s.pay+.1,s.pay+.28);R=mixA([PR[0]+16,PR[1]+12],PILE,ease(k));if(t<s.pay+.3)o.hold.r={k:'bill',a:.2}}
  if(t>=s.take&&t<s.take+.56){o.hold.l=null;const k1=seg(t,s.take+.06,s.take+.26),k2=seg(t,s.take+.32,s.take+.56);L=mixA(mixA(PR,LOW,ease(k1)),SHOW,ease(k2));if(k2>0)o.hold.l={k:'pair'}}}
 // wink at Purple
 if(t>=2.2&&t<2.48){f.eyesL='closed';f.look=[-.7,-.2];f.mouth='smirk'}
 // flip the price tag
 const tg=seg2(t,4.3,4.42,4.6,4.75);if(tg>0){R=mixA(R,rig(BX,BFL,S,[STX1-20,1292]),ease(tg));f.mouth='smirk';f.eyes='half'}
 // count the money
 const cnt=seg2(t,5.82,5.96,6.28,6.42);if(cnt>0){R=mixA(R,[18,-238],ease(cnt));if(cnt>.5)o.hold.r={k:'fan'};f.eyes='happy';f.blush=true}
 if(t>=6.3&&t<7.22){f.eyes='wide';f.mouth='o';f.open=.2;f.sweat=seg(t,6.4,6.6);f.look=[-.8,-.3];f.brow=.8}
 if(t>=7.22&&t<8.35){const j=t<7.46?-20*Math.sin(seg(t,7.22,7.46)*Math.PI):0;p.dy=j;const up=ease(seg(t,7.22,7.36));
  o.hold.l=t<7.85?{k:'pair'}:null;L=mixA(L,[-70,-350],up);R=mixA(R,[60,-356],up);f.eyes=t<7.3?'squeeze':'wide';f.mouth='o';f.open=t<7.85?.6:1;f.brow=1.3;f.look=[-.8,.2];
  if(t>=7.85){p.lean-=.12;f.look=[.6,0]}}
 if(t>=8.35){o.hold.l=null;o.hold.r=null;const sink=seg(t,8.35,8.42),pop_=ease(seg(t,8.52,8.74));p.dy=lerp(0,96,sink)-56*pop_;L=[-40,-150];R=[40,-150];
  f.eyes=t<8.9?'squeeze':'dot';f.mouth=t<8.9?'flat':'flat';o.snowed=1;o.spit=seg(t,8.74,9.0);
  if(t>=8.95&&t<9.6){f.eyes='spiral';f.mouth='wavy';o.dizzy=1-seg(t,9.45,9.6)}
  else if(t>=9.6&&t<10.68){f.browAng=.8;f.mouth='flat';f.look=[-.8,-.1];if(t>=9.52&&t<10.2){f.eyes='wide';f.mouth='o';f.open=.4;f.browAng=0;f.brow=1}}
  else if(t>=10.68&&t<13.4){f.turn=.45;p.turn=.45;f.look=[.8,.2];f.browAng=.9;f.mouth='flat';if(t<10.85){f.eyes='squeeze'}}
  else if(t>=13.4&&t<15.12){f.turn=.3;f.look=[.4,.3];f.eyes='half';f.browAng=-.8;f.mouth='frown'}
  else if(t>=15.12){f.turn=-.4;f.look=[-.9,-.1];f.eyes='dot';f.brow=.8;f.mouth=t<15.28?'o':'grin';f.open=.2}}
 p.hands={l:L,r:R};return o}

// ---------------- draw the frame ----------------
let tNow=0;
function drawHold(x,q,H){if(!q)return;
 if(q.k=='bill')bill(x,H[0],H[1],q.a||0,.9);
 else if(q.k=='fan')cashFan(x,H[0],H[1],-.2,.8,4,.7);
 else if(q.k=='pair')skatePair(x,H[0],H[1]-6,0,tNow,.8)}
function skatesOn(x,o){const p=o.p,dir=(p.turn||0)<0?-1:1,col=o.big?'#FFE9B8':'#FFFFFF';
 for(const k of ['l','r']){const f=p.feet[k];skate(x,f[0]+dir*6,f[1]+12,GA(f[0])*.6,p.s*.78,dir,col)}}
function drawPerson(x,o,t,late){const h=guy(x,o.p,t);if(!late)for(const k of ['l','r'])drawHold(x,o.hold[k],h[k]);o.h=h;if(o.skates)skatesOn(x,o);return h}
function boom(x,s,X,Y,sc,k,t,size=54,col='#FFE14D'){if(k<=0)return;x.save();x.translate(X,Y);x.scale(sc,sc);burst(x,0,0,s,k,t,col,size);x.restore()}
function lumps(x,B,col='#FFFFFF',lw=4.5,sc='#93B2D8'){for(const [X,Y,r] of B){ell(x,X,Y,r,r*.82);x.lineWidth=lw*2;x.strokeStyle=sc;x.stroke()}for(const [X,Y,r] of B){ell(x,X,Y,r,r*.82);x.fillStyle=col;x.fill()}}
// the money on the counter: three bills, one more per sale, all of it flies at the crash
const cashN=t=>t>=7.85?0:3+(t>=C1.pay+.3?1:0)+(t>=C2.pay+.3?1:0);
// the snow that dumps on Red when the stall hits the bank
function heap(x,t,T){const k=ease(seg(t,8.35,8.47));if(k<=0)return;x.save();stallTf(x,T);
 const B=[];for(let i=0;i<7;i++){const X=STX0+8+i*(STX1-STX0-16)/6;B.push([X,1356-6*k,(26+12*hash(i+4))*k])}B.push([BX-30,1334,30*k],[BX+40,1330,34*k]);lumps(x,B);x.restore()}
function snowHat(x,h,k){if(k<=0)return;lumps(x,[[h[0]-22,h[1]-58,22*k],[h[0]+10,h[1]-66,28*k],[h[0]+38,h[1]-52,18*k]])}
// Purple's legs sticking out of the snowbank, kicking
function legsOut(x,t){const H=LEGS;x.save();
 // the bottom of his purple shirt sticks out of the snow, upside down, legs kicking
 x.translate(H[0],H[1]);x.rotate(.08);
 const torso=()=>{x.beginPath();x.moveTo(-42,10);x.lineTo(-46,-50);x.quadraticCurveTo(-46,-64,-30,-64);x.lineTo(30,-64);x.quadraticCurveTo(46,-64,46,-50);x.lineTo(42,10);x.closePath()};
 torso();x.fillStyle=COL.A;x.fill();x.save();torso();x.clip();x.fillStyle='rgba(0,0,0,.13)';x.fillRect(18,-70,40,90);x.restore();torso();fs(x,null,6.5);
 for(const [side,ph] of [[-1,0],[1,Math.PI]]){const kk=Math.sin(t*15+ph),hip=[side*14,-60],foot=[side*(34+kk*20),-228+Math.abs(kk)*14],knee=[(hip[0]+foot[0])/2+side*14,(hip[1]+foot[1])/2];
  x.beginPath();x.moveTo(hip[0],hip[1]);x.lineTo(knee[0],knee[1]);x.lineTo(foot[0],foot[1]);x.lineWidth=11;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  ell(x,foot[0]+side*7,foot[1]-3,10,17,side*.3);x.fillStyle=INK;x.fill()}
 lumps(x,[[-64,14,30],[0,20,42],[62,12,30]]);x.restore()}
// cash in the air after the crash
const BILLS=[...Array(8)].map((_,i)=>({vx:(hash(i)-.42)*720,up:260+hash(i+9)*320,ta:.3+hash(i+3)*.16,sw:hash(i+5)*TAU,fall:150+hash(i+7)*90,end:null}));
function billAt(b,t){const t0=7.85;if(t<t0)return null;const step=u=>{const X0=CASHP[0],Y0=CASHP[1]-10;
  if(u<b.ta){const v=u/b.ta;return [X0+b.vx*u,Y0-b.up*(1-(1-v)*(1-v)),u*9]}
  const w=u-b.ta;return [X0+b.vx*b.ta+b.vx*.22*w+Math.sin(w*5+b.sw)*40,Y0-b.up+b.fall*w,Math.sin(w*6+b.sw)*.8]};
 if(b.end==null){b.end=9;for(let u=b.ta;u<6;u+=1/60){const q=step(u);if(q[1]>=GY(q[0])-6){b.end=u;break}}}
 const u=t-t0;if(u>=b.end){const q=step(b.end);return [q[0],GY(q[0])-6,.12]}return step(u)}
// the two pairs of skates on the rack: one lands by the giant, one goes up and comes down on Red's head later
let HIT2=null;
function flyingSkates(x,t,B){
 if(t>=7.85){const u=seg(t,7.85,8.95),P0=[HANG[0][0]+10,1130],P1=SKP;
  if(u<1){const q=bez(P0,[P0[0]-60,560],P1,u);skatePair(x,q[0],q[1]-60,u*11,t,.8)}
  else{skate(x,SKP[0]-22,SKP[1],0,.8,-1);skate(x,SKP[0]+20,SKP[1],-.05,.8,1)}
  const v=seg(t,7.85,8.4);if(v<1){const q=[HANG[1][0]+30*v,1130-1500*v*(1-.25*v)];skatePair(x,q[0],q[1],-v*8,t,.8)}}
 if(t>=12.0&&B.h){if(!HIT2)HIT2=BP(12.4).p;const h=headW(HIT2);
  if(t<12.4){const u=(t-12)/.4;skatePair(x,h[0]+12,lerp(-200,h[1]-150,u*u),.3+u*2,t,.8)}
  else{const u=seg(t,12.4,12.78),X=lerp(h[0]+12,STX1+60,u),Y=lerp(h[1]-150,1300,u)-Math.sin(u*Math.PI)*120;skatePair(x,X,Y,2.3+u*3.9,t,.8)}}}
// hands are averaged over the last 6 frames, so a change of pose never snaps (not while Purple spins through the air)
function SM(fn,t){const o=fn(t);if(o.flying!=null||!o.p.hands)return o;const L=[...o.p.hands.l],R=[...o.p.hands.r];let n=1;
 for(let i=1;i<6;i++){const q=fn(t-i/30);if(!q.p.hands||q.flying!=null)continue;L[0]+=q.p.hands.l[0];L[1]+=q.p.hands.l[1];R[0]+=q.p.hands.r[0];R[1]+=q.p.hands.r[1];n++}
 o.p.hands={l:[L[0]/n,L[1]/n],r:[R[0]/n,R[1]/n]};return o}
function drawWorld(x,t){tNow=t;
 const A=SM(AP,t),B=SM(BP,t),C=[SM(u=>custState(C1,u),t),SM(u=>custState(C2,u),t)],D=SM(bigState,t),T=B.T;
 sky(x,t);mountains(x);farField(x);pines(x);ground(x);ice(x,t);snowbank(x);shortcutSign(x);
 // Red's stall
 const racks=[t<7.85,t<7.85];
 stallBack(x,t,T,racks);drawPerson(x,B,t,true);counterFront(x,T);heap(x,t,T);cashPile(x,cashN(t),T);priceTag(x,t,T);
 for(const k of ['l','r'])drawHold(x,B.hold[k],B.h[k]);   // what Red holds hangs in front of the counter
 if(B.h&&t>=8.5)snowHat(x,B.h.head,ease(seg(t,8.5,8.62)));
 if(B.dizzy&&B.h)dizzy(x,B.h.head,t,B.dizzy);
 // the snowman, the hose and Purple hiding behind it
 const wob=C3.W.plants.reduce((a,T0)=>a+(t>=T0&&t<T0+.5?Math.sin((t-T0)*28)*.05*(1-(t-T0)/.5):0),0)+(t>=7.22&&t<7.9?Math.sin((t-7.22)*24)*.09*(1-(t-7.22)/.68):0);
 let tip=null;
 const drawA=()=>{const h=drawPerson(x,A,t);return h};
 if(!A.front){const h=guy(x,A.p,t);A.h=h;
  if(t<PUR.drop){const H=h.r,ang=lerp(.55,.42,A.maxK),hk=!A.nozzle;
   hoseLine(x,[H[0]-30,H[1]+6]);tip=nozzle(x,[H[0]-28,H[1]-4],hk?2.4:ang,1.05);
   for(const k of ['l','r']){ell(x,h[k][0],h[k][1],9.5*S,9.5*S);x.fillStyle=INK;x.fill()}}}
 else{hoseLine(x,[262,TOPY-8]);nozzle(x,[262,TOPY-14],-.1,1.05)}
 snowman(x,t,wob);
 if(A.notes&&A.h){for(let i=0;i<3;i++){const u=frac(t*1.3+i/3),h=A.h.head;note(x,h[0]+40+u*50+i*6,h[1]-80-u*90,Math.sin(u*6)*.3,A.notes*Math.sin(u*Math.PI))}}
 // the water
 if(tip&&A.spray>0){const far=lerp(372,470,A.maxK);water(x,tip,[far,GY(far)+4],lerp(8,19,A.maxK),t,A.spray)}
 // the customers and the giant
 const people=[...C,D].filter(o=>o.vis!==false&&o.p.x>-260&&o.p.x<1250);
 for(const o of people){if(!o.air&&!o.sliding)shadowS(x,o.p.x,o.skates?o.p.y+11:GY(o.p.x),o.p.s)}
 for(const o of people){if(o.sliding)motionLines(x,o.p.x-60*o.p.s,o.p.y-90*o.p.s,1,t,o.sliding)}
 for(const o of people){if(o.c===C1&&t<1.24)o.p.acc=null;drawPerson(x,o,t)}
 c1Beanie(x,t,C[0]);
 if(D.dizzy&&D.h)dizzy(x,D.h.head,t,D.dizzy);
 flyingSkates(x,t,B);
 // Purple out in the open
 if(A.front&&!A.legsOut){if(A.sliding)motionLines(x,A.p.x-70,A.p.y-100,1,t,1);
  if(A.flying!=null&&A.flying>.7){x.save();x.beginPath();x.rect(-600,-600,2600,3200);x.rect(STX0+T.dx-30,LEGS[1]+4,STX1-STX0+60,500);x.clip('evenodd');drawPerson(x,A,t);x.restore()}else drawPerson(x,A,t)}
 if(t>=PUR.fly[1])legsOut(x,t);
 // the money in the air
 for(const b of BILLS){const q=billAt(b,t);if(q)bill(x,q[0],q[1],q[2],1.05)}
 // ---- impacts and reactions ----
 const [c1,c2]=C;
 if(c1.h){const h=c1.h.head;if(t<.5)boom(x,'WHOA!',h[0]+120,h[1]-150,1.0,1-seg(t,.36,.5)*.999,t);
  snowPuff(x,c1.p.x+10,c1.p.y-10,seg(t,.24,.7),.8);
  if(t>1.3&&t<1.8)bang(x,h[0]+74,h[1]-112,pop(t,1.3,1.8),t)}
 if(c2.h){const h=c2.h.head;if(t>=3.8&&t<4.5)boom(x,'WHOA!',h[0]+110,h[1]-140,.8,pop(t,3.8,4.5),t);
  snowPuff(x,c2.p.x+10,c2.p.y-10,seg(t,4.42,4.9),.8);
  if(t>5.12&&t<5.6)bang(x,h[0]+74,h[1]-112,pop(t,5.12,5.6),t)}
 if(A.h&&t>=5.0&&t<5.6)boom(x,'MAX!',A.h.head[0]+120,A.h.head[1]-110,.7,pop(t,5.0,5.6),t,58,'#7FD6FF');
 if(D.h){const h=D.h.head;
  if(t>=7.22&&t<7.8)boom(x,'BOOM!',540,1090,1.15,pop(t,7.22,7.8),t);
  snowPuff(x,345,GY(345)-6,seg(t,7.22,7.75),1.5);chips(x,342,GY(342),seg(t,7.22,7.8),1.3,1);
  if(t>=6.82&&t<7.15&&D.h)sparkle(x,h[0]+80,h[1]-40,0,0)}
 if(t>=7.85&&t<8.5)boom(x,'CRASH!',BX-20,1000,1.2,pop(t,7.85,8.5),t);
 if(t>=8.35){snowPuff(x,STX1+100,1330,seg(t,8.35,8.95),1.9);snowPuff(x,STX1+40,1250,seg(t,8.38,9.0),1.3);snowPuff(x,BX+40,1300,seg(t,8.36,8.9),1.4)}
 if(t>=8.35&&t<8.95)boom(x,'WHUMP!',905,1090,.85,pop(t,8.35,8.95),t,54,'#FFFFFF');
 if(A.h&&t>=9.52&&t<10.1&&!A.legsOut)boom(x,'WHOA!',A.h.head[0]+90,A.h.head[1]-150,.8,pop(t,9.52,10.1),t);
 if(t>=9.7)snowPuff(x,300,GY(300)-8,seg(t,9.7,10.1),.8);
 if(t>=10.0&&t<10.4&&D.h)boom(x,'BONK!',D.h.head[0]-90,D.h.head[1]-90,.6,pop(t,10.0,10.4),t,54,'#FFFFFF');
 if(t>=10.68){snowPuff(x,LEGS[0],LEGS[1]-10,seg(t,10.68,11.2),1.2);if(t<11.2)boom(x,'WHUMP!',LEGS[0]-10,LEGS[1]-330,.7,pop(t,10.68,11.2),t,54,'#FFFFFF')}
 if(t>=12.4&&t<12.9&&B.h){const h=B.h.head;boom(x,'BONK!',h[0]-90,h[1]-130,.6,pop(t,12.4,12.9),t,54,'#FFFFFF');dizzy(x,h,t,1-seg(t,12.75,12.9))}
}

// ---------------- caption, grade ----------------
const CAPTION=['pov: the smartest business','duo in town (part 6)'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.18)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{26F8}\u{FE0F}',56+w2+16,178+78-2);x.restore()}

// ---------------- camera: one wide shot, jolts on the big hits, then a push-in on the duo ----------------
const CK=[[0,[540,1130,1.0]],[13.3,[540,1130,1.0]],[13.9,[860,1250,1.4]],[15.6,[862,1246,1.43]]];
function shakeA(t){let a=0;const hit=(T,A,d)=>{if(t>=T&&t<T+d)a=Math.max(a,A*(1-(t-T)/d))};
 hit(-.01,7,.26);for(const T of C3.W.plants)hit(T,4,.16);hit(7.22,16,.45);hit(7.85,12,.35);hit(8.35,8,.3);hit(10.68,5,.25);hit(12.4,3,.15);return a}
const CAM=t=>{const v=kv(t,CK),a=shakeA(t);return {x:v[0]+Math.sin(t*93)*a,y:v[1]+Math.cos(t*71)*a,z:v[2]}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:0,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#87CEEB';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {c2:[...C2.W.plants],c3:[...C3.W.plants],a:[...PUR.W.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
say(0,'hook');say(C1.slip[1],'land1');say(C1.slide-.05,'stop1');say(1.24,'hat');say(1.3,'see1');
C2.W.plants.forEach(t=>say(t,'step2'));C3.W.plants.forEach(t=>say(t,'step3'));PUR.W.plants.forEach(t=>say(t,'stepP'));
for(const c of [C1,C2]){say(c.pay,'pay');say(c.pay+.08,'kaching');say(c.take,'handoff');say(c.pop,'skateson');say(c.go[0]+.05,'skate')}
say(C1.slip[1]+.02,'slide1');say(C2.slip[1]+.02,'slide2');say(C2.scr[0],'whoaW');say(C2.slip[1],'land2');say(5.12,'see2');
say(1.75,'snicker');say(1.95,'thumbs');say(2.2,'wink');say(2.5,'whistle');say(4.42,'tag');
say(5.0,'max');say(5.2,'freeze');say(5.88,'jiggle');say(5.84,'count');
say(6.72,'gulp');say(6.85,'wobble');say(7.0,'whoaG');say(7.22,'boom');say(7.24,'slide3');say(7.85,'crash');say(7.9,'nooo');say(8.35,'whump');say(8.4,'flutter');
say(8.55,'popup');say(8.62,'laugh');say(9.52,'whoaP');say(9.7,'slideP');say(10.0,'bonkG');say(10.02,'fly');say(10.68,'whumpP');say(10.8,'kick');
say(11.4,'wake');say(12.15,'pick');say(12.4,'bonk');say(12.62,'skateson3');say(12.75,'skate3');say(13.38,'trombone');say(15.22,'end');
