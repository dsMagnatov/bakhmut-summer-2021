// Drawings on the tarmac. Every mark is laid out along the street: s runs with
// the traffic, v across it, y is the height of the layer above the asphalt.
const roadArt={};
const tar={tone:['7a9594','6b8685'],crack:'3a5256',lip:'8ea6a1',seal:'3d5458',gloss:'67837f',seam:'415a5e',
 fresh:['5d7779','657f81','587174'],old:['829a95','7d958d','8a9f97'],halo:'607b7c',
 bed:'8b8570',gravel:['a9a288','726e60','c0b99e','918b76'],sand:['bfb594','c9c0a1','b3aa8b']};
// Green above four marks still water: the shader adds the sky it reflects.
const still=(c)=>{const [r,g,b]=rgb(c);return [r,g+4,b]};
function sunOn(n){
 const east=unit(cross(n,Z)),north=cross(n,east);
 return unit(add(add(mul(n,.846),east,-.76),north,-.41))
}
function streetPen(r){
 const L=r.list,h=r.h;let i=1,lift=null;
 const find=s=>{while(i<L.length-1&&L[i].dist<s)i++;while(i>1&&L[i-1].dist>s)i--;return (s-L[i-1].dist)/(L[i].dist-L[i-1].dist)};
 // Keep the normal and the side of each section to spare the trigonometry.
 const frames=[],cut=k=>frames[k]||(frames[k]=[normal(L[k].x,L[k].z),mul(sub(L[k].point(1,0),L[k].point(-1,0)),.5/R)]);
 const p=(q,y)=>{
  const t=find(q[0]),f=1-t,v=clamp(q[1],-r.w+.012,r.w-.012),[n,s]=cut(i-1),[m,u]=cut(i);
  const a=(n[0]+s[0]*v)*f+(m[0]+u[0]*v)*t,b=(n[1]+s[1]*v)*f+(m[1]+u[1]*v)*t,c=(n[2]+s[2]*v)*f+(m[2]+u[2]*v)*t;
  const k=(R+h+y+(lift?lift(q):0))/sqrt(a*a+b*b+c*c);return [a*k,b*k,c*k]
 };
 // A closed outline with a few slow waves in it.
 function blob(s,v,rs,rv,rough=.2,n=20,turn=0){
  const w=[2,3,4,5,7].map(k=>[k,rough*rand(.35,1)/pow(k,.9)*1.7,rand(0,TAU)]),C=cos(turn),S=sin(turn);
  const at=(a,k=1)=>{let f=k;for(const [m,q,o] of w)f+=k*q*sin(m*a+o);const x=rs*f*cos(a),z=rv*f*sin(a);return [s+x*C-z*S,v+x*S+z*C]};
  return {s,v,n,r:max(rs,rv),at,ring:(k=1,ds=0,dv=0)=>Array.from({length:n},(_,j)=>{const q=at(j*TAU/n,k);return [q[0]+ds,q[1]+dv]})}
 }
 function fill(ring,c,y){
  let s=0,v=0;for(const q of ring){s+=q[0];v+=q[1]}
  const o=[s/ring.length,v/ring.length],far=max(...ring.map(q=>Math.hypot(q[0]-o[0],q[1]-o[1]))),steps=far>1.4?3:far>.6?2:1;
  const P=k=>ring.map(q=>p([o[0]+(q[0]-o[0])*k,o[1]+(q[1]-o[1])*k],y)),n=ring.length,centre=p(o,y);
  let inner=P(1/steps);for(let j=0;j<n;j++)tri(centre,inner[j],inner[(j+1)%n],c);
  for(let k=2;k<=steps;k++){const outer=P(k/steps);for(let j=0;j<n;j++)quad(inner[j],inner[(j+1)%n],outer[(j+1)%n],outer[j],c);inner=outer}
 }
 // A pen line. It swells and thins out like the ink of the outlines.
 function line(pts,w,c,y,taper=1,rough=.25){
  const n=pts.length-1;if(n<1)return;let last=null;
  for(let j=0;j<=n;j++){
   const a=pts[max(0,j-1)],b=pts[min(n,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=j/n;
   const k=.5*w*(taper?1-taper+taper*Math.pow(sin(PI*clamp(t,.02,.98)),.6):1)*(1+rand(-rough,rough)),q=[(a[1]-b[1])/l*k,(b[0]-a[0])/l*k];
   const now=[p([pts[j][0]-q[0],pts[j][1]-q[1]],y),p([pts[j][0]+q[0],pts[j][1]+q[1]],y)];
   if(last)quad(last[0],now[0],now[1],last[1],c);last=now
  }
 }
 function soften(pts,k=3){
  const out=[],n=pts.length;
  for(let i=0;i<n-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(n-1,i+2)];
   for(let j=0;j<k;j++){const t=j/k;out.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t)))}}
  out.push(pts[n-1]);return out
 }
 const arc=(b,k,from,to,m=12)=>Array.from({length:m+1},(_,j)=>b.at(from+(to-from)*j/m,k));
 // The sun as seen on this piece of road, for lips, pits and bumps.
 function sun(s){
  const t=find(s),A=L[i-1],B=L[i],n=normal(A.x,A.z),l=sunOn(n),a=unit(sub(B.point(0,0),A.point(0,0))),c=unit(sub(A.point(1,0),A.point(0,0)));
  const u=dot(l,a),w=dot(l,c),m=Math.hypot(u,w);return [u/m,w/m]
 }
 return {r,p,blob,fill,line,soften,arc,sun,raise(f){lift=f}}
}
// A jagged run of steps from a point in a direction, kept on the road.
function fissure(b,s,v,a,length,wander=.5){
 const pts=[[s,v]],lim=b.r.w-.05;let l=0,d=a;
 while(l<length){
  const e=rand(.1,.28)*(1+length*.12);d=a+rand(-wander,wander)+(rand()<.16?pick([-1,1])*.8:0);
  s+=cos(d)*e;v+=sin(d)*e;l+=e;
  if(abs(v)>lim){pts.push([s,clamp(v,-lim,lim)]);break}
  pts.push([s,v])
 }
 return pts
}
function crack(b,s,v,a,length,w=.03,branch=2){
 const pts=fissure(b,s,v,a,length),[ls,lv]=b.sun(s);
 detail(()=>{
  // The far lip catches the light, which gives the crack its depth.
  b.line(pts.map(q=>[q[0]-ls*w*.62,q[1]-lv*w*.62]),w*.8,tar.lip,.0125,.8);
  b.line(pts,w,tar.crack,.0155,.85,.4);
  for(let k=1;k<pts.length-1;k++)if(branch&&rand()<.3){
   const q=pts[k],f=a+pick([-1,1])*rand(.6,1.25),side=fissure(b,q[0],q[1],f,length*rand(.14,.36));
   b.line(side,w*.55,tar.crack,.0155,.9,.4);
   if(branch>1&&rand()<.4){const e=side[side.length>>1];b.line(fissure(b,e[0],e[1],f-pick([-1,1])*.9,length*.1),w*.35,tar.crack,.0155,.9)}
  }
 });
 return pts
}
const roadMarks={
 // Long, wandering and forked, from the kerb or down the middle of a lane.
 crack(b,s,v,big){
  const way=pick([0,0,1,2]),w=b.r.w;
  if(way===0)crack(b,s-1.1,v,rand(-.2,.2),rand(1.7,2.9),rand(.028,.042));
  else if(way===1)crack(b,s+rand(-.3,.3),-w+.03,PI/2+rand(-.3,.3),2*w,rand(.03,.046));
  else{const k=rand(0,TAU);for(let j=0;j<5;j++)crack(b,s,v,k+j*TAU/5+rand(-.3,.3),rand(.45,1.05),.03,1)}
 },
 // Asphalt worn to a net of loose plates, some of them already gone.
 net(b,s,v,big){
  const rs=rand(.62,big?1.35:1),rv=min(rand(.32,.62),b.r.w*.45),o=b.blob(s,v,rs,rv,.24,22),step=.19,salt=rand(0,99);
  b.fill(o.ring(1),'486165',.0115);
  const jig=(i,j,k)=>{const t=sin(i*127.1+j*311.7+k*74.7+salt)*43758.5;return (t-floor(t)-.5)*step*.62};
  // Each corner belongs to three plates and is moved the same way for all.
  const corner=(i,j,k)=>{let a=i,c=j;if(k===2){a--;c++;k=0}else if(k===3){a--;k=1}else if(k===4){c--;k=0}else if(k===5){a+=0;c--;k=1}
   const x=(a+c*.5)*step*1.732/1.5,z=c*step;return k===0?[s+x+step*.58+jig(a,c,0),v+z-step*.0+step*.33+jig(c,a,1)]:[s+x+jig(a,c,2),v+z+step*.66+jig(c,a,3)]};
  detail(()=>{
   const n=Math.ceil(rs*1.5/step)+2,m=Math.ceil(rv*1.5/step)+1;
   for(let j=-m;j<=m;j++)for(let i=-n-m;i<=n+m;i++){
    const cs=s+(i+j*.5)*step*1.155,cv=v+j*step,a=atan2((cv-v)/rv,(cs-s)/rs),e=o.at(a,.9);
    if(Math.hypot((cs-s),(cv-v))>Math.hypot(e[0]-s,e[1]-v))continue;
    const ring=[0,1,2,3,4,5].map(k=>{const q=[cs+cos(k*PI/3+.52)*step*.58,cv+sin(k*PI/3+.52)*step*.58];return [q[0]+jig(Math.round(q[0]*40),Math.round(q[1]*40),1)*.8,q[1]+jig(Math.round(q[0]*40),Math.round(q[1]*40),2)*.8]});
    const lost=rand()<.09,k=lost?.95:rand(.8,.93);
    b.fill(ring.map(q=>[cs+(q[0]-cs)*k,cv+(q[1]-cv)*k]),lost?tar.bed:pick(['6f8a8a','77918f','68827f','7f9894','728d8d']),lost?.013:.0165)
   }
  });
  for(let j=0;j<3;j++){const a=rand(0,TAU),q=o.at(a,.96);crack(b,q[0],q[1],a,rand(.3,.8),.022,1)}
 },
 // Bitumen poured into old cracks: soft black snakes with a dull shine.
 sealed(b,s,v,big){
  const n=pick([1,1,2]);
  for(let k=0;k<n;k++){
   const across=rand()<.4,from=across?[s+rand(-.5,.5),-b.r.w+.02]:[s-1.3+k*.5,v+(k?.5*(v>0?-1:1):0)],pts=b.soften(fissure(b,...from,across?PI/2:rand(-.12,.12),across?2*b.r.w:rand(1.9,2.8),.62),3);
   b.line(pts,rand(.055,.08),tar.seal,.0135,.45,.3);
   detail(()=>{const [ls,lv]=b.sun(s);b.line(pts.map(q=>[q[0]+ls*.014,q[1]+lv*.014]),.012,tar.gloss,.018,1,.6);
    for(let j=0;j<3;j++){const q=pick(pts);b.fill(b.blob(q[0]+rand(-.12,.12),q[1]+rand(-.12,.12),rand(.02,.05),rand(.02,.04),.2,7).ring(),tar.seal,.0125)}})
  }
 },
 // Cut-out repairs, one laid over another, with tar along the joints.
 patch(b,s,v,big){
  const n=big?pick([1,2,2,3]):pick([1,1,2]);
  for(let k=0;k<n;k++){
   const ds=rand(.45,big?1.05:.8),dv=min(rand(.28,.62),b.r.w*.48),cs=s+(k?rand(-.8,.8):0),cv=clamp(v+(k?rand(-.4,.4):0),dv-b.r.w+.04,b.r.w-dv-.04),y=.012+k*.0045;
   slab(b,cs-ds,cs+ds,cv-dv,cv+dv,pick(rand()<.68?tar.fresh:tar.old),y,rand(-.12,.12))
  }
 },
 // The trace of a pipe repair, right across the street.
 trench(b,s,v){
  const d=rand(.24,.4),k=rand(-.35,.35);
  slab(b,s-d,s+d,-b.r.w+.02,b.r.w-.02,pick(tar.fresh),.012,k);
  if(rand()<.6)crack(b,s-d-.1,-b.r.w+.05,PI/2-k*.4,b.r.w*rand(1,1.7),.026,1)
 },
 pothole(b,s,v,big){hollow(b,s,v,rand(.26,big?.62:.44),rand(.2,.36),rand()<.3)},
 potholes(b,s,v){hollow(b,s-.55,v,rand(.3,.46),rand(.2,.32),false);hollow(b,s+.42,v+rand(-.18,.18),rand(.2,.32),rand(.14,.24),rand()<.5);hollow(b,s+.02,clamp(v+(v>0?-.52:.52),-b.r.w+.3,b.r.w-.3),rand(.13,.2),rand(.1,.16),false)},
 puddle(b,s,v,big){
  const w=b.r.w,rs=big?rand(1.05,1.75):rand(.55,1),rv=min(big?rand(.55,.86):rand(.26,.46),w*.62),edge=v>0?1:-1;
  // Most of the water gathers along the kerb.
  pool(b,s,rand()<.7?edge*(w-rv*.72):v*.6,rs,rv);
  if(rand()<.6)pool(b,s+pick([-1,1])*(rs+rand(.2,.36)),edge*(w-rand(.2,.5)),rand(.16,.32),rand(.09,.17))
 },
 oil(b,s,v){
  const o=b.blob(s,v,rand(.3,.5),rand(.17,.3),.22,18,rand(-.3,.3));
  b.fill(o.ring(1.12),'566f72',.012);
  for(const [k,c] of [[.94,'66667c'],[.79,'7b6f93'],[.65,'5f86a0'],[.5,'5f9b95'],[.36,'a39a72'],[.2,'5e6578']])b.fill(o.ring(k,rand(-.014,.014),rand(-.01,.01)),c,.0215-k*.008);
  detail(()=>{b.line(b.arc(o,.72,2.5,4.1),.014,'c4cfc4',.0225,1);for(let i=0;i<7;i++)b.fill(b.blob(s+.55+i*rand(.13,.3),v+rand(-.07,.07),rand(.014,.045),rand(.012,.035),.2,7).ring(),'4c6468',.013)})
 },
 // Black arcs of a hurried stop.
 skid(b,s,v){
  const bend=rand(-.5,.5),l=rand(1.1,1.7);
  for(const k of [-1,1])b.line(Array.from({length:13},(_,i)=>{const t=i/12;return [s-l+2*l*t,clamp(v*.4+k*.23+bend*t*t,-b.r.w+.1,b.r.w-.1)]}),.105,'5f797b',.0118,.5,.12);
  detail(()=>{for(const k of [-1,1])for(const o of [-.026,.026])b.line(Array.from({length:9},(_,i)=>{const t=.12+i/11;return [s-l+2*l*t,clamp(v*.4+k*.23+o+bend*t*t,-b.r.w+.1,b.r.w-.1)]}),.014,'4e686b',.0145,1)})
 },
 cover(b,s,v){manhole(b,s,clamp(v,-b.r.w+.5,b.r.w-.5),floor(rand(0,2.99)))},
 grate(b,s,v){
  const k=v>0?1:-1,c=k*(b.r.w-.2);
  b.fill(b.blob(s,k*(b.r.w-.16),.72,.42,.24,18).ring(),'65807f',.0115);
  const box4=(a,e,f,g,col,y)=>quad(b.p([a,f],y),b.p([e,f],y),b.p([e,g],y),b.p([a,g],y),col);
  box4(s-.32,s+.32,c-.16,c+.16,'93a39a',.0135);box4(s-.28,s+.28,c-.13,c+.13,'2c4145',.017);
  for(let i=-4;i<=4;i++)box4(s+i*.062-.014,s+i*.062+.014,c-.13,c+.13,'5f7376',.021);
  box4(s-.28,s+.28,c-.014,c+.014,'5f7376',.022);
  detail(()=>{for(let i=0;i<9;i++)fallen(b,s+rand(-.42,.42),c-k*rand(.05,.3))})
 },
 // Tarmac pushed up by roots or heat.
 bump(b,s,v,big){
  const rs=rand(.5,.85),rv=min(rand(.34,.55),b.r.w*.42),H=rand(.045,.075),o=b.blob(s,v,rs,rv,.12,18),[ls,lv]=b.sun(s);
  const rise=k=>H*(k<1?(.5+.5*cos(PI*k)):0),rings=[0,.22,.42,.6,.78,1];
  b.fill(o.ring(1.1),'6a8584',.0105);
  for(let j=1;j<rings.length;j++)for(let i=0;i<18;i++){
   const q=(k,m)=>b.p(o.at(m*TAU/18,rings[k]),.0125+rise(rings[k])),a=(i+.5)*TAU/18,f=cos(a)*ls+sin(a)*lv,slope=rings[j]>.2&&rings[j]<.95;
   const c=slope&&f>.35?'87a19e':slope&&f<-.3?'5b7577':'748f8f';
   if(j===1)tri(q(0,0),q(1,i),q(1,i+1),c);else quad(q(j-1,i),q(j-1,i+1),q(j,i+1),q(j,i),c)
  }
  b.raise(q=>{const a=atan2((q[1]-v)/rv,(q[0]-s)/rs),e=o.at(a);return rise(Math.hypot(q[0]-s,q[1]-v)/max(.01,Math.hypot(e[0]-s,e[1]-v)))+.004});
  const k=rand(0,TAU);for(let j=0;j<4;j++)crack(b,s,v,k+j*TAU/4+rand(-.4,.4),rand(.45,.9),.034,1);
  b.raise(null)
 },
 // Fine sand and grit washed to the side.
 sand(b,s,v){
  const k=v>0?1:-1,w=b.r.w,o=b.blob(s,k*(w-.05),rand(.7,1.5),rand(.16,.34),.3,22);
  b.fill(o.ring(1),'93a08f',.0115);b.fill(o.ring(.72,rand(-.08,.08)),pick(tar.sand),.0145);
  detail(()=>{for(let i=0;i<26;i++){const q=o.at(rand(0,TAU),rand(.3,1.45)),e=rand(.008,.022);b.fill([[q[0]-e,q[1]],[q[0]+e*.3,q[1]-e],[q[0]+e,q[1]+e*.6]],pick(tar.gravel),.0175)}})
 }
};
function fallen(b,s,v,c=pick(['c9a94a','8fae55','d08a45','a8b65a','7f9d4e'])){
 const a=rand(0,TAU),l=rand(.035,.065),w=l*.45,q=(x,z,y)=>b.p([s+x*cos(a)-z*sin(a),v+x*sin(a)+z*cos(a)],y);
 quad(q(-l,0,.026),q(0,-w,.034),q(l,0,.027),q(0,w,.031),c)
}
function slab(b,s0,s1,v0,v1,c,y,skew=0){
 const n=max(2,Math.ceil((s1-s0)/.34)),m=max(2,Math.ceil((v1-v0)/.42)),jig=Array.from({length:2*(n+m)+4},()=>rand(-.016,.016));
 const q=(i,j)=>{const v=v0+(v1-v0)*j/m+(j===0||j===m?jig[i]:0);return [s0+(s1-s0)*i/n+skew*(v-(v0+v1)/2)+(i===0||i===n?jig[n+1+j]:0),v]};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(b.p(q(i,j),y),b.p(q(i+1,j),y),b.p(q(i+1,j+1),y),b.p(q(i,j+1),y),c);
 const [ls,lv]=b.sun((s0+s1)/2),row=(k,f)=>Array.from({length:k+1},(_,i)=>f(i));
 for(const [pts,u,w] of [[row(n,i=>q(i,0)),0,-1],[row(n,i=>q(i,m)),0,1],[row(m,j=>q(0,j)),-1,0],[row(m,j=>q(n,j)),1,0]]){
  b.line(pts,.045,tar.seam,y+.0022,0,.45);
  if(u*ls+w*lv>.25)detail(()=>b.line(pts.map(e=>[e[0]-u*.03,e[1]-w*.03]),.013,tint(c,1.22),y+.0036,.7,.4))
 }
 detail(()=>{
  // The roller leaves faint passes, the aggregate leaves specks.
  for(let k=0;k<3;k++){const v=v0+(v1-v0)*rand(.15,.85);b.line(row(n,i=>[q(i,0)[0]+skew*(v-v0),v]),.02,tint(c,pick([.93,1.07])),y+.002,1,.3)}
  for(let k=0;k<(s1-s0)*(v1-v0)*16;k++){const s=rand(s0+.06,s1-.06),v=rand(v0+.05,v1-.05),e=rand(.007,.016),S=s+skew*(v-(v0+v1)/2);b.fill([[S-e,v],[S,v-e],[S+e,v+e*.5]],tint(c,pick([.82,1.2,1.3])),y+.003)}
 })
}
function hollow(b,s,v,rs,rv,wet){
 v=clamp(v,-b.r.w+rv*1.25,b.r.w-rv*1.25);
 const o=b.blob(s,v,rs,rv,.3,20),[ls,lv]=b.sun(s),k=rand(0,TAU),t=min(.055,rv*.24);
 for(let j=0;j<5;j++){const a=k+j*TAU/5+rand(-.3,.3),q=o.at(a,1);crack(b,q[0],q[1],a,rand(.22,.62),.026,1)}
 // Crumbled edge, broken layer, shaded wall, gravel floor.
 b.fill(o.ring(1.2),'849a94',.0135);b.fill(o.ring(1.05),'657f80',.0165);b.fill(o.ring(.96),'334a4f',.0195);
 b.fill(o.ring(.8,-ls*t,-lv*t),tar.bed,.0225);b.fill(o.ring(.55,-ls*t*1.6,-lv*t*1.6),'a19a82',.0245);
 detail(()=>{
  b.line(b.arc(o,1.04,atan2(-lv/rv,-ls/rs)-1.1,atan2(-lv/rv,-ls/rs)+1.1,9),.024,'b4c4ba',.0205,1,.3);
  for(let i=0;i<16*rs+6;i++){const q=o.at(rand(0,TAU),rand(0,.7)),e=rand(.012,.034),a=rand(0,TAU);b.fill([0,1,2,3,4].map(j=>[q[0]+cos(a+j*1.257)*e*rand(.8,1.1)-ls*t,q[1]+sin(a+j*1.257)*e*.8-lv*t]),pick(tar.gravel),.0265)}
  // Loose lumps around the rim.
  for(let i=0;i<7;i++){const q=o.at(rand(0,TAU),rand(1.12,1.85)),e=rand(.018,.05);if(abs(q[1])>b.r.w-.08)continue;
   const top=b.p(q,.012+e*1.2),f=[0,1,2,3].map(j=>b.p([q[0]+cos(j*1.57+i)*e,q[1]+sin(j*1.57+i)*e*.8],.012));for(let j=0;j<4;j++)tri(top,f[j],f[(j+1)%4],pick(['5b7477','6c8586','4f686b']))}
 });
 if(wet)pool(b,s-ls*t,v-lv*t,rs*.66,rv*.64,.0275)
}
function pool(b,s,v,rs,rv,y=0){
 const n=rs>.8?34:rs>.3?22:12,o=b.blob(s,v,rs,rv,.17,n),[ls,lv]=b.sun(s),k=min(.07,rv*.13);
 if(!y){const wet=b.blob(s,v,rs+.19,rv+.15,.17,n);b.fill(wet.ring(1.02),tar.halo,.0115);y=.0145}
 b.fill(o.ring(1),still('477f86'),y);b.fill(o.ring(.93,-ls*k,-lv*k),still('5f9fa3'),y+.0035);
 const far=atan2(-lv/rv,-ls/rs),near=far+PI;
 detail(()=>{
  b.line(b.arc(o,1.005,near-1.35,near+1.2,16),.03,'36545a',y+.0045,1,.3);
  b.line(b.arc(o,.985,far-1.2,far+.75,14),.024,'eef8f0',y+.0062,1,.35);
  b.line(b.arc(o,.985,far+.95,far+1.45,6),.016,'d9efe8',y+.0062,1,.3);
  for(let i=0;i<rs*4;i++){const q=o.at(rand(0,TAU),rand(1.18,1.5));b.fill(b.blob(q[0],q[1],rand(.015,.05),rand(.012,.035),.2,7).ring(),tar.halo,.0125)}
  for(let i=0;i<rs*3.2;i++){const q=o.at(rand(0,TAU),rand(.2,.92));fallen(b,...q)}
 })
}
function manhole(b,s,v,kind){
 const disc=(r,c,y,n=22)=>b.fill(Array.from({length:n},(_,i)=>[s+r*cos(i*TAU/n),v+r*sin(i*TAU/n)]),c,y);
 if(kind)b.fill(b.blob(s,v,.52,.46,.1,16).ring(),kind>1?'83998f':'5f797b',.0118);
 else for(let j=0;j<4;j++)crack(b,s+.32*cos(j*1.57+.6),v+.32*sin(j*1.57+.6),j*1.57+.6+rand(-.3,.3),rand(.25,.55),.026,1);
 disc(.335,'879a94',.0145);disc(.305,'2f4549',.0175);disc(.285,'5d7174',.0205);
 const bar=(a,c,d,e,w,col,y)=>{const l=Math.hypot(d-a,e-c),x=(c-e)/l*w,z=(d-a)/l*w;quad(b.p([s+a-x,v+c-z],y),b.p([s+d-x,v+e-z],y),b.p([s+d+x,v+e+z],y),b.p([s+a+x,v+c+z],y),col)};
 detail(()=>{
  const lit='8b9d9a',dark='43585c';
  if(kind===0)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*.069,z=j*.069;if(x*x+z*z<.057)bar(x-.024,z,x+.024,z,.024,(i+j)%2?lit:dark,.0235)}
  if(kind===1){for(let i=0;i<12;i++){const a=i*TAU/12;bar(.11*cos(a),.11*sin(a),.25*cos(a),.25*sin(a),.014,lit,.0235)}for(let i=0;i<14;i++){const a=i*TAU/14,c=a+TAU/14;bar(.085*cos(a),.085*sin(a),.085*cos(c),.085*sin(c),.011,dark,.0235)}}
  if(kind===2){for(const k of [-3,-2,-1,0,1,2,3]){const x=k*.068,e=sqrt(max(0,.0625-x*x));bar(x,-e,x,e,.012,k%2?lit:dark,.0235);bar(-e,x,e,x,.007,dark,.0245)}}
  for(const k of [-1,1])bar(k*.2-.03,.0,k*.2+.03,0,.016,'25393d',.0262);
  b.line(Array.from({length:8},(_,i)=>[s+.29*cos(2.3+i*.17),v+.29*sin(2.3+i*.17)]),.02,'b9c8c0',.0262,1)
 })
}
// White paint wears off in flakes, first where the wheels cross it.
function paintBar(P,l,w,wear,c=milk){
 const n=max(3,Math.ceil(l/.13)),edge=Array.from({length:n+1},()=>[rand()<wear?rand(.12,.5):rand(0,.07),rand()<wear?rand(.12,.5):rand(0,.07)]);
 for(let i=0;i<n;i++){
  if(rand()<wear*.22)continue;
  const a=edge[i],b=edge[i+1],x=l*i/n,X=l*(i+1)/n-(rand()<wear*.5?.02:0);
  quad(P(x,w*(a[0]-.5)),P(X,w*(b[0]-.5)),P(X,w*(.5-b[1])),P(x,w*(.5-a[1])),rand()<wear*.45?'c3cec4':c)
 }
}
function laneMarks(b,blocked){
 const {id,total,w}=b.r;
 if(id<=4)for(let s=.7;s<total-1.2;s+=2.35)if(!blocked(s-.2,s+1.35))paintBar((x,v)=>b.p([s+x,v],.0128),1.15,.095,rand(.15,.7));
 // Edge lines on the two widest streets.
 if(id<2)for(const k of [-1,1])for(let s=.4;s<total-1.5;s+=1.3)if(!blocked(s-.1,s+1.3)&&rand()<.8)paintBar((x,v)=>b.p([s+x,k*(w-.17)+v],.0128),1.24,.05,rand(.3,.9),'b9c7be')
}
function zebraPaint(){
 for(const [x,z] of zebras)for(const k of [-1,1]){
  const near=roadsNear(surface(x,z+k*2.92)),h=max(...near.filter(s=>abs(ribbonGap(surface(x,z+k*2.92),[s]).g)<s.w+.1).map(s=>s.h),.126);
  for(let j=-4;j<=4;j++){
   const u=x+j*.3;if(ribbonGap(surface(u,z+k*2.92),near).g>-.13)continue;
   paintBar((l,v)=>surface(u+v,z+k*2.92-.47+l,h+.0128),.94,.17,rand(.04,.3))
  }
 }
 finish()
}
// Yellow and black rubber humps by the schools and yards.
function speedHump(b,s){
 const w=b.r.w-.06,n=8,prof=[[-.23,0],[-.16,.034],[-.06,.052],[.06,.052],[.16,.034],[.23,0]];
 for(let i=0;i<n;i++){
  const v0=-w+2*w*i/n,v1=v0+2*w/n-.012,c=i%2?'f2b93a':'33474c';
  for(let j=0;j<5;j++){const [a,h]=prof[j],[e,g]=prof[j+1];quad(b.p([s+a,v0],.012+h),b.p([s+e,v0],.012+g),b.p([s+e,v1],.012+g),b.p([s+a,v1],.012+h),tint(c,j===0?1.08:j===4?.82:1))}
  detail(()=>{for(const k of [-.11,.11])b.fill(Array.from({length:6},(_,j)=>[s+k+.02*cos(j*1.05),(v0+v1)/2+.02*sin(j*1.05)]),'8fa09c',.062-abs(k)*.08)})
 }
}
// Pavement chalk: hopscotch, a sun, a house, flowers and a heart.
const chalkDigits=[,'4 0 4 9','1 2 4 0 7 2 6 4 1 9 7 9','1 1 7 1 4 4 7 6 5 9 1 8','2 0 1 5 7 5 5 0 5 9','7 0 2 0 1 4 6 4 6 8 1 9','6 0 2 4 1 8 5 9 7 6 2 5','1 0 7 0 3 9','4 4 1 2 4 0 7 2 4 4 1 7 4 9 7 7 4 4','6 4 2 4 2 1 6 0 6 4 4 9'];
function chalk(b,s,v,turn=1){
 const tone=['f6f3ea','f4b4c0','f7dd84','a7dbee','bfe3a4'],q=(x,z)=>[s+x*turn,v+z*turn];
 const draw=(pts,c=tone[0],w=.024)=>b.line(b.soften(pts.map(e=>q(e[0]+rand(-.008,.008),e[1]+rand(-.008,.008))),3),w,c,.0135,.35,.5);
 const straight=(pts,c,w=.024)=>{for(let i=1;i<pts.length;i++)b.line([pts[i-1],[(pts[i-1][0]+pts[i][0])/2+rand(-.006,.006),(pts[i-1][1]+pts[i][1])/2+rand(-.006,.006)],pts[i]].map(e=>q(...e)),w,c||tone[0],.0135,.25,.5)};
 const u=.31;let n=1,x=-1.5;
 const digit=(d,cx,cz)=>{const f=chalkDigits[d].split(' ').map(Number),pts=[];for(let i=0;i<f.length;i+=2)pts.push([cx+(4.5-f[i+1])*.021,cz+(f[i]-4)*.021]);straight(pts,tone[1+d%4],.02)};
 for(const pair of [0,0,0,1,0,1,0]){
  for(const k of pair?[-.5,.5]:[0]){
   straight([[x,(k-.5)*u],[x+u,(k-.5)*u],[x+u,(k+.5)*u],[x,(k+.5)*u],[x,(k-.5)*u]],tone[0]);
   if(n<10)digit(n++,x+u/2,k*u)
  }
  x+=u
 }
 draw(Array.from({length:9},(_,i)=>[x+.27*sin(i*PI/8),-.31+.62*i/8]));
 // The rest of the drawing keeps to one side of the squares.
 const Z=-.78;
 draw(Array.from({length:13},(_,i)=>[-1.05+.13*cos(i*TAU/12),Z+.13*sin(i*TAU/12)]),tone[2],.03);
 for(let i=0;i<9;i++)straight([.19,.29].map(r=>[-1.05+r*cos(i*TAU/9),Z+r*sin(i*TAU/9)]),tone[2]);
 straight([[-.3,Z-.17],[-.3,Z+.19],[.06,Z+.19],[.06,Z-.17],[-.3,Z-.17]],tone[3]);straight([[.04,Z-.23],[.3,Z+.01],[.04,Z+.25]],tone[1],.03);
 for(const [a,c] of [[.62,1],[.98,4]]){for(let i=0;i<5;i++)draw(Array.from({length:7},(_,j)=>[a+.09*cos(i*1.257)+.055*cos(j*1.05),Z+.09*sin(i*1.257)+.055*sin(j*1.05)]),tone[c]);straight([[a-.12,Z],[a-.34,Z+.03]],tone[4])}
 draw([[.95,.45],[1.08,.33],[1.17,.42],[1.08,.52],[1.17,.62],[1.08,.72],[.95,.6],[.82,.52],[.95,.45]].map(e=>[e[0]-.2,e[1]+.22]),tone[1],.03)
}
// What gathers by the kerb in June: poplar fluff, leaves, weeds in the joints.
function gutter(b,blocked){
 const {total,w,name,id}=b.r;
 for(const k of [-1,1])for(let s=rand(.4,2);s<total-.6;s+=rand(.8,2.7)){
  if(blocked(s-.5,s+.5))continue;
  const what=rand();
  detail(()=>{
   if(what<.34)for(let i=0;i<3;i++)b.fill(b.blob(s+rand(-.36,.36),k*(w-rand(.03,.11)),rand(.05,.15),rand(.015,.035),.3,10).ring(),pick(['d9dfd2','cfd8cc','e2e5d9']),.017+i*.003);
   else if(what<.6)for(let i=0;i<5;i++)fallen(b,s+rand(-.4,.4),k*(w-rand(.05,.34)));
   else if(what<(name?.72:.9)){
    const q=b.p([s,k*(w-.035)],0),x=R*atan2(q[0],q[1]),z=R*Math.asin(q[2]/len(q));
    place(x,z,()=>{for(let i=0;i<2;i++)tuft(rand(-.09,.09),b.r.h,rand(-.05,.05),rand(.1,.23))})
   }else b.line(b.soften(fissure(b,s,k*(w-.03),-k*rand(.5,1.4),rand(.2,.5))),.022,tar.crack,.0142,1)
  })
 }
}
function asphaltArt(){
 const save=seed;seed=48671;
 const big=new Set(['14@20','9@29','12@33','41@52','26@30','31@20','16@12','32@40']);
 const fixed={3:[[14.5,'hump'],[58,'big']],16:[[9,'hump'],[25,'chalk']],39:[[9.5,'chalk']],22:[[13,'chalk'],[26,'big']],14:[[13,'big'],[33,'hump']],12:[[45,'chalk'],[56,'big']],10:[[66,'big']],
  9:[[16,'big'],[39,'puddle']],21:[[10,'puddle']],28:[[14,'chalk']],41:[[30,'big'],[61,'big']],26:[[28,'big']],31:[[18,'big']],37:[[22,'puddle']],1:[[40,'puddle'],[128,'puddle']],0:[[31,'puddle'],[118,'puddle']],4:[[63,'puddle']],24:[[29,'big'],[52,'puddle']],2:[[24,'puddle']]};
 // Main streets are patched, side streets are broken, the edge of town is worst.
 const mix=[
  'patch patch patch trench sealed sealed crack crack crack net cover cover grate oil skid puddle bump pothole',
  'patch patch trench sealed crack crack crack net net cover grate oil puddle puddle bump pothole potholes sand',
  'patch trench crack crack crack net net net cover puddle puddle bump bump pothole pothole potholes potholes sand sand oil'
 ].map(t=>t.split(' '));
 const extent={crack:1.45,net:1.35,sealed:1.45,patch:1.3,trench:.62,pothole:.8,potholes:1.15,puddle:1.25,oil:.7,skid:1.7,cover:.62,grate:.75,bump:.95,sand:1.2,hump:.4,chalk:1.95,big:2.05};
 zebraPaint();
 for(const r of roadNet){
  const b=streetPen(r),bar=[],level=[0,1,3,4,2].includes(r.id)?0:r.name?1:2;
  // Leave out the crossings, the open trench and the river spans.
  for(let i=0;i<r.list.length;i++){
   const q=r.list[i],near=roadsNear(r.axis[i],r.id);
   const zebra=zebraSpots.some(z=>len(sub(z,r.axis[i]))<1.1),joint=near.length&&ribbonGap(r.axis[i],near).g<.62;
   if(zebra||joint||q.x>46.8&&q.x<57||abs(q.x)<5.9&&abs(q.z-worksZ)<2.2)bar.push(q.dist)
  }
  const blocked=(a,e)=>a<.25||e>r.total-.25||bar.some(d=>d>a-.45&&d<e+.45);
  laneMarks(b,blocked);
  // Large quiet shifts of tone and the polish of the wheels.
  let y=0;
  for(let s=rand(.8,2);s<r.total-.8;s+=rand(1.7,3.1)){y++;const rs=rand(.5,1.05);if(!blocked(s-rs,s+rs))b.fill(b.blob(s,rand(-.5,.5)*r.w,rs,rand(.22,.5)*r.w,.26,18).ring(),tar.tone[y%2],y%2?.0062:.0082)}
  for(const v of level<2?[-.74,-.3,.3,.74]:[-.42,.42])for(let s=rand(.5,3);s<r.total-2;){
   const l=rand(2.2,5.5);if(!blocked(s,s+l))b.line(Array.from({length:Math.ceil(l/.5)+1},(_,i,)=>[s+l*i/Math.ceil(l/.5),v*r.w+.03*sin(i*1.3+s)]),.15,'7c9795',.0098,.75,.2);
   s+=l+rand(.7,3)
  }
  const taken=[];
  for(const [s,kind] of fixed[r.id]||[]){
   const e=extent[kind];let at=s;for(let k=0;k<40&&blocked(at-e,at+e);k++)at=s+(k%2?-1:1)*k*.3;
   if(blocked(at-e,at+e))continue;
   taken.push([at-e,at+e]);roadArt[kind]=(roadArt[kind]||0)+1;
   if(kind==='hump')speedHump(b,at);else if(kind==='chalk')chalk(b,at,.18,r.id%2?1:-1);
   else roadMarks.puddle(b,at,pick([-1,1])*r.w*.5,kind==='big')
  }
  let side=1,before='';
  for(let s=rand(.6,1.8);s<r.total-.5;){
   let kind=pick(mix[level]);if(kind===before)kind=pick(mix[level]);
   const e=extent[kind],c=s+e;
   if(blocked(s,s+2*e)||taken.some(t=>t[0]<s+2*e&&t[1]>s)){s+=.5;continue}
   side=-side;before=kind;roadArt[kind]=(roadArt[kind]||0)+1;
   roadMarks[kind](b,c,side*r.w*rand(.28,.56),level>0);
   s+=2*e+rand(level?.1:.4,level?1.2:2)
  }
  // Inside a junction draw once, on the street that lies on top.
  for(let i=2;i<r.list.length-2;i++){
   const near=roadsNear(r.axis[i],r.id);if(!near.length)continue;const q=ribbonGap(r.axis[i],near);
   if(q.g>-.55||q.h>r.h||q.h===r.h&&q.id<r.id||zebraSpots.some(z=>len(sub(z,r.axis[i]))<1.9)||abs(r.list[i].x-52)<6)continue;
   const kind=pick(['patch','crack','cover','net','sealed','cover']);roadArt[kind]=(roadArt[kind]||0)+1;
   roadMarks[kind](b,r.list[i].dist,pick([-1,1])*r.w*.35,false);i+=9
  }
  gutter(b,blocked);finish()
 }
 seed=save
}
