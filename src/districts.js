// Landmark forms follow pre-war photographs. Setbacks, colours, balconies,
// paintings, back lanes and domestic details are original miniature scenery.
function topTalivka(){
 const x=-10.84,z=5.63,c='d6cec1',t='f1ebdd',cream='e6d6b1',band='3d3b3e',wall=stucco(c);
 const F=2.79,H=14.05;
 // Flat wing on Myru. The cafe occupies the ground floor.
 storefront(-12.24,-.37,'КАВА','427f74',-PI/2,'Aroma Kava','53');
 keyed(x,z,()=>place(x,z,()=>{
  object(local(-1.35,0,-4.42),()=>{
   const w=3.97,d=8.86;plinth(w,d,.4,'8d8378');
   faces(w,d,(L,i)=>{
    if(i===0)return;
    const ops=[],slabs=[],b=L/4;
    if(i===2)for(let k=0;k<5;k++)ops.push({x:0,y:1+k*F,w:1.1,h:1.42,kind:'three'});
    else for(let j=0;j<4;j++){
     const u=(j+.5)*b-L/2;
     if(i===1||j===3)ops.push({x:u,y:.62,w:1.3,h:2.3,arch:true,kind:'tall',frame:'5a4a42',shop:1});
     for(let k=1;k<5;k++){
      if(k<4&&(j===0||j===3)){ops.push({x:u-.4,y:k*F+.92,w:.86,h:1.42,kind:'three'},{x:u+.42,y:k*F+.16,w:.66,h:2.18,kind:'door',frame:'f1ebdd'});slabs.push([u,k*F+.12])}
      else ops.push({x:u,y:k*F+.92,w:1.2,h:1.42,kind:chance(.4)?'sash':'three'})
     }
    }
    skin(L,.38,H,ops,wall);
    for(const o of ops){fitWindow(o,c,.2);surround(o,o.shop?cream:t,.1,.06);if(o.y>4*F&&o.kind!=='door')brow(o,t,'flat')}
    courses(L,.4,3.3,ops,.3,tint(c,.82));
    stub(0,3.42,0,L+.1,.2,.18,t);stub(0,4*F+.42,0,L+.1,.2,.26,t);stub(0,4*F+.2,0,L,.1,.12,t);
    for(let k=2;k<4;k++)stub(0,k*F+.02,0,L,.08,.05,t);
    for(const [n,[u,y]] of slabs.entries())balcony(u,y,1.86,['iron','glazed','slab'][(n+i)%3],c);
    detail(()=>{for(let j=1;j<4;j++)for(let k=1;k<4;k++)stub(j*b-L/2,k*F+1.6,0,.5,.9,.05,tint(c,1.05))});
    if(i!==2){conditioner(b*.52,(i%2?3:2)*F+.5);conditioner(-b*.5,3*F+.5)}
    downpipe(L/2-.18,H,.1,'b9b3a6');cornice(L,H,t,.36)
   });
   quad([-w/2,H,-d/2],[w/2,H,-d/2],[w/2,H,d/2],[-w/2,H,d/2],'8b8a84');
   for(const s of [-1,1])box(s*(w/2-.1),H+.22,0,.2,.45,d,c);box(0,H+.22,-d/2+.1,w,.45,.2,c);
   chimney(0,H,-2.6,1,'a9694f');chimney(.7,H,1.2,1,'a9694f');antenna(-.8,H,-.6)
  });
  object(local(-3.35,4.95*1.2,-2.9,0,-PI/2),()=>{for(const s of [-1,1])rod([s*.6,0,-.34],[s*.6,0,0],.025,iron,4);blueEnamel('МИРУ 53',1.82)});
  // Rounded corner: an arcade, a dark fascia, a giant order and a stepped attic.
  const n=5,q=PI/(2*n),bay=(r,fn)=>{for(let i=0;i<n;i++)object(local(0,0,0,0,-q*(i+.5)),()=>object(local(0,0,r),()=>fn(2*r*Math.tan(q/2),i)))};
  const ring=(r,y,h,k)=>bay(r,w=>{quad([-w/2,y,0],[w/2,y,0],[w/2,y+h,0],[-w/2,y+h,0],k);tri([-w/2,y+h,0],[w/2,y+h,0],[0,y+h,-r],tint(k,1.03));tri([-w/2,y,0],[w/2,y,0],[0,y,-r],tint(k,.8))});
  ring(3.44,-.4,.75,'8d8378');
  bay(3.36,(w,i)=>{
   const o=i===2?{x:0,y:.34,w:.78,h:2.3,kind:'door',plain:1}:{x:0,y:.62,w:.78,h:2.05,arch:true,kind:'tall',frame:'5a4a42'};
   skin(w,.3,3.02,[o],stucco(cream));
   if(o.plain){leafDoor(o,-.14,'6d4b3c');surround(o,'f4e9cd',.12,.08)}else{fitWindow(o,cream,.22);surround(o,'f4e9cd',.11,.07);stub(0,.52,0,.96,.12,.14,'c9b98f')}
   courses(w,.35,3,[o],.3,tint(cream,.84))
  });
  ring(3.44,3,.62,band);ring(3.56,3.6,.14,t);
  // The phone shop's black band with its lower-case name, as in 2021.
  bay(3.45,(w,i)=>{if(i===2){const u=write('алл',-.36,3.3,.02,.33,'f7f7f2',{gap:6,align:0});write('о',-.33+u,3.3,.02,.33,'e5332d',{gap:0,align:0})}});
  bay(2.86,w=>{
   const ops=[1,2,3].map(k=>({x:0,y:k*F+1.02,w:.62,h:1.36,kind:'three'}));
   skin(w,3.7,11.6,ops,wall);
   for(const o of ops){fitWindow(o,c,.18);surround(o,t,.08,.05)}
   for(const k of [2,3]){stub(0,k*F+.6,0,.62,.5,.05,t);detail(()=>stub(0,k*F+.6,0,.44,.32,.08,tint(c,.94)))}
  });
  for(let i=0;i<=n;i++)object(local(0,0,0,0,-i*q),()=>{
   if(i%n)lathe(0,3.74,3.24,[[.32,0],[.32,.16],[.25,.24],[.25,2.6],[.2,7.3],[.25,7.36],[.32,7.62],[.32,7.86]],t,12);
   else{box(0,7.67,3.05,.52,7.86,.72,c);box(0,11.4,3.05,.62,.2,.82,t);box(0,3.86,3.05,.62,.24,.82,t)}
  });
  ring(3.5,11.55,.42,t);ring(3.74,11.95,.14,t);
  bay(3.3,(w,i)=>{const o={x:0,y:12.32,w:.66,h:1.2,kind:'three'};skin(w,12,14.05,[o],wall);fitWindow(o,c,.18);surround(o,t,.08,.05);if(i===3)conditioner(.44,12.5)});
  ring(3.5,14,.16,t);ring(3.3,14.15,.78,c);ring(3.4,14.9,.12,t);
  bay(3.3,(w,i)=>{if(i%4===0)return;quad([-w/2,14.95,0],[w/2,14.95,0],[w/2,15.4,0],[-w/2,15.4,0],c);tri([-w/2,15.4,.06],[w/2,15.4,.06],[0,15.4,-3.3],t)});
  rod([-.4,14.9,.6],[-.4,18.2,.6],.03,iron,4)
  // The straight return towards the square.
  object(local(.635,0,1.7,0,PI/2),()=>{
   const L=3.4,ops=[-.82,.82].flatMap(u=>[0,1,2,3,4].map(k=>k?{x:u,y:k*F+.95,w:1.02,h:1.4,kind:'three'}:{x:u,y:.62,w:1.06,h:2.05,arch:true,kind:'tall',frame:'5a4a42'}));
   skin(L,-.3,3.02,ops,stucco(cream));skin(L,3.02,14.9,ops,wall);
   for(const o of ops){fitWindow(o,c,.2);surround(o,o.arch?'f4e9cd':t,.1,.06)}
   courses(L,.35,3,ops,.3,tint(cream,.84));stub(0,3.31,0,L+.12,.62,.1,band);stub(0,3.67,0,L+.3,.14,.24,t);
   stub(0,11.76,0,L+.2,.42,.18,t);stub(0,12.02,0,L+.4,.14,.32,t);cornice(L,14.05,t,.3);stub(0,14.95,0,L+.14,.12,.12,t);
   for(const q of [-1,1])stub(q*(L/2-.16),7.6,0,.3,7.7,.09,t);balcony(-.82,2*F+.12,1.5,'iron',c)
  });
  quad([0,-.3,3.4],[.635,-.3,3.4],[.635,14.9,3.4],[0,14.9,3.4],wall);stub(.32,3.31,3.4,.66,.62,.1,band);stub(.32,11.76,3.4,.66,.42,.16,t);
  quad([0,14.9,0],[.635,14.9,0],[.635,14.9,3.4],[0,14.9,3.4],t);quad([0,14.05,0],[.635,14.05,0],[.635,14.9,0],[0,14.9,0],c);
 }));
 solid(-12.18,1.12,4.03,9.12,14.58);
 for(let i=0;i<3;i++)solid(x-.49*i-.31,z+2.55-i*1.08,1.87+i*.95,1.12,14.54);
 finish()
}
function cinema(){
 const x=-90.83,z=-23.61,a=PI/2-.08,w=9.68;
 patch(-87.2,-81.36,-27.95,-18.92,.068,'d3c7ad',.83);
 place(x,z,()=>{
  box(0,2.6,0,w,6.15,6.52,'b78763');
  box(0,5.79,0,w+.24,.29,6.82,'884938');
  box(0,6.04,0,w+.36,.16,6.92,butter);
  box(0,2.87,3.32,w-.16,5.29,.21,'733e36');
  for(let k=-6;k<=6;k++){
    let u=k*.758;
    panel(u,4.24,3.45,.675,2.06,k%3?'466771':'698b8b');
    panel(u,4.79,3.47,.71,.058,butter);
    quad([u-.28,4.94,3.48],[u+.08,4.94,3.48],[u+.33,5.21,3.48],[u-.11,5.21,3.48],'94b1aa');
    panel(u,1.43,3.44,.677,2.43,iron);panel(u,2.01,3.47,.65,.062,butter)
  }
  box(0,2.99,3.99,w+.36,.24,1.61,'713225');
  for(let k=-3;k<=3;k++){
    box(1.64*k,1.4,4.53,.14,3.34,.18,iron);
    box(1.64*k,2.86,4.42,.32,.122,.31,'ffda83')
  }
  for(let s of [-1,1]){
   for(let k=0;k<3;k++){
     let p=s*(2.39+k*1.01),c=['427284','dc6946','549f88'][k];
     panel(p,1.52,3.527,.935,1.69,paper);panel(p,1.52,3.55,.847,1.58,c);
     circle(p,1.79,3.571,.263,k?gold:milk);
     tri([p-.414,.871,3.58],[p+.409,.871,3.58],[p+.14,1.694,3.58],slate);
     panel(p,.912,3.599,.61,.099,paper)
   }
   for(let k=-2;k<=2;k++)box(5.174*s,3.71,k*1.21,.092,1.97,.93,litGlass)
  }
  box(0,5.97,3.49,w+.21,1.043,.15,'7d3e36');
  retrace(-4.9,6.409,4.9,6.425,3.576,.019,'392f35');
  retrace(-4.96,3.063,4.96,3.051,4.803,.017,'352f36');
  // White letters stand on the roof edge, the yellow script follows them.
  const o={depth:.13,side:'8fa0a8',back:true,align:0};
  let q=-3.98;q+=write('КІНОТЕАТР',q,6.86,3.42,.3,neon('fdfbf2'),{...o,gap:22})+.34;write('ПЕРЕМОГА',q,7,3.42,.62,neon('fdfbf2'),{...o,gap:30});
  for(let k=-5;k<6;k++)rod([k*.96,6.45,3.42],[k*.96,6.75,3.42],.02,iron,4);
  // Neon on the fascia: the yellow script and the pizzeria.
  box(3.72,5.98,3.6,2.1,.5,.09,'2a2328');icon(3.72,5.98,3.65,.01,a=>{a.pen(neon('49d27c'),3,'M-98 -20L98 -20L98 20L-98 20L-98 -20',0)});write('Піцерія',3.72,5.985,3.655,.21,neon('ff7f9c'),{face:'hand',gap:3});
write('центр відпочинку!',-1.7,5.95,3.57,.36,neon('ffc93c'),{face:'hand',gap:3});
  for(let k=-9;k<=9;k++)circle(.534*k,2.991,4.813,.051,gold,6);
  for(let k=0;k<3;k++)box(0,.22-.096*k,3.53+.32*k,5.99+.33*k,.16,.42,walkway)
 },a);
 solid(x,z,w,6.52,6.37,a);
 for(let j of [-1,1]){
  planter(-84.1,z+3.3*j,PI/2,j<0?red:gold,1.63);
  for(let k of [-1,1])place(-84.54,z+1.97*j+.548*k,()=>cyl(0,.399,0,.226,.637,iron,6))
 }
 finish()
}
function cornerHouse(){
 // Ochre stone shopfront, faceted bay and paired arch windows.
 const x=22.67,z=21.25;
 place(x,z,()=>{
   box(0,2.71,0,6.01,6.28,6.41,'b97757');
   tileRoof(0,0,6.28,6.64,5.84,1.46,'536c6b');
   for(const a of [0,PI/2,PI,-PI/2])object(local(0,0,0,0,a),()=>{
     const d=abs(sin(a))>.9?3.02:3.22;
     for(let y of [.22,2.93,5.49,5.83])box(0,y,d,6.27,.17,.3,'f0cba4');
     retrace(-2.94,3.11,2.96,3.104,d+.004,.02);
     retrace(2.921,.31,2.929,5.41,d+.004,.018);
     for(let j of [-1,0,1]){
       arched(1.842*j,.23,d+.02,1.41,2.32,'edcfad',iron);
       arched(1.842*j,3.27,d+.019,1.13,1.92,butter,litGlass);
       box(1.842*j,5.09,d+.1,.188,.381,.22,paper);
       if(a===PI&&j)awning(1.842*j,2.695,d+.092,1.99,.7,j>0?'c7503f':jade)
     }
     if(a===-PI/2){
       box(0,2.833,d+.212,3.29,.602,.212,'ba4336');write('КРИЛА',.22,2.85,d+.322,.36,'fff3dc',{gap:16,depth:.05,side:'6d1f1b'});icon(-1.2,2.86,d+.33,.0086,a=>marks.wing(a,'f2c14e'));
       addressPlate(2.62,2.17,d+.05,'',65)
     }
   });
   cyl(-2.55,4.27,-2.77,1.24,2.71,'cf956f',8);
   cyl(-2.55,5.68,-2.77,1.34,.23,butter,8);
   cyl(-2.55,6.66,-2.77,1.45,1.98,iron,8,.48);
   cyl(-2.55,8.1,-2.77,.074,.96,iron);
   for(let j=0;j<4;j++)object(local(-2.55,0,-2.77,0,-.39-j*PI/4),()=>arched(0,3.45,1.162,.72,1.76,butter,litGlass))
 });
 solid(x,z,6.14,6.51,7.21);tree(26.89,23.53,5.37,1);bench(24.18,25.4,PI);
 finish()
}
// Original painted end walls. Each patch is geometry on the building,
// so the image stays fixed when the camera moves.
// Place entrance furniture in the building's own frame on the sphere.
function offsetPoint(x,z,a,u,v){
 const p=unit(transform(at(x,z,0,a),[u,0,v]));
 return [R*atan2(p[0],p[1]),R*Math.asin(p[2])]
}
const seatRequests=[];
function streetSeats(){
 // Validate the two ends, backrest and standing room after all neighbours,
 // plantings and bus shelters exist, including those across the map seam.
 for(const [x,z,w,a,side] of seatRequests){
   for(const [s,d] of [[side,3.89],[-side,3.89],[side,4.38],[-side,4.38]]){
     const [u,v]=offsetPoint(x,z,a,(w*.5-1.38)*s,d);
     let ok=true;
     for(const i of [-1.08,-.54,0,.54,1.08])for(const j of [-.32,.19,.67,1.08]){
       const [xx,zz]=offsetPoint(u,v,a,i,j);
       if(!roadsideClear(xx,zz,.34)||keepOut.some(b=>{const p=normal(xx,zz);return dot(p,b.n)>.94&&abs(dot(p,b.right))*R<b.w&&abs(dot(p,b.back))*R<b.d})){ok=false;break}
     }
     if(!ok)continue;
     bench(u,v,a);
     finish();
     break
   }
 }
 seatRequests.length=0
}
function sharedGarden(){
 // One through path across the meridian and two short approaches to the porches.
 const mid=half+.64,stone='d8cdb2';
 patch(mid-.79,mid+.79,3.42,17.72,.067,stone,.57);
 patch(120.67,133.42,14.89,16.3,.068,stone,.54);
 for(let x of [120.67,133.42])patch(x-.72,x+.72,12.43,15.19,.072,stone,.55);
 for(let i=0;i<12;i++)patch(mid-.75,mid+.75,4.12+i*.86,4.17+i*.86,.079,'b6af99',.56);
 for(let s of [-1,1]){
   const x=mid+s*2.95;
   bench(x,14.52,0);
   planter(x,13.9,0,s<0?'d8564c':'f6b735',2.27);
   lantern(x+1.58*s,14.12);
   place(x,16.98,()=>{
    pickets(0,.02,0,2.51,'438479');blooms(0,.08,.2,2.45,s<0?paper:'ee6353',14)
   });
   solid(x,16.98,2.5,.25,.64)
 }
 finish()
}
function block(x,z,w,h,a=0,art=0,houseVariant=null){
 apartment(x,z,w,h,a,null,Math.sign(art));
 const variant=houseVariant??(abs(Math.round(x*3+z))%11);
 place(x,z,()=>{
   if(variant%3===2)streetTag();
   if(art)paintedEnd(w,h,Math.sign(art),abs(art))
 },a);
 if(houseVariant===null)seatRequests.push([x,z,w,a,variant%2?1:-1]);
 finish()
}
// The exposed side of a corner shop gets a different use from its display window.
function sideWall(label,c){
 const start=seed;
 for(const s of [-1,1])object(local(s*2.786,0,0,0,s*PI/2),()=>{
   panel(0,.243,0,3.874,.493,'aa9884');box(-1.76,1.59,.09,.094,3.22,.103,'787e75');
   for(let j=0;j<8;j++){
     panel(-1.57+.347*j,.38+.062*(j%3),.019,.265,.08,j%2?'c7b19c':'b59c87')
   }
   if(s===1){
     panel(.66,1.69,.026,1.643,1.469,paper);
     panel(.66,1.686,.046,1.501,1.335,litGlass);
     panel(.66,1.942,.061,1.53,.076,paper);
     for(let k of [-1,1])panel(.66+.266*k,1.399,.073,.057,.87,paper);
     box(.65,.931,.119,1.741,.122,.299,butter);
     box(-1.039,2.38,.167,.782,.541,.28,'f6edd2');circle(-1.13,2.38,.318,.19,iron);
     for(let k=-2;k<=2;k++)panel(-1.13,2.38+k*.065,.329,.314,.026,paper);
     if(label==='КВІТИ'||label==='КАВА')blooms(.657,1,.213,1.44,red,7)
   }else{
     panel(.89,1.207,.023,1.17,2.236,'58726d');
     for(let k=0;k<7;k++)panel(.89,1.435+k*.1,.047,.751,.041,iron);
     box(1.264,1.12,.075,.04,.293,.094,paper);
     box(.87,2.413,.305,1.571,.116,.69,c);
     panel(-.7,1.55,.037,1.27,1.35,'87604a');
     for(let j=0;j<6;j++)object(local(-1.098+j%3*.397,1.257+.59*floor(j/3),.062+.011*j,0,0,.129*sin(j)),()=>{
       panel(0,0,0,.343,.528,j%3?paper:'efd576');
       panel(0,.169,.013,.269,.073,j%2?tomato:jade);
       for(let i=0;i<3;i++)panel(0,.051-.077*i,.017,.249,.029,iron)
     })
   }
 });
 seed=start
}

function onRoad(x,z,gap){
 const p=surface(x,z);return ribbonGap(p,roadsNear(p,-1,gap+3)).g<gap
}
function districts(){
 cinema();cornerHouse();
 const E=PI/2,N=PI,W=-E;
 for(let [x,z,a,label,col,title,num] of [
   [-122.32,-30.47,N+.116,'ПІЦА','c44c37','Gusto','51-А'],
   [-37.5,-37.9,.1,'КНИГИ','426c82'],
   [-60.57,19.74,N-.1,'ХЛІБ','a86446','КОРОВАЄВО'],
   [35.76,19.98,N+.24,'ОВОЧІ','5a1f1f','ТАВР','69'],
   [83.5,18.71,-.05,'МЕД','237344','М’ЯСО'],
   [105.69,-4.32,W,'ТЕХНІКА','10a14c','ROZETKA'],
   [-116.09,-3.28,N+.08,'ПРОДУКТИ','2262b8','АТБ']
 ]){
    storefront(x,z,label,col,a,title,num);
    if(label==='ПІЦА'||label==='АТЕЛЬЄ'||label==='ОВОЧІ'){
     place(x,z,()=>flatsAbove(4.37,'dcc9b0'),a);solid(x,z,5.55,3.93,upperRoof(4.37)+.31,a)
    }
    finish()
 }
 const blocks=[
   [-100.61,-24.46,7.96,9.1,.068,12],[107.1,-21.25,5.69,8.83,.02,-2],
   [-117.75,-17.93,10.32,10.18,E,-3],
   [-103.67,11.84,6.52,7.2,N+.195,-4],[-86.41,-36.22,5.86,8.21,.01,5],
   [-97.14,20.17,7.46,8.55,.15],[-72.76,18.94,6.46,8.8,W-.08,6],
   [-63.15,-25.42,5.98,7.1,-.13,7],
   [2.54,-38.48,7.11,8.1,.05,-13],
   [30.35,-38.54,5.86,6.72,-.057],[68.73,-26.52,8.5,8.45,.07,-11],
   [79.52,-26.06,6.91,7.43,-.19],[93.14,-27.29,5.06,9.31,.39],
   [95.05,-10.62,8.28,7.23,E-.08,-12],[93.79,7.14,7.82,7.68,-.21,13],
   [105.86,10.81,6.69,6.61,.27],[120.46,9.52,8.64,7.95,-.04,-14,1],
   [106.95,-14.0,6.42,8.8,W],[-117.88,10.16,8.92,6.36,.054,0,7],
   [35.91,32.36,5.18,7.42,N-.17,21],[-90.9,30.93,5.72,8.95,N-.02]
 ];
 for(const row of blocks)block(...row);
 sharedGarden();landmarks();
 const plots=[
   [-67.97,-38.24,.2],
   [-115.05,23.22,.16],[-120.7,33.1,N+.15],[-98.92,30.67,N-.16],
   [-75.97,29.45,N-.2],[-60.44,30.68,.1],
   [68.35,-36.41,-.21],[78.1,-37.66,.26],[94.35,-36.8,-.11],[117.72,-33.2,-.03],
   [65.55,-11.95,W],[65.43,9.18,N],[69.27,30.97,N+.2],
   [90.06,18.42,-.185],[82.78,30.19,N+.1],[91.76,30.13,N-.06],[105.99,22.27,.09],
   [105.57,31.99,N+.1],[121.91,32.11,-.1],[120.89,-2.49,.17],
   [-85.38,19.32,1.55]
 ];
 for(const [x,z,a] of plots){house(x,z,a);finish()}
 for(const s of [-1,1]){
   // Painted panels on the tall western slabs and the workshop end wall.
   place(yardX+s*11,-1.59,()=>paintedEnd(10.74,8.89,s,s>0?1:10),-s*PI/2);
   place(s*7.08,worksZ-8.11,()=>paintedEnd(8.37,8.96,s,s<0?17:18));
 }
 finish()
}
// Sparse leaf fans break the polygon silhouette at the edge of each crown.
// Keep the random stream local so changing a tree never moves a flower bed.
function roadsideClear(x,z,margin){
 if(waterAt(x,z,margin)||onRoad(x,z,margin))return false;
 const p=normal(x,z);
 return !blockers.some(b=>dot(p,b.n)>.94&&abs(dot(p,b.right))*R<b.w+margin&&abs(dot(p,b.back))*R<b.d+margin)
}
function plantedStreets(){
 // Preserve sight lines at the named stops and on the bridges.
 const clearView=(x,z)=>!stops.some(([,u,v,a,,d])=>{
   const f=(x-u)*cos(v/R),g=z-v,depth=f*sin(a)+g*cos(a);
   return depth>=-2.39&&depth<=d+2&&abs(f*cos(a)-g*sin(a))<2.23
 });
 const available=(x,z)=>!(abs(x)>116&&z>4&&z<18)&&abs(z)<40.11&&!(x>45&&x<58)&&
  !(x<-21&&x>-51&&z>15)&&!(abs(x)<15.3&&z>17)&&
  !(x>-110&&x<-49&&z>-15.2&&z<9)&&!(x>17&&x<44&&z>-19.65&&z<10)&&
  !(abs(x)<14&&z>-17&&z<11)&&!(x>69&&x<91&&z>-17&&z<11);
 const addTree=(x,z,type=1)=>{
   if(!available(x,z)||!clearView(x,z)||!roadsideClear(x,z,1.02))return;
   // Leave a clear cone in front of the entrance across Yuvileina.
   const nearCinema=abs(x+75)<2&&abs(z+26)<2;
   const height=rand(3.52,5.87);
   const byCafe=abs(x+15.34)<.85&&abs(z+1.53)<1.28;
   tree(x,z,nearCinema||byCafe?1.93:height,type);
   place(x,z,()=>{
     for(let i=0;i<6;i++)tuft(.46*cos(i),.031,.46*sin(i),rand(.167,.411))
   });
 };
 for(const [x,z] of [[13.09,9.88],[-21,6.04],[-20.84,-4.41],[14.1,1.13],[19.48,7.86],[-32,8.98],[27.74,18.47],[-105.74,18.96],[42,18.34],[-16,-12.98],[13.81,-14.14],[3.37,-19.19]])addTree(x,z,0);
 for(const [id,[name,w,path]] of roads.entries()){
   let last=null;
   const list=roadSections(path);
   for(let i=3;i<list.length-2;i+=4){
     const p=list[i],side=(i%8===3?1:-1),toXZ=t=>[R*atan2(t[0],t[1]),R*Math.asin(t[2]/R)];
     const [x,z]=toXZ(p.point(side*(w+1.55),0));
     if(!available(x,z))continue;
     if(i%12!==7&&id!==0)addTree(x,z,i%16===3?0:1);
     if(i%12===7&&roadsideClear(x,z,.79)&&clearView(x,z)){
       place(x,z,()=>{
         shrub(0,.31,0,.67,.49,.62,pick(['56986a','66ab6c','4d9066']));
         for(let j=-2;j<=2;j++)poppy(.21*j,.42,.29,.22+rand(0,.19),j%2?paper:tomato)
       })
     }
     // A few uninterrupted utility runs. Project every pole independently.
     if(![2,4,8,10,11,12,18,24,26,29].includes(id)||i%12!==3)continue;
     const [u,v]=toXZ(p.point(w+.73,0));
     if(!available(u,v)||!roadsideClear(u,v,.49)||!clearView(u,v)){last=null;continue}
     const dir=atan2((list[i+1].x-p.x)*cos(v/R),list[i+1].z-p.z);
     place(u,v,()=>{
       cyl(0,2.68,0,.104,5.47,'776d5c',6,.072);
       box(0,5.14,0,1.41,.087,.1,iron);
       for(let j of [-1,0,1])cyl(j*.49,5.27,0,.074,.23,'9cb4ae',5);
       box(0,.69,0,.229,1.27,.213,'b4aa99');
       panel(0,1.72,.121,.237,.361,paper);
       for(let j=0;j<3;j++)panel(0,1.82-j*.06,.129,.173,.027,j?iron:red);
       rod([0,3.9,0],[-.79,4.37,0],.047,iron,4);
       box(-.896,4.34,0,.479,.132,.252,iron);box(-.907,4.26,0,.418,.061,.191,white)
     },dir);
     solid(u,v,.17,.17,5.48);
     const row=[-1,0,1].map(j=>transform(at(u,v,0,dir),[j*.49,5.38,0]));
     if(last&&len(sub(row[1],last[1]))<13)for(let k=0;k<3;k++)ribbon(row[k],last[k],.42+.057*k,.017,ink,9);
     last=row
   }
   finish()
 }
 for(let j=0;j<163;j++)addTree(rand(-half,half),rand(-40.1,39.9),j%3===0?0:1);
 finish();
}
// A pedestrian break between the south entrance of the market and the
// housing at the bend. The orchard and the stalls are interpretive details.
// Keep the awnings and the backs of the market shops accessible from
// both ends. Paving runs to the arcades, planted bays face the street.
function marketWalk(){
 const save=seed;seed=43161;
 patch(16.48,44.27,-17.47,-14.31,.081,(i,j)=>['d3c7b1','d6c9b8','d1c5b2','d9ccba'][(3*i+5*j+floor(i/4))%4],.58);
 for(const z of [-17.36,-15.17])patch(16.63,44.37,z,z+.12,.091,'b1937d',.6);
 for(const x of [19.2,27.7,35.92,42.43]){
   patch(x-.81,x+.81,-19.73,-17.32,.082,'d5c7b0',.62);
   for(let i=0;i<4;i++)patch(x-.81,x+.81,-19.32+i*.54,-19.29+i*.54,.097,'af9981',.52)
 }
 for(const [x,h] of [[21.32,4.8],[25.92,4.13],[31.79,5.02],[37.65,4.51],[41.12,3.96]]){
   tree(x,-18.45,h,0);
   place(x,-18.45,()=>{
     for(let i=0;i<17;i++)tuft(.49*cos(i*2.38),.029,.47*sin(i*2.38),rand(.17,.39))
   })
 }
 for(const x of [23.61,33.95,39.46])bench(x,-17.94,0);
 for(const x of [18.12,28.99,43.35])lantern(x,-17.94);
 planter(30.11,-17.88,.05,'f07555',1.52);
 planter(25.66,-17.68,-.02,'ffe9aa',1.31);
 bin(32.19,-17.85);
 finish();seed=save
}
function marketGarden(){
 marketWalk();
 patch(19.9,42.3,9.62,15.53,.039,'8cbd82',.81);
 patch(20.11,42.21,10.34,11.56,.061,'d0bea4',.94);
 patch(30.78,32.34,7.18,13.33,.075,'e2d1b8',.84);
 patch(35.24,36.66,10.83,15.73,.077,'dec9b3',.63);
 for(const [x,z,a] of [[23.34,12.33,PI],[28.49,12.56,PI-.17],[38.96,9.69,.07]])bench(x,z,a);
 for(let [x,z] of [[21.59,14.35],[25.92,12.56],[33.94,9.47],[38.58,12.98]]){
   roses(x,z);place(x,z,()=>{for(let j=0;j<11;j++)tuft(1.21*sin(j*2.37),.034,1.24*cos(j*2.37),.279)})
 }
 for(let [x,z] of [[23.81,14.74],[28.16,14.54],[36.62,12.88],[41.18,12.42]])tree(x,z,4.49,1);
 for(let x of [21.46,29.5,37.05,42.21])lantern(x,9.81);
 for(let x of [23.8,26.4])place(x,15.47,()=>pickets(0,.03,0,2.59,'528174'));
 finish()
}
