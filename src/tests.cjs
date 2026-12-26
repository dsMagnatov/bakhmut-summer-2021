// Run from the project directory with Node.js, after build.py.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
assert.ok(!html.includes('/*APP*/')&&!html.includes('/*STYLES*/'));
const script=html.split('<script>')[1].split('</script>')[0];
new vm.Script(script);
// GPU-independent quality limits and colour/depth MSAA compatibility.
{
 const load=(from,to)=>script.slice(script.indexOf('function '+from+'('),script.indexOf('function '+to+'('));
 const source=script.slice(script.indexOf('const levels=['),script.indexOf('let tier=phone'))+load('viewScale','resize')+load('chooseSamples','releaseMulti');
 const gl={RGBA8:1,DEPTH_COMPONENT24:2};
 const {viewScale,chooseSamples,levels}=vm.runInNewContext(source+'({viewScale,chooseSamples,levels})',{gl,min:Math.min,max:Math.max,sqrt:Math.sqrt});
 const sets=[[[],[],0],[[8,4,2],[4,2],4],[[8,4,2],[2],2],[[4],[2],0],[[3],[3],0]];
 for(const [color,depth,n] of sets){
   gl.getInternalformatParameter=(_,format)=>Int32Array.from(format===gl.RGBA8?color:depth);
   assert.equal(chooseSamples(),n);assert.equal(chooseSamples(0),0);assert.ok(chooseSamples(2)<=2)
 }
 for(const [w,h,ratio,mobile] of [[393,852,3,true],[852,393,3,true],[375,667,2,true],[430,932,3,true],[1240,780,1,false],[3840,2160,2,false]]){
   // Every level asks for no more pixels than the one above it.
   let last=Infinity;
   for(const q of levels.slice(mobile?1:0)){
    const k=viewScale(w*h,ratio,mobile,false,q),area=k*k*w*h;
    assert.ok(k>0&&area<=q.area+1&&area<=last+1);last=area
   }
   const best=viewScale(w*h,ratio,mobile,false,levels[mobile?1:0]),worst=viewScale(w*h,ratio,mobile,false,levels.at(-1));
   if(w===393)assert.ok(Math.round(w*best)>=840&&Math.round(w*worst)>=310&&Math.round(w*viewScale(w*h,ratio,mobile,false,levels.at(-2)))>=390);
   assert.ok(worst*worst*w*h<best*best*w*h*.5)
 }
 // Check all 28 encodable pressure levels. A resolved edge must have
 // exactly the same coverage whether the pen is lifted or pressed down.
 for(const samples of [1,2,4])for(let n=0;n<=samples;n++)for(let ink=0;ink<=27;ink++){
   const alpha=Math.round((228+ink)*n/samples)/255;
   assert.equal(Math.floor(alpha*4+.5)/4,n/samples)
 }
 for(let i=1;i<levels.length;i++)for(const k of ['crowd','near','density','area','msaa','shade','detail','burst','sky'])assert.ok(levels[i][k]<=levels[i-1][k],'Level '+i+' '+k);
 // The controller: a slow phone goes down and settles, a fast one climbs back,
 // and a display held at 30 frames keeps its picture.
 const pacing=script.slice(script.indexOf('const pace={'),script.indexOf('function upload(b,'));
 const drive=(tier,cost,seconds,hold=0,phone=false)=>vm.runInNewContext(source+'const phone='+phone+';let tier='+tier+',quality=levels[tier],W,time=0;const localStorage={setItem(){}};function sizeShade(){}function resize(){}'+pacing+
  ';for(let t=0;t<seconds;){const d=Math.max(hold,1/60,cost[tier]*.001)*(1+.02*Math.sin(t*50));time+=d;t+=d;adapt(d)};tier',{gl,min:Math.min,max:Math.max,sqrt:Math.sqrt,abs:Math.abs,sin:Math.sin,floor:Math.floor,clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),Math,cost,seconds,hold});
 assert.equal(drive(1,[60,40,29,19,12,8,6],90),3,'Slow phone');
 assert.equal(drive(1,[200,160,120,90,60,45,33],60),6,'Very slow phone');
 assert.equal(drive(1,[200,160,120,90,60,45,33],8),6,'A slow phone waits too long for a lighter picture');
 assert.equal(drive(1,[400,330,280,220,170,130,100],16),6,'Four frames a second never get better');
 assert.equal(drive(1,[60,40,29,19,12,8,6],14),3,'Slow phone settles late');
 assert.equal(drive(3,[14,10,8,6,5,4,3],90),0,'Fast phone climbs');
 assert.equal(drive(4,[14,10,8,6,5,4,3],90,0,true),1,'Phones stop below the computer level');
 assert.equal(drive(1,[14,10,8,6,5,4,3],8),1,'No hasty change');
 assert.ok(drive(1,[14,10,8,6,5,4,3],60,1/30)<=1,'Display held at 30 frames');
 console.log('PASS: adaptive rendering at six screen sizes, seven quality levels, MSAA compatibility and independent coverage')
}
const hooks={},state={},store={};
function el(s){
 if(!state[s])state[s]={style:{},click(){},getAttribute(k){return this[k]},setAttribute(k,v){this[k]=v},open:false,showModal(){this.open=true},close(){this.open=false},classList:{toggle(){},remove(){},add(){}},addEventListener:(type,cb)=>{if(s==="#view"||!hooks[type])hooks[type]=cb},setPointerCapture(){},getContext(){return {}},offsetWidth:100,offsetHeight:100};
 return state[s]
}
const src=script.slice(0,script.indexOf('const gl=board'))+'let W=1280,H=800,cam;const quality={detail:27,shadeDetail:12,lod:1};'+script.slice(script.indexOf('const milk='),script.indexOf('// The town is built on the device.'));
const suite=`
// Observe actual placements, including benches on the opposite side of the seam.
const audit={signs:new Set(),seats:[],trees:0,crops:0};
{
 const drawText=write,drawBench=bench,drawTree=tree,plantWheat=wheat,plantSun=sunflower;
 write=function(label,x,y,z,h,c,o={}){
   for(const l of label)assert.ok(l===' '||typefaces[o.face||'grot'][l]||typefaces.grot[l],'Missing glyph '+l+' in '+label);
   assert.ok(h>.05&&[x,y,z].every(Number.isFinite));audit.signs.add(label);return drawText(label,x,y,z,h,c,o)
 };
 bench=function(...args){drawBench(...args);audit.seats.push(blockers.at(-1))};
 tree=function(x,z,...args){
   const before=blockers.length;drawTree(x,z,...args);
   if(blockers.length>before){assert.ok(!waterAt(x,z,.44),'Tree on water');audit.trees++}
 };
 const crop=plant=>(x,z)=>{
   assert.ok(!waterAt(x,z,1)&&abs(x-fieldX)<13.3&&z>=23&&z<40,'Outside field '+[x,z]);
   audit.crops++;plant(x,z)
 };
 sunflower=crop(plantSun);wheat=crop(plantWheat);
 city();figure();visitors();
 write=drawText;tree=drawTree;bench=drawBench;wheat=plantWheat;sunflower=plantSun
}
for(const label of ['Франс.уа','AROMA KAVA','GUSTO','УКРПОШТА','ROZETKA','84511','ARTWINERY','АПТЕКА','МІДА','ЗЛАТА','ТАВР','КІНОТЕАТР','ПЕРЕМОГА','Короваєво','СВІЖЕ М’ЯСО ТА КОВБАСА'])
 assert.ok(audit.signs.has(label),'Missing sign '+label);
assert.ok(!audit.signs.has('ПОШТА')&&!audit.signs.has('АРТВАЙНЕРІ'));
assert.ok(audit.crops>100&&audit.trees>50&&audit.seats.length>20);
function separation(a,b){
 const along=(v,r)=>abs(dot(v,b.n))*R-r-abs(dot(v,b.right))*b.w-abs(dot(v,b.back))*b.d;
 return max(along(a.right,a.w),along(a.back,a.d))
}
for(const a of audit.seats)for(const b of blockers){
 if(a===b||dot(a.n,b.n)<.8)continue;
 const clearance=max(separation(a,b),separation(b,a));
 assert.ok(clearance>(b.w>=1.35&&b.h>2.5?.24:0),'Obstructed bench at '+a.n)
}
console.log('PASS:',audit.seats.length,'benches,',audit.crops,'crops,',audit.trees,'trees and shop lettering');

// Compare joint-local and world-space pressure with the inverse projection
// used in the software renderer. The same roof points must keep their gaps
// through an orbit, viewport rotation or quality change.
{
 const shop=at(-39.61,-26.24,0,.08);
 const line=Array.from({length:301},(_,i)=>transform(shop,[-2.62+i*.0174,3.86,1.915]));
 const pressure=line.map(v=>penLoad(...penAxes.map(a=>dot(a,v))));
 const lifts=pressure.filter(p=>p<.08).length;
 assert.ok(lifts>15&&lifts<118&&pressure.filter(p=>p>.8).length>105);
 for(const [w,h,turn] of [[943,1550,0],[698,1147,.11],[1363,936,-.41]]){
   const eye=transform(shop,[8*sin(turn),1.73,1.9+8*cos(turn)]);
   const ez=unit(sub(line[150],eye)),ex=unit(cross(ez,normal(-39.61,-26.24))),ey=cross(ex,ez);
   const lens=[1.7*h/w,1.7,.063,-.2];
   const axes=penFrame({eye,ex,ey,ez,lens},w,h);
   line.forEach((pt,i)=>{
     const v=sub(pt,eye),z=dot(v,ez);
     const x=.5*w*(1+lens[2]+lens[0]*dot(v,ex)/z)-.5;
     const y=.5*h*(1-lens[3]-lens[1]*dot(v,ey)/z)-.5;
     const next=penLoad(...axes.map(a=>penAt(a,x,y,z)));
     assert.ok(abs(next-pressure[i])<1e-8)
   })
 }
 const saved=buffer,initial=seed;
 function sample(){
   buffer=[];object(shop,()=>retrace(-2.774,3.803,2.76,3.811,1.923));
   return buffer
 }
 const first=sample();
 assert.ok(first.length>108&&first.every(Number.isFinite));
 assert.deepEqual(sample(),first);assert.equal(seed,initial);
 buffer=saved;
 console.log('PASS: surface-fixed pressure across three views and repeatable architectural strokes')
}
{
 // Every memory shows one real photograph of its own, signed and linked.
 for(const n of notes){
  const p=snapshot(n);assert.ok(p,'No photograph for '+n.title);
  assert.ok(p.src.startsWith('data:image/webp;base64,UklGR')&&p.src.length<60000,'Photograph '+n.photo+' '+p.src.length);
  assert.ok(p.about.length>9&&p.by.length>10&&p.url.startsWith('https://'),'Caption '+n.photo);assert.ok(!/["<>]/.test(p.about+p.by+p.url))
 }
 assert.equal(new Set(notes.map(n=>n.photo)).size,notes.length);assert.equal(Object.keys(pictures).length,notes.length);
 assert.ok(Object.values(pictures).join('').length<1500000,'Weight of the photographs');
 console.log('PASS:',notes.length,'signed photographs')
}
const batches=[...staticBatches,...dynamicBatches.filter(b=>!b.figure)];
for(const b of batches){
 assert.ok(b.data.length%18===0&&b.data.every(Number.isFinite));
 assert.ok(b.pose().every(Number.isFinite));
}
go(true);
// Nothing opens or types itself, however long somebody stands there.
for(let i=0;i<9;i++)update(.066,.5);assert.equal(memory,1);assert.equal(reading.id,-1);
go(false);go(true);blend=1;
function tick(n=1){for(let i=0;i<n;i++){time+=1/60;update(1/60);camera(1/60);assert.ok(Math.abs(len(player.n)-1)<1e-6);assert.ok(Math.abs(dot(player.n,player.forward))<1e-5);assert.ok(cam.eye.every(Number.isFinite))}}
tick(330);assert.equal(memory,1);
assert.ok(!dialog.open&&$('#recollection').hidden&&!readingOpen());
gatherBadges();for(let i=0;i<20;i++){time+=.05;gatherBadges()}const jets=badges.find(b=>b.kind&&b.i===1);assert.ok(jets&&jets.on>.9,'No mark over the jets');
assert.ok(pressBadge(jets.x+9,jets.y-6));assert.equal(reading.state,'playing');assert.ok(!$('#recollection').hidden);tick(30);
const initialLetters=$('#typed').textContent;assert.ok(initialLetters.length>0&&initialLetters.length<notes[1].text.length&&notes[1].text.startsWith(initialLetters));
tick(14);assert.ok($('#typed').textContent.length>initialLetters.length&&$('#typed').textContent+$('#unwritten').textContent===notes[1].text);
$('#memory').onclick();assert.equal(reading.state,'finished');assert.equal($('#typed').textContent,notes[1].text);
assert.equal($('#memorySource').href,notes[1].url);
$('#readingControl').onclick();assert.ok(!readingOpen()&&$('#recollection').hidden);
hooks.keydown({code:'KeyR',preventDefault(){}});assert.ok(readingOpen());hooks.keydown({code:'KeyR',preventDefault(){}});assert.ok(!readingOpen());
const old=player.n;held.add('KeyW');tick(110);held.clear();
assert.ok(len(sub(old,player.n))*R>3);
assert.ok(len(sub(player.n,notes[1].p))*R>2.35);
assert.equal(memory,0);
openReading(0);for(let i=0;i<20;i++)updateReading(.04);assert.ok(reading.count>4);
for(let i=0;i<250;i++)updateReading(.1);
assert.equal(reading.state,'finished');assert.equal($('#typed').textContent,notes[0].text);
// An open story stays for a few steps and goes when somebody walks on.
{const here=player.n;player.n=unit(add(here,X,4/R));updateReading(.1);assert.ok(readingOpen());player.n=unit(add(here,X,5.3/R));updateReading(.1);assert.ok(!readingOpen());player.n=here}
console.log('PASS: a story on request, the whole text at once, closing and walking on');
hop();tick(16);assert.ok(player.jump>.6);tick(60);assert.equal(player.jump,0);
moveHome();tick();assert.deepEqual(player.n,spawn);
hooks.pointerdown({button:0,pointerType:'touch',pointerId:1,clientX:95,clientY:595});
hooks.pointermove({pointerId:1,clientX:116,clientY:570});tick(15);
hooks.pointerup({pointerId:1});assert.ok(len(sub(spawn,player.n))>.01);assert.equal(stick[0],0);
function dragBy(dx,dy,pointerType='mouse'){
 const start={button:0,pointerType,pointerId:2,clientX:780,clientY:410};
 hooks.pointerdown(start);
 hooks.pointermove({...start,clientX:780+dx,clientY:410+dy});
 hooks.pointerup({...start,type:'pointerup',clientX:780+dx,clientY:410+dy});
 camera(0)
}
function screenPoint(pos){
 const v=sub(pos,cam.eye),z=dot(v,cam.ez);
 return [dot(v,cam.ex)*cam.lens[0]/z,-dot(v,cam.ey)*cam.lens[1]/z]
}
for(const [dx,dy] of [[80,0],[-80,0],[0,40],[0,-40]]){
  go(false);camera(0);
  const point=mul(unit(cam.eye),R);
  dragBy(dx,dy);
  const [x,y]=screenPoint(point);
  assert.ok(x*dx+y*dy>0,'The globe must follow the mouse while dragging');
  for(const n of [spawn,normal(61,-18),normal(-45,36),normal(87,1)]){
    go(true);blend=1;player.n=n;player.forward=onPlane(mul(Z,-1),n);camera(0);
    const view=cam;
    dragBy(dx,dy);
    const horizontal=dot(cam.ez,view.ex),vertical=dot(cam.ez,view.ey);
    if(dx)assert.ok(horizontal*dx>0,'A horizontal drag must turn the view in the same direction');
    if(dy)assert.ok(vertical*dy<0,'A vertical drag must tilt the view in the same direction');
    assert.ok(Math.abs(dx?vertical:horizontal)<.03);
    assert.ok(!goal)
  }
}
go(true);blend=1;camera(0);
const viewBeforeTouch=cam;
dragBy(72,-31,'touch');
assert.ok(dot(cam.ez,viewBeforeTouch.ex)>0&&dot(cam.ez,viewBeforeTouch.ey)>0);
go(true);blend=1;
moveHome();tick();tap(872,638);assert.ok(goal);tick(30);assert.ok(len(sub(spawn,player.n))>.01);
moveHome();player.n=normal(parkX,-3.5);player.forward=onPlane(mul(Z,-1),player.n);tick();assert.equal(memory,2);
for(let i=0;i<360;i++){player.n=unit(trolleyPose(i*routeLength/360).slice(12,15));player.forward=onPlane(mul(Z,-1),player.n);tick()}
let samples=0;
for(const [name,w,line] of roads){
  for(const q of roadSections(line)){
   const n=normal(q.x,q.z);
   assert.ok(len(sub(n,resolve(n)))*R<.01,'Road blocked at '+name+' '+[q.x,q.z]);
   for(const offset of [-1,-.87,-.5,.5,.87,1]){
    const p=unit(q.point(w*offset,0));
    assert.ok(!blockers.some(b=>dot(p,b.n)>.95&&abs(dot(p,b.right))*R<b.w+.11&&abs(dot(p,b.back))*R<b.d+.11),'Road edge at '+name+' '+[q.x,q.z])
   }
   samples++
  }
}
console.log('PASS:',roads.length,'road sections,',samples,'samples checked at center and both edges');
// Measure in 3D, including the wrap around the planet. A strip of sidewalk
// touching a neighbour does not count as an asphalt connection.
const axes=roads.map(([,w,line])=>roadSections(line).map(q=>normal(q.x,q.z)));
const links=axes.map(()=>new Set());
for(const [i,axis] of axes.entries())for(const p of [axis[0],axis.at(-1)]){
 let connected=false;
 axes.forEach((path,j)=>{
  if(i===j||!path.some(n=>len(sub(n,p))*R<roads[j][1]*.92))return;
  connected=true;links[i].add(j);links[j].add(i)
 });
 assert.ok(connected,'Unconnected road end '+[i,roads[i][0],p===axis[0]?'start':'end'])
}
const reached=new Set([0]);
for(const i of reached)for(const j of links[i])reached.add(j);
assert.equal(reached.size,roads.length,'Disconnected neighbourhood');
console.log('PASS:',2*roads.length,'road ends joined into a single network');
// Rasterise asphalt footprints on the globe, including across the longitude
// seam. Count the ground left between roads, weighting pixels by latitude.
function streetBlocks(lines){
 const W=2400,H=W/2,k=W/(2*Math.PI*R);
 const used=new Uint8Array(W*H),queue=new Uint32Array(W*H),areas=[];
 const scale=Array.from({length:H},(_,y)=>Math.cos((y+.5-H/2)/(k*R)));
 for(const [,w,path] of lines)for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[a,b]=path[i],n=Math.ceil(Math.hypot(a-x,b-z)*k*.6);
   const radius=w*k;
   for(let j=0;j<=n;j++){
     const u=(x+(a-x)*j/n)*k+W/2-.5,v=(z+(b-z)*j/n)*k+H/2-.5;
     for(let y=Math.ceil(v-radius);y<=v+radius;y++){
       const span=Math.sqrt(radius*radius-(v-y)**2)/scale[y];
       for(let p=Math.ceil(u-span);p<=u+span;p++)used[y*W+(p+W)%W]=1
     }
   }
 }
 function addCell(i){if(used[i]===0){queue[tail++]=i;used[i]=1}}
 let tail;
 for(let i=0;i<used.length;i++)if(!used[i]){
   tail=0;addCell(i);let area=0;
   for(let j=0;j<tail;j++){
     const p=queue[j],x=p%W;
     area+=scale[Math.floor(p/W)];
     addCell(p-W);addCell(p+W);addCell(x?p-1:p+W-1);addCell(x===W-1?p-W+1:p+1)
   }
   areas.push([area/(k*k),((i%W)-W/2)/k,(Math.floor(i/W)-H/2)/k])
 }
 return areas.sort((a,b)=>a[0]-b[0])
}
// Ignore sub-pixel sampling slivers at tangents. A road loop around a
// few square units of kerb is a failure even if every endpoint meets.
const slivers=streetBlocks(roads).filter(([area])=>area>.1&&area<10);
assert.equal(slivers.length,0,'Degenerate asphalt loop(s) '+JSON.stringify(slivers));
console.log('PASS: no tiny blocks from duplicate road connections');
assert.equal(crossings.length,2);
assert.ok(len(sub(byDistance(0),byDistance(routeLength)))<1e-6);
for(let d=0;d<routeLength;d+=.48){
 const m=trolleyPose(d);
 assert.ok(m.every(Number.isFinite));
 for(const u of [-3.16,-1.5,0,1.5,3.16])for(const v of [-.87,.87]){
   const p=unit(transform(m,[u,0,v]));
   assert.ok(!blockers.some(b=>dot(p,b.n)>.94&&abs(dot(p,b.right))*R<b.w+.02&&abs(dot(p,b.back))*R<b.d+.02),'Trolley obstruction at '+d)
 }
}
const position=player.n,initialTime=trolleyDistance;
trolleyDistance=0;trolleySpeed=2.38;boardingTime=0;player.n=byDistance(6.53);
for(let i=0;i<195;i++)advanceTrolley(.033);
assert.ok(trolleyDistance<3.2&&trolleySpeed<.08,'Yield before player');
player.n=position;
let paused=false;
for(let i=0;i<1800;i++){advanceTrolley(.033);if(boardingTime>0)paused=true}
assert.ok(paused&&trolleyDistance>50,'Service resumes after a stop');
trolleyDistance=initialTime;trolleySpeed=2.38;boardingTime=0;
assert.equal(shelterStops.length,7);
for(const {x,z,yaw,label,rx,rz} of shelterStops){
 const front=at(x,z,0,yaw).slice(8,11);
 assert.ok(dot(front,sub(normal(rx,rz),normal(x,z)))>0,'Shelter facing roadway');
 assert.ok(label!=='БАХМУТ'&&[...label].every(c=>c===' '||typefaces.grot[c]));
 for(let t=.25;t<1.9;t+=.15)for(let u of [-.65,0,.65]){
    const p=normal(...offsetPoint(x,z,yaw,u,t));
    assert.ok(len(sub(p,resolve(p)))*R<.01,'Blocked shelter entrance '+label);
 }
 const rear=normal(...offsetPoint(x,z,yaw,0,-.77));
 assert.ok(len(sub(rear,resolve(rear)))*R>.05,'Shelter back wall');
}
// Conservative triangle bounds in sign-local space, including non-solid
// balconies, foliage and poles. Ignore the sign’s own isolated mesh.
for(const [i,q] of [...streetBoards,...posters].entries()){
 const {x,z,yaw,w,label,mesh}=q,m=at(x,z,0,yaw),u=m.slice(4,7),v=m.slice(8,11);
 const failures=[];
 for(let b of staticBatches){
  if(b===mesh)continue;
  const t=b.data;
  for(let j=0;j<t.length;j+=18){
   if(abs(t[j]-m[12])>6||abs(t[j+1]-m[13])>6||abs(t[j+2]-m[14])>6)continue;
   for(const [lo,hi,d,h] of [[w?2.16:.86,2.73,.17,w?w/2+.055:1.405],...(w?[[.23,2.18,.08,.08]]:[])]){
   let ok=true;
   for(const [a,l,r] of [[u,R+lo,R+hi],[v,-d,d],[m,-h,h]]){
    const A=a[0]*t[j]+a[1]*t[j+1]+a[2]*t[j+2],B=a[0]*t[j+6]+a[1]*t[j+7]+a[2]*t[j+8],C=a[0]*t[j+12]+a[1]*t[j+13]+a[2]*t[j+14];
    if(A<l&&B<l&&C<l||A>r&&B>r&&C>r){ok=false;break}
   }
   if(ok){failures.push(staticBatches.indexOf(b));break}
   }
   if(failures.length)break
  }
 }
 assert.equal(failures.length,0,'Panel intersects static mesh '+[i,label,...failures]);
 if(label){
   assert.equal(label,roads[q.id][0].toUpperCase());
   assert.ok([...label].every(c=>c===' '||typefaces.grot[c]),label);
   assert.ok(dot(v,onPlane(normal(q.rx,q.rz),u))>.999)
 }
}
assert.equal(streetBoards.length,17);
for(const [kind,n] of Object.entries({crack:40,net:25,sealed:15,patch:30,trench:10,pothole:12,potholes:8,puddle:25,big:6,oil:10,skid:4,cover:20,grate:4,bump:12,sand:15,hump:3,chalk:3}))
 assert.ok(roadArt[kind]>=n,'Road marks: '+kind+' '+roadArt[kind]);
// Nothing but wheels, feet and paint on the tarmac: no kerb of a crossing
// street, no steps, no porch, no trunk.
{
 const wide=new Map(),key=p=>gridKey(...p.map(v=>floor(v/gridCell)));let checked=0;const found=new Set();
 for(const b of staticBatches){const a=b.data;for(let i=0;i<a.length;i+=24){
  const l=Math.hypot(a[i],a[i+1],a[i+2])-R;if(l<.42||l>1.6)continue; // weeds are lower, leaves higher
  const p=[a[i]*R/(l+R),a[i+1]*R/(l+R),a[i+2]*R/(l+R)],c=p.map(v=>floor(v/.5)).join();
  if(!wide.has(c))wide.set(c,ribbonGap(p,roadsNear(p)).g);checked++;
  if(wide.get(c)<.2&&ribbonGap(p,roadsNear(p)).g<-.04)found.add([R*atan2(p[0],p[1]),R*Math.asin(p[2]/R),l].map(v=>v.toFixed(1)).join('/'))
 }}
 assert.deepEqual([...found].slice(0,12),[],'On the tarmac: '+[...found].filter((_,i)=>i%Math.ceil(found.size/12)===0).join(' '));
 // The kerbs themselves: every piece lies outside all the other streets.
 let pieces=0;
 for(const r of roadNet)for(const s of [-1,1])for(const q of kerbRows(r,s))if(q.ok){
  const p=mul(unit(lerp(q.A.point(s*(q.u+.06),0),q.B.point(s*(q.u+.06),0),q.t)),R);pieces++;
  assert.ok(ribbonGap(p,roadsNear(p,r.id),unit(sub(q.B.point(0,0),q.A.point(0,0)))).g>-.02,'Kerb across '+r.name+' '+r.id+' at '+q.A.dist)
 }
 console.log('PASS:',pieces,'kerb points stop at the corners,',checked,'points above the ground keep off the tarmac,',Object.values(roadArt).reduce((a,b)=>a+b,0),'road marks')
}
// Crowns stay out of walls and trunks off the kerbs.
for(const t of grove)if(!t.gone){
 const p=mul(t.n,R);assert.ok(ribbonGap(p,roadsNear(p)).g>.3,'Trunk at a kerb '+[t.x,t.z]);
 for(const b of [...blockers,...keepOut]){
  if(b===t.trunk||b.h<t.low+.3||b.w<.61&&b.d<.61||dot(b.n,t.n)<.95)continue;
  const u=abs(dot(t.n,b.right))*R-b.w,v=abs(dot(t.n,b.back))*R-b.d;
  assert.ok(max(u,v)>0&&Math.hypot(max(u,0),max(v,0))>t.r+.3,'Tree in a wall '+[t.x,t.z])
 }
}
assert.ok(grove.filter(t=>!t.gone).length>220);
// A name or a number hangs once on each side of a house, an address once in town.
{
 const seen=new Map(),twice=[];
 for(const o of lettering){
  if(o.h<.09||o.str.length<2)continue;
  for(const q of seen.get(o.str)||[])if(len(sub(o.at,q.at))<11&&dot(o.n,q.n)>.35)twice.push(o.str+' '+[R*atan2(o.at[0],o.at[1]),R*Math.asin(o.at[2]/len(o.at))].map(v=>v.toFixed(1)));
  seen.set(o.str,[...seen.get(o.str)||[],o])
 }
 assert.deepEqual(twice,[],'Twice on one side: '+twice);
 for(const [str,list] of seen)if(/, [0-9]+$/.test(str))assert.ok(list.every(q=>len(sub(q.at,list[0].at))<.3),'Address twice: '+str)
}
// The inscription on the square stands clear of the fountain and the benches.
{
 const word=blockers.find(b=>len(sub(b.n,normal(1.5,6.05)))*R<.05);assert.ok(word);
 for(const b of blockers)if(b!==word&&dot(b.n,word.n)>.9)assert.ok(max(separation(word,b),separation(b,word))>.4,'Too close to the letters')
}
console.log('PASS:',grove.filter(t=>!t.gone).length,'trees clear of walls and kerbs, single plates and signs, open square');
console.log('PASS: stop signs, road markings, open entrances and correctly oriented shelters');
const dots=Array.from(walkMap().matchAll(/left:([0-9.]+)%;top:([0-9.]+)%/g),m=>[3.6*m[1],2.36*m[2]]);
assert.equal(dots.length,stops.length);
for(const [i,[u,v]] of dots.entries()){
 assert.ok(u>14&&u<346&&v>14&&v<222,'Map pin clipped '+i);
 for(const [x,y] of dots.slice(0,i))assert.ok(Math.hypot(x-u,y-v)>31,'Overlapping map pins')
}
assert.equal(stops.length,20);
assert.equal(notes.length,31);
for(const n of notes)assert.ok(n.title&&n.ref&&n.url.startsWith('https://')&&n.text.length>90,'Unsourced story '+n.title);
assert.equal(new Set(wallArt.map(q=>q.id)).size,wallArt.length);
assert.equal(wallArt.length,12);assert.ok(brickEnds.length>=7);
for(const q of wallArt)assert.ok([0,4,8].every(i=>abs(len(q.plane.slice(i,i+3))-1)<1e-9),'Stretched painting '+q.id);
// Paths survive the cut into triangles: the area is kept, holes stay open.
{
 const area=t=>{let a=0;for(let i=0;i<t.length;i+=3)a+=abs(turn3(t[i],t[i+1],t[i+2]))/2;return a};
 assert.ok(abs(area(pathMesh('M0 0H100V100H0ZM25 25V75H75V25Z'))-7500)<1);
 for(const [f,set] of Object.entries(typefaces))for(const ch in set){
  const g=glyph(f,ch),want=abs(g.rings.reduce((s,r)=>s+ringArea(r),0));
  assert.ok(g.mesh.length&&abs(area(g.mesh)-want)<want*.02+30,'Letter '+f+' '+ch+' '+[area(g.mesh),want])
 }
}
// Look at every name from the pavement. Rays run from a passer-by's eyes to
// ten points of the lettering. A name with two sides, or a house with several
// plates, needs one that can be read.
{
 const cell=1.5,grid=new Map(),K=(a,b,c)=>a+','+b+','+c,T=[];
 for(const b of staticBatches){const a=b.data;for(let i=0;i<a.length;i+=18)T.push([a[i],a[i+1],a[i+2],a[i+6],a[i+7],a[i+8],a[i+12],a[i+13],a[i+14]])}
 T.forEach((t,n)=>{
  const lo=[0,1,2].map(k=>floor(min(t[k],t[k+3],t[k+6])/cell)),hi=[0,1,2].map(k=>floor(max(t[k],t[k+3],t[k+6])/cell));
  for(let a=lo[0];a<=hi[0];a++)for(let b=lo[1];b<=hi[1];b++)for(let c=lo[2];c<=hi[2];c++){const k=K(a,b,c);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(n)}
 });
 const blocked=(p,d,L)=>{
  const seen=new Set();
  for(let s=0;s<=L+cell;s+=cell*.45){
   const k=K(...add(p,d,min(s,L)).map(v=>floor(v/cell))),g=grid.get(k);if(!g||seen.has(k))continue;seen.add(k);
   for(const n of g){
    const t=T[n],e=[t[3]-t[0],t[4]-t[1],t[5]-t[2]],f=[t[6]-t[0],t[7]-t[1],t[8]-t[2]],h=cross(d,f),a=dot(e,h);if(abs(a)<1e-9)continue;
    const S=[p[0]-t[0],p[1]-t[1],p[2]-t[2]],u=dot(S,h)/a;if(u<0||u>1)continue;
    const q=cross(S,e),v=dot(d,q)/a;if(v<0||u+v>1)continue;const w=dot(f,q)/a;if(w>.004&&w<L-.05)return true
   }
  }
  return false
 };
 const names=[];
 for(const o of lettering){
  if(o.h<.1)continue;
  let g=names.find(g=>(g.str===o.str||g.key&&g.key===o.key)&&len(sub(g.at,o.at))<(o.key||/^[0-9]+$/.test(o.str)?14:1.3));
  if(!g)names.push(g={...o,best:0});
  if(g.best>=.8)continue;
  const up=unit(o.at),flat=unit(sub(o.n,mul(up,dot(o.n,up)))),side=cross(up,flat);
  for(const D of len(o.at)-R>5?[7,10,13,17]:[2.6,4,5.5,7.5])for(const s of [0,-.35,.35]){
   if(g.best>=.8)break;
   const n=unit(add(add(o.at,flat,D*cos(s)),side,D*sin(s))),eye=mul(n,R+2.1+hillAt(R*atan2(n[0],n[1]),R*Math.asin(n[2])));
   let ok=0;for(const u of [-.44,-.22,0,.22,.44])for(const v of [-.35,.35]){const p=add(add(add(o.at,o.x,u*o.w),o.y,v*o.h),o.n,.03),d=sub(eye,p),L=len(d);if(!blocked(p,unit(d),L))ok++}
   g.best=max(g.best,ok/10)
  }
 }
 const hidden=names.filter(g=>g.best<.5).map(g=>g.str+' at '+[R*atan2(g.at[0],g.at[1]),R*Math.asin(g.at[2]/len(g.at))].map(v=>v.toFixed(1)));
 assert.ok(names.length>150);assert.deepEqual(hidden,[],'Hidden lettering '+hidden);
 console.log('PASS:',names.length,'names, plates and signs can be read from the street')
}
assert.ok(endWrapCount>0&&insulationCount>endWrapCount);
console.log('PASS:',insulationCount,'insulation sections including',endWrapCount,'on end walls');
// Every wall is a sheet with real openings. Nothing may stand proud of an end
// wall reserved for a mural, and glass must sit behind the plaster.
{
 const saved=[buffer,fine,insulationCount,endWrapCount,seed];
 for(const side of [-1,1]){
  buffer=[];fine=[];flats(7.38,4.6,4,{artSide:side,number:5});
  let behind=0;
  for(const data of [buffer,fine])for(let i=0;i<data.length;i+=18){
   const xs=[0,6,12].map(a=>side*data[i+a]),ys=[1,7,13].map(a=>data[i+a]),zs=[2,8,14].map(a=>data[i+a]);
   if(min(...ys)>.7&&max(...ys)<10.4&&max(...zs.map(abs))<2.2)assert.ok(max(...xs)<3.7,'Clear mural surface');
   if(max(...zs)<2.2&&min(...zs)>1.95&&max(...xs.map(abs))<3.5)behind++
  }
  assert.ok(behind>40,'Recessed glazing')
 }
 [buffer,fine,insulationCount,endWrapCount,seed]=saved
}
assert.equal(new Set(shelterStops.map(q=>q.label)).size,7);
assert.equal(posters.length,4);
assert.ok(len(sub(resolve(northEnd.axis(-2,-.71)),northEnd.axis(-2,-.71)))*R>3,'No walking into the pond');
for(let t=1.55;t<5.45;t+=.1){
 const p=northEnd.axis(jettyX,t);
 assert.ok(len(sub(resolve(p),p))*R<.01,'Walkable jetty')
}
for(let s of [-1,1])assert.ok(resolve([0,0,s]).every(Number.isFinite),'Polar seam');
console.log('PASS: bank, jetty, pole crossings,',wallArt.length,'murals, 17 signposts and four advertising boards');
for(let i=0;i<stops.length;i++){
  const [name,x,z]=stops[i];
  hooks.keydown({code:'KeyM'});assert.equal(dialog.open,true);
  assert.ok($('#story').innerHTML.includes(name));
  $('#story').onclick({target:{closest:()=>({dataset:{stop:String(i)}})}});
  assert.equal(dialog.open,false);
  tick(42);
  const diagram=walkMap();
  assert.equal((diagram.match(/<button/g)||[]).length,20);
  assert.ok(diagram.split('class="pin here"')[1].split('>')[0].includes('data-stop="'+i+'"'),name+' position indicator');
  assert.ok(len(sub(resolve(player.n),player.n))<1e-4,'Arrival collision at '+name);
  assert.ok(len(sub(normal(x,z),player.n))<1e-6);
  assert.ok(Math.abs(arm-dist)<1e-3,'Obstructed view at '+name);
  assert.equal(memory,[1,3,2,4,5,6,7,8,9,10,11,-1,-1,-1,9,-1,12,13,14,15][i],name);
  assert.ok($('#recollection').hidden&&!readingOpen());
  assert.equal(dialog.open,false);
  if(memory>=0){
    openReading(memory);tick(12);
    assert.equal($('#memoryTitle').textContent,notes[memory].title);
    assert.equal($('#memoryPhoto').src,snapshot(notes[memory]).src);assert.equal($('#memoryAbout').textContent,snapshot(notes[memory]).about);
    assert.ok($('#typed').textContent.length>0);
    assert.equal($('#typed').textContent+$('#unwritten').textContent,notes[memory].text);assert.equal($('#memorySource').href,notes[memory].url);
    closeReading();}

  const prev=player.n;held.add('KeyW');tick(19);held.clear();
  assert.ok(len(sub(player.n,prev))*R>1,'First step at '+name);
}
for(const [lat] of footings){
 for(const dir of [1,-1]){
   const lon=dir===1?westBank-.98:eastBank+.98;
   player.n=normal(lon,lat);
   player.forward=player.dir=mul([cos(lon/R),-sin(lon/R),0],dir);
   held.add('KeyW');tick(124);held.clear();
   const end=atan2(player.n[0],player.n[1])*R;
   assert.ok(dir>0?end>eastBank:end<westBank,'Bridge at '+lat+' dir '+dir+' ended at '+end);
   assert.ok(Math.abs(Math.asin(player.n[2])*R-lat)<1.62)
 }
}
for(let z of [-30,-7,5,22,45]){
 const bank=resolve(normal(westBank+.12,z));
 assert.ok(atan2(bank[0],bank[1])*R<westBank)
}
const railA=railPoint(stationX-10,-14.4),railB=railPoint(stationX+10,-14.4);
assert.ok(Math.abs(railA[0]-railB[0])<1&&railA[1]-railB[1]>18);
assert.ok(railA[0]<stationX);
assert.ok(stationX<parkX&&parkX<laneX&&laneX<0&&flowerX>0&&marketX<westBank&&wineryX>eastBank);
for(let z of [worksZ-.9,worksZ+.94]){
 const n=normal(0,z);
 assert.ok(len(sub(n,resolve(n)))*R>.51,'Open trench must be fenced')
}
go(true);blend=1;moveHome();tick();
const longArm=arm;
player.n=normal(0,-1.76);player.forward=onPlane(Z,player.n);
tick();assert.ok(arm<longArm);assert.ok(arm>=2.42);
player.n=spawn;player.forward=onPlane(mul(Z,-1),spawn);tick(100);assert.ok(arm>longArm-.02);
// What reaches the graphics card: twelve bytes a corner, broad triangles first.
{
 let corners=0,shared=0,worst=0,checked=0;
 for(const {order,start,end,steps} of cellsOf(staticBatches)){
  const {vertices,index,lo,span}=pack(order,start,end),S=new Uint16Array(vertices.buffer),B=vertices;
  assert.equal(index.length,(end-start)*3);assert.equal(steps[4],index.length);
  for(let g=1;g<5;g++)assert.ok(steps[g]>=steps[g-1]);
  corners+=index.length;shared+=vertices.length/12;
  for(let i=start;i<end;i+=11){
   const t=order(i),group=steps.findIndex(n=>(i-start)*3<n);assert.equal(slimGroup(t.a,t.j),group);
   for(let v=0;v<3;v++){
    const k=index[(i-start)*3+v],from=t.a.subarray(t.j+v*6,t.j+v*6+6),mark=B[k*12+11];assert.ok(k<vertices.length/12);
    for(let c=0;c<3;c++)worst=max(worst,abs(lo[c]+S[k*6+c]/65535*span[c]-from[c]));
    const tone=[0,1,2].map(c=>B[k*12+8+c]/200);
    const [r,g,b]=[mark===3?tone[0]+2:mark===4?tone[0]+4:mark===5?-tone[0]:mark===8?tone[0]+6:tone[0],mark===2?tone[1]+2:mark===6?tone[1]+4:tone[1],mark===1?tone[2]+2:mark===7?tone[2]+4:tone[2]];
    assert.ok(max(abs(r-from[3]),abs(g-from[4]),abs(b-from[5]))<.0035,'Colour '+[r,g,b]+' '+[...from.slice(3)]);checked++
   }
  }
 }
 assert.ok(worst<.0004,'Rounding '+worst);assert.ok(shared<corners*.62);
 console.log('PASS:',checked,'packed corners within',(worst*1000).toFixed(2),'mm,',(shared*12e-6+corners*2e-6).toFixed(0),'MB on the card')
}
console.log('Geometry:',batches.length,'batches,',batches.reduce((n,b)=>n+b.data.length/18,0),'triangles,',blockers.length,'colliders');
// Exercise independent pointer IDs at actual phone widths, including rotation.
function contact(type,id,x,y){hooks[type]({type,pointerType:'touch',pointerId:id,button:0,clientX:x,clientY:y,cancelable:true,preventDefault(){}})}
for(const [w,h] of [[320,568],[393,852],[852,393],[768,1024]]){
 innerWidth=W=w;innerHeight=H=h;
 go(true);blend=1;tick();
 const startView=cam;
 // Upright the pad is in the middle, on its side it is under the left hand.
 const upright=h>=w,u=upright?w/2-30:16,v=h-24;
 contact('pointerdown',13,u,v);assert.equal(pad.id,13);
 assert.ok(parseFloat($('#pad').style.left)>=0&&parseFloat($('#pad').style.top)+100<h);
 contact('pointermove',13,u,v-2);assert.equal(Math.hypot(...stick),0);
 contact('pointermove',13,u,v-52);assert.ok(stick[1]>.98);
 contact('pointerdown',77,.78*w,h*.42);contact('pointerup',77,.78*w,h*.42);
 assert.equal(goal,null,'Second finger must not set a destination');
 contact('pointerdown',36,.7*w,h*.4);contact('pointermove',36,.7*w+47,h*.4-21);
 tick(8);assert.ok(dot(cam.ez,startView.ex)>0&&dot(cam.ez,startView.ey)>0,'Swipe up-right looks up-right');
 assert.ok(len(sub(spawn,player.n))*R>.45);
 contact('pointerdown',63,upright?w/2:w*.22,h-40);assert.equal(pad.id,13);
 contact('pointercancel',36,.8*w,h*.36);assert.equal(drag,null);assert.ok(stick[1]>.95);
 contact('lostpointercapture',13,u+10,v-46);assert.equal(pad,null);assert.equal(stick[1],0);
 contact('pointerdown',71,u,v);contact('pointermove',71,u+48,v);
 hooks.blur();assert.equal(stick[0],0);assert.equal(pad,null);
 contact('pointerdown',23,w*.72,h*.4);contact('pointercancel',23,w*.72,h*.4);
 assert.equal(goal,null);
 // A finger on the open picture turns the view and leaves the hero in place.
 const still=player.n,ahead=player.forward;
 contact('pointerdown',24,upright?w*.2:w*.7,h*.35);contact('pointermove',24,(upright?w*.2:w*.7)+60,h*.35);tick(6);
 assert.equal(pad,null);assert.ok(len(sub(player.n,still))*R<.001&&dot(ahead,player.forward)<.97);contact('pointercancel',24,0,0);
 // The camera swings round behind a hero who is steered sideways, keeps its
 // place on a straight walk and never spins on a walk towards the viewer.
 for(const [dx,dy,least,most] of [[0,-44,0,.02],[44,0,.9,2.6],[-44,0,-2.6,-.9],[0,44,-.2,.2]]){
  moveHome();player.n=normal(laneX,-6);player.forward=player.dir=onPlane(mul(Z,-1),player.n);walker.reset();swing=0;lookedAt=-9;
  contact('pointerdown',40,u,v-20);contact('pointermove',40,u+dx,v-20+dy);
  let turned=0;for(let i=0;i<60;i++){const f=player.forward;tick();turned-=atan2(dot(cross(f,player.forward),player.n),dot(f,player.forward))}
  assert.ok(turned>=least-1e-3&&turned<=most,'Follow '+[dx,dy]+' '+turned);
  // A look around takes over at once.
  contact('pointerdown',41,upright?w*.2:w*.7,h*.35);contact('pointermove',41,(upright?w*.2:w*.7)+9,h*.35);tick(24);const g=player.forward;tick(6);
  assert.ok(dot(g,player.forward)>.9995,'Hand on the view '+[dx,dy]);
  contact('pointercancel',41,0,0);contact('pointercancel',40,0,0)
 }
}
// One button holds the rest of the controls.
go(true);assert.ok($('#sheet').hidden);$('#menu').onclick();assert.ok(menuOpen&&!$('#sheet').hidden);
for(const act of ['places','album','reset','back','sound','help']){
 let pressed=0;$('#'+act).click=()=>pressed++;if(!menuOpen)$('#menu').onclick();
 $('#sheet').onclick({target:{closest:()=>({dataset:{act}})}});assert.equal(pressed,1);assert.equal(menuOpen,act==='sound')
}
contact('pointerdown',5,200,200);assert.ok(!menuOpen,'A touch outside closes the menu');contact('pointercancel',5,200,200);
$('#menu').onclick();hooks.keydown({code:'Escape'});assert.ok(!menuOpen&&mode);
console.log('PASS: thumb ownership, camera behind the hero, one menu, edge limits, dead zone, simultaneous movement and view, lost capture, cancellations and blur across four viewports');
// A phone may never report a release, and the app around the page may move its
// bars in the middle of a swipe. The next finger always works.
{
 let stamp=5000;const finger=(type,id,x,y,isPrimary=true)=>hooks[type]({type,pointerType:'touch',pointerId:id,isPrimary,button:0,clientX:x,clientY:y,timeStamp:stamp+=16,cancelable:true,preventDefault(){}});
 innerWidth=W=393;innerHeight=H=738;go(false);const swipe=id=>{const from=homeAngle;finger('pointerdown',id,120,400);for(let i=1;i<9;i++)finger('pointermove',id,120+12*i,400);return Math.round((from-homeAngle)/.006)};
 assert.equal(swipe(90),96);assert.ok(drag,'Held on purpose');assert.equal(swipe(91),96,'A lost release stops the globe');
 {const from=homeAngle;hooks.blur();finger('pointermove',91,246,400);assert.ok(abs(from-homeAngle-.18)<1e-9,'Blur takes the finger away')}
 finger('pointerup',91,246,400);assert.ok(!drag);
 // Left alone, the town turns on slowly the way it was pushed.
 for(let i=0;i<120;i++)update(.05);const from=homeAngle;for(let i=0;i<200;i++)update(.05);assert.ok(from-homeAngle>.45&&from-homeAngle<.56,'Turns by itself '+(from-homeAngle));
 go(true);blend=1;finger('pointerdown',92,196,700);finger('pointermove',92,196,640);assert.ok(stick[1]>.9);
 finger('pointerdown',93,300,300,false);assert.equal(pad.id,92,'A second finger must not take the walk');finger('pointerup',93,300,300,false);
 finger('pointerdown',94,196,700);assert.equal(pad.id,94,'A lost release stops the walk');finger('pointerup',94,196,700);assert.ok(!pad&&!drag&&!stick[1]);
 console.log('PASS: a lost release, a blur in mid-swipe, a globe that turns by itself')
}
innerWidth=393;innerHeight=852;
go(true);readingMotion.matches=true;openReading(14);
assert.equal(reading.state,'finished');assert.equal($('#typed').textContent,notes[14].text);
readingMotion.matches=false;
go(false);tick();assert.equal(blend,0);
assert.ok($('#recollection').hidden);assert.equal(reading.id,-1);
console.log('PASS: reduced motion and reset');assert.equal(mode,false);
// Every garment, hairstyle and bag can be cut, is whole and has sound bones.
{
 let cuts=0;
 const check=(spec,grain=2.6)=>{
  const f=tailored(spec,grain),n=f.m.length,name=JSON.stringify(spec);cuts++;
  assert.ok(f.i.length>9000&&f.i.length<120000&&f.i.every(v=>v<n),'Size '+f.i.length+' '+name);
  for(const list of [f.p,f.n,f.w,f.dye,f.look])for(let i=0;i<list.length;i++)if(!Number.isFinite(list[i]))assert.fail('Not a number '+name);
  let top=0,low=9;
  for(let v=0;v<n;v++){
   assert.ok(abs(f.w[v*4]+f.w[v*4+1]+f.w[v*4+2]+f.w[v*4+3]-1)<1e-5);assert.equal(shares(f.w,v*4).reduce((a,b)=>a+b),255);
   if(!gone(f.look,f.joints.head,f.m[v],f.p[v*3],f.p[v*3+1],f.p[v*3+2])){top=max(top,f.p[v*3+1]);low=min(low,f.p[v*3+1])}
  }
  assert.ok(top>1.84&&top<2.08&&low>-.02&&low<.03,'Height '+top+' '+low+' '+name);
  // Smooth sides: the normal of a facet agrees with the normals of its corners.
  let bad=0;for(let t=0;t<f.i.length;t+=3){const q=[0,1,2].map(k=>{const v=f.i[t+k]*3;return [f.p[v],f.p[v+1],f.p[v+2]]}),c=cross(sub(q[1],q[0]),sub(q[2],q[0])),m=[0,1,2].reduce((s,k)=>{const v=f.i[t+k]*3;return add(s,[f.n[v],f.n[v+1],f.n[v+2]])},O);if(len(c)>1e-6&&abs(dot(unit(c),unit(m)))<.5)bad++}
  assert.ok(bad<f.i.length/3*.07,'Creases '+bad+' of '+f.i.length/3+' '+name);
  return f
 };
 for(const k in wardrobe)for(let i=0;i<wardrobe[k].length;i++)if(i!==plainHero[k])check({...plainHero,[k]:i});
 // Cloth may stretch over a joint but never tears, whatever the hero does.
 go(true);blend=1;
 const wear=[{},{top:4,legs:1,style:7,carry:1},{top:5,legs:3,style:8},{top:1,legs:2,build:2}];
 for(const change of wear){
  walker.dress({...plainHero,...change},1.75);const f=walker.parts[0].figure,length=(p,a,b)=>Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2]);
  for(const action of ['stand','walk','run','jump','watch']){
   moveHome();player.step=0;player.gait=0;
   for(let i=0;i<40;i++)walker.advance(1/60,action==='walk'?1.7:action==='run'?4.97:0,0,false);
   if(action==='watch')for(let i=0;i<500;i++)walker.advance(1/60,0,0,false);
   if(action==='jump'){player.jump=.8;player.vy=2;for(let i=0;i<20;i++)walker.advance(1/60,0,0,false)}
   for(let k=0;k<(action==='walk'||action==='run'?8:1);k++){
    if(action==='walk'||action==='run'){player.step=k*TAU/8;walker.advance(0,action==='walk'?1.7:4.97,0,false)}
    const q=bent(walker.parts[0]);let longest=0;
    for(let t=0;t<f.i.length;t+=3)for(let e=0;e<3;e++){const a=f.i[t+e],b=f.i[t+(e+1)%3];longest=max(longest,length(q,a,b)-length(f.p,a,b)*heroScale)}
    assert.ok(longest<(change.legs===3?.17:.1),'Torn cloth '+longest.toFixed(3)+' '+action+' '+JSON.stringify(change))
   }
   player.jump=player.vy=0
  }
 }
 walker.dress({...plainHero});
 // The wardrobe screen: open, choose, keep, and ignore a spoiled record.
 openCloset();assert.ok(closet.open&&!$('#closet').hidden);
 for(let i=0;i<60;i++){camera(.05);walker.advance(.05,0,0,false)}assert.ok(dot(cam.ez,player.dir)<-.5,'The hero faces the viewer');
 assert.ok(dot(unit(transform(walker.joints.head,[0,0,-1],0)),cam.ez)<-.9,'The hero looks at the viewer');
 // The profile: a straight forehead, a nose in front of the lips, a chin that
 // stands well ahead of the neck, and an ear behind the middle of the head.
 {
  const f=tailored({...plainHero,style:9},1.45),h=f.joints.head,front=(a,b)=>{let z=0;for(let v=0;v<f.m.length;v++)if(f.m[v]===0){const y=f.p[v*3+1]-h[13];if(y>=a&&y<b&&abs(f.p[v*3]-h[12])<.02)z=min(z,f.p[v*3+2]-h[14])}return -z};
  const brow=front(.14,.18),nose=front(.086,.098),lips=front(.056,.064),chin=front(.002,.01),neck=front(-.05,-.028);
  assert.ok(nose-lips>.003&&nose-lips<.014,'Nose before the lip '+(nose-lips));assert.ok(nose-brow>.015&&nose-brow<.032,'Nose '+(nose-brow));
  assert.ok(lips-chin>.009&&lips-chin<.022,'Lips before the chin '+(lips-chin));assert.ok(chin-neck>.075,'Chin over the neck '+(chin-neck));
  // No gap anywhere in the middle of the face: a needle pushed in from the
  // front goes through the skin once and stays inside the head.
  for(const face of [f,tailored({...plainHero,style:9},2.5)])for(let y=.004;y<.2;y+=.0031)for(const x of [.0007,.0041,-.0083]){
   const hits=[],X=h[12]+x,Y=h[13]+y;
   for(let t=0;t<face.i.length;t+=3){
    const v=face.m[face.i[t]];if(v!==0&&v!==10)continue;
    const [a,b,c]=[0,1,2].map(k=>{const o=face.i[t+k]*3;return [face.p[o],face.p[o+1],face.p[o+2]]}),d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(abs(d)<1e-12)continue;
    const u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d,w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;if(u<0||w<0||u+w>1)continue;
    const z=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*w;if(z-h[14]<-.03&&!gone(face.look,h,v,X,Y,z))hits.push(z)
   }
   hits.sort((a,b)=>a-b);assert.ok(hits.length>0&&hits.at(-1)-hits[0]<.007,'Gap in the face at '+[x,y]+' '+hits.map(z=>(z-h[14]).toFixed(3)))
  }
 }
 $('#closetBody').onclick({target:{closest:()=>({dataset:{key:'top',value:'5'},parentNode:{scrollLeft:0}})}});assert.equal(walker.spec.top,5);
 const was=player.n;held.add('KeyW');tick(20);held.clear();
 for(closet.tab=0;closet.tab<closetTabs.length;closet.tab++){paintCloset();for(const [k,,names] of closetTabs[closet.tab][1])if(names)assert.equal(names.length,choices(k),k)}
 closet.tab=0;for(let i=0;i<12;i++){$('#closetLuck').onclick();for(const k in plainHero)assert.ok(walker.spec[k]>=0&&walker.spec[k]<choices(k))}
 hooks.keydown({code:'Escape'});assert.ok(!closet.open&&mode);$('#closetPlain').onclick();
 for(const bad of ['{','null','{"top":99,"skin":"x","legs":-1,"hair":2.5}']){store['bakhmut-hero']=bad;recallHero();for(const k in plainHero)assert.equal(walker.spec[k],mainHero[k])}
 assert.deepEqual(Object.keys(mainHero),Object.keys(plainHero));for(const k in mainHero)assert.ok(mainHero[k]<choices(k),k);
 store['bakhmut-hero']=JSON.stringify({...plainHero,style:4});recallHero();assert.equal(walker.spec.style,4);walker.dress({...plainHero});
 go(false);tick();blend=0;tick();
 console.log('PASS:',cuts,'cuts of clothes and hair, sound bones, no torn cloth in five motions, wardrobe choices kept')
}
// Motion poses share a single skeleton across both rendering paths.
go(true);blend=1;
{
 const joint=key=>walker.joints[key],pt=key=>transform(joint(key),O);
 const above=key=>dot(sub(pt(key),transform(avatar,O)),player.n)/heroScale;
 const gaze=()=>dot(unit(transform(joint('head'),[0,0,-1],0)),player.n);
 const verify=()=>{
   for(const b of walker.parts)assert.ok(b.pose().every(Number.isFinite));
   for(const side of [-1,1]){
     for(const [from,to,L] of [['thigh','calf',.455],['calf','shoe',.437],['upper','fore',tailor.size.upper],['fore','hand',tailor.size.fore]]){
       const end=transform(joint(from+side),[0,-L,0]);
       assert.ok(len(sub(end,pt(to+side)))<1e-5,from+' joint separated')
     }
   }
 };
 assert.ok(walker.parts.length===1&&above('head')>1.5);
 // Check actual vertex heights in world units, including the model scale.
 const crown=(parts,n,floor,head)=>{
   let top=0;
   for(const b of parts){
     // The bent skin itself, without what the scissors leave out.
     if(b.figure){
       const f=b.figure,q=bent(b);
       for(let i=0;i<f.m.length;i++)if(!gone(f.look,f.joints.head,f.m[i],f.p[i*3],f.p[i*3+1],f.p[i*3+2]))top=max(top,dot(n,q.subarray(i*3,i*3+3))-R-floor);
       continue
     }
     if(head!==undefined)continue;
     const m=b.pose(),v=b.data;
     if(head&&m!==head)continue;
     for(let i=0;i<v.length;i+=6)top=max(top,dot(n,transform(m,v.subarray(i,i+3)))-R-floor)
   }
   return top
 };
 const height=crown(walker.parts,player.n,walker.support(player.n));
 assert.ok(height>1.76&&height<1.86);
 residents.prepare({...cam,walk:0}); // Pose distant walkers at their current location.
 for(const actor of residents.all)if(!actor.seat&&!actor.scene){
   const h=crown(actor.parts,actor.n,actor.floor,actor.joints.head);
   assert.ok(h>1.52&&h<1.94,actor.role+' height '+h)
 }
 assert.ok(flatHeight(7.14)/4>height*1.48&&floorPitch===2.76);
 // Storeys of the houses that are known from photographs and the press.
 const storeys=(x,z)=>{const n=normal(x,z);return Math.round((max(...blockers.filter(b=>len(sub(b.n,n))*R<.3).map(b=>b.h))-.4)/floorPitch)};
 for(const [x,z,n] of [[yardX-5.45,-12.16,5],[yardX+5.45,-12.16,5],[yardX-11,-1.59,5],[yardX+11,-1.59,5],[-117.75,-17.93,5],[-86.41,-36.22,9]])assert.equal(storeys(x,z),n,'Storeys at '+x+','+z);
 assert.equal(blockers.filter(b=>abs(b.h-9*floorPitch-.4)<.01).length,3,'Three houses of nine storeys');
 assert.ok(abs(upperRoof(4.43)-3.79-2*floorPitch)<.001);
 const facing=player.forward;
 camera(0);const sun=cam.sun;
 player.forward=rot(facing,player.n,1.1);camera(0);
 assert.ok(dot(sun,cam.sun)>.999999,'Turning the camera must not move the sun');
 player.forward=facing;camera(0);
 console.log('PASS: people, floors and lighting in world space');
 // The tower stands at the far wing, so the glance is lower than overhead.
 tick(188);assert.ok(gaze()>.075,'Look up at square clock');
 tick(328);assert.ok(above('hand-1')>1.23&&gaze()<-.34,'Check wristwatch');
 for(const id of [1,2,6]){
   arrive(id);tick(215);assert.ok(gaze()>.125,'Look up at '+stops[id][0]);
 }
 for(const speed of [1.74,2.6,4.97]){
   moveHome();
   for(let j=0;j<90;j++)walker.advance(1/60,speed,0,false);
   let highest=0,previous=null;
   for(let i=0;i<=120;i++){
     player.step=i*TAU/120;walker.advance(0,speed,0,false);
     verify();
     const h=above('shoe1'),hip=above('waist');
     assert.ok(h>.091);
     if(previous!==null)assert.ok(abs(hip-previous)<.01,'Abrupt vertical motion');
     previous=hip;highest=max(highest,h);
     if(i===0)assert.ok(dot(sub(pt('shoe1'),pt('shoe-1')),player.dir)>0 &&
       dot(sub(pt('hand1'),pt('hand-1')),player.dir)<0,'Arms should oppose legs')
   }
   if(speed<2)assert.ok(highest<.33);
   if(speed>4)assert.ok(highest>.5)
 }
 moveHome();held.add('KeyW');hooks.keydown({code:'ShiftLeft'});tick(30);
 const walking=len(sub(player.n,spawn))*R;
 assert.ok(walking>.82&&walking<.93);
 hooks.keyup({code:'ShiftLeft'});const mid=player.n;tick(30);
 assert.ok(len(sub(mid,player.n))*R>2.39);
 tick(175);assert.equal(player.gait,0,'Feet settle against the fountain');
 moveHome();stick[1]=.35;tick(30);
 assert.ok(abs(walking-len(sub(player.n,spawn))*R)<.01);
 stick[1]=0;tick(42);assert.equal(player.gait,0);
 hop();tick(16);verify();assert.ok(above('shoe1')>.24&&above('shoe-1')>.24);
 while(player.jump>0){tick();verify()}
 assert.ok(above('waist')<.91,'Absorb landing');
 tick(44);assert.ok(above('waist')>.962);
 moveHome();held.add('KeyD');tick(4);verify();
 assert.ok(abs(dot(joint('chest').slice(4,7),cross(player.dir,player.n)))>.048);
 arrive(2);verify();assert.equal(player.step,0);assert.equal(player.gait,0);
 assert.ok(abs(above('shoe1')-.092)<.002&&abs(above('shoe-1')-.092)<.002);
 console.log('PASS: adult rig, glances at four landmarks, wristwatch, walk, jog, turn, landing and restart')
}
// A complete return trip for every pedestrian. All the meshes in a group
// must share one pose during each shadow and colour pass.
{
 go(false);
 const people=residents.all.filter(p=>!p.scene),paths=people.filter(p=>p.path);
 assert.equal(people.length,9);assert.equal(paths.length,3);
 const find=role=>people.find(p=>p.role===role);
 const overview={eye:[0,145,0],ez:[0,-1,0],walk:0};
 const seen=new Set(),heights=[],gestures=[[],[]];
 const xyz=(m)=>m.slice(12,15);
 const close=(a,b,e=.003)=>assert.ok(len(sub(a,b))<e,'Detached prop '+len(sub(a,b)));
 const clear=n=>{
   const x=atan2(n[0],n[1])*R,z=Math.asin(n[2])*R;
   assert.ok(!waterAt(x,z,.32),'Resident in water');
   assert.ok(len(sub(n,resolve(n)))*R<.004,'Scenery collision');
   for(const s of stops)assert.ok(len(sub(n,normal(s[1],s[2])))*R>.84,'Blocked arrival '+s[0]);
   for(const b of nearby)if(dot(n,b.n)>.99)
     assert.ok(len(sub(n,b.n))*R>b.w+.33,'Person on road')
 };
 const nearby=roads.flatMap(([,w,path])=>roadSections(path).map(q=>({n:normal(q.x,q.z),w})))
    .filter(q=>people.some(p=>dot(q.n,p.n)>.85));
 for(const p of people.filter(p=>p.seat)){
   assert.ok(audit.seats.some(b=>dot(b.back,p.forward)>.99&&len(sub(p.n,b.n))*R<.6),'Seat is missing');
 }
 const period=max(...paths.map(p=>2*p.half));
 for(let i=0;i<=Math.ceil(period*10);i++){
   const before=paths.map(p=>p.n);
   for(let n=0;n<2;n++){time+=.05;residents.advance(.05)}
   residents.prepare(overview);
   for(const [id,p] of paths.entries()){
     assert.ok(len(sub(p.n,before[id]))*R<=p.path[1]*.101,'Speed discontinuity');
     if(p.weight>.85)seen.add(p.role+(p.forward[2]>0?'back':'out'));
     if(p.rest>.4&&p.weight<.01)seen.add(p.role+'rest')
   }
   for(const p of people){
     const j=p.joints,get=k=>xyz(j[k]),grip=s=>transform(j['wrist'+s],[0,-.331,0]);
     assert.ok(p.active&&p.shown);
     for(const b of p.parts)assert.ok(b.pose().every(Number.isFinite));
     for(const side of [-1,1]){
       const dist=(a,b)=>len(sub(get(a+side),get(b+side)))/p.scale;
       assert.ok(abs(dist('thigh','calf')-.455)<.0001);
       assert.ok(abs(dist('calf','foot')-.437)<.0001);
       assert.ok(abs(dist('arm','wrist')-.315)<.0001);
       assert.ok(len(get('foot'+side))-R-p.floor>.089*p.scale);
       if(p.role==='reader')close(grip(side),transform(j.prop,[side*.233,-.02,.059]));
       if(p.role==='angler')close(grip(side),transform(j.prop,side>0?[.041,0,.124]:[-.052,0,-.03]))
     }
     if(!p.seat&&(p.path?i%3===0:i===0))clear(p.n);
     if(p.role==='dog'){
       if(i%3===0)clear(p.pet);
       close(grip(1),get('lead0'));
       for(let l=0;l<2;l++)close(transform(j['lead'+l],[0,-1,0]),get('lead'+(l+1)));
       close(transform(j.lead2,[0,-1,0]),transform(j.dogBody,[0,.156,-.189]))
     }
     if(p.role==='traveller'){
       close(grip(-1),transform(j.prop,[-.028,-.049,0]));
       close(grip(1),transform(j.case,[-.028,.93,-.003]));
       if(!i)clear(p.suitcase)
     }
     if(p.role==='basket'||p.role==='flowers')close(grip(1),get('prop'));
     if(p.role==='coffee'){
       close(grip(1),transform(j.prop,[.046,0,0]));
       heights.push(len(get('prop')))
     }
     if(p.role==='friend')gestures[+(p.partner>0)].push(len(grip(p.partner)));
     if(p.role==='angler'){
       close(transform(j.line,[0,-1,0]),get('float'));
       const n=unit(get('float')),x=atan2(n[0],n[1])*R;
       assert.ok(x>westBank&&x<eastBank)
     }
   }
 }
 assert.equal(seen.size,9);assert.ok(max(...heights)-min(...heights)>.25);
 for(const g of gestures)assert.ok(max(...g)-min(...g)>.23);
 assert.ok(gestures[0].every((v,i)=>v<min(...gestures[0])+.13||gestures[1][i]<min(...gestures[1])+.13));
 // A pedestrian meets the hero, yields and then continues once the lane clears.
 const shopper=find('basket');
 for(let n=0;n<650&&!(shopper.clock>1&&shopper.clock<3);n++)residents.advance(.06);
 go(true);
 player.n=unit(add(shopper.n,shopper.forward,2.5/R));
 for(let n=0;n<120;n++)residents.advance(.05);
 assert.ok(len(sub(shopper.n,player.n))*R>.85&&shopper.weight<.01);
 const old=shopper.n;moveHome();
 for(let n=0;n<24;n++)residents.advance(.05);
 assert.ok(len(sub(shopper.n,old))*R>1);
 const cafe=find('coffee'),outside=unit(add(cafe.n,cafe.forward,.66/R));
 assert.ok(len(sub(residents.pass(outside,cafe.n),outside))*R<.002);
 assert.ok(len(sub(residents.pass(outside,unit(add(outside,cross(cafe.n,cafe.forward),.1/R))),outside))*R>.08);
 console.log('PASS: 9 residents, three return routes, benches, gestures, hand contacts, dog lead, fishing line, pedestrian yielding and side steps')
}
// Scenes on the way: everybody has room, moves without leaving it and speaks.
{
 const cast=residents.all.filter(p=>p.scene),scene=id=>scenes.list.find(s=>s.id===id),told=new Set();
 assert.equal(cast.length,99);assert.equal(scenes.list.length,74);
 // The texts: short notes, 5 to 9 turns in a conversation, no phrase twice.
 for(const s of scenes.list){
  for(const script of s.scripts){
   if(s.id!=='diver')assert.ok(s.cast.length>1?script.length>=5&&script.length<=9:script.length===1,'Turns in '+s.id);
   for(const [who,text] of script){assert.ok(s.cast[who]&&s.cast[who].name,'Speaker in '+s.id);assert.ok(text.length&&text.length<112,'Length '+text);if(text.length>9&&!/^(Га|Мяу|Мр)/.test(text)){assert.ok(!told.has(text),'Twice '+text);told.add(text)}}
   if(s.cast.length>1)assert.equal(new Set(script.map(l=>l[0])).size,s.cast.length===3&&script.length<7?new Set(script.map(l=>l[0])).size:s.cast.length,'Silent partner in '+s.id)
  }
  assert.ok(s.cast.length>1||s.id==='diver'||s.scripts.length>=3,'Too few phrases '+s.id);
  // At sunset, after dark and at dawn there are other words, by the same rules.
  for(const part of ['night','evening','morning'])assert.ok(s[part]||s.id==='diver'||s.only==='night','No '+part+' words '+s.id);
  for(const script of [...s.night||[],...s.evening||[],...s.morning||[]]){
   assert.ok(s.cast.length>1?script.length>=5&&script.length<=9:script.length===1,'Turns by night in '+s.id);
   for(const [who,text] of script){assert.ok(s.cast[who]&&text.length<112,'Night line '+s.id);if(text.length>9&&!/^(Га|Мяу|Мр)/.test(text)){assert.ok(!told.has(text),'Twice '+text);told.add(text)}}
  }
 }
 const ground=roads.flatMap(([,w,path])=>roadSections(path).map(q=>({n:normal(q.x,q.z),w})));
 const free=(n,who,r=.02)=>{
  const x=atan2(n[0],n[1])*R,z=Math.asin(n[2])*R;
  assert.ok(!waterAt(x,z,.2),who+' in water');assert.ok(len(sub(n,resolve(n)))*R<r,who+' inside scenery '+[x,z].map(v=>v.toFixed(1)));
  for(const s of stops)assert.ok(len(sub(n,normal(s[1],s[2])))*R>.84,who+' blocks arrival '+s[0]);
  for(const b of ground)if(dot(n,b.n)>.995)assert.ok(len(sub(n,b.n))*R>b.w,who+' on the road')
 };
 go(true);moveHome();
 const lazy=p=>p.seat||p.still||p.sunk||p===scenes.diver.p;
 for(const p of cast)if(!lazy(p))free(p.n,p.name,p.name==='Жива статуя'?1:.02);
 const ownSeat=['Дядько Толя','Петрович','Паша','Михайлович','Маестро Юхим'];
 for(const p of cast.filter(p=>p.seat&&!ownSeat.includes(p.name)))assert.ok(audit.seats.some(b=>dot(b.back,p.forward)>.99&&len(sub(p.n,b.n))*R<.7),'Seat is missing for '+p.name);
 // A minute and a half of play. Limbs keep their length, nobody runs away.
 const kept=new Map(cast.map(p=>[p,p.n])),movers=['Тимко','Соня','Листоноша Оксана','Баба Катя','Фотограф Вадим','Пані Віра','Пан Микола',...streetlife.routes.flatMap(w=>w.cast.map(p=>p.name))],overview={eye:[0,145,0],ez:[0,-1,0],walk:0,all:true};
 const carried=new Set(),ridden={};let returned=0,held=null;go(false);
 for(let i=0;i<900;i++){
  time+=.1;residents.advance(.1);scenes.advance(.1);
  const now=scenes.litter.find(k=>k.held)||null;if(now){carried.add(now.i);held=now}else if(held){if(held.state==='box')returned++;held=null}
  for(const k of scenes.litter)assert.ok(Math.hypot(k.xz[0]-sceneSpots.kittens[0],k.xz[1]-sceneSpots.kittens[1])<1.8,'Kitten is lost');
  if(i%6)continue;
  residents.prepare(overview);scenes.prepare(overview);
  for(const p of cast){
   if(p.hidden)continue;
   if(movers.includes(p.name)){if(i%18===0)free(p.n,p.name,p.name==='Баба Катя'?.12:.02);ridden[p.name]=max(ridden[p.name]||0,len(sub(p.n,kept.get(p)))*R)}
   else assert.ok(len(sub(p.n,kept.get(p)))*R<.001,p.name+' has moved');
   const j=p.joints,at=k=>j[k].slice(12,15);for(const m of Object.values(j))assert.ok(m.every(Number.isFinite),'Joint of '+p.name);
   for(const s of [-1,1])for(const [a,b,l] of [['thigh','calf',.455],['calf','foot',.437],['arm','wrist',.315]])assert.ok(abs(len(sub(at(a+s),at(b+s)))/p.scale-l)<.02,a+' of '+p.name+' '+len(sub(at(a+s),at(b+s)))/p.scale)
  }
 }
 assert.ok(carried.size>=3&&returned>=4,'Kittens '+[carried.size,returned]);
 assert.ok(ridden['Тимко']>4&&ridden['Соня']>4&&ridden['Листоноша Оксана']>2.8,'Nobody rides');
 for(const w of streetlife.routes)assert.ok(ridden[w.cast[0].name]>4,'Stands still '+w.cast[0].name);
 assert.ok(streetlife.brood.every(d=>d.m.every(Number.isFinite)));
 // Along every street the nearest neighbour is at most three seconds of running
 // away, and nobody but a few at the square and the market stands in a crowd.
 {
  const souls=scenes.list.filter(s=>s.id!=='diver'&&s.id!=='watch').map(s=>s.n()),far=[];let dense=0;
  for(const [name,,path] of roads)for(const q of roadSections(path)){const n=normal(q.x,q.z),d=min(...souls.map(p=>len(sub(p,n))*R));if(d>=17)far.push(name+' '+q.x.toFixed(0)+','+q.z.toFixed(0)+' '+d.toFixed(0))}
  assert.deepEqual(far,[],'Empty streets');
  for(const [i,a] of souls.entries())for(const b of souls.slice(i+1))if(len(sub(a,b))*R<7)dense++;assert.ok(dense<=9,'Crowded '+dense)
 }
 // No corner of the town is left without a soul.
 for(const s of stops)assert.ok(residents.all.some(p=>!p.hidden&&len(sub(p.n,normal(s[1],s[2])))*R<21),'Lonely stop '+s[0]);
 // Children stop for the hero.
 go(true);const kid=cast.find(p=>p.name==='Тимко');player.n=unit(add(kid.n,kid.forward,1.1/R));const wait=kid.n;
 for(let i=0;i<30;i++){residents.advance(.05);scenes.advance(.05)}assert.ok(len(sub(kid.n,wait))*R<.75,'Bicycle does not stop');
 // Pigeons take off, circle and come back.
 player.n=normal(sceneSpots.pigeons[0]+1.2,sceneSpots.pigeons[1]);scenes.advance(.05);assert.ok(scenes.flock.some(b=>b.fly));
 // One conversation: every line in turn, the hero silent, an early farewell.
 atClock(60);const ladies=scene('babusi');ladies.ready=0;ladies.turn=0;for(const s of scenes.list)if(s!==ladies)s.ready=time+1e6;scenes.diver.state='done';
 player.n=normal(sceneSpots.babusi[0],sceneSpots.babusi[1]+3.4);const heard=[];
 for(let i=0;i<900&&ladies.turn===0;i++){time+=.05;scenes.advance(.05);const l=$('#talkText').textContent;if(scenes.talk.shown&&l!==heard.at(-1)){heard.push(l);assert.equal($('#talkName').textContent,scenes.talk.who.name)}}
 assert.deepEqual(heard,ladies.scripts[0].map(l=>l[1]));assert.ok($('#talk').hidden);
 ladies.ready=0;scenes.advance(.05);assert.equal($('#talkText').textContent,ladies.scripts[1][0][1]);$('#talk').style.setProperty=()=>{};camera(0);scenes.paint();assert.ok($('#talk').style.transform.includes('translate3d('));
 player.n=normal(sceneSpots.babusi[0],sceneSpots.babusi[1]+13);scenes.advance(.05);assert.ok($('#talk').hidden&&!scenes.talk.scene,'Talking to an empty street');
 // Everybody else keeps silent until asked. Only three companies begin by themselves.
 assert.deepEqual(scenes.list.filter(s=>s.auto).map(s=>s.id).sort(),['babusi','diver','friends']);
 {
  innerWidth=393;innerHeight=852;scenes.diver.state='done';scenes.diver.clock=-1e9;const stop=player.n;let asked=0;
  for(const s of scenes.list){
   if(s.auto||s.only==='night'||s.cast[0].hidden)continue;
   for(const o of scenes.list)o.ready=o===s?0:time+1e6;s.turn=0;scenes.talk.scene=null;scenes.hush();
   const spot=s.n();player.n=unit(add(spot,X,(s.r-.4)/R));
   for(let i=0;i<40;i++){time+=.05;scenes.advance(.05);player.n=unit(add(s.n(),X,(s.r-.4)/R))}
   assert.ok(!scenes.talk.scene&&$('#talk').hidden,'Speaks unasked '+s.id);
   const a=scenes.asks.find(a=>a.scene===s);assert.ok(a&&a.first,'No dots over '+s.id);
   scenes.begin(a.scene);assert.equal(scenes.talk.scene,s);assert.equal($('#talkText').textContent,s.scripts[0][0][1]);
   scenes.advance(.05);assert.ok(!scenes.asks.some(a=>a.scene===s),'Dots over a speaking head');
   // The key turns the page. After the last line the dots come back.
   for(let i=0;i<s.scripts[0].length;i++)scenes.address();assert.ok(!scenes.talk.scene);assert.equal(s.turn,1);
   time+=1.3;player.n=unit(add(s.n(),X,(s.r-.4)/R));scenes.advance(.05);assert.ok(scenes.asks.some(a=>a.scene===s),'No second word from '+s.id);asked++
  }
  assert.ok(asked>40);
  // A touch on the person is as good as one on the dots.
  const man=scene('reader');for(const o of scenes.list)o.ready=o===man?0:time+1e6;const p=man.cast[0];player.n=unit(add(p.n,p.forward,3/R));player.forward=player.dir=onPlane(sub(p.n,player.n),player.n);blend=1;for(let i=0;i<9;i++)camera(.2);
  residents.prepare(cam);scenes.advance(.05);scenes.paint();const [lx,ly,lw,lh]=cam.lens,at=q=>{const v=sub(q,cam.eye),z=dot(v,cam.ez);return [(dot(v,cam.ex)*lx/z+lw+1)/2*innerWidth,(1-dot(v,cam.ey)*ly/z-lh)/2*innerHeight]};
  assert.ok(!scenes.pressed(5,840));assert.ok(scenes.pressed(...at(p.joints.chest.slice(12,15))));assert.equal(scenes.talk.scene,man);
  scenes.talk.scene=null;scenes.hush();for(const s of scenes.list)s.ready=time+1e6;player.n=stop
 }
 // Every memorable place has its mark: outside the walls, in sight of the place
 // where the story belongs, and a touch on it opens that very story.
 {
  assert.equal(placeMarks.length,notes.length);const stay=player.n;
  for(const m of placeMarks){
   const front=m.front||unit(notes[m.i].p);player.n=front;m.side=-1;if(!m.free)m.q=null;const q=markPoint(m),h=len(q)-R-hillAt(R*atan2(m.n[0],m.n[1]),R*Math.asin(m.n[2]));
   assert.ok(q.every(Number.isFinite)&&h>2.5&&h<6,'Height of the mark '+m.i);
   for(const b of blockers)if(b.w>.4&&b.d>.4&&b.h>h&&dot(b.n,m.n)>.98)assert.ok(abs(dot(sub(m.n,b.n),b.right))*R>b.w-.05||abs(dot(sub(m.n,b.n),b.back))*R>b.d-.05,'Mark inside a wall '+m.i+' '+notes[m.i].title);
   assert.ok(len(sub(m.n,unit(notes[m.i].p)))*R<13,'Mark far from its story '+m.i);
   player.n=resolve(unit(add(m.n,onPlane(sub(front,m.n),m.n),6/R)));player.forward=player.dir=onPlane(sub(m.n,player.n),player.n);blend=1;for(let k=0;k<9;k++)camera(.2);for(let k=0;k<9;k++){time+=.05;gatherBadges()}
   const b=badges.find(b=>b.kind&&b.i===m.i);assert.ok(b&&b.x>0&&b.x<innerWidth&&b.y>-40&&b.y<innerHeight,'Mark out of the picture '+m.i);openReading(m.i);assert.equal($('#memoryTitle').textContent,notes[m.i].title);
   for(let k=0;k<9;k++){time+=.05;gatherBadges()}assert.ok(!badges.length,'Marks behind the open window');closeReading()
  }
  player.n=stay
 }
 // Night: the same place has other words, the watchman comes on duty.
 player.n=normal(sceneSpots.babusi[0],sceneSpots.babusi[1]+3.4);dusk.level=1;ladies.ready=0;ladies.turn=0;scenes.advance(.05);assert.equal($('#talkText').textContent,ladies.night[0][0][1]);
 scenes.talk.scene=null;scenes.hush();ladies.ready=time+1e6;const guard=scene('watch');guard.ready=0;player.n=unit(add(guard.n(),X,2/R));
 dusk.level=0;scenes.advance(.05);assert.ok(!scenes.talk.scene,'The watchman speaks by day');advanceNight(.01);assert.ok(nightlife.watch.hidden);
 dusk.level=1;scenes.advance(.05);assert.ok(!scenes.talk.scene&&scenes.address());assert.equal(scenes.talk.scene,guard);scenes.talk.scene=null;scenes.hush();guard.ready=time+1e6;dusk.level=0;
 // A whole day on foot: the sun moves without leaps, every hour has its words.
 {
  const seen=[],order=[];let before=null,sunk=0,risen=0;atClock(60);ladies.ready=time+1e6;
  let lap=0;for(let i=0;i<8900;i++){
   const was=dusk.clock;advanceClock(.05);if(!lap&&was<60&&dusk.clock>=60)lap=i*.05;dusk.level=heaven(dusk.clock).level;const [az,el]=dusk.sun,d=[cos(el)*cos(az),cos(el)*sin(az),sin(el)];
   if(before)assert.ok(len(sub(d,before))<.022,'The light leaps at '+dusk.clock);before=d;assert.ok(el>.35&&el<1.2);
   for(const v of [...dusk.sunTint,...dusk.shadeTint,...dusk.haze,dusk.level])assert.ok(v>=0&&v<1.2,'Tint at '+dusk.clock);
   if(dusk.disc[2]>.9){if(dusk.warm&&dusk.disc[1]<-.3)sunk++;if(dusk.rose&&dusk.disc[1]>.1)risen++}
   if(dusk.part!==order.at(-1))order.push(dusk.part)
  }
  assert.deepEqual(order,['day','evening','night','morning','day']);assert.ok(abs(lap-440)<1,'A day lasts '+lap);assert.ok(sunk&&risen,'Sunset '+sunk+' sunrise '+risen);
  for(const [c,part] of [[200,'evening'],[300,'night'],[430,'morning']]){atClock(c);ladies.ready=0;ladies.turn=0;player.n=normal(sceneSpots.babusi[0],sceneSpots.babusi[1]+3.4);scenes.talk.scene=null;scenes.hush();scenes.advance(.05);assert.equal($('#talkText').textContent,ladies[part][0][0][1]);seen.push(part)}
  scenes.talk.scene=null;scenes.hush();ladies.ready=time+1e6;
  // The button: evening in about seven seconds, then the morning, then on foot.
  for(const [from,goal,most] of [[60,240,8],[240,0,7],[10,240,12]]){atClock(from);skipHours();let t=0;while(dusk.rush&&t<30){advanceClock(.05);t+=.05}assert.ok(t<most&&abs(dusk.clock-goal)<.5,'Rush from '+from+' took '+t+' to '+dusk.clock)}
  atClock(60);skipHours();advanceClock(.05);skipHours();for(let t=0;t<30&&dusk.rush;t+=.05)advanceClock(.05);assert.ok(dusk.clock<1&&!dusk.level,'Second thoughts lead to the morning');
  go(false);atClock(60);advanceClock(5);assert.equal(dusk.clock,60);go(true);atClock(60);assert.equal(dusk.part,'day')
 }
 // How people move: upright on the standing leg, no leaps of a hand when somebody
 // starts to speak, no jerk at the end of the pavement, hands on their things.
 {
  go(false);atClock(60);const all=scenes.list.flatMap(s=>s.cast.map(p=>[s,p])).filter(([s,p])=>residents.all.includes(p)&&!p.hidden&&s.id!=='diver'&&s.id!=='kittens'),inside=(p,q)=>{const m=basis(p.n,p.forward,p.floor+(p.lift||0)),v=sub(q,m.slice(12,15));return [dot(v,m.slice(0,3)),dot(v,m.slice(4,7)),dot(v,m.slice(8,11))]};
  const sunk=new Map();const was=new Map();let fastest=[0],turning=[0],stiff=0,knees=0;
  for(let i=0;i<1100;i++){
   time+=1/30;residents.advance(1/30);scenes.advance(1/30);
   for(const s of scenes.list){const k=floor(i/70)%(2*s.cast.length);for(const [j,p] of s.cast.entries()){p.told=(p.told||0)+((k===2*j?1:0)-(p.told||0))*(1-Math.exp(-.2));p.saying=p.told}}
   residents.prepare(overview);
   for(const [s,p] of all){
    const j=p.joints,hands=[-1,1].map(k=>inside(p,transform(j['wrist'+k],[0,-.331,0]))),b=was.get(p);
    if(b&&i>5){hands.forEach((h,k)=>{const v=len(sub(h,b.hands[k]))*30;if(v>fastest[0])fastest=[v,p.name]});const t=abs(angle(p.yaw-b.yaw))*30;if(t>turning[0])turning=[t,p.name]}
    was.set(p,{hands,yaw:p.yaw});
    // An arm that sinks into the own chest looks like an arm that is missing.
    if(j.body)for(const k of [-1,1]){const m=j.body,w=j['wrist'+k],deep=y=>{const v=sub(transform(w,[0,y,0]),m.slice(12,15)),q=[0,4,8].map(o=>dot(v,m.slice(o,o+3))/dot(m.slice(o,o+3),m.slice(o,o+3)));return q[1]>-.05&&q[1]<.46&&(q[0]/.15)**2+(q[2]/.115)**2<1};if(deep(0)||deep(-.17)||deep(-.331)){const key=p.name+' '+k;sunk.set(key,(sunk.get(key)||0)+1)}}
    if(p.weight>.99&&!p.quick&&p.roll===undefined&&streetlife.routes.some(w=>w.cast.includes(p)))for(const k of [-1,1]){const f=(p.phase/TAU+(k<0?.5:0))%1;if(f>.2&&f<.36){const a=j['thigh'+k].slice(12,15),c=j['calf'+k].slice(12,15),e=j['foot'+k].slice(12,15),bend=180-Math.acos(clamp(dot(unit(sub(a,c)),unit(sub(e,c))),-1,1))*57.3;stiff++;knees+=bend;assert.ok(bend<30,'Creeping '+p.name+' '+bend)}}
   }
   for(const [,p] of all)p.saying=0
  }
  assert.ok(fastest[0]<8,'Hand leaps '+fastest);assert.ok(turning[0]<6.6,'Jerks round '+turning);assert.deepEqual([...sunk].filter(([,n])=>n>165),[],'Arms inside the chest');assert.ok(stiff>200);
  // A shirt over a shirt: only the strip in the opening shows, no skin under sleeves.
  const tee=(x,y,z)=>outside(4,x,y,z,x,y-1.571,z,3,-.1,.158,0,0,0,0,.2)>0;assert.ok(!tee(0,1.2,-.12)&&tee(.14,1.25,-.05)&&tee(.1,1.2,.1));
  // Every garment fits into its box: nothing of a pattern ends in a flat cut.
  for(const legs of [0,1,2,3]){const f=tailored({...plainHero,legs,build:2},2.5),low=new Map();for(let i=0;i<f.m.length;i++)if(f.m[i]===tailor.M.bottom&&f.p[i*3+1]>.2&&f.p[i*3+1]<.6){const k=floor(f.p[i*3+1]*25),x=abs(f.p[i*3]);low.set(k,max(low.get(k)||0,x))}
   const j=f.joints;for(const [k,x] of low){const y=(k+.5)/25,c=j.calf1,t=clamp((c[13]-y)/tailor.size.shin),cx=c[12]+(j.shoe1[12]-c[12])*t;if(legs===1&&y<.45)assert.ok(x>cx+.075,'Trousers cut off at '+y+' '+(x-cx))}}
  // Whoever stands between the camera and the hero is left out as a whole.
  go(true);blend=1;camera(.1);const guest=all.find(([,p])=>p.name==='Пан Орест')[1],stay=player.n;player.n=unit(add(guest.n,X,3/R));camera(.1);const back={...cam,eye:add(mul(unit(add(guest.n,X,-1.6/R)),R+1.7),[0,0,0]),walk:1};residents.prepare(back);assert.ok(guest.veiled&&!guest.shown);player.n=unit(add(guest.n,Z,3/R));residents.prepare(back);assert.ok(!guest.veiled);player.n=stay;
  // The queue for kvass stands on the side of the square and does not block it.
  const barrel=scene('kvass').cast;for(const p of barrel)assert.ok(R*Math.asin(p.n[2])<16.4&&R*Math.asin(p.n[2])>15,'Kvass on the wrong side');
  console.log('PASS: hands no faster than',fastest[0].toFixed(1),'m/s, turns',turning[0].toFixed(1),'rad/s, standing knee',(knees/stiff).toFixed(0)+'°')
 }
 // The New Year balcony hangs over a free piece of street, and its owner stands in it.
 const feast=nightlife.party,host=scene('newyear').cast[0],from=feast.b.m.slice(8,11);assert.ok(feast.h>2.3&&feast.h<4.4);
 assert.ok(abs(len(host.n)-1)<1e-9&&abs(host.floor+host.lift-feast.h)<.06,'Floor of the balcony');assert.ok(dot(host.forward,from)>.98,'He looks at the wall');
 for(const k of [1.9,2.6,3.6]){const n=unit(add(feast.p,from,k));assert.ok(len(sub(n,resolve(n)))*R<.03,'No place under the balcony')}
 // The map of light: bright under the lamps, dark behind the walls.
 {
  const work=bakeLamps();let r,steps=0;do{r=work.next();steps++}while(!r.done);for(const p of [[0,0],[125,3],[-90,-55],[47,30],[-124,-52]]){const n=normal(...p),q=unfold(n);assert.ok(len(sub(refold(...q),n))<1e-9,'Unfolding '+p)}
  const px=n=>{const q=lampTexel(n)*4;return max(r.value[q],r.value[q+1],r.value[q+2])};
  const posts=dusk.lamps.filter(l=>l.post);assert.ok(posts.length>40&&steps>dusk.lamps.length,'Lamps '+posts.length);
  for(const l of posts)assert.ok(px(unit(l.p))>150,'Dark lamp at '+[R*atan2(l.p[0],l.p[1]),R*Math.asin(unit(l.p)[2])].map(v=>v.toFixed(1))+' '+px(unit(l.p)));
  // No company sits in the dark.
  for(const s of scenes.list)if(!['diver','watch'].includes(s.id)&&!s.cast[0].path&&!streetlife.routes.some(w=>w.cast===s.cast)){const n=s.n(),best=max(...[0,1,2,3,4,5,6,7].map(k=>px(unit(add(n,add(mul(onPlane(X,n),cos(k*PI/4)),mul(cross(onPlane(X,n),n),sin(k*PI/4))),1/R)))),px(n));assert.ok(best>70,'In the dark: '+s.id+' '+best)}
  let lit=0;for(let i=0;i<r.value.length;i+=4)if(r.value[i]>30)lit++;const share=lit*4/r.value.length;assert.ok(share>.03&&share<.4,'Share of light '+share);
  console.log('PASS:',posts.length,'street lamps of',dusk.lamps.length,'lights,',(share*100).toFixed(0)+'% of the town lit, a balcony in tinsel')
 }
 // The man in the river: up to the shoulders, three rounds, a rest after each,
 // and then the first one again.
 const store2=()=>d.scene.turn%3+':'+d.scene.at,d=scenes.diver;assert.equal(d.scene.scripts.length,3);d.scene.at=0;d.state='wait';d.look=0;d.scene.turn=0;d.scene.ready=Infinity;player.n=normal(46.7,16);player.forward=onPlane(sub(normal(50,16),player.n),player.n);
 let high=-9;
 for(let round=0;round<4;round++){
  // He never goes on by himself. The arrow, or the key, brings the next line.
  const states=new Set(),lines=[],shore=player.n,step=()=>{time+=.05;scenes.advance(.05);states.add(d.state);if(d.state==='talk'){high=max(high,d.p.lift);assert.ok(waterAt(R*atan2(d.p.n[0],d.p.n[1]),R*Math.asin(d.p.n[2]),-.9))}},open=()=>scenes.talk.scene===d.scene;
  for(let i=0;i<200&&!open();i++)step();
  for(let k=0;k<d.scene.scripts[round%3].length;k++){
   assert.ok(open());lines.push($('#talkText').textContent);for(let i=0;i<(k===1?700:60);i++)step();assert.equal($('#talkText').textContent,lines.at(-1),'Does not wait');
   if(k===2&&round<2){
    // Whoever walks away finds him later at the same line.
    player.n=normal(30,16);for(let i=0;i<60;i++)step();assert.ok(!open()&&d.p.hidden&&d.state==='done','Stays without a listener');
    player.n=shore;for(let i=0;i<200&&!open();i++)step();assert.equal($('#talkText').textContent,lines.at(-1),'Lost the thread');assert.equal(store2(),round%3+':2')
   }
   scenes.address()
  }
  for(let i=0;i<60&&d.state!=='done';i++)step();
  assert.deepEqual([...states].filter(q=>q!=='wait'),round<2?['rise','talk','sink','done']:['rise','talk','sink','done']);assert.deepEqual(lines,d.scene.scripts[round%3].map(l=>l[1]));assert.equal(d.scene.at,0);
  for(let i=0;i<200;i++)scenes.advance(.05);assert.ok(d.p.hidden&&d.state==='done','No rest');d.clock=d.rest;scenes.advance(.05);assert.equal(d.state,'wait')
 }
 // Clear water: far from both bridges, the railway and the ends of the river.
 for(const [x,z] of [[52,-21],[52,-18],[52,0],[50,2.6],[52,30.6],[53,28],[52,47.5],[52,-49]])assert.ok(!scenes.clearWater(normal(x,z),x,z),'Comes up under a bridge '+x+','+z);
 for(const [x,z] of [[52,-10],[51.5,12],[52,40]])assert.ok(scenes.clearWater(normal(x,z),x,z));
 assert.equal(d.p.spec.hook,1);
 assert.ok(high>-.86&&high<-.7,'Depth '+high);
 // Leave after the first words, and he keeps the round.
 {const turn=d.scene.turn;for(let i=0;i<60;i++){time+=.05;scenes.advance(.05)}assert.equal(d.state,'talk');player.n=normal(20,16);for(let i=0;i<60;i++){time+=.05;scenes.advance(.05)}assert.equal(d.scene.turn,turn);assert.equal(d.state,'done')}
 d.clock=-1e9;
 for(const s of scenes.list)s.ready=0;d.scene.ready=Infinity;scenes.hush();scenes.talk.scene=null;moveHome();go(false);
 console.log('PASS:',scenes.list.length,'scenes,',told.size,'phrases,',carried.size,'kittens carried home,',returned,'returns, one man who comes back')
}
// Exploration: every stamp can be reached on foot and the letters form a full
// tour. The upper terrace has to be climbed, not walked through.
{
 go(true);blend=1;
 assert.equal(finds.length,25);album.found.clear();album.letter=0;album.toasts.length=0;
 for(const [i,f] of finds.entries()){
  assert.ok(f[7].length>30&&/^[0-9a-f]{6}$/.test(f[6]),'Stamp '+f[0]);
  assert.ok(len(sub(f.n,resolve(f.n)))*R<f[5]-.6,'Unreachable stamp '+f[0]);
  const [x,z,...view]=f[8],n=normal(x,z);
  assert.ok(len(sub(n,resolve(n)))*R<.01,'Blocked viewpoint '+f[0]);
  arriveAt(n,...view);tick(3);
  player.n=resolve(f.n);player.forward=onPlane(mul(Z,-1),player.n);walker.reset();
  tick(75);
  if(i!==2)assert.ok(album.found.has(i),'Stamp not collected '+f[0])
 }
 album.found.delete(2);
 player.n=normal(parkX+.82,-.9);player.forward=player.dir=onPlane(mul(Z,-1),player.n);walker.reset();
 assert.ok(player.floor<.4);held.add('KeyW');
 // Keep to the side: the man with the dog may be coming down the middle.
 for(let i=0;i<9&&player.floor<=hill.h-.05;i++)tick(30);held.clear();
 assert.ok(player.floor>hill.h-.05,'Stairs lead to the terrace');tick(60);
 player.n=resolve(finds[2].n);player.forward=player.dir=onPlane(mul(Z,-1),player.n);walker.reset();tick(45);assert.equal(album.found.size,25);
 // The western side is closed by the coach station itself.
 for(const [x,z] of [[hill.x1+.8,-9],[-39,hill.z1+.8],[-33,hill.z0-.8]]){
  player.n=normal(x,z);assert.ok(hillAt(x,z)===0);
  player.forward=player.dir=onPlane(sub(normal(wheelX,-10),player.n),player.n);walker.reset();
  held.add('KeyW');tick(45);held.clear();assert.ok(player.floor<.6,'Retaining wall at '+[x,z])
 }
 for(let i=0;i<letters.length;i++){
  assert.equal(album.letter,i);
  const n=letterTarget();assert.ok(n,'Addressee '+letters[i].to);
  if(letters[i].at){
   const m=at(...letters[i].at,0,letters[i].face),front=resolve(unit(add(n,m.slice(8,11),1/R)));
   assert.ok(len(sub(front,n))*R<2.2,'Blocked letter box '+letters[i].to);player.n=front
  }else player.n=resolve(unit(add(n,onPlane(X,n),1.4/R)));
  player.forward=onPlane(mul(Z,-1),player.n);walker.reset();tick(3)
 }
 assert.equal(album.letter,letters.length);assert.equal(letterTarget(),null);tick(4);
 openAlbum();assert.equal(($('#story').innerHTML.match(/data-find/g)||[]).length,25);
 $('#story').onclick({target:{id:'wipe',closest:()=>null}});
 assert.equal(album.found.size,0);assert.equal(album.letter,0);dialog.close();
 console.log('PASS: 25 stamps, terrace stairs and walls, eleven letters and a fresh start')
}
go(false);
console.log('PASS: mesh, cameras, walking, fountain collision, jump, reset, tap, drag, touch, 31 memory zones, 20 arrivals, trench and three bridges, menu, arm occlusion, orbit');
`;
vm.runInNewContext(src+suite,{assert,console,store,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},document:{querySelector:el,body:el('body')},window:{addEventListener:(k,h)=>hooks[k]=h},innerWidth:1280,innerHeight:800,matchMedia:()=>({matches:false}),hooks});
// The canvas renderer runs without a browser or a native canvas package.
let picture;
const portable={
 getBoundingClientRect:()=>({width:393,height:852}),addEventListener(){},setPointerCapture(){},
 getContext:k=>k==='webgl2'?null:{
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData:image=>{picture=image.data}
 }
};
const skyPen=new Proxy({},{get:(o,k)=>()=>{}});
const skyMock={getContext:()=>skyPen};
const platform={
  console,navigator:{},window:{addEventListener(){},buildAtOnce:true},document:{body:el('body'),querySelector:s=>s==='#view'?portable:s==='#sky'?skyMock:el(s)},
  innerWidth:393,innerHeight:852,devicePixelRatio:3,matchMedia:q=>({matches:q.includes('pointer')}),
  assert,requestAnimationFrame(){},pixels:()=>picture
};
vm.runInNewContext(script+`
assert.ok(soft);assert.equal(tier,1);assert.ok(staticBatches.every(b=>b.steps[4]*6===b.data.length));
assert.ok(W*H<=357000&&W>=393);
go(true);blend=1;
for(let i=0;i<stops.length;i++){
 arrive(i);time+=.2;update(.016);camera(.016);render(time);
 const p=pixels();
 let count=0;for(let n=3;n<p.length;n+=4)if(p[n])count++;
 assert.ok(count>W*H*.21,stops[i][0]+' is blank');
 assert.ok(count<W*H*.98,stops[i][0]+' is obstructed');
 // Check that a resident actually contributes to the portrait view even
 // when depth-tested against the hero, street furniture and buildings.
 const focus={0:'flowers',1:'traveller',2:'dog',3:'basket',4:'angler',9:'coffee'}[i];
 if(focus){
   const actor=residents.all.find(person=>person.role===focus);
   const before=new Uint32Array(p.buffer).slice();
   actor.shown=false;soft.paint();actor.shown=true;
   const after=new Uint32Array(pixels().buffer);
   let changed=0;
   for(let n=0;n<after.length;n++)if(before[n]!==after[n])changed++;
   assert.ok(changed>(i===2?600:210),'Hidden resident at '+stops[i][0]+' '+changed)
 }
 if(i===0){
    const shown=staticBatches.filter(b=>inFrame(b,I)).reduce((sum,b)=>sum+drawCount(b)/3,0);
    console.log('Static triangles visible at start:',shown);
    assert.ok(shown<135000)
 }
}
console.log("PASS: no-WebGL fallback, all 20 scenes, portrait buffers, visibility");
`,platform);
