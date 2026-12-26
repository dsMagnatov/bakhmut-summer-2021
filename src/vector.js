// Smooth drawing for walls and signs. Outlines are written as SVG paths,
// flattened once and cut into triangles, holes included.
const meshes={};
function traceRings(d,quality=1){
 const rings=[],num=d.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?|[a-zA-Z]/g)||[];
 let ring=null,x=0,y=0,cmd='',px=0,py=0,i=0;
 const next=()=>+num[i++],put=(a,b)=>{ring.push([a,b]);x=a;y=b};
 const curve=(a,b,c,e,u,v)=>{
  const X=x,Y=y,L=Math.hypot(a-x,b-y)+Math.hypot(c-a,e-b)+Math.hypot(u-c,v-e),n=max(2,min(14,Math.ceil(sqrt(L)*.62*quality)));
  for(let k=1;k<=n;k++){
   const t=k/n,s=1-t,A=s*s*s,B=3*s*s*t,C=3*s*t*t,D=t*t*t;
   ring.push([A*X+B*a+C*c+D*u,A*Y+B*b+C*e+D*v])
  }
  px=c;py=e;x=u;y=v
 };
 while(i<num.length){
  if(/[a-zA-Z]/.test(num[i]))cmd=num[i++];
  const rel=cmd===cmd.toLowerCase(),ox=rel?x:0,oy=rel?y:0;
  switch(cmd.toUpperCase()){
   case 'M':ring=[];rings.push(ring);put(ox+next(),oy+next());cmd=rel?'l':'L';px=x;py=y;break;
   case 'L':put(ox+next(),oy+next());px=x;py=y;break;
   case 'H':put(ox+next(),y);px=x;py=y;break;
   case 'V':put(x,oy+next());px=x;py=y;break;
   case 'C':{const a=[0,1,2,3,4,5].map(k=>next()+(k%2?oy:ox));curve(...a);break}
   case 'S':{const a=[0,1,2,3].map(k=>next()+(k%2?oy:ox));curve(2*x-px,2*y-py,...a);break}
   case 'Q':{const a=[0,1,2,3].map(k=>next()+(k%2?oy:ox)),X=x,Y=y;curve(X+(a[0]-X)*2/3,Y+(a[1]-Y)*2/3,a[2]+(a[0]-a[2])*2/3,a[3]+(a[1]-a[3])*2/3,a[2],a[3]);px=a[0];py=a[1];break}
   case 'T':{const X=x,Y=y,qx=2*x-px,qy=2*y-py,u=ox+next(),v=oy+next();curve(X+(qx-X)*2/3,Y+(qy-Y)*2/3,u+(qx-u)*2/3,v+(qy-v)*2/3,u,v);px=qx;py=qy;break}
   case 'Z':x=ring[0][0];y=ring[0][1];break;
   default:throw Error('Path '+cmd)
  }
 }
 return rings.map(r=>r.filter((p,k)=>{const q=r[(k+1)%r.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-4})).filter(r=>r.length>2||r.length===2)
}
const ringArea=r=>r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2;
const turn3=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const within=(p,a,b,c)=>turn3(a,b,p)>=0&&turn3(b,c,p)>=0&&turn3(c,a,p)>=0;
function insideRing(p,r){
 let c=false;
 for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;
 return c
}
// Join a hole to its outline with a bridge from its rightmost point.
function bridge(outer,hole){
 let h=0;for(let i=1;i<hole.length;i++)if(hole[i][0]>hole[h][0])h=i;
 const p=hole[h];let best=Infinity,at=-1,hit=null;
 for(let i=0;i<outer.length;i++){
  const a=outer[i],b=outer[(i+1)%outer.length];
  if((a[1]<=p[1])===(b[1]<=p[1]))continue;
  const x=a[0]+(p[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]);
  if(x>=p[0]-1e-9&&x<best){best=x;hit=[x,p[1]];at=a[0]>b[0]?i:(i+1)%outer.length}
 }
 if(at<0)return outer;
 let q=outer[at],flat=Infinity;
 const tri=turn3(p,hit,q)>0?[p,hit,q]:[p,q,hit];
 for(let i=0;i<outer.length;i++){
  const v=outer[i];
  if(v===outer[at]||v[0]<p[0]||!within(v,...tri))continue;
  const slope=abs(v[1]-p[1])/(v[0]-p[0]+1e-9);
  if(slope<flat){flat=slope;at=i}
 }
 return [...outer.slice(0,at+1),...hole.slice(h),...hole.slice(0,h+1),...outer.slice(at)]
}
function clipEars(ring,out){
 const v=ring.slice();let start=0;
 const same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
 while(v.length>3){
  const n=v.length;let cut=-1,spare=-1,least=Infinity;
  for(let k=0;k<n;k++){
   const j=(start+k)%n,a=v[(j+n-1)%n],b=v[j],c=v[(j+1)%n],s=turn3(a,b,c);
   // Points on a straight run and the tips of zero-width spurs go first.
   if(abs(s)<1e-7){cut=j;break}
   if(s<0)continue;
   let clear=true;
   for(let m=0;m<n&&clear;m++){
    const p=v[m];if(same(p,a)||same(p,b)||same(p,c)||!within(p,a,b,c))continue;
    // Only a corner that bends inwards can block an ear.
    if(turn3(v[(m+n-1)%n],p,v[(m+1)%n])<=1e-9)clear=false
   }
   if(clear){
    // A bridge visits its ends twice. The diagonal must leave each of them inside the outline.
    const inner=(o,at)=>{const f=v[(at+n-1)%n],g=v[at],h=v[(at+1)%n];return turn3(f,g,h)>=0?turn3(g,o,f)>=-1e-9&&turn3(g,h,o)>=-1e-9:!(turn3(g,o,h)>1e-9&&turn3(g,f,o)>1e-9)};
    if(inner(c,(j+n-1)%n)&&inner(a,(j+1)%n)){cut=j;break}
    if(spare<0)spare=j
   }
   if(s<least&&spare<0){least=s;spare=j}
  }
  if(cut<0)cut=spare<0?start%n:spare;
  const a=v[(cut+n-1)%n],b=v[cut],c=v[(cut+1)%n];
  if(turn3(a,b,c)>1e-7)out.push(a,b,c);
  v.splice(cut,1);start=(cut+1)%v.length
 }
 if(v.length===3&&turn3(...v)>1e-7)out.push(...v)
}
function triangulate(rings){
 const list=rings.filter(r=>r.length>2&&abs(ringArea(r))>1e-6),out=[];
 const depth=list.map((r,i)=>list.reduce((n,o,j)=>n+(i!==j&&insideRing(r[0],o)?1:0),0));
 list.forEach((r,i)=>{
  if(depth[i]%2)return;
  let ring=ringArea(r)>0?r:r.slice().reverse();
  const holes=list.filter((o,j)=>depth[j]===depth[i]+1&&insideRing(o[0],r)).map(o=>ringArea(o)<0?o:o.slice().reverse());
  holes.sort((a,b)=>max(...b.map(p=>p[0]))-max(...a.map(p=>p[0])));
  for(const h of holes)ring=bridge(ring,h);
  clipEars(ring,out)
 });
 return out
}
function pathMesh(d,quality=1){return meshes[d+quality]||(meshes[d+quality]=triangulate(traceRings(d,quality)))}
// Wall paint keeps its own drawing: the outline pass leaves it alone.
function paintFlag(c){const [r,g,b]=rgb(c);return [r+4,g,b]}
// A picture plane. x runs right and y runs down, in hundredths of a metre.
// Every new shape lies a hair in front of the last one.
function picture({x=0,y=0,z=0,scale=.01,step=.0005,flag=paintFlag}={}){
 let depth=z,m=[1,0,0,1,0,0];
 const to=(p,q)=>[x+(m[0]*p+m[2]*q+m[4])*scale,y-(m[1]*p+m[3]*q+m[5])*scale,depth];
 const emit=(c,t)=>{depth+=step;const k=flag(c);for(let i=0;i<t.length;i+=3)tri(to(...t[i]),to(...t[i+2]),to(...t[i+1]),k)};
 const art={
  fill(c,d){emit(c,pathMesh(d))},
  poly(c,...p){const r=[];for(let i=0;i<p.length;i+=2)r.push([p[i],p[i+1]]);emit(c,triangulate([r]))},
  rect(c,u,v,w,h){art.poly(c,u,v,u+w,v,u+w,v+h,u,v+h)},
  disk(c,u,v,r,s=r,a=0,n=0){
   const k=n||max(8,min(46,Math.round(4+sqrt(max(r,s))*2.9))),ring=[];
   for(let i=0;i<k;i++){const t=i*TAU/k,p=r*cos(t),q=s*sin(t);ring.push([u+p*cos(a)-q*sin(a),v+p*sin(a)+q*cos(a)])}
   emit(c,triangulate([ring]))
  },
  ring(c,u,v,r,w,n=28){
   const t=[];for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,p=(s,q)=>[u+s*cos(q),v+s*sin(q)];t.push(p(r-w/2,a),p(r+w/2,a),p(r+w/2,b),p(r-w/2,a),p(r+w/2,b),p(r-w/2,b))}
   emit(c,t)
  },
  // A brush stroke. Shape 0 keeps its width, 1 thins at both ends,
  // 2 thins towards the end, 3 swells like a comma.
  pen(c,w,d,shape=1){
   const all=[];
   for(const r of traceRings(d.replace(/[zZ]/g,''),1.1)){
    const n=r.length,L=[],R=[];
    for(let i=0;i<n;i++){
     const a=r[max(0,i-1)],b=r[min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=n>1?i/(n-1):0;
     const k=w/2*(shape===0?1:shape===1?max(.08,sin(PI*t)**.7):shape===2?max(.05,1-t*t):max(.05,sin(PI*min(1,t*1.02)**.62)));
     L.push([r[i][0]-(b[1]-a[1])/l*k,r[i][1]+(b[0]-a[0])/l*k]);R.push([r[i][0]+(b[1]-a[1])/l*k,r[i][1]-(b[0]-a[0])/l*k])
    }
    for(let i=1;i<n;i++)all.push(R[i-1],R[i],L[i],R[i-1],L[i],L[i-1])
   }
   emit(c,all)
  },
  text(c,face,str,u,v,h,{sx=1,gap=0,align=.5,room=0}={}){
   const tall=h;[h,sx]=fitText(face,str,h,sx,gap,room);v-=(tall-h)/2;
   const s=h/200,w=textWidth(face,str,gap)*s*sx;let q=u-w*align;
   const t=[];
   for(const ch of str){const g=glyph(face,ch);for(const p of g.mesh)t.push([q+p[0]*s*sx,v-p[1]*s]);q+=(g.advance+gap)*s*sx}
   // The letters are stored with y upwards, so their triangles turn over.
   for(let i=0;i<t.length;i+=3){const k=t[i+1];t[i+1]=t[i+2];t[i+2]=k}
   emit(c,t)
  },
  // Draw a group moved, turned and scaled. A negative scale mirrors it.
  put(u,v,a,k,fn,ky=abs(k)){
   const old=m,c=cos(a),s=sin(a),n=[c*k,s*k,-s*ky,c*ky,u,v];
   m=[old[0]*n[0]+old[2]*n[1],old[1]*n[0]+old[3]*n[1],old[0]*n[2]+old[2]*n[3],old[1]*n[2]+old[3]*n[3],old[0]*u+old[2]*v+old[4],old[1]*u+old[3]*v+old[5]];
   fn();m=old
  },
  get depth(){return depth}
 };
 return art
}
const glyphs={};
function glyph(face,ch){
 const key=face+ch;if(glyphs[key])return glyphs[key];
 const g=typefaces[face][ch]||(face!=='grot'&&typefaces.grot[ch]);
 if(!g)return glyphs[key]={advance:ch===' '?66:0,mesh:[],rings:[]};
 const rings=g[1].split(',').map(r=>{const n=r.split(' ').map(Number),p=[];for(let i=0;i<n.length;i+=2)p.push([n[i],n[i+1]]);return p});
 return glyphs[key]={advance:g[0],mesh:triangulate(rings),rings}
}
// Lettering that is wider than its board first gets a little narrower, then
// smaller. Gives the height and the stretch that fit into the room.
function fitText(face,str,h,sx,gap,room){
 const w=textWidth(face,str,gap)*h/200*sx;if(!room||w<=room)return [h,sx];
 const f=room/w,n=max(f,.9);return [h*f/n,sx*n]
}
function textWidth(face,str,gap=0){let w=-gap;for(const ch of str)w+=glyph(face,ch).advance+gap;return w}
