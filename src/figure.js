// People are tailored, not assembled. A body, a garment or a head of hair is
// one smooth volume built from a few soft shapes. It is turned into a single
// skin and bends with the skeleton, so there are no loose joints to show.
const tailor=(()=>{
 const names=['waist','chest','head','upper-1','fore-1','hand-1','upper1','fore1','hand1','thigh-1','calf-1','shoe-1','thigh1','calf1','shoe1','bag','tail'];
 const size={upper:.315,fore:.258,palm:.073,shoulder:.424,head:.556,crown:1.1,hip:.98,thigh:.455,shin:.437,ankle:.092,spread:.56};
 const M={skin:0,hair:1,top:2,accent:3,under:4,bottom:5,shoe:6,bag:7,hat:8,dark:9,face:10,beard:11};
 // The pose in which everything is cut. Arms hang a little away from the body.
 function rest(sw){
  const j={},on=(n,p,...a)=>j[n]=p?combined(p,local(...a)):local(...a);
  on('waist',null,0,size.hip,0);on('chest',null,0,1.015,.004);on('head',j.chest,0,size.head,-.012);
  on('bag',j.chest,.075,.1,.172,-.08,.12,-.14);on('tail',j.head,0,.2,.14);
  for(const s of [-1,1]){
   on('upper'+s,j.chest,s*sw,size.shoulder,.004,0,0,s*size.spread);on('fore'+s,j['upper'+s],0,-size.upper,0,.3);on('hand'+s,j['fore'+s],0,-size.fore,0,-.08);
   on('thigh'+s,null,s*.1,size.hip,0,0,0,s*.15);on('calf'+s,j['thigh'+s],0,-size.thigh,0);const a=transform(j['calf'+s],[0,-size.shin,0]);on('shoe'+s,null,a[0],a[1],a[2],0,-s*.07)
  }
  return j
 }
 const inverse=m=>{const x=m.slice(0,3),y=m.slice(4,7),z=m.slice(8,11),p=m.slice(12,15);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,p),-dot(y,p),-dot(z,p),1]};
 // Rounded cut: a hem keeps its thickness and stays even on a coarse grid.
 const carve=(a,b,k=.02)=>-melt(-a,-b,k);
 const melt=(a,b,k)=>{if(k<=0)return a<b?a:b;const h=k-abs(a-b);return (a<b?a:b)-(h>0?h*h/(4*k):0)};
 // Soft shapes. Each belongs to a bone and measures the distance to itself.
 function shapes(j){
  const back={};for(const n of names)back[n]=inverse(j[n]);
  const seat=(bone,f)=>{const m=back[bone];return (x,y,z)=>f(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14])};
  return {
   cone:(bone,a,b,r,q=r,wide=1,deep=1,k=.02)=>{
    const ax=a[0]/wide,ay=a[1],az=a[2]/deep,vx=b[0]/wide-ax,vy=b[1]-ay,vz=b[2]/deep-az,vv=vx*vx+vy*vy+vz*vz||1e-9,low=min(1,wide,deep);
    return {bone,k,f:seat(bone,(x,y,z)=>{x=x/wide-ax;y-=ay;z=z/deep-az;const t=clamp((x*vx+y*vy+z*vz)/vv);x-=vx*t;y-=vy*t;z-=vz*t;return (sqrt(x*x+y*y+z*z)-r-(q-r)*t)*low})}
   },
   ball:(bone,c,r,k=.02)=>{
    const [cx,cy,cz]=c,[a,b,d]=r,A=1/(a*a),B=1/(b*b),D=1/(d*d);
    return {bone,k,f:seat(bone,(x,y,z)=>{x-=cx;y-=cy;z-=cz;const u=sqrt(x*x*A+y*y*B+z*z*D),v=sqrt(x*x*A*A+y*y*B*B+z*z*D*D);return v<1e-6?-min(a,b,d):u*(u-1)/v})}
   },
   // Rows of [height, half width, half depth, offset], in the space of the bone.
   loft:(bone,rows,k=.02)=>{
    const y0=rows[0][0],y1=rows[rows.length-1][0],n=64,T=[];
    for(let i=0;i<=n;i++){
     const y=y0+(y1-y0)*i/n;let q=1;while(q<rows.length-1&&rows[q][0]<y)q++;
     const a=rows[q-1],b=rows[q],p=rows[max(0,q-2)],e=rows[min(rows.length-1,q+1)],t=(y-a[0])/(b[0]-a[0]);
     T.push([1,2,3].map(c=>{const g=(b[c]||0)-(a[c]||0),h=q>1?((b[c]||0)-(p[c]||0))/(b[0]-p[0])*(b[0]-a[0]):g,o=q<rows.length-1?((e[c]||0)-(a[c]||0))/(e[0]-a[0])*(b[0]-a[0]):g;return (a[c]||0)+t*(h+t*(3*g-2*h-o+t*(h+o-2*g)))}))
    }
    return {bone,k,f:seat(bone,(x,y,z)=>{
     const u=clamp((y-y0)/(y1-y0))*n,i=min(n-1,floor(u)),f=u-i,a=T[i],b=T[i+1],w=a[0]+(b[0]-a[0])*f,d=a[1]+(b[1]-a[1])*f,o=a[2]+(b[2]-a[2])*f;
     const X=x/w,Z=(z-o)/d,r=(sqrt(X*X+Z*Z)-1)*min(w,d),e=max(y0-y,y-y1);return e>0?r>0?sqrt(r*r+e*e):e:max(r,e)})}
   },
   box:(bone,c,h,r,k=.01)=>({bone,k,f:seat(bone,(x,y,z)=>{const a=abs(x-c[0])-h[0]+r,b=abs(y-c[1])-h[1]+r,d=abs(z-c[2])-h[2]+r;return Math.hypot(max(a,0),max(b,0),max(d,0))+min(0,max(a,b,d))-r})}),
   ring:(bone,c,q,r,k=0)=>({bone,k,f:seat(bone,(x,y,z)=>{const a=Math.hypot(x-c[0],y-c[1])-q,b=z-c[2];return Math.hypot(a,b)-r})}),
   place:seat
  }
 }
 // The skin of a volume: one point in every cell that the surface crosses,
 // then pulled exactly onto the surface.
 function* skinOf(piece,out){
  const {parts,cut,mat,step:h,box,soft=.016,weigh}=piece,form=parts.filter(p=>!p.lead);
  const field=(x,y,z)=>{let d=9;for(let i=0;i<form.length;i++)d=melt(d,form[i].f(x,y,z),form[i].k);return cut?cut(x,y,z,d):d};
  const [x0,y0,z0]=box,nx=Math.ceil((box[3]-x0)/h)+1,ny=Math.ceil((box[4]-y0)/h)+1,nz=Math.ceil((box[5]-z0)/h)+1;
  const G=new Float32Array(nx*ny*nz),at=(i,j,k)=>(k*ny+j)*nx+i,B=4,reach=h*B*.95+.016;
  for(let k=0;k<nz;k+=B){yield;for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
   const d=field(x0+(i+1.5)*h,y0+(j+1.5)*h,z0+(k+1.5)*h),K=min(nz,k+B),J=min(ny,j+B),I0=min(nx,i+B),far=abs(d)>reach;
   for(let c=k;c<K;c++)for(let b=j;b<J;b++)for(let a=i;a<I0;a++)G[at(a,b,c)]=far?d:field(x0+a*h,y0+b*h,z0+c*h)
  }}
  const cell=new Int32Array(nx*ny*nz).fill(-1),first=out.p.length/3;
  const grad=(x,y,z,e=.0035)=>{const a=field(x+e,y-e,z-e),b=field(x-e,y-e,z+e),c=field(x-e,y+e,z-e),d=field(x+e,y+e,z+e),g=[a-b-c+d,-a-b+c+d,-a+b-c+d],l=Math.hypot(...g)||1;return [g[0]/l,g[1]/l,g[2]/l,l/(4*e)]};
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],V=new Float32Array(8);
  for(let k=0;k<nz-1;k++){if(k%3===0)yield;for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
   let inside=0;for(let c=0;c<8;c++){V[c]=G[at(i+(c&1),j+(c>>1&1),k+(c>>2))];if(V[c]<0)inside++}
   if(!inside||inside===8)continue;
   let X=0,Y=0,Z=0,n=0;
   for(const [a,b] of E){if(V[a]<0===V[b]<0)continue;const t=V[a]/(V[a]-V[b]);X+=(a&1)+((b&1)-(a&1))*t;Y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;Z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
   let p=[x0+(i+X/n)*h,y0+(j+Y/n)*h,z0+(k+Z/n)*h];
   for(let q=0;q<(h>.024?1:2);q++){const g=grad(...p),d=clamp(field(...p)/max(.35,g[3]),-h*.7,h*.7);p=[p[0]-g[0]*d,p[1]-g[1]*d,p[2]-g[2]*d]}
   cell[at(i,j,k)]=out.p.length/3;const g=grad(...p,h*.5);
   out.p.push(...p);out.n.push(g[0],g[1],g[2]);out.m.push(mat);
   // Every shape pulls the points close to it. Near a joint two of them share.
   const pull=weigh?new Map(weigh(...p)):new Map(),ds=weigh?[]:parts.map(s=>s.f(...p)),low=min(...ds);
   if(!weigh)parts.forEach((s,q)=>{const w=Math.exp((low-ds[q])/soft)*(s.pull||1);if(w>.004)pull.set(s.bone,(pull.get(s.bone)||0)+w)});
   const best=[...pull].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=best.reduce((a,b)=>a+b[1],0);
   for(let q=0;q<4;q++){out.b.push(best[q]?names.indexOf(best[q][0]):0);out.w.push(best[q]?best[q][1]/sum:0)}
  }}
  const quadOf=(a,b,c,d,flip)=>{if(min(a,b,c,d)<0)return;if(flip)out.i.push(a,c,b,a,d,c);else out.i.push(a,b,c,a,c,d)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
   const v=G[at(i,j,k)]<0;
   if(v!==G[at(i+1,j,k)]<0)quadOf(cell[at(i,j-1,k-1)],cell[at(i,j,k-1)],cell[at(i,j,k)],cell[at(i,j-1,k)],!v);
   if(v!==G[at(i,j+1,k)]<0)quadOf(cell[at(i-1,j,k-1)],cell[at(i-1,j,k)],cell[at(i,j,k)],cell[at(i,j,k-1)],!v);
   if(v!==G[at(i,j,k+1)]<0)quadOf(cell[at(i-1,j-1,k)],cell[at(i,j-1,k)],cell[at(i,j,k)],cell[at(i-1,j,k)],!v)
  }
  return out.p.length/3-first
 }
 return {names,size,M,rest,inverse,shapes,skinOf,melt,carve}
})();
// The wardrobe. Lengths are in body units: a person is about 1.95 tall.
const looks={
 skin:['f6d3bd','efbd9b','e3a57f','cf8a63','a9694a','7c4a35'],
 hair:['2b2628','4a3029','74462f','a8683a','d9a65a','efd9a4','b5492f','8d8f93','e9e6df','3f7f8c','c85f7a'],
 cloth:['f6b52e','e2563f','f4f0e4','2f353b','2f6f96','8fbdd0','4f8f63','a9c26a','e58aa0','7a5a9a','b98a5c','5c6b70'],
 lower:['2f4d6b','6d8fa6','2f353b','8a7a5c','c9b48c','5a6b4c','8c4a45','f0ebdd','d56a4c','5d5470'],
 shoe:['f4f0e4','2f353b','d8483c','8a5a3c','3f7f8c','f2b437'],
 bag:['d8452f','2f6f96','4f6a4c','8a5a3c','f2b437','2f353b','ece5d3'],
 eyes:['3a2a26','5a3d2a','3f6a4d','3d6f93','6a7278']
};
const wardrobe={
 build:['slim','even','broad'],
 style:['quiff','mop','curly','buzz','bob','long','bun','tail','braid','bald'],
 beard:['none','stubble','moustache','beard'],
 face:['plain','freckles','blush'],
 glasses:['none','round','square','sun'],
 hat:['none','cap','straw','beanie','phones'],
 top:['tee','stripes','print','shirt','hoodie','embroidered','check'],
 legs:['jeans','wide','shorts','skirt'],
 boots:['sneakers','boots'],
 carry:['satchel','backpack','none']
};
// The neighbours are dressed over this plain figure.
const plainHero={build:1,style:0,beard:0,face:0,glasses:0,hat:0,top:3,legs:0,boots:0,carry:0,skin:1,hair:1,eyes:0,upper:0,accent:2,lower:0,shoe:0,bag:0,cap:4};
// The hero at the first visit: fair curls, dark glasses, purple headphones, a
// sunflower on a blue T-shirt, wide terracotta trousers and the mail bag.
const mainHero={build:1,style:2,beard:0,face:0,glasses:3,hat:4,top:2,legs:1,boots:0,carry:0,skin:0,hair:5,eyes:0,upper:5,accent:0,lower:8,shoe:4,bag:5,cap:9};
const shouldersOf=spec=>.158*(.35+.65*[.93,1,1.12][spec.build]);
// The head is drawn as a profile. For every height above the chin: half the
// width, the front line (forehead, eyes, lips, chin) and the back of the skull.
const headLine=[[-.0055,.037,-.1085,-.004],[.0015,.0455,-.1122,.01],[.012,.056,-.1128,.027],[.03,.07,-.1118,.045],[.05,.083,-.1125,.066],[.07,.094,-.111,.084],[.09,.1015,-.1085,.101],[.11,.107,-.1055,.117],[.13,.1115,-.1045,.128],[.15,.1145,-.107,.135],[.172,.1165,-.1105,.14],[.202,.118,-.1105,.142],[.237,.114,-.102,.137],[.266,.1,-.081,.119],[.29,.076,-.047,.088],[.306,.045,-.01,.052]];
function skull(S,grow=0,top=9,k=.012){return S.loft('head',headLine.filter(q=>q[0]<=top).map(([y,w,f,b])=>[y-(y<0?grow:0)+(y>.3?grow:0),w+grow,(b-f)/2+grow,(f+b)/2]),k)}
// The work can pause after every piece, so that a neighbour who comes into view
// is dressed over several frames.
function tailored(spec,grain){
 const work=tailoring(spec,grain);for(;;){const r=work.next();if(r.done)return r.value}
}
function* tailoring(spec,grain=1.45){
 const kind=k=>wardrobe[k][spec[k]],wide=[.93,1,1.12][spec.build],sw=shouldersOf(spec),{M,size}=tailor,j=tailor.rest(sw),S=tailor.shapes(j);
 const hx=j.head[12],hy=j.head[13],hz=j.head[14],cy=j.chest[13],list=[],sides=[-1,1];
 const {carve}=tailor,clip=(part,g,k)=>({...part,f:(x,y,z)=>carve(part.f(x,y,z),g(x,y,z),k)}),lead=part=>({...part,lead:true});
 const along=(bone)=>S.place(bone,(x,y,z)=>-y);
 const span=(bones,pad)=>{const p=bones.map(([b,q])=>transform(j[b],q));return [0,1,2].map(k=>min(...p.map(v=>v[k]))-pad).concat([0,1,2].map(k=>max(...p.map(v=>v[k]))+pad))};
 const add=(mat,step,box,parts,cut,soft,weigh)=>list.push({weigh,mat,step:step<0?-step:step*(step<.01?min(1,grain):grain),box,parts,cut,soft});
 const headBox=(r,low=-.06,high=.42)=>[-r,hy+low,-.2,r,hy+high,.24];
 const top=kind('top'),legs=kind('legs'),hat=kind('hat'),style=kind('style'),beard=kind('beard'),long=top==='hoodie'||top==='embroidered',open=top==='shirt'||top==='check';

 // Head, neck and ears.
 // The mouth stands forward, the nose is a solid wedge only a little ahead of
 // the lip, and the chin falls back from the lips to a clear corner.
 const nose=[[.0715,.0105,-.1135],[.077,.0122,-.1225],[.084,.0122,-.1305],[.0915,.0104,-.1345],[.1,.0088,-.1292],[.11,.0074,-.1215],[.12,.0062,-.1142],[.132,.005,-.107],[.146,.0042,-.103]].map(([y,w,f])=>[y,w,(-.09-f)/2,(-.09+f)/2]);
 const head=()=>[skull(S),S.ball('head',[0,.049,-.0885],[.036,.031,.0295],.022),S.loft('head',nose,.0045),
  S.ball('head',[0,.0597,-.1172],[.02,.0078,.0118],.004),S.ball('head',[0,.0362,-.1137],[.018,.0082,.0116],.004),
  ...sides.map(s=>S.ball('head',[s*(style==='mop'?.128:.114),.102,.042],[.0135,.031,.0205],.007)),
  S.cone('head',[0,-.05,.034],[0,.075,.036],.0455,.05,1,1,.012),S.cone('chest',[0,.41,.014],[0,.52,.026],.07,.0465,1,1,.03),S.ball('chest',[0,.4,.004],[.115,.052,.066],.04)];
 add(M.skin,grain>2.6?-.018:grain>1.9?-.0142:grain>1.6?-.0118:-.0098,[-.15,cy+.33,-.18,.15,hy+.33,.17],head());
 // The middle of the face again, in stitches half as long.
 add(M.face,grain>2.6?-.011:grain>1.6?-.0056:-.0044,[-.056,hy-.018,hz-.146,.056,hy+.164,hz-.056],head().slice(0,5));
 // Bare arms with a simple mitten of a hand.
 for(const s of sides){
  const from=long?[['fore'+s,[0,-.16,0]]]:[['upper'+s,[0,-.1,0]]];
  add(M.skin,.0125,span([...from,['fore'+s,[0,0,0]],['fore'+s,[0,-.25,0]],['hand'+s,[0,-.13,-.02]]].slice(long?0:0),.062),[
   ...(long?[]:[S.cone('upper'+s,[0,-.06,0],[0,-size.upper,0],.047,.037)]),S.cone('fore'+s,[0,0,0],[0,-size.fore,0],.037,.0255),
   // A pirate has a hook instead, which comes with his other things.
   ...(spec.hook===s?[]:[S.ball('hand'+s,[0,-.052,-.002],[.021,.05,.036],.03),S.cone('hand'+s,[0,-.08,-.006],[0,-.128,-.016],.018,.011,1,1.75),S.cone('hand'+s,[-s*.004,-.022,-.026],[-s*.008,-.068,-.05],.0135,.009,1,1,.012)])]);
 }
 // Upper garment: the shoulders fall from the neck straight into the sleeves.
 const sleeve=long?.215:.2,torso=(grow,hem,arms=true)=>[
  S.loft('chest',[[hem-.05,.173,.128,.004],[-.02,.166,.121,.004],[.07,.151,.112],[.2,.16,.12,-.004],[.3,.165,.122,-.003],[.365,.152,.111],[.42,.12,.092],[.49,.07,.062,.006]].map(([y,w,d,z])=>[y,w*wide+grow,d*(.4+.6*wide)+grow,z]),.03),
  ...sides.map(s=>S.cone('chest',[s*.036,.452,.006],[s*(sw-.014),.404,.004],.046+grow,.056+grow,1,1,.06)),
  ...(arms?sides.map(s=>S.cone('upper'+s,[0,-.006,0],[0,-.21,0],.056+grow,.082+grow,1,1.05,.06)):[]),
  lead(S.loft('waist',[[-.09,.16,.12],[.03,.16,.12]]))];
 const collar=S.place('chest',(x,y,z)=>sqrt((x/.074)**2+((y-.505)/.06)**2+((z+.018)/.074)**2)*.06-.06);
 const body=span([['chest',[-sw-.2,-.26,-.19]],['chest',[sw+.2,.58,.19]]],.01);
 if(open){
  // An open shirt over a plain one: a real gap with a real edge.
  add(M.under,.021,[-.22,cy-.2,-.19,.22,cy+.56,.18],torso(.001,-.09,false));
  add(M.top,.0185,body,torso(.013,-.11),null,.026);
  // The turned-down collar: two pointed wings on the shirt and a stand.
  add(M.accent,.015,[-.18,cy+.27,-.19,.18,cy+.58,.15],torso(.021,-.1).slice(0,5))
 }else add(M.top,.0185,body,[...torso(long?.012:0,top==='embroidered'?-.13:-.085),...(top==='hoodie'?[S.cone('chest',[-.075,.452,.075],[.075,.452,.075],.05,.05,1,1,.03),S.ball('chest',[0,.41,.112],[.1,.085,.05],.03),...sides.map(s=>S.cone('chest',[s*.085,.462,.04],[s*.05,.44,-.075],.033,.026,1,1,.03))]:[])],null,.026);
 if(long)for(const s of sides)add(M.top,.0165,span([['upper'+s,[0,-.12,0]],['fore'+s,[0,0,0]],['fore'+s,[0,-.24,0]]],.095),[
  S.cone('upper'+s,[0,-.18,0],[0,-size.upper,0],.079,top==='hoodie'?.068:.072),S.cone('fore'+s,[0,0,0],[0,-.19,0],top==='hoodie'?.066:.07,top==='hoodie'?.058:.068),S.cone('fore'+s,[0,-.215,0],[0,-.235,0],.039,.037,1,1,.03)],
  (x,y,z,d)=>carve(d,.165-along('upper'+s)(x,y,z)));
 // Lower garment.
 const waist=S.loft('waist',[[-.12,.142,.11,.006],[-.06,.153,.114,.006],[.0,.146,.106,.004],[.035,.142,.1,.002]].map(([y,w,d,z])=>[y,w*(.3+.7*wide),d*(.4+.6*wide),z]),.045);
 if(legs==='skirt')add(M.bottom,.019,[-.3,.5,-.27,.3,1.07,.27],[S.loft('waist',[[-.43,.235,.2],[-.3,.212,.178],[-.15,.176,.146],[0,.15,.113],[.07,.142,.104]].map(([y,w,d])=>[y,w*wide,d*wide]),.03)],null,0,
  // The hem goes with the thighs, each side with its own leg.
  (x,y)=>{const t=smooth((.95-y)/.17),r=smooth(x/.17+.5);return [['waist',1-t+1e-4],['thigh1',t*r],['thigh-1',t*(1-r)]].filter(q=>q[1]>.003)});
 else{
  const [a,b,c,end]={jeans:[.084,.067,.065,.375],wide:[.09,.088,.1,.385],shorts:[.088,.094,.096,-.03]}[legs],k=.55+.45*wide;
  add(M.bottom,.0185,[legs==='wide'?-.41:-.34,legs==='shorts'?.38:.02,-.2,legs==='wide'?.41:.34,1.07,.2],[waist,...sides.flatMap(s=>[
   S.cone('thigh'+s,[-s*.02,-.09,.004],[0,-size.thigh,0],a*k,b*k,1,1,.03),...(end>0?[S.cone('calf'+s,[0,0,0],[0,-.4,.004],b*k,c*k,1,1,.02)]:[]),...(end<0?[S.cone('calf'+s,[0,0,0],[0,-.06,0],b*k,c*k,1,1,.02)]:[])]),{...lead(S.ball('waist',[0,-.13,0],[.05,.05,.06])),pull:1.5}],null,.024)
 }
 if(legs==='shorts'||legs==='skirt')for(const s of sides)add(M.skin,.0145,span([['thigh'+s,[0,-.36,0]],['calf'+s,[0,-.42,0]]],.075),[
  S.cone('thigh'+s,[0,-.38,0],[0,-size.thigh,0],.056,.05),S.cone('calf'+s,[0,0,0],[0,-.16,.014],.05,.052),S.cone('calf'+s,[0,-.16,.014],[0,-size.shin,0],.052,.034)]);
 // Shoes with a thick sole.
 for(const s of sides){
  const high=kind('boots')==='boots',b='shoe'+s;
  add(M.shoe,.0135,span([[b,[-.03,-.09,-.17]],[b,[.03,high?.12:.04,.07]]],.045),[S.box(b,[0,-.072,-.052],[.052,.02,.14],.019,.012),S.ball(b,[0,-.045,-.108],[.05,.045,.078],.03),S.ball(b,[0,-.034,.008],[.047,.06,.066],.03),
   S.cone(b,[0,-.02,.008],[0,high?.115:.034,.01],.045,high?.052:.046,1,1,.03),...(high?[{...lead(S.cone('calf'+s,[0,-.3,0],[0,-.4,0],.06))}]:[])],S.place(b,(x,y)=>y-(high?.12:.04))&&((x,y,z,d)=>max(d,y-(high?.21:.13))))
 }
 // Hair is one volume with a window for the face.
 const Q=f=>(x,y,z,d)=>f(x-hx,y-hy,z-hz,d),bare=hat==='cap'||hat==='straw'||hat==='beanie';
 const hairy=(parts,box=headBox(.21),soft)=>add(M.hair,.0145,box,parts,bare?Q((x,y,z,d)=>carve(d,y-.23)):null,soft);
 const shell=(thick,k=.03)=>skull(S,thick,9,k);
 if(style==='mop')hairy([shell(.024),S.ball('head',[0,.2,.02],[.146,.142,.156],.04),S.ball('head',[0,.09,.06],[.134,.09,.108],.05)]);
 if(style==='bob')hairy([shell(.024),S.ball('head',[0,.2,.02],[.147,.142,.156],.04),S.loft('head',[[-.05,.128,.092,.045],[.03,.148,.122,.036],[.15,.147,.143,.022]],.05)]);
 if(style==='long')hairy([shell(.022),S.ball('head',[0,.2,.02],[.144,.14,.154],.04),S.loft('head',[[-.02,.13,.092,.045],[.06,.145,.12,.034],[.15,.145,.14,.022]],.05),S.loft('head',[[-.33,.09,.035,.12],[-.2,.128,.05,.115],[-.02,.135,.075,.07],[.08,.13,.09,.05]],.05),{...lead(S.ball('chest',[0,.3,.12],[.14,.1,.06])),pull:.9}],[-.2,hy-.4,-.2,.2,hy+.38,.24],.04);
 if(style==='curly'){
  const save=seed;seed=4021;const b=[shell(.018)];
  for(let i=0;i<34;i++){const a=i*2.4,h=1-1.25*i/34,r=sqrt(max(0,1-h*h));b.push(S.ball('head',[.142*r*cos(a),.195+.142*h,.024+.142*r*sin(a)],[1,1,1].map(()=>rand(.036,.05)),.012))}
  seed=save;hairy(b,headBox(.23,-.02,.45))
 }
 // Swept up and to one side, in three overlapping locks.
 if(style==='quiff')hairy([shell(.0125),S.ball('head',[0,.245,.02],[.121,.092,.128],.04),
  S.cone('head',[-.075,.25,-.085],[.07,.312,-.1],.045,.03,1,1,.025),S.cone('head',[-.07,.285,-.035],[.095,.318,-.05],.046,.024,1,1,.02),S.cone('head',[-.05,.29,.035],[.1,.3,.02],.046,.022,1,1,.02),S.cone('head',[.06,.31,-.1],[.126,.268,-.108],.026,.007,1,1,.02),S.cone('head',[.08,.312,-.045],[.146,.285,-.05],.022,.006,1,1,.02)],headBox(.2,-.04,.46));
 if(style==='buzz')hairy([shell(.0085)],headBox(.17));
 const tied=[shell(.0145)];
 if(style==='bun')hairy([...tied,S.ball('head',[0,.312,.118],[.06,.057,.058],.01)],headBox(.18,-.04,.46));
 if(style==='tail')hairy([...tied,S.cone('tail',[0,.045,-.01],[0,.045,.026],.026,.021,1,1,.006),S.cone('tail',[0,.045,.03],[0,-.065,.058],.026,.045,1,1,.024),S.cone('tail',[0,-.065,.058],[0,-.24,.03],.045,.01,1,1,.03)],[-.18,hy-.16,-.17,.18,hy+.38,.33],.02);
 if(style==='braid')hairy([...tied,...[0,1,2,3,4,5].map(i=>S.ball('tail',[.012*(i%2?1:-1),-.05-.056*i,.042+.01*sin(i)-.004*i],[.041-.0035*i,.04,.038-.003*i],.01))],[-.18,hy-.24,-.17,.18,hy+.38,.24],.02);
 if(beard==='beard')add(M.beard,.0105,[-.14,hy-.05,-.18,.14,hy+.17,.12],[skull(S,.0105,.17,.02),S.ball('head',[0,.0,-.082],[.046,.026,.036],.03)]);
 if(beard==='moustache')add(M.beard,grain>2?-.0075:-.005,[-.07,hy+.03,-.165,.07,hy+.1,-.07],sides.map(s=>S.cone('head',[s*.005,.0685,-.1215],[s*.041,.0575,-.1055],.0095,.0045,1,1,.006)));
 // Hats, glasses and headphones.
 if(hat==='cap'){
  add(M.hat,.0145,[-.2,hy+.09,-.21,.2,hy+.39,.24],[skull(S,.029,9,.02),S.ball('head',[0,.212,.013],[.15,.131,.159],.05),S.ball('head',[0,.345,.016],[.014,.01,.014],.004)],Q((x,y,z,d)=>carve(d,.13-y)));
  add(M.accent,.009,[-.14,hy+.1,-.3,.14,hy+.24,-.04],[S.ball('head',[0,.19,-.13],[.118,.5,.14],.004)],Q((x,y,z,d)=>carve(carve(d,abs(y-.187-.28*(z+.13)+1.1*x*x)-.0095,.006),z+.1,.006)))
 }
 if(hat==='beanie')add(M.hat,.0135,[-.2,hy+.07,-.21,.2,hy+.42,.24],[skull(S,.029,9,.02),S.ball('head',[0,.218,.013],[.151,.137,.16],.05),S.loft('head',[[.1,.156,.166,.012],[.19,.16,.171,.012],[.214,.156,.167,.012]],.012)],Q((x,y,z,d)=>carve(d,.11-y,.012)));
 if(hat==='straw')add(M.hat,.0125,[-.33,hy+.12,-.33,.33,hy+.4,.35],[S.loft('head',[[.19,.153,.166,.012],[.28,.143,.154,.012],[.335,.122,.13,.012]],.02),clip(S.ball('head',[0,.2,.014],[.29,.09,.3],.02),S.place('head',(x,y,z)=>abs(y-.2+.35*(x*x-z*z))-.0125),.012)]);
 if(hat==='phones')add(M.hat,.0095,[-.21,hy+.02,-.05,.21,hy+.4,.13],[clip(S.ring('head',[0,.17,.04],.165,.0115),S.place('head',(x,y)=>.13-y)),...sides.map(s=>S.ball('head',[s*.137,.104,.042],[.028,.049,.044],.01))]);
 const glasses=kind('glasses');
 if(glasses!=='none'){
  const wire=(a,b,w=.0036)=>S.cone('head',a,b,w,w,1,1,.001),frame=[[-.031,.146],[.031,.146],[.027,.104],[-.027,.104]];
  const eye=s=>glasses==='round'?[S.ring('head',[s*.05,.124,-.1305],.033,.0036)]:glasses==='square'?frame.map((q,i)=>{const e=frame[(i+1)%4];return wire([s*(.052+q[0]),q[1],-.1305],[s*(.052+e[0]),e[1],-.1305])}):[S.box('head',[s*.051,.126,-.1305],[.035,.024,.007],.012,.001)];
  add(M.dark,.0055,[-.15,hy+.075,-.16,.15,hy+.17,.03],[...sides.flatMap(eye),wire([-.02,.131,-.1325],[.02,.131,-.1325]),...sides.map(s=>wire([s*.083,.137,-.1275],[s*.122,.135,.03]))])
 }
 // Watch, bag and the parts of a backpack. Straps are painted on the clothes.
 if(!long)add(M.dark,.0085,span([['fore-1',[0,-.215,0]],['fore-1',[0,-.24,0]]],.05),[clip(S.cone('fore-1',[0,-.2,0],[0,-.25,0],.0335,.0315),S.place('fore-1',(x,y)=>abs(y+.226)-.0125)),S.ball('fore-1',[.004,-.226,.0],[.036,.021,.021],.004)]);
 const carry=kind('carry');
 if(carry==='satchel'){
  add(M.bag,.0165,span([['bag',[-.19,-.13,-.07]],['bag',[.19,.12,.09]]],.03),[S.box('bag',[0,-.012,0],[.172,.108,.05],.034),S.box('bag',[0,.036,.012],[.178,.066,.052],.03,.004)]);
 }
 if(carry==='backpack')add(M.bag,.0175,[-.2,cy-.03,.06,.2,cy+.47,.34],[S.box('chest',[0,.215,.176],[.128,.185,.07],.05),S.box('chest',[0,.13,.232],[.096,.075,.034],.028,.008),S.cone('chest',[-.03,.405,.15],[.03,.405,.15],.014)]);
 const out={p:[],n:[],m:[],b:[],w:[],i:[]};for(const piece of list)yield* tailor.skinOf(piece,out);
 for(const k of ['p','n','w'])out[k]=Float32Array.from(out[k]);
 return {spec,sw,joints:j,back:tailor.names.map(n=>tailor.inverse(j[n])),...out,...dyes(spec,sw,j)}
}
// Colours and switches for the shader, which can change without a new cut.
function dyes(spec,sw,j){
 const L=looks,pick=(list,i)=>rgb(typeof i==='string'?i:list[i]),top=pick(L.cloth,spec.upper),accent=pick(L.cloth,spec.accent),bag=pick(L.bag,spec.bag),shoe=pick(L.shoe,spec.shoe);
 const open=[3,6].includes(spec.top),patch=transform(j.bag,[0,.043,0]);
 const dye=[pick(L.skin,spec.skin),pick(L.hair,spec.hair),top,spec.top===3?tint(top,1.1):spec.top===6?top:accent,open&&spec.top===3?accent:rgb('f4f0e4'),pick(L.lower,spec.lower),shoe,bag,
  pick(L.cloth,spec.cap),spec.glasses?rgb('2a2b30'):pick(L.eyes,spec.eyes),patch,pick(L.hair,spec.hair),rgb(spec.shoe===0?'dcd6c6':'f1ece0'),rgb('f4f0e4'),carryTone(spec,bag),rgb(spec.shoe===2?'f4f0e4':'d8483c')];
 return {dye:new Float32Array(dye.flat()),look:new Float32Array([spec.top,spec.legs,1,1,spec.beard,spec.face,spec.carry,sw,.092,0,+[4,5].includes(spec.top),0,wardrobe.style[spec.style]==='bald'?-1:spec.style,spec.hat,{shirt:-.1,check:-.1,embroidered:-.13}[wardrobe.top[spec.top]]||-.085,.168*[.93,1,1.12][spec.build]+([3,6].includes(spec.top)?.031:[4,5].includes(spec.top)?.03:.016)])}
}
function carryTone(spec,bag){return spec.carry===0?rgb('4a3a3a'):tint(bag,.82)}
