// Named buildings of Bakhmut. Proportions, storeys, colours and ornament follow
// photographs taken between 2016 and 2021; widths are shortened to fit the globe.
// Every facade reuses the relief tools of the kit.
function lathe(x,y,z,profile,c,n=12,turn=0){
 const p=(i,j)=>[x+profile[i][0]*cos(turn+j*TAU/n),y+profile[i][1],z+profile[i][0]*sin(turn+j*TAU/n)];
 for(let i=1;i<profile.length;i++){
  const k=typeof c==='function'?c(i):c;
  for(let j=0;j<n;j++){
   if(profile[i-1][0]>.001)tri(p(i-1,j),p(i-1,j+1),p(i,j),k);
   if(profile[i][0]>.001)tri(p(i-1,j+1),p(i,j+1),p(i,j),k)
  }
 }
}
function cornice(L,y,c,p=.26,dent=1){
 stub(0,y-.27,0,L,.09,p*.3,c);
 stub(0,y-.1,0,L+p*1.3,.12,p*.72,tint(c,.96));stub(0,y,0,L+p*2,.09,p,c);
 if(dent)detail(()=>{const n=Math.round(L/.25);for(let i=0;i<n;i++)stub(-L/2+L*(i+.5)/n,y-.21,0,.11,.13,p*.6,c)})
}
function pilaster(x,y0,y1,w,c,p=.09,flutes=0){
 stub(x,(y0+y1)/2,0,w,y1-y0,p,c);
 stub(x,y0+.1,0,w+.1,.2,p+.05,c);stub(x,y1-.09,0,w+.13,.18,p+.07,c);
 if(flutes)detail(()=>{for(let i=0;i<flutes;i++)panel(x+w*((i+.5)/flutes-.5),(y0+y1)/2,p+.004,w*.07,y1-y0-.5,tint(c,.76))})
}
// Rusticated or brick courses, interrupted at the openings.
function courses(L,y0,y1,ops,step,c,h=.04){
 detail(()=>{
  for(let y=y0+step;y<y1-.02;y+=step){
   let l=-L/2;
   for(const o of ops.filter(o=>o.y-.12<y&&o.y+o.h+.2>y).sort((a,b)=>a.x-b.x)){
    const e=o.x-o.w/2-.15;
    if(e-l>.05)panel((l+e)/2,y,.005,e-l,h,c);
    l=max(l,o.x+o.w/2+.15)
   }
   if(L/2-l>.05)panel((l+L/2)/2,y,.005,L/2-l,h,c)
  }
 })
}
function line(L,n,o){return Array.from({length:n},(_,i)=>({...o,x:(i+.5)*L/n-L/2+(o.dx||0)}))}
function dressed(ops,c,t){
 for(const o of ops){
  if(o.kind==='gate'){surround(o,o.t||t,.16,.08);continue}
  fitWindow(o,c,o.deep||.2);
  if(o.plain)continue;
  surround(o,o.t||t,o.edge||.11,.06);
  if(o.brow)brow(o,o.t||t,o.brow);
  if(o.key)stub(o.x,o.y+o.h+.1,0,.2,.34,.12,o.t||t);
  if(o.apron)stub(o.x,o.y-.36,0,o.w+.1,.34,.05,o.t||t)
 }
}
// A projecting part of a facade with its own openings.
function risalit(x,w,y0,y1,p,ops,c,t,wall=c){
 object(local(x,0,p),()=>{skin(w,y0,y1,ops,wall);dressed(ops,c,t)});
 for(const s of [-1,1])quad([x+s*w/2,y0,0],[x+s*w/2,y0,p],[x+s*w/2,y1,p],[x+s*w/2,y1,0],tint(c,.92));
 quad([x-w/2,y1,0],[x+w/2,y1,0],[x+w/2,y1,p],[x-w/2,y1,p],t)
}
// Stepped or curved parapet given as half of a symmetrical outline.
function gablet(x,y,z,half,d,c,t){
 const pts=[...half.map(([u,v])=>[-u,v]),...half.slice().reverse()];
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[u,v]=pts[i];
  for(const q of [z,z-d])quad([x+a,y,q],[x+u,y,q],[x+u,y+v,q],[x+a,y+b,q],c);
  quad([x+a,y+b,z+.05],[x+u,y+v,z+.05],[x+u,y+v,z-d-.05],[x+a,y+b,z-d-.05],t);
  quad([x+a,y+b-.09,z+.05],[x+u,y+v-.09,z+.05],[x+u,y+v,z+.05],[x+a,y+b,z+.05],t)
 }
}
function ironBalcony(x,y,w,d=.8,c='3b4a4c',slab='d9cfba'){
 box(x,y-.07,d/2,w,.14,d,slab);
 for(const s of [-1,1]){stub(x+s*w*.36,y-.3,0,.12,.34,.36,slab);stub(x+s*w*.36,y-.19,0,.12,.12,.6,slab)}
 const rail=L=>{
  bar(0,y+.86,L,.05,-.02,c,.05);bar(0,y+.08,L,.035,-.015,c,.03);bar(0,y+.66,L,.02,-.01,c,.02);
  const n=max(2,Math.round(L/.2));
  for(let i=0;i<=n;i++)panel(-L/2+L*i/n,y+.45,0,.024,.84,c);
  detail(()=>{for(let i=0;i<n;i++)circle(-L/2+L*(i+.5)/n,y+.36,.002,.066,c,7)})
 };
 object(local(x,0,d-.03),()=>rail(w));
 for(const s of [-1,1])object(local(x+s*(w/2-.02),0,d/2,0,s*PI/2),()=>rail(d-.05))
}
function goldCross(x,y,z,s=1,c='e8b73d'){
 rod([x,y,z],[x,y+1.05*s,z],.035*s,c,5);
 rod([x-.27*s,y+.72*s,z],[x+.27*s,y+.72*s,z],.032*s,c,4);
 rod([x-.13*s,y+.9*s,z],[x+.13*s,y+.9*s,z],.026*s,c,4);
 rod([x-.14*s,y+.42*s,z],[x+.14*s,y+.3*s,z],.026*s,c,4)
}
const goldLeaf=i=>['c98a1e','e0a52b','f0bf43','f7d467','ffe08a'][min(4,i>>1)];
function cupola(x,y,z,r,n=14,onion=1){
 // Rounded helmet, narrow neck, ball and cross.
 const p=onion?[[.8,0],[.98,.2],[1.04,.46],[.93,.74],[.68,1],[.36,1.2],[.13,1.36],[.07,1.55]]:[[1.05,0],[1.08,.1],[1,.36],[.83,.64],[.56,.87],[.25,1],[.1,1.08],[.07,1.22]];
 lathe(x,y,z,p.map(([a,b])=>[a*r,b*r]),goldLeaf,n);
 const t=y+p[7][1]*r;
 orb(x,t+.03,z,.13*r,.13*r,.13*r,'f0bf43',7,4);goldCross(x,t+.1*r,z,max(.55,r*.82))
}
// Octagonal or round drum with arched lights on every face.
function drum(x,y,z,r,h,n,c,t,light=.5,turn=0){
 const w=2*r*Math.tan(PI/n);
 object(local(x,y,z),()=>{
  for(let i=0;i<n;i++)object(local(0,0,0,0,turn+i*TAU/n),()=>object(local(0,0,r),()=>{
   const o={x:0,y:h*.18,w:w*light,h:h*.6,arch:true,kind:'tall',frame:t,nosill:1};
   skin(w,0,h,[o],c);reveal(o,c,.12);glazing(o,-.12,'tall',t);surround(o,t,.07,.04);
   stub(-w/2,h/2,0,.12,h,.05,t);stub(0,h-.05,0,w+.08,.12,.1,t);stub(0,.06,0,w+.05,.12,.07,t)
  }))
 })
}
function steps(x,z,w,n,c='bdb3a0',rise=.16,run=.3){
 for(let i=0;i<n;i++)box(x,(n-i)*rise/2-.2,z+i*run+run/2,w+i*.12,(n-i)*rise+.4,run+.01,i%2?tint(c,.95):c)
}
function plaque(x,y,z,label,c='2f5c86',h=.17){
 const w=label.length*h*.95+.2;
 stub(x,y,z,w,h+.16,.03,white);panel(x,y,z+.034,w-.05,h+.11,c);sign(label,x,y,z+.04,h,white,.82)
}
function leafDoor(o,z,c){
 // Two panelled leaves with diamonds, after the green door on Pershyna.
 const {x,y,w,h}=o,t=o.arch?h-w/2*(o.arch===true?1:o.arch):h;
 panel(x,y+h/2,z-.01,w,h,'2f4447');
 for(const s of [-1,1]){
  const u=x+s*w/4;
  box(u,y+t/2,z+.03,w/2-.02,t,.07,c);
  detail(()=>{
   for(const [k,q] of [[.15,.2],[.52,.34],[.86,.17]])stub(u,y+t*k,z+.065,w*.34,t*q,.03,tint(c,1.16));
   quad([u,y+t*.38,z+.1],[u+w*.1,y+t*.52,z+.1],[u,y+t*.66,z+.1],[u-w*.1,y+t*.52,z+.1],tint(c,.78));
   for(const k of [.15,.86])circle(u,y+t*k,z+.1,.055,tint(c,.75),8)
  })
 }
 box(x+.07,y+t*.45,z+.08,.04,.2,.05,gold)
}
// A generic body for the merchant and school buildings.
function historic(o){
 const {w,d,c,t}=o,base=o.base??.6,ys=[base];
 for(const h of o.fl)ys.push(ys[ys.length-1]+h);
 const H=ys[ys.length-1],wall=o.brick?c:stucco(c);
 plinth(w,d,base,o.stone||'8d8378');
 faces(w,d,(L,i)=>{
  const ops=o.ops(i,L,ys)||[];
  skin(L,base-.02,H,ops,wall);dressed(ops,c,t);
  if(o.brick)masonry(L,base,H,ops,c,L*(H-base)*1.1);
  if(o.rust)courses(L,base,ys[1]-.12,ops,o.rust,tint(c,.8));
  for(let k=1;k<ys.length-1;k++){stub(0,ys[k]-.06,0,L+.06,.12,.1,t);stub(0,ys[k]-.2,0,L,.06,.05,t)}
  if(o.after)o.after(i,L,H,ys,ops);
  if(!o.bare)cornice(L,H+.02,t,o.corn||.28)
 });
 if(o.roof)gableRoof(w,d,H+.05,o.rise||1.1,o.roof,c,o.over||.36,.36,o.hip??(d/2+.3));
 return H
}

// Bank of Azov and the Don, Nezalezhnosti 60. Two storeys, 1902.
function azovBank(x,z,turn){
 const w=9.2,d=4.4,c='b04f3e',t='ece1cc',green='4f7a64';
 place(x,z,()=>{
  const H=historic({w,d,c,t,brick:1,fl:[2.8,3.25],rust:.27,roof:'9a5a45',rise:.85,stone:'7d5047',
   ops:(i,L,y)=>{
    if(i===2)return [...line(L,6,{y:y[0]+.55,w:.7,h:1.5,kind:'sash'}),...line(L,6,{y:y[1]+.6,w:.7,h:1.7,arch:.5,kind:'tall'})];
    if(i)return [...line(L,3,{y:y[0]+.55,w:.62,h:1.5,kind:'sash',key:1}),...line(L,3,{y:y[1]+.55,w:.64,h:1.9,arch:true,kind:'tall'})];
    const m=line(L-3.3,6,{y:y[0]+.62,w:.6,h:1.42,kind:'sash',key:1,brow:'flat'});
    return [...m,...line(L-3.3,6,{y:y[1]+.55,w:.66,h:1.95,arch:true,kind:'tall',edge:.14,apron:1})]
   },
   after:(i,L,H,y)=>{
    if(i===0){
     for(let k=0;k<=6;k++){const u=(k/6-.5)*(L-3.3);for(const s of [-1,1])pilaster(u+s*.105,y[1]+.1,H-.32,.13,t,.1)}
     for(const s of [-1,1]){
      const u=s*(w/2-.83),door=s<0;
      const g=door?{x:0,y:y[0]-.35,w:.95,h:2.5,arch:true,kind:'door',plain:1}:{x:0,y:y[0]+.5,w:.8,h:1.6,arch:true,kind:'tall'};
      const v={x:0,y:y[1]+.18,w:.78,h:2.3,arch:true,kind:'door',edge:.15};
      risalit(u,1.66,.35,H+.12,.26,[g,v],c,t);
      object(local(u,0,.26),()=>{
       if(door){leafDoor(g,-.14,'365f8c');surround(g,t,.16,.08);steps(0,.02,1.5,3,'a99a88',.14,.26);plaque(-.95,1.5,0,'60')}
       for(const q of [-1,1]){pilaster(q*.64,y[1]+.1,H-.2,.25,t,.12,4);pilaster(q*.7,.6,y[1]-.2,.2,tint(c,.85),.07)}
       ironBalcony(0,y[1]+.08,1.62,.75);
       stub(0,H-.34,0,1.5,.34,.05,t);detail(()=>{for(let k=-3;k<=3;k++)circle(k*.2,H-.34,.06,.07,tint(t,.8),7)});
       cornice(1.7,H+.14,t,.26);
       for(const q of [-1,1])quad([q*.98,H+.2,.24],[0,H+.72,.24],[0,H+.72,-.3],[q*.98,H+.2,-.3],green);
       tri([-.86,H+.2,.2],[.86,H+.2,.2],[0,H+.66,.2],t);tri([-.6,H+.27,.21],[.6,H+.27,.21],[0,H+.57,.21],c)
      });
      object(local(u,H+.2,-.72),()=>{
       lathe(0,0,0,[[1.16,0],[1.16,.32],[1,.34],[.36,1.62],[.3,1.64],[.3,1.9],[.38,1.92],[.06,2.42]],i=>i<2?t:i<4?green:i<7?t:'3f6654',4,PI/4);
       detail(()=>{for(let r=0;r<5;r++)for(let q=0;q<4;q++)object(local(0,0,0,0,q*PI/2),()=>{const k=.5+r*.22,e=(1-.5*r/5)*.62;for(let j=-2;j<=2;j++)tri([j*e/3-.07,k,.71-r*.088+.02],[j*e/3+.07,k,.71-r*.088+.02],[j*e/3,k-.13,.76-r*.088+.02],'6d9a80')})});
       orb(0,2.5,0,.09,.12,.09,'d9b95c',6,4)
      })
     }
    }else for(let k=0;k<=3;k++)pilaster((k/3-.5)*(L-.3),y[1]+.1,H-.32,.24,t,.1);
   }});
  for(const u of [-2.4,-.8,.8,2.4])chimney(u,H+.3,-.9,.95,'a8493a',.42);
  for(const u of [-1.6,0,1.6])box(u,H+.28,d/2+.1,.2,.42,.2,t)
 },turn);
 solid(x,z,w,d,8.6,turn)
}

// District council of 1898, later the college of transport, Myru.
function collegeHouse(x,z,turn){
 const w=7,d=4.4,c='ad4839',t='efe7d6';
 place(x,z,()=>fitted(.94,()=>{
  const H=historic({w,d,c,t,brick:1,fl:[2.6,2.75,1.7],rust:.25,base:.7,stone:'3d5a55',roof:'7d8a88',rise:.8,
   ops:(i,L,y)=>{
    const n=i%2?3:6,z0=i===0?[-2.95,-2.3,2.3,2.95]:null,row=(o)=>z0?z0.map(x=>({...o,x})):line(L,n,o);
    return [...row({y:y[0]+.55,w:.5,h:1.4,kind:'sash',brow:i?0:'flat'}),...row({y:y[1]+.5,w:.5,h:1.6,kind:'sash',brow:i===2?0:'pediment',apron:1}),...row({y:y[2]+.35,w:.52,h:.85,kind:'sash'})]
   },
   after:(i,L,H,y)=>{
    if(i%2)for(let k=0;k<=3;k++)pilaster((k/3-.5)*(L-.24),y[1]+.05,H-.25,.2,t);
    if(i)return;
    for(const s of [-1,1])for(const u of [1.95,3.36])pilaster(s*u,y[0],H-.25,.22,t,.1);
    // The middle rises one storey above the wings.
    const top=H+1.05,W=3.7,ops=[
     {x:0,y:y[0]-.25,w:.86,h:2.15,kind:'door',plain:1},{x:-.86,y:y[0]+.3,w:.62,h:1.5,kind:'sash'},{x:.86,y:y[0]+.3,w:.62,h:1.5,kind:'sash'},
     {x:-1.5,y:y[0]+.45,w:.42,h:1.4,kind:'sash',brow:'pediment'},{x:1.5,y:y[0]+.45,w:.42,h:1.4,kind:'sash',brow:'pediment'},
     ...[-.68,0,.68].map(x=>({x,y:y[1]+.4,w:.56,h:1.95,arch:true,kind:'tall',edge:.07})),
     ...[-1.5,1.5].map(x=>({x,y:y[1]+.45,w:.46,h:1.7,kind:'sash',brow:'pediment'})),
     ...[-1.35,-.65,0,.65,1.35].map(x=>({x,y:y[2]+.7,w:.44,h:.66,kind:'sash',edge:.06}))];
    risalit(0,W,.4,top,.42,ops,c,t);
    object(local(0,0,.42),()=>{
     for(const u of [-1.78,-1.13,1.13,1.78])pilaster(u,y[0],y[2]+.02,.15,t,.1);
     for(const u of [-.34,.34])cyl(u,y[1]+1.1,.1,.065,1.7,t,7);
     stub(0,y[2]+.24,0,W+.3,.2,.24,t);stub(0,y[2]+.08,0,W+.1,.14,.12,t);
     courses(W,y[2]+.4,top,ops,.21,tint(c,.86));
     gablet(0,top,.03,[[1.95,.02],[1.95,.3],[1.15,.36],[.7,.62],[0,.8]],.34,c,t);
     circle(0,top+.36,.05,.24,t,14);sign('1898',0,top+.36,.06,.15,c,.8,.36);
     // Curved iron canopy over a wide flight of steps.
     for(let k=0;k<8;k++){const p=j=>[(j/4-1)*1.25,y[0]+2.05+.42*(1-(j/4-1)**2)];const [a,b]=p(k),[u,v]=p(k+1);quad([a,b,0],[u,v,0],[u,v,.95],[a,b,.95],'34494c');quad([a,b-.12,.95],[u,v-.12,.95],[u,v,.95],[a,b,.95],'50686a')}
     sign('КОЛЕДЖ',0,y[0]+2.12,.97,.2,'f4d88a');
     steps(0,.05,2.3,5,'c4b6a4',.14,.26);
     for(const s of [-1,1]){box(s*1.5,.42,.7,.26,1.05,1.5,c);box(s*1.5,.97,.7,.36,.1,1.6,t);box(s*1.5,.55,1.55,.44,1.25,.4,c);panel(s*1.5,.62,1.756,.24,.36,'3f77b0')}
    });
    for(const s of [-1,1]){const u=s*3.35;for(const q of [-.2,.2]){box(u+q*.8,H+.35,.02,.12,.7,.12,t);tri([u+q*.8-.08,H+.7,.1],[u+q*.8+.08,H+.7,.1],[u+q*.8,H+1.05,.02],t)}}
   }});
  box(0,H+.55,-.3,3.6,1.1,3.4,c);gableRoof(3.6,3.4,H+1.08,.6,'7d8a88',c,.1,.36,1.2)
 }),turn);
 solid(x,z,w-.5,d,9.1,turn)
}

// Girls' gymnasium, 1883. Pink plaster and a row of red dormers.
function gymnasium(x,z,turn){
 const w=7,d=4.1,c='dd93a4',t='f4ecdf',r='b83a40';
 place(x,z,()=>fitted(.92,()=>{
  const H=historic({w,d,c,t,fl:[2.55,2.6],stone:'8c5a5c',roof:'aab1ab',rise:1.15,
   ops:(i,L,y)=>{
    const n=i%2?3:7,u=i===0?{dx:-.02}:{};
    const low=line(L,n,{...u,y:y[0]+.5,w:.58,h:1.4,kind:'plastic',brow:i===2?0:'flat'}),up=line(L,n,{...u,y:y[1]+.45,w:.58,h:1.5,kind:'plastic',brow:i===2?0:'pediment',apron:1});
    if(i===0)low.pop();
    return [...low,...up]
   },
   after:(i,L,H,y)=>{
    const n=i%2?3:7;
    if(i!==2)for(let k=0;k<=n;k++)pilaster((k/n-.5)*(L-.16),y[0],H-.3,.16,t,.07);
    if(i)return;
    // Columned porch at the end of the facade.
    object(local(3,0,0),()=>{
     box(0,.3,.55,1.35,.7,1.1,'c9bba8');steps(0,1.1,1.2,4,'c9bba8',.15,.2);
     leafDoor({x:0,y:.65,w:.8,h:1.95},.04,'e8e0d0');
     for(const s of [-1,1]){cyl(s*.52,1.72,.94,.1,2.1,t,9,.085);box(s*.52,.72,.94,.28,.14,.28,t);box(s*.52,2.76,.94,.27,.12,.27,t);rod([s*.62,.95,1],[s*.62,.45,1.84],.035,t,4)}
     box(0,2.9,.55,1.42,.18,1.12,t);tri([-.71,2.99,1.12],[.71,2.99,1.12],[0,3.45,1.12],c);
     for(const s of [-1,1])quad([s*.85,2.93,1.2],[0,3.52,1.2],[0,3.52,-.05],[s*.85,2.93,-.05],r)
    })
   }});
  for(const u of [-2.4,-.8,.8,2.4])object(local(u,H+.05,d/2-.15),()=>{
   tri([-.42,.02,.12],[.42,.02,.12],[0,.98,.12],'f4ecdf');tri([-.2,.1,.13],[.2,.1,.13],[0,.6,.13],'4d727b');
   for(const s of [-1,1])quad([s*.54,-.08,.22],[0,1.12,.22],[0,1.12,-1.3],[s*.54,-.08,-.5],r)
  });
  chimney(-1.6,H+.6,-.7,.9);chimney(1.6,H+.6,-.7,.9)
 }),turn);
 solid(x,z,w-.45,d,6.9,turn)
}

// Smolensky's town house, now the art school: brick lace and a long balcony.
function smolenskyHouse(x,z,turn){
 const w=5.6,d=3.8,c='a8573f',t='c47c59';
 place(x,z,()=>fitted(.95,()=>{
  const H=historic({w,d,c,t,brick:1,fl:[2.65,2.75],rust:.3,stone:'3c3f3e',roof:'8f8c80',rise:.8,corn:.4,
   ops:(i,L,y)=>{
    if(i%2)return [...line(L,2,{y:y[0]+.55,w:.62,h:1.4,arch:.3,kind:'plastic'}),...line(L,2,{y:y[1]+.5,w:.62,h:1.6,arch:.3,kind:'plastic'})];
    const low=line(L,7,{y:y[0]+.5,w:.52,h:1.35,arch:.35,kind:'plastic'}),up=line(L,7,{y:y[1]+.5,w:.54,h:1.6,arch:.3,kind:'plastic'});
    if(i)return [...low,...up];
    for(const k of [2,4])Object.assign(up[k],{y:y[1]+.06,h:2.04,kind:'door'});
    return [...low.slice(1,6),...up]
   },
   after:(i,L,H,y)=>{
    for(const s of [-1,1]){pilaster(s*(L/2-.12),y[0],H-.3,.24,tint(c,1.12),.1);if(i===0)pilaster(s*(L/2-.95),y[0],H-.3,.2,tint(c,1.12),.08)}
    detail(()=>{for(let u=-L/2+.3;u<L/2-.2;u+=.42){quad([u,H-.62,.03],[u+.13,H-.47,.03],[u,H-.32,.03],[u-.13,H-.47,.03],t);stub(u+.21,H-.45,0,.07,.3,.06,t)}});
    if(i)return;
    ironBalcony(0,y[1]+.04,3.2,.72,'2f3a3a','8f4d3a');
    for(const u of [-1.2,-.4,.4,1.2]){stub(u,y[1]-.35,0,.16,.4,.34,c);stub(u,y[1]-.2,0,.16,.14,.6,c)}
    for(const s of [-1,1])object(local(s*(L/2-.5),0,0),()=>{
     const o={x:0,y:.18,w:.7,h:1.95};leafDoor(o,.02,'4a3530');
     for(const q of [-1,1])quad([q*.62,2.32,.02],[q*.62,2.32,.72],[0,2.78,.72],[0,2.78,.02],'8f3b3a');
     tri([-.55,2.34,.68],[.55,2.34,.68],[0,2.72,.68],t);for(const q of [-1,1])rod([q*.5,1.9,.02],[q*.5,2.34,.62],.025,iron,4);
     steps(0,.02,.95,2,'6b6660',.13,.25)
    });
    // On the railing of the balcony, in front of its consoles.
    plaque(0,y[1]+.52,.76,'ШКОЛА МИСТЕЦТВ','2f5c86',.11)
   }});
  chimney(-1.5,H+.4,-.5,1);chimney(1.4,H+.4,-.5,1)
 }),turn);
 solid(x,z,w,d,6.8,turn)
}

// Former real school, Myru 22: dark brick and stepped parapets with scrolls.
function realSchool(x,z,turn){
 const w=7.2,d=4.4,c='99503c',t='b3694f',teal='4f8f88';
 place(x,z,()=>{
  const crown=(u,q,W)=>{
   gablet(u,0,q,[[W/2,.02],[W/2,.42],[W*.34,.46],[W*.34,.78],[W*.17,.82],[W*.13,1.05],[0,1.16]],.3,c,t);
   for(const s of [-1,1]){orb(u+s*W*.42,.6,q-.15,.17,.17,.17,t,7,4);orb(u+s*W*.25,.95,q-.15,.13,.13,.13,t,7,4)}
   detail(()=>{for(let k=-3;k<=3;k++)stub(u+k*W*.08,.5,q,.07,.24,.05,t)})
  };
  const H=historic({w,d,c,t,brick:1,fl:[2.9,3],rust:.24,base:.85,stone:'8a5040',roof:'6f7672',rise:.75,corn:.34,
   ops:(i,L,y)=>{
    const n=i%2?3:i===2?7:3,k=i===0?L-4:L;
    const row=o=>i===0?line(k,n,o):line(L,n,o);
    return [...row({y:y[0]+.55,w:.72,h:1.75,arch:.22,kind:'sash',frame:'eef0ea'}),...row({y:y[1]+.5,w:.72,h:1.85,arch:.22,kind:'sash',frame:'eef0ea'})]
   },
   after:(i,L,H,y)=>{
    detail(()=>{for(let u=-L/2+.6;u<L/2-.3;u+=1.15){panel(u,.42,.07,.5,.34,teal);panel(u,.4,.075,.36,.24,'2f4447')}});
    if(i===0){
     for(const s of [-1,1]){
      const two=[-.45,.45].flatMap(x=>[{x,y:y[0]+.55,w:.62,h:1.75,arch:.22,kind:'sash',frame:'eef0ea'},{x,y:y[1]+.5,w:.62,h:1.85,arch:.22,kind:'sash',frame:'eef0ea'}]);
      risalit(s*(w/2-1),2,.4,H+.03,.3,two,c,t);
      object(local(s*(w/2-1),0,.3),()=>{for(const q of [-1,1])pilaster(q*.92,y[0],H-.3,.18,tint(c,.88),.08);courses(2,y[0],H,two,.24,tint(c,.84));cornice(2.02,H+.04,t,.3)});
      object(local(0,H+.05,0),()=>crown(s*(w/2-1),.34,2.2))
     }
     const o={x:0,y:.2,w:.8,h:2.1};
     object(local(0,0,.05),()=>{leafDoor(o,.03,teal);steps(0,.05,1.3,2,'a39a88',.13,.28)});
     quad([-.75,2.9,.05],[.75,2.9,.05],[.75,2.6,1],[-.75,2.6,1],teal);for(const s of [-1,1])rod([s*.66,2.1,.05],[s*.66,2.62,.9],.028,iron,4);
     plaque(0,3.12,.06,'ШКОЛА 11','2f5c86',.15)
    }else for(const s of [-1,1])pilaster(s*(L/2-.14),y[0],H-.3,.26,tint(c,.88),.09)
   }});
  for(const s of [-1,1])object(local(s*(w/2+.02),H+.05,0,0,s*PI/2),()=>crown(0,.04,2));
  for(let k=0;k<4;k++)chimney(-2.4+k*1.6,H+.3,-1.1,.95,'8d4937',.44)
 },turn);
 solid(x,z,w,d,8.4,turn)
}

// Merchant's house, Myru 58: pale blue, white lace and a six-sided oriel.
function merchantHouse(x,z,turn){
 const w=8.2,d=4.3,c='9cc9e2',t='f7f5ec';
 place(x,z,()=>{
  const H=historic({w,d,c,t,fl:[2.7,2.85],rust:.42,stone:'77807f',roof:'9aa39c',rise:.7,corn:.3,
   ops:(i,L,y)=>{
    if(i)return [...line(L,i%2?3:7,{y:y[0]+.6,w:.66,h:1.4,kind:'plastic'}),...line(L,i%2?3:7,{y:y[1]+.5,w:.62,h:1.6,arch:true,kind:'plastic'})];
    const out=[];
    for(const s of [-1,1]){
     for(const u of [1.35,2.35,3.45])out.push({x:s*u,y:y[0]+.6,w:u>3?.84:.7,h:1.42,kind:'three',brow:'flat'});
     out.push({x:s*1.3,y:y[1]+.5,w:.58,h:1.65,arch:true,kind:'plastic',edge:.15},{x:s*3.72,y:y[1]+.5,w:.5,h:1.65,arch:true,kind:'plastic',edge:.13});
     for(const u of [2.05,2.52,2.99])out.push({x:s*u,y:y[1]+.06,w:.38,h:2.1,kind:'door',edge:.06})
    }
    return out
   },
   after:(i,L,H,y)=>{
    if(i){for(const s of [-1,1])pilaster(s*(L/2-.12),y[0],H-.3,.24,t,.08);return}
    for(const u of [-4,-1.72,-.86,.86,1.72,4])pilaster(u,y[1]+.05,H-.28,.16,t,.08);
    for(const s of [-1,1]){
     ironBalcony(s*2.52,y[1]+.04,1.6,.72,'5b6668',t);
     gablet(s*2.52,H+.05,.12,[[.95,.02],[.95,.42],[.72,.42],[.6,.3],[.42,.62],[0,.66]],.3,t,'e6e2d4');
     panel(s*2.52,H+.33,.14,.42,.34,'52777f');
     for(const q of [-.95,.95])box(s*2.52+q,H+.36,-.02,.22,.66,.26,t)
    }
    // The oriel starts above the ground floor and ends in a gabled attic.
    const r=.78,oy=y[1]-.35,oh=H+.55;
    lathe(0,oy-.95,0,[[.08,0],[.34,.35],[.8,.8],[.9,.95]],t,6,PI/6);
    for(const k of [-1,0,1])object(local(0,0,0,0,k*PI/3),()=>object(local(0,0,r),()=>{
     const q=2*r*Math.tan(PI/6),o={x:0,y:y[1]+.4,w:.46,h:1.7,kind:'tall',nosill:1};
     skin(q,oy,oh,[o],t);reveal(o,t,.1);glazing(o,-.1,'tall','f7f5ec');surround(o,'e6e2d4',.07,.04);
     for(const s of [-1,1])stub(s*q/2,(oy+oh)/2,0,.09,oh-oy,.06,t);
     for(const v of [oy+.05,y[1]+.28,H-.1,oh-.05])stub(0,v,0,q+.1,.1,.09,t);
     detail(()=>stub(0,y[1]-.08,0,q*.6,.26,.04,c))
    }));
    gablet(0,oh,r+.02,[[.52,.02],[.52,.2],[.22,.62],[0,.86]],1.2,t,'e6e2d4');panel(0,oh+.28,r+.03,.3,.36,'52777f')
   }});
  object(local(w/2-.35,0,d/2+.13),()=>{rod([0,3.8,0],[.3,4.7,.55],.022,iron,4);quad([.3,4.66,.55],[.02,3.9,.65],[.36,3.7,1],[.62,4.42,.9],'3a78c2');quad([.62,4.42,.9],[.36,3.7,1],[.66,3.5,1.3],[.92,4.16,1.22],'ffd23c')});
  chimney(-1.9,H+.35,-.6,.85);chimney(1.9,H+.35,-.6,.85)
 },turn);
 solid(x,z,w,d,7.4,turn)
}

// Choral synagogue, 1863. Low walls of pink and red on a stone base.
function synagogue(x,z,turn){
 const w=6.8,d=4.6,c='dfa4ac',red='b5463c',t='efe4d0',b=1.15;
 const pair=(L,us,y,h)=>us.map(x=>({x,y,w:.56,h,arch:true,kind:'tall',plain:1,frame:'5b4a46'}));
 place(x,z,()=>fitted(.95,()=>{
  box(0,b/2-.4,0,w+.24,b+.8,d+.24,'9a8a6c');
  faces(w+.24,d+.24,L=>{
   quad([-L/2,b,0],[L/2,b,0],[L/2,b+.06,-.12],[-L/2,b+.06,-.12],'b7a784');
   detail(()=>{for(let i=0;i<L*7;i++){const u=rand(-L/2+.25,L/2-.25),v=rand(.05,b-.15),q=rand(.12,.24),k=pick([.78,.88,1.12,1.2]);object(local(u,v,.006,0,0,rand(-.5,.5)),()=>quad([-q,-q*.6,0],[q*.8,-q*.7,0],[q,q*.5,0],[-q*.7,q*.7,0],tint('9a8a6c',k)))}})
  });
  const H=b+3.5;
  faces(w,d,(L,i)=>{
   const us=i===0?[-2.95,-2.1,-.44,.44,2.1,2.95]:i===2?[-2.4,-.8,.8,2.4]:[-1.75,-.85,.85,1.75],ops=pair(L,us,b+.5,1.75);
   skin(L,b-.02,H,ops,stucco(c));
   for(const o of ops){
    fitWindow(o,c,.18);
    // Slim columns carry pointed hoods over the round windows.
    for(const s of [-1,1]){const u=o.x+s*.4;stub(u,b+1.05,0,.13,2.05,.1,t);stub(u,b+2.1,0,.22,.12,.16,t);stub(u,b+.1,0,.2,.2,.15,t)}
    for(const s of [-1,1])for(let k=0;k<5;k++){
     const p=(j,e)=>{const a=j/5;return [o.x+s*(.46+e)*(1-a*a*.98),b+2.15+(.72+e*1.3)*sin(a*PI/2)]};
     const A=p(k,0),B=p(k+1,0),C=p(k+1,.1),D=p(k,.1);
     quad([...A,.1],[...B,.1],[...C,.1],[...D,.1],t);quad([...D,.1],[...C,.1],[...C,0],[...D,0],t)
    }
    detail(()=>{for(let k=-2;k<=2;k++)panel(o.x+k*.1,o.y+.75,-.1,.018,1.5,'45504e');for(let k=0;k<3;k++)panel(o.x,o.y+.2+k*.5,-.1,.54,.018,'45504e')})
   }
   const posts=i===0?[-3.27,-1.5,1.5,3.27]:[-L/2+.13,0,L/2-.13];
   for(const u of posts)pilaster(u,b+.02,H-.45,.3,i===0&&abs(u)>3?red:t,.13);
   stub(0,H-.42,0,L,.2,.06,red);cornice(L,H+.02,t,.3);
   if(i)return;
   stub(0,b+1.2,0,.24,2,.05,red);
   for(const s of [-1,1])for(let k=0;k<8;k++){
    const p=(j,e)=>{const a=j/8;return [s*(1.02+e)*(1-a**2.2),b+2.35+(1.6+e)*sin(a*PI/2)]};
    const A=p(k,0),B=p(k+1,0),C=p(k+1,.16),D=p(k,.16);
    quad([...A,.16],[...B,.16],[...C,.16],[...D,.16],t);quad([...D,.16],[...C,.16],[...C,0],[...D,0],t)
   }
   for(let k=0;k<16;k++){const a=k*TAU/16,e=a+TAU/16,q=(v,r)=>[r*cos(v),b+3.12+r*sin(v),.13];quad(q(a,.36),q(e,.36),q(e,.44),q(a,.44),t)}
   circle(0,b+3.12,.09,.37,'e9c9c4',16);
   for(const f of [1,-1])for(let k=0;k<3;k++){const p=a=>[.27*sin(a)*f,b+3.12+.27*cos(a)*f,.12],A=p(k*TAU/3),B=p((k+1)*TAU/3);rod(A,B,.026,t,4)}
   for(const s of [-1,1]){box(s*1.5,H+.4,.02,.44,.85,.36,red);box(s*1.5,H+.86,.02,.54,.12,.46,t)}
   gablet(0,H+.02,.12,[[1.3,.02],[1.3,.4],[1.12,.44],[1.06,.72],[.92,.92],[.74,.98],[.6,.9],[.5,.92],[.46,1.2],[.32,1.36],[.16,1.4],[.13,1.62],[0,1.72]],.3,'cfae93',t);
   conditioner(-1.02,b+.72,.02);
   // The carved upright board and the round «24» of the shop on the corner.
   object(local(3.42,b+1.95,.3),()=>{
    const edge=[];for(let k=0;k<=22;k++)edge.push([.2+.035*sin(k*1.7)+(k%22?0:-.09),-1.28+k*2.56/22]);
    const ring=[...edge,...edge.map(([u,v])=>[-u,v]).reverse()],t=triangulate([ring]);
    for(let i=0;i<t.length;i+=3)tri([...t[i],.06],[...t[i+1],.06],[...t[i+2],.06],'f7f2e6');
    ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];quad([...p,-.04],[...q,-.04],[...q,.06],[...p,.06],'b9302c')});
    [...'ПРОДУКТИ'].forEach((l,k)=>write(l,0,1.03-k*.294,.065,.215,'c9282b',{sx:1.02}));
    for(const v of [-.9,.9])rod([0,v,-.3],[0,v,-.04],.024,iron,4);
    icon(0,1.72,.07,.0086,a=>{for(let i=0;i<16;i++)a.disk('b3262a',39*cos(i*TAU/16),39*sin(i*TAU/16),9,9,0,8);a.disk('c9282b',0,0,40);a.ring('f7f2e6',0,0,33,3.4);a.text('f7f2e6','grot','24',0,14,29,{sx:1.05})})
   })
  });
  gableRoof(w,d,H+.05,.95,'8d8f88',c,.32,.36,d/2+.2)
 }),turn);
 solid(x,z,w-.15,d+.02,6.2,turn)
}

// Trading house of the Abramovych family, 1912: big glass and a corner pylon.
function tradeHouse(x,z,turn){
 const w=5.6,d=3.9,c='a7abac',t='e4e4dd';
 place(x,z,()=>{
  const H=historic({w,d,c,t,fl:[2.75,2.7],stone:'6d7070',roof:'8f8c80',rise:.6,corn:.22,
   ops:(i,L,y)=>i%2?line(L,2,{y:y[1]+.5,w:.8,h:1.5,kind:'sash'}):i?[...line(L,3,{y:y[0]+.4,w:1,h:1.6,kind:'three'}),...line(L,3,{y:y[1]+.4,w:1.1,h:1.6,kind:'three'})]:
    [...[-2.1,-.95,.2].flatMap(x=>[{x,y:y[0]-.1,w:.98,h:2.1,kind:'shop',plain:1,frame:'3f4a4c'},{x,y:y[1]+.35,w:.98,h:1.75,kind:'three',frame:'f4f3ec'}])],
   after:(i,L,H,y)=>{
    if(i===2){panel(1.7,1.25,.02,.8,2.1,'58726d');return}
    if(i)return;
    for(const u of [-2.7,-1.52,-.38,.78])pilaster(u,y[1],H-.2,.13,t,.07);
    stub(-.62,y[1]-.32,0,2.7,.46,.1,'35566b');sign('КАНЦЛЕР',-.62,y[1]-.32,.11,.25,white);
    const T=H+1.9;
    risalit(1.88,1.5,.3,T,.34,[{x:0,y:.3,w:.8,h:2.15,kind:'door',plain:1,frame:'2f3a3c'},{x:0,y:y[1]+.35,w:.98,h:2.35,kind:'three',frame:'f4f3ec'},{x:0,y:H+.45,w:.5,h:.8,arch:true,kind:'tall'}],c,t);
    object(local(1.88,0,.34),()=>{
     box(0,y[1]-.06,.3,1.7,.2,.62,t);sign('1912',0,y[1]-.34,.02,.17,t);
     for(const s of [-1,1]){
      pilaster(s*.68,y[1]+.1,T-.1,.13,t,.09);
      for(let k=0;k<4;k++)object(local(s*(.4+k*.03),H+.25+k*.34,.03,0,0,-s*(.3+k*.16)),()=>quad([-.05,-.14,0],[.05,-.14,0],[.09,.2,.03],[-.02,.3,.03],t));
      box(s*.62,T+.18,-.15,.26,.5,.3,t)
     }
     stub(0,T-.02,0,1.62,.14,.12,t);steps(0,.02,1.2,2,'9b988f',.13,.26)
    });
    box(1.88,H+.95,-.6,1.48,1.9,1.9,c);box(1.88,T+.02,-.6,1.6,.1,2,t);
    addressPlate(-2.36,y[1]-.32,.06,'',75)
   }});
  chimney(-1.4,H+.3,-.7,.9)
 },turn);
 solid(x,z,w,d,7.8,turn)
}

// Nezalezhnosti 58: a dark post-war block with ochre cornices and steep gables.
function darkBlock(x,z,turn){
 const w=7.4,d=4.7,c='77695c',t='cdb27c',p='e2ddd0';
 place(x,z,()=>keyed(x,z,()=>{
  const H=historic({w,d,c,t,fl:[3,2.72,2.72,2.72],stone:'5b5650',bare:1,
   ops:(i,L,y)=>{
    const n=i%2?3:6,out=[];
    out.push(...line(L,n,{y:y[0]+.35,w:i%2?.8:.92,h:1.75,kind:'plastic',t:p}));
    for(let k=1;k<4;k++)out.push(...line(L,n,{y:y[k]+.62,w:.72,h:1.45,kind:pick(['sash','plastic']),brow:k===1&&i!==2?'flat':0,frame:k%2?'f4f1e6':'d9d2bd'}).filter(o=>i!==0||abs(o.x)>.7||k===3));
    return out
   },
   after:(i,L,H,y,ops)=>{
    for(const o of ops)if(o.y<y[1])for(const s of [-1,1])stub(o.x+s*(o.w/2+.14),y[0]+1.2,.0,.12,2.4,.05,p);
    detail(()=>{for(const [a,b] of [[-L/2,L/2]])for(let v=y[0]+.05;v<y[1]-.3;v+=.42)panel((a+b)/2,v,.003,L,.035,'c9c3b4')});
    stub(0,y[1]-.05,0,L+.16,.22,.17,p);stub(0,y[3]+.02,0,L+.2,.2,.2,t);
    detail(()=>{for(let u=-L/2+.14;u<L/2;u+=.27)stub(u,y[3]-.14,0,.13,.16,.15,t)});
    cornice(L,H+.02,t,.4);
    if(i%2){gablet(0,H+.04,.1,[[1.7,.02],[1.7,.5],[1.35,.55],[1.1,1.2],[.55,1.5],[.4,2],[0,2.2]],.35,c,t);circle(0,H+1.15,.12,.26,t,14);circle(0,H+1.15,.125,.19,'4a5c60',14);return}
    if(i)return;
    for(let k=1;k<3;k++){balcony(0,y[k]+.05,1.75,k===1?'concrete':'glass',t);for(const s of [-1,1])stub(s*.7,y[k]-.28,0,.16,.4,.5,t)}
    const o={x:0,y:y[1]+.1,w:.8,h:2.2,kind:'door'},q={...o,y:y[2]+.1};for(const e of [o,q]){panel(0,e.y+1.1,.01,.9,2.2,'52777f');bar(0,e.y+1.1,.06,2.2,.01,'f4f1e6')}
    gablet(0,H+.04,.12,[[1.75,.02],[1.75,.42],[1.45,.5],[1.2,1.05],[.6,1.5],[0,1.72]],.35,c,t);
    const m={x:0,y:H+.35,w:.52,h:.82,arch:true};panel(0,H+.75,.13,.52,.82,'4d727b');object(local(0,0,.13),()=>surround(m,t,.1,.05));
    stub(-2.4,y[1]-.33,0,1.9,.4,.2,'c33a35');sign('ПУМБ',-2.4,y[1]-.33,.21,.26,white);
    plaque(3.2,y[1]-.36,.01,'58');
    conditioner(2.9,y[2]+.35);conditioner(-3,y[3]+.4);dish(1.45,y[3]+1,.1);steps(-2.4,.02,1.3,2,'9b988f')
   }});
  gableRoof(w,d,H+.05,1.6,'8b5a49',c,.3,.34,0);
  for(const u of [-2.4,2.3])for(const s of [-1,1])dormer(u,H+.35,s*(d/2-.4),s,'8b5a49',c);
  chimney(-1,H+1,-.5,1.5);chimney(1.2,H+1,.5,1.5);antenna(0,H+1.5,0,2)
 }),turn);
 solid(x,z,w,d,13.4,turn)
}

// District court, Sadova 149. A brick pylon with a round, mosaic framed window.
function courtHouse(x,z,turn){
 const w=7.6,d=4.2,c='a8443a',t='e2cdb4',teal='3f7f74';
 place(x,z,()=>{
  const H=historic({w,d,c,t,brick:1,fl:[2.65,2.75],stone:'9c8f7f',roof:'aeb7b4',rise:.85,corn:.3,
   ops:(i,L,y)=>{
    if(i)return [...line(L,i%2?2:7,{y:y[0]+.55,w:.6,h:1.45,kind:'sash'}),...line(L,i%2?2:7,{y:y[1]+.5,w:.6,h:1.55,kind:'sash'})];
    const us=[-3.35,-2.5,-1.65,1.4,2.14,2.84,3.45],out=[];
    for(const x of us){out.push({x,y:y[0]+.55,w:.5,h:1.4,kind:'sash',frame:'e9e2cd',brow:'flat'});out.push({x,y:y[1]+(x===2.84?.08:.5),w:.5,h:x===2.84?2:1.5,kind:x===2.84?'door':'sash',frame:'e9e2cd',brow:'flat'})}
    return out
   },
   after:(i,L,H,y)=>{
    // White brick lace under the eaves.
    stub(0,H-.6,0,L,.07,.05,t);
    detail(()=>{for(let u=-L/2+.12;u<L/2-.05;u+=.2){stub(u,H-.44,0,.1,.24,.05,t);stub(u,H-.72,0,.06,.12,.04,t)}});
    if(i%2)return;
    if(i)return;
    ironBalcony(2.84,y[1]+.05,1.15,.66);
    const T=H+1.95,W=1.7,p=.4;
    risalit(0,W,.3,T,p,[],c,t);box(0,H+.95,-.35,W,1.95,1.5,c);
    object(local(0,0,p),()=>{
     courses(W,.4,T,[],.19,tint(c,.86),.025);
     // Tall slot, its two rounded wings and the great round window above.
     const slot={x:0,y:y[0]+2.35,w:.46,h:2.5};
     panel(0,slot.y+1.25,.012,.46,2.5,'3b5054');for(let k=1;k<7;k++)bar(0,slot.y+k*.36,.46,.035,.012,'8a6a55',.02);
     for(const s of [-1,1]){
      stub(s*.31,slot.y+1.4,0,.14,3.1,.09,t);
      for(let k=0;k<8;k++){const a=-PI/2+k*PI/8,b=a+PI/8,q=(v,r)=>[s*(.4+r*cos(v)*.62),y[1]+1.05+r*sin(v),.012];tri([s*.4,y[1]+1.05,.012],q(a,.66),q(b,.66),'4a5f63');quad(q(a,.66),q(b,.66),q(b,.76),q(a,.76),t)}
     }
     const cy=T-.95,q=(a,r,z=.03)=>[r*cos(a),cy+r*sin(a),z];
     for(const s of [-1,1])quad([s*.78,cy+.5,.012],[s*.28,cy+.62,.012],[s*.2,cy-1.05,.012],[s*.6,cy-.85,.012],teal);
     circle(0,cy,.03,.62,teal,22);
     for(let k=0;k<22;k++){const a=k*TAU/22,b=a+TAU/22;quad(q(a,.46,.075),q(b,.46,.075),q(b,.56,.075),q(a,.56,.075),t);quad(q(a,.56,.075),q(b,.56,.075),q(b,.56,.02),q(a,.56,.02),t)}
     circle(0,cy,.05,.46,'4a6468',22);
     for(let k=-2;k<=2;k++){const e=.45*sqrt(1-(k*.17/.46)**2);bar(k*.17,cy,.025,e*2,.05,'2f3d40',.02);bar(0,cy+k*.17,e*2,.025,.05,'2f3d40',.02)}
     detail(()=>{
      for(let a=0;a<4;a++)for(let b=0;b<4-a;b++)for(const s of [-1,1])panel(s*(.76-a*.09),cy+.84-b*.09,.02,.08,.08,(a+b)%2?'b5487a':'4b55a5');
      for(let k=0;k<70;k++){const s=k%2?1:-1,u=s*rand(.24,.72),v=cy-rand(-.45,1);if(Math.hypot(u,v-cy)>.6&&abs(u)<.78-.16*max(0,cy-v))panel(u,v,.018,.05,.05,pick(['5fa394','2f6a60','86bfa9']))}
      for(const k of [-1,0,1])stub(k*.13,cy-1,.0,.07,.5,.06,t)
     });
     for(const s of [-1,1]){box(s*.78,T+.1,-.1,.24,.9,.28,c);box(s*.78,T+.58,-.1,.32,.12,.36,t)}
     stub(0,T-.02,0,W+.1,.14,.1,t);
     leafDoor({x:0,y:.2,w:.86,h:1.95},.03,'5a3a33');
     box(0,2.42,.5,1.7,.14,1.05,'cfcabb');for(const s of [-1,1])rod([s*.74,.1,.92],[s*.74,2.36,.92],.045,iron,5);
     steps(0,.02,1.5,2,'a39a88',.12,.3)
    })
   }});
  chimney(-2.6,H+.4,-.5,1);chimney(2.6,H+.4,-.5,1)
 },turn);
 solid(x,z,w,d,8.6,turn)
}

// Sadova 149a. The gateway below the oriel leads into the yard behind.
function gateHouse(x,z,turn){
 const w=7.2,d=4,c='d77f72',dark='b4664f',gate=1.9,gx=-w/2+.6+gate/2;
 place(x,z,()=>{
  const H=historic({w,d,c,t:'e79c8c',base:.001,fl:[2.85,2.75],roof:'aab1ab',rise:.7,corn:.2,
   ops:(i,L,y)=>{
    const s=i?-1:1,g={x:s*gx,y:.005,w:gate,h:2.45,arch:.28,kind:'gate'},side=i%2;
    if(side)return [...line(L,2,{y:1,w:.7,h:1.4,kind:'sash'}).slice(i===3?2:0),...line(L,2,{y:y[1]+.5,w:.62,h:1.6,arch:.6,kind:'tall'})];
    const low=[-.35,.75,1.85,2.95].map(x=>({x:s*x,y:.95,w:.66,h:1.45,kind:x>2.5?'three':'sash'}));
    const up=[.9,1.95,3].map(x=>({x:s*x,y:y[1]+.5,w:.56,h:1.6,arch:.7,kind:'tall'}));
    return [g,...low,...up,{x:s*-.75,y:y[1]+.45,w:1.5,h:1.55,arch:.18,kind:'three'}]
   },
   after:(i,L)=>{if(i===0){stub(.2,2.63,0,1.36,.2,.165,'39505c');plaque(.2,2.63,.165,'САДОВА 149-А','2f5c86',.12);yellowPipe(L,2.72,.12)}}
  });
  // Vaulted passage with cobbles, a lamp and electricity meters.
  for(const s of [-1,1]){const u=gx+s*gate/2;quad([u,0,-d/2],[u,0,d/2],[u,2.2,d/2],[u,2.2,-d/2],tint(c,.8))}
  for(let k=0;k<8;k++){const p=j=>[gx-gate/2*cos(j*PI/8),2.19+.26*sin(j*PI/8)],[a,b]=p(k),[u,v]=p(k+1);quad([a,b,-d/2],[u,v,-d/2],[u,v,d/2],[a,b,d/2],tint(c,.68))}
  panelUp(gx,.05,0,gate,d+.6,'a99f8e');
  detail(()=>{for(let i=0;i<9;i++)for(let j=0;j<4;j++)panelUp(gx-.7+j*.46+(i%2)*.1,.056,-2.1+i*.5,.38,.4,i%3?'b8ae9b':'9b917f');box(gx+.88,1.5,.3,.1,.5,.7,'8d9c9a');orb(gx,2.24,0,.1,.12,.1,'fff0be',6,4)});
  // The oriel hangs on the corner, half over the lane.
  object(local(-w/2+.35,2.55,d/2-.2),()=>{
   lathe(0,0,0,[[.35,-.55],[.95,-.05],[1.12,0],[1.12,.14]],dark,8,PI/8);
   for(let k=0;k<8;k++)object(local(0,0,0,0,k*PI/4),()=>object(local(0,0,1.02),()=>{
    const q=2*1.02*Math.tan(PI/8),o={x:0,y:.95,w:.42,h:1.5,arch:true,kind:'tall',nosill:1};
    skin(q,.1,3.35,k===3||k===4?[]:[o],stucco(dark));if(k!==3&&k!==4){reveal(o,dark,.1);glazing(o,-.1,'tall','f4f1e6');surround(o,c,.06,.04)}
    for(const v of [.55,2.72])stub(0,v,0,q+.05,.09,.06,c);
   }));
   lathe(0,3.35,0,[[1.02,0],[1.34,.08],[1.34,.18],[.98,.42],[.5,1.02],[.04,1.9]],i=>i<3?dark:i%2?'9fa9a8':'aeb8b6',8,PI/8);
   rod([0,5.2,0],[0,5.75,0],.03,iron,4);orb(0,5.3,0,.08,.08,.08,'9fa9a8',6,4)
  });
  chimney(1.6,H+.3,-.5,.95);antenna(.2,H+.6,-.6,1.8)
 },turn);
 const wall=(u,W)=>{const [a,b]=offsetPoint(x,z,turn,u,0);solid(a,b,W,d,6.2,turn)};
 wall(-w/2+.3,.6);wall((gx+gate/2+w/2)/2,w/2-gx-gate/2)
}

// The geologists' institute: a rounded corner with fluted pilasters.
function geologyHouse(x,z){
 // Local axes: the drum looks north-east, one wing on each street.
 const c='a3b3bb',t='eef0ec',r=2.5,base=.6,fl=[2.7,2.7,2.55],n=5,ys=[.6,3.3,6,8.55],H=8.55;
 const wing=(u,v,W,D,skipSides,name)=>place(x,z,()=>object(local(u,0,v),()=>historic({w:W,d:D,c,t,fl,stone:'6c787c',roof:'8d9896',rise:.7,corn:.26,rust:.36,
  ops:(i,L,y)=>{
   if(skipSides.includes(i))return [];
   const m=max(2,Math.round(L/1.25)),out=[];
   out.push(...line(L,m,{y:y[0]+.5,w:.72,h:1.4,kind:'three',frame:'dfe3df'}),...line(L,m,{y:y[1]+.45,w:.72,h:1.55,kind:'three',frame:'dfe3df'}),...line(L,m,{y:y[2]+.45,w:.72,h:1.45,kind:'three',frame:'dfe3df'}));return out
  },
  after:(i,L,H,y,ops)=>{
   if(skipSides.includes(i))return;
   const m=max(2,Math.round(L/1.25));for(let k=0;k<=m;k++)pilaster((k/m-.5)*(L-.24),y[1]+.02,H-.28,.22,t,.09,3);
   for(const o of ops)if(o.y>y[1]&&o.y<y[2]){for(let k=0;k<8;k++){const p=j=>[o.x-.4*cos(j*PI/8),y[2]-.62+.3*sin(j*PI/8),.05],A=p(k),B=p(k+1);tri([o.x,y[2]-.62,.05],A,B,t)}circle(o.x,y[2]-.5,.06,.1,c,8)}
  }})));
 // Local +z of the drum segments is outward. North is −z, east is +x.
 wing(-2.9,0,3.1,4.6,[1]);wing(.1,3.1,4.8,2.9,[2,3]);
 place(x,z,()=>{
  cyl(0,(H-.4)/2,0,r-.4,H+.4,c,14);
  for(let k=-1;k<=n;k++)object(local(0,0,0,0,PI-PI/2*(k+.5)/n*1),()=>object(local(0,0,r),()=>{
   const q=2*r*Math.tan(PI/4/n),mid=k===2,w=.66;
   const ops=mid?[{x:0,y:.15,w:.72,h:2.3,kind:'door',plain:1}]:[{x:0,y:ys[0]+.4,w:.56,h:1.35,kind:'sash',plain:1}];
   ops.push({x:0,y:ys[1]+.45,w,h:1.55,kind:'three',frame:'dfe3df'},{x:0,y:ys[2]+.45,w,h:1.45,kind:'three',frame:'dfe3df'});
   if(k<0||k>=n){skin(q,0,H,[],stucco(c));return}
   skin(q,0,H,ops,stucco(c));dressed(ops,c,t);
   // Rough stone of the ground floor.
   detail(()=>{for(let i=0;i<5;i++)for(const s of [-1,1])stub(s*(q/2-.09),.3+i*.55,0,.2+.05*(i%2),.42,.08,i%2?'b4c1c6':'93a4ac')});
   for(const s of [-1,1])pilaster(s*q/2,ys[1]+.1,H-.2,.22,t,.12,3);
   stub(0,ys[1]-.05,0,q+.12,.24,.16,c);stub(0,ys[1]+.1,0,q+.12,.08,.2,t);
   for(let j=0;j<8;j++){const p=e=>[-.36*cos(e*PI/8),ys[2]-.62+.34*sin(e*PI/8),.06];tri([0,ys[2]-.62,.06],p(j),p(j+1),t)}
   circle(0,ys[2]-.48,.07,.1,c,8);
   detail(()=>{for(let j=-2;j<=2;j++)stub(j*.13,ys[1]+.28,0,.06,.28,.1,t)});
   stub(0,H-.1,0,q+.1,.16,.18,t);stub(0,H+.03,0,q+.16,.12,.34,t);
   object(local(0,0,-.05),()=>{skin(q,H+.05,H+1.05,[],stucco(c));stub(0,H+1.02,0,q+.08,.14,.12,t);for(const s of [-1,1])stub(s*q/2,H+.55,0,.2,.95,.06,t)});
   if(mid){leafDoor(ops[0],-.12,'c08a3c');box(0,2.7,.35,1,.1,.7,'46585c');for(const s of [-1,1])panel(s*.55,1.6,.09,.26,.44,'2f7fb5');steps(0,.02,1,2,'9b988f',.1,.24)}
  }));
  cyl(0,H+.93,0,r-.12,.08,'8d9896',20);rod([0,H+.9,0],[0,H+3,0],.03,iron,4)
 });
 solid(x-.1,z,4.7,4.6,9.4);solid(x-3.2,z,2.9,4.6,9);solid(x+.1,z+3.1,4.8,2.9,9);finish()
}

// Church of All Saints near the upper park: white walls, one broad gold dome.
function allSaints(x,z,turn){
 const c='dfe8ec',t='fbfaf2',roof='5b6d70',base=.75,H=4.1;
 place(x,z,()=>fitted(.94,()=>{
  const body=(u,v,w,d,h,skip,ops)=>object(local(u,0,v),()=>{
   box(0,(base-.8)/2,0,w+.16,base+.8,d+.16,'9c8d70');
   faces(w,d,(L,i)=>{
    if(skip.includes(i))return;
    const list=ops(i,L);skin(L,base-.02,h,list,stucco(c));
    for(const o of list){fitWindow(o,c,.18);surround(o,t,.12,.06)}
    stub(0,h-.5,0,L,.07,.06,t);cornice(L,h,t,.22);
    // Stepped blind arcade below the eaves.
    detail(()=>{const n=Math.round(L/.34);for(let k=0;k<n;k++){const q=-L/2+L*(k+.5)/n;stub(q,h-.33,0,.1,.24,.05,t);for(let j=0;j<4;j++){const p=e=>[q+.13*cos(e*PI/4),h-.66+.12*sin(e*PI/4),.03];rod(p(j),p(j+1),.02,t,3,.02,false)}}});
    for(const s of [-1,1])stub(s*(L/2-.1),(h+base)/2,0,.2,h-base,.06,t)
   })
  });
  const high=(n,y=base+.9)=>(i,L)=>line(L,n,{y,w:.56,h:1.9,arch:true,kind:'tall',frame:'e8edf0'});
  // Nave along local z, the entrance faces the viewer.
  body(0,0,4.4,7.2,H,[],(i,L)=>i===0?[]:i===2?[]:line(L,4,{y:base+.9,w:.56,h:1.9,arch:true,kind:'tall',frame:'e8edf0'}));
  body(0,-.3,7,3.2,H,[],(i,L)=>i%2?line(L,2,{y:base+.9,w:.56,h:1.9,arch:true,kind:'tall',frame:'e8edf0'}):[]);
  gableRoof(4.4,7.2,H,.01,roof,c,.2,.4,0);
  for(const [a,l,w] of [[0,3.6,4.4],[PI/2,3.5,3.2],[-PI/2,3.5,3.2]])object(local(0,0,a?-.3:0,0,a),()=>{
   // Pediments with a stepped cornice at the three entrances.
   const g=w/2+.24,q=l+.22;
   tri([-w/2,H,l],[w/2,H,l],[0,H+1.5,l],stucco(c));
   for(const s of [-1,1]){quad([s*g,H-.05,q],[0,H+1.68,q],[0,H+1.68,0],[s*g,H-.05,0],roof);rod([s*g,H-.03,q],[0,H+1.66,q],.075,t,5);
    detail(()=>{for(let k=1;k<7;k++)stub(s*(w/2)*(1-k/7),H+1.5*k/7-.24,l,.1,.24,.06,t)})}
   if(a){const o={x:0,y:H+.12,w:.4,h:.7,arch:true};object(local(0,0,l),()=>{panel(0,o.y+.35,.01,.4,.7,'4d727b');surround(o,t,.08,.05)})}
  });
  // Main portal with an icon in the tympanum.
  object(local(0,0,3.62),()=>{
   const o={x:0,y:base-.1,w:1.05,h:2.6,arch:true};
   for(let k=0;k<3;k++)object(local(0,0,.05*k),()=>surround({...o,w:o.w+(2-k)*.24,h:o.h+(2-k)*.12},k%2?c:t,.1,.09));
   leafDoor({...o,h:1.95},.03,'5f7f86');circle(0,base+1.98,.09,.42,'3c6f9c',16);circle(0,base+2.02,.1,.2,'d8a552',10);circle(0,base+2.1,.11,.09,'f0cfae',8);
   panel(0,base+3.05,.012,.66,.8,'7fb0cc');circle(0,base+3.12,.02,.24,'f0c64a',12);circle(0,base+3.1,.03,.12,'f0cfae',8);
   steps(0,.05,2.6,5,'a79b86',.15,.21);
   for(const s of [-1,1]){rod([s*1.25,.85,.1],[s*1.25,.85,.1],.01,iron,3);for(let k=0;k<4;k++)rod([s*1.38,-.05+(3-k)*.14,.3+k*.4],[s*1.38,.95+(3-k)*.14,.3+k*.4],.025,iron,4);rod([s*1.38,1.38,.3],[s*1.38,.95,1.5],.03,iron,4)}
  });
  lathe(0,H+.1,-.3,[[3,0],[2.9,.16],[1.95,1],[1.95,1.2]],i=>i===1?t:roof,8,PI/8);
  drum(0,H+1.2,-.3,1.72,1.95,8,c,t,.42);
  lathe(0,H+3.12,-.3,[[2,0],[2.04,.1],[1.8,.16]],t,16);
  cupola(0,H+3.22,-.3,1.72,20,0);
  // The bell stage behind the west gable.
  lathe(0,H+.9,2.55,[[1.05,0],[1.05,.55],[.82,.6]],i=>i<2?c:t,8,PI/8);
  drum(0,H+1.5,2.55,.72,1.45,8,c,t,.5);cupola(0,H+3.02,2.55,.74,14,0);
  // Rounded apse.
  lathe(0,base-.1,-3.6,[[1.75,0],[1.75,H-1.1],[1.9,H-1],[1.86,H-.85],[.2,H+.1]],i=>i<2?c:i<4?t:roof,12);
 }),turn);
 const w=(u,v,W,D,h)=>{const [a,b]=offsetPoint(x,z,turn,u*.94,v*.94);solid(a,b,W*.94,D*.94,h,turn)};
 w(0,-.55,4.5,8.8,9.6);w(0,-.3,7.1,3.3,5.8)
}

// Church of the Annunciation, 2010: stacked vaults in yellow and red brick.
function annunciation(x,z,turn){
 const c='cdb68a',t='b97e58',roof='39474c',base=.7;
 const vault=(v,w,y,h,l,front)=>{
  // Barrel roof and a semicircular gable.
  const n=14,r=w/2,p=(i,k,q)=>[(r+k)*cos(PI*i/n),y+h+(r+k)*sin(PI*i/n),q];
  for(let i=0;i<n;i++){
   quad(p(i,.12,v),p(i+1,.12,v),p(i+1,.12,v-l),p(i,.12,v-l),roof);
   if(front){tri([0,y+h,v-.05],p(i,0,v-.05),p(i+1,0,v-.05),c);
    for(const [a,b,q,k] of [[.12,-.14,v+.08,t],[-.14,-.3,v+.02,tint(c,.86)],[-.3,-.42,v-.02,t]]){quad(p(i,a,q),p(i+1,a,q),p(i+1,b,q),p(i,b,q),k);quad(p(i,b,q),p(i+1,b,q),p(i+1,b,v-.05),p(i,b,v-.05),tint(k,.85))}
    quad(p(i,.12,v+.08),p(i+1,.12,v+.08),p(i+1,.12,v-.05),p(i,.12,v-.05),t)}
  }
 };
 place(x,z,()=>{
  const wall=(u,v,w,d,h,ops)=>object(local(u,0,v),()=>{
   box(0,(base-.8)/2,0,w+.18,base+.8,d+.18,'8f7c66');
   faces(w,d,(L,i)=>{const o=ops(i,L);skin(L,base-.02,h,o,c);for(const q of o){fitWindow(q,c,.2);surround(q,t,.12,.07)}
    masonry(L,base,h,o,c,L*8);courses(L,base,h,o,.62,t,.06);
    for(const s of [-1,1])stub(s*(L/2-.16),(h+base)/2,0,.32,h-base,.1,i%2?t:c)})
  });
  const slits=n=>(i,L)=>i%2?line(L,n,{y:base+1,w:.36,h:1.5,arch:true,kind:'tall',frame:'5b4a3e'}):[];
  wall(0,2.2,3.6,3,3.3,slits(2));vault(3.72,3.6,0,3.3,3,1);
  wall(0,-.4,5.2,3.6,3.7,(i,L)=>line(L,2,{y:base+.9,w:.42,h:1.7,arch:true,kind:'tall',frame:'5b4a3e',dx:0}).filter(o=>i%2||abs(o.x)>1.9));
  vault(1.42,4.3,.2,3.7,3.6,1);vault(.9,3.3,.8,4.4,2.6,1);
  for(const a of [-PI/2,PI/2])object(local(0,0,-.4,0,a),()=>vault(2.62,3.2,.0,3.7,2.6,1));
  // Portal, mosaic and a black iron canopy.
  object(local(0,0,3.7),()=>{
   const o={x:0,y:base-.1,w:1.1,h:2.15,arch:.8};surround(o,t,.16,.1);leafDoor(o,.03,'a5692f');
   for(let k=0;k<8;k++){const p=j=>[1.05*cos(j*PI/8),base+2.25+.62*sin(j*PI/8)],[a,b]=p(k),[u,v]=p(k+1);quad([a,b,.02],[u,v,.02],[u,v-.1,1],[a,b-.1,1],'2c3638')}
   for(const s of [-1,1]){rod([s*1.02,.2,.95],[s*1.02,base+2.15,.95],.035,'2c3638',4);stub(s*.66,3.95,0,.3,.8,.05,t);panel(s*.66,3.95,.055,.2,.62,'d8c08a')}
   const m={x:0,y:3.35,w:.78,h:1.4,arch:true};surround(m,t,.12,.07);panel(0,3.85,.02,.74,1,'e0b451');circle(0,4.32,.03,.36,'e0b451',14);
   panel(0,3.8,.04,.34,.8,'2f6c8f');circle(0,4.3,.05,.13,'f0cfae',9);circle(0,4.3,.035,.21,'f6dc8a',12);panel(-.22,3.7,.045,.14,.5,'a8443a');panel(.22,3.7,.045,.14,.5,'f3ead4');
   for(let k=0;k<4;k++)lathe(0,-.35,0,[[2.1-k*.3,0],[2.1-k*.3,.42+k*.15],[0,.43+k*.15]],k%2?'a79a90':'b7aaa0',18);
   for(const s of [-1,1])detail(()=>{for(let k=0;k<6;k++){const a=.2+k*.16,q=j=>[s*1.75*cos(a+j*.16),.9,1.75*sin(a+j*.16)];rod([...q(0).slice(0,1),.4,q(0)[2]],q(0),.02,iron,4);rod(q(0),q(1),.025,iron,4)}})
  });
  // The small dome over the porch: a skirt on the vault, a drum and the head.
  lathe(0,4.72,2.9,[[.86,0],[.86,.42],[.94,.48],[.94,.56],[.58,.72]],i=>i===0?c:i<3?t:roof,8,PI/8);
  keyed(x,z,()=>drum(0,5.4,2.9,.5,1.24,8,c,t,.5),7);
  lathe(0,6.62,2.9,[[.56,0],[.64,.08],[.5,.14]],t,12);cupola(0,6.74,2.9,.56,14);
  // High drum with small kokoshniks at its foot.
  lathe(0,5.6,-.4,[[1.7,0],[1.7,.75],[1.15,1]],roof,8,PI/8);
  for(let k=0;k<8;k++)object(local(0,0,-.4,0,k*PI/4),()=>{for(let j=0;j<8;j++){const p=(e,r)=>[r*cos(e*PI/8),6.5+r*sin(e*PI/8),1.24];tri([0,6.5,1.24],p(j,.48),p(j+1,.48),c);quad(p(j,.48),p(j+1,.48),p(j+1,.36),p(j,.36),t)}});
  drum(0,6.7,-.4,1.02,2.1,8,c,t,.5);lathe(0,8.78,-.4,[[1.14,0],[1.24,.12],[1.02,.2]],t,16);cupola(0,8.95,-.4,1.08,18);
  lathe(0,base-.1,-2.2,[[1.5,0],[1.5,2.9],[1.68,3],[1.6,3.1],[1.1,4],[.1,4.4]],i=>i<2?c:i<4?t:roof,12);
 },turn);
 const w=(u,v,W,D,h)=>{const [a,b]=offsetPoint(x,z,turn,u,v);solid(a,b,W,D,h,turn)};
 w(0,2.2,3.8,3,6.6);w(0,-.9,5.4,4.9,9.6)
}
function yellowBelfry(x,z,turn){
 const c='cdb68a',t='b97e58';
 place(x,z,()=>{
  box(0,1.4,0,2,3.6,2,c);faces(2,2,L=>{const o={x:0,y:.2,w:.8,h:2.1,arch:true};panel(0,1.1,.01,.8,1.8,'4a3a30');surround(o,t,.14,.08);cornice(L,3.2,t,.2);for(const s of [-1,1])stub(s*.86,1.6,0,.26,3.1,.07,t)});
  drum(0,3.2,0,.88,1.8,8,c,t,.55);lathe(0,5,0,[[1.02,0],[1.02,.12],[.1,2.3],[.06,2.4]],i=>i===1?t:'ecbd3f',8,PI/8);orb(0,7.45,0,.1,.1,.1,'f0bf43',6,4);goldCross(0,7.5,0,.6)
 },turn);solid(x,z,2.1,2.1,7,turn)
}

// Saint Nicholas in Zabakhmutka: blue timber, white frames and a stone belfry.
function saintNicholas(x,z,turn){
 const c='2f66ad',t='f4f3ec',roof='2e5b4c',base=.55;
 const planks=(L,y0,y1,ops)=>courses(L,y0,y1,ops,.2,tint(c,.8),.022);
 place(x,z,()=>{
  const cabin=(u,v,w,d,h,n,rise,axis)=>object(local(u,0,v,0,axis?PI/2:0),()=>{
   if(axis)[w,d]=[d,w];
   box(0,(base-.8)/2,0,w+.14,base+.8,d+.14,'d9d5c8');
   faces(w,d,(L,i)=>{
    const ops=line(L,max(1,Math.round(L/n)),{y:base+.75,w:.5,h:1.45,kind:'tall',frame:t});
    skin(L,base-.02,h,ops,c);planks(L,base,h,ops);
    for(const o of ops){fitWindow(o,c,.12);surround(o,t,.1,.06);brow(o,t,'pediment')}
    for(const s of [-1,1])stub(s*(L/2-.08),(h+base)/2,0,.16,h-base,.05,t);
    stub(0,h-.12,0,L+.1,.14,.12,t);stub(0,base+.42,0,L,.07,.04,t)
   });
   gableRoof(w,d,h,rise,roof,c,.34,.34,0);
   for(const s of [-1,1])object(local(s*w/2,0,0,0,s*PI/2),()=>{for(const q of [-1,1])rod([q*(d/2+.3),h-.18,.36],[0,h+rise-.02,.36],.05,t,4);circle(0,h+rise*.38,.02,.2,t,10);circle(0,h+rise*.38,.03,.13,'4d727b',10)})
  });
  cabin(0,0,3.4,3.4,3.5,1.1,1.1,0);cabin(-2.6,0,2.4,2.7,3,1.1,1,0);cabin(2.7,0,2.6,2.9,3,1.1,1,0);cabin(0,2,2.4,1.6,3,1.1,.9,1);
  // Octagon, tent roof and a small gilded head.
  lathe(0,3.7,0,[[2.2,0],[1.5,.85],[1.5,.95]],roof,8,PI/8);
  drum(0,4.6,0,1.38,1.6,8,c,t,.4);
  detail(()=>{for(let i=0;i<8;i++)object(local(0,0,0,0,i*PI/4),()=>{for(const s of [-1,1])rod([s*.42,4.75,1.42],[0,5.95,1.42],.022,t,3)})});
  lathe(0,6.18,0,[[1.72,-.08],[1.72,.04],[1,.62],[.2,2.15],[.16,2.3]],i=>i===1?t:roof,8,PI/8);cupola(0,8.42,0,.3,12);
  lathe(2.9,3.9,0,[[.34,0],[.34,.55],[.42,.6],[.08,1.5]],i=>i<3?t:'d9a43a',8);goldCross(2.9,5.4,0,.5);
  object(local(0,0,2.8),()=>{leafDoor({x:0,y:base-.1,w:.8,h:1.75},.05,'f0ece0');steps(0,.05,1.5,3,'b9b2a1',.15,.27);for(const s of [-1,1])rod([s*.62,.2,.7],[s*.62,2.4,.7],.05,t,6);quad([-.85,2.4,.95],[.85,2.4,.95],[.85,2.9,0],[-.85,2.9,0],roof);tri([-.8,2.42,.94],[.8,2.42,.94],[0,2.86,.6],t)})
 },turn);
 const w=(u,v,W,D,h)=>{const [a,b]=offsetPoint(x,z,turn,u,v);solid(a,b,W,D,h,turn)};
 w(0,0,7.45,3.2,5);w(0,1.3,2.5,3.2,8)
}
function whiteBelfry(x,z,turn){
 const c='eeeee6',t='fdfcf5',roof='2e5b4c',base=.5,H=4;
 place(x,z,()=>{
  plinth(3.4,3.4,base,'b7b0a0');
  faces(3.4,3.4,(L,i)=>{
   const ops=i===0?[{x:0,y:.25,w:1,h:2.35,arch:true,kind:'door',plain:1}]:line(1.9,2,{y:base+.9,w:.5,h:1.7,arch:true,kind:'tall',frame:'5a6f73'});
   skin(L,base-.02,H,ops,stucco(c));for(const o of ops){fitWindow(o,c,.2);surround(o,t,.13,.08);if(!i)leafDoor(o,-.14,'5f7f86')}
   for(const u of [-1.55,-1.12,1.12,1.55])pilaster(u,base,H-.3,.22,t,.1);cornice(L,H,t,.26);
   object(local(0,0,.05),()=>{tri([-1.9,H+.06,0],[1.9,H+.06,0],[0,H+.95,0],stucco(c));for(const s of [-1,1]){quad([s*2.02,H+.02,.16],[0,H+1.06,.16],[0,H+1.06,-1.75],[s*2.02,H+.02,-1.75],roof);rod([s*2,H+.03,.16],[0,H+1.04,.16],.06,t,4)}circle(0,H+.38,.02,.2,'cfd2cb',12)})
  });
  lathe(0,H+.6,0,[[1.45,0],[1.45,.7],[1.55,.78],[1.3,.86]],i=>i===1?c:t,8,PI/8);
  // Open bell stage.
  const r=1.2,h=2;
  object(local(0,H+1.45,0),()=>{
   for(let i=0;i<8;i++)object(local(0,0,0,0,i*PI/4),()=>object(local(0,0,r),()=>{
    const q=2*r*Math.tan(PI/8),o={x:0,y:.2,w:.58,h:1.4,arch:true};skin(q,0,h,[o],stucco(c));reveal(o,c,.2);surround(o,t,.09,.06);
    for(const s of [-1,1])stub(s*q/2,h/2,0,.14,h,.08,t);stub(0,h-.05,0,q+.1,.14,.14,t);bar(0,.42,.58,.04,-.08,iron)
   }));
   lathe(0,.55,0,[[.42,0],[.36,.1],[.26,.5],[.12,.62],[0,.66]],'b98a3c',12);rod([0,1.2,0],[0,h,0],.03,iron,4);rod([-r+.1,1.75,0],[r-.1,1.75,0],.05,wood,4)
  });
  lathe(0,H+3.42,0,[[1.62,-.06],[1.62,.06],[1.12,.6],[.6,2],[.2,3.3],[.16,3.5]],i=>i===1?t:i%2?tint(roof,1.08):roof,8,PI/8);cupola(0,H+6.9,0,.34,12)
 },turn);solid(x,z,3.4,3.4,11.4,turn)
}

// Entrance block of the non-ferrous metals works with its avenue of flags.
function metalWorks(x,z,turn){
 const w=8.2,d=4,c='d2664c',t='ece9f2',base=.75;
 place(x,z,()=>{
  const H=historic({w,d,c,t,base,fl:[2.05,2.05,2.05],stone:'39434a',roof:'8f9c9a',rise:.6,corn:.2,
   ops:(i,L,y)=>[0,1,2].flatMap(k=>line(L,i%2?3:i?7:7,{y:y[k]+.4,w:.72,h:1.25,kind:'three',edge:.07}).filter(o=>i||abs(o.x)>2)),
   after:(i,L,H,y)=>{
    if(i)return;
    const T=H+.75,W=4.5,us=[-1.42,0,1.42],ops=[];
    for(const x of us){ops.push({x,y:y[1]+.35,w:.86,h:1.4,kind:'three',edge:.07},{x,y:y[2]+.05,w:.86,h:1.75,arch:true,kind:'tall',edge:.1,key:1});if(x)ops.push({x,y:y[0]+.3,w:.86,h:1.4,kind:'three',edge:.07})}
    ops.push({x:0,y:.35,w:.84,h:2.1,kind:'door',plain:1});
    risalit(0,W,.4,T,.45,ops,c,t);box(0,H+.5,-.75,W,1.3,2.4,c);
    object(local(0,0,.45),()=>{
     for(const u of [-2.12,-.71,.71,2.12])pilaster(u,base,T-.55,.36,t,.16);
     stub(0,T-.42,0,W+.2,.26,.2,t);cornice(W,T,t,.42);
     // The city flag colours hang between the pilasters.
     for(const s of [-1,1]){panel(s*.71,4.6,.18,.3,1.9,'2d62b8');panel(s*.71,2.75,.18,.3,1.8,'ffd23c')}
     leafDoor(ops[ops.length-1],-.12,'6a4a3c');box(0,2.72,.4,1.5,.1,.8,'50636a');box(0,2.97,.72,1,.36,.1,'20282c');write('16.04',0,2.97,.775,.2,neon('ff9d3c'),{gap:16});
     gablet(0,T,.1,[[1,.02],[1,.3],[.6,.42],[.35,.72],[0,.8]],.4,c,t);circle(0,T+.36,.12,.22,t,8);
     steps(0,.05,3.4,4,'8f9a9c',.12,.28)
    });
    detail(()=>{for(const s of [-1,1])for(let k=0;k<6;k++)rod([s*(.9+k*.26),T+.1,.3],[s*(.9+k*.26),T+.5,.3],.015,t,3);for(const s of [-1,1])rod([s*.9,T+.5,.3],[s*2.2,T+.5,.3],.018,t,3)});
    object(local(0,T,-.75),()=>{
     box(0,.3,0,1.7,.7,1.7,c);box(0,.68,0,1.9,.1,1.9,t);
     for(let k=0;k<8;k++){const a=(k+.5)*PI/4;cyl(.6*cos(a),1.35,.6*sin(a),.07,1.3,t,6)}
     cyl(0,1.3,0,.42,1.2,'587b86',8);lathe(0,2,0,[[.86,0],[.86,.14],[.6,.3],[.6,.42],[.12,1]],i=>i%2?t:c,8,PI/8);rod([0,2.9,0],[0,4.4,0],.045,'e8b73d',5,.008);orb(0,3.05,0,.1,.1,.1,'e8b73d',6,4)
    })
   }})
 },turn);
 solid(x,z,w,d,9.6,turn);
 // Avenue: retaining walls, brick paving, five flags on either side.
 for(let k=0;k<4;k++){const [a,b]=offsetPoint(x,z,turn,0,3.55+k*.95);place(a,b,()=>{box(0,.045,0,2.6,.12,.93,k%3===2?'d9cfc0':'a9705f');for(const s of [-1,1]){box(s*1.62,.25,0,.44,.6,.95,'a99476');box(s*1.62,.57,0,.54,.08,.95,'7f7468')}},turn)}
 for(const s of [-1,1]){
  const [a,b]=offsetPoint(x,z,turn,s*1.62,5.05);solid(a,b,.5,3.7,.62,turn);
  for(let k=0;k<4;k++){const [u,v]=offsetPoint(x,z,turn,s*2.15,3.5+k*1.05);place(u,v,()=>{
   rod([0,0,0],[0,4.3,0],.035,'7d868a',5);
   const sway=.1*sin(k*2+s);quad([0,4.2,0],[-s*.62,4.2+sway,.12],[-s*.56,2.5+sway,.2],[0,2.6,0],'f4c21f');quad([0,4.2,-.01],[-s*.62,4.2+sway,.11],[-s*.56,2.5+sway,.19],[0,2.6,-.01],'dba813');
   object(local(-s*.3,3.6,s>0?.09:.09,0,s>0?.2:-.2),()=>{circle(0,0,0,.15,'3a3a34',10);circle(0,0,.005,.1,'f4c21f',10);tri([-.07,-.05,.01],[.07,-.05,.01],[0,.08,.01],'3a3a34')})
  },turn)}
  for(let k=0;k<2;k++)spruce(...offsetPoint(x,z,turn,s*3.15,3.6+k*2.7),4.2+k*.7)
 }
 finish()
}
function spruce(x,z,h){tree(x,z,h,3)}
function drawSpruce(x,z,h){
 keyed(x,z,()=>place(x,z,()=>{
  cyl(0,h*.12,0,.12,h*.24,'6d5141',6);
  const n=6,c=pick(['4d8278','3f766a','5a8f86']);
  for(let i=0;i<n;i++){
   const q=i/n,r=(1-q)*h*.24+.14,y=h*(.16+q*.76),m=9,o=rand(0,1);
   for(let j=0;j<m;j++){
    const p=(k,s,v)=>{const a=(k+o)*TAU/m;return [s*cos(a),v,s*sin(a)]};
    const e=r*(j%2?.86:1.06),A=p(j,r*.82,y+.04),B=p(j+1,r*.82,y+.04),T=[0,y+h*.24,0],E=p(j+.5,e*1.14,y-.1);
    tri(A,B,T,tint(c,j%2?.94:1.08));tri(A,B,E,tint(c,.8));tri(A,E,T,tint(c,1.02));tri(E,B,T,tint(c,.9))
   }
  }
 }))
}

// Riveted railway truss over the Bakhmutka, open to walkers.
const railBridgeZ=30.6;
function railBridge(){
 const z=railBridgeZ,x=52,c='6d4f42',e='7d5c4c',L=5.2,h=3.6,s=1.25,k=cos(z/R)*1.25,rail=(u,v,y)=>surface(x+u/k,z+v,y);
 const seg=(a,b,r,col=c)=>rod(rail(...a),rail(...b),r,col,4);
 for(let i=-12;i<12;i++){const u=i*.5;quad(rail(u,-s-.45,.36),rail(u+.46,-s-.45,.36),rail(u+.46,s+.45,.36),rail(u,s+.45,.36),i%2?'8a6b52':'7b5f4a');quad(rail(u,-s-.45,.22),rail(u,s+.45,.22),rail(u,s+.45,.36),rail(u,-s-.45,.36),'5f4a3c')}
 for(const v of [-.42,.42])for(let i=-12;i<12;i++)seg([i*.5,v,.42],[i*.5+.5,v,.42],.045,'4b5153');
 for(const v of [-s-.55,s+.55]){
  for(let i=-5;i<5;i++)seg([i*1.04,v,.3],[i*1.04+1.04,v,.3],.13);
  for(let i=-3;i<3;i++)seg([i*1.04,v,h],[i*1.04+1.04,v,h],.12);
  seg([-L,v,.3],[-3.12,v,h],.13);seg([L,v,.3],[3.12,v,h],.13);
  for(let i=-3;i<=3;i++)seg([i*1.04,v,.3],[i*1.04,v,h],.07,e);
  for(let i=0;i<3;i++){seg([i*1.04,v,.3],[i*1.04+1.04,v,h],.06,e);seg([-i*1.04,v,.3],[-i*1.04-1.04,v,h],.06,e)}
  for(let i=-5;i<5;i++)seg([i*1.04,v*.985,1.15],[i*1.04+1.04,v*.985,1.15],.03,'46585c');
  detail(()=>{for(let i=-3;i<=3;i++)for(let j=0;j<5;j++)place(...[x+i*1.04/k,z+v+(v<0?-.08:.08)],()=>orb(0,.7+j*.55,0,.03,.03,.03,'8f7060',4,3))})
 }
 for(let i=-3;i<=3;i++){seg([i*1.04,-s-.55,h],[i*1.04,s+.55,h],.08,e);if(i<3){seg([i*1.04,-s-.55,h],[i*1.04+1.04,s+.55,h],.035,e);seg([i*1.04,s+.55,h],[i*1.04+1.04,-s-.55,h],.035,e)}}
 for(const q of [-1,1]){
  for(const v of [-s-.55,s+.55])place(x+q*(L+.05)/k,z+v,()=>box(0,-.1,0,.7,.9,.7,'a99c87'));
  for(let i=0;i<4;i++)quad(rail(q*(6+i*.3),-1.2,.36-i*.08),rail(q*(6.3+i*.3),-1.2,.28-i*.08),rail(q*(6.3+i*.3),1.2,.28-i*.08),rail(q*(6+i*.3),1.2,.36-i*.08),i%2?'b3a792':'a89b86');
  solid(x+q*(L-.6)/k,z-s-.6,1.5,.3,h);solid(x+q*(L-.6)/k,z+s+.6,1.5,.3,h)
 }
 finish(null,normal(x,z),12)
}
function churchSquare(){
 // Rose paving and beds of autumn daisies east of the Annunciation church.
 patch(-98.6,-91.9,-40.3,-33.6,.07,(i,j)=>['c99a92','d2a69b','c48f89'][(i*5+j*3)%3],.9);
 for(const [x,z] of [[-94.6,-34.3]]){
  place(x,z,()=>{box(0,.08,0,2.6,.24,1,'d9d0bd');for(let i=0;i<26;i++){const u=rand(-1.2,1.2),v=rand(-.4,.4);tuft(u,.18,v,.24);poppy(u,.2,v,rand(.24,.4),pick(['f0c6dc','e7a9cb',white,'f6d871']))}});solid(x,z,2.6,1,.5)
 }
 spruce(-98.6,-40.1,3.4);lantern(-99.4,-33.9);finish()
}
// Placement. House numbers and street sides follow the sources where the short
// streets allow it; the churches keep their real compass directions from the square.
function landmarks(){
 const E=PI/2,N=PI,W=-E;
 azovBank(5.2,-27.35,0);
 collegeHouse(-11.5,-27.12,W);gymnasium(-26.1,-26.85,E);
 smolenskyHouse(-27.4,-37.72,E);realSchool(-11.1,-37.35,0);finish();
 synagogue(23.23,32.8,W);finish();
 gateHouse(-41.9,18.15,N);courtHouse(-33.29,18.38,N);finish();
 geologyHouse(-23.95,18.5);geologist(-23.05,25.2,E);saltCossack(31.9,12.6,-.42);
 allSaints(-40.2,-26.5,0);finish();
 annunciation(-103.8,-37.02,E);yellowBelfry(-94.6,-39.05,E);churchSquare();finish();
 saintNicholas(71,18.3,N);whiteBelfry(65.9,17.55,N);finish();
 metalWorks(123.4,-17.6,W);
 railBridge();finish();postalService()
}
