// Four oblique waves avoid a uniform dash period along horizontal and
// vertical edges. The GPU uses the same basis in its vertex shader.
const penAxes=[[9.27,12.61,-6.47],[-19.83,6.37,11.68],[16.82,25.31,36.14],[53.61,-43.69,31.27]];
function penLoad(a,b,c,d){
 const flick=sin(d),bend=sin(c+.46*flick);
 const pull=sin(a+.62*bend)+.68*sin(b)+.31*bend+.14*flick;
 return smooth((pull+1.04)/.68)*(.89+.11*bend)
}
// Project a world point onto the nib axes with the same pixel centres as
// the scan converter. Only pixels on visible static edges need these.
function penFrame({ex,ey,ez,eye,lens},w,h){
 return penAxes.map(axis=>{
   const x=dot(axis,ex)/lens[0],y=dot(axis,ey)/lens[1];
   return [dot(axis,eye),2*x/w,-2*y/h,dot(axis,ez)+x*(1/w-1-lens[2])+y*(1-1/h-lens[3])]
 })
}
function penAt(v,x,y,z){
 return v[0]+(v[1]*x+v[2]*y+v[3])*z
}
// Canvas fallback for devices with no WebGL 2. Uses the original geometry and camera.
// Inverse depth is affine across a projected triangle. Scan rows directly into RGBA.
function rasterizer(){
 const ctx=board.getContext('2d',{alpha:true});
 if(!ctx){document.querySelector('#unsupported').hidden=false;throw Error('Canvas unavailable')}
 let frame,rgba,depth,outlined,baseRGB,baseDepth,previous,proj=new Float64Array(12);
 const projected=new Float32Array(15);
 function size(){
  frame=ctx.createImageData(W,H);rgba=new Uint32Array(frame.data.buffer);
  outlined=new Uint32Array(W*H);depth=new Float32Array(W*H);baseRGB=new Uint32Array(W*H);baseDepth=new Float32Array(W*H);previous=null
 }
 function drawTriangle(x0,y0,w0,x1,y1,w1,x2,y2,w2,col){
  let top=max(0,Math.ceil(min(y0,y1,y2))),bottom=min(H-1,floor(max(y0,y1,y2)));
  if(top>bottom||max(x0,x1,x2)<0||min(x0,x1,x2)>=W)return;
  if(y0>y1){let t=y0;y0=y1;y1=t;t=x0;x0=x1;x1=t;t=w0;w0=w1;w1=t}
  if(y1>y2){let t=y1;y1=y2;y2=t;t=x1;x1=x2;x2=t;t=w1;w1=w2;w2=t}
  if(y0>y1){let t=y0;y0=y1;y1=t;t=x0;x0=x1;x1=t;t=w0;w0=w1;w1=t}
  const xa=x1-x0,xb=x2-x0,ya=y1-y0,yb=y2-y0,area=xa*yb-xb*ya;
  if(abs(area)<.11)return;
  const du=((w1-w0)*yb-(w2-w0)*ya)/area,dv=((w2-w0)*xa-(w1-w0)*xb)/area;
  const s0=xb/yb,s1=xa/(ya||1),s2=(x2-x1)/((y2-y1)||1);
  for(let y=top;y<=bottom;y++){
    const l=x0+(y-y0)*s0,r=y<y1?x0+(y-y0)*s1:x1+(y-y1)*s2;
    const start=max(0,Math.ceil(min(l,r))),end=min(W-1,floor(max(l,r)));
    let d=w0+du*(start-x0)+dv*(y-y0);
    for(let k=y*W+start,stop=y*W+end;k<=stop;k++,d+=du)if(d>depth[k]){depth[k]=d;rgba[k]=col}
  }
 }
 function cut(a,j,c){
  let n=0;
  for(let k=0;k<3;k++){
   let from=j+((k+2)%3)*6,to=j+k*6;
   const x=a[from],y=a[from+1],z=a[from+2],X=a[to],Y=a[to+1],Z=a[to+2];
   const d=x*proj[8]+y*proj[9]+z*proj[10]+proj[11],D=X*proj[8]+Y*proj[9]+Z*proj[10]+proj[11];
   if((d<.17)!==(D<.17)){
    const f=(.17-d)/(D-d);
    project(x+(X-x)*f,y+(Y-y)*f,z+(Z-z)*f,.17,n);n+=3
   }
   if(D>=.17){project(X,Y,Z,D,n);n+=3}
  }
  let p=projected;
  for(let i=3;i+5<n;i+=3)drawTriangle(p[0],p[1],p[2],p[i],p[i+1],p[i+2],p[i+3],p[i+4],p[i+5],c)
 }
 function project(x,y,z,d,n){
   projected[n]=(x*proj[0]+y*proj[1]+z*proj[2]+proj[3])/d;
   projected[n+1]=(x*proj[4]+y*proj[5]+z*proj[6]+proj[7])/d;projected[n+2]=1/d
 }
 function mesh(b){
   const m=b.figure?I:b.pose();if(!b.figure&&!inFrame(b,m))return;
   const {ex,ey,ez,eye,lens,sun}=cam;
   const origin=sub(m.slice(12,15),eye),a=b.data,u=proj;
   const r=add(mul(ex,lens[0]*W/2),ez,(1+lens[2])*W/2-.5),s=add(mul(ey,-lens[1]*H/2),ez,(1-lens[3])*H/2-.5);
   for(let i=0;i<4;i++){
    let p=i===3?origin:m.slice(i*4,i*4+3);
    u[i]=dot(r,p);u[4+i]=dot(s,p);u[8+i]=dot(ez,p)
   }
   const sx=dot(sun,m),sy=dot(sun,m.slice(4,7)),sz=dot(sun,m.slice(8,11));
   const bx=-dot(origin,m),by=-dot(origin,m.slice(4,7)),bz=-dot(origin,m.slice(8,11));
   for(let j=0,end=drawCount(b,a.length/6)*6;j<end;j+=18){
     const x=a[j],y=a[j+1],z=a[j+2],X=a[j+6],Y=a[j+7],Z=a[j+8],p=a[j+12],q=a[j+13],r=a[j+14];
     const d=u[8]*x+u[9]*y+u[10]*z+u[11],e=u[8]*X+u[9]*Y+u[10]*Z+u[11],f=u[8]*p+u[9]*q+u[10]*r+u[11];
     if(max(d,e,f)<=.17)continue;
     const x0=u[0]*x+u[1]*y+u[2]*z+u[3],x1=u[0]*X+u[1]*Y+u[2]*Z+u[3],x2=u[0]*p+u[1]*q+u[2]*r+u[3];
     if(max(x0,x1,x2)<0||(x0>W*d&&x1>W*e&&x2>W*f))continue;
     const y0=u[4]*x+u[5]*y+u[6]*z+u[7],y1=u[4]*X+u[5]*Y+u[6]*Z+u[7],y2=u[4]*p+u[5]*q+u[6]*r+u[7];
     if(max(y0,y1,y2)<0||(y0>H*d&&y1>H*e&&y2>H*f))continue;
     const nx=(Y-y)*(r-z)-(Z-z)*(q-y),ny=(Z-z)*(p-x)-(X-x)*(r-z),nz=(X-x)*(q-y)-(Y-y)*(p-x);
     const face=nx*(bx-x)+ny*(by-y)+nz*(bz-z);
     const l=(face<0?-1:1)*(nx*sx+ny*sy+nz*sz)/sqrt(nx*nx+ny*ny+nz*nz+1e-15);
     const pool=a[j+4]>3.9,crown=a[j+4]>1.9&&!pool,shine=a[j+3]>5.9,mural=a[j+3]>3.9&&!shine,glass=a[j+3]>1.9&&!mural&&!shine,k=glass?1:crown?((a[j+4]+a[j+10]+a[j+16])/3>2.5?.97:.68):l<-.03?.66:.94+.065*l;
     const red=min(255,(glass?a[j+3]-2:mural?a[j+3]-4:shine?a[j+3]-6:abs(a[j+3]))*250*k+5),green=min(255,(crown?.47+.44*a[j+3]:pool?a[j+4]-4:abs(a[j+4]))*247*k+10),blue=min(255,(a[j+5]>3.9?a[j+5]-4:a[j+5]>1.9?a[j+5]-2:abs(a[j+5]))*241*k+(l<-.03&&!crown&&!glass?26:12));
     const color=0xff000000|red|(green<<8)|(blue<<16);
     if(min(d,e,f)<.17)cut(a,j,color);
     else drawTriangle(x0/d,y0/d,1/d,x1/e,y1/e,1/e,x2/f,y2/f,1/f,color)
   }
 }
 function paint(){
   const signature=[...cam.eye,...cam.ez,...cam.ex,...cam.lens];
   if(!previous||signature.some((x,i)=>abs(x-previous[i])>.00001)){
     depth.fill(0);rgba.fill(0);for(const b of staticBatches)mesh(b);
     baseRGB.set(rgba);baseDepth.set(depth);previous=signature
   }else{rgba.set(baseRGB);depth.set(baseDepth)}
   for(const b of dynamicBatches)if(!b.owner||b.owner.shown){if(b.figure)softPerson(b);mesh(b)}
   // Keep the filtered colour separate from the depth and sky coverage.
   const [ax,ay,az,aw]=penFrame(cam,W,H);
   outlined.set(rgba);
   for(let y=1;y<H-1;y++)for(let i=y*W+1,end=i+W-2;i<end;i++){
     const d=depth[i];if(!d)continue;
     const cut=d*.974;
     if(depth[i+1]>=cut&&depth[i-1]>=cut&&depth[i+W]>=cut&&depth[i-W]>=cut)continue;
     const c=rgba[i],z=1/d;
     let pressure=.88;
     if(d===baseDepth[i]&&cam.walk>0&&z<25){
       const x=i-y*W;
       const load=penLoad(penAt(ax,x,y,z),penAt(ay,x,y,z),penAt(az,x,y,z),penAt(aw,x,y,z));
       pressure+=(load-pressure)*cam.walk*(1-smooth((z-10)/15));
       if(!(depth[i+1]&&depth[i-1]&&depth[i+W]&&depth[i-W]))pressure=.22+.78*pressure
     }
     const ink=.86*smooth(pressure);
     const r=c&255,g=(c>>>8)&255,b=(c>>>16)&255;
     outlined[i]=0xff000000|(r-max(0,r-27)*ink)|((g-max(0,g-32)*ink)<<8)|((b-max(0,b-40)*ink)<<16)
   }
   const a=outlined,rb=0xff00ff,g=0xff00;
   for(let y=1;y<H-1;y++)for(let i=y*W+1,end=i+W-2;i<end;i++){
     const c=a[i],l=a[i-1],r=a[i+1],u=a[i-W],v=a[i+W];
     if(l===c&&r===c&&u===c&&v===c)continue;
     if(!(c&&l&&r&&u&&v)){
       const n=+!!l + !!r + !!u + !!v;
       rgba[i]=((c||l||r||u||v)&0xffffff)|((c?191+16*n:16*n)<<24);
       continue
     }
     const redBlue=(12*(c&rb)+(l&rb)+(r&rb)+(u&rb)+(v&rb))>>>4;
     const green=(12*(c&g)+(l&g)+(r&g)+(u&g)+(v&g))>>>4;
     rgba[i]=0xff000000|(redBlue&rb)|(green&g)
   }
   ctx.putImageData(frame,0,0)
 }
 return {size,paint}
}
