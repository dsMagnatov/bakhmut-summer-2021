// Vehicles and machinery. The same idea as in the houses: openings are cut
// through the body, glass sits behind a rubber seal, wheels stand in real
// wells, and the small fittings are drawn near the viewer only.
const rubber='27353b',tread='33444a',seal='2b3b41',chrome='c9d2d3',carGlass='46636d',amberLamp='f2a02c',redLamp='d8433a',clearLamp='fbf3d3';
// Lettering on a moving body has no fixed place in the town.
function unlisted(fn){const n=lettering.length,was=matt;matt=true;fn();matt=was;lettering.length=n}
// A rounded rectangle seen from above.
function deckLine(l,w,r,n=3){
 const o=[];
 for(const [i,sx,sz] of [[0,1,1],[1,-1,1],[2,-1,-1],[3,1,-1]])for(let k=0;k<=n;k++){const a=(i+k/n)*PI/2;o.push([sx*(l/2-r)+r*cos(a),sz*(w/2-r)+r*sin(a)])}
 return o
}
// Rounded outlines stacked upwards. Rows: inset, height, colour of the band below.
function shell(l,w,r,rows,{cap=true,n=3,skip}={}){
 let last=null;
 for(const [k,y,c] of rows){
  const L=l-2*k,D=w-2*k,q=deckLine(L,D,clamp(r-k*.5,.015,min(L,D)/2-.004),n).map(([x,z])=>[x,y,z]);
  if(last)for(let i=0;i<q.length;i++){const j=(i+1)%q.length;if(!skip||!skip(i,q[i],q[j],n))quad(last[i],last[j],q[j],q[i],c)}
  last=q
 }
 if(cap)for(let i=1;i+1<last.length;i++)tri(last[0],last[i],last[i+1],rows.at(-1)[2])
}
const onFlat=(i,a,b,n)=>i%(n+1)===n;
const atEnds=k=>(i,a,b)=>!(abs(a[0])>k&&abs(b[0])>k&&a[0]*b[0]>0);
// The four flat sides between the rounded corners. `m` mirrors the far side.
function flanks(l,w,r,fn){
 for(const [i,x,z,a,q] of [[0,0,w/2,0,l-2*r],[1,l/2,0,PI/2,w-2*r],[2,0,-w/2,PI,l-2*r],[3,-l/2,0,-PI/2,w-2*r]])object(local(x,0,z,0,a),()=>fn(q,i,i===2?-1:1))
}
// A body in bands of colour with holes for doors, windows and wheels.
function carBody(l,w,r,bands,ops,front){
 flanks(l,w,r,(q,i,m)=>{for(const [a,b,c] of bands)skin(q,a,b,ops(i,m).filter(o=>!o.arch||o.y>a-.001&&o.y<b),c)});
 for(const [a,b,c] of bands)shell(l,w,r,[[0,a],[0,b,c]],{cap:false,skip:(i,p,q,n)=>onFlat(i,p,q,n)||front&&p[0]>0});
 for(const [a,b,c] of front||[])shell(l,w,r,[[0,a],[0,b,c]],{cap:false,skip:(i,p,q,n)=>onFlat(i,p,q,n)||p[0]<0})
}
// A body of revolution round z. Rows: radius, distance outwards, colour.
function turned(x,y,z,s,rows,n=14){
 const p=(r,o,i)=>[x+r*cos(i*TAU/n),y+r*sin(i*TAU/n),z+s*o];
 for(let k=1;k<rows.length;k++){
  const [r,o]=rows[k-1],[q,e,c]=rows[k];
  for(let i=0;i<n;i++)if(q<.002)tri(p(r,o,i),p(r,o,i+1),p(0,e,0),c);else quad(p(r,o,i),p(r,o,i+1),p(q,e,i+1),p(q,e,i),c)
 }
}
// A tyre with shoulders, a dished rim, a hub and its nuts. z is the outer face.
function roadWheel(x,y,z,s,r,w,{rim='d5d9d3',hub='8f9c9f',nuts=6,n=16,lugs=0}={}){
 turned(x,y,z,s,[[r*.58,-w],[r*.96,-w,rubber],[r,-w*.84,tread],[r,-w*.16,tread],[r*.95,0,rubber],[r*.66,.008,rubber],[r*.63,-.02,tint(rim,.8)],[r*.55,-.05,rim],[r*.34,-.022,rim],[r*.3,.02,hub],[r*.12,.034,hub],[0,.036,tint(hub,.8)]],n);
 detail(()=>{
  for(let i=0;i<nuts;i++){const a=i*TAU/nuts,p=o=>[x+r*.43*cos(a),y+r*.43*sin(a),z+s*o];rod(p(-.05),p(.004),max(.014,r*.05),hub,5)}
  rod([x+r*.6*cos(2),y+r*.6*sin(2),z-s*.02],[x+r*.52*cos(2),y+r*.52*sin(2),z+s*.02],.009,rubber,4);
  for(let i=0;i<n;i++)object(local(x,y,z-s*w/2,0,0,(i+.5)*TAU/n),()=>box(r*cos(PI/n)+.002,0,0,.012,.024,w*.66,rubber))
 });
 for(let i=0;i<lugs;i++)for(const k of [-1,1])object(local(x,y,z-s*w*(.5+k*.24),0,0,(i+(k>0?.5:0))*TAU/lugs),()=>object(local(r*.99,0,0,k*.5),()=>{
  const d=w*.25,t=.07;quad([t,-.03,-d],[t,-.03,d],[t,.03,d],[t,.03,-d],tread);for(const e of [-1,1])quad([t,e*.03,-d],[t,e*.03,d],[-.03,e*.06,d],[-.03,e*.06,-d],tread);quad([t,-.03,d],[t,.03,d],[-.03,.06,d],[-.03,-.06,d],tread);quad([t,-.03,-d],[t,.03,-d],[-.03,.06,-d],[-.03,-.06,-d],tread)
 }))
}
const wheelWell=(x,y0,axle,r)=>({x,y:y0,w:2*r,h:axle+r-y0,arch:true});
function wellInside(o,lip,d=.32){
 reveal(o,ink,d);panel(o.x,o.y+o.h/2,-d,o.w,o.h,ink);
 archEdge(o,(a,b)=>{
  const c=[o.x,o.y+o.h-o.w/2],m=v=>[c[0]+(v[0]-c[0])*1.1,c[1]+(v[1]-c[1])*1.1],A=m(a),B=m(b);
  quad([...a,.022],[...b,.022],[...B,.022],[...A,.022],lip);quad([...A,.022],[...B,.022],[...B,0],[...A,0],lip)
 })
}
// Glass behind a rubber seal, with slanting light and an optional top vent.
let cabinLight=false;
function carPane(o,{d=.045,g:tone=carGlass,vent=0,cloth=null,rider=null,light=1}={}){
 const {x,y,w,h}=o,l=x-w/2,t=y+h,at=cabinLight?homely:c=>c,g=at(tone);if(cloth)cloth=at(cloth);
 reveal(o,seal,d);panel(x,y+h/2,-d,w,h,g);
 if(rider)passenger(x+w*rider[0],y,-d+.004,min(w,h*.95),rider[1],tone);
 if(cloth)for(const s of [-1,1]){panel(x+s*w*.38,y+h*.5,-d+.006,w*.24,h,cloth);detail(()=>panel(x+s*w*.36,y+h*.5,-d+.009,.014,h,tint(rgb(cloth).map((v,i)=>i===2&&v>3.9?v-4:v),.84)))}
 const k=min(w*.7,h*.8),q=(a,b)=>quad([l+.03,t-.03-k*a,-d+.01],[l+.03,t-.03-k*b,-d+.01],[l+.03+k*b,t-.03,-d+.01],[l+.03+k*a,t-.03,-d+.01],at(tint(tone,1.36)));
 if(light){q(.45,.8);q(.9,1)}
 if(vent){bar(x,y+h*.72,w,.028,-d,seal,.03);detail(()=>stub(x+w*.18,y+h*.76,-d,.09,.03,.05,chrome))}
 detail(()=>{for(const s of [-1,1]){stub(x+s*(w/2+.012),y+h/2,0,.024,h+.048,.014,seal);stub(x,y+h/2+s*(h/2+.012),0,w+.048,.024,.014,seal)}})
}
// Somebody by the window, seen through tinted glass.
function passenger(u,y,z,k,coat,g){
 const mix=(a,t)=>rgb(a).map((v,i)=>v*t+rgb(g)[i]*(1-t)),skin=mix('d9a583',.62),hair=mix(['3a2b28','6b4a34','b98a4a'][abs(Math.round(u*7))%3],.7),c=mix(coat,.62);
 detail(()=>{
  const p=[[-.27,0],[-.25,.2],[-.15,.29],[.15,.29],[.25,.2],[.27,0]].map(([a,b])=>[u+a*k,y+b*k,z]);for(let i=1;i+1<p.length;i++)tri(p[0],p[i],p[i+1],c);
  quad([u-.055*k,y+.27*k,z+.001],[u+.055*k,y+.27*k,z+.001],[u+.055*k,y+.38*k,z+.001],[u-.055*k,y+.38*k,z+.001],tint(skin,.86));
  circle(u,y+.5*k,z+.001,.15*k,hair,11);circle(u+.012*k,y+.465*k,z+.002,.118*k,skin,11)
 })
}
// Folding leaves with long glass, a rubber joint and grab rails.
function busDoor(o,c,leaves){
 const {x,y,w,h}=o,d=.07,q=w/leaves;
 reveal(o,tint(c,.7),d);panel(x,y+h/2,-d,w,h,c);
 for(let i=0;i<leaves;i++){
  const u=x-w/2+q*(i+.5);
  for(const [a,b] of [[.07,.4],[.46,.94]]){
   panel(u,y+h*(a+b)/2,-d+.012,q-.1,h*(b-a),carGlass);
   const k=min(q-.12,h*(b-a)*.6),l=u-(q-.1)/2+.01,t=y+h*b-.02;quad([l,t-k*.5,-d+.02],[l,t-k,-d+.02],[l+k,t,-d+.02],[l+k*.5,t,-d+.02],tint(carGlass,1.36))
  }
  stub(u+q/2-.012,y+h/2,-d,.024,h,.03,seal);
  detail(()=>{const e=u+(i%2?-1:1)*(q/2-.07);rod([e,y+h*.36,-d+.05],[e,y+h*.62,-d+.05],.012,gold,5)})
 }
 stub(x,y-.03,-.02,w,.05,.1,iron);
 detail(()=>{stub(x,y+h+.05,0,w+.1,.035,.05,chrome);stub(x-w/2-.06,y+h*.62,0,.05,.09,.02,redLamp)})
}
function lamp(x,y,r,c,rim=chrome,z=0){turned(x,y,z,1,[[r*1.25,0],[r*1.25,.03,rim],[r,.036,rim],[r*.94,.016,c],[0,.034,typeof c==='string'?tint(c,1.06):c]],12)}
function louvres(x,y,w,h,n,c,z=0){stub(x,y,z,w,h,.014,c);detail(()=>{for(let i=0;i<n;i++)quad([x-w*.44,y-h*.42+h*.84*(i+.1)/n,z+.045],[x+w*.44,y-h*.42+h*.84*(i+.1)/n,z+.045],[x+w*.44,y-h*.42+h*.84*(i+.85)/n,z+.018],[x-w*.44,y-h*.42+h*.84*(i+.85)/n,z+.018],tint(c,.72))})}
function cover(x,y,w,h,c,z=0){stub(x,y,z,w,h,.014,c);stub(x+w*.34,y+h*.22,z+.014,.06,.03,.016,iron)}
function rungs(x,y0,y1,z,w,c,n=max(3,Math.round((y1-y0)/.24))){
 for(const s of [-1,1])rod([x+s*w/2,y0,z],[x+s*w/2,y1,z],.018,c,5);
 for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.5)/n;rod([x-w/2,y,z],[x+w/2,y,z],.014,c,4)}
}
const row=(a,b,n,y,h,gap=.08)=>Array.from({length:n},(_,i)=>{const w=(b-a-gap*(n-1))/n;return {x:a+w/2+i*(w+gap),y,w,h}});
const flip=(o,m)=>m<0?{...o,x:-o.x}:o;
function mirrorArm(s,y,out,c=iron){
 const u=s*.02;rod([0,y+.12,0],[u+s*out*.6,y+.16,.2],.016,c,5);rod([u+s*out*.6,y+.16,.2],[u+s*out,y+.1,.2],.016,c,5);
 box(s*out,y-.06,.2,.15,.32,.06,c);panel(s*out,y-.06,.168,.12,.28,'9fb9bf')
}
function wipers(x,y,k){
 detail(()=>{for(const s of [-1,1]){rod([x+s*k,y,.03],[x+s*k-k*.55,y+k*.95,.03],.011,ink,4);rod([x+s*k-k*.75,y+k*.5,.026],[x+s*k-k*.45,y+k*1.35,.026],.009,ink,4)}})
}
// ---- The city trolleybus. x runs forward, the doors are on +z --------------
function bus(){
 trolleyWires();finish();cabinLight=true;const on=shining;
 const l=6.42,w=1.7,r=.24,low='237fa2',top='ffbd36',roof='f9eed5',wells=[1.62,-1.62].map(x=>wheelWell(x,.28,.37,.45));
 const doors=[{x:2.52,y:.33,w:.7,h:1.45},{x:0,y:.33,w:1.02,h:1.45},{x:-2.52,y:.33,w:.7,h:1.45}];
 const right=[...row(.6,2.08,2,.98,.76),...row(-2.08,-.6,2,.98,.76)],left=[...row(-2.9,2.02,6,.98,.76),{x:2.5,y:.94,w:.8,h:.8}];
 const back={x:0,y:1,w:1.1,h:.66},mouth={x:0,y:.96,w:w-2*r,h:.9};
 carBody(l,w,r,[[.28,.84,low],[.84,.91,roof],[.91,1.92,top]],(i,m)=>i===1?[mouth]:i===3?[back]:(m>0?[...wells,...doors,...right]:[...wells,...left].map(o=>flip(o,-1))),
  [[.28,.84,low],[.84,.91,roof],[.91,.96,top],[.96,1.68,carGlass],[1.68,1.86,ink],[1.86,1.92,top]]);
 box(0,.27,0,l-.5,.1,w-.24,ink);
 // The bumpers go round the corners.
 shell(l,w,r,[[-.01,.26],[-.06,.28,iron],[-.06,.42,iron],[0,.45,iron]],{cap:false,skip:atEnds(l/2-r-.02)});
 flanks(l,w,r,(q,i,m)=>{
  if(i===0||i===2){
   for(const o of wells){const p=flip(o,m);wellInside(p,tint(low,.8));object(local(p.x,.37,-.03),()=>roadWheel(0,0,0,1,.36,.23,{rim:'dfe1da'}))}
   (i?left:right).forEach((o,j)=>carPane(flip(o,m),{vent:1,rider:[[.1,'b9694a'],,[-.12,'7a9a8a'],[.05,'5f7fa6'],,[.12,'c9a14a'],[0,'4f7a6a']][(j+i)%7]}));
   if(!i)for(const [j,o] of doors.entries())busDoor(o,'e8b04a',j===1?4:2);
   stub(0,1.8,0,q,.03,.035,tint(top,.86));
   detail(()=>{
    // A moulding, hatches, reflectors, side lamps and the fleet number.
    stub(0,.875,0,q,.026,.026,chrome);
    for(const [u,k] of i?[[.62,.62],[-.05,.62],[-.72,.5],[2.5,.6],[-2.5,.6]]:[[.84,.4],[-.84,.4]])cover(m*u,.58,k,.36,tint(low,1.07));
    for(const u of [-2.9,-1.06,1.06,2.9])stub(m*u,.38,0,.09,.045,.018,amberLamp);
    unlisted(()=>write('021',m*(i?.62:-.84),.58,.03,.12,roof,{gap:8}))
   })
  }else if(i===1){
   panel(0,1.32,.001,mouth.w,.72,carGlass);panel(0,1.77,.001,mouth.w,.18,ink);
   for(const [u,k] of [[-.55,.62],[.12,.5]])quad([u,1.66-k,.008],[u,1.6-k*.5,.008],[u+k*.55,1.66,.008],[u+k*.1,1.66,.008],tint(carGlass,1.36));
   passenger(.32,.97,.006,.66,'5a7d96',carGlass);detail(()=>{const p=k=>[.32+.13*cos(k*PI/6),1.04+.13*sin(k*PI/6),.012];for(let k=0;k<6;k++)rod(p(k),p(k+1),.012,ink,4)});
   stub(0,1.32,0,.04,.72,.02,seal);stub(0,.965,0,q,.03,.03,seal);stub(0,1.68,0,q,.03,.03,seal);wipers(0,.98,.3);
   unlisted(()=>write('БАХМУТ',0,1.77,.01,.14,on('ffb43a'),{gap:12,always:true}));
   for(const s of [-1,1]){lamp(s*.47,.64,.085,on(clearLamp));lamp(s*.24,.64,.06,on(clearLamp));stub(s*.6,.8,0,.1,.05,.03,amberLamp);object(local(s*.62,0,0),()=>mirrorArm(s,1.5,.3))}
   louvres(0,.6,.24,.2,4,tint(low,.8));detail(()=>{stub(0,.35,.06,.36,.09,.012,roof);unlisted(()=>write('021',0,.35,.076,.07,ink));rod([.4,.33,.06],[.4,.33,.13],.03,iron,6)})
  }else{
   carPane(back,{});stub(0,1.79,0,.5,.09,.03,ink);
   for(const s of [-1,1]){lamp(s*.5,.76,.055,on(redLamp));lamp(s*.5,.62,.05,amberLamp);lamp(s*.5,.5,.045,roof);
    // Rope catchers keep the poles from flying up.
    rod([s*.2,.98,.02],[s*.2,.98,.16],.085,iron,10);rod([s*.2,1.06,.12],[-s*.27,3.42,.6],.008,ink,3,.008,false)}
   louvres(0,.6,.62,.3,5,low);rungs(.43,.98,1.98,.07,.2,iron);stub(0,.36,.06,.34,.08,.012,roof)
  }
 });
 // Roof: a drip rail, hatches, a resistor box and the two trolley poles.
 shell(l,w,r,[[-.02,1.9],[-.02,1.94,roof],[.03,1.96,roof],[.07,2.05,roof],[.17,2.12,roof],[.42,2.16,roof]]);
 for(const [x,k] of [[2.1,.62],[-1.5,.5]]){box(x,2.17,0,k,.06,.62,tint(roof,.92));detail(()=>{box(x,2.21,0,k-.08,.03,.54,roof);for(const s of [-1,1])box(x+s*k*.3,2.2,.32,.05,.05,.04,iron)})}
 object(local(1.15,2.15,0),()=>{shell(.86,.92,.06,[[0,0],[0,.2,'93a1a0'],[.05,.24,'a8b5b3']]);flanks(.86,.92,.06,(q,i)=>detail(()=>{for(let k=-3;k<=3;k++)stub(k*q/8,.11,0,.03,.14,.012,iron)}))});
 box(.2,2.19,0,.56,.08,.7,'839089');cyl(.3,2.24,0,.2,.08,iron,12);
 for(const s of [-1,1]){
  rod([.34,2.2,.21*s],[-3.81,3.45,.27*s],.034,iron,6,.024);rod([.42,2.28,.21*s],[.18,2.28,.21*s],.06,ink,8);
  // Springs under the pole, the insulated head and its shoe on the wire.
  detail(()=>{for(const k of [-.05,.05])rod([.62,2.26,.21*s+k],[.16,2.27,.21*s+k],.02,'b9c2c2',6);for(let j=0;j<6;j++)rod([.56-j*.07,2.262,.21*s-.08],[.56-j*.07,2.262,.21*s+.08],.026,iron,5)});
  rod([-3.7,3.417,.268*s],[-3.86,3.465,.27*s],.045,rust,7);box(-3.86,3.49,.27*s,.13,.06,.05,ink)
 }
 rod([.1,2.22,-.5],[-2.9,2.18,-.5],.016,ink,4);
 cabinLight=false;finish(()=>trolleyPose(trolleyDistance),null,0,true);
}
// ---- The yellow bus at the railway forecourt -------------------------------
function stationBus(){
 const l=4.74,w=1.98,r=.3,c='ffbf38',t=milk,wells=[1.42,-1.3].map(x=>wheelWell(x,.36,.42,.53));
 const door={x:.38,y:.42,w:.76,h:1.55},right=[{x:1.42,y:1.2,w:1.1,h:.76},...row(-2.02,-.12,2,1.2,.76)],left=[...row(-2.02,1.12,3,1.2,.76),{x:1.62,y:1.14,w:.78,h:.82}];
 const mouth={x:0,y:1.08,w:w-2*r,h:.96},back={x:0,y:1.24,w:1.16,h:.7};
 carBody(l,w,r,[[.36,.97,c],[.97,1.07,red],[1.07,2.18,c]],(i,m)=>i===1?[mouth]:i===3?[back]:(m>0?[...wells,door,...right]:[...wells,...left].map(o=>flip(o,-1))),
  [[.36,.97,c],[.97,1.07,red],[1.07,2.04,carGlass],[2.04,2.18,c]]);
 box(0,.36,0,l-.5,.12,w-.3,ink);
 shell(l,w,r,[[0,.3],[-.06,.32,t],[-.06,.5,t],[0,.53,t]],{cap:false,skip:atEnds(l/2-r-.02)});
 flanks(l,w,r,(q,i,m)=>{
  if(i===0||i===2){
   for(const o of wells){const p=flip(o,m);wellInside(p,tint(c,.8));roadWheel(p.x,.42,-.03,1,.42,.26,{rim:t,nuts:8});
    detail(()=>stub(p.x-m*.6,.3,-.16,.03,.24,.2,ink))}
   (i?left:right).forEach((o,j)=>carPane(flip(o,m),{vent:1,cloth:j%2?'e9d9b4':null}));
   if(!i)busDoor(door,'f0b43a',2);
   stub(0,2.06,0,q,.03,.035,tint(c,.84));
   detail(()=>{
    for(const [u,k] of i?[[.62,.42],[.06,.42],[-.5,.42]]:[[-.38,.5]])cover(m*u,.7,k,.34,tint(c,1.05));
    for(const u of [-1.98,2.04])stub(m*u,.62,0,.09,.05,.02,amberLamp);
    if(i){circle(m*-1.98,.8,.014,.075,iron,10);unlisted(()=>write('БАХМУТ',0,1.02,.012,.075,milk,{gap:12}))}
   })
  }else if(i===1){
   panel(0,1.56,.001,q,.96,carGlass);for(const [u,k] of [[-.6,.8],[.1,.6]])quad([u,1.98-k,.008],[u,1.92-k*.5,.008],[u+k*.55,2.02,.008],[u+k*.1,2.02,.008],tint(carGlass,1.36));
   stub(0,1.075,0,q,.03,.03,seal);stub(0,2.05,0,q,.03,.03,seal);wipers(0,1.1,.34);
   // The route card in the corner of the windscreen.
   object(local(-.3,1.24,.012),()=>{panel(0,0,0,.68,.24,t);unlisted(()=>{write('БАХМУТ',0,.055,.004,.075,rust,{gap:8,room:.58});write('СЛОВ’ЯНСЬК',0,-.055,.004,.07,ink,{gap:6,room:.6})})});
   louvres(0,.78,.66,.18,3,iron);circle(0,.92,.02,.05,chrome,10);
   for(const s of [-1,1]){lamp(s*.5,.76,.095,clearLamp);stub(s*.66,.77,0,.07,.13,.03,amberLamp);stub(s*.42,.42,.06,.16,.07,.02,clearLamp);object(local(s*.68,0,0),()=>mirrorArm(s,1.72,.36))}
   detail(()=>{stub(0,.41,.06,.44,.1,.012,'f7f7f2');stub(-.2,.41,.072,.04,.1,.004,'3f78b8')})
  }else{
   carPane(back,{});for(const s of [-1,1]){lamp(s*.56,.88,.06,redLamp);lamp(s*.56,.74,.055,amberLamp);lamp(s*.56,.61,.05,t)}
   louvres(0,.74,.7,.26,5,c);rungs(.58,1.2,2.24,.08,.24,iron);detail(()=>{stub(0,.41,.06,.44,.1,.012,'f7f7f2');stub(-.2,.41,.072,.04,.1,.004,'3f78b8')});rod([-.5,.3,-.1],[-.5,.28,.12],.035,iron,7)
  }
 });
 shell(l,w,r,[[-.02,2.16],[-.02,2.2,t],[.04,2.22,t],[.1,2.33,t],[.24,2.4,t],[.5,2.43,t]]);
 for(const x of [1,-1.1]){box(x,2.45,0,.6,.07,.6,tint(t,.9));detail(()=>box(x,2.5,0,.5,.03,.5,t))}
 for(const s of [-1,1]){rod([.7,2.5,s*.62],[-1.9,2.5,s*.62],.016,iron,4);for(const x of [.6,-.6,-1.8])rod([x,2.38,s*.62],[x,2.5,s*.62],.013,iron,4)}
}
// ---- A blue passenger coach and its engine on the siding -------------------
function bogie(u,axles=[-.62,.62]){
 for(const s of [-1,1]){
  for(const a of axles){
   const x=u+a;
   turned(x,.62,s*.84,s,[[.34,-.15],[.34,-.11,iron],[.3,-.1,'8d999a'],[.3,0,'aab4b3'],[.25,.012,'75838a'],[.21,-.03,iron],[.1,-.01,iron],[0,.03,'75838a']],12);
   box(x,.64,s*.96,.24,.24,.16,iron);detail(()=>{object(local(x,.64,s*1.04,0,s>0?0:PI),()=>{circle(0,0,.004,.08,'8d999a',10);for(let k=0;k<4;k++)circle(.085*(k%2?1:-1),.085*(k>1?1:-1),.006,.018,'c1c9c8',6)})});
   // Coil springs over the axle box.
   detail(()=>{for(let k=0;k<4;k++)cyl(x,.79+k*.045,s*.96,.075,.028,k%2?'5c6c72':'92a0a2',8)})
  }
  const y=axles.length>2?[[-1.06,.74],[-.84,.99],[.84,.99],[1.06,.74]]:[[-.86,.72],[-.62,.99],[-.3,.99],[-.2,.62],[.2,.62],[.3,.99],[.62,.99],[.86,.72]];
  for(let k=1;k<y.length;k++)rod([u+y[k-1][0],y[k-1][1]-.03,s*.96],[u+y[k][0],y[k][1]-.03,s*.96],.05,ink,4,.05,false);
  detail(()=>{if(axles.length<3)for(const a of [-.1,.1])for(let k=0;k<5;k++)cyl(u+a,.68+k*.05,s*.98,.06,.03,k%2?'5c6c72':'92a0a2',7)});
 }
 for(const a of axles)rod([u+a,.62,-.8],[u+a,.62,.8],.07,iron,6,.07,false);
 box(u,.8,0,.46,.18,1.8,ink)
}
function railCoach(){
 const l=10.47,w=2.39,r=.1,c='2f67a2',t='acc4c7',ys=1.92,wins=row(-4.16,4.16,7,ys,.92,.24),doors=[-4.72,4.72].map(x=>({x,y:.96,w:.72,h:2}));
 carBody(l,w,r,[[.9,1.42,c],[1.42,1.56,gold],[1.56,3.12,c]],i=>i%2?[{x:0,y:1.02,w:.84,h:1.94}]:[...wins,...doors]);
 box(0,.86,0,l-.1,.14,w-.16,ink);
 flanks(l,w,r,(q,i)=>{
  if(i%2){
   // Gangway with a pleated bellows, buffers, a coupler and hoses.
   panel(0,1.99,-.02,.84,1.94,ink);for(const s of [-1,1]){stub(s*.47,1.99,0,.12,2.06,.2,ink);stub(0,1.99+s*1,0,1.06,.1,.2,ink);detail(()=>{for(let k=0;k<4;k++){stub(s*.47,1.99,k*.07,.14,2.08,.03,tread);stub(0,1.99+s*1,k*.07,1.08,.12,.03,tread)}})}
   for(const s of [-1,1]){rod([s*.86,.98,0],[s*.86,.98,.32],.08,iron,10);rod([s*.86,.98,.32],[s*.86,.98,.38],.19,'75838a',10);detail(()=>{rungs(s*.96,1.2,3,.05,.2,t);lamp(s*.8,2.86,.06,redLamp)})}
   box(0,.82,.16,.2,.2,.42,iron);box(0,.82,.4,.28,.26,.12,ink);detail(()=>{for(const s of [-1,1])rod([s*.24,.86,0],[s*.3,.6,.22],.022,ink,5)});
   return
  }
  // Pressed ribs run along the lower wall and under the eaves.
  detail(()=>{for(const y of [1.02,1.12,1.22,1.32])stub(0,y,0,8.5,.03,.02,tint(c,1.12));stub(0,3.04,0,q,.035,.03,tint(c,1.12));stub(0,1.43,0,q,.016,.018,tint(gold,.85));stub(0,1.56,0,q,.016,.018,tint(gold,.85))});
  for(const [j,o] of wins.entries()){carPane(o,{d:.07,vent:1,cloth:['f3ead4','e6d2b2','f3ead4'][j%3]});stub(o.x,o.y-.03,0,o.w+.1,.04,.05,t)}
  for(const o of doors){
   reveal(o,tint(c,.7),.12);panel(o.x,o.y+o.h/2,-.12,o.w,o.h,'4b91b0');object(local(0,0,-.12),()=>{carPane({x:o.x,y:o.y+1.02,w:.44,h:.74},{d:-.006,light:1});detail(()=>{stub(o.x,o.y+.5,0,.46,.62,.02,'5da3c1');stub(o.x+.26,o.y+.94,0,.04,.16,.05,chrome)})});
   for(const s of [-1,1])rod([o.x+s*.43,1.14,.05],[o.x+s*.43,2.5,.05],.018,gold,5);
   for(let k=0;k<3;k++)box(o.x,.86-k*.19,.02+k*.07,.66,.035,.24,iron);detail(()=>{for(const s of [-1,1])rod([o.x+s*.33,.9,.02],[o.x+s*.33,.46,.18],.016,iron,4)})
  }
  write('УКРЗАЛІЗНИЦЯ',0,1.72,.012,.17,'f4efdc',{gap:16});
  detail(()=>{for(const s of [-1,1]){stub(s*3.7,1.72,0,.34,.13,.012,'f4efdc')}})
 });
 // Under the floor: battery boxes, an air tank and pipes between the bogies.
 for(const s of [-1,1]){box(-.7,.6,s*.86,1.3,.44,.5,iron);box(.92,.62,s*.9,.8,.36,.42,tint(iron,1.2));detail(()=>object(local(-.7,.6,s*1.11,0,s>0?0:PI),()=>{for(const k of [-.32,.32])cover(k,0,.56,.34,tint(iron,1.25))}));rod([-2.4,.76,s*1.04],[2.4,.76,s*1.04],.025,ink,5)}
 rod([1.6,.6,.3],[2.5,.6,.3],.2,'5c6c72',12);bogie(-3.56);bogie(3.56);
 shell(l,w,r,[[-.03,3.1],[-.03,3.16,t],[.03,3.2,t],[.12,3.34,t],[.36,3.47,'a9c1c3'],[.72,3.54,'a9c1c3']]);
 detail(()=>{for(let j=-4;j<=4;j++){const p=[[1.17,3.22],[1.08,3.36],[.84,3.49],[.48,3.56],[0,3.56]];for(const s of [-1,1])for(let k=1;k<p.length;k++)rod([j*1.12,p[k-1][1],s*p[k-1][0]],[j*1.12,p[k][1],s*p[k][0]],.016,tint(t,.88),4)}});
 for(const x of [-3.9,-2.2,-.5,1.2,2.9]){cyl(x,3.6,.34,.1,.12,iron,6);cyl(x,3.68,.34,.16,.05,tint(iron,1.25),8)}
}
// The shunting diesel ChME3: a long hood with the engine, a cab behind it, a
// short hood and an open walkway with rails all round. x runs forward.
function shunter(){
 const c='3d7d5f',deep='2f6149',stripe='f2c23e',beam='c8432f',rail='f1ead2',l=7.4,y0=1.22;
 bogie(-2.3,[-.72,0,.72]);bogie(2.3,[-.72,0,.72]);
 // Frame, walkway, fuel tank and air tanks.
 box(0,1.09,0,l-.1,.22,2.2,ink);box(0,1.21,0,l,.04,2.34,'5c6c72');
 for(const s of [-1,1])object(local(0,0,s*1.1,0,s>0?0:PI),()=>{stub(0,1.09,0,l-.1,.13,.02,stripe);detail(()=>{for(let k=-11;k<=11;k++)stub(k*.32,1.235,.02,.02,.012,.05,iron)})});
 object(local(0,0,0),()=>shell(1.9,1.9,.2,[[.1,.42],[0,.5,iron],[0,.9,iron],[.08,.98,iron]]));
 for(const s of [-1,1])object(local(0,0,s*.95,0,s>0?0:PI),()=>{detail(()=>{cover(-.4,.7,.6,.3,tint(iron,1.25));circle(.5,.72,.01,.1,rail,10);rod([.5,.72,.02],[.55,.78,.02],.01,red,3)})});
 // Ends: a red beam, a plough, buffers, coupler, hoses, lamps and corner steps.
 for(const e of [-1,1])object(local(e*l/2,0,0,0,e*PI/2),()=>{
  stub(0,1.04,-.02,2.3,.36,.06,beam);
  for(const s of [-1,1]){
   rod([s*.86,.98,.02],[s*.86,.98,.32],.08,iron,10);rod([s*.86,.98,.32],[s*.86,.98,.38],.19,'75838a',10);
   object(local(s*.56,1.34,.02),()=>{stub(0,0,-.04,.22,.22,.08,ink);lamp(0,0,.075,clearLamp,chrome,.04)});
   for(let k=0;k<3;k++)box(s*1.0,.98-k*.2,-.24,.3,.035,.34,iron);
   detail(()=>{rod([s*.3,.94,.03],[s*.36,.66,.2],.02,ink,5);rod([s*.3,1.02,.05],[s*.3,1.02,.1],.03,red,6);for(const u of [.84,1.16])rod([s*u,1.2,-.06],[s*u,.5,-.06],.016,iron,4)})
  }
  box(0,.84,.14,.2,.2,.42,iron);box(0,.84,.38,.28,.26,.12,ink);
  for(const s of [-1,1])quad([0,.62,.14],[s*.8,.62,-.06],[s*.8,.36,-.02],[0,.36,.2],s>0?beam:tint(beam,.86));
  detail(()=>{for(let k=-3;k<=3;k++)quad([k*.3-.12,.9,.045],[k*.3-.02,.9,.045],[k*.3+.1,1.18,.045],[k*.3,1.18,.045],stripe)})
 });
 // The hoods: rounded edges, rows of doors with louvres, the radiator in front.
 const hood=(a,b,w,h)=>object(local((a+b)/2,0,0),()=>shell(b-a,w,.12,[[0,y0],[0,h-.12,c],[.05,h-.03,c],[.16,h,c]]));
 hood(-.62,3.34,1.3,2.78);hood(-3.34,-2.02,1.3,2.36);
 for(const s of [-1,1])object(local(0,0,s*.65,0,s>0?0:PI),()=>{
  const X=x=>s*x;
  for(let k=0;k<6;k++){const u=X(-.3+k*.42);stub(u,1.86,0,.38,.88,.016,k%2?tint(c,1.05):c);louvres(u,2.06,.28,.32,5,c,.016);detail(()=>{stub(u+.13,1.72,.016,.03,.12,.025,chrome);for(const v of [1.5,2.22])stub(u-.17,v,.012,.03,.06,.02,deep)})}
  // The same lettering as on the coach, above the handrail. Two cars of one
  // train may share a name, which the houses may not.
  unlisted(()=>write('УКРЗАЛІЗНИЦЯ',X(.78),2.5,.012,.18,rail,{gap:16,always:true}));
  // Radiator shutters behind a frame.
  stub(X(2.72),2,0,.94,1.14,.03,deep);for(let k=0;k<8;k++)quad([X(2.72)-.42,1.5+k*.13,.075],[X(2.72)+.42,1.5+k*.13,.075],[X(2.72)+.42,1.6+k*.13,.035],[X(2.72)-.42,1.6+k*.13,.035],'8d9a96');
  for(const u of [-3,-2.4]){stub(X(u),1.8,0,.5,.86,.016,c);louvres(X(u),1.92,.36,.34,5,c,.016)}
  stub(X(1.36),1.32,0,3.8,.09,.02,stripe);stub(X(-2.68),1.32,0,1.2,.09,.02,stripe)
 });
 // The nose with a headlamp, chevrons and a number.
 object(local(3.34,0,0,0,PI/2),()=>{
  louvres(0,1.86,.8,.5,6,deep);stub(0,2.6,-.06,.34,.3,.12,c);lamp(0,2.6,.12,clearLamp,chrome,.06);
  for(const s of [-1,1]){lamp(s*.44,2.44,.05,redLamp);for(let k=0;k<2;k++)quad([0,1.3+k*.13,.012],[s*.52,1.5+k*.13,.012],[s*.52,1.57+k*.13,.012],[0,1.37+k*.13,.012],stripe)}
  write('2021',0,2.24,.014,.15,rail,{gap:10,always:true})
 });
 object(local(-3.34,0,0,0,-PI/2),()=>{louvres(0,1.86,.8,.4,5,deep);lamp(0,2.2,.09,clearLamp);for(const s of [-1,1])lamp(s*.44,2.2,.05,redLamp);write('2021',0,1.52,.014,.15,rail,{gap:10,always:true})});
 // On the hood: the fan under its grille, the exhaust, hatches and lifting eyes.
 cyl(2.72,2.81,0,.44,.1,deep,16);object(local(2.72,2.865,0,-PI/2),()=>{circle(0,0,0,.38,ink,16);detail(()=>{for(let k=0;k<6;k++){const a=k*PI/3;tri([0,0,.004],[.36*cos(a),.36*sin(a),.004],[.36*cos(a+.5),.36*sin(a+.5),.02],'8d9a96')}for(let k=1;k<4;k++)for(let j=0;j<16;j++){const p=i=>[.12*k*cos(i*PI/8),.12*k*sin(i*PI/8),.03];rod(p(j),p(j+1),.008,rail,3,.008,false)}})});
 rod([1.2,2.72,0],[1.2,3.04,0],.15,ink,10,.13);rod([1.2,3.02,0],[1.2,3.06,0],.17,iron,10);
 for(const x of [.2,1.9])box(x,2.79,0,.5,.05,.6,deep);detail(()=>{for(const x of [-.3,2.1])for(const s of [-1,1])rod([x,2.76,s*.42],[x,2.84,s*.42],.02,rail,5)});
 // The cab: windows on every side, a door on the walkway, an arched roof.
 object(local(-1.32,0,0),()=>{
  const L=1.4,W=2.14,q=.1,h=3.36,ops=(i,m)=>i%2?[-.8,.8].map(x=>({x,y:2.5,w:.36,h:.62})).concat(i===3?[{x:0,y:2.5,w:.86,h:.62}]:[{x:0,y:2.92,w:.9,h:.26}]):[{x:m*-.32,y:2.42,w:.5,h:.7},{x:m*.32,y:2.42,w:.5,h:.7}];
  carBody(L,W,q,[[y0,2.2,c],[2.2,2.3,stripe],[2.3,h,c]],ops);
  flanks(L,W,q,(Q,i,m)=>{
   ops(i,m).forEach((o,j)=>carPane(o,{rider:i===0&&j?[0,'4f6f8a']:null}));
   if(i%2)detail(()=>{for(const x of [-.8,.8]){stub(x,1.84,0,.4,1.2,.016,tint(c,1.05));stub(x+.14,1.9,.016,.03,.12,.03,chrome);rod([x*1.27,1.5,.05],[x*1.27,2.4,.05],.016,rail,5)}rod([-.8,2.54,.02],[-.7,2.9,.02],.01,ink,3)});
   else{write('УЗ',m*-.3,1.86,.014,.26,rail,{gap:14});write('ЧМЕ3-2021',m*-.02,1.52,.014,.14,rail,{gap:8,always:true,room:.98});detail(()=>stub(0,2.38,0,1.16,.04,.09,iron))}
  });
  // The roof overhangs and carries horns, a hatch and an aerial.
  const p=[[-1.2,3.34],[-1.02,3.5],[-.6,3.64],[0,3.7],[.6,3.64],[1.02,3.5],[1.2,3.34]];
  for(let k=1;k<p.length;k++){const [a,b]=p[k-1],[d,e]=p[k];quad([-.84,b,a],[.84,b,a],[.84,e,d],[-.84,e,d],'8fa39c');for(const s of [-1,1]){quad([s*.84,b,a],[s*.84,e,d],[s*.84,e-.07,d],[s*.84,b-.07,a],rail);tri([s*.7,3.34,0],[s*.7,b,a],[s*.7,e,d],c)}}
  quad([-.84,3.34,-1.2],[.84,3.34,-1.2],[.84,3.34,1.2],[-.84,3.34,1.2],deep);
  box(-.2,3.72,0,.5,.06,.5,deep);detail(()=>{for(const s of [-1,1])rod([.3,3.76,s*.12],[.62,3.76,s*.12],.03,chrome,8,.06);rod([-.6,3.6,.4],[-.62,4.1,.4],.01,ink,4);rod([.3,3.66,0],[.3,3.76,0],.04,iron,6)});
  object(local(.7,3.52,0,0,PI/2),()=>lamp(0,.02,.1,clearLamp,chrome,.12))
 });
 // Rails round the walkway; the corners stay open for the steps.
 for(const s of [-1,1]){
  for(const [a,b] of [[-.5,3.28],[-3.28,-2.12]]){const n=Math.round((b-a)/.62);for(const h of [1.68,2.14])rod([a,h,s*1.1],[b,h,s*1.1],.02,rail,4,.02,false);for(let k=0;k<=n;k++){const u=a+(b-a)*k/n;rod([u,y0,s*1.1],[u,2.16,s*1.1],.022,rail,4,.022,false)}}
  for(const e of [-1,1]){for(const h of [1.68,2.14])rod([e*3.62,h,s*.3],[e*3.62,h,s*.82],.02,rail,4,.02,false);for(const v of [.3,.82])rod([e*3.62,y0,s*v],[e*3.62,2.16,s*v],.022,rail,4,.022,false)}
 }
}
// ---- The excavator over the heating trench ---------------------------------
// Steel box girder along x, y, half height.
function girder(line,z,w,c,seam){
 const e=line.map(([x,y,h],i)=>{const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],t=unit([b[0]-a[0],b[1]-a[1],0]);return [[x-t[1]*h,y+t[0]*h],[x+t[1]*h,y-t[0]*h]]});
 for(let i=1;i<e.length;i++){
  const [a,b]=e[i-1],[p,q]=e[i];
  for(const s of [-1,1]){const k=z+s*w/2;quad([...a,k],[...p,k],[...q,k],[...b,k],c);
   if(seam)detail(()=>{for(const [u,v] of [[a,p],[b,q]])rod([...u,k],[...v,k],.022,seam,4,.022,false)})}
  quad([...a,z-w/2],[...p,z-w/2],[...p,z+w/2],[...a,z+w/2],tint(c,1.05));quad([...b,z-w/2],[...q,z-w/2],[...q,z+w/2],[...b,z+w/2],tint(c,.85))
 }
 for(const [a,b] of [e[0],e.at(-1)])quad([...a,z-w/2],[...a,z+w/2],[...b,z+w/2],[...b,z-w/2],tint(c,.9))
}
function ram(a,b,r,k,c=iron){
 const m=lerp(a,b,k);rod(a,m,r,c,8);rod(m,b,r*.6,'dfe6e6',6,r*.6,false);
 detail(()=>{rod(lerp(a,b,k-.03),lerp(a,b,k+.02),r*1.2,tint(c,1.2),10);for(const p of [a,b])rod([p[0],p[1],p[2]-r*1.3],[p[0],p[1],p[2]+r*1.3],r*1.15,ink,8)})
}
function crawler(v,s,c){
 // Every shoe of the track is a plate with a grouser.
 const a=1.68,r=.43,y=.49,P=4*a+TAU*r,n=38;
 for(let i=0;i<n;i++){
  let t=P*i/n,u,h,g;
  if(t<2*a){u=t-a;h=y-r;g=0}else if((t-=2*a)<PI*r){g=t/r;u=a+r*sin(g);h=y-r*cos(g)}else if((t-=PI*r)<2*a){u=a-t;h=y+r;g=PI}else{t-=2*a;g=PI+t/r;u=-a+r*sin(g);h=y-r*cos(g)}
  object(local(u,h,v,0,0,g),()=>{
   // The inner face of a shoe is never seen.
   const k=i%2?'3d4f56':'43565d',u=.106,d=.33,y=-.028;quad([-u,y,-d],[u,y,-d],[u,y,d],[-u,y,d],k);for(const e of [-1,1]){quad([-u,y,e*d],[u,y,e*d],[u,.028,e*d],[-u,.028,e*d],k);quad([e*u,y,-d],[e*u,y,d],[e*u,.028,d],[e*u,.028,-d],tread)}
   detail(()=>box(-.03,-.04,0,.035,.05,.66,tread))})
 }
 box(0,y,v,2*a-.3,.32,.34,tint(c,.82));
 for(const [u,k] of [[a,9],[-a,0]]){
  turned(u,y,v+s*.2,s,[[.36,-.4],[.36,0,iron],[.24,.02,'5c6c72'],[.14,-.01,iron],[0,.05,'8d999a']],10);
  detail(()=>{for(let i=0;i<k;i++)object(local(u,y,v,0,0,i*TAU/k),()=>box(.38,0,0,.08,.09,.2,iron))});
  detail(()=>{for(let i=0;i<6;i++){const g=i*PI/3;rod([u+.21*cos(g),y+.21*sin(g),v+s*.18],[u+.21*cos(g),y+.21*sin(g),v+s*.215],.025,'aab4b3',5)}})
 }
 detail(()=>{for(let j=-3;j<=3;j++)turned(j*.4,.24,v+s*.2,s,[[.15,-.3],[.15,0,'5c6c72'],[0,.02,iron]],9)});box(0,.2,v,2.5,.16,.3,tread);
 detail(()=>{for(const j of [-.7,.7])rod([j,y+.27,v-.16],[j,y+.27,v+.2*s+.02],.09,'5c6c72',9)});
 detail(()=>{for(let j=-3;j<=3;j++)box(j*.4,y+.02,v+s*.18,.05,.24,.04,tint(c,.7))})
}
function trackedDigger(x,z){
 const c='efa529',t='ffbe32',dark='314956',grey='5c6c72';
 solid(x,z,4.4,2.69,3.6,-.46);
 place(x,z,()=>{
  crawler(1.02,1,c);crawler(-1.02,-1,c);
  box(0,.72,0,1.5,.36,1.6,dark);rod([0,.95,0],[0,1.22,0],.86,iron,12,.86,false);
  // The turning deck, the round counterweight and the engine under a hood.
  object(local(-.16,0,0),()=>shell(3.74,2.6,.22,[[.06,1.2],[0,1.41,dark],[0,1.62,c],[.03,1.66,c]]));
  object(local(-1.72,0,0),()=>{shell(.86,2.66,.3,[[.04,1.3],[-.02,1.36,t],[-.02,2.14,t],[.05,2.26,t],[.14,2.3,t]]);
   flanks(.86,2.66,.3,(q,i)=>{if(i===3){for(const s of [-1,1])stub(s*.72,1.5,.02,.34,.1,.02,redLamp);detail(()=>{for(let k=-4;k<=4;k++)quad([k*.2-.09,1.92,.026],[k*.2,1.92,.026],[k*.2+.09,2.06,.026],[k*.2,2.06,.026],k%2?ink:milk);for(const s of [-1,1])rod([s*.5,2.32,-.3],[s*.5,2.4,-.2],.03,iron,6)})}})});
  object(local(-.72,0,-.02),()=>{shell(1.3,2.46,.1,[[0,1.6],[0,2.3,c],[.06,2.38,t],[.12,2.4,t]]);
   flanks(1.3,2.46,.1,(q,i)=>{if(i%2===0){louvres(-.26,1.98,.5,.46,6,c);cover(.32,1.98,.5,.46,tint(c,1.04))}});
   detail(()=>{for(let k=0;k<7;k++)box(-.4+k*.12,2.41,.3,.05,.03,.9,dark);for(const s of [-1,1])rod([-.4,2.44,-.6+s*.1],[.3,2.44,-.6+s*.1],.012,iron,4)})});
  cyl(-1.2,2.62,-.86,.08,.62,ink,7);rod([-1.2,2.92,-.86],[-1.3,3.12,-.86],.08,ink,7);cyl(-1.2,2.52,-.86,.13,.34,grey,8);
  cyl(-.5,2.56,-.7,.13,.3,grey,8);cyl(-.5,2.74,-.7,.17,.05,dark,8);
  // The cab: a dark frame, big panes, a yellow door panel and a roof with lamps.
  object(local(.72,0,.62),()=>{
   const l=1.62,w=1.24,r=.09,y=1.64,h=3.5;
   const ops=i=>i===1?[{x:0,y:1.8,w:.96,h:.42},{x:0,y:2.3,w:.96,h:1.06}]:i===3?[{x:0,y:2.4,w:.86,h:.9}]:[{x:-.36,y:2.3,w:.6,h:1.06},{x:.34,y:2.3,w:.62,h:1.06},...(i?[]:[{x:.34,y:1.82,w:.62,h:.38}])].map(o=>flip(o,i?-1:1));
   for(const [a,b,k] of [[y,1.78,dark],[1.78,h,dark]])flanks(l,w,r,(q,i)=>skin(q,a,b,ops(i),k));
   shell(l,w,r,[[0,y],[0,h,dark]],{cap:false,skip:onFlat});
   flanks(l,w,r,(q,i)=>{for(const o of ops(i))carPane(o,{g:'588a97',d:.04});
    if(i===0){stub(-.36,1.98,0,.62,.5,.025,c);detail(()=>{unlisted(()=>write('07',-.36,1.98,.03,.2,ink));stub(.02,2.24,0,.05,.2,.04,chrome)});rod([.72,1.8,.07],[.72,3.3,.07],.02,gold,5)}
    if(i===1)detail(()=>{rod([.2,2.32,.02],[-.14,3,.02],.013,ink,4);rod([-.3,2.86,.016],[.06,3.12,.016],.011,ink,4)})});
   shell(l+.12,w+.12,.14,[[.03,h-.02],[0,h+.02,t],[0,h+.1,t],[.08,h+.17,t]]);
   for(const s of [-1,1])object(local(.86,h+.06,s*.4,0,PI/2),()=>{stub(0,0,0,.17,.13,.05,ink);panel(0,0,.054,.13,.09,clearLamp)});
   cyl(-.5,h+.3,-.2,.075,.2,tomato,7,.055);
   rod([.8,3.2,.6],[1.02,3.16,.78],.014,iron,4);box(1.03,3,.8,.05,.3,.17,iron);
   // Steps and a handrail to the door.
   for(let k=0;k<2;k++)box(.1,1.36-k*.26,.78+k*.03,.5,.04,.2,iron)
  });
  for(const [a,b] of [[[-1.1,2.42,-1.1],[-1.1,2.8,-1.1]],[[-.2,2.42,-1.1],[-.2,2.8,-1.1]],[[-1.1,2.8,-1.1],[-.2,2.8,-1.1]]])rod(a,b,.02,iron,4,.02,false);
  object(local(1.3,0,-.98),()=>{box(0,1.86,0,.7,.42,.5,c);detail(()=>object(local(0,1.86,-.25,0,PI),()=>cover(0,0,.6,.34,tint(c,1.05))))});
  // The boom bends at the elbow; hoses follow its back.
  const v=-.569;
  girder([[.62,1.9,.2],[1.3,2.98,.33],[2.1,4.02,.36],[2.9,4.6,.33],[3.9,4.68,.25],[4.84,4.59,.17]],v,.36,t,tint(c,.8));
  for(const s of [-1,1])ram([1.3,1.62,v+s*.32],[2.52,3.86,v+s*.32],.085,.62,dark);
  ram([2.42,4.86,v],[5.137,5.046,v],.08,.6,dark);box(2.42,4.72,v,.24,.22,.16,c);
  for(const k of [-.06,.06])detail(()=>{const p=[[.8,2.36],[1.12,3.2],[1.8,4.2],[2.7,4.98],[3.9,5.02],[4.6,4.86]];for(let i=1;i<p.length;i++)rod([p[i-1][0]-.02,p[i-1][1]+.02,v+k*1.6],[p[i][0]-.02,p[i][1]+.02,v+k*1.6],.022,ink,5)});
  for(const [a,b,k] of [[.66,1.95,.16],[4.84,4.59,.15]])rod([a,b,v-.3],[a,b,v+.3],k,iron,8);
  object(local(2.1,3.62,v+.2),()=>{box(0,0,0,.16,.14,.1,ink);panel(0,0,.052,.12,.1,clearLamp)});
  unlisted(()=>object(local(1.72,3.5,v+.186,0,0,.92),()=>write('БАХМУТ',0,0,0,.2,ink,{gap:14})))
 },-.46,.05);finish();
 // The stick, its ram, the bucket linkage and a toothed bucket.
 girder([[.3,.62,.1],[.12,-.2,.24],[.02,-1.8,.18],[0,-3.4,.12]],0,.27,c,tint(c,.78));
 ram([-.24,-.1,0],[-.4,-2.6,0],.075,.55,dark);
 for(const s of [-1,1]){rod([-.4,-2.6,s*.16],[0,-2.9,s*.16],.04,iron,6);rod([-.4,-2.6,s*.16],[-.34,-3.36,s*.16],.04,iron,6)}
 for(const [a,b] of [[0,0],[0,-3.4],[-.34,-3.36],[0,-2.9]])rod([a,b,-.24],[a,b,.24],.085,iron,9);
 detail(()=>{for(const k of [-.05,.05])for(const [a,b] of [[[.32,.5],[.36,-.3]],[[.36,-.3],[.24,-1.9]]])rod([...a,k],[...b,k],.02,ink,5)});
 const cup=[[.2,-3.3],[.3,-3.6],[.18,-3.9],[-.12,-4.06],[-.5,-4.04],[-.84,-3.92]],e=.55;
 for(let i=1;i<cup.length;i++){const [a,b]=[cup[i-1],cup[i]],m=p=>[p[0]*.88-.03,p[1]*.985+.02];quad([...a,-e],[...b,-e],[...b,e],[...a,e],dark);quad([...m(a),-e],[...m(b),-e],[...m(b),e],[...m(a),e],tint(dark,.8));if(i>1)rod([...a,-e-.01],[...a,e+.01],.022,grey,4)}
 for(const s of [-1,1]){const p=[...cup,[-.5,-3.42]].map(q=>[...q,s*e]);for(let i=1;i+1<p.length;i++)tri(p[0],p[i],p[i+1],tint(dark,1.1));rod(p[5],p[6],.03,grey,5)}
 rod([-.42,-3.3,0],[.2,-3.3,0],.12,dark,6);
 for(let j=-2;j<=2;j++)object(local(-.86,-3.915,j*.24,0,0,-.3),()=>{box(-.02,0,0,.14,.1,.15,grey);for(const s of [-1,1])quad([-.09,s*.05,-.06],[-.09,s*.05,.06],[-.27,0,.04],[-.27,0,-.04],'aab4b3')});
 finish(()=>combined(at(x,z,.05,-.46),local(4.84,4.59,-.569,0,0,.182+.138*sin(time*.994))),null,0,true)
}
// ---- The combine harvester in the wheat ------------------------------------
function combineHarvester(x,z){
 const cab='558391',paint='d34c37',roof='fff1cd',deep='a93a2b',grey='5c6c72';
 place(x,z,()=>{
  // x runs across the machine, the header looks along +z.
  for(const j of [-1,1])for(const s of [-1,1]){
   const r=j>0?.894:.575,v=j*1.613,w=j>0?.6:.42;
   object(local(s*(1.32+w/2),r,v,0,s*PI/2),()=>roadWheel(0,0,0,1,r,w,{rim:'f2c23e',hub:paint,nuts:8,n:16,lugs:j>0?16:13}));
   rod([s*.6,r,v],[s*1.1,r,v],.16,iron,8)
  }
  box(0,1.36,-.2,1.9,.7,4.2,iron);rod([-1.2,.9,1.613],[1.2,.9,1.613],.2,ink,8);
  object(local(0,0,-.64),()=>shell(3.02,3.9,.16,[[.12,1.46],[0,1.56,deep],[0,2.34,paint],[0,2.54,roof],[0,2.86,paint],[.08,2.94,paint]]));
  // Side shields: louvres, ribs, belts on pulleys and an inspection hatch.
  for(const s of [-1,1])object(local(s*1.51,0,-.64,0,s*PI/2),()=>{
   const d=q=>-s*q;
   for(const u of [-1.2,.02,1.24])stub(u,2.2,0,.035,1.24,.03,deep);
   louvres(d(-1.52),2.12,.5,.36,5,paint);louvres(d(-.6),2.7,.9,.2,3,paint);
   detail(()=>{for(let k=0;k<4;k++)stub(d(1.56),1.72+k*.14,0,.5,.035,.025,deep)});
   if(s<0){
    const P=[[-.86,1.98,.3],[.3,1.74,.2],[.62,2.18,.13]];
    for(const [u,y,r] of P)turned(u,y,.04,1,[[r,0],[r,.09,grey],[r*.86,.1,'8d999a'],[r*.8,.05,grey],[r*.25,.05,'f2c23e'],[r*.2,.12,iron],[0,.13,iron]],14);
    for(let i=0;i<3;i++){const [a,b,q]=P[i],[c,e,k]=P[(i+1)%3],t=unit([c-a,e-b,0]);for(const g of i?[1]:[1,-1])rod([a-t[1]*q*g,b+t[0]*q*g,.1],[c-t[1]*k*g,e+t[0]*k*g,.1],.022,ink,4)}
   }else{cover(-.6,1.96,.86,.5,tint(paint,1.05));unlisted(()=>write('СЛАВУТИЧ',.63,2.44,.008,.13,deep,{gap:12,always:true}))}
   if(s<0)unlisted(()=>write('СЛАВУТИЧ',-.59,2.44,.008,.13,deep,{gap:12,always:true}));
   stub(d(-1.86),1.7,0,.1,.18,.03,amberLamp)
  });
  // Straw hood and chopper at the back.
  for(const [a,b,k] of [[[2.7,-2.5],[2.2,-3.1],paint],[[2.2,-3.1],[1.2,-3.04],deep]])quad([-1.2,...a],[1.2,...a],[1.2,...b],[-1.2,...b],k);
  for(const s of [-1,1]){quad([s*1.2,2.7,-2.5],[s*1.2,2.2,-3.1],[s*1.2,1.2,-3.04],[s*1.2,1.4,-2.5],paint);box(s*.98,2.34,-2.95,.24,.46,.16,iron);object(local(s*.98,2.44,-3.03,0,PI),()=>{lamp(0,0,.075,redLamp);lamp(0,-.2,.065,amberLamp)})}
  object(local(0,0,-3.06,0,PI),()=>{for(let k=-4;k<=4;k++)stub(k*.24,1.24,0,.03,.3,.16,iron);louvres(0,1.84,1.5,.4,5,deep)});
  // The grain tank flares towards the top and is full.
  object(local(0,0,-.72),()=>{
   shell(2.72,2.3,.1,[[.04,2.92],[.04,3.44,'ecdaaf'],[.04,3.52,paint],[-.2,3.98,'ecdaaf'],[-.22,4.04,paint]],{cap:false});
   shell(2.96,2.54,.1,[[0,3.84],[.3,3.98,'e8b23c'],[.8,4.1,'f3c654'],[1.2,4.15,'f3c654']]);
   flanks(2.64,2.22,.1,(q,i)=>{for(const k of [-.33,0,.33])stub(k*q,3.18,0,.05,.5,.03,tint('ecdaaf',.86));if(i===1||i===3)carPane({x:0,y:3.02,w:.4,h:.3},{d:-.012,g:'5b7f88'})})
  });
  // Cab with thin pillars, a sun roof, lamps and two mirrors.
  object(local(0,0,1.49),()=>{
   const l=2.4,w=1.9,r=.16,y=2.1,h=4.06,mouth={x:0,y:2.62,w:l-2*r,h:1.36};
   const ops=i=>i===0?[mouth]:i===2?[]:[{x:0,y:2.56,w:1.2,h:1.4}];
   flanks(l,w,r,(q,i)=>{for(const [a,b,k] of [[y,2.5,paint],[2.5,h,i===0?ink:iron]])skin(q,a,b,ops(i),k)});
   shell(l,w,r,[[0,y],[0,2.5,paint],[0,h,iron]],{cap:false,skip:onFlat});
   flanks(l,w,r,(q,i)=>{
    for(const o of ops(i))carPane(o,{g:cab,d:.05,rider:i===0?[.02,'5a7d96']:null});
    if(i===0){stub(0,2.3,0,1.9,.05,.04,roof);detail(()=>{rod([.1,2.62,.02],[-.5,3.5,.02],.016,ink,4)});for(const s of [-1,1]){lamp(s*.86,2.3,.12,clearLamp);lamp(s*.56,2.3,.08,clearLamp)}}
    if(i===3)detail(()=>{stub(.5,3.1,0,.05,.24,.05,chrome);stub(0,2.52,0,1.26,.05,.03,roof)})
   });
   shell(2.72,2.3,.24,[[.06,h-.02],[0,h+.03,roof],[0,h+.18,roof],[.1,h+.27,roof],[.4,h+.3,roof]]);
   for(const u of [-.9,-.45,.45,.9])object(local(u,h+.1,1.15),()=>{stub(0,0,0,.24,.14,.05,ink);panel(0,0,.055,.19,.1,clearLamp)});
   for(const s of [-1,1]){rod([s*1.16,3.9,.86],[s*1.62,3.76,1.1],.022,iron,5);box(s*1.63,3.5,1.1,.24,.46,.07,iron);panel(s*1.63,3.5,1.06,.19,.4,'9fb9bf')}
   cyl(.9,h+.32,-.3,.08,.06,ink,10);cyl(.9,h+.46,-.3,.09,.22,amberLamp,10,.07)
  });
  // Ladder, landing and railings beside the cab door.
  box(1.5,2.1,1.36,.66,.06,1.5,iron);object(local(1.86,0,1.1,0,PI/2),()=>{rungs(0,.42,2.1,0,.52,roof);for(const s of [-1,1])rod([s*.26,2.1,0],[s*.26,2.95,0],.022,roof,5)});
  for(const [a,b] of [[[1.8,2.12,2.08],[1.8,2.95,2.08]],[[1.8,2.95,1.36],[1.8,2.95,2.08]],[[1.8,2.55,1.36],[1.8,2.55,2.08]]])rod(a,b,.022,roof,5);
  // Exhaust, air intake and the unloading pipe.
  cyl(.96,4.3,-2.02,.09,1.1,ink,10);rod([.96,4.82,-2.02],[.96,4.96,-2.14],.09,ink,10);cyl(.96,4.18,-2.02,.15,.5,grey,10);
  cyl(.4,4.2,-2.1,.13,.5,iron,10);cyl(.4,4.48,-2.1,.21,.12,grey,12);
  rod([-1.35,2.6,-1.87],[-1.72,4.1,-1.7],.24,deep,12);orb(-1.76,4.2,-1.68,.29,.29,.29,paint,10,6);
  rod([-1.76,4.2,-1.68],[-4.82,4.66,.12],.21,paint,12);for(const k of [.2,.55,.9]){const p=lerp([-1.76,4.2,-1.68],[-4.82,4.66,.12],k),q=lerp([-1.76,4.2,-1.68],[-4.82,4.66,.12],k+.03);rod(p,q,.24,roof,12)}
  rod([-4.82,4.7,.12],[-4.92,4.12,.24],.23,ink,10,.29);rod([-1.6,3.2,-1.2],[-3,4.36,-.95],.03,iron,5);
  // Feeder house and the header: trough, auger with flights, knife and dividers.
  for(const s of [-1,1])quad([s*.72,2.1,2.3],[s*.72,1.2,2.2],[s*.72,.42,3.2],[s*.72,1.02,3.2],'55895a');
  quad([-.72,2.1,2.3],[.72,2.1,2.3],[.72,1.02,3.2],[-.72,1.02,3.2],'639a68');quad([-.72,1.2,2.2],[.72,1.2,2.2],[.72,.42,3.2],[-.72,.42,3.2],ink);
  for(const s of [-1,1])ram([s*.86,1.02,1.9],[s*.86,.6,2.96],.06,.6,grey);
  const H=3.36;
  for(const [a,b,k] of [[[1.34,2.86],[1.3,2.98],roof],[[1.3,2.98],[.5,3.0],paint],[[.5,3.0],[.26,3.2],paint],[[.26,3.2],[.22,4.3],deep]])quad([-H,...a],[H,...a],[H,...b],[-H,...b],k);
  quad([-H,1.34,2.86],[H,1.34,2.86],[H,.24,2.9],[-H,.24,2.9],deep);
  for(let k=-5;k<=5;k++)if(k)stub(k*.6,.8,3,.04,.9,.03,deep);
  for(const s of [-1,1]){
   const p=[[1.34,2.84],[1.3,3.5],[.86,4.3],[.3,4.98],[.18,4.9],[.18,2.86]].map(q=>[s*H,...q]);for(let i=1;i+1<p.length;i++)tri(p[0],p[i],p[i+1],paint);
   const q=p.map(a=>[a[0]-s*.09,a[1],a[2]]);for(let i=1;i+1<q.length;i++)tri(q[0],q[i],q[i+1],deep);for(let i=1;i<p.length;i++)quad(p[i-1],p[i],q[i],q[i-1],roof);
   object(local(s*(H+.005),.86,3.5,0,s*PI/2),()=>{turned(0,0,0,1,[[.26,0],[.26,.06,grey],[.2,.07,'f2c23e'],[.06,.07,'f2c23e'],[0,.11,iron]],14)})
  }
  rod([-3.22,.58,3.42],[3.22,.58,3.42],.15,gold,10);
  // Two spiral flights feed the crop towards the middle.
  for(const s of [-1,1])for(let i=0;i<40;i++){const f=k=>q=>[s*(3.2-k*.07),.58+q*sin(s*k*TAU/8),3.42+q*cos(s*k*TAU/8)],a=f(i),b=f(i+1);quad(a(.14),b(.14),b(.27),a(.27),i%2?'f7cf5a':gold)}
  for(let j=-13;j<=13;j++){tri([j*.24-.05,.25,4.28],[j*.24+.05,.25,4.28],[j*.24,.26,4.62],'c1c9c8');detail(()=>tri([j*.24+.08,.27,4.3],[j*.24+.16,.27,4.3],[j*.24+.12,.27,4.44],grey))}
  // The reel: hexagonal spiders, bats and spring tines.
  for(const s of [-1,1])rod([s*3.2,1.34,2.9],[s*3.2,1.2,3.86],.05,paint,6);
  rod([-3.2,1.198,3.86],[3.2,1.198,3.86],.045,iron,5);
  const p=(u,a,r)=>[u,1.198+r*sin(a),3.86+r*cos(a)];
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   rod(p(-3.16,a,.66),p(3.16,a,.66),.034,ink,6);
   for(const u of [-3.1,-1.05,1.05,3.1]){rod(p(u,a,.04),p(u,a,.66),.028,'f2c23e',5);rod(p(u,a,.66),p(u,a+PI/3,.66),.024,iron,4)}
   for(let k=-11;k<=11;k++){const [b,c,d]=p(k*.27,a,.66);tri([b-.014,c,d],[b+.014,c,d],[b,c-.25,d-.05],'d9d3c0')}
   detail(()=>{for(let k=-11;k<=11;k++){const b=p(k*.27,a,.66);rod([b[0]-.04,b[1],b[2]],[b[0]+.04,b[1],b[2]],.045,iron,6)}})
  }
 },-.663,.022);
 solid(x,z,3.3,5.41,4.39,-.663);
 solid(x-2.93,z+2.78,6.74,2.03,1.82,-.663)
}
// ---- A town bicycle --------------------------------------------------------
function bicycle(x,z,t){
 const paint='c54c39',steel='aab9bb';
 place(x,z,()=>{
  for(const s of [-1,1]){
   const u=.586*s,n=16,p=(j,r,o=0)=>[u+r*cos(j*TAU/n),.461+r*sin(j*TAU/n),o];
   for(let j=0;j<n;j++)rod(p(j,.375),p(j+1,.375),.03,rubber,4,.03,false);
   detail(()=>{for(let j=0;j<n;j++){quad(p(j,.35,-.014),p(j+1,.35,-.014),p(j+1,.35,.014),p(j,.35,.014),chrome);if(j%2===0){const h=p(0,0,j%4?.03:-.03),e=p(j,.35);for(const k of [0,1])tri(k?add(h,Z,.009):p(j+4,.009,h[2]),k?add(h,Z,-.009):p(j-4,.009,h[2]),e,steel)}}rod([u,.461,-.05],[u,.461,.05],.032,steel,7)});
   // Mudguards stand clear of the tyre on two stays.
   const from=s<0?3:3,to=s<0?11:9;
   for(let j=from;j<to;j++)for(const k of [-1,1])quad(p(j,.435,0),p(j+1,.435,0),p(j+1,.42,k*.045),p(j,.42,k*.045),paint);
   detail(()=>{for(const k of [-1,1])rod([u,.461,k*.05],p(s<0?10:3,.42,k*.045),.007,steel,3,.007,false)});
   for(const k of [-1,1])rod([u,.461,k*.055],s>0?[.476,.86,k*.045]:[-.2,.452,k*.04],.018,paint,4,.018,false)
  }
  const p=[-.586,.461,0],q=[-.11,.452,.012],b=[-.254,.918,0],a=[.411,.924,0];
  for(const [s,e] of [[p,b],[q,b],[b,a],[q,a],[a,[.476,.8,0]]])rod(s,e,.032,paint,6,.032,false);
  // Chain wheel, cranks with pedals, the chain and its guard.
  detail(()=>{
   turned(-.11,.452,.05,1,[[.105,-.012],[.105,0,steel],[.075,.004,steel],[0,.004,ink]],12);circle(-.586,.461,.052,.05,steel,8);
  for(const k of [-1,1]){rod([-.11,.452+k*.103,.05],[-.586,.461+k*.05,.05],.008,ink,3,.008,false);
   const e=[-.11+k*.12,.452-k*.11,k*.09];rod([-.11,.452,k*.09],e,.013,steel,4,.013,false);box(e[0],e[1],k*.15,.1,.026,.1,ink);box(e[0],e[1],k*.15,.026,.034,.1,amberLamp)}
  rod([-.11,.452,-.09],[-.11,.452,.09],.026,steel,8);
  });
  quad([-.58,.55,.066],[-.12,.59,.066],[-.12,.555,.072],[-.58,.515,.072],paint);
  // Saddle on springs, a carrier, a stand and lights.
  rod(b,[-.29,1.044,0],.02,steel,6);
  const S=[[-.47,.095],[-.42,.11],[-.34,.09],[-.25,.045],[-.15,.026]];
  for(let i=1;i<S.length;i++)for(const k of [-1,1]){const [u,w]=S[i-1],[v,h]=S[i];quad([u,1.09,0],[v,1.085,0],[v,1.075,k*h],[u,1.08,k*w],'4a3a33');quad([u,1.08,k*w],[v,1.075,k*h],[v,1.05,k*h*.9],[u,1.045,k*w*.9],'35292a')}
  detail(()=>{for(const k of [-1,1])for(let j=0;j<3;j++)rod([-.41,1.0+j*.018,k*.06],[-.41,1.01+j*.018,k*.06],.022,steel,5,.022,false)});
  detail(()=>{
   for(const k of [-1,1]){rod([-.32,.86,k*.05],[-.84,.88,k*.07],.01,iron,3,.009,false);rod([-.8,.88,k*.07],[-.586,.461,k*.06],.008,iron,3,.009,false)}
  for(let j=0;j<4;j++)rod([-.44-j*.12,.88,-.07],[-.44-j*.12,.88,.07],.008,iron,3,.009,false);
  rod([-.3,.44,-.05],[-.36,.09,-.17],.014,steel,5);
  object(local(-.86,.8,0,0,-PI/2),()=>circle(0,0,0,.035,redLamp,8));
  });
  rod(a,[.37,1.2,0],.018,steel,6);
  const bars=[[.27,1.23,.27],[.36,1.235,.24],[.42,1.22,.12],[.38,1.2,0]];
  for(const k of [-1,1]){for(let i=1;i<bars.length;i++)rod([bars[i-1][0],bars[i-1][1],k*bars[i-1][2]],[bars[i][0],bars[i][1],k*bars[i][2]],.013,steel,4,.013,false);
   rod([.24,1.228,k*.275],[.33,1.234,k*.25],.02,ink,4);detail(()=>{rod([.36,1.21,k*.22],[.27,1.19,k*.25],.007,steel,3,.007,false);const w=[[.38,1.21,k*.16],[.5,1.12,k*.1],[.47,.96,k*.03]];for(let i=1;i<w.length;i++)rod(w[i-1],w[i],.006,ink,3,.006,false)})}
  detail(()=>{cyl(.4,1.25,.1,.028,.03,chrome,6)});
  object(local(.52,1.0,0,0,PI/2),()=>{circle(0,0,.02,.05,chrome,9);detail(()=>circle(0,0,.026,.04,clearLamp,9))});
 },t);
 // A wicker basket of flowers on the front.
 place(x,z,()=>{
  object(local(.69,0,0),()=>{const g='b07d54';shell(.32,.36,.05,[[.04,.94],[-.02,1.17,g],[-.035,1.2,tint(g,1.14)]],{cap:false,n:1});box(0,.95,0,.26,.02,.3,tint(g,.8));
   detail(()=>{for(let k=0;k<3;k++)shell(.32,.36,.05,[[.018-k*.016,1.0+k*.06],[.012-k*.016,1.014+k*.06,tint(g,.74)]],{cap:false,n:1})})});
  rod([.42,1.1,0],[.52,1.06,0],.014,iron,4);
  blooms(.69,1.189,0,.36,'f27562',4)
 },t);solid(x,z,1.94,.33,1.16,t)
}
// ---- The observation wheel on the upper terrace ----------------------------
function ferris(){
 const x=wheelX,z=-10.6,r=5.76,y=7,origin=at(x,z,.1);
 solid(x,z,6.3,3.9,13);
 object(origin,()=>{
  box(0,.13,0,6.3,.48,4,milk);box(0,.385,0,6.1,.03,3.8,'c9b58f');
  detail(()=>{for(let k=-9;k<=9;k++)box(k*.32,.402,0,.014,.008,3.8,'9d8a68')});
  for(const i of [-1,1])for(const j of [-1,1]){
   const foot=[i*2.72,.27,j*1.63],head=[0,y,j*.74],p=t=>lerp(foot,head,t);
   rod(foot,head,.18,red,8,.13);rod(foot,[i*2.72,.27,-j*1.63],.144,jade);
   box(i*2.72,.44,j*1.63,.62,.12,.62,iron);
   detail(()=>{for(const a of [-1,1])for(const b of [-1,1])cyl(i*2.72+a*.23,.53,j*1.63+b*.23,.035,.07,chrome,6);for(const t of [.33,.66]){const q=p(t),u=p(t+.03);rod(q,u,.2-t*.05,tint(red,.8),8)}});
   if(i>0){rod(p(.42),[-p(.42)[0],p(.42)[1],p(.42)[2]],.075,jade,6);rod(p(.42),[-p(.72)[0],p(.72)[1],p(.72)[2]],.04,iron,5);rod([-p(.42)[0],p(.42)[1],p(.42)[2]],p(.72),.04,iron,5)}
  }
  rod([0,y,-1.19],[0,y,1.19],.3,'f6af2c',14);for(const s of [-1,1])rod([0,y,s*.86],[0,y,s*1.02],.46,'f6af2c',14);
  // A ladder on one leg, the drive with its belt and a low fence with a gate.
  object(local(2.72,.4,1.63+.26,-.13,0,Math.atan2(2.72,y-.4)),()=>rungs(0,0,6.6,0,.3,milk,18));
  box(-1.5,.68,0,.8,.56,.7,'5c6c72');detail(()=>{object(local(-1.5,.68,.35),()=>louvres(0,0,.5,.32,5,'6d7d83'));cyl(-1.5,.98,0,.06,.1,redLamp,8)});rod([-1.1,.72,0],[-.62,.72,0],.2,ink,12);rod([-.78,.72,0],[-.62,.72,0],.27,'f6af2c',14);
  for(const s of [-1,1])for(const [a,b] of [[-3,-.75],[.75,3]]){for(const h of [.75,1.1])rod([a,h,s*1.92],[b,h,s*1.92],.026,milk,5);for(let k=0;k<=4;k++){const u=a+(b-a)*k/4;rod([u,.38,s*1.92],[u,1.14,s*1.92],.028,jade,4)}}
 });finish();
 const pt=(i,z,rad=r)=>[rad*cos(i*TAU/16),rad*sin(i*TAU/16),z];
 for(let j=0;j<16;j++){
  for(const s of [-.53,.53]){
   rod(pt(j,s),pt(j+1,s),.096,white,6,.096,false);rod(pt(j,s,r*.87),pt(j+1,s,r*.87),.056,red,4,.056,false);
   rod([0,0,s],pt(j,s),.045,milk,4,.045,false);rod(pt(j,s),pt(j+1,s,r*.87),.041,red,4,.041,false);
   rod(pt(j,s,r*.45),pt(j+1,s,r*.45),.03,jade,3,.03,false);
   // Coloured bulbs along the rim and plates at the joints.
   detail(()=>{for(const k of [.25,.5,.75]){const p=lerp(pt(j,s),pt(j+1,s),k);orb(p[0],p[1],p[2]+Math.sign(s)*.11,.06,.06,.06,shining([gold,'f2705f','8fd0c9'][(j+k*4)%3|0]),6,4)}
    object(local(...pt(j,s*1.2),0,s>0?0:PI),()=>circle(0,0,.0,.14,iron,8))})
  }
  rod(pt(j,-.54),pt(j,.54),.067,iron,6);rod(pt(j,-.53,r*.87),pt(j,.53,r*.87),.03,iron,4)
 }
 for(const s of [-1,1])object(local(0,0,s*.6,0,s>0?0:PI),()=>{
  turned(0,0,0,1,[[.62,-.06],[.62,.03,'f6af2c'],[.5,.05,milk],[0,.06,milk]],16);
  const p=(k,q)=>[q*cos(k*PI/5+PI/2),q*sin(k*PI/5+PI/2),.075];for(let k=0;k<10;k++)tri([0,0,.11],p(k,k%2?.18:.44),p(k+1,k%2?.44:.18),k%2?red:tint(red,.86))
 });
 finish(()=>combined(origin,local(0,y,0,0,0,wheelTurn)),null,0,true);
 for(let j=0;j<16;j++){
  const c=[gold,red,jade,blue][j%4],deep=tint(c,.78);
  // A rounded car hangs from its axle: benches, a door, posts and a canopy.
  shell(1,1.3,.2,[[.16,-.92],[.02,-.78,deep],[0,-.72,c],[0,-.44,c],[-.025,-.42,milk],[-.025,-.36,milk]],{cap:false,n:2});
  box(0,-.8,0,.8,.03,1.1,'c9b58f');
  for(const s of [-1,1]){detail(()=>box(0,-.58,s*.42,.8,.05,.26,wood));for(const k of [-1,1])rod([s*.4,-.4,k*.54],[s*.4,.04,k*.54],.025,iron,4,.025,false)}
  shell(1.12,1.42,.24,[[.03,-.02],[0,.02,milk],[0,.08,milk],[.18,.2,c],[.42,.28,c]],{n:2});detail(()=>rod([0,.26,0],[0,.36,0],.04,gold,6));
  detail(()=>flanks(1.12,1.42,.24,(q,i)=>{const n=i%2?5:4;for(let k=0;k<n;k++){const u=-q/2+q*(k+.5)/n,g=k%2?milk:c;quad([u-q/n/2,.02,.002],[u+q/n/2,.02,.002],[u+q/n/2,-.05,.006],[u-q/n/2,-.05,.006],g);tri([u-q/n/2,-.05,.006],[u+q/n/2,-.05,.006],[u,-.11,.008],g)}}));
  detail(()=>flanks(1,1.3,.2,(q,i)=>{if(i%2){stub(0,-.6,0,.5,.3,.015,tint(c,1.06));stub(.18,-.52,.015,.08,.03,.02,chrome)}else unlisted(()=>write(String(j+1),0,-.58,.008,.17,milk,{gap:8}))}));
  finish(()=>combined(origin,local(cos(j*PI/8+wheelTurn)*r,y+sin(j*PI/8+wheelTurn)*r,0)),null,0,true)
 }
}
