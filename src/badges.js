// Marks in the town: three dots over somebody who has something to say and a
// round button with a book on every memorable place. They are part of the
// picture, not notes laid over it, so they never lag behind a turn of the
// camera, and whatever hides the person or the wall hides the mark as well.
const placeMarks=[
 // In the open: a point and its height. On a building: its middle, the height
 // of the mark and a place in front of the main facade.
 [-6.3,-3.6,5.4],[0,2,3.7],[-35.5,-7.6,5],[-64.6,-4,4.4,-52,-4],[31.6,-3.2,5],[47.2,0,4.9],[.1,-14.9,3.2],[-55,-27,5.2,0],[80,-7.5,4.9],[-21.8,-.9,4.6],
 [28,-29.1,5],[-94,-.7,3.6],[102.9,-60.7,4.4],[90.3,55.8,4.2,0],[33.7,57.6,3.8],[-86.4,-36.2,4.6,-76.5,-35.4],[5.2,-27.4,4.8,5.2,-20],[-11.5,-27.1,4.6,-20,-27.1],[-26.1,-26.8,4.6,-17,-26.8],[-27.4,-37.7,4.4,-18,-37.7],
 [-11.1,-37.4,4.8,-11.1,-32],[23.2,32.8,4.2,15,32.8],[-24.6,-8.9,4.7,-17,-8.9],[-24.6,7,4.7,-17,7],[-33.3,18.4,4.6,-33.3,11],[-23,25.2,3.5],[-40.2,-22.5,4.8],[-96.4,-36.4,4.6],[71,17,4.4,71,11],[123.4,-17.6,5,112,-17.6],[31.9,12.6,3.7]
].map(([x,z,h,a,b],i)=>({i,x,z,h,reach:[0,2,12].includes(i)?17:12.5,on:0,side:-1,free:a===undefined,front:b===undefined?null:normal(a,b)}));
const badges=[],smallScreen=()=>innerWidth<761||innerHeight<510;
function markPoint(m){
 const hang=n=>{m.n=n;m.q=mul(n,R+m.h+hillAt(R*atan2(n[0],n[1]),R*Math.asin(n[2])))};
 if(m.free){if(!m.q)hang(normal(m.x,m.z));return m.q}
 if(!m.b){const c=normal(m.x,m.z);m.b=blockers.filter(b=>b.h>1.6&&b.w>.4).sort((a,b)=>len(sub(a.n,c))-len(sub(b.n,c)))[0]}
 if(m.front&&m.q)return m.q;
 // A tower or a monument in the open has no front: its mark hangs on the side
 // of the hero and appears anew when he walks round the corner.
 const {n,right,back,w,d}=m.b,v=sub(m.front||player.n,n),u=dot(v,right)*R/(w+1),t=dot(v,back)*R/(d+1),flat=abs(u)>abs(t)*(m.side>=0&&m.side<2?.75:1.33),side=flat?u>0?0:1:t>0?2:3;
 if(side!==m.side){m.side=side;m.on=0;hang(unit(add(n,side<2?mul(right,(side?-1:1)*(w+.8)/R):mul(back,(side===2?1:-1)*(d+.8)/R))))}
 return m.q
}
function gatherBadges(){
 const dt=clamp(time-(gatherBadges.at??time),0,.1),ease=1-Math.exp(-dt*13);gatherBadges.at=time;badges.length=0;
 if(!mode||closet.open||!cam||cam.walk<.7)return;
 const quiet=readingOpen()&&smallScreen();
 const put=(b,point,probe)=>{const s=onScreen(point);if(s[2]<.6||b.on<.02)return;b.size=clamp(1.22-.036*s[2],.66,1);b.x=s[0];b.y=s[1]-b.lift*b.size;b.point=point;b.probe=probe;badges.push(b)};
 // Near places, four at most.
 const near=[];for(const m of placeMarks){const q=markPoint(m);m.d=len(sub(player.n,m.n))*R;if(m.d<m.reach+1)near.push(m)}
 near.sort((a,b)=>a.d-b.d);
 for(const m of placeMarks){const want=!quiet&&m.d<m.reach&&near.indexOf(m)<4&&!(readingOpen()&&reading.id===m.i)?1:0;m.on=near.includes(m)?m.on+(want-m.on)*ease:0;if(m.on>.02)put(Object.assign(m,{kind:1,lift:0,slack:1.15}),m.q,m.q)}
 // The dots follow the middle of the head, not every nod of it.
 for(const a of scenes.asks){
  const p=a.scene&&scenes.opener(a.scene);if(a.of!==p){a.of=p;a.on=0;a.o=null}
  if(!p){a.shown=false;continue}
  const seen=!p.hidden&&!p.veiled&&(p.shown||!p.joints),high=p.lift>2,base=mul(p.n,R),o=sub(scenes.headOf(p),base);
  a.o=a.o&&seen?add(a.o,sub(o,a.o),1-Math.exp(-dt*7)):o;a.on+=((seen&&!quiet?1:0)-a.on)*(seen?ease:1);
  const top=add(base,a.o),probe=high?top:add(top,p.n,-.32),at=onScreen(top);
  a.shown=seen&&at[2]>.6&&at[0]>0&&at[0]<innerWidth&&at[1]>0&&at[1]<innerHeight&&!scenes.covered(probe);
  put(Object.assign(a,{kind:0,lift:high?-34:33,flip:high,slack:high?1.4:.5}),top,probe)
 }
}
// What is under the finger? The nearest mark that no house hides.
function badgeAt(x,y,pad=5){
 let best=null,far=1e9;
 for(const b of badges){const d=Math.hypot(x-b.x,(y-b.y)*(b.kind?1:1.25)),r=max(24,27*b.size+pad);if(b.on>.4&&d<r&&d<far&&!scenes.covered(b.probe)){best=b;far=d}}
 return best
}
function pressBadge(x,y){const b=badgeAt(x,y,9);if(!b)return false;if(b.kind)openReading(b.i);else scenes.begin(b.scene);return true}
// The drawing itself: outlines computed for every pixel, sharp at any size.
const badgeVS=`#version 300 es
uniform vec3 at,probe,eye,ex,ey,ez;
uniform vec4 lens;
uniform vec2 screen;
uniform float clipping,slack,size,lift,hero;
uniform vec4 figure;
uniform highp sampler2D zTex;
out vec2 q;flat out float seen;
vec2 place(vec3 p){vec3 v=p-eye;return vec2(dot(v,ex),dot(v,ey))*lens.xy/dot(v,ez)+lens.zw;}
void main(){
 q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*36.;
 // Nine looks into the depth of the picture around the head or the wall.
 float d=dot(probe-eye,ez),n=0.,k=1.+.001*clipping;vec2 c=place(probe);
 for(int i=0;i<9;i++){
  vec2 u=(c+vec2(i%3-1,i/3-1)*9.*size*2./screen)*.5+.5;
  // Only the hero himself hides nothing: whoever stands straight ahead of him
  // would never be seen otherwise. A wall in front of him hides all the same.
  float z=k*clipping/(k-textureLod(zTex,clamp(u,.002,.998),0.).r);vec2 f=abs(u*2.-1.-figure.xy)-figure.zw;
  n+=max(step(d-slack,z),step(abs(z-hero),.6)*step(max(f.x,f.y),0.));
 }
 seen=smoothstep(.2,.7,n/9.);
 gl_Position=vec4(place(at)+(vec2(0.,lift)+q)*size*2./screen,0.,1.);
 if(d<.5||seen<=0.)gl_Position=vec4(2.,2.,2.,1.);
}`,badgeFS=`#version 300 es
precision highp float;
in vec2 q;flat in float seen;
uniform float kind,flip,on,t,first,size;
out vec4 c;
float slab(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float body(vec2 p){
 if(kind>.5)return length(p)-24.;
 p.y*=flip;
 vec2 s=vec2(abs(p.x),p.y+27.);
 return min(slab(p,vec2(26.,16.5),13.),max(dot(s,vec2(.80,-.60)),p.y+10.));
}
void main(){
 vec2 p=q/max(.05,mix(.6,1.,on));
 float w=max(fwidth(p.x),.35),a=body(p),shade=body(p+vec2(-1.,3.2));
 vec3 ink=vec3(.141,.219,.239),paper=vec3(1.,.98,.91),sun=vec3(1.,.796,.298),fill=kind>.5?paper:mix(paper,sun,first);
 vec3 col=mix(ink,fill,smoothstep(w*.5,-w*.5,a+1.7));
 if(kind>.5){
  // An open book, both pages at once.
  float x=abs(p.x),lean=.9*sin(min(x,12.)*.26),page=slab(vec2(x-6.,p.y-lean+.6),vec2(6.1,7.6),1.6);
  col=mix(col,ink,smoothstep(w*.5,-w*.5,page-1.));col=mix(col,sun,smoothstep(w*.5,-w*.5,page+.9));
  col=mix(col,ink,smoothstep(w*.5,-w*.5,max(x-.85,abs(p.y-.2)-7.4)));
 }else for(int i=0;i<3;i++){
  float b=fract(t*.66-float(i)*.12),jump=3.*smoothstep(0.,.15,b)*smoothstep(.36,.18,b);
  col=mix(col,ink,smoothstep(w*.5,-w*.5,length(p-vec2(float(i-1)*10.5,jump-.6))-3.1));
 }
 float cover=smoothstep(w*.5,-w*.5,min(a,shade));
 if(a>0.)col=ink;
 c=vec4(col,cover*seen*on);if(c.a<.004)discard;
}`;
let badgeProgram=null;
const badgeDraft=()=>draft('badge',badgeVS,()=>badgeFS);
function drawBadges(cam,clip){
 gatherBadges();if(!badges.length)return;
 if(!gl){sketchBadges();return}
 const p=badgeProgram||(badgeProgram=finished(badgeDraft()));
 gl.useProgram(p.p);gl.bindVertexArray(null);bindTexture(p,'zTex',1,zTex);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 for(const k of ['eye','ex','ey','ez'])gl.uniform3fv(p[k],cam[k]);gl.uniform4fv(p.lens,cam.lens);gl.uniform1f(p.clipping,clip);gl.uniform2f(p.screen,innerWidth,innerHeight);gl.uniform1f(p.t,calmMotion.matches?.5:time);
 const mid=mul(player.n,R+.86+player.floor+player.jump),hero=onScreen(mid),head=onScreen(add(mid,player.n,.92)),tall=abs(hero[1]-head[1])/innerHeight*2;
 gl.uniform1f(p.hero,hero[2]);gl.uniform4f(p.figure,hero[0]/innerWidth*2-1,1-hero[1]/innerHeight*2,tall*.36*innerHeight/innerWidth,tall);
 for(const b of [...badges].sort((a,b)=>len(sub(b.point,cam.eye))-len(sub(a.point,cam.eye)))){
  gl.uniform3fv(p.at,b.point);gl.uniform3fv(p.probe,b.probe);gl.uniform1f(p.slack,b.slack);gl.uniform1f(p.size,b.size);gl.uniform1f(p.lift,b.lift);
  gl.uniform1f(p.kind,b.kind);gl.uniform1f(p.flip,b.flip?-1:1);gl.uniform1f(p.on,b.on);gl.uniform1f(p.first,b.first?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }
 gl.disable(gl.BLEND)
}
// Without a graphics card the marks are drawn by hand and the houses are asked.
function sketchBadges(){
 const g=board.getContext('2d');if(!g||!g.arc)return;const k=board.width/innerWidth;
 for(const b of badges){
  if(b.on<.5||scenes.covered(b.probe))continue;const s=k*b.size;g.save();g.translate(b.x*k,b.y*k);g.scale(s,s);g.lineWidth=1.7;g.strokeStyle='#24383d';g.fillStyle=b.first?'#ffcb4c':'#fffae8';g.beginPath();
  if(b.kind)g.arc(0,0,24,0,TAU);else g.rect(-26,-16,52,32);g.fill();g.stroke();g.fillStyle='#24383d';
  for(const i of b.kind?[]:[-1,0,1]){g.beginPath();g.arc(i*10.5,0,3,0,TAU);g.fill()}
  if(b.kind){g.fillStyle='#ffcb4c';g.fillRect(-12,-7,24,14);g.strokeRect(-12,-7,12,14);g.strokeRect(0,-7,12,14)}
  g.restore()
 }
}
// Where a point of the town lies on the screen, in CSS pixels, and how far.
function onScreen(q){
 const v=sub(q,cam.eye),z=dot(v,cam.ez),[fx,fy,ox,oy]=cam.lens;
 return z>.3?[(dot(v,cam.ex)*fx/z+ox+1)/2*innerWidth,(1-dot(v,cam.ey)*fy/z-oy)/2*innerHeight,z]:[0,0,z]
}
