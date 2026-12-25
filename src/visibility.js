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
function partition(){
 // Near-field details use a second set of cells, above bit 14 of the key.
 const counts=new Int32Array(32768),cells=[];
 for(const b of staticBatches)for(let j=0;j<b.data.length;j+=18)counts[cellKey(b.data,j)+(b.fine?16384:0)]+=18;
 for(let i=0;i<counts.length;i++)if(counts[i])cells[i]={data:new Float32Array(counts[i]),at:0,pose:()=>I,fine:i>=16384};
 for(const b of staticBatches){
   let a=b.data;
   for(let j=0;j<a.length;j+=18){
     const cell=cells[cellKey(a,j)+(b.fine?16384:0)],out=cell.data,start=cell.at;
     for(let k=0;k<18;k++)out[start+k]=a[j+k];
     cell.at+=18
   }
   b.data=null
 }
 staticBatches.length=0;
 for(const b of cells)if(b){bounds(b);staticBatches.push(b)}
 for(const b of dynamicBatches)bounds(b)
}
function nearby(b){
 if(!b.fine)return true;
 return cam.walk>.6&&len(sub(b.mid,cam.eye))-b.radius<(phone?19:27)
}
function inFrame(b,m){
 if(!nearby(b))return false;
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
function sunVisible(b,lx,ly,region){
 if(b.fine&&(cam.walk<.98||len(sub(b.mid,mul(player.n,R)))-b.radius>(typeof soft!=='undefined'&&soft?6:13)))return false;
 if(cam.walk<.98)return true;
 if(dot(b.mid,player.n)+b.radius<=8)return false;
 // Discard whole cells beyond the moving shadow map, including a small
 // margin for linear filtering. The cell sphere encloses every vertex.
 const bound=60/region[2]+b.radius+.15;
 return abs(dot(lx,b.mid)-region[0]*60)<bound&&abs(dot(ly,b.mid)-region[1]*60)<bound
}
