// ===== "pov: the smartest business duo in town" =====
// One sunny street, one wide shot. A guy on a balcony waters passers-by with a watering can,
// his partner below sells them umbrellas. Then the partner comes to celebrate under the balcony.
const DUR=13.6, CUTS=[0,136,272,408];          // three invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1574, BFL=1560, SPOT=487, CS=1.15, AX=270, AF=905, AS=1.1, BX=858;
const COL={A:'#8E5BD8',B:'#E5483B',C1:'#3D8EEA',C2:'#F07FB0'};
const XPT=[672,1290];                            // where money and umbrella change hands, over the counter's left end
const TAU=Math.PI*2;
const frac=v=>v-Math.floor(v);
const hash=n=>frac(Math.sin(n*127.1+311.7)*43758.5453);
function shade(hex,k){const n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,f=v=>Math.round(v*(1-k));return `rgb(${f(r)},${f(g)},${f(b)})`}
function rr(x,X,Y,w,h,r){x.beginPath();x.roundRect(X,Y,w,h,r)}
function fs(x,fill,lw=6,stroke=INK){if(fill){x.fillStyle=fill;x.fill()}if(lw){x.lineWidth=lw;x.strokeStyle=stroke;x.lineJoin='round';x.lineCap='round';x.stroke()}}
function seg2(t,a,b,c,d){return seg(t,a,b)*(1-seg(t,c,d))}
function ln(x,a,b,w,c=INK){x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineWidth=w;x.strokeStyle=c;x.lineCap='round';x.stroke()}
function ell(x,X,Y,rx,ry,a=0){x.beginPath();x.ellipse(X,Y,Math.max(.1,rx),Math.max(.1,ry),a,0,TAU)}

// ---------------- walking: planted feet, one foot at a time ----------------
// walker({x0,x1,t0,t1,n,g,lift,fy}): n steps along x, then a short step that brings the feet together.
function walker(o){const D=o.x1-o.x0,dir=Math.sign(D)||1,N=o.n+1,dt=(o.t1-o.t0)/N,lead=dir>0?'r':'l',trail=dir>0?'l':'r',g=o.g||18,lift=o.lift||30;
 const ev=[];const pos={l:0,r:0};for(let k=1;k<=N;k++){let f,to;if(k<=o.n){f=k%2?lead:trail;to=k==o.n?D:D*Math.min(1,(k+.5)/o.n)}else{f=o.n%2?trail:lead;to=D}ev.push({k,f,from:pos[f],to});pos[f]=to}
 const w={o,dir,t0:o.t0,t1:o.t1,plants:ev.map(e=>o.t0+e.k*dt),
  at(t){const tt=clamp(t,o.t0,o.t1),q=(tt-o.t0)/dt;let k=Math.min(N,Math.floor(q)+1),f=q-(k-1);if(t>=o.t1){k=N;f=1}
   const cur={l:0,r:0};let lifted=null,lf=0;for(const e of ev){if(e.k<k)cur[e.f]=e.to;else if(e.k==k){cur[e.f]=lerp(e.from,e.to,ease(f));lifted=e.f;lf=Math.sin(f*Math.PI)}}
   const s=o.s||CS,moving=t>o.t0&&t<o.t1,cx=o.x0+D*ramp(t,o.t0,o.t1,.18);
   const L=[o.x0+cur.l-g*s,(o.fy||FL)-(lifted=='l'&&moving?lf*lift*s:0)],R=[o.x0+cur.r+g*s,(o.fy||FL)-(lifted=='r'&&moving?lf*lift*s:0)];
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
/* guy(x,p,t): p = {x,y (ground, world), s, col, dy (upper body down, rig), bob, lean, feet:{l,r} world,
   hands:{l,r} rig, kneeDir, turn, tilt, f (face), wet (0..1), soak (time soaked)}
   Returns world hand points so props can be drawn in hand. */
function guy(x,p,t){const s=p.s,dy=(p.dy||0)+(p.bob||0),hip=[0,RG.hipY+dy],le=p.lean||0;
 x.save();x.translate(p.x,p.y);x.scale(s,s);
 // legs
 const fl=p.feet?toRig(p,p.feet.l):[-20,0],fr=p.feet?toRig(p,p.feet.r):[20,0],kd=p.kneeDir||0,out={};
 for(const [k,ft,side] of [['l',fl,-1],['r',fr,1]]){const h=[side*RG.hipX,hip[1]],r=ikPick(h,ft,RG.th,RG.sh,kd||side);
  x.beginPath();x.moveTo(h[0],h[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=9.5;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  const td=kd||side*.5;ell(x,r.h[0]+td*7,r.h[1]-2,15,8);x.fillStyle=INK;x.fill()}
 // torso
 const sh=p.wet?shade(p.col,.16*p.wet):p.col;
 x.save();if(le){x.translate(hip[0],hip[1]);x.rotate(le);x.translate(-hip[0],-hip[1])}
 const tT=RG.tT+dy,tB=RG.tB+dy;
 const torso=()=>{x.beginPath();x.moveTo(-30,tT);x.lineTo(30,tT);x.quadraticCurveTo(39,tT,40,tT+16);x.lineTo(44,tB-14);x.quadraticCurveTo(45,tB,30,tB);x.lineTo(-30,tB);x.quadraticCurveTo(-45,tB,-44,tB-14);x.lineTo(-40,tT+16);x.quadraticCurveTo(-39,tT,-30,tT);x.closePath()};
 torso();x.fillStyle=sh;x.fill();x.save();torso();x.clip();x.fillStyle='rgba(0,0,0,.13)';x.fillRect(18,tT-5,40,200);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(-40,tT-5,12,200);
 x.fillStyle='rgba(0,0,0,.14)';x.beginPath();x.moveTo(-14,tT);x.lineTo(0,tT+16);x.lineTo(14,tT);x.closePath();x.fill();x.restore();
 torso();fs(x,null,6.5);x.restore();
 // head
 const hc=rot([0,RG.hY+dy+(p.headDY||0)],hip,le);
 x.save();x.translate(hc[0],hc[1]);x.rotate(le+(p.tilt||0));
 ell(x,0,0,RG.hr,RG.hr);x.fillStyle='#E9E8EF';x.fill();x.save();ell(x,0,0,RG.hr,RG.hr);x.clip();ell(x,-8,-8,RG.hr,RG.hr);x.fillStyle='#FFFFFF';x.fill();
 if(p.wet){const fr_=p.soak!=null?clamp(1-(t-p.soak)/2.2,.25,1):.3;x.fillStyle=`rgba(120,205,255,${.45*fr_*p.wet})`;x.beginPath();x.moveTo(-70,-70);x.lineTo(70,-70);x.lineTo(70,-34);
  for(let i=6;i>=-6;i--){x.lineTo(i*11,-34+((i%2)?24:8)*fr_)}x.closePath();x.fill();
  x.strokeStyle=`rgba(90,180,240,${.55*p.wet})`;x.lineWidth=4;x.lineCap='round';for(const [a,b] of [[-34,-8],[-8,14],[22,0],[40,-14]]){x.beginPath();x.moveTo(a,-50);x.lineTo(a,b);x.stroke()}}
 x.restore();ell(x,0,0,RG.hr,RG.hr);fs(x,null,6.5);
 face(x,p.f||{},t);
 if(p.wet)drips(x,p,t);
 x.restore();
 // arms
 const hands={},overs={};
 for(const [k,side] of [['l',-1],['r',1]]){const sh0=rot([side*RG.shX,RG.shY+dy],hip,le);const tg=(p.hands&&p.hands[k])||[side*50,-124+dy*.6];
  const r=ikPick(sh0,tg,RG.ua,RG.fa,p.elbow&&p.elbow[k]?p.elbow[k]:side);overs[k]=r.over;
  x.beginPath();x.moveTo(sh0[0],sh0[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=9.5;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();
  ell(x,r.h[0],r.h[1],9.5,9.5);x.fillStyle=INK;x.fill();hands[k]=r.h}
 if(p.wet)for(const k of ['l','r'])if(hash(k.charCodeAt(0)+p.s)>-1){const ph=frac((t+(k=='l'?.21:.53))/.62);x.globalAlpha=(1-ph)*p.wet;drop(x,hands[k][0],hands[k][1]+12+ph*ph*70,6);x.globalAlpha=1}
 x.restore();
 if(p.id)report(p.id,{x:p.x,y:p.y,s:s,face:1,_h:hands,_over:overs,_w:p.feet?{l:p.feet.l,r:p.feet.r}:null});
 return {l:toW(p,hands.l),r:toW(p,hands.r),head:toW(p,hc)}}
function drop(x,X,Y,r){x.beginPath();x.moveTo(X,Y-r*1.8);x.quadraticCurveTo(X+r,Y-r*.2,X+r,Y+r*.3);x.arc(X,Y+r*.3,r,0,Math.PI);x.quadraticCurveTo(X-r,Y-r*.2,X,Y-r*1.8);x.closePath();x.fillStyle='#8AD8FF';x.fill();x.lineWidth=2.2;x.strokeStyle='#2C86C4';x.stroke()}
function drips(x,p,t){const pts=[[-46,30],[50,24],[-18,58],[24,56],[-58,-4]];pts.forEach((q,i)=>{const per=.5+i*.09,ph=frac((t+i*.31)/per);x.globalAlpha=(1-ph)*p.wet;drop(x,q[0],q[1]+ph*ph*85,6.5);x.globalAlpha=1})}

// face: eyes, brows, mouth, sweat. Head centre is (0,0), radius 60.
function face(x,f,t){const fx=(f.turn||0)*15,lk=f.look||[0,0],ey=-6+lk[1]*5;x.lineCap='round';x.lineJoin='round';
 for(const side of [-1,1]){const ex=fx+side*19+lk[0]*5,typ=(side<0?f.eyesL:f.eyesR)||f.eyes||'dot',bl=f.blink||0;
  if(typ=='dot'){ell(x,ex,ey,7.5,10*(1-bl*.9)+.5);x.fillStyle=INK;x.fill();if(bl<.5){ell(x,ex-2.2,ey-3.5,2.3,2.3);x.fillStyle='#fff';x.fill()}}
  else if(typ=='happy'){x.beginPath();x.arc(ex,ey+5,8.5,Math.PI*1.05,Math.PI*1.95);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
  else if(typ=='squeeze'){x.beginPath();x.moveTo(ex-side*8,ey-8);x.lineTo(ex+side*6,ey);x.lineTo(ex-side*8,ey+8);x.lineWidth=5.5;x.strokeStyle=INK;x.stroke()}
  else if(typ=='wide'){ell(x,ex,ey,12.5,13.5);fs(x,'#fff',4);ell(x,ex+lk[0]*4,ey+lk[1]*4,4.8,4.8);x.fillStyle=INK;x.fill()}
  else if(typ=='half'){x.beginPath();x.arc(ex,ey-1,11,0,Math.PI);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=4;x.strokeStyle=INK;x.stroke();ell(x,ex+lk[0]*3,ey+4+(bl?-2:0),4.6,4.6*(1-bl*.8));x.fillStyle=INK;x.fill();ln(x,[ex-13,ey-1],[ex+13,ey-1],5)}
  else if(typ=='closed'){ln(x,[ex-9,ey],[ex+9,ey],5)}
  // brow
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

// ---------------- props ----------------
function umbrella(x,H,ang,open,col,s){x.save();x.translate(H[0],H[1]);x.rotate(ang+Math.PI/2);x.scale(s,s);
 ln(x,[0,16],[0,-146],6.5);x.beginPath();x.moveTo(0,14);x.lineTo(0,30);x.quadraticCurveTo(0,44,-12,44);x.quadraticCurveTo(-24,44,-25,32);x.lineWidth=8;x.strokeStyle=INK;x.lineCap='round';x.stroke();
 const w=lerp(13,128,open),h=lerp(112,64,open),rim=-146+h;
 const dome=()=>{x.beginPath();x.moveTo(-w,rim);x.bezierCurveTo(-w,rim-h*1.25,w,rim-h*1.25,w,rim);if(open>.5){const n=6;for(let i=n-1;i>=0;i--){const xa=-w+2*w*(i+1)/n,xb=-w+2*w*i/n;x.quadraticCurveTo((xa+xb)/2,rim-16*open,xb,rim)}}else x.quadraticCurveTo(0,rim+10,-w,rim);x.closePath()};
 dome();x.fillStyle=col;x.fill();x.save();dome();x.clip();x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(-w*.15,rim-h);x.lineTo(-w*.55,rim+4);x.lineTo(-w*.25,rim+4);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.12)';x.fillRect(w*.35,rim-h*1.2,w,h*1.4);x.restore();
 if(open>.5){x.lineWidth=3;x.strokeStyle='rgba(35,27,34,.55)';for(let i=1;i<6;i++){const xb=-w+2*w*i/6;x.beginPath();x.moveTo(0,rim-h*.93);x.quadraticCurveTo(xb*.7,rim-h*.6,xb,rim-2);x.stroke()}}
 dome();fs(x,null,5);ln(x,[0,rim-h*.92],[0,rim-h*.92-16],6);x.restore()}
function bill(x,P,ang,s,droop=0){x.save();x.translate(P[0],P[1]);x.rotate(ang);x.scale(s,s);
 x.beginPath();x.moveTo(-14,-2);x.lineTo(14,-2);x.quadraticCurveTo(15+droop*10,-28,13+droop*18,-54+droop*8);x.lineTo(-15+droop*18,-54+droop*8);x.quadraticCurveTo(-13+droop*10,-28,-14,-2);x.closePath();
 x.fillStyle='#7CC576';x.fill();x.lineWidth=3.5;x.strokeStyle=INK;x.stroke();
 x.fillStyle='#2F7A38';x.font='bold 20px Pop, sans-serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(droop*9,-28);x.rotate(-Math.PI/2+droop*.3);x.fillText('$',0,1);x.restore();x.restore()}
function fan(x,P,ang,s,droop){for(const [i,a] of [[0,-.55],[1,-.2],[2,.15],[3,.5]].map(v=>v))bill(x,P,ang+a*(1-droop*.5)+droop*.9,s,droop);}
// watering can, local units (rig), origin at body centre
const CANP={handle:[-10,-62],back:[-42,2],rose:[100,-48],hole:[-14,-33]};
function canPt(C,ang,s,q){const c=Math.cos(ang),n=Math.sin(ang);return [C[0]+(q[0]*c-q[1]*n)*s,C[1]+(q[0]*n+q[1]*c)*s]}
function wateringCan(x,C,ang,s){x.save();x.translate(C[0],C[1]);x.rotate(ang);x.scale(s,s);
 x.beginPath();x.moveTo(30,4);x.lineTo(90,-48);x.lineTo(98,-40);x.lineTo(34,20);x.closePath();fs(x,'#29A39C',5);
 x.save();x.translate(100,-48);x.rotate(-.75);rr(x,-9,-15,18,30,5);fs(x,'#3FC1B8',5);x.restore();
 x.beginPath();x.moveTo(-32,-30);x.quadraticCurveTo(-14,-80,14,-31);x.lineWidth=14;x.strokeStyle=INK;x.lineCap='round';x.stroke();x.lineWidth=6;x.strokeStyle='#29A39C';x.stroke();
 x.beginPath();x.moveTo(-36,-32);x.lineTo(36,-32);x.lineTo(42,32);x.lineTo(-42,32);x.closePath();x.fillStyle='#3FC1B8';x.fill();x.save();x.clip();x.fillStyle='rgba(0,0,0,.14)';x.fillRect(16,-40,40,80);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(-30,-40,10,80);x.restore();
 x.beginPath();x.moveTo(-36,-32);x.lineTo(36,-32);x.lineTo(42,32);x.lineTo(-42,32);x.closePath();fs(x,null,5.5);
 ell(x,-14,-33,13,4);fs(x,'#1E6F69',4);ln(x,[-38,8],[39,8],4,'rgba(35,27,34,.5)');x.restore()}

// ---------------- water ----------------
function qb(S,C,T,u){return [(1-u)*(1-u)*S[0]+2*(1-u)*u*C[0]+u*u*T[0],(1-u)*(1-u)*S[1]+2*(1-u)*u*C[1]+u*u*T[1]]}
function shower(x,S,T,t0,t1,t){const hd=seg(t,t0,t0+.13),tl=seg(t,t1,t1+.15);if(hd<=0||tl>=1)return;const C=[S[0]+40,S[1]+30];
 const full=Math.min(hd,1-tl);x.save();x.globalAlpha=.26*full;x.beginPath();const a=qb(S,C,T,tl),b=qb(S,C,T,hd),sa=lerp(10,48,tl),sb=lerp(10,48,hd);
 x.moveTo(a[0]-sa,a[1]);x.lineTo(b[0]-sb,b[1]);x.lineTo(b[0]+sb,b[1]);x.lineTo(a[0]+sa,a[1]);x.closePath();x.fillStyle='#8FDBFF';x.fill();x.restore();
 for(let i=0;i<11;i++)for(let j=0;j<8;j++){const hz=hash(i*13.1+j*7.7),u=frac(j/8+t*3.4+hz*.6);if(u<tl||u>hd)continue;const P=qb(S,C,T,u),o=(i/10-.5)*lerp(14,120,u)+(hz-.5)*14,sz=.7+hz*.5;
  x.save();x.translate(P[0]+o,P[1]);x.rotate(o*.004);ell(x,0,0,3.4*sz,9*sz);x.fillStyle='#8FDBFF';x.fill();x.lineWidth=2;x.strokeStyle='#2C86C4';x.stroke();x.restore()}}
function splashFx(x,T,t0,t1,t,big){const n=big?24:12,life=big?.6:.42,G=1900,dt=.06;for(let m=0;m*dt<=t1-t0;m++){const st=t0+m*dt,tau=t-st;if(tau<0||tau>life)continue;
 for(let k=0;k<n;k++){const r1=hash(m*37+k*7.3+(big?500:0)),r2=hash(m*11.7+k*3.1+9),a=-Math.PI+.35+r1*(Math.PI-.7),v=(big?380:260)+r2*(big?520:260);
  const X=T[0]+Math.cos(a)*v*tau,Y=T[1]+Math.sin(a)*v*tau+.5*G*tau*tau;x.globalAlpha=1-tau/life;drop(x,X,Y,big?7.5:5.5);x.globalAlpha=1}}}
function dumpFx(x,O,T,t0,t1,t){const hd=seg(t,t0,t0+.17),tl=seg(t,t1,t1+.2);if(hd<=0||tl>=1)return;
 const P=u=>{const c1=[O[0]+90,O[1]-20],c2=[T[0]+10,T[1]-260],v=1-u;return [v*v*v*O[0]+3*v*v*u*c1[0]+3*v*u*u*c2[0]+u*u*u*T[0],v*v*v*O[1]+3*v*v*u*c1[1]+3*v*u*u*c2[1]+u*u*u*T[1]]};
 const L=[],R=[];for(let u=tl;u<=hd+1e-6;u+=.025){const a=P(u),b=P(Math.min(1,u+.01)),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=lerp(22,62,u)+Math.sin(u*14-t*34)*7;L.push([a[0]-dy/l*w,a[1]+dx/l*w]);R.push([a[0]+dy/l*w,a[1]-dx/l*w])}
 if(L.length<2)return;x.beginPath();x.moveTo(L[0][0],L[0][1]);for(const q of L)x.lineTo(q[0],q[1]);for(let i=R.length-1;i>=0;i--)x.lineTo(R[i][0],R[i][1]);x.closePath();fs(x,'#7DD3FF',4.5,'#2B86C8');
 x.save();x.globalAlpha=.65;x.beginPath();for(let i=0;i<L.length;i++){const q=[lerp(L[i][0],R[i][0],.3),lerp(L[i][1],R[i][1],.3)];i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.lineWidth=9;x.strokeStyle='#C8F0FF';x.lineCap='round';x.stroke();x.restore()}
function crown(x,T,t0,t){const k=seg(t,t0,t0+.25);if(k<=0||k>=1)return;x.save();x.globalAlpha=1-k;for(let i=0;i<11;i++){const a=-Math.PI+.2+i*(Math.PI-.4)/10,r0=60,r1=60+150*ease(k);
 x.beginPath();x.moveTo(T[0]+Math.cos(a-.08)*r0,T[1]+Math.sin(a-.08)*r0*.6);x.lineTo(T[0]+Math.cos(a)*r1,T[1]+Math.sin(a)*r1*.8);x.lineTo(T[0]+Math.cos(a+.08)*r0,T[1]+Math.sin(a+.08)*r0*.6);x.closePath();fs(x,'#8FDBFF',3,'#2C86C4')}x.restore()}

// ---------------- the world ----------------
function sky(x,t){const g=x.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#2A90DE');g.addColorStop(1,'#BFE8FB');x.fillStyle=g;x.fillRect(-600,-600,2300,2200);
 const S=[884,430],gl=x.createRadialGradient(S[0],S[1],60,S[0],S[1],330);gl.addColorStop(0,'rgba(255,246,180,.85)');gl.addColorStop(1,'rgba(255,246,180,0)');x.fillStyle=gl;x.fillRect(S[0]-340,S[1]-340,680,680);
 x.save();x.translate(S[0],S[1]);x.rotate(t*.12);x.fillStyle='rgba(255,232,120,.55)';for(let i=0;i<12;i++){x.rotate(TAU/12);x.beginPath();x.moveTo(-16,-102);x.lineTo(16,-102);x.lineTo(0,-170-(i%2)*26);x.closePath();x.fill()}x.restore();
 ell(x,S[0],S[1],86,86);fs(x,'#FFD739',6,'#F0A51C');ell(x,S[0]-20,S[1]-22,44,40);x.fillStyle='rgba(255,250,200,.55)';x.fill();
 cloud(x,690+t*7,300,.85);cloud(x,1010-t*4,660,.62);cloud(x,330+t*3,-20,.7)}
function cloud(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);const p=()=>{x.beginPath();x.moveTo(-120,30);x.arc(-80,10,42,Math.PI*.6,Math.PI*1.6);x.arc(-20,-20,60,Math.PI*1.1,Math.PI*1.9);x.arc(55,-4,48,Math.PI*1.3,Math.PI*.15);x.lineTo(-120,30);x.closePath()};
 p();x.fillStyle='#fff';x.fill();x.save();p();x.clip();x.fillStyle='rgba(150,200,235,.35)';x.fillRect(-200,14,400,60);x.restore();x.restore()}
function skyline(x){const B=[[520,1040,120,'#A7C3E4'],[630,1130,110,'#94B4DC'],[730,980,140,'#B5CDEB'],[860,1090,100,'#9DBBE0'],[950,1010,150,'#AEC8E8']];
 for(const [X,Y,w,c] of B){rr(x,X,Y,w,1460-Y,4);fs(x,c,3,'#7593BE');x.fillStyle='rgba(255,255,255,.4)';for(let yy=Y+26;yy<1420;yy+=56)for(let xx=X+18;xx<X+w-20;xx+=34)x.fillRect(xx,yy,16,24)}}
function street(x){x.fillStyle='#DCD6CE';x.fillRect(-400,1452,1900,176);x.strokeStyle='#C2BBB1';x.lineWidth=3;
 x.beginPath();x.moveTo(-400,1536);x.lineTo(1500,1536);for(let X=-280;X<1500;X+=140){x.moveTo(X,1452);x.lineTo(X-14,1628)}x.stroke();
 x.fillStyle='#C9C2B8';x.fillRect(-400,1626,1900,18);x.fillStyle='#A39C92';x.fillRect(-400,1644,1900,22);
 const g=x.createLinearGradient(0,1666,0,1920);g.addColorStop(0,'#55575F');g.addColorStop(1,'#686A72');x.fillStyle=g;x.fillRect(-400,1666,1900,600);
 x.fillStyle='#F1EEE6';for(let X=-300;X<1500;X+=220)x.fillRect(X,1812,110,14);ln(x,[-400,1626],[1500,1626],3,'#8F887E')}
function windowW(x,X,Y,w,h,glass){rr(x,X-8,Y-8,w+16,h+16,6);fs(x,'#FFF4E6',5);rr(x,X,Y,w,h,3);fs(x,glass,4);x.save();rr(x,X,Y,w,h,3);x.clip();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(X+w*.2,Y);x.lineTo(X+w*.45,Y);x.lineTo(X,Y+h*.6);x.lineTo(X,Y+h*.3);x.closePath();x.fill();x.restore();
 ln(x,[X+w/2,Y],[X+w/2,Y+h],4);ln(x,[X,Y+h*.45],[X+w,Y+h*.45],4);rr(x,X-14,Y+h+6,w+28,14,4);fs(x,'#EBDCCB',4)}
function building(x){x.beginPath();x.rect(-60,340,580,1114);fs(x,'#F6C9A3',6);x.fillStyle='#E7AE84';x.fillRect(494,343,23,1108);
 rr(x,-70,316,600,36,6);fs(x,'#E09B6C',6);rr(x,-70,1080,600,26,4);fs(x,'#E7AE84',5);x.fillStyle='#D9A27A';x.fillRect(-57,1424,571,27);ln(x,[-60,1424],[517,1424],4);
 windowW(x,72,420,120,150,'#86CDEF');windowW(x,318,420,120,150,'#86CDEF');
 // balcony door behind the balcony guy
 rr(x,186,610,168,300,6);fs(x,'#FFF4E6',5);rr(x,198,622,144,290,3);fs(x,'#5E95C8',4);x.save();rr(x,198,622,144,290,3);x.clip();x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(232,622);x.lineTo(270,622);x.lineTo(198,760);x.lineTo(198,690);x.closePath();x.fill();
 x.fillStyle='rgba(255,250,240,.75)';x.beginPath();x.moveTo(198,622);x.lineTo(236,622);x.quadraticCurveTo(222,760,240,912);x.lineTo(198,912);x.closePath();x.fill();x.restore();ln(x,[270,622],[270,912],4);
 // ground floor: shop window and door
 rr(x,24,1160,236,252,6);fs(x,'#7A4A2E',6);rr(x,38,1174,208,224,3);fs(x,'#9AD6F2',4);x.save();rr(x,38,1174,208,224,3);x.clip();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(80,1174);x.lineTo(130,1174);x.lineTo(38,1330);x.lineTo(38,1250);x.closePath();x.fill();x.restore();
 rr(x,318,1146,124,282,6);fs(x,'#A0603A',6);rr(x,336,1168,88,108,4);fs(x,'#8C5232',4);rr(x,336,1294,88,112,4);fs(x,'#8C5232',4);ell(x,424,1300,7,7);fs(x,'#F2C14E',3)}
function balcony(x){x.fillStyle='rgba(120,70,40,.2)';x.fillRect(60,931,440,32);
 rr(x,46,903,468,28,4);fs(x,'#ECE5DC',5);rr(x,60,772,440,133,4);fs(x,'#FFF3E4',5);
 for(let i=0;i<4;i++){rr(x,80+i*104,792,84,96,8);fs(x,'#F4E3CF',3.5,'#C9B49E')}
 rr(x,50,758,460,18,5);fs(x,'#EADFD2',5);
 rr(x,80,722,150,38,6);fs(x,'#D9734E',5);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(84,744,142,12);
 for(const [X,c] of [[100,'#FF5D73'],[132,'#FFD23F'],[160,'#FF5D73'],[190,'#B57BFF'],[214,'#FFD23F']]){ln(x,[X,724],[X+2,700],5,'#3E9A4A');ell(x,X-9,710,9,5,-.5);x.fillStyle='#4FB55A';x.fill();flower(x,X+2,694,c)}}
function flower(x,X,Y,c){x.fillStyle=c;for(let i=0;i<5;i++){const a=i*TAU/5;ell(x,X+Math.cos(a)*8,Y+Math.sin(a)*8,7,7);x.fill()}ell(x,X,Y,5,5);x.fillStyle='#FFF1A8';x.fill()}
function stallBack(x){for(const X of [674,1026]){rr(x,X,996,18,566,4);fs(x,'#9C5F34',5)}
 const aw=()=>{x.beginPath();x.moveTo(664,978);x.lineTo(1056,978);x.lineTo(1066,1036);const n=8;for(let i=0;i<n;i++){const xa=1066-i*(412/n),xb=1066-(i+1)*(412/n);x.quadraticCurveTo((xa+xb)/2,1066,xb,1036)}x.closePath()};
 aw();x.fillStyle='#FFF8F0';x.fill();x.save();aw();x.clip();x.fillStyle='#E5483B';for(let i=0;i<9;i++)x.fillRect(654+i*103,960,51.5,120);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(640,1030,450,40);x.restore();aw();fs(x,null,5.5);
 ln(x,[720,978],[720,968],6);ln(x,[990,978],[990,968],6);
 rr(x,680,834,350,136,12);fs(x,'#FFF8EC',6.5);x.fillStyle='#2A2328';x.font='54px Pop, sans-serif';x.textAlign='center';x.textBaseline='alphabetic';x.fillText('UMBRELLAS',855,900);
 x.fillStyle='#E5483B';x.font='42px Pop, sans-serif';x.fillText('$10 EACH',855,950)}
function counter(x,t){rr(x,664,1338,384,226,4);fs(x,'#B87644',6);x.strokeStyle='rgba(60,30,15,.35)';x.lineWidth=4;x.beginPath();for(let X=728;X<1048;X+=64){x.moveTo(X,1342);x.lineTo(X,1560)}x.stroke();
 rr(x,652,1316,408,26,6);fs(x,'#D79B62',6);
 // bucket of umbrellas for sale
 for(const [X,c,a] of [[952,'#FFD23F',-.15],[974,'#3FBF7F',.05],[994,'#B57BFF',.2],[1012,'#3D8EEA',.32]]){x.save();x.translate(X,1262);x.rotate(a);x.beginPath();x.moveTo(-9,10);x.lineTo(0,-38);x.lineTo(9,10);x.closePath();fs(x,c,4);
  x.beginPath();x.moveTo(0,-36);x.lineTo(0,-50);x.quadraticCurveTo(0,-64,12,-64);x.quadraticCurveTo(24,-64,24,-52);x.lineWidth=7;x.strokeStyle=INK;x.lineCap='round';x.stroke();x.restore()}
 x.beginPath();x.moveTo(932,1250);x.lineTo(1030,1250);x.lineTo(1020,1318);x.lineTo(942,1318);x.closePath();fs(x,'#7FB2E0',5);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(948,1256,10,56);ln(x,[936,1270],[1026,1270],4,'rgba(35,27,34,.4)');
 // the money jar
 const n=t<5.05?2:t<9.05?3:t<9.18?4:0;for(let i=0;i<n;i++){x.save();x.translate(732+i*9,1310-i*11);x.rotate(-.3+i*.25);rr(x,-16,-9,34,18,3);fs(x,'#7CC576',3);x.restore()}
 x.save();rr(x,710,1244,72,74,12);x.fillStyle='rgba(205,236,255,.45)';x.fill();x.lineWidth=5;x.strokeStyle=INK;x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(720,1256,8,48);x.restore();rr(x,714,1234,64,14,4);fs(x,'#9AA5B1',4.5)}
function puddle(x,t){const r=70*ease(seg(t,2.5,3.3))+34*ease(seg(t,7.2,7.9))+110*ease(seg(t,11.05,11.9));if(r<2)return;
 ell(x,SPOT,1578,r,r*.2);x.fillStyle='rgba(115,195,245,.6)';x.fill();x.lineWidth=3;x.strokeStyle='rgba(40,130,200,.55)';x.stroke();ell(x,SPOT-r*.25,1574,r*.35,r*.05);x.fillStyle='rgba(255,255,255,.5)';x.fill()}
function shadow(x,X,Y,s){ell(x,X+8,Y+4,58*s,11*s);x.fillStyle='rgba(90,70,50,.22)';x.fill()}

// ---------------- the cast ----------------
const C1W=[walker({x0:-140,x1:SPOT,t0:.25,t1:2.15,n:6}),walker({x0:SPOT,x1:592,t0:4.05,t1:4.55,n:1,lift:26}),walker({x0:592,x1:1290,t0:5.35,t1:6.85,n:6})];
const C2W=[walker({x0:-140,x1:SPOT,t0:5.5,t1:6.95,n:6,lift:40,bob:9}),walker({x0:SPOT,x1:592,t0:8.05,t1:8.6,n:1,lift:22}),walker({x0:592,x1:1290,t0:9.25,t1:10.5,n:5})];
const BW=walker({x0:BX,x1:SPOT,t0:9.45,t1:10.55,n:5,fy:BFL});
const headTop=(fy,dy=0)=>fy-(386-dy)*CS;
function customer(t,id){const c1=id=='c1',W=c1?C1W:C2W,w=walkAt(W,t),T0=c1?0:4.75,tt=t-T0;
 const p={id,x:w.cx,y:FL,s:CS,col:c1?COL.C1:COL.C2,feet:{l:w.l,r:w.r},bob:w.bob,kneeDir:w.moving?w.dir:0,turn:0,f:{},wet:0,props:[]};
 const swing=w.sw,jog=!c1&&t<7.58;
 p.hands=jog?{l:[-46+swing*30,-180-swing*14],r:[46-swing*30,-180+swing*14]}:{l:[-50+swing*24,-124],r:[50-swing*24,-124]};
 if(!w.moving)p.bob=Math.sin(t*3.1+(c1?0:1))*1.5;
 const soak=c1?2.4:7.1;p.wet=ease(seg(t,soak,soak+.45));p.soak=soak;
 const ex=c1?4.8:8.8,swapPt=toRig(p,XPT);
 if(c1){
  if(t<2.38){p.turn=.7;p.f={look:[.7,0],mouth:'pucker',brow:.3}}
  else if(t<3.08){const sh=Math.sin(t*60)*2,k=ease(seg(t,2.38,2.5)),h0=p.hands;p.dy=14*k;p.f={eyes:'squeeze',mouth:'wide',open:.4,brow:.6,browAng:.4};p.hands={l:[lerp(h0.l[0],-88+sh,k),lerp(h0.l[1],-196,k)],r:[lerp(h0.r[0],88-sh,k),lerp(h0.r[1],-196,k)]};p.tilt=Math.sin(t*40)*.04*k}
  else if(t<3.86){const sk=ease(seg(t,3.42,3.6))*(1-ease(seg(t,3.7,3.84))),k0=ease(seg(t,3.08,3.24)),bx=lerp(88,50,k0),by=lerp(-196,-124,k0);p.f={look:[0,-1],mouth:'wavy',browR:1.1,browL:-.2};p.dy=lerp(14,0,k0)-6*sk;p.hands={l:[lerp(-bx,-92,sk),lerp(by,-205,sk)],r:[lerp(bx,92,sk),lerp(by,-205,sk)]}}
  else if(t<4.5){p.turn=.8*ease(seg(t,3.86,4.0));p.f={look:[1,0],mouth:t<4.1?'o':'smile',brow:1}}
  else if(t<5.36){p.turn=lerp(.8,.6,ease(seg(t,4.5,4.7)));const k=ease(seg(t,4.5,4.76)),back=ease(seg(t,4.84,5.08));
   p.hands.r=back>0?[lerp(swapPt[0],62,back),lerp(swapPt[1],-300,back)]:[lerp(50,swapPt[0],k),lerp(-124,swapPt[1],k)];
   p.f=t<5.15?{look:[1,0],mouth:'smile'}:{eyes:'happy',mouth:'grin',turn:.3}}
  else{p.turn=.8;p.f={look:[1,0],mouth:'smirk',brow:.4};p.hands.r=[62,-300]}
  if(t>4.35&&t<ex)p.props.push({k:'r',type:'bill',ang:.35});
  if(t>=ex)p.props.push({k:'r',type:'umb',ang:lerp(-1.25,-1.69,ease(seg(t,4.84,5.08))),open:ease(seg(t,5.15,5.3)),col:'#FFD23F'});
 }else{
  if(t<6.97){p.turn=.8;p.f={look:[.8,0],mouth:'smile',eyes:'happy'}}
  else if(t<7.58){const sh=Math.sin(t*60)*2,k=ease(seg(t,6.97,7.09)),h0=p.hands;p.dy=14*k;p.f={eyes:'squeeze',mouth:'wavy',brow:.2,browAng:.6};p.hands={l:[lerp(h0.l[0],-84+sh,k),lerp(h0.l[1],-190,k)],r:[lerp(h0.r[0],84-sh,k),lerp(h0.r[1],-190,k)]};p.tilt=Math.sin(t*40)*.04*k}
  else if(t<7.8){const k=ease(seg(t,7.58,7.72));p.dy=lerp(14,0,k);p.hands={l:[lerp(-84,-50,k),lerp(-190,-124,k)],r:[lerp(84,50,k),lerp(-190,-124,k)]};p.f={look:[-.1,-1],mouth:'frown',browAng:.6}}
  else if(t<8.4){p.turn=.7;p.f={eyes:'half',look:[1,0],mouth:t<8.05?'flat':'frown',browAng:.25};p.dy=4}
  else if(t<9.26){p.turn=lerp(.7,.6,ease(seg(t,8.5,8.7)));const k=ease(seg(t,8.4,8.76)),back=ease(seg(t,8.84,9.04));
   p.hands.r=back>0?[lerp(swapPt[0],62,back),lerp(swapPt[1],-300,back)]:[lerp(50,swapPt[0],k),lerp(-124,swapPt[1],k)];p.f={eyes:'half',look:[1,0],mouth:'frown',browAng:.3}}
  else{p.turn=.8;p.f={eyes:'half',look:[1,0],mouth:'frown',browAng:.3};p.hands.r=[62,-300]}
  if(t>8.2&&t<ex)p.props.push({k:'r',type:'bill',ang:.35});
  if(t>=ex)p.props.push({k:'r',type:'umb',ang:lerp(-1.25,-1.69,ease(seg(t,8.84,9.04))),open:ease(seg(t,9.05,9.2)),col:'#3FBF7F'});
 }
 p.f.turn=p.f.turn??p.turn;return p}
function seller(t){const out=t>=BW.t0,w=BW.at(t);const p={id:'seller',x:w.cx,y:BFL,s:CS,col:COL.B,feet:{l:w.l,r:w.r},bob:w.bob,kneeDir:w.moving?w.dir:0,turn:-.2,props:[],wet:0};
 const rest={l:[-58,-212],r:[58,-212]},rub=k=>({l:[-14+Math.sin(t*15)*9,-216+Math.cos(t*15)*3],r:[14-Math.sin(t*15)*9,-214-Math.cos(t*15)*3]}),swapPt=toRig(p,XPT),jar=toRig(p,[747,1268]);
 const wig=Math.max(0,Math.sin((t-.9)*18))*seg2(t,.9,1.0,1.4,1.5);
 p.hands=rest;p.f={look:[-.7,.2],mouth:'smirk',browAng:.35,brow:wig*.8};
 if(!out)p.bob=Math.sin(t*2.7)*1.5;
 if(t<1.6){p.hands=rub(t)}
 else if(t<3.7){const k=ease(seg(t,1.6,1.8)),r0=rub(1.6);p.hands={l:[lerp(r0.l[0],rest.l[0],k),lerp(r0.l[1],rest.l[1],k)],r:[lerp(r0.r[0],rest.r[0],k),lerp(r0.r[1],rest.r[1],k)]};p.f.look=[-.9,.1]}
 else if(t<4.8){const dip=seg2(t,3.7,3.8,3.82,3.94),up=ease(seg(t,3.86,4.14)),fw=ease(seg(t,4.3,4.62));const wav=Math.sin(t*14)*.18*seg2(t,4,4.05,4.25,4.3);
  let L=[lerp(-58,-62,dip),lerp(-212,-140,dip)];if(up>0)L=[lerp(L[0],-70,up),lerp(L[1],-330,up)];if(fw>0)L=[lerp(-70,swapPt[0],fw),lerp(-330,swapPt[1],fw)];p.hands={l:L,r:rest.r};
  p.f={look:[-1,-.1],mouth:'grin',brow:1,browAng:0};if(t>3.85)p.props.push({k:'l',type:'umb',ang:lerp(-2.0+wav,-1.25,fw),open:0,col:'#FFD23F'})}
 else if(t<5.1){const k=ease(seg(t,4.86,5.03));p.hands={l:[lerp(swapPt[0],jar[0],k),lerp(swapPt[1],jar[1],k)],r:rest.r};p.f={look:[-.8,0],mouth:'grin',brow:.6};if(t<5.04)p.props.push({k:'l',type:'bill',ang:-.4})}
 else if(t<7.55){const k=ease(seg(t,5.1,5.3)),rb=ease(seg2(t,5.42,5.56,5.96,6.1)),R0=rub(t),H0={l:[lerp(jar[0],-58,k),lerp(jar[1],-212,k)],r:rest.r};p.hands={l:[lerp(H0.l[0],R0.l[0],rb),lerp(H0.l[1],R0.l[1],rb)],r:[lerp(H0.r[0],R0.r[0],rb),lerp(H0.r[1],R0.r[1],rb)]};p.f={look:t<6.2?[.9,.1]:[-.9,.1],mouth:'grin',eyes:t>5.45&&t<6.1?'happy':'dot',browAng:.3}}
 else if(t<8.8){const dip=seg2(t,7.55,7.64,7.66,7.76),fw=ease(seg(t,7.68,8.0)),xf=ease(seg(t,8.58,8.78));let L=[lerp(-58,-62,dip),lerp(-212,-140,dip)];
  const off=[-140,-268];if(fw>0)L=[lerp(L[0],off[0],fw),lerp(L[1],off[1],fw)];if(xf>0)L=[lerp(off[0],swapPt[0],xf),lerp(off[1],swapPt[1],xf)];p.hands={l:L,r:rest.r};
  const wg=Math.max(0,Math.sin((t-7.9)*18))*seg2(t,7.9,8,8.3,8.4);p.f={look:[-1,0],mouth:'grin',brow:.5+wg,browAng:0};if(t>7.66)p.props.push({k:'l',type:'umb',ang:lerp(-1.8,-1.25,xf),open:0,col:'#3FBF7F'})}
 else if(t<9.45){const k=ease(seg(t,8.86,9.03)),g=ease(seg(t,9.08,9.18)),up=ease(seg(t,9.22,9.4));let L=[lerp(swapPt[0],jar[0],k),lerp(swapPt[1],jar[1],k)];if(up>0)L=[lerp(jar[0],-62,up),lerp(jar[1],-300,up)];
  p.hands={l:L,r:rest.r};p.f={look:[-.6,0],mouth:t>9.2?'bigGrin':'grin',eyes:t>9.2?'happy':'dot',brow:.7};if(t<9.04)p.props.push({k:'l',type:'bill',ang:-.4});if(t>9.17)p.props.push({k:'l',type:'fan',ang:-Math.PI/2-.3,droop:0})}
 else if(t<11.02){p.turn=lerp(-.2,-.8,ease(seg(t,9.45,9.6)));const wv=t>10.55?Math.sin((t-10.55)*22)*14:0,up=ease(seg(t,10.5,10.66)),kr=ease(seg(t,9.45,9.62)),wr=[50+(w.moving?w.sw*22:0),-124];p.hands={l:[lerp(-62,-40,up)+wv,lerp(-300,-376,up)],r:[lerp(rest.r[0],wr[0],kr),lerp(rest.r[1],wr[1],kr)]};
  p.f={look:t>10.55?[-.3,-1]:[-1,0],mouth:'bigGrin',eyes:t>10.55?'dot':'happy',brow:.8,open:.5};p.props.push({k:'l',type:'fan',ang:-Math.PI/2-.3,droop:0})}
 else{const hit=t<11.46,dr=ease(seg(t,11.05,11.55));p.turn=0;p.wet=ease(seg(t,11.02,11.25));p.soak=11.02;
  const w0=Math.sin((11.02-10.55)*22)*14,kk=ease(seg(t,11.02,11.1));p.hands={l:[lerp(lerp(-40+w0,-40,kk),-56,dr),lerp(lerp(-376,-360,kk),-150,dr)],r:[lerp(50,52,dr),lerp(-124,-128,dr)]};p.dy=hit?16*ease(seg(t,11.02,11.1)):lerp(16,0,ease(seg(t,11.46,11.72)));
  if(hit){p.f={eyes:'squeeze',mouth:'wavy',brow:.3,browAng:.4};p.tilt=Math.sin(t*50)*.03}
  else{const cam=t>12.2,bl=blinkAt(t,[12.95]);p.f={eyes:'half',mouth:'flat',look:cam?[0,0]:[-.45,-.85],blink:bl,brow:0}}
  p.props.push({k:'l',type:'fan',ang:-Math.PI/2-.3+dr*.6,droop:dr})}
 p.f.turn=p.f.turn??p.turn;return p}
// the balcony guy and his watering can
function balconyGuy(t){const duck=kf(t,[[0,0],[3.1,0],[3.32,1],[4.95,1],[5.2,0],[7.62,0],[7.84,1],[10.3,1],[10.52,0],[12.12,0],[12.4,1]]);
 const shake=t>5.3&&t<6.0?Math.sin(t*38)*3:0;
 const p={id:'balcony',x:AX,y:AF+duck*335,s:AS,col:COL.A,bob:shake,turn:.3,props:[],f:{}};
 const pour=Math.max(kf(t,[[2.2,0],[2.35,.95],[3.0,.95],[3.12,0]]),kf(t,[[6.86,0],[7.0,.95],[7.55,.95],[7.66,0]]));
 const raise=ease(seg(t,10.45,10.74))*(1-ease(seg(t,11.62,11.95))),tip=ease(seg(t,10.74,10.94))*(1-ease(seg(t,11.55,11.9)));
 const cr=[lerp(84,100,raise)-20*tip,lerp(-214,-306,raise)+30*tip],ang=pour+tip*2.0;
 const C=[AX+cr[0]*AS,p.y+(cr[1]+(p.bob||0))*AS];
 const hand=canPt(C,ang,AS,CANP.handle),back=canPt(C,ang,AS,CANP.back);
 const bk=toRig(p,back),ks=ease(seg(t,10.95,11.1)),fist=[lerp(-76,-68,ks),lerp(-366,-312,ks)];
 p.hands={r:toRig(p,hand),l:[lerp(bk[0],fist[0],raise),lerp(bk[1],fist[1],raise)]};
 const sn=ease(seg2(t,5.28,5.48,5.82,6.02));if(sn>0)p.hands.l=[lerp(p.hands.l[0],-8+Math.sin(t*38)*2,sn),lerp(p.hands.l[1],-298,sn)];
 p.can={C,ang};p.rose=canPt(C,ang,AS,CANP.rose);p.hole=canPt(C,ang,AS,CANP.hole);
 const wig=Math.max(0,Math.sin((t-.8)*18))*seg2(t,.8,.9,1.3,1.4)+Math.max(0,Math.sin((t-6.2)*18))*seg2(t,6.2,6.3,6.7,6.8);
 if(t<2.2)p.f={look:[-.6,.7],mouth:'smirk',browAng:.35,brow:wig*.9};
 else if(t<3.3||(t>6.85&&t<7.8))p.f={look:[.4,1],mouth:'grin',browAng:.45};
 else if(t<5.3)p.f={look:[.7,.6],mouth:'smirk',browAng:.3};
 else if(t<6.0)p.f={eyes:'happy',mouth:'smirk',brow:.4};
 else if(t<6.85)p.f={look:[-.8,.5],mouth:'smirk',browAng:.35,brow:wig*.9};
 else if(t<10.8)p.f={look:[.5,1],mouth:'bigGrin',eyes:'happy',brow:.6,open:.4};
 else if(t<11.3)p.f={eyes:'wide',look:[.5,1],mouth:'o',open:.6,brow:1.2};
 else p.f={eyes:'dot',look:[.5,1],mouth:'teeth',brow:.6,browAng:-.4,sweat:seg(t,11.4,11.7)};
 p.f.turn=p.turn;return p}

// ---------------- draw the frame ----------------
function propDraw(x,p,H){for(const q of p.props){const P=H[q.k];
 if(q.type=='umb')umbrella(x,P,q.ang,q.open,q.col,p.s);
 else if(q.type=='bill')bill(x,P,q.ang,p.s);
 else if(q.type=='fan'){fan(x,P,q.ang+Math.PI/2,p.s,q.droop||0);if(q.droop>.3)for(let i=0;i<3;i++){const ph=frac((tNow+i*.27)/.5);x.globalAlpha=1-ph;drop(x,P[0]-30+i*22,P[1]+20+ph*ph*90,6);x.globalAlpha=1}}}}
let tNow=0;
function drawWorld(x,t){tNow=t;sky(x,t);skyline(x);street(x);building(x);
 // balcony guy, clipped at the balcony floor so his legs never show below it
 const A=balconyGuy(t);x.save();x.beginPath();x.rect(-400,-400,1900,1305);x.clip();const HA=guy(x,A,t);wateringCan(x,A.can.C,A.can.ang,AS);x.restore();
 contact('balcony-can',HA.r,canPt(A.can.C,A.can.ang,AS,CANP.handle));
 balcony(x);stallBack(x);puddle(x,t);
 const B=seller(t);if(B.x<680)shadow(x,B.x,BFL,CS);const HB=guy(x,B,t);propDraw(x,B,HB);
 counter(x,t);
 for(const id of ['c1','c2']){const P=customer(t,id);if(P.x<-120||P.x>1240)continue;shadow(x,P.x,FL,CS);const H=guy(x,P,t);propDraw(x,P,H)}
 // water on top
 const top=(fy,dy=14)=>[SPOT,headTop(fy,dy)+6];
 shower(x,A.rose,top(FL),2.35,3.0,t);splashFx(x,top(FL),2.45,3.05,t,false);
 shower(x,A.rose,top(FL),7.0,7.55,t);splashFx(x,top(FL),7.1,7.6,t,false);
 dumpFx(x,A.hole,top(BFL,16),10.86,11.32,t);splashFx(x,top(BFL,16),11.03,11.42,t,true);crown(x,top(BFL,16),11.03,t);
 // "?" over the first customer
 const qk=seg2(t,3.38,3.5,3.86,3.96);if(qk>0){const sc=qk<1?ease(qk)*(t<3.6?1+.25*Math.sin(seg(t,3.38,3.6)*Math.PI):1):1;x.save();x.translate(SPOT+78,1040+Math.sin(t*9)*4);x.scale(sc,sc);x.rotate(.12);
  x.font='150px Pop, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle=INK;x.lineJoin='round';x.strokeText('?',0,0);x.fillStyle='#FFE14D';x.fillText('?',0,0);x.restore()}}
const CAPTION=['pov: the smartest business','duo in town'];
function brightFinish(x,t){x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,20,40,.18)');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.035;x.globalCompositeOperation='overlay';const fi=Math.floor(t*FPS);x.translate(-((fi*97)%256),-((fi*57)%256));x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W+256,H+256);x.restore();
 x.save();x.font='60px Pop, sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';x.lineWidth=11;x.strokeStyle='#000';x.fillStyle='#fff';
 CAPTION.forEach((s,i)=>{const y=178+i*78;x.strokeText(s,56,y);x.fillText(s,56,y)});
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F602}',56+w2+16,178+78-2);x.restore()}

const CAM=t=>({x:kf(t,[[11.45,545],[11.78,430],[12.18,430],[12.42,487]]),y:kf(t,[[11.45,1000],[11.78,900],[12.18,900],[12.42,1150]]),z:kf(t,[[11.45,1.1],[11.78,1.3],[12.18,1.3],[12.42,1.85]])});
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:.3,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#87CEEB';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {c1:C1W.flatMap(w=>w.plants),c2:C2W.flatMap(w=>w.plants),b:BW.plants}}};
// sound cues (seconds); audio_mix.py places the ElevenLabs effects on these
say(2.35,'pour');say(2.42,'sputter');say(3.12,'duck');say(3.42,'huh');say(3.92,'psst');say(4.8,'swap');say(5.05,'kaching');say(5.15,'umbrella');say(4.98,'popup');say(5.32,'snicker');
say(7.0,'pour');say(7.84,'duck');say(7.92,'groan');say(8.8,'swap');say(9.05,'kaching');say(9.05,'umbrella2');say(9.2,'cash');say(10.3,'popup');say(10.6,'cheer');
say(10.8,'whoops');say(11.0,'dump');say(10.84,'musicstop');say(11.3,'trombone');say(12.22,'zoom');say(12.14,'duck');
