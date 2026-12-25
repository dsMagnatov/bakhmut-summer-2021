// At a pole longitudes converge. Lay out each park in its own tangent plane
// and project back to the globe, including each bench's local heading.
function polarChart(side,meridian){
 const m=at(meridian,side*half/2),e=m.slice(0,3),f=m.slice(8,11);
 const axis=(x,z)=>unit(transform(m,[x,0,z]));
 const pos=(x,z)=>{
   const p=axis(x,z);
   return [R*atan2(p[0],p[1]),R*Math.asin(p[2])]
 };
 function heading(x,z,a){
  const t=at(...pos(x,z)),d=add(mul(e,sin(a)),f,cos(a));
  return atan2(dot(d,t),dot(d,t.slice(8,11)))
 }
 function localPoint(p){return [R*dot(p,e)/(side*p[2]),R*dot(p,f)/(side*p[2])]}
 function pt(x,z,h){return mul(axis(x,z),R+h)}
 function lay(x,z,u,v,w,y,c){
   const dx=u-x,dz=v-z,n=Math.ceil(Math.hypot(dx,dz)/.81),k=w*.5/Math.hypot(dx,dz);
   const ptAt=(i,s)=>pt(x+dx*i/n-dz*s*k,z+dz*i/n+dx*s*k,y);
   const b=Math.ceil(w/.93);
   for(let i=0;i<n;i++)for(let j=0;j<b;j++){
    const a=2*j/b-1,t=a+2/b;
    quad(ptAt(i,a),ptAt(i+1,a),ptAt(i+1,t),ptAt(i,t),typeof c==='function'?c(i,j):c)
   }
 }
 function here(x,z,fn,a=0,h=0){place(...pos(x,z),fn,heading(x,z,a),h)}
 function look(x,z,u,v){return [...pos(x,z),heading(x,z,atan2(x-u,z-v))]}
 return {axis,pos,heading,pt,lay,here,look,localPoint}
}
const northEnd=polarChart(-1,-72),southEnd=polarChart(1,-92);
// Sample the southern avenue in its own frame. Joining it to the same
// network keeps its kerbs, intersections, minimap and collision tests in sync.
function avenue(points){
 const out=[];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/1.7);
  for(let j=i===1?0:1;j<=n;j++)out.push(southEnd.pos(x+(u-x)*j/n,z+(v-z)*j/n))
 }
 return out
}
// Street centrelines and half widths, in walking coordinates. Shared by the
// road mesh, diagram, location labels and the continuous trolley route.
function trolleyZ(x){
 const u=angle(x/R)*R;
 return 13+7*smooth((abs(u)-79)/(half-79))
}
const trolleyLine=Array.from({length:81},(_,i)=>{let x=half*(i/40-1);return [x,trolleyZ(x)]});
const roads=[
 ['Василя Першина',1.7,[...trolleyLine.filter(p=>p[0]<16.4),[16.4,13]]],
 ['Велика Покровська',1.58,[[-78,-19],[-75,-19.37],[-58,-19.5],[-48,-19.8],[-40,-19.85],[-31,-21],[-18,-22],[15,-22],[31,-21],[60,-21],[74,-20],[87,-20],[95,-21.2],[101,-25],[117,-27]]],
 ['Чайковського',1.42,[[-124,-7],[-111,-10],[-106,-16.51],[-88,-16.54],[-81,-16.76],[-78,-19]]],
 ['Миру',1.31,[[-20.57,-41],[-19,-29],[-18.2,-22],[-18.2,13],[-18.9,28],[-20,40]]],
 ['Незалежності',1.35,[[12,-42],[14,-31],[15,-22],[16.3,-17.4],[17.1,-13],[17.1,-1.5],[16.6,6],[16.4,13],[16.4,28],[17.4,40.3]]],
 // The market frontage on Torhova is a pedestrian walk. The delivery
 // approach joins Nyzhnia on the river side of the arcade.
 ['',.91,[[44.74,-21],[44.8,-16.3]]],
 ['Свободи',1.03,[[-31,-21],[-30.06,-17.03],[-29.54,-11.45],[-29.43,-3.74]]],
 ['Соборна',1.07,[[20,-41],[21.5,-34],[21.6,-29.2],[22,-24.1],[22.4,-21.56]]],
 ['Магістратська',1.14,[[41,-41],[39.5,-30],[39.83,-21]]],
 ['Нижня',.91,[[44.8,-16.3],[44.85,-9],[44.2,0],[44.2,13],[42,24],[42.7,37]]],
 ['Космонавтів',1.35,[[-46,-40],[-48,-29],[-48,-3],[-48,13],[-52,24],[-53,37]]],
 ['Леваневського',1.29,[[-78,-41],[-80,-28],[-78,-19],[-77,-3],[-78,13],[-80,24],[-84,37]]],
 ['',1.1,[[-111,-33.22],[-111,-27],[-111,-10],[-110,7],[-110,19],[-106,33]]],
 ['Ювілейна',1.07,[[-122,-40.38],[-122,-37.58],[-121.54,-36.6],[-120.42,-35.7],[-111,-33.22],[-100,-31.5],[-89,-30.67],[-80,-28]]],
 ['',1.03,[[-121,2],[-110,7],[-105,6.51],[-101,5.74],[-96,5.74],[-86,6.27],[-81.26,6.09],[-77,4]]],
 ['',1.02,[[-106,33],[-84,37],[-69,34],[-53,37]]],
 ['',1.14,[[-109,27],[-80,24],[-66,25],[-52,24]]],
 ['',1.09,[[-68,13],[-66,25],[-69,34]]],
 ['Ціолковського',1.13,[[-47.45,-32],[-32,-34],[-20,-31],[-3,-33],[13.64,-33]]],
 ['',1.06,[[-32,-34],[-32,-27],[-31,-21]]],
 ['',1.01,[[-3,-33],[-3.6,-27],[-4,-22]]],
 ['Маріупольська',1.14,[[16.4,28],[28,28],[42,24]]],
 ['',1.06,[[44.2,13],[40.49,15.17],[38.94,15.35],[36.2,15.22],[32.38,15.21],[30.8,15.73],[29.3,20],[28,28],[29,37]]],
 ['',1.03,[[-19.9,40],[-9,40.5],[17.4,40.3],[29,37],[42.7,37]]],
 ['Партизанська',1.34,[[62,-41],[60,-21],[61,-9],[61,13],[63,23],[61,38]]],
 ['',1.15,[[85,-40],[87,-30],[87,-20]]],
 ['',1.19,[[109,-38],[101,-25],[101,-12],[101,3],[100,16.2],[98,25],[99,37]]],
 ['',1.08,[[60.9,-30],[76,-32],[87,-31],[105.67,-32.59]]],
 ['',1.03,[[101,3],[113,4],[half,2]]],
 ['',1.12,[[63,23],[74,25],[87,23],[98,25],[113,28],[half,28.2]]],
 ['',1.05,[[79,13],[77.3,19.4],[75.4,22.9],[74,25],[76,37]]],
 ['',1.05,[[61,38],[76,37],[89,35],[99,37],[117,36]]],
 ['',1.05,[[117,-27],[113,-16],[113,4],[116,19],[113,28],[117,36]]],
 ['',1.03,[[-half,28.2],[-115.5,28.2],[-109,27]]],['',1.03,[[-half,2],[-121,2]]],
 ['',1.09,[[-half,-7],[-124,-7]]],['',1.09,[[113,-9],[half,-7]]],
 ['',1.59,[[61,13],...trolleyLine.filter(p=>p[0]>61)]],
 ['',1.03,[[-80,-28],[-66,-30],[-60,-38]]],
 ['Садова',.96,[[-29.43,-3.74],[-29.87,13]]],
 // The worksite itself is a separate mesh with an open trench.
 ['',.94,[[16.4,32.14],[6,32.39],[2.5,33.3],[-1.5,33.55],[-4.21,32.56],[-18.94,32.11]]],
 // The outer streets follow the field margins. Split at the antimeridian
 // so that the plan does not draw a line across the whole town.
 ['',1.03,[[-half,-40.49],[-116,-40.19],[-111.42,-40.59],[-104,-41.51],[-94,-42.7],[-84,-41.68],[-78,-41],[-69,-43.18],[-64,-42.82],[-61.17,-40.73],[-60,-38],[-55,-39.48],[-46,-40],[-42.49,-42.16],[-37,-42.74],[-29,-42.47],[-20.57,-41],[-12,-42.44],[2,-42.53],[12,-42],[20,-41],[24,-43.08],[30,-43.52],[37,-43.09],[41,-41]]],
 ['',1.04,[[62,-41],[70,-42.17],[78,-42.48],[82,-42.11],[85,-40],[95,-41.53],[104,-40.61],[109,-38],[115,-38.77],[121,-40.1],[half,-40.49]]],
 ['',1.03,[[-53,37],[-51.45,40.19],[-47.25,42.39],[-37,42.84],[-26,42.15],[-20,40]]],
 ['',1.03,[[117,36],[122,36.94],[half,37.11]]],
 ['',1.03,[[-half,37.11],[-117,36.6],[-110.85,35.57],[-106,33]]],
 ['',1.06,avenue([southEnd.localPoint(normal(-84,37)),[8.71,-15.88],[8.71,14],[9.57,18.38],southEnd.localPoint(normal(9.42,40.36))])],
 ['',1.01,avenue([[8.71,-12.107],[17.546,-13.911],southEnd.localPoint(normal(-53,37))])]
];
// Round bends in physical metres, not degrees. Keep endpoints pinned,
// including the seam. Resample both sides on the same smooth centreline.
function softenBends(path){
 const out=[path[0]];
 for(let i=1;i<path.length-1;i++){
   const a=path[i-1],b=path[i],c=path[i+1],k=cos(b[1]/R);
   const ab=[k*(a[0]-b[0]),a[1]-b[1]],cb=[k*(c[0]-b[0]),c[1]-b[1]];
   const l=Math.hypot(...ab),r=Math.hypot(...cb);
   if((ab[0]*cb[0]+ab[1]*cb[1])/(l*r)<-.95){out.push(b);continue}
   const d=min(2.1,.46*l,.46*r);
   for(let j=0;j<=5;j++){
     const u=j/5,v=1-u;
     out.push(b.map((x,n)=>x+d*(v*v*(a[n]-x)/l+u*u*(c[n]-x)/r)))
   }
 }
 out.push(path[path.length-1]);
 return out
}
// Keep sign mounts, map, planting and collision sampling on a single path.
for(const row of roads)row[2]=softenBends(row[2]);
// Use averaged normals at turns and compensate for convergence toward the poles.
function roadSections(points){
 const dir=(a,b)=>{
   const dx=b[0]-a[0],dz=b[1]-a[1],f=cos((a[1]+b[1])/(2*R)),d=Math.hypot(dx*f,dz);
   return [-dz/d,dx*f/d,d]
 };
 const out=[];let dist=0;
 function joint(i){
   const a=max(i-1,0),b=min(i,points.length-2);
   const u=dir(points[a],points[a+1]),v=dir(points[b],points[b+1]),k=1/(1+u[0]*v[0]+u[1]*v[1]);
   return [(u[0]+v[0])*k,(u[1]+v[1])*k]
 }
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],l=dir(a,b)[2],n=Math.ceil(l/.87),m=joint(i-1),p=joint(i);
  for(let j=i===1?0:1;j<=n;j++){
    const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,dx=(m[0]+t*(p[0]-m[0]))/cos(z/R),dz=m[1]+t*(p[1]-m[1]);
    out.push({x,z,dist:dist+l*t,point:(w,y)=>surface(x+dx*w,z+dz*w,y)})
  }
  dist+=l
 }
 return out
}
// Index the roads before planting the outlying gardens and fields.
const roadside=roads.flatMap(([,w,path])=>roadSections(path).map(q=>({p:normal(q.x,q.z),w})));
function roadLevel(id){return id===0?.151:id<3?.143:id<13?.135:.126}
// Every street is a ribbon. The kerbs do not follow the single ribbons but the
// outline of all of them together: where two streets meet, their edges stop
// each other and turn the corner in a curve, so nothing crosses the tarmac.
const roadNet=roads.map(([name,w,path],id)=>{
 const list=roadSections(path);
 return {id,name,w,list,h:roadLevel(id),rim:name ? .84 : .56,axis:list.map(q=>surface(q.x,q.z)),total:list[list.length-1].dist}
});
const roadGrid=new Map(),gridCell=7;
const gridKey=(a,b,c)=>((a+9)*20+b+9)*20+c+9;
for(const r of roadNet)for(let i=1;i<r.axis.length;i++){
 const a=r.axis[i-1],b=r.axis[i],v=sub(b,a),l=len(v),k=gridKey(...a.map((x,n)=>floor((x+b[n])/2/gridCell)));
 if(!roadGrid.has(k))roadGrid.set(k,[]);
 roadGrid.get(k).push({id:r.id,w:r.w,h:r.h,a,v:mul(v,1/l),l,from:r.list[i-1].dist,rest:r.total-r.list[i-1].dist})
}
// Pieces of the other streets around a point on the ground.
function roadsNear(p,skip=-1,reach=7){
 const c=p.map(x=>floor(x/gridCell)),out=[];
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){
  const list=roadGrid.get(gridKey(c[0]+i,c[1]+j,c[2]+k));
  if(list)for(const s of list)if(s.id!==skip&&(s.a[0]-p[0])**2+(s.a[1]-p[1])**2+(s.a[2]-p[2])**2<reach*reach)out.push(s)
 }
 return out
}
// Distance to the edge of the closest of them, negative on its tarmac.
function ribbonGap(p,near,along=null){
 let best=9,k=0,h=0,id=-1;
 for(const s of near){
  const x=p[0]-s.a[0],y=p[1]-s.a[1],z=p[2]-s.a[2],t=clamp(x*s.v[0]+y*s.v[1]+z*s.v[2],0,s.l);
  let g=Math.hypot(x-s.v[0]*t,y-s.v[1]*t,z-s.v[2]*t)-s.w;
  // A street that ends on our axis must not dent the opposite kerb.
  const e=min(s.from+t,s.rest-t);if(along&&e<.15)g+=1-e/.15;
  if(g<best){best=g;h=s.h;id=s.id;k=along?.95*clamp((sqrt(max(0,1-(along[0]*s.v[0]+along[1]*s.v[1]+along[2]*s.v[2])**2))-.2)*2):0}
 }
 return {g:best,k,h,id}
}
function kerbLine(r,near,A,B,t,s){
 // The middle and the side of the street here, both in metres.
 const o=lerp(A.point(0,0),B.point(0,0),t),e=mul(sub(lerp(A.point(1,0),B.point(1,0),t),o),s),along=unit(sub(B.point(0,0),A.point(0,0)));
 const at=u=>{const a=o[0]+e[0]*u,b=o[1]+e[1]*u,c=o[2]+e[2]*u,k=R/sqrt(a*a+b*b+c*c);return [a*k,b*k,c*k]};
 let u=r.w,q;
 for(let n=0;n<26;n++){
  q=ribbonGap(at(u),near,along);
  const a=u-r.w,f=min(a,q.g)-(q.k>0?max(q.k-abs(a-q.g),0)**2/(4*q.k):0);
  if(f>-.003||u>r.w+2.2)break;
  u-=f
 }
 const a=u-r.w,ok=u<=r.w+2.2&&a<=q.g+.002,m=ok&&q.k>0?clamp((q.k-(q.g-a))/(2*q.k),0,.5):0;
 return {A,B,t,u,ok,y:r.h+(q.h-r.h)*m,edge:ribbonGap(at(r.w),near).g}
}
// The outline on one side of a street, with exact points where it is cut.
function kerbRows(r,s){
 const rows=[],w0=r.w+1.2;
 for(let i=1;i<r.list.length;i++){
  const A=r.list[i-1],B=r.list[i],mid=mul(add(r.axis[i-1],r.axis[i]),.5);
  const near=roadsNear(mid,r.id,r.w+4.9),busy=near.length&&ribbonGap(mid,near).g<r.w+1.7,n=busy?4:1;
  for(let j=rows.length?1:0;j<=n;j++){
   const row=busy?kerbLine(r,near,A,B,j/n,s):{A,B,t:j/n,u:r.w,ok:true,y:r.h,edge:9},last=rows[rows.length-1];
   if(last&&busy&&last.ok!==row.ok){
    let a=j?(j-1)/n:0,b=j/n,x=null;
    for(let k=0;k<11;k++){const m=(a+b)/2,q=kerbLine(r,near,A,B,m,s);if(q.ok===last.ok)a=m;else b=m;if(q.ok)x=q}
    x=x||(last.ok?last:row);
    rows.push(last.ok?x:{...x,ok:false},last.ok?{...x,ok:false}:x)
   }
   row.busy=busy;
   // Straight stretches need no points between the sections.
   const m=rows[rows.length-1],l=rows[rows.length-2],like=q=>q&&q.A===A&&q.ok===row.ok&&(row.ok?abs(q.u-row.u)<.004&&abs(q.y-row.y)<.001:q.edge<-.3&&row.edge<-.3);
   if(like(m)&&like(l)&&!zebraSpots.some(z=>len(sub(z,mid))<w0))rows[rows.length-1]=row;else rows.push(row)
  }
 }
 // Fill the pocket between a rounded corner and the crossing street.
 for(const list of [rows,rows.slice().reverse()]){
  let u=0;
  for(const q of list){if(q.ok)u=q.u;else if(q.edge>-.03&&u)q.fill=max(q.fill||0,u);else u=0}
 }
 return rows
}
const zebras=[[-48,13],[16.4,13],[-18.2,13],[61,13],[15,-22],[-18.2,-22],[-48,-19.8],[40,-21]];
const zebraSpots=zebras.flatMap(([x,z])=>[-1,1].map(s=>surface(x,z+s*2.92)));
const kerbStone=['e5e1ce','dedac8','e9e5d4','d8d3c1'],limewash=['f3f0e3','f7f4e9','ece8da','f1ede0'];
function kerbPiece(a,b,s,rim,c,k){
 // a and b hold the inner line of the kerb. Its top drops at the crossings.
 const top=q=>q.y+(q.low?.011:.039);
 const strip=(p,l,h,P,L,H,col)=>quad(p(a,l,h(a)),p(b,l,h(b)),P(b,L,H(b)),P(a,L,H(a)),col);
 const p=(q,l,y)=>q.p(q.u+l,y);
 strip(p,0,q=>q.y-.03,p,0,top,tint(c,.84));
 strip(p,0,top,p,.131,top,c);
 detail(()=>strip(p,.131,top,p,.131,()=>.084,tint(c,.8)));
 strip(p,.12,()=>.089,p,rim,()=>.089,walkway);
 if(k)detail(()=>{const m=.012,q=b;for(const [y,d] of [[.002,.131]]){const e=l=>q.p(q.u+l,top(q)+y),f=l=>q.back(q.u+l,top(q)+y,m);quad(e(0),e(d),f(d),f(0),'a7a292')}})
}
// Bends and forks where streets end on each other: close the outer side.
function streetEnds(){
 const nodes=[];
 for(const r of roadNet)for(const end of [0,r.axis.length-1]){
  const p=r.axis[end];let n=nodes.find(n=>len(sub(n.p,p))<.3);
  if(!n)nodes.push(n={p,arms:[],q:r.list[end]});
  n.arms.push({r,to:r.axis[end?end-1:1]})
 }
 for(const {p,arms,q} of nodes){
  const m=at(q.x,q.z),angle=v=>atan2(dot(v,m.slice(8,11)),dot(v,m)),list=arms.map(({r,to})=>({r,a:angle(sub(to,p))}));
  for(const s of roadsNear(p)){
   if(arms.some(a=>a.r.id===s.id))continue;
   const t=clamp(dot(sub(p,s.a),s.v),0,s.l),d=len(sub(p,add(s.a,s.v,t)));
   if(d<.5&&min(s.from+t,s.rest-t)>.5)for(const k of [0,PI])list.push({r:roadNet[s.id],a:angle(s.v)+k})
  }
  for(const o of list)o.a=(o.a%TAU+TAU)%TAU;
  list.sort((a,b)=>a.a-b.a);
  list.forEach((A,i)=>{
   const B=list[(i+1)%list.length],gap=i===list.length-1?B.a+TAU-A.a:B.a-A.a;
   if(gap<PI+.01)return;
   const n=max(1,Math.ceil((gap-PI)/.2)),y=max(A.r.h,B.r.h),rows=[];
   for(let j=0;j<=n;j++){
    const f=A.a+PI/2+(gap-PI)*j/n,w=A.r.w+(B.r.w-A.r.w)*j/n;
    rows.push({u:w,y,p:(u,h)=>mul(unit(transform(m,[u*cos(f),0,u*sin(f)])),R+h)})
   }
   for(let j=0;j<n;j++){
    tri(surface(q.x,q.z,y),rows[j].p(rows[j].u,y),rows[j+1].p(rows[j+1].u,y),asphalt);
    kerbPiece(rows[j],rows[j+1],1,max(A.r.rim,B.r.rim),kerbStone[j%4],0)
   }
  })
 }
 finish()
}
function streetNetwork(){
 for(const r of roadNet){
  const {id,name,w,h,rim}=r,wash=[0,3,4,6,38].includes(id)?limewash:kerbStone;
  for(const s of [-1,1]){
   const rows=kerbRows(r,s);
   for(const q of rows){
    const o=lerp(q.A.point(0,0),q.B.point(0,0),q.t),e=mul(sub(lerp(q.A.point(1,0),q.B.point(1,0),q.t),o),s);
    q.p=(u,y)=>{const a=o[0]+e[0]*u,b=o[1]+e[1]*u,c=o[2]+e[2]*u,k=(R+y)/sqrt(a*a+b*b+c*c);return [a*k,b*k,c*k]};
    q.back=(u,y,m)=>add(q.p(u,y),unit(sub(q.A.point(0,0),q.B.point(0,0))),m);
    if(q.busy){const c=q.p(w,0);q.low=zebraSpots.some(z=>len(sub(z,c))<w+.42&&len(sub(z,q.p(0,0)))<.62)}
   }
   for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    if(a.A===b.A&&a.t===b.t)continue;
    quad(a.p(0,h),b.p(0,h),b.p(w,h),a.p(w,h),asphalt);
    if(a.ok&&b.ok){
     if(max(a.u,b.u)>w+.004)quad(a.p(w,h),b.p(w,h),b.p(b.u,b.y),a.p(a.u,a.y),asphalt);
     kerbPiece(a,b,s,rim,wash[(i*7+id+(i>>3))%4],b.t===1)
    }else if(a.fill&&b.fill)quad(a.p(w,h),b.p(w,h),b.p(b.fill,h),a.p(a.fill,h),asphalt)
   }
  }
  finish()
 }
 streetEnds()
}
// The cross-town line leaves Pershyna at Nezalezhnosti, crosses the water
// on Velyka Pokrovska and turns into Partyzanska. Round the four corners
// for the vehicle only. A timetable is not implied by this miniature route.
function contactLine(){
 const path=[...trolleyLine.filter(p=>p[0]<11),[12.6,13]];
 function curve(x,z,X,Z){
   const [u,v]=path[path.length-1];
   for(let j=1;j<=8;j++){
     let t=j/8,f=1-t;path.push([u*f*f+x*2*f*t+X*t*t,v*f*f+z*2*f*t+Z*t*t])
   }
 }
 curve(16.4,13,16.31,9.51);
 path.push([16.95,3],[17.1,-1.5],[17.1,-13],[16.05,-18.2]);curve(15,-22,19.21,-21.74);
 path.push([31,-21],[55.91,-21]);curve(60,-21,60.31,-17.48);
 path.push([61,-9],[61,9.4]);curve(61,13,65.22,13);
 path.push(...trolleyLine.filter(p=>p[0]>65.22));
 return roadSections(path)
}
const transit=contactLine(),routeLength=transit[transit.length-1].dist;
const routeStart=transit.find(p=>p.x>=6.77).dist;
function byDistance(d){
 d=((d+routeStart)%routeLength+routeLength)%routeLength;
 let a=0,b=transit.length-1;
 while(b-a>1){let m=(a+b)>>1;if(transit[m].dist<d)a=m;else b=m}
 const p=transit[a],q=transit[b],t=(d-p.dist)/(q.dist-p.dist);
 return unit(lerp(p.point(.24,0),q.point(.24,0),t))
}
function trolleyPose(d){
 const n=byDistance(d),e=onPlane(sub(byDistance(d+1.36),byDistance(d-1.36)),n);
 return frame(e,n,cross(e,n),mul(n,R+.16))
}
function trolleyWires(){
 let last=-10;
 for(let i=1;i<transit.length;i++){
   const a=transit[i-1],b=transit[i];
   for(let w of [-.03,.51])rod(a.point(w,3.65),b.point(w,3.65),.019,[-.12,.235,.27],4,.019,false);
   if(a.dist-last<7.8||a.dist>routeLength-5||a.x>47&&a.x<56.7)continue;
   const side=a.z>11?1:-1,p=a.point(2.33*side,0);
   if(shelterStops.some(s=>len(sub(p,surface(s.x,s.z)))<3.24))continue;
   last=a.dist;
   rod(p,a.point(2.33*side,3.87),.059,iron,5);
   rod(a.point(2.33*side,3.67),a.point(-.72*side,3.67),.042,iron,4)
 }
}

// Yield to the player and dwell at stops on the travelling side of the street.
// Measure distance along the rounded route, including across the longitude seam.
const shelterStops=makeStops();
const boardingPoints=shelterStops.filter(s=>s.active).map(s=>{
 const target=normal(s.rx,s.rz);
 let best=Infinity,offset=0;
 for(const q of transit){
   const gap=len(sub(target,normal(q.x,q.z)));
   if(gap<best){best=gap;offset=q.dist}
 }
 return (offset-routeStart+routeLength)%routeLength
});
let trolleyDistance=0,trolleySpeed=2.38,boardingTime=0;
function advanceTrolley(dt){
 if(boardingTime>0){boardingTime-=dt;return}
 let target=2.38;
 if(mode){
   const m=trolleyPose(trolleyDistance),forward=dot(player.n,m)*R,across=dot(player.n,m.slice(8,11))*R;
   if(dot(player.n,m.slice(4,7))>.96&&forward>.41&&forward<7.44&&abs(across)<1.31)
      target=min(target,max(0,forward-3.97)*1.29)
 }
 let next=Infinity;
 for(const d of boardingPoints)next=min(next,(d-trolleyDistance+routeLength)%routeLength);
 const limit=min(target,sqrt(3.56*next));
 trolleySpeed+=clamp(limit-trolleySpeed,-dt*2.61,dt*1.56);
 const step=trolleySpeed*dt;
 if(next<=step+.007&&target>.08){
   trolleyDistance=(trolleyDistance+next+.016)%routeLength;
   boardingTime=2.65;trolleySpeed=0
 }else trolleyDistance=(trolleyDistance+step)%routeLength
}
