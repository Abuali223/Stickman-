// ===== "pov: late pizza = free pizza" =====
// One sunny cutaway: the street on the left, the hallway on the right, the front door between them.
// A customer puts 8 locks on his door so the "30 min or it's free" pizza arrives late. He stalls,
// the timer hits 30:00... and the driver eats it: the small print says "free for the driver".
// Lines, word times and mouth shapes come from dialog.js (made by make_dialog.py from the voices).
const DUR=51, CUTS=[0,255,510,765,1020,1275,1530];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1330, S=1.15, WX0=560, WX1=600, DT=860, PW=190, SXP=180;
const COL={cus:'#8E5BD9',cou:'#E5483B'};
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
function walker(o){const D=o.x1-o.x0,dir=Math.sign(D)||1,N=o.n+1,dt=(o.t1-o.t0)/N,lead=dir>0?'r':'l',trail=dir>0?'l':'r',g=o.g||18,lift=o.lift||30;
 const ev=[];const pos={l:0,r:0};for(let k=1;k<=N;k++){let f,to;if(k<=o.n){f=k%2?lead:trail;to=k==o.n?D:D*Math.min(1,(k+.5)/o.n)}else{f=o.n%2?trail:lead;to=D}ev.push({k,f,from:pos[f],to});pos[f]=to}
 const w={o,dir,t0:o.t0,t1:o.t1,plants:ev.map(e=>o.t0+e.k*dt),
  at(t){const tt=clamp(t,o.t0,o.t1),q=(tt-o.t0)/dt;let k=Math.min(N,Math.floor(q)+1),f=q-(k-1);if(t>=o.t1){k=N;f=1}
   const cur={l:0,r:0};let lifted=null,lf=0;for(const e of ev){if(e.k<k)cur[e.f]=e.to;else if(e.k==k){cur[e.f]=lerp(e.from,e.to,ease(f));lifted=e.f;lf=Math.sin(f*Math.PI)}}
   const s=S,moving=t>o.t0&&t<o.t1,cx=o.x0+D*ramp(t,o.t0,o.t1,.18);
   const L=[o.x0+cur.l-g*s,FL-(lifted=='l'&&moving?lf*lift*s:0)],R=[o.x0+cur.r+g*s,FL-(lifted=='r'&&moving?lf*lift*s:0)];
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
 if(p.acc=='cap'){ell(x,dir*14,tT+42,13,13);x.fillStyle='#FFFFFF';x.fill();x.save();x.translate(dir*14,tT+43);if(p.mirror)x.scale(-1,1);txt(x,'P',0,0,17,'#E5483B');x.restore()}
 x.restore();torso();fs(x,null,6.5);x.restore();
 // head
 const hc=rot([0,RG.hY+dy+(p.headDY||0)],hip,le);
 x.save();x.translate(hc[0],hc[1]);x.rotate(le+(p.tilt||0));
 ell(x,0,0,RG.hr,RG.hr);x.fillStyle='#E9E8EF';x.fill();x.save();ell(x,0,0,RG.hr,RG.hr);x.clip();ell(x,-8,-8,RG.hr,RG.hr);x.fillStyle='#FFFFFF';x.fill();
 if(p.red){x.fillStyle=`rgba(255,80,70,${.42*clamp(p.red)})`;x.fillRect(-70,-70,140,140)}
 if(p.acc=='nerd'){x.beginPath();x.moveTo(-70,-28);x.quadraticCurveTo(-34,-50,dir*8,-40);x.quadraticCurveTo(30*dir+ (dir>0?0:0),-60,70,-30);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle='#4A3226';x.fill();
  x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-28);x.quadraticCurveTo(-34,-50,dir*8,-40);x.quadraticCurveTo(30*dir,-60,70,-30);x.stroke()}
 if(p.acc=='cap'){x.beginPath();x.moveTo(-70,-40);x.quadraticCurveTo(0,-30,70,-40);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle='#E5483B';x.fill();x.lineWidth=4.5;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-40);x.quadraticCurveTo(0,-30,70,-40);x.stroke();
  x.fillStyle='#FFFFFF';x.fillRect(-70,-50,140,7);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(-40*dir-7,-72,14,18)}
 x.restore();ell(x,0,0,RG.hr,RG.hr);fs(x,null,6.5);
 if(p.acc=='cap'){x.beginPath();x.moveTo(dir*34,-40);x.quadraticCurveTo(dir*80,-46,dir*92,-34);x.quadraticCurveTo(dir*70,-30,dir*36,-34);x.closePath();fs(x,'#E5483B',4.5);ell(x,0,-58,7,5);fs(x,'#E5483B',3.5)}
 if(p.acc=='nerd'){x.beginPath();x.moveTo(4*dir,-58);x.quadraticCurveTo(14*dir,-84,30*dir,-74);x.lineWidth=4.5;x.strokeStyle=INK;x.stroke()}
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
 const mx=fx+lk[0]*3;let m=f.mouth||'smile',o=f.open||0;const tk=f.talk||0;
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
 if(f.slice){x.save();x.translate(mx+((f.turn||0)>=0?8:-8),30);x.rotate((f.turn||0)>=0?.25:-.25);x.scale((f.turn||0)>=0?1:-1,1);slice(x,[0,0],0,.8);x.restore()}
 if(f.sweat){const a=clamp(f.sweat);x.globalAlpha=a;drop(x,fx+50,-26+frac(t*.7)*10,8);if(a>.6)drop(x,fx-52,-34+frac(t*.9+.4)*12,6);x.globalAlpha=1}
 if(f.tear){x.globalAlpha=clamp(f.tear);drop(x,fx+22,14+frac(t*.6)*26,6);x.globalAlpha=1}
 if(f.blush){x.fillStyle='rgba(255,110,130,.35)';ell(x,mx-34,12,11,6);x.fill();ell(x,mx+34,12,11,6);x.fill()}}

// mouth from the voice: LINES (dialog.js) holds a 30 fps envelope per line, 0..9
function talkOf(who,t){for(const L of LINES){if(L.who!=who||t<L.t0||t>=L.t1)continue;const q=(t-L.t0)*30,i=Math.floor(q),a=+(L.env[i]||0),b=+(L.env[i+1]||0);return lerp(a,b,q-i)/9}return 0}

// ---------------- the world ----------------
function sky(x,t){const g=x.createLinearGradient(0,0,0,1330);g.addColorStop(0,'#2E8FE0');g.addColorStop(.7,'#9AD8F7');g.addColorStop(1,'#CDEFFC');x.fillStyle=g;x.fillRect(-700,-400,WX0+700,1740);
 // sun and clouds
 ell(x,120,500,46,46);fs(x,'#FFD739',5,'#F0A51C');x.save();x.translate(120,500);x.rotate(t*.15);x.fillStyle='rgba(255,226,110,.6)';for(let i=0;i<10;i++){x.rotate(TAU/10);x.beginPath();x.moveTo(-8,-58);x.lineTo(8,-58);x.lineTo(0,-86);x.closePath();x.fill()}x.restore();
 x.fillStyle='#fff';for(const [cx,cy,k] of [[-120+((t*7)%900),640,.9],[300-((t*5)%700)+350,560,.7]]){ell(x,cx,cy,44*k,20*k);x.fill();ell(x,cx-28*k,cy+5,24*k,15*k);x.fill();ell(x,cx+26*k,cy-7,28*k,20*k);x.fill()}
 // across the street: hedges, a fence and a little house
 rr(x,-300,1010,280,240,6);fs(x,'#F6C66B',5);x.beginPath();x.moveTo(-320,1014);x.lineTo(-160,900);x.lineTo(0,1014);x.closePath();fs(x,'#C8553D',5);
 rr(x,-230,1090,70,70,4);fs(x,'#BFE8FB',4);rr(x,-110,1120,60,130,4);fs(x,'#8B5A3C',4);
 for(let X=-40;X<WX0;X+=46){rr(x,X,1150,30,130,6);fs(x,'#FFFFFF',4)}ln(x,[-40,1185],[WX0,1185],6,'#FFFFFF');ln(x,[-40,1240],[WX0,1240],6,'#FFFFFF');
 for(const [X,r] of [[60,70],[230,86],[400,64]]){ell(x,X,1250,r,r*.62);fs(x,'#4CB857',5);ell(x,X-r*.3,1236,r*.35,r*.2);x.fillStyle='rgba(255,255,255,.18)';x.fill()}
 x.fillStyle='#7BC96F';x.fillRect(-700,1268,WX0+700,62);ln(x,[-700,1268],[WX0,1268],4)}
function ground(x){
 // outside: pavement, curb and the road
 x.fillStyle='#D9DCE3';x.fillRect(-700,FL,WX0+700,24);x.fillStyle='#B9BEC9';x.fillRect(-700,FL+24,WX0+700,40);ln(x,[-700,FL],[WX0,FL],5);ln(x,[-700,FL+24],[WX0,FL+24],4);ln(x,[-700,FL+64],[WX0,FL+64],4);
 x.strokeStyle='rgba(35,27,34,.25)';x.lineWidth=3;x.beginPath();for(let X=-660;X<WX0;X+=90){x.moveTo(X,FL+2);x.lineTo(X,FL+22)}x.stroke();
 x.fillStyle='#5D6270';x.fillRect(-700,FL+64,WX0+700,700);for(let X=-680;X<WX0;X+=150){rr(x,X,FL+180,80,14,4);fs(x,'#FFD23F',0)}
 // inside: floorboards, the slab and the soil under the house
 x.fillStyle='#C98A50';x.fillRect(WX0,FL,1100,22);ln(x,[WX0,FL],[1700,FL],5);x.fillStyle='#A9AFBA';x.fillRect(WX0,FL+22,1100,60);ln(x,[WX0,FL+22],[1700,FL+22],4);ln(x,[WX0,FL+82],[1700,FL+82],4);
 x.fillStyle='#9A6A44';x.fillRect(WX0,FL+82,1100,700);x.fillStyle='rgba(60,35,20,.35)';for(let i=0;i<40;i++){const X=WX0+20+((i*137)%1080),Y=FL+110+((i*71)%400);ell(x,X,Y,6+(i%3)*3,4+(i%2)*2);x.fill()}
 ln(x,[WX0,FL],[WX0,FL+800],5)}
function hallway(x,t){
 x.fillStyle='#FFE3C2';x.fillRect(WX1,600,1100,FL-600);x.fillStyle='rgba(255,255,255,.35)';for(let X=WX1+30;X<1700;X+=70)x.fillRect(X,600,26,FL-600);
 x.fillStyle='#FFFFFF';x.fillRect(WX1,FL-34,1100,34);ln(x,[WX1,FL-34],[1700,FL-34],4);
 // ceiling, attic and the roof
 x.fillStyle='#FFFFFF';x.fillRect(WX1,578,1100,22);ln(x,[WX1,600],[1700,600],5);
 x.beginPath();x.moveTo(470,592);x.lineTo(1300,120);x.lineTo(1700,120);x.lineTo(1700,578);x.lineTo(WX0,578);x.lineTo(WX0,592);x.closePath();fs(x,'#E2CFA8',0);
 x.beginPath();x.moveTo(440,600);x.lineTo(1300,112);x.lineTo(1300,80);x.lineTo(420,574);x.closePath();fs(x,'#C8553D',6);
 x.save();x.beginPath();x.moveTo(440,600);x.lineTo(1300,112);x.lineTo(1300,80);x.lineTo(420,574);x.closePath();x.clip();x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=3;for(let i=-10;i<30;i++){x.beginPath();x.moveTo(430+i*36,620);x.lineTo(430+i*36+60,520);x.stroke()}x.restore();
 ln(x,[WX1,578],[1700,578],4);
 // the plan on the whiteboard
 rr(x,780,630,246,236,10);fs(x,'#FFFFFF',6);
 txt(x,'THE PLAN',903,664,30,'#E5483B');ln(x,[838,684],[968,684],3,'#E5483B');
 const items=['1. ORDER PIZZA','2. 8 LOCKS','3. STALL 30 MIN','4. FREE PIZZA!'];
 items.forEach((s,i)=>{txt(x,s,796,712+i*40,22,i==3?'#2F9E55':'#2A3A8F',null,0,'left')});
 for(const Y of [712,752]){x.beginPath();x.moveTo(990,Y);x.lineTo(998,Y+8);x.lineTo(1012,Y-10);x.lineWidth=4.5;x.strokeStyle='#2F9E55';x.stroke()}
 // a framed pizza picture and a coat hook
 rr(x,650,690,96,76,6);fs(x,'#FFC531',5);rr(x,660,700,76,56,3);fs(x,'#FFF3DA',3);x.beginPath();x.moveTo(672,748);x.lineTo(698,708);x.lineTo(724,748);x.closePath();fs(x,'#F7B733',3.5);ell(x,694,734,5,5);x.fillStyle='#E5483B';x.fill();ell(x,706,742,4,4);x.fill()}
// the wall between: cut section with the door
function wall(x,t){x.fillStyle='#F4E7D4';x.fillRect(WX0,578,WX1-WX0,DT-578);x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=3;x.beginPath();for(let Y=590;Y<DT;Y+=24){x.moveTo(WX0,Y);x.lineTo(WX1,Y)}x.stroke();
 ln(x,[WX0,578],[WX0,DT],5);ln(x,[WX1,600],[WX1,DT],5);rr(x,WX0-8,DT-14,WX1-WX0+16,16,4);fs(x,'#FFFFFF',4);
 // porch lamp on the outside face
 ln(x,[WX0,742],[WX0-20,742],5);rr(x,WX0-38,712,22,44,6);fs(x,'#FFE9A3',4.5);x.beginPath();x.moveTo(WX0-42,712);x.lineTo(WX0-12,712);x.lineTo(WX0-27,698);x.closePath();fs(x,'#3B3F4A',4)}

// ---------------- the door and its 8 locks ----------------
const LOCK_Y=[925,966,1007,1048,1089,1188,1227,1266], LOCK_T=[13.95,16.05,19.6,21.4,22.7,23.3,25.5,27.85];
const KNOB_Y=1145;
const doorAng=t=>t<31.0?0:t<31.18?Math.PI/2*ease(seg(t,31.0,31.18))*1.04:Math.PI/2*(1+.04*Math.cos((t-31.18)*30)*Math.exp(-(t-31.18)*9));
function lockOpen(i,t){return t>=LOCK_T[i]}
function lockIcon(x,i,X,Y,t,faceOn){const o=lockOpen(i,t),dt=t-LOCK_T[i],sw=o?Math.sin(dt*9)*Math.exp(-dt*3):0,tw=t>LOCK_T[i]-.35&&t<LOCK_T[i]?Math.sin((t-LOCK_T[i])*40)*.25:0;
 x.save();x.translate(X,Y);
 if(i==0||i==6){rr(x,-2,-7,14,14,3);fs(x,'#C7CED8',3.5);const n=5;
  for(let k=0;k<n;k++){const u=(k+.5)/n;let px,py;if(!o){px=10+u*34;py=Math.sin(u*Math.PI)*6}else{const a=1.45+sw*.4;px=6+Math.cos(a)*u*42;py=Math.sin(a)*u*42}
   ell(x,px,py,5.5,3.5,o?1.45:0);fs(x,null,3,i==6?'#5A6170':'#8A93A3')}
  if(i==6){const P=o?[6+Math.cos(1.45+sw*.4)*46,Math.sin(1.45+sw*.4)*46]:[46,4];rr(x,P[0]-9,P[1],18,16,3);fs(x,'#3B3F4A',3);x.beginPath();x.arc(P[0],P[1],6,Math.PI,0);x.lineWidth=3;x.strokeStyle='#9AA5B1';x.stroke()}
  if(!o){rr(x,38,-6,10,12,2);fs(x,'#C7CED8',3)}}
 else if(i==1){rr(x,-2,-13,16,26,4);fs(x,'#C9A24A',3.5);x.save();x.translate(14,0);x.rotate((o?Math.PI/2:0)+tw);rr(x,-4,-14,8,28,3);fs(x,'#E7C35A',3.5);x.restore()}
 else if(i==2||i==4||i==7){const big=i==7?1.35:1,col=i==2?'#FFC531':i==4?'#E5483B':'#F0B429';x.scale(big,big);rr(x,-2,-4,10,8,2);fs(x,'#C7CED8',3);
  const lift=o?10:0;x.save();x.translate(22,lift*0+Math.min(dt>0?dt*30:0,0));x.rotate(o?sw*.5+.15:tw*.4);
  x.beginPath();x.arc(0,-4-lift,9,Math.PI,0);x.lineWidth=4.5;x.strokeStyle='#9AA5B1';x.stroke();if(o){ln(x,[9,-4-lift],[9,4],4.5,'#9AA5B1')}
  rr(x,-13,-4,26,22,5);fs(x,col,3.5);ell(x,0,6,3,3);x.fillStyle=INK;x.fill();ln(x,[0,7],[0,12],2.5);x.restore()}
 else if(i==3){rr(x,-2,-6,40,12,4);fs(x,'#C7CED8',3.5);const kx=o?6:30;rr(x,kx,-9,10,18,3);fs(x,'#8A93A3',3);ln(x,[kx+5,-9],[kx+5,-18],4)}
 else if(i==5){ell(x,16,0,16,16);fs(x,'#2A2D3A',3.5);x.save();x.translate(16,0);x.rotate(t>LOCK_T[i]-.6&&t<LOCK_T[i]?(t*14):o?1.2:0);for(let k=0;k<10;k++){const a=k*TAU/10;ln(x,[Math.cos(a)*9,Math.sin(a)*9],[Math.cos(a)*13,Math.sin(a)*13],2,'#C7CED8')}x.restore();ell(x,16,0,4,4);x.fillStyle='#C7CED8';x.fill()}
 x.restore()}
function doorFace(x,X0,X1,t){// the door seen from the room, hinge at X0
 const w=X1-X0;rr(x,X0,DT,w,FL-DT,4);fs(x,'#B8703F',5.5);if(w>60){rr(x,X0+w*.14,DT+40,w*.72,150,6);fs(x,'rgba(0,0,0,.08)',3.5);rr(x,X0+w*.14,DT+230,w*.72,190,6);fs(x,'rgba(0,0,0,.08)',3.5)}
 ell(x,X1-22*w/PW,KNOB_Y,7*w/PW+2,8);fs(x,'#F0C24A',3.5)}
function door(x,t){const a=doorAng(t),sw=Math.sin(Math.min(a,Math.PI/2));
 if(sw<.08){// closed: the slab in the wall, knobs on both faces, locks on the room side
  x.fillStyle='#9C5A32';x.fillRect(WX0+2,DT,WX1-WX0-4,FL-DT);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(WX0+6,DT,7,FL-DT);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(WX1-12,DT,9,FL-DT);rr(x,WX0+2,DT,WX1-WX0-4,FL-DT,2);fs(x,null,5);
  for(const Y of [DT+40,FL-60]){rr(x,WX1-5,Y,10,30,2);fs(x,'#5A6170',3)}
  ell(x,WX0-6,KNOB_Y,8,9);fs(x,'#F0C24A',3.5);
  ell(x,WX1+8,KNOB_Y,8,9);fs(x,'#F0C24A',3.5);
  for(let i=0;i<8;i++)lockIcon(x,i,WX1+3,LOCK_Y[i],t,false)}
 else{// open: the jamb, and the door swung into the room (drawn behind the people)
  x.fillStyle='#E8C9A0';x.fillRect(WX0,DT,WX1-WX0,FL-DT);ln(x,[WX0,DT],[WX0,FL],4);ln(x,[WX1,DT],[WX1,FL],4);rr(x,WX0-4,FL-8,WX1-WX0+8,10,3);fs(x,'#A06A3C',3);
  const X1=WX1+PW*sw;doorFace(x,WX1,X1,t);for(let i=0;i<8;i++){x.save();x.translate(X1-48*sw,0);x.scale(Math.max(.2,sw),1);lockIcon(x,i,0,LOCK_Y[i],t,true);x.restore()}}}

// ---------------- the scooter, its timer and the sign ----------------
function scootX(t){if(t<5.75){const u=seg(t,3.8,5.75);return -560+(SXP+560)*(1-Math.pow(1-u,2.4))}if(t<48.9)return SXP;const u=seg(t,48.9,50.4);return SXP-(SXP+900)*u*u}
const scootFlip=t=>{const v=1-2*ease(seg(t,48.55,48.85));return (v<0?-1:1)*Math.max(.3,Math.abs(v))};   // a quick cartoon turn, never paper-thin
const scootPitch=t=>t>5.5&&t<6.05?.06*Math.sin(seg(t,5.5,6.05)*Math.PI):0;
function rideT(x,t){const X=scootX(t),fl=scootFlip(t);x.translate(X+100,FL);x.scale(fl,1);x.translate(-100,0);const pa=scootPitch(t);if(pa){x.translate(232,0);x.rotate(pa);x.translate(-232,0)}}
const TSEC=t=>Math.min(1800,1780+Math.floor(t-TIMER_F));
function timerText(t){const s=TSEC(t);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
function wheel(x,X,t,spin){ell(x,X,-34,34,34);fs(x,'#2A2D3A',6);ell(x,X,-34,17,17);fs(x,'#C7CED8',4);x.save();x.translate(X,-34);x.rotate(spin);for(let k=0;k<3;k++){x.rotate(TAU/3);ln(x,[0,0],[0,-15],3.5)}x.restore()}
function scooter(x,t){// local: origin = rear wheel on the ground, facing right
 const X=scootX(t),spin=X/34,fl=scootFlip(t),T=(s,X_,Y_,sz,col)=>{x.save();x.translate(X_,Y_);x.scale(fl,1);txt(x,s,0,0,sz,col);x.restore()};
 // rack and the delivery box with the sign
 ln(x,[-20,-150],[40,-150],8);ln(x,[-10,-150],[10,-110],7);
 rr(x,-125,-345,175,192,10);fs(x,'#FFFDF5',6);rr(x,-117,-337,159,176,6);fs(x,null,4,'#E5483B');
 T('30 MIN',-37,-306,38,'#E5483B');T("OR IT'S",-37,-268,22,INK);T('FREE!*',-37,-228,42,'#2F9E55');
 const hl=seg(t,44.05,44.55);if(hl>0){x.fillStyle='rgba(255,225,60,.85)';x.fillRect(-111,-187,152*hl,18)}
 T('*FREE FOR THE DRIVER',-37,-178,11.5,'#555A66');
 // the timer on top
 rr(x,-118,-414,134,64,10);fs(x,'#2A2D3A',6);rr(x,-108,-404,114,44,5);fs(x,'#101418',3);
 const s=TSEC(t),late=s>=1800,col=late?'#FF4B3E':s>=1790?'#FFB23F':'#5CFF8A',on=!late||frac(t*2.2)<.6;
 if(on)T(timerText(t),-51,-381,34,col);ln(x,[-51,-414],[-51,-432],4);ell(x,-51,-436,6,6);x.fillStyle=late&&on?'#FF4B3E':'#C7CED8';x.fill();
 // body
 x.beginPath();x.moveTo(-30,-62);x.quadraticCurveTo(-40,-128,30,-136);x.lineTo(132,-136);x.quadraticCurveTo(150,-110,150,-60);x.lineTo(186,-60);x.lineTo(196,-180);x.lineTo(222,-184);x.quadraticCurveTo(232,-110,262,-62);x.lineTo(-30,-62);x.closePath();fs(x,'#3FA9F5',6);
 x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.moveTo(-14,-80);x.quadraticCurveTo(-18,-118,30,-124);x.lineTo(60,-124);x.lineTo(20,-80);x.closePath();x.fill();
 rr(x,22,-152,116,22,10);fs(x,'#2A2D3A',5);                       // seat
 ln(x,[204,-182],[214,-262],10);ln(x,[204,-182],[214,-262],4,'#9AA5B1');ln(x,[196,-262],[236,-266],9);  // stem and bar
 ell(x,240,-236,13,15);fs(x,'#FFF3B0',4.5);
 x.beginPath();x.moveTo(206,-60);x.quadraticCurveTo(232,-96,268,-70);x.lineWidth=7;x.strokeStyle=INK;x.stroke();  // front fender
 wheel(x,0,t,spin);wheel(x,232,t,spin)}

// ---------------- props ----------------
function pizzaBox(x,C,lid,slices,t,fl=1){// C = bottom centre of the box held flat; lid 0 closed .. 1 open (it flaps down at the front)
 const w=132,d=30,h=16,X=C[0],Y=C[1],T=(s,X_,Y_,sz)=>{x.save();x.translate(X_,Y_);x.scale(fl,1);txt(x,s,0,0,sz,'#E5483B');x.restore()};
 rr(x,X-w/2,Y-h,w,h,3);fs(x,'#F2D3A0',5);T('PIZZA',X,Y-h/2+1,12);
 const top=()=>{x.beginPath();x.moveTo(X-w/2,Y-h);x.lineTo(X+w/2,Y-h);x.lineTo(X+w/2-10,Y-h-d);x.lineTo(X-w/2+10,Y-h-d);x.closePath()};
 if(lid<.05){top();fs(x,'#F7DFB3',5);T('PIZZA',X,Y-h-d/2,15);return}
 top();fs(x,'#E9C48E',5);
 // the pizza inside
 ell(x,X,Y-h-d/2,w*.42,d*.42);fs(x,'#F0A73A',3.5);ell(x,X,Y-h-d/2,w*.36,d*.33);x.fillStyle='#FFD95A';x.fill();
 for(const [dx,dy] of [[-30,-3],[-8,4],[16,-5],[34,3],[2,-8]]){ell(x,X+dx,Y-h-d/2+dy,6,3.5);x.fillStyle='#D6453A';x.fill()}
 if(slices>0){x.beginPath();x.moveTo(X,Y-h-d/2);x.lineTo(X+w*.42,Y-h-d/2-4);x.lineTo(X+w*.3,Y-h-d/2+9);x.closePath();x.fillStyle='#E9C48E';x.fill()}
 // the lid: from lying on top, it folds over the front and hangs down
 const u=ease(lid);if(u<.5){const k=1-u*2,ly=Y-h-d*k;x.beginPath();x.moveTo(X-w/2,Y-h);x.lineTo(X+w/2,Y-h);x.lineTo(X+w/2-10*k,ly);x.lineTo(X-w/2+10*k,ly);x.closePath();fs(x,'#F7DFB3',5)}
 else{const k=(u-.5)*2,ly=Y-h+76*k;x.beginPath();x.moveTo(X-w/2,Y-h);x.lineTo(X+w/2,Y-h);x.lineTo(X+w/2-4*k,ly);x.lineTo(X-w/2+4*k,ly);x.closePath();fs(x,'#EFD2A2',5);
  if(k>.6){x.globalAlpha=(k-.6)*2.5;ell(x,X-26,Y+20,10,5);x.fillStyle='rgba(190,120,40,.35)';x.fill();ell(x,X+30,Y+34,7,4);x.fill();x.globalAlpha=1}}}
function slice(x,P,a,k=1,bite=0){x.save();x.translate(P[0],P[1]);x.rotate(a);x.scale(k,k);
 x.beginPath();x.moveTo(0,0);x.lineTo(54,-14);x.quadraticCurveTo(60,0,54,14);x.closePath();fs(x,'#FFD95A',4);ln(x,[52,-13],[54,14],8,'#F0A73A');ell(x,30,-2,5,3.5);x.fillStyle='#D6453A';x.fill();ell(x,44,6,4,3);x.fill();
 if(bite){x.fillStyle='#FFF3DA';x.globalCompositeOperation='destination-out';for(const q of [-6,4])ell(x,4,q,8,8),x.fill();x.globalCompositeOperation='source-over'}
 x.restore()}
function watch(x,P){rr(x,P[0]-8,P[1]-10,16,20,5);fs(x,'#3B3F4A',3);ell(x,P[0],P[1],6,6);fs(x,'#FFFFFF',2.5)}

// ---------------- the cast ----------------
const COU_W=[walker({x0:275,x1:455,t0:6.3,t1:7.0,n:4,lift:34}),walker({x0:455,x1:265,t0:47.3,t1:48.2,n:4,lift:28})];
const CUS_W=[walker({x0:900,x1:715,t0:8.35,t1:9.55,n:4,lift:22,g:16}),walker({x0:715,x1:680,t0:31.2,t1:31.55,n:1,lift:20})];
const SEAT=[85,-140],FOOT=[152,-46],BAR=[214,-262];   // scooter local points
const OVER=[26,-150], BOXR=[83,-170];                 // left hand under the box, right hand steadying its far end
function boxFront(t){// bottom centre of the box when held in front (after the door opens)
 return [kf(t,[[31.3,505],[36.9,505],[37.4,488]]),1126]}

const fastKnock=(p,t)=>toRig(p,[lerp(528,547,Math.abs(Math.sin((t-21.3)*15))),1060]);
function courier(t){const p={x:455,y:FL,s:S,col:COL.cou,acc:'cap',turn:.6,f:{},finger:{},kneeDir:0};let A,ride=false;
 const tk=talkOf('cou',t);
 if(t<5.95||t>=48.5){// on the scooter (local coordinates; drawn inside the ride transform)
  ride=true;p.x=SEAT[0];p.y=SEAT[1]+150*S;p.feet={l:[FOOT[0]-4,FOOT[1]],r:[FOOT[0]+6,FOOT[1]]};p.kneeDir=1;p.noSkate=true;
  const bar=toRig(p,BAR);A=[OVER[0],OVER[1],bar[0],bar[1]];p.lean=.12;
  p.f=t<6?{look:[1,0],mouth:'grin',browAng:.4}:{look:[1,0],mouth:'chew',chew:Math.abs(Math.sin(t*9)),eyes:'happy',slice:true};
  if(t<6)p.f=t<5.5?{look:[1,0],mouth:'grin',browAng:.4}:{look:[1,0],eyes:'wide',mouth:'teeth',brow:.6}}
 else if(t<6.3){// hop off: hip from the seat to standing
  const k=ease(seg(t,5.95,6.3)),w=COU_W[0].at(6.3),X=scootX(t);p.x=lerp(X+SEAT[0],275,k);p.y=lerp(FL+SEAT[1]+150*S+0,FL,k);
  p.feet={l:[lerp(X+FOOT[0]-4,w.l[0],k),lerp(FL+FOOT[1],FL,k)-30*Math.sin(Math.PI*k)],r:[lerp(X+FOOT[0]+6,w.r[0],k),lerp(FL+FOOT[1],FL,k)-30*Math.sin(Math.PI*k)]};p.noSkate=true;p.kneeDir=1;
  const bar=toRig({x:p.x,y:p.y,s:S},[X+BAR[0],FL+BAR[1]]);A=[OVER[0],OVER[1],lerp(bar[0],BOXR[0],k),lerp(bar[1],BOXR[1],k)];p.f={look:[1,0],mouth:'teeth',browAng:.4}}
 else{
  const w=walkAt(COU_W,t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?w.dir:0;
  if(t>=48.2){// sit back down on the scooter
   const k=ease(seg(t,48.2,48.5)),X=scootX(t);p.x=lerp(265,X+SEAT[0],k);p.y=lerp(FL,FL+SEAT[1]+150*S,k);
   p.feet={l:[lerp(w.l[0],X+FOOT[0]-4,k),lerp(FL,FL+FOOT[1],k)-30*Math.sin(Math.PI*k)],r:[lerp(w.r[0],X+FOOT[0]+6,k),lerp(FL,FL+FOOT[1],k)-30*Math.sin(Math.PI*k)]};p.noSkate=true;p.kneeDir=1;p.turn=.6;
   const bar=toRig({x:p.x,y:p.y,s:S},[X+BAR[0],FL+BAR[1]]);A=mixA([OVER[0],OVER[1],BOXR[0],BOXR[1]],[OVER[0],OVER[1],bar[0],bar[1]],k);p.f={look:[1,0],mouth:'chew',chew:Math.abs(Math.sin(t*9)),eyes:'happy',slice:true}}
  else if(t<7.0){const kr=toRig(p,[526,1078]),k=ease(seg(t,6.72,7.0));A=[OVER[0],OVER[1]+Math.sin(t*20)*3,lerp(BOXR[0],kr[0],k),lerp(BOXR[1]+Math.sin(t*20)*3,kr[1],k)];p.f={look:[1,0],mouth:'teeth',browAng:.45}}
  else if(t<8.15){// knock knock knock on the outside of the door
   const hits=[7.08,7.30,7.48,7.66,7.86,8.02];let q=0;for(const h of hits){const d=t-h;q=Math.max(q,d>-.09&&d<0?1-(-d/.09):d>=0&&d<.07?1-d/.07:0)}
   const hand=toRig(p,[lerp(526,547,ease(q)),1078]);A=[OVER[0],OVER[1],hand[0],hand[1]];p.f={look:[1,0],mouth:'smile',browAng:.35}}
  else if(t<31.3){p.turn=.6;let R=BOXR;
   if(t<9.9)R=kv(t,[[8.15,[60,-210]],[8.4,[86,-292]],[9.6,[86,-292]],[9.9,BOXR]]);
   else if(t<14.0){p.f.turn=t>9.95&&t<10.9?-.4:.6;R=kv(t,[[9.9,BOXR],[10.2,[94,-298]],[11.6,[94,-298]],[11.9,BOXR]]);if(t>10.2&&t<11.6)p.finger.r=-Math.PI/2;
    if(t>12.2&&t<13.9){const tap=Math.max(0,Math.sin((t-12.2)*13));p.feet.r=[p.feet.r[0],FL-12*tap]}}
   else if(t<16.2){const sh=Math.sin(t*16)*5;R=kv(t,[[14.0,BOXR],[14.25,[78,-232]],[15.9,[78,-232]],[16.2,BOXR]]);if(t>14.25&&t<15.9){R[1]+=sh;p.finger.r=-.15}}
   else if(t<21.3){R=BOXR;if(t>16.6){const tap=Math.max(0,Math.sin((t-16.6)*12));p.feet.r=[p.feet.r[0],FL-12*tap]}
    p.f.turn=(t>18.4&&t<19.2)||(t>20.4&&t<21.0)?-.5:.6}
   else if(t<22.7){const hand=fastKnock(p,t);R=kv(t,[[21.3,BOXR],[21.45,hand]]);if(t>21.45)R=hand}
   else if(t<27.9){R=kv(t,[[22.7,fastKnock(p,22.7)],[23.0,[18,-300]],[25.3,[18,-300]],[25.6,BOXR]]);if(t>23.0&&t<25.3)R[1]+=Math.sin(t*22)*2;
    p.f.turn=t>25.7&&t<26.6?-.5:.6;if(t>23.2){const tap=Math.max(0,Math.sin((t-23.2)*16));p.feet.r=[p.feet.r[0],FL-10*tap]}}
   else{p.f.turn=t<30.97?-.55:t<31.2?-.55:.6;R=BOXR;if(t<30.97)p.dy=Math.sin(t*40)*1.5;else p.dy=-12*seg2(t,30.97,31.03,31.03,31.2)}
   A=[OVER[0],OVER[1],R[0],R[1]];
   // faces through the stall
   const ff=t<9.9?{look:[1,0],mouth:'smile',brow:.3}:t<12.0?{look:t>9.95&&t<10.9?[-1,-.2]:[1,0],mouth:'grin',brow:.4}:t<14.0?{look:[1,0],mouth:'smile',eyes:'happy'}
    :t<16.2?{look:[1,0],mouth:'flat',browAng:.5}:t<21.3?{look:[1,0],mouth:'flat',browAng:.45,sweat:seg(t,18,19)}
    :t<22.7?{look:[1,0],eyes:'wide',mouth:'o',open:.5,brow:1,sweat:1}:t<27.9?{look:t>25.7&&t<26.6?[-1,-.2]:[1,0],eyes:'wide',mouth:'wavy',brow:.8,sweat:1}
    :t<30.97?{look:[-1,-.3],eyes:'wide',mouth:'teeth',brow:1.1,sweat:1}:{eyes:'wide',mouth:'o',open:.7,brow:1.2,look:[-1,-.3]};
   Object.assign(p.f,ff);p.f.turn=p.f.turn??p.turn;if(t>9.95&&t<10.9)p.f.turn=-.4}
  else if(t<47.3){// door open: box in front, then the bite
   p.turn=.6;const B=boxFront(t),L=toRig(p,[B[0]-62,B[1]+2]),Rb=toRig(p,[B[0]+62,B[1]+2]);
   const down=ease(seg(t,31.3,31.75)),back=ease(seg(t,46.9,47.3));A=mixA([OVER[0],OVER[1],BOXR[0],BOXR[1]],[L[0],L[1],Rb[0],Rb[1]],down);
   if(t>38.1){const lidF=toRig(p,[B[0]+10,B[1]-50]),piz=toRig(p,[B[0]+30,B[1]-30]),mouth=toRig(p,[513,1005]),hold=toRig(p,[515,1040]),point=[-62,-292];
    const R=kv(t,[[38.1,[Rb[0],Rb[1]]],[38.32,lidF],[38.55,toRig(p,[B[0]+14,B[1]-140])],[38.75,piz],[38.95,piz],[39.2,mouth],[39.4,mouth],[39.75,hold],[43.2,hold],[43.5,point],[46.85,point],[47.2,toRig(p,[513,1005])]]);
    A=[lerp(A[0],OVER[0],back),lerp(A[1],OVER[1],back),R[0],R[1]]}
   p.f=t<31.75?{eyes:'half',mouth:'flat',look:[1,0]}:t<35.86?{eyes:'half',mouth:'flat',look:[1,0],blink:blinkAt(t,[32.6,34.3])}:t<38.3?{eyes:'half',mouth:'smirk',look:[1,0],browAng:-.2}
    :t<39.2?{eyes:'happy',mouth:'smile',look:[1,.4]}:t<43.3?{eyes:'happy',mouth:'chew',chew:Math.abs(Math.sin(t*9)),look:[1,0]}:t<47.15?{eyes:'half',mouth:'smirk',look:[-1,-.2],browAng:-.2}:{eyes:'happy',mouth:'chew',chew:Math.abs(Math.sin(t*9)),look:[1,0],slice:true};
   if(t>35.86&&t<36.43)p.headDY=4*Math.sin((t-35.86)*14);}
  else{// walk back to the scooter with the box and the slice
   p.turn=-.6;const R=kv(t,[[47.3,[50.4,-282.6]],[47.75,BOXR]]);A=[OVER[0],OVER[1],R[0],R[1]];p.f={look:[-1,0],mouth:'chew',chew:Math.abs(Math.sin(t*9)),eyes:'happy',slice:true}}}
 if(!ride&&t>=7.0&&t<47.3)p.bob=Math.sin(t*2.3+1)*1.4;
 if(tk>.05&&p.f.mouth!='chew')p.f.talk=tk;
 if(t>42.85&&t<43.3)p.f.talk=0;
 p.f.turn=p.f.turn??p.turn;p.hands={l:[A[0],A[1]],r:[A[2],A[3]]};if(!ride)p.id='courier';return {p,ride}}

const SAFETY=[16.3,17.75];
function customer(t){const w=walkAt(CUS_W,t),p={x:w.cx,y:FL,s:S,col:COL.cus,acc:'nerd',turn:-.6,f:{glasses:true},finger:{},feet:{l:w.l,r:w.r},bob:w.bob,kneeDir:w.moving?w.dir:0};
 if(!w.moving)p.bob=Math.sin(t*2.4)*1.3;
 const tk=talkOf('cus',t);let A=[-50,-124,50,-124];
 const lockH=i=>toRig(p,[WX1+16,LOCK_Y[i]]);
 if(t<8.35){p.turn=t<7.08?-.15:-.5;
  if(t<7.08){A=kv(t,[[.3,[-50,-124,50,-124]],[.75,[-50,-124,102,-292]],[1.6,[-50,-124,102,-292]],[1.85,[-118,-236,118,-236]],[2.8,[-118,-236,118,-236]],[3.05,[-132,-270,40,-170]],[6.4,[-132,-270,40,-170]],[6.8,[-14,-206,14,-204]]]);
   if(t>.7&&t<1.6)p.finger.r=-Math.PI/2;if(t>3.05&&t<6.4)p.finger.l=Math.PI+.1;
   if(t>6.8)A=[-14+Math.sin(t*15)*9,-206+Math.cos(t*15)*3,14-Math.sin(t*15)*9,-204-Math.cos(t*15)*3];
   p.f=t<1.65?{look:[.2,-.1],eyes:'half',mouth:'smirk',browAng:.5}:t<2.9?{look:[0,-.2],mouth:'grin',brow:.8}:t<6.4?{look:[-1,0],mouth:'smirk',browAng:.5,turn:-.4}:{look:[.3,0],mouth:'smirk',browAng:.5,eyes:'happy'}}
  else{p.dy=-10*seg2(t,7.08,7.16,7.16,7.35);A=[-14+Math.sin(t*15)*9,-206+Math.cos(t*15)*3,14-Math.sin(t*15)*9,-204-Math.cos(t*15)*3];
   p.f=t<7.4?{eyes:'wide',mouth:'o',open:.4,brow:1.1,look:[-1,0]}:{look:[-1,0],mouth:'smirk',browAng:.55}}}
 else if(t<12.0){p.turn=-.6;A=[-14+Math.sin(t*15)*9,-206+Math.cos(t*15)*3,14-Math.sin(t*15)*9,-204-Math.cos(t*15)*3];
  p.f=t<9.6?{look:[-1,0],mouth:'smirk',browAng:.55,eyes:'half'}:t<10.9?{look:[-1,0],mouth:'smirk',browAng:.55}:{turn:-.1,look:[.2,.1],mouth:'grin',eyes:'happy',brow:.4}}
 else if(t<31.05){p.turn=-.6;
  // which lock the left hand is on, and the slow twist before each click
  const T=LOCK_T;let L;
  const at=(i,a,b)=>({i,a,b});
  const plan=[[12.0,[-20,-200]],[13.6,lockH(0)],[14.2,lockH(0)],[15.0,lockH(1)],[16.3,lockH(1)],[17.0,lockH(2)],[19.65,lockH(2)],[20.0,lockH(3)],[21.45,lockH(3)],[21.9,lockH(4)],[22.75,lockH(4)],[23.05,lockH(5)],[23.35,lockH(5)],[23.9,lockH(6)],[25.55,lockH(6)],[26.1,lockH(7)],[27.9,lockH(7)],[28.3,toRig(p,[WX1+10,KNOB_Y])],[30.97,toRig(p,[WX1+10,KNOB_Y])],[31.04,toRig(p,[WX1+46,KNOB_Y-6])]];
  // crouch for the low locks (set before reading targets)
  const cr=kf(t,[[22.75,0],[23.0,22],[23.4,22],[23.8,42],[25.6,42],[26.05,60],[27.9,60],[28.3,0]]),le=-.18*seg2(t,25.6,26.05,27.9,28.3)-.1*seg2(t,23.4,23.8,25.6,26.05);
  p.dy=cr;p.lean=le;if(cr>2)p.kneeDir=-1;
  const plan2=plan.map(([tt,v])=>[tt,v]);for(const q of plan2){}
  L=kv(t,plan.map(([tt,v])=>[tt,v]));
  for(let i=0;i<8;i++)if(t>T[i]-.35&&t<T[i]){L[0]+=Math.sin(t*38)*2.5;L[1]+=Math.cos(t*38)*2.5}
  let R=kv(t,[[12.0,[-8,-200]],[13.9,[-8,-200]],[14.3,[40,-170]]]);
  if(t>SAFETY[0]&&t<SAFETY[1]+.3)R=kv(t,[[SAFETY[0],[40,-170]],[SAFETY[0]+.25,[66,-318]],[SAFETY[1],[66,-318]],[SAFETY[1]+.3,[40,-170]]]);
  if(t>SAFETY[0]+.25&&t<SAFETY[1])p.finger.r=-Math.PI/2+Math.sin(t*14)*.35;
  if(t>22.75&&t<28.3)R=mixA(R,[26,-150],seg2(t,22.75,23.1,27.9,28.3));if(t>28.3)R=kv(t,[[28.3,[40,-170]],[28.6,[-66,-214]]]);
  A=[L[0],L[1],R[0],R[1]];
  const ff=t<13.9?{look:[-1,0],eyes:'happy',mouth:'smile',brow:.5}:t<16.3?{look:[-1,.2],mouth:'smirk',eyes:'half',browAng:.4}
   :t<17.75?{turn:-.1,look:[.3,0],mouth:'smirk',eyes:'half',brow:.3}:t<21.5?{look:[-1,.2],mouth:'smirk',eyes:'half',browAng:.35}
   :t<22.3?{turn:-.05,look:[.2,0],mouth:'smirk',eyes:'happy',browAng:.4}:t<28.3?{look:[-1,.4],mouth:'smirk',eyes:'half',browAng:.35}
   :t<30.97?{look:[-.8,.9],mouth:'smirk',eyes:'half',browAng:.4}:{look:[-1,0],eyes:'wide',mouth:'bigGrin',open:.5,brow:1};
  Object.assign(p.f,ff)}
 else{p.turn=-.6;
  if(t<35.86){const out=[toRig(p,[600,1150]),toRig(p,[628,1140])];
   const pl=toRig(p,[WX1+46,KNOB_Y-6]);A=kv(t,[[31.05,[pl[0],pl[1],-66,-214]],[31.3,[-64,-318,64,-318]],[31.6,[-52,-262,52,-262]],[32.4,[-52,-262,52,-262]],[32.6,[-44,-206,40,-206]],[33.8,[-44,-206,40,-206]],[34.3,[out[0][0],out[0][1],out[1][0],out[1][1]]]]);
   if(t>33.19&&t<33.77)p.dy=Math.abs(Math.sin(t*22))*4;
   p.f=t<32.4?{look:[-1,0],eyes:'wide',mouth:'o',open:.6,brow:1.1}:t<33.19?{look:[-1,0],eyes:'happy',mouth:'grin',brow:.6}:t<33.8?{eyes:'happy',mouth:'bigGrin',open:.8,brow:.6}:{look:[-1,0],eyes:'happy',mouth:'grin',brow:.6}}
  else if(t<39.25){const out=[toRig(p,[600,1150]),toRig(p,[628,1140])];A=kv(t,[[35.86,[out[0][0],out[0][1],out[1][0],out[1][1]]],[36.3,[-16,-212,12,-210]],[38.3,[-16,-212,12,-210]],[38.7,[out[0][0],out[0][1]-20,out[1][0],out[1][1]-20]]]);
   p.f=t<38.3?{look:[-1,0],eyes:'happy',mouth:'grin',brow:.6}:{look:[-1,.5],mouth:'smile',brow:.6}}
  else if(t<40.3){A=[toRig(p,[600,1130])[0],toRig(p,[600,1130])[1],toRig(p,[628,1120])[0],toRig(p,[628,1120])[1]];p.f={look:[-1,0],eyes:'wide',mouth:'o',open:1,brow:1.3,gdy:-6*seg2(t,39.25,39.32,39.32,39.6)};p.dy=-8*seg2(t,39.25,39.3,39.3,39.5)}
  else if(t<43.0){A=kv(t,[[40.3,[toRig(p,[600,1130])[0],toRig(p,[600,1130])[1],toRig(p,[628,1120])[0],toRig(p,[628,1120])[1]]],[40.7,[-78,-196,62,-196]]]);p.f={look:[-1,0],eyes:'dot',mouth:'flat',brow:.7,browAng:-.4}}
  else{const sl=seg(t,47.0,47.6)+seg(t,48.9,49.6)*.6;p.dy=10*sl;A=kv(t,[[43.0,[-78,-196,62,-196]],[43.5,[-40,-118,44,-118]]]);A[1]+=8*sl;A[3]+=8*sl;
   p.f={look:[-1,.3],eyes:t<48.9?'wide':'half',mouth:'wavy',brow:t<48.9?1:.3,browAng:-.4,sweat:t<48.9?1:0,tear:seg(t,49.0,49.4),gtilt:.18*seg(t,48.95,49.3),gdy:4*seg(t,48.95,49.3)};p.tilt=.08*seg(t,48.95,49.4)}}
 if(tk>.05)p.f.talk=tk;
 p.f.glasses=true;p.f.turn=p.f.turn??p.turn;p.hands={l:[A[0],A[1]],r:[A[2],A[3]]};p.id='customer';return p}

// ---------------- effects ----------------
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

// ---------------- draw the frame ----------------
let tNow=0;
function drawWorld(x,t){tNow=t;sky(x,t);ground(x);hallway(x,t);wall(x,t);
 const C=courier(t),U=customer(t);
 // the open door hangs behind the customer
 door(x,t);
 // the scooter, and the courier while he rides it
 if(scootX(t)>-700){x.save();rideT(x,t);
  if(t<5.8&&t>3.8){const ph=frac(t*3);for(let i=0;i<2;i++)puff(x,-60-i*40,-40,frac(ph+i*.5),.7)}
  scooter(x,t);if(C.ride){C.p.mirror=scootFlip(t)<0;const h=guy(x,C.p,t);pizzaBox(x,[h.l[0]+4,h.l[1]-10],0,0,t,scootFlip(t))}x.restore();
  if(t>5.5&&t<6.4)for(let i=0;i<3;i++)puff(x,scootX(t)-10-i*24,FL-14,seg(t,5.5+i*.08,6.3+i*.08),.8);
  if(t>48.5&&t<49.1)for(let i=0;i<4;i++)puff(x,scootX(t)+40+i*40,FL-30-(i%2)*40,seg(t,48.5+i*.04,49.1),.9);
  if(t>3.8&&t<5.6)speedLines(x,scootX(t)-140,FL-330,1,t);if(t>48.9&&t<50.4)speedLines(x,scootX(t)+340,FL-330,-1,t)}
 // people
 const hu=guy(x,U,t);
 watch(x,hu.r);
 let hc=null;if(!C.ride){hc=guy(x,C.p,t);
  // the pizza box: overhead, then in front of him, lid open, one slice gone
  const carry=[hc.l[0]+4,hc.l[1]-10];
  if(t<31.3){pizzaBox(x,carry,0,0,t)}
  else if(t>=31.3&&t<47.3){const B=boxFront(t),down=ease(seg(t,31.3,31.75)),back=ease(seg(t,46.9,47.3)),P=mixA(mixA(carry,B,down),carry,back);
   const lid=seg(t,38.3,38.6),sl=t>38.85?1:0;pizzaBox(x,P,lid,sl,t);
   if(t>38.85&&t<47.15){const ang=t>43.4&&t<47.0?Math.PI+.12:Math.atan2(985-hc.r[1],467-hc.r[0]);slice(x,[hc.r[0],hc.r[1]],ang,.9,t>39.25?1:0)}}
  else if(t>=47.3){const k=ease(seg(t,48.2,48.5));pizzaBox(x,carry,1-k,1,t)}}
 // effects
 const HU=hu.head;
 for(let i=0;i<8;i++){const d=t-LOCK_T[i];if(d>0&&d<.55){const Y=LOCK_Y[i];txt(x,'click!',WX1+70+d*30,Y-20-d*40,24,'#FFFFFF',INK,6);star(x,WX1+30,Y,14,1-d/.55)}}
 bubble(x,HU[0]+40,HU[1]-140,'3...',pop(t,28.0,28.85),{size:40,tail:[-30,90]});bubble(x,HU[0]+40,HU[1]-140,'2...',pop(t,28.97,29.85),{size:40,tail:[-30,90]});bubble(x,HU[0]+40,HU[1]-140,'1...',pop(t,29.97,30.9),{size:40,tail:[-30,90]});
 if(scootX(t)>-300)burst(x,scootX(t)-50,FL-500,'BEEP!',pop(t,30.97,32.2),t,'#FF5A4E',50);
 if(hc){bang(x,hc.head[0]+10,hc.head[1]-130,pop(t,21.4,22.4),t)}
 bang(x,HU[0]-10,HU[1]-130,pop(t,39.25,40.3),t);
 // little dust when the door slams
 if(t>31.15&&t<31.7)for(let i=0;i<3;i++)puff(x,WX1+PW-10,FL-40-i*130,seg(t,31.15+i*.03,31.7),.6);
 for(const W_ of COU_W)for(const pt of W_.plants){const u=(t-pt)/.45;if(u>0&&u<1)puff(x,W_.at(pt).cx-28*W_.dir,FL-10,u,.6)}}

// ---------------- caption, subtitles, grade ----------------
const CAPTION=['pov: late pizza = free pizza,','so you install 8 locks'];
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
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F355}',56+w2+16,178+78-2);x.restore();
 subtitle(x,t)}

const B0=[540,1000,1.1],CL=[650,1080,1.7],CL2=[648,1082,1.76],PUSH=[560,1060,1.3],EAT=[520,1080,1.45],EAT2=[518,1078,1.52],SP=[SXP-37,1135,3.2],SP2=[SXP-37,1142,3.5];
const CK=[[3.85,B0],[4.2,CL],[5.2,CL2],[5.55,B0],[27.9,B0],[30.92,PUSH],[31.0,B0],[38.2,B0],[38.55,EAT],[43.35,EAT2],[43.95,SP],[46.95,SP2],[47.35,B0]];
// a slow breathing drift keeps the wide shot alive between the punch-ins
const CAM=t=>{const v=kv(t,CK);return {x:v[0]+Math.sin(t*.7)*3,y:v[1]+Math.cos(t*.55)*2.5,z:v[2]*(1+.007*Math.sin(t*.43))}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:.4,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#9AD8F7';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {courier:COU_W.flatMap(w=>w.plants),customer:CUS_W.flatMap(w=>w.plants)}}};

// sound cues (seconds); audio_mix.py places the effects and voices on these
say(3.3,'moped_in');say(5.55,'skid');say(5.95,'hop');say(6.6,'knock');
LOCK_T.forEach((t,i)=>say(t,'click',{i}));
say(16.3,'pop');say(21.4,'alert');say(21.45,'knock_fast');say(28.0,'count');say(28.97,'count');say(29.97,'count');
say(30.97,'beep');say(31.0,'dooropen');say(31.18,'doorbang');say(33.19,'laugh');
say(38.3,'boxopen');say(39.25,'bite');say(39.27,'alert2');say(43.4,'whoosh');say(44.05,'ding');
say(48.25,'sit');say(48.55,'flip');say(48.6,'moped_out');say(48.95,'trombone');
