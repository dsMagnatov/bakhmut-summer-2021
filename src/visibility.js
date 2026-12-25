// Sort static triangles into small contiguous cells once. Tight bounds let both
// renderers skip whole blocks outside the view or on the far side of the planet.
function cellKey(a,j){
 const x=(a[j]+a[j+6]+a[j+12])/3,y=(a[j+1]+a[j+7]+a[j+13])/3,z=(a[j+2]+a[j+8]+a[j+14])/3;
 return ((floor(x/10)+8)<<10)|((floor(y/10)+8)<<5)|(floor(z/10)+8)
}
function bounds(b){
 const a=b.data;
 let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X,outer2=0;
 for(let i=0;i<a.length;i+=6){
  x=min(x,a[i]);X=max(X,a[i]);y=min(y,a[i+1]);Y=max(Y,a[i+1]);z=min(z,a[i+2]);Z=max(Z,a[i+2]);
  outer2=max(outer2,a[i]**2+a[i+1]**2+a[i+2]**2)
 }
 b.mid=[(x+X)*.5,(y+Y)*.5,(z+Z)*.5];
 b.radius=Math.hypot(X-x,Y-y,Z-z)*.5;
 b.extent=[(X-x)*.5,(Y-y)*.5,(Z-z)*.5];
 b.horizon=sqrt(max(0,outer2-R*R))
}
// Triangles of a cell are sorted by their height above the longest edge, from
// broad to hair-thin. A distant cell draws only the first groups, whose
// triangles would still cover a pixel.
const slimness=[.25,.1,.06,.03,0];
function slimGroup(a,j){
 const ux=a[j+6]-a[j],uy=a[j+7]-a[j+1],uz=a[j+8]-a[j+2],vx=a[j+12]-a[j],vy=a[j+13]-a[j+1],vz=a[j+14]-a[j+2];
 const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,wx=ux-vx,wy=uy-vy,wz=uz-vz;
 const h=(x*x+y*y+z*z)/max(1e-12,ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz,wx*wx+wy*wy+wz*wz);
 return h>=.0625?0:h>=.01?1:h>=.0036?2:h>=.0009?3:4
}
// Twelve bytes a vertex: three shorts inside the box of the cell, then a colour
// with its paint mark in the fourth byte. Repeated corners share one record.
const recentCorners=new Int32Array(4096);
function pack(order,start,end){
 const n=(end-start)*3;
 let x0=Infinity,y0=x0,z0=x0,x1=-x0,y1=x1,z1=x1,outer=0;
 for(let i=start;i<end;i++){
  const t=order(i),a=t.a;
  for(let v=t.j,e=v+18;v<e;v+=6){
   const x=a[v],y=a[v+1],z=a[v+2],q=x*x+y*y+z*z;
   if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;if(q>outer)outer=q
  }
 }
 const lo=[x0,y0,z0],hi=[x1,y1,z1];
 const span=lo.map((q,k)=>max(.001,hi[k]-q)),bytes=new ArrayBuffer(n*12),S=new Uint16Array(bytes),B=new Uint8Array(bytes),W=new Uint32Array(bytes);
 const index=n>65535?new Uint32Array(n):new Uint16Array(n),recent=recentCorners.fill(-1);
 const kx=65535/span[0],ky=65535/span[1],kz=65535/span[2];
 let count=0,at=0;
 for(let i=start;i<end;i++){
  const t=order(i),a=t.a;
  for(let v=t.j,e=v+18;v<e;v+=6){
   const s=count*6,x=(a[v]-x0)*kx+.5|0,y=(a[v+1]-y0)*ky+.5|0,z=(a[v+2]-z0)*kz+.5|0;
   let r=a[v+3],g=a[v+4],b=a[v+5],mark=0;
   if(b>3.9){b-=4;mark=7}else if(r>5.9){r-=6;mark=8}else if(b>1.9){b-=2;mark=1}else if(g>3.9){g-=4;mark=6}else if(g>1.9){g-=2;mark=2}else if(r>3.9){r-=4;mark=4}else if(r>1.9){r-=2;mark=3}else if(r<0){r=-r;mark=5}
   S[s]=x;S[s+1]=y;S[s+2]=z;S[s+3]=0;
   const c=s*2+8;B[c]=min(255,abs(r)*200+.5);B[c+1]=min(255,abs(g)*200+.5);B[c+2]=min(255,abs(b)*200+.5);B[c+3]=mark;
   const w=count*3,h=((x*73856093^y*19349663^z*83492791^W[w+2])>>>7)&4095,p=recent[h];
   if(p>=0&&W[p*3]===W[w]&&W[p*3+1]===W[w+1]&&W[p*3+2]===W[w+2])index[at++]=p;
   else{recent[h]=count;index[at++]=count++}
  }
 }
 return {vertices:new Uint8Array(bytes,0,count*12),index,lo,span,outer}
}
// Assign every triangle to a cell and a group once, then hand over cell by cell.
function* cellsOf(batches){
 let total=0;const from=batches.map(b=>{const t=total;total+=b.data.length/18;return t});
 const slot=new Uint32Array(total),home=new Uint16Array(total),counts=new Uint32Array(32768*5+1);
 for(const [n,b] of batches.entries()){
  const a=b.data,base=from[n],shift=b.fine?16384:0;
  for(let j=0,i=base;j<a.length;j+=18,i++){const k=(cellKey(a,j)+shift)*5+slimGroup(a,j);slot[i]=k;home[i]=n;counts[k+1]++}
 }
 for(let i=1;i<counts.length;i++)counts[i]+=counts[i-1];
 const place=counts.slice(),sorted=new Uint32Array(total);
 for(let i=0;i<total;i++)sorted[place[slot[i]]++]=i;
 const spot={a:null,j:0},order=i=>{const t=sorted[i],n=home[t];spot.a=batches[n].data;spot.j=(t-from[n])*18;return spot};
 for(let c=0;c<32768;c++){
  const start=counts[c*5],end=counts[c*5+5];if(start===end)continue;
  yield {order,start,end,fine:c>=16384,steps:[1,2,3,4,5].map(g=>(counts[c*5+g]-start)*3)}
 }
}
function partition(){
 const list=[];
 for(const {order,start,end,fine,steps} of cellsOf(staticBatches)){
  const data=new Float32Array((end-start)*18);
  for(let i=start;i<end;i++){const t=order(i);data.set(t.a.subarray(t.j,t.j+18),(i-start)*18)}
  const b={data,pose:()=>I,fine,steps};bounds(b);list.push(b)
 }
 staticBatches.length=0;staticBatches.push(...list);
 for(const b of dynamicBatches)if(!b.figure)bounds(b)
}
// How many corners of a batch are worth drawing at this distance.
function drawCount(b,all){
 if(!b.steps)return all;
 const d=max(1,Math.hypot(b.mid[0]-cam.eye[0],b.mid[1]-cam.eye[1],b.mid[2]-cam.eye[2])-b.radius);
 const least=quality.lod*d/(cam.lens[1]*H*.5);
 let g=0;while(g<4&&slimness[g]>least)g++;
 return b.steps[g]
}
function nearby(b,m=I){
 if(!b.fine)return true;
 return cam.walk>.6&&len(sub(m===I?b.mid:transform(m,b.mid),cam.eye))-b.radius<quality.detail
}
function inFrame(b,m){
 if(!nearby(b,m))return false;
 const p=m===I?b.mid:transform(m,b.mid),r=b.radius,v=sub(p,cam.eye),z=dot(v,cam.ez);
 if(z+r<=.08)return false;
 const [fx,fy,ox,oy]=cam.lens;
 const x=dot(v,cam.ex)*fx+ox*z,y=dot(v,cam.ey)*fy+oy*z;
 if(abs(x)>z+r*sqrt(fx*fx+(1+abs(ox))**2)||abs(y)>z+r*sqrt(fy*fy+(1+abs(oy))**2))return false;
 // A static cell is axis-aligned. A plane can reject it only when its
 // nearest corner is outside the frustum. Compute four planes once per view.
 if(m===I){
   if(!cam.planes){
     cam.planes=[add(mul(cam.ex,fx),cam.ez,ox-1),add(mul(cam.ex,-fx),cam.ez,-ox-1),
                 add(mul(cam.ey,fy),cam.ez,oy-1),add(mul(cam.ey,-fy),cam.ez,-oy-1)];
     cam.horizon=sqrt(max(0,dot(cam.eye,cam.eye)-R*R))
   }
   const e=b.extent;
   for(const n of cam.planes)if(dot(v,n)>abs(n[0])*e[0]+abs(n[1])*e[1]+abs(n[2])*e[2]+.08)return false;
   // No point of a triangle lies higher than its highest vertex.
   // Use the two tangent distances with a margin for the faceted ground.
   return len(v)-r<cam.horizon+b.horizon+1
 }
 // Moving meshes have local bounds. Keep the conservative sphere test.
 const distance=len(cam.eye),a=sqrt(max(0,distance*distance-R*R)),h=len(p)+r;
 return len(v)-r < a+sqrt(max(0,h*h-R*R))+1
}
// Cells that can throw a shadow into the window of a shadow job.
function sunVisible(b,job){
 if(b.fine)return job.walk&&len(sub(b.mid,job.centre))-b.radius<quality.shadeDetail;
 if(!job.walk)return true;
 if(dot(b.mid,job.up)+b.radius<=8)return false;
 // Discard whole cells beyond the moving shadow map, including a small
 // margin for linear filtering. The cell sphere encloses every vertex.
 const bound=60/job.region[2]+b.radius+.15;
 return abs(dot(job.lx,b.mid)-job.region[0]*60)<bound&&abs(dot(job.ly,b.mid)-job.region[1]*60)<bound
}
