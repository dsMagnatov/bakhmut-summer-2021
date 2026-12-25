// The town after dark: a map of all lamps, halos, garlands, a night sky and
// what the neighbours say when the street lights come on.
const dusk={level:0,want:0,map:null,ready:false,work:null,sparks:[],lamps:[],
 beamAt:new Float32Array(12).fill(.001),beamTo:new Float32Array(12).fill(1),beamTint:new Float32Array(9),glow:null};
const lampW=768,lampH=768;
// ---- One map for all standing lights ---------------------------------------
// The globe is unfolded like an octahedron, the shader does the same without a
// single sine. Walls stop the light, so a lamp in front of a house leaves the
// yard behind it dark.
function unfold(n){
 const s=abs(n[0])+abs(n[1])+abs(n[2]),x=n[0]/s,z=n[2]/s;
 return n[1]>=0?[x,z]:[(1-abs(z))*(n[0]<0?-1:1),(1-abs(x))*(n[2]<0?-1:1)]
}
function refold(x,z){const y=1-abs(x)-abs(z);return unit(y>=0?[x,y,z]:[(1-abs(z))*(x<0?-1:1),y,(1-abs(x))*(z<0?-1:1)])}
// The page has four loose corners on the far side of the globe.
const flap=n=>n[1]>=0?0:1+(n[0]<0?1:0)+(n[2]<0?2:0);
function lampTexel(n){const [x,z]=unfold(n);return min(lampH-1,floor((z*.5+.5)*lampH))*lampW+min(lampW-1,floor((x*.5+.5)*lampW))}
function gatherLamps(){
 const out=[];
 for(const p of glows){
  if(len(p)<R)continue;const near=out.find(q=>len(sub(q.p,p))<1.1);
  if(near){near.sum=add(near.sum,p);near.n++;near.p=mul(near.sum,1/near.n)}else out.push({p,sum:p,n:1,c:[1,.79,.44],r:5.6,k:1,post:true})
 }
 // Shop letters and lit fronts spill on the pavement in their own colour.
 for(const o of lettering){
  if(!o.glow||len(o.at)>R+6.4)continue;const t=rgb(o.tone),m=max(...t,.01),p=add(o.at,o.n,.8);
  if(out.some(q=>q.sign&&len(sub(q.p,p))<1.7))continue;out.push({p,c:[.62+.38*t[0]/m,.5+.36*t[1]/m,.34+.42*t[2]/m],r:3.7,k:.72,sign:true})
 }
 out.push({p:surface(0,1.95,1.2),c:[.42,.86,1],r:5.2,k:1.05},{p:surface(wheelX,-10.6,hill.h+3),c:[1,.62,.5],r:7.5,k:.8});
 return out
}
function* bakeLamps(){
 const F=new Float32Array(lampW*lampH*3),tall=blockers.filter(b=>b.h>2.2);
 for(const L of dusk.lamps){
  const n=unit(L.p),a=L.r/R,e=unit([n[1],-n[0],0]),s=cross(e,n),boxes=[],parts=new Map();
  for(const b of tall)if(dot(b.n,n)>cos(a+.16)){
   const q=[dot(b.right,e),dot(b.right,s)],w=[dot(b.back,e),dot(b.back,s)],x=dot(b.n,e)*R,z=dot(b.n,s)*R,o=[-(x*q[0]+z*q[1]),-(x*w[0]+z*w[1])];
   if(abs(o[0])<b.w&&abs(o[1])<b.d)continue;boxes.push({q,w,x,z,o,W:b.w-.04,D:b.d-.04})
  }
  // Where the round spot of this lamp lands on the unfolded page.
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   const q=unit(add(add(n,e,i/6*a*1.04),s,j/6*a*1.04)),[x,z]=unfold(q),k=flap(q),p=parts.get(k);
   if(p){p[0]=min(p[0],x);p[1]=max(p[1],x);p[2]=min(p[2],z);p[3]=max(p[3],z)}else parts.set(k,[x,x,z,z])
  }
  const pad=.012,cell=(v,size)=>clamp(floor((v*.5+.5)*size),0,size-1);
  for(const [part,[x0,x1,z0,z1]] of parts)for(let j=cell(z0-pad,lampH);j<=cell(z1+pad,lampH);j++)for(let i=cell(x0-pad,lampW);i<=cell(x1+pad,lampW);i++){
   const g=refold((i+.5)/lampW*2-1,(j+.5)/lampH*2-1);if(flap(g)!==part)continue;
   const u=dot(g,e)*R,v=dot(g,s)*R,d2=(u*u+v*v)/(L.r*L.r);
   if(d2>=1||dot(g,n)<.5)continue;let k=(1-d2)*(1-d2)*L.k,dark=false;
   for(const b of boxes){
    // Does the straight way from the lamp to this spot cross the house?
    const X=(u-b.x)*b.q[0]+(v-b.z)*b.q[1]-b.o[0],Z=(u-b.x)*b.w[0]+(v-b.z)*b.w[1]-b.o[1];
    let t0=0,t1=1;const tx1=(-b.W-b.o[0])/(X||1e-9),tx2=(b.W-b.o[0])/(X||1e-9),tz1=(-b.D-b.o[1])/(Z||1e-9),tz2=(b.D-b.o[1])/(Z||1e-9);
    t0=max(t0,min(tx1,tx2),min(tz1,tz2));t1=min(t1,max(tx1,tx2),max(tz1,tz2));if(t0<t1){dark=true;break}
   }
   if(dark)continue;const q=(j*lampW+i)*3;F[q]+=L.c[0]*k;F[q+1]+=L.c[1]*k;F[q+2]+=L.c[2]*k
  }
  yield
 }
 const out=new Uint8Array(lampW*lampH*4);
 for(let j=0;j<lampH;j++){for(let i=0;i<lampW;i++){const q=j*lampW+i;for(let k=0;k<3;k++)out[q*4+k]=min(255,F[q*3+k]*255);out[q*4+3]=255}if(j%32===31)yield}
 return out
}
function lampTexture(w,h,data){
 gl.activeTexture(gl.TEXTURE3);if(!dusk.map)dusk.map=gl.createTexture();gl.bindTexture(tex,dusk.map);gl.texImage2D(tex,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,k,gl.LINEAR);gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
}
function blankLamps(){lampTexture(1,1,new Uint8Array([0,0,0,255]))}
// ---- Halos -----------------------------------------------------------------
const glowVS=`#version 300 es
layout(location=0) in vec4 at;
layout(location=1) in vec3 tint;
uniform vec3 eye,ex,ey,ez;
uniform vec4 lens;
uniform float clipping,size;
out vec2 q;out vec3 hue;
void main(){
 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;hue=tint;
 vec3 v=at.xyz-eye;v*=1.-min(.5,.35/length(v));
 float d=dot(v,ez);
 gl_Position=vec4(vec2(dot(v,ex)+q.x*at.w*size,dot(v,ey)+q.y*at.w*size)*lens.xy+lens.zw*d,(1.+.002*clipping)*d-(2.+.002*clipping)*clipping,d);
 if(d<.2)gl_Position=vec4(2.,2.,2.,1.);
}`,glowFS=`#version 300 es
precision highp float;
in vec2 q;in vec3 hue;
uniform float night;
layout(location=0) out vec4 c;
layout(location=1) out vec4 facet;
void main(){
 float r=length(q);if(r>1.)discard;
 c=vec4(hue*night*(.44*pow(1.-r,2.4)+.13*smoothstep(.45,.41,r)+.10*smoothstep(.74,.70,r)),0.);facet=vec4(0);
}`;
const mostSparks=260;
function drawGlows(cam,clip){
 if(!dusk.ready)return;
 if(!dusk.glow){
  const make=(rows,usage)=>{const vao=gl.createVertexArray(),store=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,store);gl.bufferData(gl.ARRAY_BUFFER,rows,usage);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,28,0);gl.vertexAttribDivisor(0,1);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,16);gl.vertexAttribDivisor(1,1);return {vao,store}};
  const posts=dusk.lamps.filter(l=>l.post);dusk.glow={p:program(glowVS,glowFS),n:posts.length,still:make(new Float32Array(posts.flatMap(l=>[...l.p,1.55,...l.c])),gl.STATIC_DRAW),live:make(mostSparks*28,gl.DYNAMIC_DRAW),rows:new Float32Array(mostSparks*7)}
 }
 const g=dusk.glow,p=g.p;gl.useProgram(p.p);
 for(const k of ['eye','ex','ey','ez'])gl.uniform3fv(p[k],cam[k]);gl.uniform4fv(p.lens,cam.lens);gl.uniform1f(p.clipping,clip);gl.uniform1f(p.night,dusk.level);gl.uniform1f(p.size,quality.rich?1:.72);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 gl.bindVertexArray(g.still.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,g.n);
 let n=0;for(const s of dusk.sparks){if(n>=mostSparks)break;const q=s(time);if(q){g.rows.set(q,n*7);n++}}
 if(n){gl.bindVertexArray(g.live.vao);gl.bindBuffer(gl.ARRAY_BUFFER,g.live.store);gl.bufferSubData(gl.ARRAY_BUFFER,0,g.rows.subarray(0,n*7));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)
}
// A small light with a place of its own in some moving frame.
function spark(pose,p,c,r=.3,{twinkle=0,phase=0,reach=30,shine=1}={}){
 const t=rgb(c);dusk.sparks.push(time=>{
  const m=pose&&pose();if(pose&&!m)return null;const q=m?transform(m,p):p;if(cam.walk>.6&&len(sub(q,cam.eye))>reach)return null;
  const k=shine*(twinkle?.55+.45*sin(time*twinkle+phase):1);return [...q,r,t[0]*k,t[1]*k,t[2]*k]})
}
function beam(slot,at,to,reach,cone,c,k){dusk.beamAt.set([...at,reach],slot*4);dusk.beamTo.set([...to,cone],slot*4);dusk.beamTint.set(c.map(v=>v*k),slot*3)}
// ---- What people hang up ---------------------------------------------------
const bulbs=['ffd15c','ff6b5e','6fd0ff','8fe07a','ff9ad0'];
const nightlife=(()=>{
 const {someone,scene,herd,own,facing,chat,on}=scenes.kit,sides=[-1,1];let watch=null,party=null;
 function festoon(h,a,b,sag,step=.42,warm=false){
  const n=max(4,Math.round(len(sub(b,a))/step)),up=unit(add(a,b)),at=t=>add(lerp(a,b,t),up,-sag*4*t*(1-t));
  for(let i=0;i<n;i++){rod(at(i/n),at((i+1)/n),.008,'33433f',3,.008,false);if(i){const q=add(at(i/n),up,-.07),c=warm?'ffd98a':bulbs[i%5];orb(...q,.042,.052,.042,shining(c),5,3);if(i%2)spark(null,q,c,.3,{twinkle:warm?0:1.3+.3*(i%4),phase:i*1.9,reach:24,shine:.8})}}
 }
 // Between street lamps that stand close to each other.
 function garlands(){
  const posts=dusk.lamps.filter(l=>l.post&&len(l.p)-R<7),used=new Set();
  for(const [x,z,most,warm] of [[parkX,3,3,0],[flowerX,-27,3,1],[marketX,3,2,0],[wineryX,3,2,1],[stationX+3,3,2,1],[46,2,2,0],[laneX,-6,2,1],[yardX,7,2,0]]){
   const c=normal(x,z),near=posts.filter(p=>len(sub(unit(p.p),c))*R<13),pairs=[];
   for(const [i,a] of near.entries())for(const b of near.slice(i+1)){const d=len(sub(a.p,b.p));if(d>3&&d<11&&!blockers.some(q=>q.h>2.6&&crosses(a.p,b.p,q)))pairs.push([d+.4*len(sub(unit(add(a.p,b.p)),c))*R,a,b])}
   pairs.sort((a,b)=>a[0]-b[0]);
   for(const [,a,b] of pairs.slice(0,most)){
    const key=[a,b].map(p=>posts.indexOf(p)).join();if(used.has(key))continue;used.add(key);
    const low=p=>add(p.p,unit(p.p),-.42),mid=unit(add(a.p,b.p)),h=herd(()=>mid,30);festoon(h,low(a),low(b),.42,.46,!!warm);own(h,()=>I);
    dusk.lamps.push({p:mul(mid,R+2.6),c:warm?[1,.8,.46]:[1,.66,.62],r:3.6,k:.62})
   }
  }
 }
 const crosses=(a,b,q)=>{for(let i=1;i<8;i++){const v=sub(unit(lerp(a,b,i/8)),q.n);if(dot(unit(a),q.n)>.9&&abs(dot(v,q.right))*R<q.w+.2&&abs(dot(v,q.back))*R<q.d+.2)return true}return false};
 // A paraffin lamp on the ground for every company without a street light.
 function campLamps(){
  const roaming=new Set(streetlife.routes.map(w=>w.cast));let n=0;
  for(const s of scenes.list){
   if(['diver','newyear','watch'].includes(s.id)||roaming.has(s.cast))continue;const c=s.n();
   if(dusk.lamps.some(l=>len(sub(unit(l.p),c))*R<4&&l.k>.7&&!blockers.some(q=>q.h>2.2&&crosses(mul(c,R),l.p,q))))continue;
   let best=null,far=0;
   for(let i=0;i<16;i++)for(const d of [1.15,1.6]){
    const q=unit(add(c,add(mul(onPlane(X,c),cos(i*PI/8)),mul(cross(onPlane(X,c),c),sin(i*PI/8))),d/R)),x=R*atan2(q[0],q[1]),z=R*Math.asin(q[2]);
    if(len(sub(q,resolve(q)))*R>.01||waterAt(x,z,.2))continue;const gap=min(...s.cast.map(p=>len(sub(p.n,q))*R));if(gap>far&&gap<2.6){far=gap;best=[x,z,q]}
   }
   if(!best||far<.45)continue;const [x,z,q]=best,h=herd(()=>q,26),m=on(x,z,n,0),up=walker.support(q);n++;
   cyl(0,.035,0,.085,.07,'3f5a52',9);cyl(0,.075,0,.06,.02,'2f4640',9);cyl(0,.17,0,.052,.17,shining('ffd98a'),9,.06);orb(0,.17,0,.02,.05,.02,shining('fffbe0'),5,3);cyl(0,.28,0,.066,.05,'3f5a52',9,.03);
   for(const s of sides)rod([s*.075,.06,0],[s*.07,.28,0],.007,'3f5a52',4);for(let i=0;i<6;i++){const a=t=>[.075*cos(t*PI/6),.28+.11*sin(t*PI/6),0];rod(a(i),a(i+1),.006,'3f5a52',3,.006,false)}own(h,()=>m);
   spark(null,mul(q,R+up+.18),'ffcf7a',.62,{twinkle:5+n%3,phase:n,reach:40});dusk.lamps.push({p:mul(q,R+up+1.1),c:[1,.74,.40],r:4.5,k:.95,camp:s.id})
  }
 }
 // ---- New Year in July
 function newYear(){
  const goal=normal(7,24.6),best=balconies.map(b=>{const p=b.m.slice(12,15),h=len(p)-R;return {b,p,h,d:len(sub(unit(p),goal))*R}}).filter(o=>o.h>2.3&&o.h<4.4&&o.b.kind!=='glass'&&o.b.w>1.3&&o.b.load>=.76&&[1.9,2.6,3.6,4.8].every(k=>{const n=unit(add(o.p,o.b.m.slice(8,11),k));return len(sub(n,resolve(n)))*R<.02&&!grove.some(t=>!t.gone&&len(sub(t.n,n))*R<1.3)})).sort((a,b)=>a.d-b.d)[0];
  if(!best)return;const {m,w}=best.b,out=m.slice(8,11),D=.86,n=unit(best.p),h=herd(()=>n,30);party=best;
  object(m,()=>{
   // Bulbs in waves along the rail, tinsel, a sign, a tree and a snowman of cotton wool.
   let k=0;const bulb=(x,y,z,r=.036)=>{const c=bulbs[k++%5];orb(x,y,z,r,r*1.2,r,shining(c),5,3);if(k%2)spark(null,transform(m,[x,y,z]),c,.27,{twinkle:2+.4*(k%5),phase:k*1.3,reach:26,shine:.85})};
   for(let i=0;i<=16;i++){const x=-w/2+w*i/16;bulb(x,1.0-.13*abs(sin(i*PI/4)),D+.06);if(i)rod([x-w/16,1.0-.13*abs(sin((i-1)*PI/4)),D+.055],[x,1.0-.13*abs(sin(i*PI/4)),D+.055],.006,'2f6f4e',3,.006,false)}
   for(const s of sides)for(let i=1;i<5;i++)bulb(s*(w/2+.03),1.0-.1*(i%2),D*i/5);
   for(let i=0;i<8;i++){const x=-w/2+w*(i+.5)/8;tri([x-w/16,.98,D+.045],[x+w/16,.98,D+.045],[x,.82,D+.05],i%2?'e2574c':'f7d774')}
   box(0,.5,D+.06,min(w-.1,1.62),.36,.03,'c8372f');unlisted(()=>write('З НОВИМ РОКОМ!',0,.5,D+.078,.135,shining('fff3c4'),{gap:8,always:true}));
   for(const s of sides)object(local(s*(w/2-.02),0,.02,0,0,0),()=>{for(let i=0;i<7;i++)bulb(0,.2+i*.3,0)});
   object(local(-w/2+.32,0,.42),()=>{cyl(0,.09,0,.1,.18,'c9573f',8,.12);rod([0,.18,0],[0,.4,0],.03,'7a5236',5);for(const [y,r] of [[.32,.3],[.58,.24],[.82,.17]])rod([0,y,0],[0,y+.36,0],r,'2f7d55',9,.02);for(let i=0;i<14;i++){const y=.4+i*.05,r=.27-.017*i;bulb(r*cos(i*2.4),y,r*sin(i*2.4),.026)}const star=i=>[.09*(i%2?.42:1)*sin(i*PI/5),1.25+.09*(i%2?.42:1)*cos(i*PI/5),0];for(let i=0;i<10;i++)tri([0,1.25,.02],star(i),star(i+1),shining('ffe36b'))});
   object(local(w/2-.26,0,.5),()=>{orb(0,.17,0,.17,.17,.17,'fbfbf6',9,6);orb(0,.42,0,.12,.12,.12,'fbfbf6',9,6);for(const s of sides)orb(s*.04,.45,.1,.013,.013,.01,ink,4,3);rod([0,.42,.11],[0,.415,.2],.018,'ee8a34',5,.004);cyl(0,.55,0,.08,.05,'c8372f',8);cyl(0,.6,0,.05,.08,'c8372f',8)})
  });own(h,()=>I);
  dusk.lamps.push({p:add(best.p,out,D+1.1),c:[1,.72,.6],r:4.4,k:.85});
  const spot=add(add(best.p,out,.44),n,0),q=unit(spot),x=R*atan2(q[0],q[1]),z=R*Math.asin(q[2]),east=[cos(x/R),-sin(x/R),0],south=cross(east,q),yaw=atan2(-dot(out,east),-dot(out,south));
  const p=someone('Пан Валентин',x,z,yaw,.92,{build:2,style:3,hair:'d5d2cb',beard:3,hat:3,cap:'c8372f',top:1,upper:'ffffff',accent:'c8372f',legs:2,lower:'3f7f5a',shoe:2,carry:2,face:2},{still:true,
   props:bind=>{const f='fbfbf6';for(let i=0;i<12;i++)orb(.155*cos(i*PI/6),.145,.012+.16*sin(i*PI/6),.045,.04,.045,f,5,3);orb(0,.39,.02,.055,.055,.055,f,6,4);bind('head');rod([0,-.09,0],[0,.09,0],.012,'d9b25a',5);for(let i=0;i<7;i++)rod([0,.09,0],[.07*cos(i*.9),.2,.07*sin(i*.9)],.004,shining('fff0a0'),3,.004,false);bind('sparkler')},
   act:c=>{const h=1.01,a=c.p.saying,w=local(.3,h+.36+.05*sin(3*c.t),-.24);c.part('sparkler',w);return {pitch:-.05,look:-.18*a+.02,glance:.35*sin(.5*c.t),grip:{1:w.slice(12,15),...chat(c,h,-1)}}}});
  p.lift=len(spot)-R-p.floor;spark(()=>p.joints.sparkler,[0,.2,0],'fff0a0',.42,{twinkle:17,reach:26});
  scene({id:'newyear',cast:[p],n:()=>unit(add(best.p,out,2.3)),r:5.2,rest:6,scripts:[['Гірлянду не знімаю. Пів року минуло, ще пів, і вона знову вчасно.'],['Ялинка штучна. Настрій справжній.'],['Сусіди спершу сміялися. Тепер звіряють за мною грудень.'],['Сніговик з вати. Це єдиний у місті, хто не скаржиться на спеку.']].map(([l])=>[[0,l]]),
   night:['Оце мій час. Удень гірлянда просто дріт.','Загадуй бажання. Черги нема, я тут один на весь липень.','Куранти поставив на опівніч. Щоночі зустрічаю, і щоночі вдалося.'].map(l=>[[0,l]])})
 }
 // ---- The night watchman, only after dark
 function watchman(){
  const [x,z]=[.1,24.2],p=someone('Сторож Семен',x,z,0,.93,{build:2,style:9,hair:'b9b5ae',beard:2,hat:1,cap:'4a5648',top:4,upper:'55624a',accent:'c9b98a',legs:1,lower:'3f4640',boots:1,shoe:3,carry:2},{hidden:true,yaw0:0,
   props:bind=>{rod([0,0,.08],[0,0,-.1],.024,'2b3338',8);rod([0,0,-.1],[0,0,-.15],.03,'2b3338',9,.042);turned(0,0,-.15,-1,[[.04,0],[0,.004,shining('fff6d0')]],9);bind('torch')},
   act:c=>{const h=1.01,a=c.p.saying,m=local(.2,h+.1,-.36,-.16+.05*sin(.9*c.t),.5*sin(.6*c.t)*(1-a));c.part('torch',m);return {pitch:-.07,look:-.03,glance:.45*sin(.6*c.t)*(1-a),grip:{1:transform(m,[0,0,.05]),...chat(c,h,-1)}}}});
  watch=p;
  scene({id:'watch',cast:[p],r:4.6,rest:6,only:'night',step:()=>{const turn=len(sub(player.n,p.n))*R<5&&mode?0:.7*sin(.17*p.t);if(!turn&&mode){const v=sub(player.n,p.n),e=[cos(x/R),-sin(x/R),0];p.yaw+=angle(atan2(-dot(v,e),-dot(v,cross(e,p.n)))-p.yaw)*.06}else p.yaw+=.006;p.forward=rot(onPlane(mul(Z,-1),p.n),p.n,p.yaw)},
   scripts:['Хто йде? А, свій. Тут усі свої, а я питаю для порядку.','Стережу тишу. Досі не вкрали.','Ліхтарик світить на десять кроків. Далі довіряю.','За двадцять років украли одну лопату. І ту вранці повернули: незручна.'].map(l=>[[0,l]])});
  spark(()=>dusk.level>.4&&p.joints.torch,[0,0,-.18],'fff3cc',.34,{reach:26})
 }
 // ---- Everything that shines and moves
 function movingLights(){
  const wheel=()=>combined(at(wheelX,-10.6,.1),local(0,7,0,0,0,wheelTurn));
  for(let j=0;j<48;j++){const a=j*TAU/48,c=['ffcf4a','ff6f5f','7fdcd0'][j%3];dusk.sparks.push(t=>{const m=wheel(),q=transform(m,[5.76*cos(a),5.76*sin(a),0]),k=.7+1.1*max(0,sin(j*TAU/12-t*2.6)),v=rgb(c);return [...q,cam.walk>.5?.72:1.5,v[0]*k,v[1]*k,v[2]*k]})}
  spark(wheel,[0,0,.8],'ffd77a',1.2,{reach:80});spark(wheel,[0,0,-.8],'ffd77a',1.2,{reach:80});
  const trolley=()=>trolleyPose(trolleyDistance);
  for(const s of sides){spark(trolley,[3.3,.64,s*.47],'fff2cf',.62,{reach:60});spark(trolley,[-3.27,.7,s*.5],'ff4a3a',.34,{reach:40})}
  // Fireflies over the grass by the water and in the park.
  for(let i=0;i<16;i++)dusk.sparks.push(t=>{
   if(cam.walk<.9)return null;const a=i*2.4+.13*t*(i%2?1:-1),d=1.6+.45*(i%7),n=unit(add(player.n,add(mul(X,cos(a)),mul(Z,sin(a))),d/R)),x=R*atan2(n[0],n[1]),z=R*Math.asin(n[2]);
   if(!waterAt(x,z,5)&&hillAt(x,z)<1&&abs(z)<41)return null;const k=max(0,sin(1.7*t+i*2.1))**3*.8;return k<.03?null:[...mul(n,R+.5+.5*sin(.7*t+i)+hillAt(x,z)),.17,.75*k,1*k,.35*k]});
 }
 // The torch of the hero, the headlights and the watchman's lamp.
 function beams(){
  const h=mul(player.n,R+player.floor+player.jump+1.05),d=unit(add(player.dir,player.n,-.16));beam(0,h,d,mode?7.5:.001,.80,[1,.95,.80],.72);
  const m=trolleyPose(trolleyDistance);beam(1,transform(m,[3.1,.75,0]),unit(add(m.slice(0,3),m.slice(4,7),-.09)),11,.86,[1,.92,.70],1.1);
  const j=watch&&!watch.hidden&&watch.joints.torch;if(j)beam(2,j.slice(12,15),mul(unit(j.slice(8,11)),-1),8,.90,[1,.95,.78],1);else beam(2,[0,0,0],Y,.001,1,[0,0,0],0)
 }
 function build(){dusk.lamps=gatherLamps();garlands();newYear();watchman();campLamps();movingLights()}
 return {build,beams,get watch(){return watch},get party(){return party}}
})();
// ---- Words for the night ----------------------------------------------------
const nightWords={
 reader:['Уночі газету не видно, зате всі новини добрі.'],flowers:['Троянди вночі пахнуть голосніше.'],basket:['Помідори виставлю на балкон. Хай на зірки подивляться.'],
 dog:['Рудий боїться темряви. Тому вигулює мене з ліхтарем.'],traveller:['Нічний потяг найкращий. Заснув тут, прокинувся, а там море.'],coffee:['Кава о цій порі? Ні, це какао. Кава вже спить.'],
 pigeons:['Сплять мої. Аристарх хропе, не лякайся.','Уночі вони просто птахи. А вдень характери.'],miner:['Ніч як ніч. Тільки стеля висока.','Каску вдень ношу з поваги. А вночі з ліхтариком, то вже з користю.'],
 kittens:['Ніч, а вони тільки прокинулися. Дякую, природо.','У темряві світяться десять очей. Ділю на два. Усі!'],stars:['Нарешті! Бачиш? Усі прийшли. Я ж казав.','Велика Ведмедиця на місці. Перевіряю щоночі, вона довірлива.'],
 melons:['Уночі кавун холодніший і чесніший.','Сплю тут, поруч. Вони без мене перестигають.'],ducks:['Нічне чергування. Качки перейшли, а я лишився про всяк випадок.'],
 runner:['Уночі бігти легше. Не видно, скільки лишилося.'],lover:['Вікно світиться. Значить, не спить. Значить, ще коло.'],sweeper:['Уночі сміття не видно. Але я знаю, що воно там.'],
 balloons:['На ніч я їх прив’язую. Щоб не снилися людям.'],stroller:['Друга ночі, ми гуляємо. Він вважає, що це він мене вкладає.'],courier:['Нічна доставка. Двері відчиняють пошепки.'],
 umbrella:['Парасолька від місяця. Теж сушить.'],student:['Уночі вчитися легше. Ніхто не бачить, що я сплю.'],gentleman:['Уночі місто моє. Удень ділюся.'],radio:['Нічний ефір. Диктор теж сам, я чую.'],
 mushrooms:['Кажуть, гриби вночі світяться. Іду питати, чого вони не сплять.'],marrows:['Поклала сусідам під двері. Вертаюся, а під моїми вже три.'],
 babusi:[[[0,'Дивись, у сьомій світло горить.'],[1,'То вона не спить.'],[2,'Або спить при світлі. Багата.'],[0,'А в нас чого горить?'],[2,'А в нас, щоб вона бачила.']]],
 friends:[[[1,'Бачиш вікна? Як кросворд.'],[0,'По горизонталі Петренки не сплять.'],[1,'А по вертикалі?'],[0,'Хто ніколи не вимикає світла, п’ять літер.'],[1,'Степан? Ні, шість.'],[0,'Надія. З третього поверху.']]],
 anglers:[[[0,'Уночі краще клює.'],[1,'Звідки знаєш?'],[0,'Не видно, що не клює.'],[1,'Мудро.'],[0,'А на полюванні зараз сови.'],[1,'І ми тут як дві сови. Тільки з термосом.']]],
 domino:[[[1,'Не видно ж нічого.'],[0,'Тому й граю чесно. Сам не бачу, що маю.'],[1,'А рахуємо як?'],[0,'По пам’яті.'],[1,'Тоді я виграв ще в суботу.']]],
 garage:[[[1,'Дядю Вово, ніч уже.'],[0,'Під машиною завжди ніч. Я звик.'],[1,'А ліхтарик?'],[0,'Світи лівіше. Ні, моє ліво.'],[1,'Ваше ліво там, де ноги?'],[0,'Там, де серце. Світи.']]],
 rail:[[[0,'Михаю, останній потяг пішов.'],[1,'То був передостанній.'],[0,'А останній?'],[1,'Останній завжди наш.'],[0,'Тоді грай тихіше. Місто спить.'],[1,'Я йому й граю.']]],
 wedding:[[[2,'Нічна зйомка! Моргаємо по черзі.'],[1,'Ми за цей час встигли посваритися й помиритися.'],[0,'Двічі.'],[2,'Чудово, видно характер!'],[1,'То характер чи спалах?'],[2,'У шлюбі це одне й те саме.']]],
 kvass:[[[2,'Ви ще працюєте?'],[0,'Квас не знає, що ніч.'],[1,'А я досі останній.'],[2,'Черги ж нема.'],[1,'Тим почесніше.']]],
 dance:[[[0,'Ліхтар світить, як тоді.'],[1,'Тоді не було ліхтаря.'],[0,'А що світило?'],[1,'Ти.'],[0,'…Сорок сім років мовчав.'],[1,'Беріг.']]],
 stop:[[[0,'Останній о котрій?'],[1,'Був о десятій.'],[0,'А ми чого стоїмо?'],[1,'Вечір гарний.'],[0,'Тоді й я чекатиму. На перший.']]],
 music:[[[1,'Уночі берете дорожче?'],[0,'Уночі беру тихіше.'],[1,'То заграйте щось під ліхтар.'],[0,'Під цей? Він блимає не в такт.'],[1,'Зате щиро.']]],
 phone:[[[0,'Світиться, як у космосі.'],[1,'Бабусю, зменш яскравість.'],[0,'Не хочу. Раптом хтось дзвонитиме, хай бачить, що я вдома.'],[1,'Ти на лавці.'],[0,'Отож. А думатиме, що вдома.']]],
 pit:[[[0,'Хлопці, темно!'],[1,'То ніч.'],[0,'Я вже думав, докопав.'],[2,'До чого?'],[0,'До Австралії. Там теж ніч?'],[1,'Там ранок. Копай, зігрієшся.']]],
 sofa:[[[0,'Льошо, ніч.'],[1,'Бачу.'],[0,'А диван є.'],[1,'І ковдра в рюкзаку.'],[0,'Оце й приїхали.'],[1,'Адресу запиши. Раптом сподобається.']]],
 cat:[[[0,'Барсику, ніч надворі.'],[1,'Мяу.'],[0,'Удома світло, сметана, серіал.'],[1,'Мр-р?'],[0,'Твоя серія. Та, де він гавкає й програє.'],[1,'Мяу!']]],
 bikes:[[[0,'Фари ввімкнули?'],[1,'У мене нема фари. У мене очі.'],[0,'Тоді я попереду, я з ліхтариком.'],[1,'Мама кличе вже третій раз.'],[0,'Третій іще не рахується.']]],
 chalk:[[[0,'Сонце намальоване, а темно.'],[1,'Бо жовта скінчилася.'],[0,'Тоді домалюй місяць.'],[1,'Він білий. Біла є.'],[0,'От і ніч готова.']]],
 tour:[[[0,'Нічна екскурсія: усе те саме, але загадковіше.'],[1,'А це що за силует?'],[0,'Дванадцяте століття! …Ні, смітник.'],[2,'Гарний смітник.'],[0,'Щире захоплення екскурсія враховує.']]],
 lemonade:[[[1,'Може, додому?'],[0,'Уночі ціна подвійна.'],[1,'А хто купить?'],[0,'Сови.'],[1,'У сов нема грошей.'],[0,'Тому й бізнес складний.']]],
 yoga:[[[0,'Поза «ніч». Лягаємо й дихаємо.'],[1,'Оце моє.'],[2,'Я вже пів години в ній.'],[0,'Гено, ви сидите.'],[2,'У душі лежу.']]],
 boat:[[[1,'Тату, нічого ж не видно.'],[0,'Капітан бачить серцем.'],[1,'Ти врізався в очерет.'],[0,'Серце задивилося на місяць.'],[1,'Моя черга. А ти світи ліхтариком.']]],
 lunch:[[[0,'Третя зміна, а котлета перша.'],[1,'Уночі вона вважається сніданком.'],[0,'А вдень?'],[1,'Удень спогадом.'],[0,'Глибоко, Михайловичу.']]],
 film:[[[1,'Останній сеанс був сумний.'],[0,'Вечірні всі такі. Удень той самий фільм веселіший.'],[1,'Бо світло?'],[0,'Бо є час виправити.'],[1,'…Ходімо пішки.']]],
 banner:[[[0,'Я нічого не бачу.'],[1,'Я теж.'],[0,'То як там, рівно?'],[1,'Уночі все рівно.'],[0,'Можна злазити?'],[1,'Зачекайте до ранку. Раптом ні.']]],
 goose:[[[0,'Борисе, ніч! Пошта зачинена!'],[1,'Га.'],[0,'Телеграма? Яка телеграма?'],[1,'Га-га-га.'],[0,'Гаразд, передам. Дослівно.']]]
};
function teachNight(){for(const s of scenes.list){const w=nightWords[s.id];if(w)s.night=typeof w[0]==='string'?w.map(l=>[[0,l]]):w}}
// ---- Day and night ----------------------------------------------------------
function setNight(on){
 if(softened())return;dusk.want=on?1:0;
 document.body.classList.toggle('night',!!on);$('#night').setAttribute('aria-pressed',String(!!on));$('#night').title=(on?'День':'Ніч')+' · N';$('#menuNight').textContent=on?'увімкнено':'вимкнено';
 try{localStorage.setItem('bakhmut-night',on?'1':'')}catch(e){}
}
function advanceNight(dt){
 if(nightlife.watch)nightlife.watch.hidden=dusk.level<.45;
 // The map is painted in small portions as soon as the walk has begun.
 if(!dusk.ready&&typeof gl!=='undefined'&&gl&&(dusk.want||mode&&time-start>5)){
  dusk.work=dusk.work||bakeLamps();const from=Date.now(),most=dusk.want?9:2;
  do{const r=dusk.work.next();if(r.done){lampTexture(lampW,lampH,r.value);dusk.ready=true;dusk.work=null;break}}while(Date.now()-from<most)
 }
 const goal=dusk.want&&dusk.ready?1:0;dusk.level=goal>dusk.level?min(goal,dusk.level+dt/2.2):max(goal,dusk.level-dt/2.2);
 if(dusk.level)nightlife.beams()
}
// Moon, stars and clouds of ink over the evening gradient.
function nightSky(pen,w,h,k){
 const s=min(w,h),dome=pen.createLinearGradient(0,0,w*.12,h);dome.addColorStop(0,'#091430');dome.addColorStop(.55,'#142a53');dome.addColorStop(1,'#33507c');
 pen.globalAlpha=k;pen.fillStyle=dome;pen.fillRect(0,0,w,h);
 for(let i=0;i<110;i++){const x=(sin(i*127.1)*43758.5%1+1)%1*w,y=((sin(i*311.7)*24634.6%1+1)%1)**1.25*h*.74,r=s*(i%9?.0011:.0021)*(1+.35*sin(time*(1+.2*(i%5))+i));
  pen.fillStyle=i%7?'#dfe9ff':'#ffe9bd';pen.globalAlpha=k*(.45+.5*((i*7)%10)/10);pen.beginPath();if(i%9)pen.arc(x,y,max(.5,r),0,TAU);else for(let j=0;j<8;j++)pen.lineTo(x+r*(j%2?.8:3)*cos(j*PI/4),y+r*(j%2?.8:3)*sin(j*PI/4));pen.fill()}
 const x=w*.77,y=h*.17,r=s*.052;
 for(const [q,a] of [[2.5,.07],[1.65,.12]]){pen.globalAlpha=k*a;pen.fillStyle='#ffeec2';pen.beginPath();pen.arc(x,y,r*q,0,TAU);pen.fill()}
 pen.globalAlpha=k;pen.fillStyle='#fff3d2';pen.beginPath();pen.arc(x,y,r,0,TAU);pen.fill();pen.fillStyle='#efdcae';for(const [u,v,q] of [[-.3,-.2,.24],[.28,.3,.18],[.2,-.42,.12],[-.12,.45,.1]]){pen.beginPath();pen.arc(x+u*r,y+v*r,q*r,0,TAU);pen.fill()}
 pen.globalAlpha=1
}
