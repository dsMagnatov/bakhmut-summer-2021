// An original miniature of Bakhmut. North is -z, east is +x on the centre of the globe. The blocks have independent scales.
const milk='f5f2e3',butter='e3d7b9',apricot='d8ad93',red='df4941',gold='ffbd32',blue='398ac2',iron='384e52',ink='283e42',glass='50767c',wood='ad623c',jade='418578',rust='a94635',water='4abbb7';
const asphalt='728d8d',walkway='d6d9c9',stone='b5a497',white='fffdf2';
const half=R*PI;
const parkX=-35.2, wheelX=-35.9, yardX=-94, fieldX=-36, worksZ=28, eastBank=56,westBank=48;
const crossings=[[-21,2.44],[0,1.86]],footings=[...crossings,[30.6,1.62]];
function land(){
 // Leave a real opening in the shell for the district heating trench.
 const grass='89ba8c';
 for(const [x0,x1,z0,z1] of [[-half,half,-half/2,worksZ-1.45],[-half,half,worksZ+1.45,half/2],
  [-half,-5,worksZ-1.45,worksZ+1.45],[5,half,worksZ-1.45,worksZ+1.45]])patch(x0,x1,z0,z1,0,grass,1.42);
 streetNetwork();
 patch(-12.33,12.33,-15,10,.10,(i,j)=>pick(['dfd9cd','dcd7cb','dcd7cb','ddd6cb','d8d2c8']),1.02);
 for(let s of [-1,1]){
   patch(min(s*6,s*10.9),max(s*6,s*10.9),-4,8.3,.127,'87b58b',.9);
   patch(s*5.5-.12,s*5.5+.12,-4,10,.135,stone);
 }
 for(let j=0;j<4;j++)patch(-5.4,5.4,5.89+j*1.38,6.04+j*1.38,.127,'bf9d92',1);
 for(let s of [-1,1])for(let a of [3.64,4.14])patch(s*a-.099,s*a+.099,-3,9.97,.132,'c59488',.92);
 for(let j=-5;j<=5;j++)patch(j-.015,j+.015,-3,9.97,.115,'b9b1a9',.82);
 finish();
}
function cylAt(x,z,h,c){rod(surface(x,z,.04),surface(x,z,h),.055,c,5)}
// Palace of Culture, Freedom Square. Asymmetric as in the 1926 design by Rybkin
// and Akimov: a clock tower, a low hall with arched windows, a portico between
// two loggias and a three-storey right wing.
function balustrade(x,y,z,w,c){
 box(x,y+.05,z,w,.1,.2,c);box(x,y+.62,z,w,.1,.22,c);
 for(const s of [-1,1])box(x+s*(w/2-.07),y+.33,z,.14,.6,.18,c);
 detail(()=>{const n=Math.round(w/.21);for(let i=1;i<n;i++)lathe(x-w/2+w*i/n,y+.09,z,[[.05,0],[.075,.17],[.035,.36],[.055,.48]],c,6)})
}
function wreath(x,y,c){for(let i=0;i<12;i++){const a=i*TAU/12,b=a+TAU/12,p=(t,r)=>[x+r*sin(t),y+r*1.15*cos(t),.04];quad(p(a,.13),p(b,.13),p(b,.21),p(a,.21),c)}for(const s of [-1,1])tri([x,y-.22,.05],[x+s*.17,y-.36,.05],[x+s*.03,y-.38,.05],c)}
// An open loggia: a deep recess with a slab and a turned balustrade on every level.
function loggia(o,levels,c,t,depth=.95){
 reveal(o,c,depth);panel(o.x,o.y+o.h/2,-depth+.01,o.w,o.h,tint(c,.72));
 for(const y of levels){
  box(o.x,y,-depth/2+.03,o.w,.14,depth+.1,t);balustrade(o.x,y+.06,.02,o.w,t);
  object(local(o.x,0,-depth+.03),()=>{const g={x:0,y:y+.1,w:o.w*.5,h:1.75,kind:'three'};panel(0,g.y+g.h/2,0,g.w,g.h,'4a666d');stub(0,g.y+g.h/2,0,.05,g.h,.05,t);for(const s of [-1,1])stub(s*g.w/2,g.y+g.h/2,0,.07,g.h,.06,t);stub(0,g.y+g.h,0,g.w+.1,.07,.06,t)})
 }
}
function palace(){
 const cx=0,cz=-8.2,c='cbb59c',t='f8f0e0',st='85736a',roof='ab6350',wall=stucco(c),base=.62;
 solid(cx,cz,17.8,7.4,6.6);solid(0,-4.45,9,3,6.7);solid(-7.85,-7.2,2.2,6.2,8.6);
 const belt=(L,y)=>{stub(0,y,0,L+.12,.13,.14,t);stub(0,y-.15,0,L+.04,.07,.08,t)};
 place(cx,cz,()=>{
  // Right wing.
  object(local(6.52,0,0),()=>{
   const w=4.76,d=7,H=7.35,F=2.72;
   plinth(w,d,base,st);
   faces(w,d,(L,i)=>{
    if(i===3)return;
    const us=i===1?[-2.85,-1.95,-1.12,1.12,1.95,2.85]:[-1.78,-.6,.6,1.78],ops=[];
    for(const x of us)ops.push({x,y:1,w:.6,h:1.32,kind:'sash'},{x,y:3.22,w:.62,h:1.5,kind:'three'},{x,y:5.6,w:.62,h:1.12,kind:'three'});
    const open={x:0,y:3.02,w:1.36,h:3.75,arch:.35},shop={x:0,y:.3,w:1.1,h:2.05,kind:'door',plain:1};
    skin(L,base-.02,H,i===1?[...ops,open,shop]:ops,wall);
    for(const o of ops){fitWindow(o,c,.2);if(o.y<1.5)stub(o.x,o.y+o.h+.12,0,.84,.09,.07,t)}
    courses(L,base,F-.1,i===1?[...ops,shop]:ops,.27,tint(c,.8));belt(L,F);
    if(i===1){loggia(open,[3.02,5.18],c,t);leafDoor(shop,-.14,'8f3f3a');surround(shop,t,.12,.08)}
    const gaps=[];for(let k=0;k<=us.length;k++){const a=k?us[k-1]:-L/2-.25,b=k<us.length?us[k]:L/2+.25;gaps.push(...(b-a>2?[a+.44,b-.44]:[(a+b)/2]))}
    for(const u of gaps)pilaster(u,F+.12,H-.34,.24,t,.09);
    detail(()=>{for(const x of us)wreath(x,5.18,t)});
    cornice(L,H,t,.42)
   });
   gableRoof(w,d,H+.06,1.25,roof,c,.45,.36,2.9)
  });
  // Assembly hall between the tower and the portico.
  object(local(-5.6,0,0),()=>{
   const w=2.7,d=6.6,H=6,F=2.72;plinth(w,d,base,st);
   faces(w,d,(L,i)=>{
    if(i%2)return;
    const us=[-.84,0,.84],ops=us.flatMap(x=>[{x,y:1,w:.56,h:1.2,kind:'three'},{x,y:3.3,w:.56,h:1.85,arch:true,kind:'tall',key:1,edge:.1}]);
    skin(L,base-.02,H,ops,wall);for(const o of ops){fitWindow(o,c,.2);if(o.arch)surround(o,t,.1,.07)}
    courses(L,base,F-.1,ops,.27,tint(c,.8));belt(L,F);cornice(L,H,t,.34);
    detail(()=>{for(const u of [-.42,.42])for(let k=0;k<5;k++)tri([u-.07,3.4+k*.3,.03],[u+.07,3.4+k*.3,.03],[u,3.62+k*.3,.03],t)})
   });
   gableRoof(w+.5,d,H+.06,1.1,roof,c,.3,.36,0)
  });
  // Clock tower: rusticated shaft and a white lantern with four dials.
  object(local(-7.9,0,.35),()=>{
   const w=2.05,d=2.3,H=7.7;plinth(w,d,base,st);
   faces(w,d,(L,i)=>{
    const ops=[{x:0,y:1.1,w:.5,h:1.3,kind:'three'},{x:0,y:3.5,w:.5,h:1.55,kind:'three'},{x:0,y:5.7,w:.5,h:1,kind:'three'}];
    skin(L,base-.02,H,ops,wall);for(const o of ops){fitWindow(o,c,.18);surround(o,t,.09,.05)}
    courses(L,base,2.62,ops,.27,tint(c,.8));belt(L,2.72);
    for(const s of [-1,1])stub(s*(L/2-.17),5,0,.24,4.4,.06,tint(c,1.06));cornice(L,H,t,.36)
   });
   gableRoof(w,d,H+.05,.5,'b4543f',c,.3,.36,1.1);
   box(0,H+.42,0,1.75,.34,1.75,'a94f3c');box(0,H+1.28,0,1.6,1.5,1.6,t);
   for(let i=0;i<4;i++)object(local(0,H+1.33,0,0,i*PI/2),()=>{
    rod([0,0,.8],[0,0,.86],.62,iron,24);rod([0,0,.86],[0,0,.885],.54,white,24);
    for(let j=0;j<12;j++)rod([sin(j*PI/6)*.42,.42*cos(j*PI/6),.895],[sin(j*PI/6)*.5,.5*cos(j*PI/6),.895],j%3?.014:.025,iron,4);
    rod([0,0,.905],[-.24,.17,.905],.034,ink,5);rod([0,0,.905],[.35,.2,.905],.026,ink,5);
    tri([-1.02,.88,.98],[1.02,.88,.98],[0,1.42,.98],t);box(0,.86,.9,2.04,.1,.2,t);
    for(const s of [-1,1])quad([s*1.1,.84,1.04],[0,1.46,1.04],[0,1.46,0],[s*1.1,.84,0],'a94f3c')
   });
   rod([0,H+2.7,0],[0,H+4.35,0],.04,iron,5)
  });
  // Central block: two bays with loggias embrace the columns.
  const H=7.55;
  for(const s of [-1,1])object(local(s*3.42,0,1.05),()=>{
   const w=1.64,d=7.9;plinth(w,d,base,st);
   faces(w,d,(L,i)=>{
    if(i===2)return;
    if(i){skin(L,base-.02,H,[],wall);belt(L,2.72);cornice(L,H,t,.36);return}
    const open={x:0,y:2.98,w:1.04,h:4},low={x:0,y:1,w:.86,h:1.3,kind:'three'};
    skin(L,base-.02,H,[open,low],wall);fitWindow(low,c,.18);stub(0,2.42,0,1.1,.09,.07,t);
    courses(L,base,2.62,[low],.27,tint(c,.8));belt(L,2.72);loggia(open,[2.98,5.2],c,t,.9);
    for(const q of [-1,1])pilaster(q*.67,2.86,H-.34,.2,t,.09);cornice(L,H,t,.36)
   })
  });
  object(local(0,0,3.35),()=>{
   const ops=[-1.55,0,1.55].flatMap(x=>[{x,y:.55,w:1.02,h:2.35,kind:'door',plain:1},{x,y:3.5,w:.98,h:1.3,kind:'three'}]);
   skin(5.24,.3,5.6,ops,stucco(tint(c,1.03)));
   for(const o of ops)if(o.plain){leafDoor(o,-.16,'b98a50');surround(o,t,.15,.09);stub(o.x,o.y+o.h+.24,0,1.44,.1,.2,t)}else{fitWindow(o,c,.18);surround(o,t,.1,.06)}
   for(const u of [-.775,.775])pilaster(u,.4,5.3,.26,t,.09)
  });
  // Entablature, the great half-round window and a curved gable.
  box(0,5.5,4.2,5.3,.44,1.75,t);box(0,5.24,5.02,5.3,.1,.16,tint(t,.93));box(0,5.77,4.32,5.4,.1,2,t);
  detail(()=>{for(let i=0;i<24;i++)box(-2.5+i*5/23,5.62,5.13,.1,.12,.1,t)});
  object(local(0,0,4.98),()=>{
   const o={x:0,y:5.84,w:3.7,h:1.85,arch:true};
   const top=x=>7.5+1.62*(1-(x/2.75)**2*.55-abs(x)/2.75*.45);
   for(let i=0;i<22;i++){const a=-2.72+i*5.44/22,b=a+5.44/22;
    const low=x=>abs(x)<1.85?5.84+sqrt(max(0,1.85**2-x*x)):5.82;
    quad([a,low(a),0],[b,low(b),0],[b,top(b),0],[a,top(a),0],wall);
    quad([a,top(a),.22],[b,top(b),.22],[b,top(b),-2.4],[a,top(a),-2.4],roof);
    quad([a,top(a)-.2,.2],[b,top(b)-.2,.2],[b,top(b)+.02,.2],[a,top(a)+.02,.2],t);
    quad([a,top(a)-.2,.2],[b,top(b)-.2,.2],[b,top(b)-.2,0],[a,top(a)-.2,0],tint(t,.8))
   }
   archEdge(o,(p,q)=>quad([...p,0],[...q,0],[...q,-.28],[...p,-.28],tint(c,.75)));surround({...o,h:1.86},t,.26,.1);
   for(let i=0;i<16;i++){const a=PI*i/16,b=a+PI/16;tri([0,5.84,-.27],[1.85*cos(a),5.84+1.85*sin(a),-.27],[1.85*cos(b),5.84+1.85*sin(b),-.27],i%5===2?'5d8088':'4a6c76')}
   for(let i=1;i<9;i++){const x=-1.85+i*3.7/9,h=sqrt(1.85**2-x*x);stub(x,5.84+h/2,-.27,.07,h,.06,t)}
   for(const y of [6.42,7])stub(0,y,-.27,2*sqrt(1.85**2-(y-5.84)**2),.06,.06,t);
   detail(()=>{for(const s of [-1,1])for(let k=0;k<4;k++)orb(s*(.3+k*.2),8.02-k*.1,.05,.12,.1,.06,t,6,4);orb(0,8.12,.06,.2,.26,.08,t,8,5)})
  });
  tileRoof(0,-.6,5.5,7.2,7.35,1.1,roof);
  // The stage block closes the courtyard side, facing the alley of ash trees.
  object(local(0,0,-3.5,0,PI),()=>{
   const ops=[-1.7,0,1.7].flatMap(x=>[{x,y:3.4,w:.9,h:2.6,arch:true,kind:'tall',edge:.1},x?{x,y:1,w:.8,h:1.3,kind:'three'}:{x,y:.34,w:1.1,h:2,kind:'door',plain:1}]);
   skin(5.3,-.3,7.35,ops,wall);
   for(const o of ops)if(o.plain){leafDoor(o,-.14,'7a5a44');surround(o,t,.12,.08)}else{fitWindow(o,c,.2);surround(o,t,.1,.06)}
   courses(5.3,base,2.62,ops,.27,tint(c,.8));belt(5.3,2.72);for(const u of [-.85,.85])pilaster(u,2.86,7,.24,t,.09);cornice(5.3,7.3,t,.36)
  });
  for(let i=0;i<5;i++)box(0,.345-i*.095,5.05+i*.26,5.5+i*.6,.29,.64,i%2?walkway:'dfc7a1');
  for(const s of [-1,1]){
   box(s*2.62,.5,5.3,.36,.9,1.2,st);box(s*2.62,.98,5.3,.46,.1,1.3,t);
   for(const j of [.79,2.3]){
    const x=j*s;
    lathe(x,.42,4.72,[[.36,0],[.36,.12],[.31,.18],[.33,.26],[.27,.34],[.265,1.7],[.22,4.02],[.27,4.08],[.24,4.14],[.33,4.44],[.29,4.46]],t,12);
    box(x,.38,4.72,.74,.14,.74,t);box(x,4.94,4.72,.72,.12,.72,t);box(x,5.1,4.72,.6,.22,.6,t);
    detail(()=>{for(let k=0;k<8;k++){const a=k*TAU/8;tri([x+.24*cos(a-.24),4.56,4.72+.24*sin(a-.24)],[x+.24*cos(a+.24),4.56,4.72+.24*sin(a+.24)],[x+.4*cos(a),4.88,4.72+.4*sin(a)],tint(t,.9))}for(let k=0;k<12;k++){const a=k*TAU/12;rod([x+.268*cos(a),.9,4.72+.268*sin(a)],[x+.226*cos(a),4.3,4.72+.226*sin(a)],.012,tint(t,.8),3)}})
   }
  }
 });
 finish();
 for(let i=0;i<12;i++){
   for(let j=0;j<2;j++)panel((i+.5)*.225,11.98-(j+.5)*.64,.35,.234,.656,j?'ffd341':'2487d2');
   finish(()=>{
     const wave=u=>.185*sin(time*3+u*.55)*u/12;
     const m=local(-7.9,0,wave(i)-i*(wave(i+1)-wave(i)));m[2]=(wave(i+1)-wave(i))/.225;
     return combined(at(cx,cz),m)
   });
 }
}

const seatHeight=.48;
function lantern(x,z){
 place(x,z,()=>{
  cyl(0,1.59,0,.068,3.23,iron,6,.046);cyl(0,.39,0,.14,.74,iron,6,.08);
  for(let s of [-1,0,1]){
    if(s)rod([0,2.5,0],[s*.38,2.92,0],.047,iron);
    cyl(s*.38,s?2.95:3.22,0,.118,.11,iron,6);
    orb(s*.38,s?3.18:3.49,0,.205,.23,.205,milkGlass,10,7)
  }
 });solid(x,z,.17,.17,3.2)
}
function bench(x,z,a){
 place(x,z,()=>{
   for(let i=-1;i<=1;i++)box(0,seatHeight-.042,i*.18,2.1,.084,.16,wood);
   for(let s of [-1,1]){box(.78*s,.271,0,.092,.502,.48,iron);box(.78*s,.628,-.22,.08,.72,.092,iron)}
   for(let i=0;i<2;i++)box(0,seatHeight+.258+.21*i,-.27,2.11,.176,.084,'c58349');
 },a);solid(x,z,2.1,.61,1,a)
}
function roses(x,z){
 place(x,z,()=>{
  cyl(0,.18,0,1.05,.24,walkway,12);
  shrub(0,.36,0,1.02,.42,.98,'4d9a63');
  for(let i=0;i<22;i++){
   const a=i*2.4,r=sqrt(rand())*.83;
   orb(r*cos(a),.8-r*r*.36,r*sin(a),.137,.135,.135,pick(['e03037','f7907b','fb5352','bb3245']),5,3);
  }
 });solid(x,z,1.7,1.7,1)
}
function fountain(){
 const z=1.95;
 place(0,z,()=>{
   cyl(0,.16,0,2.59,.3,'c38b6e',40);cyl(0,.36,0,2.43,.29,milk,40);
   cyl(0,.503,0,2.22,.04,water,40);
   cyl(0,.87,0,.49,.73,stone,12,.22);cyl(0,1.32,0,.28,.36,milk,18,.87);
   cyl(0,1.51,0,.82,.04,water,22)
 });solid(0,z,4.55,4.55,1.55);
 finish();
 for(let j=0;j<9;j++){
   const start=j===8?1.54:.54,r=j===8?0:1.93,dr=j===8?0:-1.4,h=j===8?.93:1.07;
   const pos=k=>[(r+dr*k)*cos(j*PI/4),start+4*k*(1-k)*h+.89*k*(j===8?0:1),(r+dr*k)*sin(j*PI/4)];
   for(let k=0;k<10;k++)rod(pos(k*.1),pos((k+1)*.1),.032,j===8?'88d8ed':'b0ede6',5,.039,false);
 }
 finish(()=>at(0,z,.032*sin(5*time)));
 for(let k=0;k<5;k++){
  for(let j=0;j<12;j++)orb(rand(-.34,.34),rand(2.06,2.48),rand(-.34,.34),.041,.061,.042,white,4,3);
  finish(()=>at(0,z,.185*sin(5*time+k*1.3),time+k))
 }
}
function ferris(){
 const x=wheelX,z=-10.6,r=5.76,y=7,origin=at(x,z,.1);
 solid(x,z,6.3,3.9,13);
 object(origin,()=>{
   box(0,.13,0,6.3,.48,4,milk);
   for(let i of [-1,1])for(let j of [-1,1]){
    rod([i*2.72,.27,j*1.63],[0,y,j*.74],.18,red,7,.13);
    rod([i*2.72,.27,j*1.63],[i*2.72,.27,-j*1.63],.144,jade)
   }
   rod([0,y,-1.19],[0,y,1.19],.46,'f6af2c',12)
 });finish();
 const pt=(i,z,rad=r)=>[rad*cos(i*TAU/16),rad*sin(i*TAU/16),z];
 for(let j=0;j<16;j++){
   for(let s of [-.53,.53]){
     rod(pt(j,s),pt(j+1,s),.096,white,6);
     rod(pt(j,s,r*.87),pt(j+1,s,r*.87),.056,red,5);
     rod([0,0,s],pt(j,s),.045,milk,5);
     rod(pt(j,s),pt(j+1,s,r*.87),.041,red,4)
   }
   rod(pt(j,-.54),pt(j,.54),.067,iron,5)
 }
 finish(()=>combined(origin,local(0,y,0,0,0,wheelTurn)));
 for(let j=0;j<16;j++){
   const c=[gold,red,jade,blue][j%4];
   box(0,-.62,0,.9,.42,1.2,c);box(0,.05,0,1,.12,1.29,milk);
   for(let s of [-1,1])for(let k of [-1,1])box(s*.37,-.25,k*.54,.05,.55,.05,iron);
   finish(()=>combined(origin,local(cos(j*PI/8+wheelTurn)*r,y+sin(j*PI/8+wheelTurn)*r,0)))
 }
}

function bus(){
 trolleyWires();finish();
 box(0,1.07,0,6.42,1.71,1.7,'ffbd36');box(0,.44,0,6.45,.35,1.73,'237fa2');
 box(0,1.94,0,6.32,.125,1.74,'f9eed5');box(0,2.1,0,2.1,.2,1.32,'839089');
 for(let s of [-1,1]){
   for(let j=-3;j<=3;j++)panel(.895*j,1.36,.865*s,.79,.83,iron);
   box(s*3.212,1.36,0,.03,.8,1.49,glass);
   box(s*3.23,.4,0,.11,.18,1.75,iron);
   for(let j of [-1,1]){
     rod([s*2,.37,j*.8],[s*2,.37,j*.93],.36,ink,12);
     rod([s*2,.37,j*.94],[s*2,.37,j*.96],.18,'839089',10);
     box(s*3.23,.66,j*.6,.065,.15,.32,s>0?milk:red)
   }
   rod([.34,2.16,.21*s],[-3.81,3.45,.27*s],.042,iron,4)
 }
 finish(()=>trolleyPose(trolleyDistance));
}
// The order matters: every part continues the same stream of random numbers.
const cityParts=[
 ()=>land(),()=>palace(),()=>{fountain();park();ferris();bus();tower()},()=>bazaar(),()=>roseWalk(),()=>river(),()=>street(),()=>winery(),()=>gardens(),
 ()=>{
 for(let s of [-1,1]){
  for(let z of [-2,1.6,5.3,8.64]){
    if(z!==8.64)roses(7.31*s,z);
    if(z>8&&s>0)tree(s*10.53,z,rand(4.5,6.25),1)
  }
  for(let z of [-2.67,2.65,8.57])lantern(s*5.91,z);
  for(let z of [-.34,5.65])bench(5.62*s,z,-s*PI/2);
  for(let z of [-10.6,-5.67])tree(8.73*s,z,rand(5.73,7.81),1);
 }
 finish()
 },
 ()=>{
 // Lower park between the railway and Myru, north-west of the square.
 patch(-45,-25,-1.4,1.13,.067,walkway,1);
 patch(parkX-1.55,parkX+1.55,-9,9.96,.08,walkway,1);
 for(let j=0;j<44;j++){
   const a=rand(-44.6,-28.7),b=rand(-14.82,9);
   if(abs(a+29.58)<1.79||abs(b)<2||abs(a-parkX)<3.54||b<-1.2)continue;
   tree(a,b,rand(3,5.5))
 }
 bench(parkX-3,1.41,PI);bench(parkX+2.58,1.41,PI);lantern(parkX+1.28,1.47);
 finish()
 },
 ()=>townDetails(),()=>{courtyard();repairs()},()=>country(),()=>station(),()=>coachStop(),()=>districts(),()=>plantedStreets(),
 ()=>{marketGarden();finish()},()=>outerDistricts(),()=>{streetDetails();plantGrove();streetSeats()}
];
function city(){for(const part of cityParts)part()}
