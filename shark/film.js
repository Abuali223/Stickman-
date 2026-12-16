// ===== "pov: the beach is too crowded, so you yell 'shark!'" =====
// One sunny beach. A hot, tired lifeguard yells "SHARK!" through his megaphone to clear the crowd and gets
// the beach to himself... then a real shark walks out of the sea, takes the deck chair next to him and says
// "Finally... I thought they'd never leave." Now the lifeguard runs, and the shark has the peace and quiet.
// Lines, word times and mouth shapes come from dialog.js (made by make_dialog.py from the voices).
const DUR=22.5, CUTS=[0,225,450,675];   // invisible splits of one shot, for parallel rendering
const INK='#231B22', FL=1330, S=1.0, HZ=840, WL=1098, TX=215, PD=990, C1=575, C2=880, UX=488;
const COL={lg:'#E8433A',lady:'#F27BB0',man:'#4CB663',kid:'#FF9F2E'};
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
 x.restore();torso();fs(x,null,6.5);x.restore();
 // head
 const hc=rot([0,RG.hY+dy+(p.headDY||0)],hip,le);
 x.save();x.translate(hc[0],hc[1]);x.rotate(le+(p.tilt||0));
 ell(x,0,0,RG.hr,RG.hr);x.fillStyle='#E9E8EF';x.fill();x.save();ell(x,0,0,RG.hr,RG.hr);x.clip();ell(x,-8,-8,RG.hr,RG.hr);x.fillStyle='#FFFFFF';x.fill();
 if(p.red){x.fillStyle=`rgba(255,80,70,${.42*clamp(p.red)})`;x.fillRect(-70,-70,140,140)}
 if(p.pale){x.fillStyle=`rgba(110,185,255,${.5*clamp(p.pale)})`;x.fillRect(-70,-70,140,140)}
 if(p.acc=='lg'){x.beginPath();x.moveTo(-70,-30);for(let i=0;i<=8;i++){const X=-62+i*15.5;x.lineTo(X,-44-(i%2?16:4))}x.lineTo(70,-30);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle='#F5C84B';x.fill();x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(-62,-34);for(let i=0;i<=8;i++){const X=-62+i*15.5;x.lineTo(X,-44-(i%2?16:4))}x.stroke()}
 if(p.acc=='kid'||p.acc=='man'){const c=p.acc=='kid'?'#7A4A2A':'#3A2A22',lo=p.acc=='kid'?-36:-40;x.beginPath();x.moveTo(-70,lo);x.quadraticCurveTo(-20,lo-24,dir*14,lo-10);x.quadraticCurveTo(40,lo-26,70,lo);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle=c;x.fill();x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,lo);x.quadraticCurveTo(-20,lo-24,dir*14,lo-10);x.quadraticCurveTo(40,lo-26,70,lo);x.stroke()}
 if(p.acc=='swim'){x.beginPath();x.moveTo(-70,-22);x.quadraticCurveTo(0,-36,70,-22);x.lineTo(70,-80);x.lineTo(-70,-80);x.closePath();x.fillStyle=p.capCol||'#FF5A4E';x.fill();x.lineWidth=4.5;x.strokeStyle=INK;x.beginPath();x.moveTo(-70,-22);x.quadraticCurveTo(0,-36,70,-22);x.stroke();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-30,-58,16,22)}
 x.restore();ell(x,0,0,RG.hr,RG.hr);fs(x,null,6.5);
 if(p.acc=='hat'){const up=p.hatUp||0;x.save();x.translate(0,-up);x.rotate((p.hatSpin||0));ell(x,0,-44,104,22);fs(x,'#F2D48A',5);x.beginPath();x.moveTo(-50,-46);x.quadraticCurveTo(-50,-104,0,-104);x.quadraticCurveTo(50,-104,50,-46);x.closePath();fs(x,'#F2D48A',5);x.fillStyle='#F27BB0';x.fillRect(-50,-62,100,13);x.lineWidth=3;x.strokeStyle=INK;x.strokeRect(-50,-62,100,13);x.restore()}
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

// ---------------- draw the frame ----------------
// ---------------- the world ----------------
function cloud(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);x.beginPath();x.arc(-62,8,40,Math.PI*.5,Math.PI*1.5);x.arc(-8,-20,54,Math.PI*1.05,Math.PI*1.95);x.arc(54,2,40,Math.PI*1.35,Math.PI*.5);x.closePath();fs(x,'#FFFFFF',5);x.restore()}
function sky(x,t){const g=x.createLinearGradient(0,-300,0,HZ);g.addColorStop(0,'#2B8BE6');g.addColorStop(.75,'#8ED3F6');g.addColorStop(1,'#CFF0FC');x.fillStyle=g;x.fillRect(-500,-500,2080,HZ+500);
 const sx=900,sy=440;x.save();x.globalAlpha=.22;ell(x,sx,sy,150,150);x.fillStyle='#FFF6B0';x.fill();x.restore();
 x.save();x.translate(sx,sy);x.rotate(t*.12);for(let i=0;i<12;i++){x.rotate(TAU/12);ln(x,[0,94],[0,122],9,INK);ln(x,[0,94],[0,122],4,'#FFC93C')}x.restore();
 ell(x,sx,sy,80,80);fs(x,'#FFD84A',6);
 for(const [cx,cy,k,v] of [[150,500,1,7],[620,600,.75,5],[1040,690,.6,6]]){const X=((cx+t*v+400)%1800)-400;cloud(x,X,cy,k)}}
function sea(x,t){const g=x.createLinearGradient(0,HZ,0,WL);g.addColorStop(0,'#1C78CC');g.addColorStop(1,'#43CBE2');x.fillStyle=g;x.fillRect(-500,HZ,2080,WL-HZ+60);
 ln(x,[-500,HZ],[1580,HZ],5,'rgba(255,255,255,.6)');
 x.save();x.lineCap='round';for(let i=0;i<7;i++){const y=HZ+20+i*34+i*i*1.6,k=.5+i*.12;x.strokeStyle=`rgba(255,255,255,${.3+i*.05})`;x.lineWidth=3+i*.6;
  for(let j=-1;j<8;j++){const X=((j*230+i*97+t*(12+i*4))%1610)-260;x.beginPath();x.moveTo(X,y);x.quadraticCurveTo(X+24*k,y-11*k,X+48*k,y);x.stroke()}}x.restore();
 const bx=300+t*5;x.save();x.translate(bx,HZ+4);x.beginPath();x.moveTo(-36,-6);x.lineTo(36,-6);x.lineTo(26,10);x.lineTo(-26,10);x.closePath();fs(x,'#FFFFFF',4);x.beginPath();x.moveTo(0,-8);x.lineTo(0,-70);x.lineTo(32,-14);x.closePath();fs(x,'#FF7A59',4);x.restore()}
const foamY=(X,t)=>WL+Math.sin(t*1.25)*5+Math.sin(X*.02+t*1.7)*4;
function sand(x,t){x.beginPath();x.moveTo(-500,foamY(-500,t));for(let X=-500;X<=1580;X+=40)x.lineTo(X,foamY(X,t));x.lineTo(1580,2100);x.lineTo(-500,2100);x.closePath();
 const g=x.createLinearGradient(0,WL,0,1950);g.addColorStop(0,'#E3B66C');g.addColorStop(.05,'#F6D590');g.addColorStop(1,'#F1C878');x.fillStyle=g;x.fill();
 x.save();x.clip();x.fillStyle='rgba(150,105,50,.2)';x.fillRect(-500,WL-10,2080,44);x.restore();
 x.beginPath();x.moveTo(-500,foamY(-500,t));for(let X=-500;X<=1580;X+=40)x.lineTo(X,foamY(X,t));x.lineWidth=10;x.strokeStyle='#FFFFFF';x.lineCap='round';x.lineJoin='round';x.stroke();
 const r=rng(5);for(let i=0;i<80;i++){const X=-120+r()*1320,Y=WL+50+r()*840,q=1+r()*2.4;ell(x,X,Y,q*1.7,q);x.fillStyle='rgba(165,115,55,.33)';x.fill()}
 // a starfish and a shell
 x.save();x.translate(110,1500);x.rotate(.3);x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr_=i%2?11:28;x.lineTo(Math.cos(a)*rr_,Math.sin(a)*rr_)}x.closePath();fs(x,'#FF8A5B',4.5);x.restore();
 x.save();x.translate(930,1560);x.beginPath();x.moveTo(-22,8);x.quadraticCurveTo(0,-34,22,8);x.closePath();fs(x,'#FFE0E6',4);for(const a of [-12,0,12])ln(x,[a*.4,6],[a,-12],2.5);x.restore()}
// draw something that is in the sea: only what is above the water line y shows
function inSea(x,y,fn){x.save();x.beginPath();x.rect(-500,-600,2080,y+600);x.clip();fn();x.restore()}
function ripple(x,X,Y,rx,t,ph=0){x.save();x.globalAlpha=.85;for(let i=0;i<2;i++){const k=frac(t*.8+ph+i*.5);x.globalAlpha=.8*(1-k);ell(x,X,Y,rx*(1+k*.6),rx*.22*(1+k*.6));x.lineWidth=4;x.strokeStyle='#FFFFFF';x.stroke()}x.restore()}

// ---------------- the lifeguard tower and its sign ----------------
const signK=t=>Math.cos(Math.PI*ease(seg(t,6.92,7.18)));        // 1 = "BEACH OPEN" .. -1 = "SHARK! NO SWIMMING"
function tower(x,t){
 // flag pole and flag (behind the chair)
 ln(x,[118,PD-6],[118,PD-345],8);const fw=Math.sin(t*6)*8;
 x.beginPath();x.moveTo(118,PD-342);x.quadraticCurveTo(160,PD-350+fw,205,PD-338);x.lineTo(205,PD-288);x.quadraticCurveTo(160,PD-296-fw,118,PD-284);x.closePath();fs(x,'#FFD23F',5);
 x.save();x.beginPath();x.moveTo(118,PD-313);x.quadraticCurveTo(160,PD-322+fw*.5,205,PD-313);x.lineTo(205,PD-288);x.quadraticCurveTo(160,PD-296-fw,118,PD-284);x.closePath();x.fillStyle='#E8433A';x.fill();x.lineWidth=5;x.strokeStyle=INK;x.stroke();x.restore();
 // legs, braces, ladder
 for(const [a,b] of [[[112,PD],[86,1292]],[[318,PD],[344,1292]]]){ln(x,a,b,24);ln(x,a,b,13,'#FFFFFF')}
 ln(x,[100,1180],[332,1288],9);ln(x,[330,1180],[98,1288],9);ln(x,[100,1180],[332,1288],4,'#F7F3E8');ln(x,[330,1180],[98,1288],4,'#F7F3E8');
 ln(x,[322,PD+8],[398,1294],9);ln(x,[352,PD+8],[428,1294],9);for(let i=1;i<6;i++){const u=i/6;ln(x,[lerp(322,398,u),lerp(PD+8,1294,u)],[lerp(352,428,u),lerp(PD+8,1294,u)],7)}
 // back rail
 ln(x,[104,PD-6],[104,PD-86],9);ln(x,[330,PD-6],[330,PD-86],9);ln(x,[100,PD-84],[334,PD-84],9);ln(x,[100,PD-84],[334,PD-84],3.5,'#FFFFFF');
 // the chair on the deck
 rr(x,TX-50,PD-212,100,122,14);fs(x,'#FFFFFF',5);x.fillStyle='rgba(232,67,58,.85)';x.fillRect(TX-50+6,PD-180,88,14);
 rr(x,TX-56,PD-96,112,16,6);fs(x,'#FFFFFF',5);ln(x,[TX-46,PD-82],[TX-46,PD-6],7);ln(x,[TX+46,PD-82],[TX+46,PD-6],7);
 // deck
 rr(x,90,PD-8,254,24,7);fs(x,'#E8433A',6);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(96,PD-4,242,5);
 sign(x,t)}
function sign(x,t){const k=signK(t),cx=TX,cy=1088,w=236,h=132,sw=t>7.18?Math.sin((t-7.18)*9)*Math.exp(-(t-7.18)*3)*.06:0;
 ln(x,[cx-84,PD+16],[cx-84,cy-h/2+4],4.5);ln(x,[cx+84,PD+16],[cx+84,cy-h/2+4],4.5);
 x.save();x.translate(cx,cy-h/2);x.rotate(sw);x.translate(0,h/2);x.scale(Math.max(.05,Math.abs(k)),1);rr(x,-w/2,-h/2,w,h,16);
 if(k>=0){fs(x,'#35B865',6);txt(x,'BEACH',0,-25,44,'#FFFFFF');txt(x,'OPEN',0,25,44,'#FFFFFF')}
 else{fs(x,'#E8433A',6);txt(x,'SHARK!',0,-23,48,'#FFFFFF',INK,9);txt(x,'NO SWIMMING',0,29,27,'#FFFFFF')}
 x.restore()}
function megaphone(x,P,a,k=1){x.save();x.translate(P[0],P[1]);x.rotate(a);x.scale(k,k);
 rr(x,-8,4,14,30,5);fs(x,'#3B3F4A',4);
 x.beginPath();x.moveTo(-14,-9);x.lineTo(46,-30);x.quadraticCurveTo(58,0,46,30);x.lineTo(-14,9);x.closePath();fs(x,'#FFFFFF',5);
 x.beginPath();x.moveTo(30,-24);x.lineTo(46,-30);x.quadraticCurveTo(58,0,46,30);x.lineTo(30,24);x.quadraticCurveTo(40,0,30,-24);x.closePath();fs(x,'#E8433A',4);
 ell(x,52,0,8,30);fs(x,'#3B3F4A',4);x.restore()}

// ---------------- the umbrella, the deck chairs, the castle ----------------
function umbrella(x,t){ln(x,[UX,1300],[UX,820],13);ln(x,[UX,1300],[UX,820],6,'#FFFFFF');
 const L0=UX-172,R0=UX+172,bot=880,n=6,ap=[UX,796];
 const shape=()=>{x.beginPath();x.moveTo(L0,bot);x.quadraticCurveTo(UX,730,R0,bot);for(let i=n;i>0;i--){const a=L0+(R0-L0)*i/n,b=L0+(R0-L0)*(i-1)/n;x.quadraticCurveTo((a+b)/2,bot+30,b,bot)}x.closePath()};
 shape();x.fillStyle='#FFD23F';x.fill();x.save();shape();x.clip();for(let i=1;i<n;i+=2){const a=L0+(R0-L0)*i/n,b=L0+(R0-L0)*(i+1)/n;x.beginPath();x.moveTo(ap[0],ap[1]-20);x.lineTo(a,bot+40);x.lineTo(b,bot+40);x.closePath();x.fillStyle='#FFFFFF';x.fill()}
 x.fillStyle='rgba(0,0,0,.08)';x.fillRect(UX,700,200,220);x.restore();shape();fs(x,null,6);
 for(let i=1;i<n;i++){const a=L0+(R0-L0)*i/n;ln(x,[ap[0],ap[1]],[a,bot],3.5,'rgba(35,27,34,.5)')}
 ell(x,UX,ap[1]-14,10,10);fs(x,'#E8433A',4.5)}
function deckChair(x,X,col){const w=100,top=FL-252,seat=FL-92;
 const wood=(a,b,wd=11)=>{ln(x,a,b,wd+6);ln(x,a,b,wd,'#D9965A')};
 wood([X-w,FL-2],[X-w+10,top]);wood([X+w,FL-2],[X+w-10,top]);
 const sl=()=>{x.beginPath();x.moveTo(X-w+12,top+6);x.lineTo(X+w-12,top+6);x.quadraticCurveTo(X+w-4,FL-160,X+w-2,seat);x.quadraticCurveTo(X,seat+24,X-w+2,seat);x.quadraticCurveTo(X-w+4,FL-160,X-w+12,top+6);x.closePath()};
 sl();x.fillStyle='#FFFFFF';x.fill();x.save();sl();x.clip();for(let i=-4;i<=4;i+=2){x.fillStyle=col;x.fillRect(X+i*20-10,top-10,20,220)}x.fillStyle='rgba(0,0,0,.08)';x.fillRect(X+20,top,80,200);x.restore();sl();fs(x,null,5);
 wood([X-w-6,seat],[X+w+6,seat],10);wood([X-w-4,seat+4],[X-w-16,FL-2],9);wood([X+w+4,seat+4],[X+w+16,FL-2],9)}
function castle(x){x.save();x.translate(1015,1380);const c='#E9BE6E';
 x.beginPath();x.moveTo(-70,0);x.lineTo(-58,-60);x.lineTo(58,-60);x.lineTo(70,0);x.closePath();fs(x,c,5);
 for(const [X,h] of [[-46,104],[0,128],[46,104]]){x.beginPath();x.rect(X-18,-h,36,h-56);fs(x,c,5);for(const q of [-12,0,12]){x.beginPath();x.rect(X+q-5,-h-12,10,12);fs(x,c,4)}}
 ln(x,[0,-140],[0,-182],4);x.beginPath();x.moveTo(0,-182);x.lineTo(28,-172);x.lineTo(0,-162);x.closePath();fs(x,'#E8433A',3.5);
 rr(x,-15,-30,30,30,15);fs(x,'#8A5A2E',4);
 // bucket and spade
 x.translate(112,4);x.beginPath();x.moveTo(-26,-50);x.lineTo(26,-50);x.lineTo(20,0);x.lineTo(-20,0);x.closePath();fs(x,'#2EC4B6',5);x.beginPath();x.arc(0,-50,26,Math.PI,0);x.lineWidth=3.5;x.strokeStyle=INK;x.stroke();x.restore()}
function beachBall(x,P,r,a){x.save();x.translate(P[0],P[1]);x.rotate(a);ell(x,0,0,r,r);x.fillStyle='#FFFFFF';x.fill();
 const cols=['#E8433A','#FFD23F','#2E86DE'];for(let i=0;i<3;i++){x.save();x.rotate(i*TAU/3);x.beginPath();x.moveTo(0,0);x.arc(0,0,r,-.5,.5);x.closePath();x.fillStyle=cols[i];x.fill();x.restore()}
 ell(x,0,0,r*.22,r*.22);fs(x,'#FFFFFF',3);ell(x,0,0,r,r);fs(x,null,4.5);x.restore()}
function iceCream(x,P,a,melt=0){x.save();x.translate(P[0],P[1]);x.rotate(a);x.beginPath();x.moveTo(-14,0);x.lineTo(14,0);x.lineTo(0,40);x.closePath();fs(x,'#E3A15A',4);
 ell(x,0,-12,17,17*(1-melt*.5));fs(x,'#FFB3CF',4);x.restore()}
function shadesProp(x,P,a){x.save();x.translate(P[0],P[1]);x.rotate(a);for(const s_ of [-1,1]){rr(x,s_*19-17,-11,34,22,9);fs(x,'#1E2230',4)}ln(x,[-3,-4],[3,-4],4);x.restore()}

// ---------------- the shark ----------------
// local: origin = between the feet on the ground, facing the camera. p = {x,y,s,sit,lift:{l,r},sway,fin:{l,r},look,brow,talk,shades,tail,turn}
const SHK='#8C9FB7',SHK_D='#7187A3';
function dorsal(x){x.beginPath();x.moveTo(-28,-404);x.quadraticCurveTo(-6,-446,12,-488);x.quadraticCurveTo(18,-442,38,-404);x.closePath()}
function sharkFig(x,p,t){const s=p.s,sit=p.sit||0,hipY=-100+40*sit,dyB=40*sit,lw=10;
 x.save();x.translate(p.x,p.y);x.scale(s,s);x.rotate(p.sway||0);
 const tr=(p.turn||0)*14;
 // tail, behind everything
 x.save();x.translate(46,-118+dyB);x.rotate((p.tail||0)+.1);x.beginPath();x.moveTo(-6,-14);x.quadraticCurveTo(70,-30,100,-96);x.quadraticCurveTo(84,-30,112,40);x.quadraticCurveTo(60,4,-6,14);x.closePath();fs(x,SHK_D,6);x.restore();
 // legs
 const fx=lerp(34,74,sit);
 for(const side of [-1,1]){const k=side<0?'l':'r',h=[side*30,hipY],lift=(p.lift&&p.lift[k])||0,ft=[side*fx,-lift],r=ikPick(h,ft,62,58,side);
  x.beginPath();x.moveTo(h[0],h[1]);x.lineTo(r.e[0],r.e[1]);x.lineTo(r.h[0],r.h[1]);x.lineWidth=lw;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke();ell(x,r.h[0]+side*6,r.h[1]-2,16,8);x.fillStyle=INK;x.fill()}
 x.save();x.translate(0,dyB);
 dorsal(x);fs(x,SHK_D,6);
 const body=()=>{x.beginPath();x.moveTo(-72,-112);x.bezierCurveTo(-102,-172,-102,-332,-58,-394);x.quadraticCurveTo(0,-442,58,-394);x.bezierCurveTo(102,-332,102,-172,72,-112);x.quadraticCurveTo(0,-74,-72,-112);x.closePath()};
 body();x.fillStyle=SHK;x.fill();x.save();body();x.clip();x.fillStyle='rgba(255,255,255,.16)';x.fillRect(-100,-450,26,400);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(62,-450,60,400);
 // white belly
 x.beginPath();x.moveTo(-60+tr*.3,-116);x.bezierCurveTo(-80+tr,-172,-74+tr,-266,-46+tr,-300);x.quadraticCurveTo(tr,-318,46+tr,-300);x.bezierCurveTo(74+tr,-266,80+tr,-172,60+tr*.3,-116);x.quadraticCurveTo(0,-88,-60+tr*.3,-116);x.closePath();x.fillStyle='#F3F5F9';x.fill();x.lineWidth=4;x.strokeStyle='rgba(35,27,34,.45)';x.stroke();
 x.restore();body();fs(x,null,6.5);
 // gills
 for(const side of [-1,1])for(let i=0;i<3;i++){const gx=side*(76-i*10)+tr*.4;x.beginPath();x.moveTo(gx,-266+i*3);x.quadraticCurveTo(gx-side*9,-250,gx,-234-i*3);x.lineWidth=3.5;x.strokeStyle='rgba(35,27,34,.55)';x.stroke()}
 // eyes, brows
 const lk=p.look||[0,0],br=p.brow||0;
 for(const side of [-1,1]){const ex=side*33+tr,ey=-346;ell(x,ex,ey,16,18);fs(x,'#FFFFFF',4.5);ell(x,ex+lk[0]*6,ey+2+lk[1]*5,7.5,8.5*(1-(p.blink||0)*.85)+.5);x.fillStyle=INK;x.fill();
  const by=-374-br*8,ang=(p.browAng||0)*side;ln(x,[ex-side*13,by+ang*6],[ex+side*13,by-ang*6],6)}
 // mouth: a wide toothy grin that opens with the voice
 const tk=clamp(p.talk||0),op=.18+tk*.95,mL=-54+tr,mR=54+tr,mY=-302;
 const up=X=>mY+10*(1-Math.pow((X-tr)/54,2)),dn=X=>up(X)+op*30*(1-Math.pow((X-tr)/54,2))+2;
 x.beginPath();x.moveTo(mL,mY);for(let X=mL;X<=mR;X+=6)x.lineTo(X,up(X));for(let X=mR;X>=mL;X-=6)x.lineTo(X,dn(X));x.closePath();x.fillStyle='#5B1E2B';x.fill();
 x.save();x.clip();ell(x,tr,dn(tr)+6,22,10*op+2);x.fillStyle='#F0727E';x.fill();x.fillStyle='#FFFFFF';
 for(let X=mL+4;X<mR-2;X+=11){x.beginPath();x.moveTo(X,up(X)-2);x.lineTo(X+11,up(X+11)-2);x.lineTo(X+5.5,up(X+5.5)+9);x.closePath();x.fill()}
 if(op>.4)for(let X=mL+10;X<mR-8;X+=12){x.beginPath();x.moveTo(X,dn(X)+2);x.lineTo(X+12,dn(X+12)+2);x.lineTo(X+6,dn(X+6)-8);x.closePath();x.fill()}
 x.restore();x.beginPath();x.moveTo(mL,mY);for(let X=mL;X<=mR;X+=6)x.lineTo(X,up(X));for(let X=mR;X>=mL;X-=6)x.lineTo(X,dn(X));x.closePath();x.lineWidth=5;x.strokeStyle=INK;x.lineJoin='round';x.stroke();
 // sunglasses: up on the head (0) .. on the eyes (1)
 if(p.shades!=null){const k=clamp(p.shades),gy=lerp(-404,-346,k);for(const side of [-1,1]){const gx=side*33+tr*k;rr(x,gx-22,gy-15,44,31,12);fs(x,'#1E2230',5);x.fillStyle='rgba(255,255,255,.38)';x.beginPath();x.moveTo(gx-13,gy-9);x.lineTo(gx-3,gy-9);x.lineTo(gx-14,gy+7);x.closePath();x.fill()}
  ln(x,[-11+tr*k,gy-5],[11+tr*k,gy-5],5)}
 // pectoral fins
 for(const side of [-1,1]){const a=(side<0?p.fin&&p.fin.l:p.fin&&p.fin.r)||0;x.save();x.translate(side*84,-212);x.rotate(-side*a);
  x.beginPath();x.moveTo(-side*6,-8);x.quadraticCurveTo(side*40,10,side*34,96);x.quadraticCurveTo(side*12,58,-side*12,14);x.closePath();fs(x,SHK_D,5.5);x.restore()}
 x.restore();x.restore();
 return {head:[p.x+tr*s,p.y+(-346+dyB)*s],shadesY:p.y+(lerp(-404,-346,clamp(p.shades||0))+dyB)*s}}
// the fin alone, cutting through the water (base on the water line)
function finOnly(x,X,Y,s,t){inSea(x,Y,()=>{x.save();x.translate(X,Y);x.scale(s,s);x.translate(-4,404);dorsal(x);fs(x,SHK_D,6);x.restore()});
 x.save();x.globalAlpha=.85;for(let i=1;i<4;i++){const b=i*26*s;ln(x,[X-30*s-b,Y-8-b*.55],[X-12*s-b*.2,Y-2],4,'rgba(255,255,255,.8)')}x.restore();ripple(x,X+6,Y,44*s,t)}

// ---------------- the lifeguard ----------------
const LG_W=walker({x0:395,x1:C1,t0:7.1,t1:7.62,n:3,lift:28,g:16});
const LG_RUN=walker({x0:C1,x1:-300,t0:17.9,t1:18.72,n:5,lift:46,g:18,bob:10});
const MEGA_REST=[TX+74,PD-80],MEGA_DECK=[TX+58,PD-20];
function lifeguard(t){const tl=talkOf('lg',t),bl=blinkAt(t,[.9,3.3,9.6,11.6]);
 const p={x:TX,y:PD,s:S,col:COL.lg,acc:'lg',finger:{},kneeDir:0,id:'lg',f:{shades:0,blink:bl,talk:tl}},f=p.f;let mega={};
 if(t<4.05){                                   // up on the tower: hot, loud, annoyed
  p.dy=75;p.feet={l:[TX-38,PD],r:[TX+38,PD]};
  f.brow=-.3;f.browAng=.45;f.mouth='flat';f.sweat=1;f.eyes='half';
  const fan=Math.sin(t*13)*13;let L=[-80,-262+fan],R=[48,-112];
  if(t>1.8&&t<2.6)L=mixA(L,[-66,-200],seg2(t,1.8,1.95,2.4,2.6));
  if(t>2.55)R=mixA(R,[104,-172],ease(seg(t,2.6,2.85)));
  if(t>3.7)R=mixA(R,[72,-84],ease(seg(t,3.72,3.98)));
  if(t>3.75)L=mixA(L,[-80,-250],ease(seg(t,3.75,3.95)));
  p.hands={l:L,r:R};
  if(t>1.85){const d=t-1.85;p.tilt=-.3*Math.exp(-d*5)*Math.cos(d*14);if(d<.35){f.eyes='squeeze';f.mouth='o';f.open=.4}}
  if(t>2.2&&t<2.65){f.look=[-1,.6];f.browAng=.7}
  if(t>2.65&&t<3.75)f.look=[1,.3];
  mega=t<3.98?{rest:1}:{hand:1};
 }else if(t<6.3){                              // stand up and shout into the megaphone
  const u=ease(seg(t,4.05,4.3));p.dy=lerp(75,0,u);p.feet={l:[TX-38+8*u,PD],r:[TX+38-8*u,PD]};
  const R=mixA([72,-84],[46,-288],ease(seg(t,4.0,4.28)));
  let L=mixA([-80,-250],[-56,-150],ease(seg(t,4.05,4.3)));
  if(t>5.12)L=mixA(L,[-124,-318+Math.sin(t*16)*16],ease(seg(t,5.12,5.45)));
  p.hands={l:L,r:R};p.finger={l:t>5.2?Math.PI+.35:null};
  p.lean=.07*Math.sin(Math.PI*seg(t,4.25,4.95))+.04*seg2(t,5.2,5.4,6.0,6.25);
  f.eyes=tl>.25?'squeeze':'wide';f.brow=.6;f.mouth='o';f.open=.6;f.sweat=.6;f.look=[1,0];
  mega={hand:1};
 }else if(t<6.45){                             // drop the megaphone, crouch
  const u=ease(seg(t,6.3,6.45));p.dy=35*u;p.feet={l:[TX-30,PD],r:[TX+30,PD]};const uh=seg(t,6.3,6.45);p.hands={l:mixA([-124,-318],[-60,-200],uh),r:mixA([46,-288],[60,-200],uh)};
  f.eyes='happy';f.mouth='grin';mega={fall:seg(t,6.3,6.42)};
 }else if(t<6.98){                             // jump down to the sand and land (a fast cartoon hop: not audited)
  const u=seg(t,6.45,6.86);p.x=lerp(TX,395,u);p.y=lerp(PD,FL,u)-Math.sin(u*Math.PI)*90;p.noSkate=true;p.id=null;
  const air=t<6.86;p.dy=air?lerp(35,0,ease(seg(t,6.45,6.55))):30*Math.sin(Math.PI*seg(t,6.86,6.98));
  const tuck=air?Math.sin(u*Math.PI)*30:0;p.feet={l:[p.x-26,p.y-tuck],r:[p.x+26,p.y-tuck]};
  const la=ease(seg(t,6.7,6.98)),up=ease(seg(t,6.45,6.62));p.hands={l:mixA(mixA([-60,-200],[-80,-360],up),[-60,-160],la),r:mixA(mixA([60,-200],[80,-360],up),[60,-160],la)};f.eyes='happy';f.mouth='bigGrin';f.open=.4;mega={deck:1};
 }else if(t<7.62){                             // slap the sign round, stroll to the deck chair
  const w=LG_W.at(t);p.x=w.cx;p.y=FL;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=w.moving?1:0;p.turn=.5;
  const slap=seg2(t,6.9,7.0,7.04,7.16),sw=w.moving?Math.sin((t-7.1)*12)*14:0;
  p.hands={l:mixA([-60,-160],[-96,-240],slap),r:[52,-140+sw]};if(t>7.1)p.hands.l=mixA(p.hands.l,[-52,-140-sw],seg(t,7.1,7.2));
  f.turn=.5;f.eyes='happy';f.mouth='grin';mega={deck:1};
 }else if(t<17.75){                            // in the deck chair
  p.x=C1;p.y=FL;const u=ease(seg(t,7.62,7.95)),fl=ease(seg(t,7.62,7.76)),fr=ease(seg(t,7.76,7.9));p.dy=60*u;if(t<7.95)p.noSkate=true;
  p.feet={l:[lerp(C1-16,C1-44,fl),FL-Math.sin(fl*Math.PI)*16],r:[lerp(C1+16,C1+44,fr),FL-Math.sin(fr*Math.PI)*16]};
  const BH={l:[-62,-292],r:[62,-292]};let L=[-52,-150],R=[52,-150];
  if(t>7.92){R=mixA(R,[24,-322],ease(seg(t,7.92,8.16)));R=mixA(R,[24,-282],ease(seg(t,8.16,8.3)))}
  if(t>8.3){L=mixA(L,BH.l,ease(seg(t,8.3,8.66)));R=mixA(R,BH.r,ease(seg(t,8.3,8.66)))}
  if(t>13.3){R=mixA(R,[24,-282],ease(seg(t,13.3,13.45)));R=mixA(R,[24,-326],ease(seg(t,13.45,13.62)));R=mixA(R,BH.r,ease(seg(t,13.66,13.95)))}
  if(t>16.0){L=mixA(L,[-84,-104],ease(seg(t,16.0,16.3)));R=mixA(R,[84,-104],ease(seg(t,16.0,16.3)))}
  p.hands={l:L,r:R};mega={deck:1};
  f.shades=t<8.16?0:t<8.3?seg(t,8.16,8.3):t<13.45?1:t<13.62?1-seg(t,13.45,13.62):0;
  f.mouth=t<13.2?'smile':'flat';if(t<7.95)f.eyes='happy';
  if(t>13.62){f.eyes='dot';f.brow=.5}
  const tu=ease(seg(t,13.95,14.85))*.85;f.turn=tu;p.turn=tu;f.look=[tu>.1?1:0,0];
  if(t>15.0){const k=ease(seg(t,15.0,15.6));p.pale=k;f.eyes='wide';f.mouth='wavy';f.sweat=k;f.brow=.9;p.x+=Math.sin(t*55)*1.6*k}
  if(t>16.85){f.mouth=tl>.08?'talk':'o';f.talk=tl*.55;f.open=.3}
 }else{                                        // AAAAH: up and away
  const lu=seg(t,17.75,17.9);p.id=null;p.noSkate=true;mega={deck:1};
  if(t<17.9){p.x=C1;p.y=FL-Math.sin(lu*Math.PI*.5)*40;p.dy=lerp(60,-10,ease(lu));p.feet={l:[C1-40,FL],r:[C1+40,FL]};p.hands={l:mixA([-84,-104],[-84,-366],ease(lu)),r:mixA([84,-104],[84,-366],ease(lu))}}
  else{const w=LG_RUN.at(t);p.x=w.cx;p.y=FL;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=-1;p.turn=-.8;p.lean=-.14;const a=Math.sin(t*24);p.hands={l:[-80+a*10,-362+a*20],r:[80-a*10,-362-a*20]}}
  p.pale=1;f.eyes='wide';f.brow=1;f.mouth='talk';f.talk=Math.max(tl,.6);f.turn=t<17.9?.6:-.8;f.shades=null;f.sweat=1}
 return {p,mega}}
function megaInHand(x,LG,h,t){const m=LG.mega;let P,a;
 const fromHand=a_=>{const o=rot([0,18],[0,0],a_);return [h.r[0]-o[0],h.r[1]-o[1]]};
 if(m.hand){a=t<4.0?Math.PI/2:lerp(Math.PI/2,-.12,ease(seg(t,3.98,4.28)));P=fromHand(a)}
 else if(m.fall!=null){const k=ease(m.fall);a=lerp(-.12,-.1,k);P=mixA(fromHand(-.12),MEGA_DECK,k)}
 else return null;
 megaphone(x,P,a,.9);return rot([P[0]+56*.9,P[1]],P,a)}

// ---------------- the crowd ----------------
const flail=(t,ph=0)=>{const a=Math.sin(t*22+ph);return {l:[-82+a*10,-360+a*20],r:[82-a*10,-360-a*20]}};
const LADY_W=walker({x0:C1,x1:-300,t0:5.12,t1:6.3,n:5,lift:42,g:16,bob:9});
function lady(t){if(t>6.32)return null;
 const p={x:C1,y:FL,s:S,col:COL.lady,acc:'hat',finger:{},kneeDir:0,f:{}},f=p.f;
 if(t<4.95){p.dy=60;p.feet={l:[C1-44,FL],r:[C1+44,FL]};p.hands={l:[-34,-198],r:[34,-198]};p.mag=true;f.look=[0,.7];f.eyes='half';f.mouth='smile';f.blink=blinkAt(t,[1.3,3.6]);
  if(t>4.4){f.look=[-1,-.4];f.eyes='dot';f.mouth='o';f.open=.2}}
 else if(t<5.12){const u=seg(t,4.95,5.12);p.dy=lerp(60,-24,ease(u));p.feet={l:[C1-44,FL],r:[C1+44,FL]};p.hands={l:mixA([-34,-198],[-84,-360],ease(u)),r:mixA([34,-198],[84,-360],ease(u))};f.eyes='wide';f.mouth='o';f.open=1;f.brow=1;p.hatUp=40*ease(u)}
 else{const w=LADY_W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=-1;p.turn=-.7;p.lean=-.12;p.hands=flail(t);f.turn=-.7;f.eyes='wide';f.mouth='o';f.open=1;f.brow=1;p.hatUp=40;p.hatSpin=Math.sin(t*9)*.15}
 return p}
const MAN_W=walker({x0:C2,x1:1400,t0:5.2,t1:6.35,n:5,lift:42,g:18,bob:9});
function man(t){if(t>6.37)return null;
 const p={x:C2,y:FL,s:S,col:COL.man,acc:'man',finger:{},kneeDir:0,f:{}},f=p.f;
 if(t<5.0){p.dy=60;p.feet={l:[C2-46,FL],r:[C2+46,FL]};const lick=seg2(t,1.0,1.2,1.5,1.7)+seg2(t,2.9,3.1,3.4,3.6);
  p.hands={l:[-58,-140],r:mixA([44,-226],[22,-262],lick)};p.cone=true;f.eyes='happy';f.mouth=lick>.5?'o':'smile';f.open=.2;
  if(t>4.4){f.look=[-1,-.4];f.eyes='dot';f.mouth='o';f.open=.3}}
 else if(t<5.2){const u=seg(t,5.0,5.2);p.dy=lerp(60,-24,ease(u));p.feet={l:[C2-46,FL],r:[C2+46,FL]};p.hands={l:mixA([-58,-140],[-84,-360],ease(u)),r:mixA([44,-226],[84,-360],ease(u))};f.eyes='wide';f.mouth='o';f.open=1;f.brow=1}
 else{const w=MAN_W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=1;p.turn=.7;p.lean=.12;p.hands=flail(t,1);f.turn=.7;f.eyes='wide';f.mouth='o';f.open=1;f.brow=1}
 return p}
const KX=728,KY=1150,KS=.8;
const KID_W=walker({x0:KX,x1:-220,t0:5.05,t1:6.05,n:6,lift:30,g:14,y:KY,s:KS,bob:6});
function kid(t){if(t>6.08)return null;
 const p={x:KX,y:KY,s:KS,col:COL.kid,acc:'kid',finger:{},kneeDir:0,turn:-.3,f:{turn:-.3}},f=p.f;
 if(t<1.45){const up=ease(seg(t,1.12,1.42));p.hands={l:mixA([-34,-214],[-28,-404],up),r:mixA([34,-214],[28,-404],up)};f.eyes='happy';f.mouth='grin';f.look=[-1,-.6];p.ball=up}
 else if(t<1.9){const k=ease(seg(t,1.45,1.6)),b=ease(seg(t,1.65,1.9));p.hands={l:mixA(mixA([-28,-404],[-96,-330],k),[-40,-160],b),r:mixA(mixA([28,-404],[-70,-352],k),[40,-160],b)};p.lean=-.1*k*(1-b);f.eyes='happy';f.mouth='grin';f.look=[-1,-.6]}
 else if(t<2.9){p.hands={l:[-30,-178],r:[30,-178]};p.bob=-Math.abs(Math.sin(t*14))*7;f.eyes='happy';f.mouth='bigGrin';f.open=.5+.4*Math.abs(Math.sin(t*14));f.turn=0;p.turn=0}
 else if(t<4.95){p.hands={l:[-40,-150],r:[40,-150]};f.look=t>4.4?[-1,-.6]:[.6,.2];f.blink=blinkAt(t,[3.6]);f.mouth=t>4.4?'o':'smile';f.open=.3;f.turn=t>4.4?-.3:.2;p.turn=f.turn}
 else if(t<5.05){p.hands={l:[-84,-360],r:[84,-360]};p.dy=-14*Math.sin(Math.PI*seg(t,4.95,5.05));f.eyes='wide';f.mouth='o';f.open=1;f.brow=1}
 else{const w=KID_W.at(t);p.x=w.cx;p.feet={l:w.l,r:w.r};p.bob=w.bob;p.kneeDir=-1;p.turn=-.7;p.lean=-.12;p.hands=flail(t,2);f.turn=-.7;f.eyes='wide';f.mouth='o';f.open=1;f.brow=1}
 return p}
function magazine(x,h){const c=[(h.l[0]+h.r[0])/2,(h.l[1]+h.r[1])/2-34];x.save();x.translate(c[0],c[1]);x.rotate(-.04);rr(x,-48,-38,96,76,6);fs(x,'#FFFFFF',4.5);x.fillStyle='#2EC4B6';x.fillRect(-40,-30,80,26);for(const y of [6,16,26])ln(x,[-38,y],[38,y],3,'rgba(35,27,34,.4)');ln(x,[0,-38],[0,38],3);x.restore()}

// the swimmers: only what is above the water shows; they jump up and run when he yells
const SW=[{x:560,y:1004,s:.56,cap:'#2EC4B6',col:'#2EC4B6',dir:-1,ph:0,t0:4.98},{x:850,y:1036,s:.6,cap:'#FFD23F',col:'#FFD23F',dir:1,ph:1.7,t0:5.04},{x:975,y:972,s:.5,cap:'#B07BEA',col:'#B07BEA',dir:1,ph:3.1,t0:5.0}];
function swimmer(x,o,t){const u=seg(t,o.t0,o.t0+.22),run=seg(t,o.t0+.18,o.t0+1.3);if(run>=1)return;const fl=t>o.t0;
 const X=o.x+o.dir*Math.pow(run,1.3)*900,wl=lerp(-200,-72,ease(u)),Y=o.y-wl*o.s+Math.sin(t*3+o.ph)*3*(1-u),a=Math.sin(t*(fl?22:7)+o.ph);
 const p={x:X,y:Y,s:o.s,col:o.col,acc:'swim',capCol:o.cap,finger:{},turn:fl?o.dir*.7:0,lean:fl?o.dir*.12:0,
  hands:fl?{l:[-80+a*10,-360+a*20],r:[80-a*10,-360-a*20]}:{l:[-76,-262+a*26],r:[76,-262-a*26]},
  f:fl?{turn:o.dir*.7,eyes:'wide',mouth:'o',open:1,brow:1}:{eyes:'happy',mouth:'bigGrin',open:.3}};
 inSea(x,o.y,()=>guy(x,p,t));
 if(fl){for(let i=0;i<4;i++){const k=frac(t*3+i*.25);x.globalAlpha=1-k;drop(x,X-o.dir*(20+i*14)*o.s,o.y-k*60*o.s-10,6);x.globalAlpha=1}}
 ripple(x,X,o.y,70*o.s,t,o.ph)}
function ringFloat(x,t){const X=850+(t>5.2?(t-5.2)*6:0),Y=1036+Math.sin(t*2.6)*3;x.save();ell(x,X,Y,48,15);x.lineWidth=24;x.strokeStyle=INK;x.stroke();ell(x,X,Y,48,15);x.lineWidth=15;x.strokeStyle='#FF7AA8';x.stroke();
 x.setLineDash([12,22]);ell(x,X,Y,48,15);x.lineWidth=15;x.strokeStyle='#FFFFFF';x.stroke();x.restore()}
function splash(x,X,Y,u){if(u<=0||u>=1)return;const r=rng(9);for(let i=0;i<14;i++){const a=-Math.PI*(.15+.7*r()),v=220+r()*260,px=X+Math.cos(a)*v*u,py=Y+Math.sin(a)*v*u+900*u*u;x.globalAlpha=1-u*u;drop(x,px,py,7+r()*5);x.globalAlpha=1}
 if(u<.4){x.save();x.globalAlpha=1-u/.4;x.beginPath();for(let i=0;i<=8;i++){const ax=X-110+i*27.5,h=(i%2?60:120)*ease(u/.4);x.lineTo(ax,Y-h)}x.lineTo(X+110,Y);x.lineTo(X-110,Y);x.closePath();fs(x,'#FFFFFF',4,'#2C86C4');x.restore()}}

// ---------------- the shark ----------------
const SH_P=pathFn([[728,1112],[728,1236],[C2,FL-4]]);
const SH_STEPS=[0,1,2,3].map(k=>11.45+(k+1)*1.15/4);
function sharkState(t){if(t<11.0)return null;const tl=talkOf('sh',t);
 const p={x:728,y:1112,s:.9,sit:0,fin:{l:.25,r:.25},look:[0,0],brow:0,talk:tl,shades:0,tail:Math.sin(t*4)*.08,turn:0,blink:blinkAt(t,[11.9,20.4])};let clipY=null;
 if(t<11.4){const u=ease(seg(t,11.0,11.38));p.y=lerp(WL+404*.9,1112,u);clipY=WL+14;p.fin={l:1.1*u,r:1.1*u};p.brow=.6}
 else if(t<12.6){const u=ramp(t,11.45,12.6,.2),c=SH_P(u),on=t>11.45;p.x=c[0];p.y=c[1];p.s=lerp(.9,1,u);
  const st=Math.min(3.999,Math.max(0,(t-11.45)/1.15*4)),i=Math.floor(st),f=st-i;
  p.lift={l:on&&i%2==0?Math.sin(f*Math.PI)*26:0,r:on&&i%2==1?Math.sin(f*Math.PI)*26:0};
  p.sway=on?Math.sin(st*Math.PI)*.07:0;p.fin={l:.3+Math.sin(st*Math.PI)*.25,r:.3-Math.sin(st*Math.PI)*.25};p.tail=Math.sin(t*9)*.18;p.look=[u<.5?-.6:.6,.1];
  p.y-=on?Math.abs(Math.sin(st*Math.PI))*6:0;if(t<11.45){p.fin={l:1.1*(1-seg(t,11.4,11.45)),r:1.1*(1-seg(t,11.4,11.45))}}}
 else{p.x=C2;p.y=FL;p.s=lerp(1,.92,ease(seg(t,12.6,12.92)));p.sit=ease(seg(t,12.6,12.92));
  p.shades=ease(seg(t,13.0,13.18));let fl=.25,fr=.25+2.0*seg2(t,12.9,13.02,13.16,13.3);
  const up=seg2(t,13.95,14.15,14.55,14.85);fl=lerp(fl,2.2,up);fr=lerp(fr,2.2,up);
  if(t>16.9){const k=ease(seg(t,16.95,17.2));p.look=[-k,0];p.turn=-.35*k;p.brow=.8*seg2(t,17.0,17.15,17.7,17.9)}
  if(t>17.9){p.look=[-1,0];p.turn=-.5}
  const sh=seg2(t,18.68,18.8,18.88,19.05);fl=lerp(fl,1.5,sh);fr=lerp(fr,1.5,sh);p.brow=Math.max(p.brow,sh);
  if(t>18.95){const k=ease(seg(t,18.95,19.4));fl=lerp(fl,.6,k);fr=lerp(fr,.6,k);p.look=mixA(p.look,[0,0],k);p.turn=lerp(p.turn,0,k)}
  p.fin={l:fl,r:fr}}
 return {p,clipY}}
function shadesArc(t){if(t<17.78)return null;const u=seg(t,17.78,18.15),P=[lerp(C1,C1+52,u),lerp(FL-324,1340,u)-Math.sin(u*Math.PI)*110];return {P,a:u<1?u*TAU*2.2:.2}}
function ballAt(t){const arc=(a,b,u,h)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-Math.sin(u*Math.PI)*h];
 if(t<1.85)return {P:arc([KX,KY-438*KS],[292,712],seg(t,1.45,1.85),170),a:t*8};
 if(t<2.35)return {P:arc([292,712],[430,1354],seg(t,1.85,2.35),70),a:t*10};
 if(t<2.75)return {P:arc([430,1354],[560,1356],seg(t,2.35,2.75),90),a:t*10};
 const u=1-Math.pow(1-seg(t,2.75,3.4),2);return {P:[lerp(560,728,u),1356],a:27.5+u*7}}

// ---------------- the frame ----------------
function smallBang(x,X,Y,k,t,sc=.6){if(k<=0)return;x.save();x.translate(X,Y);x.scale(sc,sc);bang(x,0,0,k,t);x.restore()}
let tNow=0;
function drawWorld(x,t){tNow=t;sky(x,t);sea(x,t);sand(x,t);
 // in the sea
 for(const o of SW)swimmer(x,o,t);
 ringFloat(x,t);
 if(t>9.98&&t<11.02){const u=seg(t,10.0,11.0);finOnly(x,lerp(630,728,u),lerp(952,WL,u*u),lerp(.5,.9,u),t)}
 const SH=sharkState(t);
 if(SH&&SH.clipY)inSea(x,SH.clipY,()=>sharkFig(x,SH.p,t));
 splash(x,728,WL,seg(t,10.98,11.85));
 // the kid by the water, behind the tower
 const K=kid(t);let kh=null;if(K){kh=guy(x,K,t);if(t<1.45){const m=mixA(kh.l,kh.r,.5);beachBall(x,[m[0],m[1]-26*K.ball],24,0)}}
 umbrella(x,t);tower(x,t);
 const LG=lifeguard(t),onTower=t<6.45;
 if(LG.mega.rest)megaphone(x,MEGA_REST,Math.PI/2,.9);
 if(LG.mega.deck)megaphone(x,MEGA_DECK,-.1,.9);
 let lh=null,mouthEnd=null;
 if(onTower){lh=guy(x,LG.p,t);mouthEnd=megaInHand(x,LG,lh,t)}
 deckChair(x,C1,'#E8433A');deckChair(x,C2,'#2E86DE');
 const LA=lady(t),MA=man(t);let lah=null,mah=null;
 if(LA){lah=guy(x,LA,t);if(LA.mag)magazine(x,lah)}
 if(MA){mah=guy(x,MA,t);if(MA.cone)iceCream(x,[mah.r[0],mah.r[1]-8],0)}
 // the dropped ice cream
 if(t>=5.0){const u=seg(t,5.0,5.32);if(u<1)iceCream(x,[lerp(C2+44,C2+60,u),lerp(1100,1338,u*u)],u*1.9);else{ell(x,C2+70,1346,30,10);fs(x,'#FFB3CF',4);iceCream(x,[C2+47,1338],1.9,1)}}
 if(SH&&!SH.clipY){const sp=sharkFig(x,SH.p,t);SH.out=sp}
 if(!onTower)lh=guy(x,LG.p,t);
 castle(x);
 // the beach ball
 if(t>=1.45){const B=ballAt(t);beachBall(x,B.P,24,B.a)}
 // his sunglasses fly off when he runs
 const SA=shadesArc(t);if(SA)shadesProp(x,SA.P,SA.a);
 // ---- effects ----
 if(t>1.85&&t<2.3)star(x,288,700,26,1-seg(t,1.85,2.3));
 if(mouthEnd&&t>4.3&&t<6.25&&talkOf('lg',t)>.15){x.save();x.lineCap='round';for(let i=0;i<3;i++){const k=frac(t*3+i/3);x.globalAlpha=1-k;x.beginPath();x.arc(mouthEnd[0],mouthEnd[1],30+k*80,-.6,.6);x.lineWidth=6;x.strokeStyle=INK;x.stroke()}x.restore()}
 const bk=pop(t,4.95,5.6);
 if(lah&&t<5.6)smallBang(x,lah.head[0],lah.head[1]-120,bk,t);
 if(mah&&t<5.6)smallBang(x,mah.head[0],mah.head[1]-120,pop(t,5.0,5.6),t);
 if(kh&&t<5.6)smallBang(x,kh.head[0],kh.head[1]-100,bk,t,.5);
 if(t>6.84&&t<7.36)for(let i=0;i<3;i++)puff(x,395+(i-1)*40,FL-10,seg(t,6.86+i*.03,7.36),.7);
 for(const st of SH_STEPS){const u=(t-st)/.4;if(u>0&&u<1){const c=SH_P(ramp(st,11.45,12.6,.2));puff(x,c[0],c[1]-6,u,.45)}}
 for(const W_ of [LG_RUN,LADY_W,MAN_W])for(const pt of W_.plants){const u=(t-pt)/.45;if(u>0&&u<1)puff(x,W_.at(pt).cx-28*W_.dir,FL-10,u,.6)}
 if(t>17.9&&t<18.75)speedLines(x,LG_RUN.at(t).cx+150,FL-330,-1,t);
 if(lh&&!onTower)bang(x,lh.head[0]+6,lh.head[1]-140,pop(t,16.6,17.6),t);
 if(SH&&SH.out&&t>21.35&&t<22.0){const k=seg(t,21.35,22.0);star(x,SH.out.head[0]-46,SH.out.shadesY-8,20*Math.sin(k*Math.PI),Math.sin(k*Math.PI))}}

// ---------------- caption, subtitles, grade ----------------
const CAPTION=['pov: the beach is too crowded,','so you yell "shark!"'];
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
 const w2=x.measureText(CAPTION[1]).width;x.font='56px "Noto Color Emoji"';x.fillText('\u{1F988}',56+w2+16,178+78-2);x.restore();
 subtitle(x,t)}

// ---------------- camera: one wide shot with slow pushes and two punch-ins ----------------
const B0=[540,1010,1.18],TW=[400,930,1.32],CH=[660,1070,1.3],SEA=[700,1020,1.24],ARR=[720,1070,1.24],TWO=[728,1118,1.5],FACE=[C1,1062,2.3],FACE2=[C1,1064,2.38],RUN=[580,1030,1.2],END=[830,1125,1.45];
const CK=[[0,[470,990,1.2]],[3.6,TW],[4.22,B0],[7.8,B0],[9.9,CH],[10.4,SEA],[11.2,SEA],[12.4,ARR],[16.6,TWO],[16.78,FACE],[17.72,FACE2],[17.9,RUN],[18.9,RUN],[22.5,END]];
const CAM=t=>{const v=kv(t,CK);return {x:v[0]+Math.sin(t*.7)*3,y:v[1]+Math.cos(t*.55)*2.5,z:v[2]*(1+.007*Math.sin(t*.43))}};
FILM={dur:DUR,cuts:CUTS,fadeIn:0,fadeOut:.4,finish:brightFinish,
 cam(s,u,t){return CAM(t)},
 draw(t,cam){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#8ED3F6';ctx.fillRect(0,0,W,H);camT(ctx,cam);drawWorld(ctx,t);ctx.setTransform(1,0,0,1,0,0)},
 plants(){return {lg:[...LG_W.plants,...LG_RUN.plants],crowd:[...LADY_W.plants,...MAN_W.plants,...KID_W.plants]}}};

// sound cues (seconds); audio_mix.py places the effects on these
say(1.45,'throw');say(1.85,'bonk');say(2.35,'bounce');say(2.75,'bounce');
say(3.98,'grab');say(4.08,'squeal');say(4.95,'panic');say(5.32,'splat');
say(6.38,'megadrop');say(6.45,'jump');say(6.86,'land');say(6.92,'flip');
say(7.9,'sit');say(8.26,'shades');
say(9.95,'musicstop');say(10.0,'fin');say(11.0,'splash');
SH_STEPS.forEach(t=>say(t,'flop'));
say(12.9,'sit2');say(13.12,'shades2');say(13.55,'shadesup');say(15.0,'gulp');say(16.6,'alert');say(16.76,'zoom');
say(17.75,'leap');say(17.92,'whoosh');say(18.15,'shadesland');say(18.8,'shrug');say(18.95,'musicback');say(21.4,'ting');
