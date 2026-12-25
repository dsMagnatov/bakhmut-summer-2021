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
 ['Велика Покровська',1.58,[[-78,-19],[-75,-19.37],[-58,-19.5],[-48,-19.8],[-31,-21],[-18,-22],[15,-22],[31,-21],[60,-21],[74,-20],[87,-20],[101,-25],[117,-27]]],
 ['Чайковського',1.42,[[-124,-7],[-111,-10],[-106,-16.51],[-88,-16.54],[-81,-16.76],[-78,-19]]],
 ['Миру',1.31,[[-20.57,-41],[-19,-29],[-18.2,-22],[-18.2,13],[-18.9,28],[-20,40]]],
 ['Незалежності',1.35,[[12,-42],[14,-31],[15,-22],[16,-9],[16.4,13],[16.4,28],[17.4,40.3]]],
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
 ['',1.19,[[109,-38],[101,-25],[100,-12],[101,3],[100,16.2],[98,25],[99,37]]],
 ['',1.08,[[60.9,-30],[76,-32],[87,-31],[105.67,-32.59]]],
 ['',1.03,[[101,3],[113,4],[half,2]]],
 ['',1.12,[[63,23],[74,25],[87,23],[98,25],[113,28],[half,27]]],
 ['',1.05,[[79,13],[74,25],[76,37]]],
 ['',1.05,[[61,38],[76,37],[89,35],[99,37],[117,36]]],
 ['',1.05,[[117,-27],[113,-16],[113,4],[116,19],[113,28],[117,36]]],
 ['',1.03,[[-half,27],[-109,27]]],['',1.03,[[-half,2],[-121,2]]],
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
 ['',1.18,avenue([southEnd.localPoint(normal(-84,37)),[8.71,-15.88],[8.71,14],[9.57,18.38],southEnd.localPoint(normal(9.42,40.36))])],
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
// Rounded aprons keep the outside corners and verges continuous where two
// streets meet at oblique angles. The centre is below the running surface.
function junction(x,z,w,rim){
 const m=at(x,z),c=surface(x,z,.12);
 const edge=(j,r,h)=>mul(unit(transform(m,[r*cos(j*PI/6),0,r*sin(j*PI/6)])),R+h);
 for(let i=0;i<12;i++){
  const a=edge(i,w,.12),b=edge(i+1,w,.12);
  tri(c,a,b,asphalt);
  quad(a,b,edge(i+1,rim,.084),edge(i,rim,.084),walkway)
 }
}
function streetNetwork(){
 for(const [id,[name,w,path]] of roads.entries()){
   const list=roadSections(path),rim=w+(name ? .84 : .56),h=roadLevel(id);
   for(const p of [path[0],path[path.length-1]])junction(...p,w,rim);
   for(let i=1;i<list.length;i++){
    const a=list[i-1],b=list[i],strip=(l,r,y,c)=>quad(a.point(l,y),b.point(l,y),b.point(r,y),a.point(r,y),c);
    for(let s of [-1,1]){
      strip(0,s*w,h,asphalt);
      strip(s*(w-.08),s*rim,.089,walkway);
      // Connect the asphalt, kerb top and paving with a continuous riser.
      // Matching end vertices keep the edge closed even at a grazing angle.
      const l=s*w,r=s*(w+.131),top=h+.039;
      quad(a.point(l,h),b.point(l,h),b.point(l,top),a.point(l,top),'bcb8ab');
      strip(l,r,top,'e5e1ce');
      quad(a.point(r,top),b.point(r,top),b.point(r,.089),a.point(r,.089),'bcb8ab');
      if(name&&i%4===0)strip(s*(w-.22),s*(w-.115),h+.009,'97a19a');
    }
    if(i%7===0){
     let v=.7*w*sin(21*i);
     tri(a.point(v,h+.008),b.point(v+.13,h+.008),b.point(v+.21,h+.008),i%2?'708989':'7c9390')
    }
    if(id<=2&&floor(a.dist/1.52)%2===0&&![16,-18,-48,61,30,-78,44].some(x=>abs(a.x-x)<2.35))strip(-.045,.045,h+.014,milk)
   }
   finish()
 }
 for(let [x,z] of [[-48,13],[16.4,13],[-18.2,13],[61,13],[15,-22],[-18.2,-22],[-48,-19.8],[40,-21]]){
   for(let s of [-1,1])for(let j=-3;j<=3;j++)patch(x-.105+j*.36,x+.105+j*.36,z+s*2.92-.47,z+s*2.92+.47,.172,milk,.56)
 }
 finish()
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
 path.push([16,-9],[15.29,-18.39]);curve(15,-22,19.21,-21.74);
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
