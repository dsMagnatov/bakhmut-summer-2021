'use strict';
const {sin,cos,PI,abs,sqrt,min,max,pow,atan2,floor}=Math,TAU=PI*2,R=40;
const V=(x=0,y=0,z=0)=>[x,y,z], X=V(1),Y=V(0,1),Z=V(0,0,1),O=V();
function add(a,b,t=1){return [a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]}
function sub(a,b){return add(a,b,-1)}
function mul(a,k){return [a[0]*k,a[1]*k,a[2]*k]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function len(a){return sqrt(dot(a,a))}
function unit(a){return mul(a,1/(len(a)||1))}
function lerp(a,b,t){return add(a,sub(b,a),t)}
function onPlane(a,n){return unit(add(a,n,-dot(a,n)))}
function rot(v,axis,a){return add(add(mul(v,cos(a)),cross(axis,v),sin(a)),axis,dot(axis,v)*(1-cos(a)))}
function clamp(x,a=0,b=1){return min(b,max(a,x))}
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function angle(x){return atan2(sin(x),cos(x))}
let seed=7991;
function rand(a=0,b=1){seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
function pick(q){return q[floor(rand(0,q.length))]}
function normal(x,z){x/=R;z/=R;return [sin(x)*cos(z),cos(x)*cos(z),sin(z)]}
function surface(x,z,h=0){return mul(normal(x,z),R+h)}
function frame(x,y,z,p=O){return [...x,0,...y,0,...z,0,...p,1]}
const I=frame(X,Y,Z);
function transform(m,p,w=1){return [0,1,2].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2]+m[i+12]*w)}
function combined(a,b){return frame(...[0,4,8,12].map(i=>transform(a,b.slice(i,i+3),+(i===12))))}
function local(x,y,z,ax=0,ay=0,az=0){
 const v=a=>rot(rot(rot(a,X,ax),Y,ay),Z,az);
 return frame(v(X),v(Y),v(Z),[x,y,z])
}
function basis(n,f,h=0){
 const z=mul(onPlane(f,n),-1);return frame(cross(n,z),n,z,mul(n,R+h))
}
// The upper park stands on a terrace above the lower one. Everything placed
// with at() rises with it. Two flights of steps connect the levels.
const hill={x0:-40.35,x1:-31.45,z0:-15,z1:-4.8,h:2.7,south:[-35.2,1.36,-1.5],north:[-38,1.1,-18.1]};
function hillAt(x,z){
 const q=hill;
 if(x<q.x0||x>q.x1||z<q.north[2]||z>q.south[2])return 0;
 if(z>=q.z0&&z<=q.z1)return q.h;
 const [u,w,e]=z>q.z1?q.south:q.north,a=z>q.z1?q.z1:q.z0;
 return abs(x-u)<=w?q.h*clamp((e-z)/(e-a)):0
}
function at(x,z,h=0,a=0){
 h+=hillAt(x,z);
 const u=normal(x,z),e=[cos(x/R),-sin(x/R),0],s=cross(e,u);
 return frame(rot(e,u,a),u,rot(s,u,a),mul(u,R+h))
}
const staticBatches=[],dynamicBatches=[],blockers=[];
let buffer=[],base=I;
function object(m,fn){const save=base;base=combined(base,m);fn();base=save}
function place(x,z,fn,a=0,h=0){object(at(x,z,h,a),fn)}
function solid(x,z,w,d,h,turn=0){
 let m=at(x,z,0,turn);
 blockers.push({n:normal(x,z),right:m.slice(0,3),back:m.slice(8,11),w:w/2,d:d/2,h:h+hillAt(x,z)})
}
const cache={};
function rgb(c){if(typeof c!=='string')return c;if(!cache[c])cache[c]=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255);return cache[c]}
function tint(c,k){return rgb(c).map(x=>x*k)}
// Red above two marks milk glass, which is painted evenly without shade.
const milkGlass=[2.97,.96,.9];
function vertex(p,c){const a=base===I?p:transform(base,p);buffer.push(a[0],a[1],a[2],c[0],c[1],c[2])}
function tri(a,b,c,col){const k=rgb(col);vertex(a,k);vertex(b,k);vertex(c,k)}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
function box(x,y,z,w,h,d,c){
 const a=x-w/2,b=x+w/2,e=y-h/2,f=y+h/2,g=z-d/2,i=z+d/2;
 let p=[[a,e,g],[b,e,g],[b,f,g],[a,f,g],[a,e,i],[b,e,i],[b,f,i],[a,f,i]];
 for(let [j,k,l,m] of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[2,6,5,1],[3,7,4,0]])quad(p[j],p[k],p[l],p[m],c)
}
function panel(x,y,z,w,h,c){
 quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c)
}
function rod(a,b,r,c,n=6,r2=r,cap=true){
 let v=unit(sub(b,a)),u=unit(cross(abs(v[1])>.95?Z:Y,v)),s=cross(v,u),ap,bp;
 for(let j=0;j<=n;j++){
  let q=add(mul(u,cos(j*TAU/n)),s,sin(j*TAU/n)),aa=add(a,q,r),bb=add(b,q,r2);
  if(j){quad(ap,aa,bb,bp,c);if(cap){tri(a,ap,aa,c);tri(b,bp,bb,c)}}
  ap=aa;bp=bb
 }
}
function cyl(x,y,z,r,h,c,n=12,r2=r){rod([x,y-h/2,z],[x,y+h/2,z],r,c,n,r2)}
function orb(x,y,z,rx,ry,rz,c,n=7,bands=5,jit=0){
 let prev=[];
 for(let i=0;i<=bands;i++){
  const a=i*PI/bands-PI/2,row=[];
  for(let j=0;j<n;j++){
   let b=(j+.43*(i%2))*TAU/n,k=1+(jit&&i>0&&i<bands?rand(-jit,jit):0);
   row.push([x+rx*k*cos(a)*cos(b),y+ry*k*sin(a),z+rz*k*cos(a)*sin(b)])
  }
  if(i)for(let j=0;j<n;j++){
    let k=(j+1)%n;
    if(i>1)tri(prev[j],prev[k],row[j],c);
    if(i<bands)tri(prev[k],row[k],row[j],c)
  }
  prev=row
 }
}
function patch(x1,x2,z1,z2,y,c,step=1.65){
 const n=Math.ceil((x2-x1)/step),m=Math.ceil((z2-z1)/step);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*j/m,dx=(x2-x1)/n,dz=(z2-z1)/m;
  quad(surface(x,z,y),surface(x+dx,z,y),surface(x+dx,z+dz,y),surface(x,z+dz,y),typeof c==='function'?c(i,j):c)
 }
}
function finish(pose=null,center=null,range=0){
 // Near-field parts share the pose of a moving mesh. In the static town they
 // stay in a separate batch, so distant blocks can skip them.
 if(pose&&fine.length){for(const v of fine)buffer.push(v);fine=[]}
 if(!pose&&fine.length){staticBatches.push({data:new Float32Array(fine),pose:()=>I,center,range,fine:true});fine=[]}
 if(!buffer.length)return;
 let b={data:new Float32Array(buffer),pose:pose||(()=>I),center,range};
 (pose?dynamicBatches:staticBatches).push(b);buffer=[];return b
}
