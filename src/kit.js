// Architecture kit. Everything here is real relief: openings are cut through
// the wall skin, joinery sits deep in the reveal, slabs, rails, pipes and roof
// edges cast their own shadow. The post process then finds the ink by itself.
const pitch=2.76;
const plasters=['e6dcc4','e2c48a','dfae8c','bccbb6','cfcabb','d9b9a6','ead9b8','c4ccc8'];
const coats=['f0b878','9fc8c8','dc8f74','cbd59c','ecdcb4','90b6c0','e8a59a','d8c7dd'];
const enamel=['6fa7a6','c9705a','5f8fae','d9a94e','7f9f74','b9b3a2','8b6a55'];
// Small parts live in their own buffer. They are drawn near the viewer only.
let fine=new Sink();
// A slightly smaller copy, so that a landmark keeps a pavement around it.
function fitted(k,fn){object([k,0,0,0,0,k,0,0,0,0,k,0,0,0,0,1],fn)}
function detail(fn){
 if(buffer===fine){fn();return}
 const keep=buffer;buffer=fine;fn();fine=buffer;buffer=keep
}
function keyed(x,z,fn,salt=0){
 const save=seed;seed=1+abs(Math.round(x*2211+z*997+salt*131))%2147480000;
 for(let i=0;i<3;i++)rand();
 fn();seed=save
}
function chance(p){return rand()<p}
// Visit the four outer faces of a w by d volume. Local +z looks outwards.
function faces(w,d,fn,skip=null){
 for(const [i,x,z,a,l] of [[0,0,d/2,0,w],[1,w/2,0,PI/2,d],[2,0,-d/2,PI,w],[3,-w/2,0,-PI/2,d]])
  if(i!==skip)object(local(x,0,z,0,a),()=>fn(l,i))
}
// Three visible sides of a small block fixed to a wall.
function stub(x,y,z,w,h,d,c){
 const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d;
 quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],c);
 quad([l,b,z],[l,b,f],[l,t,f],[l,t,z],c);quad([r,b,f],[r,b,z],[r,t,z],[r,t,f],c);
 quad([l,t,f],[r,t,f],[r,t,z],[l,t,z],c);quad([l,b,z],[r,b,z],[r,b,f],[l,b,f],c)
}
// A flat skin with rectangular or arched holes, tiled in horizontal bands.
function skin(w,y0,y1,ops,c,z=0){
 const ys=[y0,y1];
 for(const o of ops)for(const v of [o.y,o.y+o.h])if(v>y0+.001&&v<y1-.001)ys.push(v);
 ys.sort((a,b)=>a-b);
 for(let i=1;i<ys.length;i++){
  const a=ys[i-1],b=ys[i],m=(a+b)/2;
  if(b-a<.002)continue;
  let l=-w/2;
  for(const o of ops.filter(o=>o.y<m&&o.y+o.h>m).sort((p,q)=>p.x-q.x)){
   const e=o.x-o.w/2;
   if(e-l>.002)quad([l,a,z],[e,a,z],[e,b,z],[l,b,z],c);
   l=o.x+o.w/2
  }
  if(w/2-l>.002)quad([l,a,z],[w/2,a,z],[w/2,b,z],[l,b,z],c)
 }
 for(const o of ops)if(o.arch)archEdge(o,(p,q,s,t)=>{
  tri([o.x+s*o.w/2,t,z],[...p,z],[...q,z],c)
 })
}
// Walk along the curved head. Corners belong to the left or right spandrel.
function archEdge(o,fn){
 const r=o.w/2,k=min(o.arch===true?1:o.arch,1),top=o.y+o.h,n=10;
 const p=i=>[o.x-r*cos(PI*i/n),top-r*k*(1-sin(PI*i/n))];
 for(let i=0;i<n;i++)fn(p(i),p(i+1),i<n/2?-1:1,top)
}
function reveal(o,c,d,z=0){
 const l=o.x-o.w/2,r=o.x+o.w/2,b=o.y,t=o.y+o.h,k=o.arch?o.w/2*(o.arch===true?1:o.arch):0,e=t-k;
 quad([l,b,z],[l,b,z-d],[l,e,z-d],[l,e,z],tint(c,.9));quad([r,b,z-d],[r,b,z],[r,e,z],[r,e,z-d],tint(c,.9));
 quad([l,b,z],[r,b,z],[r,b,z-d],[l,b,z-d],tint(c,1.04));
 if(o.arch)archEdge(o,(p,q)=>quad([...p,z],[...q,z],[...q,z-d],[...p,z-d],tint(c,.8)));
 else quad([l,t,z-d],[r,t,z-d],[r,t,z],[l,t,z],tint(c,.78))
}
function bar(x,y,w,h,z,c,t=.05){
 quad([x-w/2,y-h/2,z+t],[x+w/2,y-h/2,z+t],[x+w/2,y+h/2,z+t],[x-w/2,y+h/2,z+t],c);
 if(h>w){for(const s of [-1,1])quad([x+s*w/2,y-h/2,z],[x+s*w/2,y-h/2,z+t],[x+s*w/2,y+h/2,z+t],[x+s*w/2,y+h/2,z],c)}
 else for(const s of [-1,1])quad([x-w/2,y+s*h/2,z],[x+w/2,y+s*h/2,z],[x+w/2,y+s*h/2,z+t],[x-w/2,y+s*h/2,z+t],c)
}
const panes=['4d727b','466873','587d85','3f606c'];
function glazing(o,z,kind='sash',f='f1ecdc'){
 const {x,y,w,h}=o,b=.075,tone=o.glass||pick(panes);
 // Not everybody is at home. Shops always leave the light on.
 const spot=transform(base,[x,y,z]),lot=abs(sin(spot[0]*12.99+spot[1]*78.23+spot[2]*37.72)*43758.5)%1;
 const at=kind==='shop'||kind!=='louvre'&&lot<(kind==='stair'?.8:.47)?homely:c=>c,g=at(tone);
 panel(x,y+h/2,z,w,h,g);
 // Curtains, a sill plant or a cat, then two slanting reflections.
 if(kind!=='stair'&&kind!=='shop'&&kind!=='louvre'){
  const r=rand(),cloth0=pick(['e9e2cd','d6dfd6','e7c9a4','c9d3dc','dfb3a0']),cloth=at(cloth0);
  if(r<.55){
   const s=chance(.5)?-1:1,u=w*rand(.2,.36);
   panel(x+s*(w-u)/2,y+h*.5,z+.006,u,h,cloth);
   if(chance(.55))panel(x-s*(w-u*.8)/2,y+h*.5,z+.006,u*.8,h,cloth);
   detail(()=>{for(let i=1;i<3;i++)panel(x+s*(w/2-u*i/3),y+h/2,z+.009,.018,h,at(tint(cloth0,.84)))})
  }else if(r<.68)panel(x,y+h*.8,z+.006,w,h*.4,at(tint(cloth0,.94)));
  else if(r<.8)detail(()=>{
   const u=x+rand(-.25,.25)*w;
   panel(u,y+.13,z+.02,.17,.16,'b9694a');
   for(let i=-2;i<=2;i++)tri([u-.03,y+.2,z+.02],[u+.03,y+.2,z+.02],[u+i*.085,y+.52-abs(i)*.06,z+.025],i%2?'5f9a64':'78ad66')
  });
  else if(r<.835)detail(()=>{
   const u=x+.2*w,c=pick(['e2a058','4b4a4c','d9d3c6']);
   panel(u,y+.17,z+.02,.2,.28,c);panel(u,y+.36,z+.022,.17,.15,c);
   for(const s of [-1,1])tri([u+s*.02,y+.42,z+.022],[u+s*.085,y+.42,z+.022],[u+s*.07,y+.51,z+.022],c)
  });
  const lite=at(tint(tone,1.34)),u=x-w*.5+b,t=y+h-b-(o.arch?w*.3:0),k=min(w*.55,h*.5);
  quad([u,t-k*.5,z+.012],[u,t-k*.95,z+.012],[u+k*.95,t,z+.012],[u+k*.5,t,z+.012],lite)
 }
 if(o.arch){
  archEdge({...o,x,y,w,h},(p,q)=>{
   const m=v=>[x+(v[0]-x)*(1-2*b/w),v[1]-b*.9];
   quad([...p,z+.05],[...q,z+.05],[...m(q),z+.05],[...m(p),z+.05],f)
  });
  const e=h-w/2*(o.arch===true?1:o.arch);
  for(const s of [-1,1])bar(x+s*(w-b)/2,y+e/2,b,e,z,f);
  bar(x,y+b/2,w,b,z,f);bar(x,y+e,w-b,.06,z,f);
  if(kind==='shop'){for(const s of [-1,1])bar(x+s*w/6,y+h*.42,.05,h*.84,z,f)}
  else{bar(x,y+h/2-.02,.06,h-.06,z,f);if(h>1.7)bar(x,y+e*.52,w-b,.05,z,f)}
  return
 }
 for(const s of [-1,1]){bar(x+s*(w-b)/2,y+h/2,b,h,z,f);bar(x,y+h/2+s*(h-b)/2,w,b,z,f)}
 if(kind==='sash'){bar(x,y+h/2,.06,h,z,f);if(w>1.05)bar(x+w/4,y+h*.7,w/2,.045,z,f);else bar(x,y+h*.7,w,.045,z,f)}
 else if(kind==='three'){for(const s of [-1,1])bar(x+s*w/6,y+h/2,.055,h,z,f);bar(x-w/3,y+h*.7,w/3,.045,z,f)}
 else if(kind==='plastic')bar(x+w*.12,y+h/2,.09,h,z,f);
 else if(kind==='tall'){bar(x,y+h/2,.06,h,z,f);bar(x,y+h*.68,w,.06,z,f)}
 else if(kind==='door'){bar(x,y+h*.36,w,.07,z,f);panel(x,y+h*.18,z+.02,w-b,h*.36-b,f)}
 else if(kind==='stair'){
  for(let i=1;i<4;i++)bar(x-w/2+w*i/4,y+h/2,.035,h,z,f,.03);
  for(let i=1;i<4;i++)bar(x,y+h*i/4,w,.035,z,f,.03)
 }else if(kind==='louvre')for(let i=1;i<6;i++)bar(x,y+h*i/6,w,.05,z,f)
}
// Reveal, glass, metal drip sill and optional raised surround of one window.
function fitWindow(o,wall,d=.19){
 reveal(o,wall,d,o.out||0);
 glazing(o,-d+(o.keep||0),o.kind,o.frame);
 if(o.kind!=='door'&&!o.nosill){
  const z=o.out||0;
  quad([o.x-o.w/2-.07,o.y+.02,z-.06],[o.x+o.w/2+.07,o.y+.02,z-.06],[o.x+o.w/2+.07,o.y-.03,z+.13],[o.x-o.w/2-.07,o.y-.03,z+.13],o.sill||'d9d9cf');
  quad([o.x-o.w/2-.07,o.y-.03,z+.13],[o.x+o.w/2+.07,o.y-.03,z+.13],[o.x+o.w/2+.07,o.y-.085,z+.13],[o.x-o.w/2-.07,o.y-.085,z+.13],tint(o.sill||'d9d9cf',.8))
 }
}
function surround(o,c,t=.13,p=.055){
 const top=o.y+o.h;
 if(o.arch){
  const e=o.h-o.w/2*(o.arch===true?1:o.arch);
  for(const s of [-1,1])stub(o.x+s*(o.w+t)/2,o.y+e/2,0,t,e,p,c);
  archEdge(o,(a,b)=>{
   const m=v=>[o.x+(v[0]-o.x)*(1+2*t/o.w),v[1]+t*max(.12,(v[1]-(o.y+e))/(top-o.y-e+.001))];
   const A=m(a),B=m(b);
   quad([...a,p],[...b,p],[...B,p],[...A,p],c);quad([...A,p],[...B,p],[...B,0],[...A,0],c)
  });
  stub(o.x,top+t*.42,0,.17,t*1.9,p+.06,c)
 }else{
  for(const s of [-1,1])stub(o.x+s*(o.w+t)/2,o.y+o.h/2,0,t,o.h,p,c);
  stub(o.x,top+t/2,0,o.w+2*t,t,p,c)
 }
}
function brow(o,c,kind){
 const y=o.y+o.h+.17,w=o.w+.42;
 if(kind==='pediment'){
  stub(o.x,y+.04,0,w,.09,.17,c);
  for(const s of [-1,1])quad([o.x+s*w/2,y+.08,.17],[o.x,y+.42,.17],[o.x,y+.42,0],[o.x+s*w/2,y+.08,0],c);
  tri([o.x-w/2,y+.08,.1],[o.x+w/2,y+.08,.1],[o.x,y+.4,.1],tint(c,.92))
 }else{
  stub(o.x,y+.06,0,w,.11,.2,c);
  for(const s of [-1,1])stub(o.x+s*(o.w/2+.06),y-.1,0,.11,.24,.12,c)
 }
}
// Mismatched outdoor units, dishes, washing and flower boxes.
function conditioner(x,y,z=0){
 for(const s of [-1,1])stub(x+s*.27,y-.3,z,.05,.06,.38,'5c6a6c');
 box(x,y,z+.24,.78,.52,.3,'eeeadb');
 detail(()=>{
  circle(x-.1,y,z+.395,.19,'8f9b99',10);circle(x-.1,y,z+.4,.06,'4d5b5e',6);
  for(let i=-1;i<=1;i++)panel(x-.1,y+i*.11,z+.404,.37,.018,'d8d6c8');
  panel(x+.28,y,z+.395,.012,.46,'b9b7a9');
  rod([x+.36,y-.16,z+.1],[x+.44,y-1.02,z+.05],.022,'d6d2c0',4,.022,false)
 })
}
function dish(x,y,z,s=1){
 rod([x,y-.05,z-.16],[x,y,z+.14],.022,iron,4);
 object(local(x,y,z+.14,-.35,.45*s),()=>{
  const n=10,p=(i,r,d)=>[r*cos(i*TAU/n),r*1.06*sin(i*TAU/n),d];
  for(let i=0;i<n;i++){tri([0,0,0],p(i,.33,.1),p(i+1,.33,.1),'e8e5d8')}
  rod([0,-.3,.09],[0,.02,.36],.013,iron,3,.013,false);box(0,.03,.37,.07,.07,.09,'d2cfbf')
 })
}
function washing(x,y,z,w){
 detail(()=>{
  for(const s of [-1,1])rod([x+s*w/2,y,z],[x+s*w/2,y+.03,z+.62],.016,iron,4,.016,false);
  for(const d of [.3,.58])rod([x-w/2,y+.03,z+d],[x+w/2,y+.03,z+d],.008,'cfd2c8',3,.008,false);
  let u=x-w/2+.08;
  while(u<x+w/2-.24){
   const k=rand(.2,.42),h=rand(.34,.72),c=pick(['f4efe0','d96a52','5c92ad','eac15a','f2d9cf','6a9c86','494f63']);
   quad([u,y+.03,z+.58],[u+k,y+.03,z+.58],[u+k-.01,y-h,z+.6],[u+.01,y-h+rand(-.05,.05),z+.6],c);
   if(chance(.3))panel(u+k/2,y-h*.3,z+.603,k*.96,.05,tint(c,.8));
   u+=k+rand(.04,.13)
  }
 })
}
function flowerbox(x,y,z,w){
 box(x,y,z+.1,w,.17,.2,'a9694a');
 detail(()=>{
  const c=pick(['e85a4c','f3b8c4','f6c94f','c94f7c']);
  for(let i=0;i<w*8;i++){
   const u=x-w/2+(i+.5)/8,h=rand(.12,.26);
   tri([u-.08,y+.06,z+.14],[u+.07,y+.06,z+.18],[u+rand(-.06,.06),y+h+.08,z+.17],i%2?'5b9560':'77a85a');
   if(i%2)circle(u,y+h+.05,z+.21,.055,c,5)
  }
 })
}
// One projecting balcony. The slab top is at y. Residents rebuilt most of them.
const balconies=[];
function balcony(x,y,w,kind,c){
 balconies.push({m:combined(base,local(x,y,0)),w,kind});
 const D=.86,h=1.02,t=pick(['5d7a7c','8a6a55','f0ead9','4d6a80']);
 box(x,y-.075,D/2,w,.15,D,'c9c3b2');
 stub(x,y-.03,D,w+.04,.1,.03,'b2ab99');
 const side=(s,fn)=>object(local(x+s*(w/2-.02),0,D/2,0,s*PI/2),()=>fn(D-.04));
 if(kind==='iron'){
  const rail=(L)=>{
   bar(0,y+h,L,.05,-.02,t,.05);bar(0,y+.1,L,.035,-.015,t,.03);
   const n=Math.round(L/.14);
   for(let i=0;i<=n;i++)panel(-L/2+L*i/n,y+h/2,0,.024,h,t)
  };
  object(local(x,0,D-.03),()=>rail(w));for(const s of [-1,1])side(s,rail);
 }else{
  const solidRail=(L,front)=>{
   panel(0,y+h/2-.02,.02,L,h,c);
   detail(()=>{const n=Math.round(L/.21);for(let i=1;i<n;i++)panel(-L/2+L*i/n,y+h/2-.02,.026,.022,h-.05,tint(c,.8))});
   bar(0,y+h,L+.04,.07,-.02,kind==='glass'?'f1ecdc':t,.08);
   if(kind==='concrete'&&front){
    stub(0,y+h/2,.02,L*.62,h*.55,.045,tint(c,.9));
    for(const s of [-1,0,1])stub(s*L*.2,y+h/2,.065,.16,h*.36,.03,tint(c,1.08))
   }
  };
  object(local(x,0,D-.03),()=>solidRail(w,true));for(const s of [-1,1])side(s,L=>solidRail(L,false));
  if(kind==='glass'){
   const f=chance(.6)?'f1ecdc':pick(['8a6a55','6c96a3']),top=2.42;
   const sash=(L)=>{
    const a=y+h+.03,H=top-h-.03,n=max(1,Math.round(L/.62)),g=pick(['5d838b','6a9095','52777f']);
    panel(0,a+H/2,-.01,L,H,g);
    for(let i=0;i<=n;i++)bar(-L/2+L*i/n,a+H/2,.06,H,-.01,f);
    bar(0,a+H-.03,L,.07,-.01,f);
    if(n>2){
     const u=-L/2+L*rand(.1,.4);
     quad([u,a+.05,.004],[u+.17,a+.05,.004],[u+.55,a+H-.08,.004],[u+.38,a+H-.08,.004],tint(g,1.28));
     panel(L*.3,a+H*.32,.005,L*.22,H*.6,pick(['e7dcc2','c8b092','b9c7c4']))
    }
   };
   object(local(x,0,D-.03),()=>sash(w));for(const s of [-1,1])side(s,sash);
   box(x,y+top+.05,D/2,w+.12,.09,D+.1,pick(['b5aa95','8d9d9b','a4664e']));
   return
  }
 }
 const r=rand();balconies.at(-1).load=r;
 if(r<.4)washing(x,y+h-.04,D-.02,w*.92);
 else if(r<.62)flowerbox(x,y+h-.12,D,w*.62);
 else if(r<.76)dish(x+w*.36,y+h+.12,D-.05,-1);
 detail(()=>{
  if(chance(.35)){box(x-w*.32,y+.52,.36,.5,1.02,.42,pick(['a9774f','d8d2bf','6d8c86']))}
  if(chance(.3))for(const s of [-1,1]){const u=x+.35+s*.32;for(let i=0;i<10;i++){const a=i*TAU/10,b=a+TAU/10;rod([u+.28*cos(a),y+1.15+.28*sin(a),.5],[u+.28*cos(b),y+1.15+.28*sin(b),.5],.022,ink,3,.022,false)}}
 })
}
// Patchwork insulation: a proud slab with its own deeper window reveals.
let insulationCount=0,endWrapCount=0;
function coat(x0,x1,y0,y1,ops,c,t=.09){
 insulationCount++;
 const w=x1-x0,m=(x0+x1)/2,own=ops.filter(o=>o.x>x0&&o.x<x1&&o.y+.02>=y0&&o.y+o.h<=y1+.02);
 object(local(m,0,0),()=>{
  const set=own.map(o=>({...o,x:o.x-m}));
  skin(w,y0,y1,set,stucco(c),t);
  for(const s of [-1,1])quad([s*w/2,y0,0],[s*w/2,y0,t],[s*w/2,y1,t],[s*w/2,y1,0],tint(c,.9));
  quad([-w/2,y1,0],[w/2,y1,0],[w/2,y1,t],[-w/2,y1,t],tint(c,1.05));
  quad([-w/2,y0,t],[w/2,y0,t],[w/2,y0,0],[-w/2,y0,0],tint(c,.75));
  for(const o of set){
   const l=o.x-o.w/2,r=o.x+o.w/2;
   quad([l,o.y,t],[l,o.y,0],[l,o.y+o.h,0],[l,o.y+o.h,t],tint(c,.88));
   quad([r,o.y,t],[r,o.y,0],[r,o.y+o.h,0],[r,o.y+o.h,t],tint(c,.88));
   quad([l,o.y+o.h,t],[r,o.y+o.h,t],[r,o.y+o.h,0],[l,o.y+o.h,0],tint(c,.76))
  }
 });
 for(const o of own)o.out=t
}
function masonry(w,y0,y1,ops,c,count){
 detail(()=>{
  for(let i=0;i<count;i++){
   const x=rand(-w/2+.35,w/2-.35),y=rand(y0+.2,y1-.2);
   if(ops.some(o=>abs(x-o.x)<o.w/2+.36&&y>o.y-.2&&y<o.y+o.h+.2))continue;
   const k=pick([.88,.93,1.07]);
   for(let j=0;j<pick([1,2,3]);j++)panel(x+(j%2)*.13+rand(-.02,.02),y-j*.085,.004,.21,.062,tint(c,k))
  }
 })
}
function yellowPipe(w,y,z=.1){
 const c='e9b93c';
 rod([-w/2+.1,y,z],[w/2-.1,y,z],.035,c,5);
 detail(()=>{for(let u=-w/2+.5;u<w/2;u+=1.5)stub(u,y,0,.05,.09,z+.02,iron)});
 rod([w/2-.1,y,z],[w/2-.1,.02,z],.035,c,5);
 box(w/2-.1,1.05,z,.26,.34,.16,'e9b93c')
}
function downpipe(x,h,z=.1,c='9fa9a4'){
 rod([x,h,z],[x,.22,z],.055,c,6,.055,false);rod([x,.22,z],[x,.1,z+.25],.055,c,6,.055,false);
 rod([x,h,z],[x,h+.22,z+.24],.055,c,6,.075,false);
 detail(()=>{for(let y=1.2;y<h;y+=1.9)stub(x,y,0,.16,.05,z+.06,tint(c,.8))})
}
function antenna(x,y,z,h=2.1){
 rod([x,y,z],[x,y+h,z],.028,iron,4);
 detail(()=>{
  for(let i=0;i<5;i++)rod([x-.55+i*.07,y+h-.1-i*.16,z],[x+.55-i*.07,y+h-.1-i*.16,z],.014,'6a7a7c',3,.014,false);
  rod([x,y+h-.42,z-.4],[x,y+h-.42,z+.4],.014,'6a7a7c',3,.014,false)
 })
}
function chimney(x,y,z,h,c='b0634b',w=.5){
 box(x,y+h/2,z,w,h,w,c);box(x,y+h,z,w+.14,.11,w+.14,tint(c,.82));
 for(const s of [-1,1])box(x+s*w*.22,y+h+.15,z,w*.26,.22,w*.26,iron);
 detail(()=>{for(let i=0;i<h*5;i++)for(const s of [-1,1])panel(x+(i%2?.09:-.09),y+.12+i*.19,z+s*(w/2+.004),.2,.06,tint(c,i%3?.85:1.12))})
}
function flatRoof(w,d,H,n,c){
 const curb='a9a596';
 box(0,H+.05,0,w+.34,.2,d+.34,curb);
 panelUp(0,H+.156,0,w+.1,d+.1,'8f9890');
 for(const s of [-1,1]){box(0,H+.33,s*(d/2+.02),w+.24,.36,.2,c);box(s*(w/2+.02),H+.33,0,.2,.36,d-.16,c);
  box(0,H+.53,s*(d/2+.02),w+.34,.05,.3,'6f8482');box(s*(w/2+.02),H+.53,0,.3,.05,d+.3,'6f8482')}
 box(-w*.22,H+.98,-.2,1.9,1.65,1.7,tint(c,.95));
 box(-w*.22,H+1.86,-.2,2.2,.12,2,'7a8885');
 panel(-w*.22,H+.86,.656,.72,1.36,'5f7f7f');
 for(let i=0;i<n;i++){
  const u=w*((i+.8)/(n+.3)-.42);
  box(u,H+.68,-d*.28,.86,1.04,.5,'b57a5e');box(u,H+1.24,-d*.28,1.04,.08,.68,'7a8885');
  detail(()=>{for(const s of [-1,1])panel(u+s*.2,H+.95,-d*.28+.255,.22,.24,'45575b')})
 }
 antenna(w*.32,H+.15,d*.12,2.4);if(w>7)antenna(-w*.4,H+.15,-d*.3,1.8);
 dish(w*.12,H+.75,d*.36,1);
 detail(()=>{
  for(let i=0;i<4;i++)panelUp(rand(-w*.4,w*.4),H+.162+i*.002,rand(-d*.35,d*.35),rand(.7,1.9),rand(.4,1),tint('8f9890',i%2?.88:1.08));
  ribbonLocal([w*.32,H+2.2,d*.12],[-w*.22,H+1.9,-.2],.3)
 })
}
function panelUp(x,y,z,w,d,c){quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c)}
function ribbonLocal(a,b,sag,r=.012,c=iron,n=8){
 const p=t=>add(lerp(a,b,t),Y,-4*t*(1-t)*sag);
 for(let i=0;i<n;i++)rod(p(i/n),p((i+1)/n),r,c,3,r,false)
}
// A pitched roof with thick eaves, soffit, gutters, ribs and closed gables.
function gableRoof(w,d,y,rise,c,wall,over=.42,ribs=.34,hip=0){
 const W=w/2+over,D=d/2+over,drop=rise*over/(d/2),e=y-drop,t=.13,k=hip;
 for(const s of [-1,1]){
  const a=[-W,e,s*D],b=[W,e,s*D],f=[W-k,y+rise,0],g=[-W+k,y+rise,0];
  quad(a,b,f,g,c);
  quad(add(a,Y,-t),add(b,Y,-t),b,a,tint(c,.72));
  quad([-W,e-t,s*D],[W,e-t,s*D],[W,y-t,s*(d/2-.02)],[-W,y-t,s*(d/2-.02)],'cdb99a');
  if(k){tri([s*W,e,-D],[s*W,e,D],[s*(W-k),y+rise,0],tint(c,.94));quad([s*W,e-t,-D],[s*W,e-t,D],[s*W,e,D],[s*W,e,-D],tint(c,.72));
   quad([s*W,e-t,-D],[s*W,e-t,D],[s*(w/2-.02),y-t,d/2],[s*(w/2-.02),y-t,-d/2],'cdb99a')}
  else{
   tri([s*w/2,y-.02,-d/2],[s*w/2,y-.02,d/2],[s*w/2,y+rise*.97,0],wall);
   for(const q of [-1,1])quad([s*W,e,q*D],[s*W,y+rise,0],[s*W,y+rise-t*1.5,0],[s*W,e-t*1.5,q*D],'e9dfc6')
  }
  detail(()=>{
   const n=Math.round(2*W/ribs);
   for(let i=1;i<n;i++){
    const u=-W+2*W*i/n,q=k?min(1,(W-abs(u))/k):1,z=s*D*(1-q),h=e+(y+rise-e)*q;
    if(q>.04)quad([u-.03,e+.035,s*D],[u+.03,e+.035,s*D],[u+.03,h+.035,z],[u-.03,h+.035,z],tint(c,i%2?.85:1.1))
   }
   for(let j=1;j<3;j++){const q=j/3,u=W-k*q;quad([-u,e+(y+rise-e)*q+.02,s*D*(1-q)],[u,e+(y+rise-e)*q+.02,s*D*(1-q)],[u,e+(y+rise-e)*(q+.012)+.02,s*D*(1-q-.012)],[-u,e+(y+rise-e)*(q+.012)+.02,s*D*(1-q-.012)],tint(c,.8))}
  });
  rod([-W,e-.05,s*(D+.05)],[W,e-.05,s*(D+.05)],.06,'9fa9a4',5)
 }
 rod([-W+k-.04,y+rise+.03,0],[W-k+.04,y+rise+.03,0],.085,tint(c,.8),6)
}
function dormer(x,y,z,s,c,wall){
 object(local(x,y,z,0,s>0?0:PI),()=>{
  box(0,.36,-.42,.92,.86,1.1,wall);
  for(const q of [-1,1])quad([q*.62,.72,.2],[0,1.22,.2],[0,1.22,-1.1],[q*.62,.72,-1.1],c);
  tri([-.5,.76,.135],[.5,.76,.135],[0,1.16,.135],wall);
  arched(0,.12,.14,.56,.72,'f1ecdc','4d727b')
 })
}
// Entrance of a stairwell: slab, canopy, steel door with a code lock, lamp.
function podyizd(x,z,c,n,key){
 object(local(x,0,z),()=>{
  box(0,.06,.72,2.1,.32,1.5,'b9b2a1');box(0,-.03,1.62,1.7,.26,.42,'c7c0ae');
  const door=pick(['7c4f3d','4f6d70','5b7359','6c5a4a']);
  stub(0,1.36,0,1.62,2.36,.05,'cfc6b1');
  box(0,1.3,.04,1.24,2.18,.1,door);
  bar(.1,1.3,.03,2.1,.09,tint(door,.65),.01);
  detail(()=>{
   for(const y of [.55,1.05,1.95])panel(-.2,y,.096,.62,.03,tint(door,.75));
   panel(.36,1.32,.1,.16,.24,'cfd3cb');for(let i=0;i<9;i++)panel(.32+(i%3)*.04,1.38-floor(i/3)*.05,.103,.026,.03,ink);
   panel(-.28,1.62,.1,.24,.32,'f1ecdc');panel(-.08,1.56,.101,.16,.22,'f2cf6a');panel(-.3,1.24,.1,.2,.14,'d9e2dc');
   box(.86,1.35,.06,.24,.36,.12,'5d8798')
  });
  const r=rand();
  if(r<.5){
   box(0,2.74,.82,2.3,.14,1.72,'c1baa8');
   for(const s of [-1,1])rod([s*.98,.2,1.5],[s*.98,2.68,1.5],.05,'5d7a7c',6);
   panelUp(0,2.816,.82,2.2,1.6,'87918a')
  }else{
   quad([-1.15,2.86,0],[1.15,2.86,0],[1.15,2.5,1.4],[-1.15,2.5,1.4],c);
   quad([-1.15,2.86,.0],[-1.15,2.78,0],[-1.15,2.42,1.4],[-1.15,2.5,1.4],tint(c,.7));quad([1.15,2.86,0],[1.15,2.78,0],[1.15,2.42,1.4],[1.15,2.5,1.4],tint(c,.7));
   quad([-1.15,2.42,1.4],[1.15,2.42,1.4],[1.15,2.5,1.4],[-1.15,2.5,1.4],tint(c,.8));
   for(const s of [-1,1])rod([s*1,1.95,.02],[s*1,2.52,1.2],.032,iron,4);
   detail(()=>{for(let i=1;i<9;i++)quad([-1.15+i*.255,2.872,.01],[-1.12+i*.255,2.872,.01],[-1.12+i*.255,2.512,1.4],[-1.15+i*.255,2.512,1.4],tint(c,.82))})
  }
  if(n)addressPlate(-1.08,2.12,.008,'',n,false,key);
  orb(.9,2.34,.12,.09,.12,.09,'fff0be',6,4);
  if(chance(.6))for(const s of [-1,1])rod([s*.99,.2,.3],[s*.99,.95,1.5],.026,'5d7a7c',4)
 })
}
function frontGarden(w,z,x0){
 // Low hedges, painted tyres and hollyhocks under the ground floor windows.
 for(const s of [-1,1]){
  const a=s>0?x0+1.5:-w/2+.2,b=s>0?w/2-.2:x0-1.5,L=b-a;
  if(L<.7)continue;
  const m=(a+b)/2,g=u=>-(u*u+(z+.6)**2)/(2*R);
  for(let i=0;i<L/.62;i++){const u=a+.31+i*.62;if(u<b)shrub(u,g(u)+.16,z+.42,.42,rand(.24,.42),.36,pick(['5f9f62','56986a','74ab62']))}
  detail(()=>{
   for(let i=0;i<L*5;i++){
    const u=rand(a,b),q=z+rand(.5,.98);
    if(i%3)tuft(u,g(u)+.04,q,rand(.2,.42));else poppy(u,g(u)+.05,q,rand(.3,.95),pick(['f46454','ffd356',white,'eb5281','c48bd0']))
   }
  });
  const f=pick(['5da08f','d9d2bd','6c94b5']);
  detail(()=>{for(let u=a;u<=b;u+=.19){const y=g(u);quad([u-.05,y,z+1.1],[u+.05,y,z+1.1],[u+.05,y+.36,z+1.1],[u-.05,y+.36,z+1.1],f);tri([u-.05,y+.36,z+1.1],[u+.05,y+.36,z+1.1],[u,y+.44,z+1.1],f)}});
  rod([a,g(a)+.26,z+1.08],[b,g(b)+.26,z+1.08],.02,tint(f,.8),4)
 }
}
function plinth(w,d,y,c){
 box(0,(y-.8)/2,0,w+.13,y+.8,d+.13,c);
 faces(w+.13,d+.13,l=>{
  quad([-l/2,y,0],[l/2,y,0],[l/2,y+.05,-.07],[-l/2,y+.05,-.07],tint(c,1.12));
  detail(()=>{
   for(let u=-l/2+1.1;u<l/2-.7;u+=2.3){panel(u,y*.5+.05,.006,.52,.22,'48585b');for(let i=-1;i<=1;i++)panel(u+i*.13,y*.5+.05,.01,.03,.22,'9aa29a')}
   for(let i=0;i<l*1.6;i++)panel(rand(-l/2+.2,l/2-.2),rand(-.08,y-.06),.005,rand(.14,.4),rand(.05,.1),tint(c,pick([.86,.92,1.08])))
  })
 })
}
// Municipal housing: brick or panel flats with cut openings on every side.
// Five storeys are 8.7 here, nine are 15.66: the plan is drawn in small units.
function levelsFor(h){return Math.round(h/1.74)}
function flatHeight(h){return levelsFor(h)*pitch}
const floorPitch=pitch;
// Real numbers of the houses with known walls. The rest are made up.
const addressBook=new Set();
const knownHouses={'-86.41,-36.22':117};
function apartment(x,z,w,h,turn=0,paint=null,artSide=0,number=knownHouses[x+','+z]||1+abs(Math.round(x*3+z))%89,slab=false){
 const d=4.6,F=levelsFor(h),H=flatHeight(h),street=streetNear(...offsetPoint(x,z,turn,0,d/2));
 // No two houses of a street share a number.
 while(street&&addressBook.has(street+number))number+=2;
 addressBook.add(street+number);
 keyed(x,z,()=>place(x,z,()=>flats(w,d,F,{paint,artSide,number,street,slab}),turn));
 solid(x,z,w,d+.1,H+.4,turn);reserve(x,z,w,d+2.5,H,turn)
}
// A slab is a panel house with a flat roof, whatever its height.
function flats(w,d,F,{paint,artSide=0,number=7,street='',slab=false}){
 const H=F*pitch,panelled=slab||F>=6||chance(.45),pitched=!slab&&F<=5&&!artSide&&chance(.5);
 const c=paint||pick(plasters),alt=pick(enamel),trim=chance(.5)?'f0e9d6':tint(c,1.12);
 const n=max(2,Math.round(w/2.25)),bw=w/n,e=n<3?0:n===3?1:1+floor(rand(0,n-2.01));
 const foot=.52,wall=stucco(c);
 plinth(w,d,foot,pick(['9a9384','8d8378','a39a88']));
 const ends=chance(.6);
 faces(w,d,(L,i)=>{
  const end=i===1||i===3,mural=artSide&&i===(artSide>0?1:3);
  if(mural){skin(L,foot,H,[],wall);return}
  const ops=[],slabs=[],m=end?2:n,b=L/m;
  if(!end||ends)for(let j=0;j<m;j++){
   const u=(j+.5)*b-L/2,stairs=i===0&&j===e;
   for(let k=0;k<F;k++){
    const y=k*pitch+(k?0:.14);
    if(stairs){if(k)ops.push({x:u,y:k*pitch-.55,w:.96,h:1.12,kind:'stair',frame:'dcd8c8'});continue}
    const old=chance(.42),frame=old?pick(['e9e2cd','8a6047','7ea5ab']):'f4f1e6';
    if(!end&&k&&(j+(i?1:0)+number)%2===0){
     ops.push({x:u-.42,y:y+.92,w:1.05,h:1.4,kind:old?'sash':'plastic',frame},{x:u+.5,y:y+.1,w:.72,h:2.22,kind:'door',frame});
     slabs.push([u,y+.06,min(b-.14,2.35)])
    }else ops.push({x:u,y:y+.92,w:end?.92:pick([1.25,1.42,1.6]),h:1.4,kind:old?(chance(.5)?'three':'sash'):'plastic',frame})
   }
  }
  skin(L,foot,H,ops,wall);
  // Individually insulated flats. A run may cover one or two bays and floors.
  const runs=F>3?2:1;
  for(let q=0;q<runs;q++){
   if(chance(.2))continue;
   const k=1+floor(rand(0,F-1.01)),j=floor(rand(0,m-.01)),J=min(m,j+(chance(.4)?2:1)),K=min(F,k+(chance(.22)?2:1));
   if(ops.some(o=>o.kind==='stair'&&o.x>j*b-L/2&&o.x<J*b-L/2)||ops.some(o=>o.out&&o.x>j*b-L/2&&o.x<J*b-L/2))continue;
   if(end){endWrapCount++}
   coat(j*b-L/2+.015,J*b-L/2-.015,k*pitch+.02,K*pitch-.02,ops,pick(coats))
  }
  if(end&&!ends&&chance(.7)){endWrapCount++;const k=1+floor(rand(0,F-1.01));coat(-L/2+.02,L/2-.02,k*pitch+.02,min(F,k+2)*pitch-.02,ops,pick(coats))}
  for(const o of ops)fitWindow(o,o.out?'ddd6c4':c);
  if(panelled){
   for(let k=1;k<F;k++)panel(0,k*pitch,.005,L,.055,tint(c,.8));
   for(let j=1;j<m;j++)panel(j*b-L/2,(H+foot)/2,.004,.05,H-foot,tint(c,.82));
   if(!end)for(const o of ops)if(o.kind!=='stair'&&o.kind!=='door'&&!o.out&&(Math.round(o.x*7)+number)%2)panel(o.x,o.y-.47,.007,o.w+.1,.66,tint(alt,1.12))
  }else{
   masonry(L,foot,H,ops,c,L*F*1.5);
   for(let k=1;k<=F;k++){stub(0,k*pitch-.08,0,L,.09,.035,trim)}
   if(!end)for(const o of ops)if(o.kind!=='stair'&&o.kind!=='door'&&!o.out)stub(o.x,o.y+o.h+.09,0,o.w+.24,.14,.04,trim)
  }
  for(const [u,y,W] of slabs)balcony(u,y,W,pick(['iron','iron','solid','glass','glass','concrete']),pick([alt,alt,...enamel,'e0d8c3']));
  for(let k=1;k<F;k++)if(chance(.5)){
   const j=floor(rand(0,m-.01)),u=(j+1)*b-L/2-.42;
   if(!ops.some(o=>abs(o.x-u)<o.w/2+.42&&o.y<k*pitch+1.6&&o.y+o.h>k*pitch+.6)&&!slabs.some(s=>abs(s[0]-u)<s[2]/2+.42))conditioner(u,k*pitch+1.1)
  }
  if(chance(.5))dish(-L/2+.4,rand(1,F-.4)*pitch,.12);
  const house='house '+Math.round(L*100)+street+number;
  if(i===0&&street){
   // The address hangs between the ground and first floors, clear of balconies.
   // One plate a house, on the blank wall closest to the entrance.
   const free=[...Array(m).keys()].filter(j=>j!==e&&!slabs.some(s=>s[1]<4&&abs(s[0]-(j+.5)*b+L/2)<b*.6)),j=free.length?free.sort((a,b)=>abs(a-e)-abs(b-e))[0]:e?0:m-1;
   addressPlate((j+.5)*b-L/2,free.length?2.72:2.55,free.length?.03:.05,street,number,number%3>0,house)
  }
  if(i===2)yellowPipe(L,2.68);
  if(i===0){podyizd((e+.5)*b-L/2,0,alt,street?0:number,house);frontGarden(L,.02,(e+.5)*b-L/2)}
  if(pitched&&!end)for(const s of [-1,1])downpipe(s*(L/2-.14),H-.2);
  detail(()=>{
   // Rising damp, streaks below the sills and an occasional tangle of cable.
   for(const o of ops)if(chance(.3)&&o.kind!=='door'&&!o.out){const u=o.x+pick([-1,1])*o.w*.42,l=rand(.25,.8);tri([u-.07,o.y-.09,.006],[u+.07,o.y-.09,.006],[u+.02,o.y-.09-l,.006],tint(c,.84))}
   if(chance(.7)){const u=rand(-L*.4,L*.4);ribbonLocal([u,H,.05],[u+rand(-1.2,1.2),2.9,.05],.1,.013,'4b5558',10)}
  })
 });
 if(pitched){
  stub(0,H,0,0,0,0,trim);
  box(0,H+.02,0,w+.2,.14,d+.2,trim);
  const rc=pick(['9aa39c','a5634b','7f8f8c','b06a4c']);
  gableRoof(w,d,H+.1,1.35,rc,c,.4,.36,1.3);
  for(const s of [-1,1])dormer(s*w*.2,H+.42,s*(d/2-.35),s,rc,c);
  chimney(-w*.28,H+.8,-.55,1.25);chimney(w*.3,H+.8,.55,1.25);antenna(w*.05,H+1.3,0,2.1)
 }else flatRoof(w,d,H,n,c)
}
// Flats over a shop, from the shop cornice upwards.
function upperRoof(h){return 3.79+pitch*floor(h/2)}
function flatsAbove(h,paint){
 const y0=3.86,rows=floor(h/2),H=upperRoof(h),w=5.47,d=3.91,m=base[12]*31+base[14]*17;
 keyed(m,base[13],()=>{
  const brick=chance(.5),c=brick?pick(['c07a5c','b96f55','cf9a72']):paint,trim=brick?'ecdcbe':'f3ead4';
  faces(w,d,(L,i)=>{
   const end=i%2,n=end?1:3,b=L/n,ops=[],arch=brick&&rows<3;
   for(let j=0;j<n;j++)for(let k=0;k<rows;k++)ops.push({x:(j+.5)*b-L/2,y:y0+.62+k*pitch,w:end?1:1.04,h:1.66,kind:'tall',arch:arch?.42:0,frame:pick(['f4f1e6','f4f1e6','8a6047']),sill:trim});
   skin(L,y0-.1,H,ops,brick?c:stucco(c));
   for(const o of ops){fitWindow(o,c,.17);surround(o,trim,.11,.05);if(!arch&&!end&&o.y<y0+1)brow(o,trim,j3(o))}
   if(brick)masonry(L,y0,H,ops,c,L*rows*4);
   for(const s of [-1,1])stub(s*(L/2-.13),(H+y0)/2,0,.26,H-y0,.06,trim);
   for(let k=1;k<rows;k++)stub(0,y0+k*pitch-.12,0,L,.13,.07,trim);
   if(!i){
    balcony(0,y0+(rows>1?pitch:0)+.04,1.8,'iron',c);
    conditioner(L/2-.52,y0+.4);if(rows>1)washing(-b,y0+pitch+.5,.02,1.2)
   }
   detail(()=>{for(let u=-L/2+.12;u<L/2;u+=.3)stub(u,H-.13,0,.13,.16,.17,trim)})
  });
  box(0,H,0,w+.42,.12,d+.42,trim);box(0,H+.1,0,w+.62,.1,d+.62,trim);
  const rc=pick(['9c5a45','6f8482','a5634b']);
  gableRoof(w,d,H+.16,1.25,rc,c,.34,.32,1.2);
  dormer(0,H+.42,d/2-.3,1,rc,c);chimney(-1.5,H+.7,-.5,1.2);chimney(1.7,H+.7,-.4,1.1);
 })
}
function j3(o){return abs(o.x)<.5?'pediment':'flat'}
// Private houses: slate roof, painted frames and shutters, a small glazed porch.
function house(x,z,turn=0){
 const w=4.42,d=3.5;
 keyed(x,z,()=>place(x,z,()=>{
  const c=pick(['ecdbad','e8b48e','a9cfc0','f3e6cb','c9d4d8','dba07c','b7674f']),brick=c==='b7674f',H=2.86,trim=pick(['f3ead4','5f93a8','5b8c74','f3ead4']),rc=pick(['9aa39c','a5503b','6f8482','b5673f','8b9a93']);
  plinth(w,d,.46,'8d8378');
  const veranda=chance(.55);
  faces(w,d,(L,i)=>{
   const end=i%2,ops=[];
   if(i===0){ops.push({x:1.25,y:1.02,w:1.12,h:1.28,kind:'sash',frame:trim});if(!veranda)ops.push({x:-1.4,y:1.02,w:1.02,h:1.28,kind:'sash',frame:trim})}
   else if(end)ops.push({x:rand(-.4,.4),y:1.02,w:.92,h:1.22,kind:'sash',frame:trim});
   else ops.push({x:-1.1,y:1.02,w:.92,h:1.22,kind:'sash',frame:trim},{x:1.2,y:1.3,w:.6,h:.66,kind:'plastic',frame:trim});
   skin(L,.46,H,ops,brick?c:stucco(c));
   for(const o of ops){
    fitWindow(o,c,.15);surround(o,trim,.1,.05);
    if(o.h>1&&trim!=='f3ead4'||i===0)for(const s of [-1,1]){
     const u=o.x+s*(o.w/2+.38);
     if(abs(u)>L/2-.25)continue;
     stub(u,o.y+o.h/2,0,.4,o.h+.06,.05,tint(trim,.86));
     detail(()=>{for(let k=1;k<6;k++)panel(u,o.y+o.h*k/6,.056,.32,.035,tint(trim,.66))})
    }
    tri([o.x-o.w/2-.16,o.y+o.h+.1,.07],[o.x+o.w/2+.16,o.y+o.h+.1,.07],[o.x,o.y+o.h+.36,.07],trim)
   }
   masonry(L,.46,H,ops,c,brick?46:7);
   for(const s of [-1,1])stub(s*(L/2-.1),(H+.46)/2,0,.2,H-.46,.04,brick?'ecdcbe':tint(c,1.1));
   if(end)yellowPipe(L,2.5)
  });
  gableRoof(w,d,H,1.55,rc,c,.42,.3);
  for(const s of [-1,1])object(local(s*w/2,0,0,0,s*PI/2),()=>{
   const o={x:0,y:H+.32,w:.62,h:.66};panel(o.x,o.y+.33,.02,o.w,o.h,'4d727b');bar(0,o.y+.33,.05,.66,.02,trim);bar(0,o.y+.33,.62,.05,.02,trim);surround(o,trim,.09,.05);
   detail(()=>{for(let i=-5;i<=5;i++)if(abs(i)>1)panel(i*.27,H+.1+(1.5-abs(i)*.27)*.42,.006,.02,(1.5-abs(i)*.27)*.8,tint(c,.8))})
  });
  chimney(1.15,H+.7,-.55,1.35);if(chance(.6))antenna(-1.5,H+.7,-.7,2.4);
  if(chance(.5))dish(w/2-.3,H-.5,d/2+.1);
  if(veranda){
   object(local(-1.08,0,d/2),()=>{
    box(0,.2,.62,2.1,1.1,1.24,tint(c,.92));box(0,1.5,.62,1.98,1.6,1.12,'52777f');
    faces(2.02,1.18,(L,i)=>object(local(0,0,i===0?.62:0),()=>{
     if(i===2)return;
     const n=i?2:4;object(local(0,0,i?0:0),()=>{
      for(let k=0;k<=n;k++)bar(-L/2+L*k/n,1.5,.07,1.6,i?.0:.0,trim);
      for(const y of [.76,1.3,1.8,2.27])bar(0,y,L,.05,0,trim)
     })
    }));
    quad([-1.24,2.72,-.05],[1.24,2.72,-.05],[1.24,2.26,1.5],[-1.24,2.26,1.5],rc);
    quad([-1.24,2.18,1.5],[1.24,2.18,1.5],[1.24,2.26,1.5],[-1.24,2.26,1.5],tint(rc,.7));
    for(const s of [-1,1])tri([s*1.0,2.28,.02],[s*1.0,2.68,.02],[s*1.0,2.28,1.24],trim);
    box(.5,1.28,1.26,.78,2.02,.07,tint(trim,.8));panel(.5,1.72,1.3,.52,.8,'52777f');box(.5,.12,1.55,1.1,.3,.5,'b9b2a1')
   })
  }else{
   box(0,1.4,d/2+.03,.92,2.0,.09,tint(trim,.78));panel(0,1.85,d/2+.08,.5,.7,'52777f');
   for(let i=0;i<3;i++)box(0,.34-i*.16,d/2+.3+i*.26,1.4+.1*i,.2,.5,'b9b2a1');
   quad([-.9,2.76,d/2],[.9,2.76,d/2],[.9,2.5,d/2+.95],[-.9,2.5,d/2+.95],rc);
   for(const s of [-1,1])rod([s*.78,.2,d/2+.86],[s*.78,2.5,d/2+.86],.045,trim,5);
   detail(()=>{// A vine climbs the porch.
    for(let i=0;i<22;i++){const y=.3+i*.1,q=.78+.09*sin(i*2);tri([-q-.15,y,d/2+.9],[-q+.16,y+.05,d/2+.93],[-q+.02,y+.24,d/2+.95],i%2?'6da05a':'4f8a5d')}
   })
  }
  frontGarden(w,d/2,veranda?-1:0);
  // Rain barrel and stacked firewood.
  cyl(w/2+.24,.38,d/2-.35,.27,.8,'5d8798',9,.3);cyl(w/2+.24,.79,d/2-.35,.25,.03,'8fc6c4',9);
  detail(()=>{for(let i=0;i<14;i++){const q=floor(i/5);rod([-w/2-.42,.12+q*.17,-1.2+(i%5)*.19+(q%2)*.09],[-w/2-.06,.12+q*.17,-1.2+(i%5)*.19+(q%2)*.09],.085,i%3?'a87a50':'c59a68',6)}})
 },turn));
 solid(x,z,w,3.68,4.16,turn);reserve(...offsetPoint(x,z,turn,0,.6),w+.4,5.2,4.16,turn)
}
// Leaves store how lit they are in the green channel, above two. The painter
// restores green from the other two and cuts the crown into a light and a dark
// patch with a leafy border, so the facets of the mesh never show.
function leaf(c,lit){const [r,,b]=rgb(c);return [r,2+clamp(lit),b]}
// A lumpy ball. Scalloped sprigs stand on edge around it and break the
// silhouette, whichever side it is seen from.
function clump(x,y,z,r,ry,c,n=10,m=6,rz=r){
 const phase=rand(0,6),swell=(b,v)=>1+.085*sin(b*3+phase+v*4)+.05*sin(b*5-phase*2+v*7);
 const glow=(b,v)=>leaf(c,.62+.62*v+.13*sin(b*2+phase));
 const pt=(i,j)=>{
  const a=i*PI/m-PI/2,b=(j+.5*(i%2))*TAU/n,k=swell(b,sin(a));
  return [[x+r*k*cos(a)*cos(b),y+ry*k*sin(a),z+rz*k*cos(a)*sin(b)],glow(b,sin(a))]
 };
 const skin=(...p)=>{for(const [q,g] of p)vertex(q,g)};
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const k=i%2?1:0;
  if(i>0)skin(pt(i,j),pt(i,j+1),pt(i+1,j+k));
  if(i<m-1)skin(pt(i,j+1),pt(i+1,j+1+k),pt(i+1,j+k))
 }
 const sprig=i=>{
  const v=sin(i*1.93+phase)*.88,b=i*2.4+phase,q=sqrt(1-v*v),k=swell(b,v)*.93;
  const o=[x+r*k*q*cos(b),y+ry*k*v,z+rz*k*q*sin(b)],out=[q*cos(b),v,q*sin(b)],up=[-v*cos(b),q,-v*sin(b)];
  const s=min(r,ry*1.3,rz)*rand(.24,.34),g=glow(b,v);
  let last=null;
  for(let j=0;j<=6;j++){
   const a=(j/6-.5)*2.9,e=s*(j%2?1:.8),p=add(add(o,out,cos(a)*e),up,sin(a)*e);
   if(last)skin([o,g],[last,g],[p,g]);last=p
  }
 };
 for(let i=0;i<7;i++)sprig(i);
 detail(()=>{for(let i=7;i<22;i++)sprig(i)})
}
function shrub(x,y,z,rx,ry,rz,c){clump(x,y,z,rx,ry,c,8,4,rz)}
// Trees are only noted while the town is being built. They are planted last,
// when every wall, kerb and shelter is known.
const grove=[],crownReach=[.36,.17,.27,.27],crownFoot=[.42,.2,.44,.12];
function tree(x,z,h,type=0){
 if(waterAt(x,z,.62))return;
 if(h>2.2)solid(x,z,.3,.3,h);
 if(!(type in crownReach))type=0;
 grove.push({x,z,n:normal(x,z),h,type,trunk:h>2.2?blockers[blockers.length-1]:null})
}
function plantGrove(){
 for(const t of grove){if(t.trunk)t.n=t.trunk.n;t.r=t.h*crownReach[t.type];t.low=t.h*crownFoot[t.type]}
 const kept=[];
 for(const t of grove){
  const n=t.n,m=at(R*atan2(n[0],n[1]),R*Math.asin(n[2])),near=blockers.filter(b=>b!==t.trunk&&dot(b.n,n)>.95),others=grove.filter(o=>o!==t&&!o.gone&&dot(o.n,n)>.99);
  const roadsHere=roadsNear(mul(n,R),-1,6.2),tall=[...near,...keepOut.filter(b=>dot(b.n,n)>.95)].filter(b=>b.h>t.low+.3),walls=tall.filter(b=>b.w>.6||b.d>.6),posts=tall.filter(b=>b.w<=.6&&b.d<=.6&&!grove.some(o=>o.trunk===b));
  const gap=(p,b)=>{const u=abs(dot(p,b.right))*R-b.w,v=abs(dot(p,b.back))*R-b.d;return u<0&&v<0?max(u,v):Math.hypot(max(u,0),max(v,0))};
  // A tree that has to step aside must not step into a named view.
  const views=stops.map(([,u,v,a,,far])=>({n:normal(u,v),m:at(u,v,0,a),far})).filter(q=>dot(q.n,n)>.93);
  // Nor may its crown hang in front of a sign.
  const words=lettering.filter(o=>o.h>.1&&dot(o.at,n)>R*.98&&len(o.at)-R<t.h&&len(o.at)-R>t.low-.2);
  const fits=(p,k,moved)=>{
   if(words.some(o=>{const v=sub(mul(p,R),o.at),c=clamp(dot(v,o.n),0,3.6),e=sub(v,mul(o.n,c));return len(sub(e,mul(p,dot(e,p))))<t.r*k+.25}))return false;
   if(views.some(q=>{const g=dot(p,q.m.slice(8,11))*R,e=abs(dot(p,q.m)*R);return g>(moved?-9:1)&&g<q.far+t.r*k&&e<t.r*k+min(3.2,.8*max(0,q.far-g)+.5)}))return false;
   if(waterAt(R*atan2(p[0],p[1]),R*Math.asin(p[2]),.62)||ribbonGap(mul(p,R),roadsHere).g<max(.34,t.low*k<2.15?t.r*k*1.12:0))return false;
   if(walls.some(b=>gap(p,b)<t.r*k+.36)||posts.some(b=>gap(p,b)<t.r*k*.8)||near.some(b=>gap(p,b)<.28))return false;
   return !others.some(o=>len(sub(o.n,p))*R<.46*(o.r+t.r*k))
  };
  let best=null;
  for(const k of [1,.88,.77,.67,.58])for(let d=0;d<=2.6;d+=.32){
   const cost=d+(1-k)*3.2;if(best&&cost>=best.cost)break;
   for(let a=0;a<(d?14:1);a++){
    const p=unit(add(add(n,m,d*cos(a*TAU/14)/R),m.slice(8,11),d*sin(a*TAU/14)/R));
    if(fits(p,k,d>0)){best={p,k,cost};break}
   }
  }
  if(!best){t.gone=true;if(t.trunk)blockers.splice(blockers.indexOf(t.trunk),1);continue}
  t.n=best.p;t.h*=best.k;t.r*=best.k;t.shift=len(sub(n,best.p))*R;kept.push(t);
  if(t.trunk){t.trunk.n=best.p;t.trunk.h=t.h+hillAt(R*atan2(best.p[0],best.p[1]),R*Math.asin(best.p[2]))}
 }
 for(const t of kept)drawTree(R*atan2(t.n[0],t.n[1]),R*Math.asin(t.n[2]),t.h,t.type,t.x,t.z);
 finish()
}
function drawTree(x,z,h,type,kx,kz){
 if(type===3)return drawSpruce(x,z,h);
 const k=h/4;
 keyed(kx,kz,()=>place(x,z,()=>{
  cyl(0,.26*h,0,.13*k+.03,h*.62,'7a5a45',7,.075*k+.02);cyl(0,.5,0,.145*k+.035,1.1,'f2ecdc',7,.13*k+.03);
  if(type===1){
   const c=pick(['4b9468','559f6c','448a62']);
   clump(0,h*.42,0,.62*k,h*.24,c);clump(.05*k,h*.66,.04,.55*k,h*.23,tint(c,1.05));clump(-.03,h*.87,0,.36*k,h*.18,tint(c,1.1),9,6)
  }else if(type===2){
   const c=pick(['a9bf62','bccb6e','98b768']);
   clump(0,h*.74,0,.86*k,h*.24,c);clump(.5*k,h*.6,.2*k,.56*k,h*.16,tint(c,.95));clump(-.46*k,h*.62,-.24*k,.58*k,h*.17,tint(c,1.04))
  }else{
   const c=pick(['57a26b','66ab6c','4d9a67','76ad66']);
   for(let j=0;j<3;j++){const a=j*2.1+.4;rod([0,h*.36,0],[.72*k*cos(a),h*.6,.72*k*sin(a)],.055*k,'7a5a45',5,.035*k)}
   clump(0,h*.82,0,.98*k,h*.22,tint(c,1.05));
   for(let j=0;j<4;j++){const a=j*PI/2+rand(0,.7);clump(.78*k*cos(a),h*rand(.58,.68),.78*k*sin(a),rand(.62,.8)*k,h*rand(.15,.19),tint(c,rand(.92,1.05)))}
  }
 }))
}
