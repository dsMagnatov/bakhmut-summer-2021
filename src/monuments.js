// Monuments. Every body is a smooth skin drawn over cross-sections, so a
// figure or a fuselage keeps an even outline from all sides.
// `spine` holds the centres, `girth` the half-widths across and in depth.
function tube(spine,girth,c,n=12,caps=true,ref=Z){
 const rings=spine.map((p,i)=>{
  const a=spine[max(0,i-1)],b=spine[min(spine.length-1,i+1)],t=unit(sub(b,a));
  let u=cross(ref,t);u=len(u)<.05?unit(cross(X,t)):unit(u);
  const v=unit(cross(t,u)),[r,q]=Array.isArray(girth[i])?girth[i]:[girth[i],girth[i]];
  return Array.from({length:n},(_,k)=>{const e=k*TAU/n;return add(add(p,u,r*cos(e)),v,q*sin(e))})
 });
 const paintAt=(i,k)=>typeof c==='function'?c(i,k):c;
 for(let i=1;i<rings.length;i++)for(let k=0;k<n;k++){const j=(k+1)%n;quad(rings[i-1][k],rings[i-1][j],rings[i][j],rings[i][k],paintAt(i-1,k))}
 if(caps)for(const [i,p] of [[0,spine[0]],[rings.length-1,spine[spine.length-1]]])for(let k=0;k<n;k++)tri(p,rings[i][k],rings[i][(k+1)%n],paintAt(max(0,i-1),k))
}
// A round-ended limb through any number of joints.
function limb(joints,r,c,n=10){
 const pts=[],w=[];
 for(let i=0;i<joints.length;i++){
  if(i){const a=joints[i-1],b=joints[i];pts.push(lerp(a,b,.5));w.push((r[i-1]+r[i])/2*1.03)}
  pts.push(joints[i]);w.push(r[i])
 }
 tube(pts,w,c,n);for(const i of [0,joints.length-1])orb(...joints[i],r[i],r[i],r[i],c,n,6)
}
function ellipsoid(x,y,z,a,b,d,c,n=16,m=10){orb(x,y,z,a,b,d,c,n,m)}
// ---- The MiG-17 on its pylon, Druzhby square ------------------------------
// Set as in the photographs: nose high, belly to the crossroads, wings swept.
function jet(){
 const skin='c3ccd1',light='d9e0e2',shade='93a1ab',seam='76858f',steel='5d7f99',edge='86a6ba';
 // Low stepped base, granite and flower beds.
 box(-.1,.02,0,3.8,.2,3.5,'a9a89f');box(-.1,.16,0,3.3,.12,3,'c9c6b8');
 for(const s of [-1,1]){box(.1,.2,s*1.56,2.6,.22,.28,'8c8b84');blooms(0,.34,s*1.56,2.3,s<0?'f3c63a':'3f78b8',12)}
 // The pylon: a wide front leg and a narrow rib behind it.
 const leg=(b,t,h,lean,c)=>{
  const p=(y,x,z)=>{const k=y/h;return [lean+(1-k)*b[2]+k*t[2]+x*(b[0]+(t[0]-b[0])*k)/2,.2+y,z*(b[1]+(t[1]-b[1])*k)/2]};
  const f=(x,z)=>[p(0,x,z),p(h,x,z)];const [a,A]=f(1,-1),[d,D]=f(1,1),[e,E2]=f(-1,1),[g,G]=f(-1,-1);
  quad(a,d,D,A,c);quad(d,e,E2,D,tint(c,.86));quad(e,g,G,E2,tint(c,.74));quad(g,a,A,G,tint(c,.86));
  for(const [m,M] of [[a,A],[d,D],[e,E2],[g,G]])rod(m,M,.026,edge,5);
  for(let i=1;i<6;i++){const y=h*i/6;rod(p(y,1.012,-1),p(y,1.012,1),.012,tint(c,.72),4)}
 };
 leg([1.05,2.5,.75],[.34,.72,-.18],4.35,0,steel);leg([1.3,.62,-1],[.4,.3,-.62],3.75,0,tint(steel,.9));
 // The plaque and the flowers people used to bring.
 object(local(-1.62,.62,0,0,-PI/2),()=>{
  object(frame(X,unit([0,1,-.42]),unit([0,.42,1])),()=>{box(0,0,0,1.66,.62,.07,'3f4a50');panel(0,0,.037,1.58,.54,'2e383d');write('КУРСАНТАМ',0,.13,.042,.12,'e6c877',{gap:12});write('БАХМУТСЬКОГО АЕРОКЛУБУ',0,-.08,.042,.075,'e6c877',{gap:8,room:1.42})})
 });
 for(let i=0;i<7;i++){const z=-.9+i*.3;object(local(-1.66+.14*(i%2),.23,z+(z<0?-.32:.32),0,i),()=>{rod([0,0,0],[.02,.3,0],.012,'4e8a55',4);daisy(.02,.32,.02,.09,['f6d14a','4f86c6','f4efe0'][i%3])})}
 // Along the fuselage x runs to the nose, y to the canopy, z to the wing tip.
 object(local(-.2,4.86,0,0,0,1.02),()=>{
  const S=[[-3.02,.3,.3,.06],[-2.8,.36,.37,.05],[-2.2,.43,.46,.03],[-1.4,.5,.54,.01],[-.5,.56,.6,0],[.5,.58,.62,0],[1.4,.55,.59,-.01],[2.2,.5,.53,-.02],[2.8,.44,.46,-.03],[3.1,.4,.41,-.03]],n=20;
  tube(S.map(s=>[s[0],s[3],0]),S.map(s=>[s[2],s[1]]),(i,k)=>i%3===1?light:skin,n,false,Z);
  // Panel joints, the air intake with its splitter, the jet pipe.
  for(const i of [1,3,5,7]){const [x,a,b,y]=S[i];for(let k=0;k<n;k++){const e=k*TAU/n,f=(k+1)*TAU/n,q=(t,d)=>[x+d,y+b*1.004*sin(t),a*1.004*cos(t)];quad(q(e,0),q(f,0),q(f,.02),q(e,.02),seam)}}
  const hoop=(x,y,r,R,c,d)=>{for(let k=0;k<n;k++){const e=k*TAU/n,f=(k+1)*TAU/n,p=(t,q,s)=>[x+s,y+q*sin(t),q*cos(t)];quad(p(e,r,0),p(f,r,0),p(f,R,d),p(e,R,d),c)}};
  hoop(3.17,-.03,.33,.41,light,-.07);hoop(3.17,-.03,.3,.33,shade,0);
  for(const [x,y,r,c,k] of [[3.02,-.03,.33,'27323b',1],[-2.98,.06,.27,'2b3238',-1]])for(let j=0;j<n;j++){const e=j*TAU/n,f=(j+1)*TAU/n;tri([x,y,0],[x,y+r*sin(e),r*cos(e)],[x,y+r*sin(f),r*cos(f)],c)}
  hoop(-3.02,.06,.27,.3,shade,0);box(3.1,-.03,0,.1,.64,.05,shade);
  rod([3.12,.36,0],[3.95,.44,0],.018,'e6e9e6',5,.008);
  // Three gun barrels under the nose, rows of rivets, navigation lights.
  for(const [z,y,k] of [[-.2,-.44,.62],[.2,-.44,.62],[.24,-.36,.5]]){tube([[1.7,y+.06,z],[2,y,z],[2.7,y-.01,z]],[.03,.075,.05],shade,8);rod([2.6,y-.01,z],[2.6+k,y-.01,z],.026,'3f4a50',8)}
  detail(()=>{for(const i of [1,3,5,7]){const [x,a,b,y]=S[i];for(let k=0;k<n*2;k++){const e=k*PI/n;for(const d of [-.06,.08])box(x+d,y+b*1.006*sin(e),a*1.006*cos(e),.014,.014,.014,seam)}}
   for(const s of [-1,1]){orb(-1.66,-.13,s*3.12,.07,.035,.035,s>0?'3fae6a':'d8433a',6,4);rod([.2,.3,s*.54],[-.35,.3,s*.555],.012,seam,4);rod([.2,.06,s*.6],[-.35,.06,s*.61],.012,seam,4);for(const x of [.2,-.35])rod([x,.06,s*(x>0?.6:.61)],[x,.3,s*(x>0?.54:.555)],.012,seam,4)}
   orb(-3.66,2.02,0,.05,.05,.035,'fbf3d3',6,4)});
  // Bubble canopy with its frame and the spine behind it.
  const glassAt=(x,r,h)=>Array.from({length:9},(_,k)=>{const e=PI*k/8;return [x,.5+h*sin(e),r*cos(e)]});
  const C=[[2.12,.12,.02],[1.86,.27,.3],[1.45,.33,.44],[1,.33,.45],[.55,.29,.36],[.1,.2,.2],[-.6,.1,.12]].map(a=>glassAt(...a));
  for(let i=1;i<C.length;i++)for(let k=1;k<9;k++)quad(C[i-1][k-1],C[i-1][k],C[i][k],C[i][k-1],i>4?skin:k>2&&k<6?'5c8196':'41637a');
  for(const i of [1,2,4])for(let k=1;k<9;k++)rod(C[i][k-1],C[i][k],.018,light,4);
  rod(C[0][4],C[1][4],.018,light,4);
  // A tapering surface with a bevelled edge: wings, tailplane and fins.
  const blade=(top,c,under)=>{
   const m=top.length,q=top.reduce((s,p)=>add(s,p[0],1/m),[0,0,0]),out=top.map(p=>p[0]),up=top.map(p=>add(lerp(p[0],q,.07),p[1])),dn=top.map(p=>sub(lerp(p[0],q,.07),p[1]));
   for(const [r,k] of [[up,c],[dn,under||c]])for(let i=1;i+1<m;i++)tri(r[0],r[i],r[i+1],k);
   for(let i=0;i<m;i++){const j=(i+1)%m;quad(out[i],out[j],up[j],up[i],tint(c,1.04));quad(out[i],out[j],dn[j],dn[i],tint(under||c,.92))}
  };
  for(const s of [-1,1]){
   const P=(x,y,z)=>[x,y,z*s],T=t=>[0,t,0];
   blade([[P(1.32,-.06,.48),T(.075)],[P(.1,-.08,1.62),T(.06)],[P(-1.16,-.12,2.86),T(.035)],[P(-1.44,-.13,3.04),T(.028)],[P(-1.86,-.13,3.1),T(.024)],[P(-2.12,-.13,3.02),T(.024)],[P(-1.62,-.1,1.7),T(.045)],[P(-1.02,-.06,.5),T(.07)]],light,'b4bfc6');
   // Three fences, the flap line and the wheel-well joint.
   for(const [z,a,b] of [[1.02,.86,-1.24],[1.72,.12,-1.6],[2.36,-.56,-1.82]]){const y=-.06-z*.024;quad(P(a+.06,y+.03,z),P(b,y+.03,z),P(b,y+.14,z),P(a-.12,y+.19,z),shade);quad(P(a+.06,y+.03,z+.025),P(b,y+.03,z+.025),P(b,y+.14,z+.025),P(a-.12,y+.19,z+.025),shade)}
   for(const v of [.055,-.17]){rod(P(-.72,v,.62),P(-1.28,v-.03,1.66),.009,seam,4);rod(P(-1.3,v-.03,1.76),P(-1.68,v-.05,2.7),.009,seam,4)}
   rod(P(.2,-.17,.86),P(.2,-.17,1.3),.009,seam,4);rod(P(.2,-.17,1.3),P(-.5,-.18,1.3),.009,seam,4);
   // The tailplane sits halfway up the fin.
   blade([[P(-2.62,1.18,.05),T(.05)],[P(-3.36,1.16,1.02),T(.03)],[P(-3.5,1.16,1.2),T(.022)],[P(-3.78,1.16,1.24),T(.02)],[P(-3.9,1.16,1.14),T(.02)],[P(-3.4,1.18,.05),T(.045)]],light,'b4bfc6');
   for(const z of [.3,.5])rod(P(-2.2,.1,z),P(-2.62,.08,z*.94),.01,seam,4)
  }
  const side=t=>[0,0,t];
  blade([[[-1.42,.46,0],side(.07)],[[-2.36,1.22,0],side(.055)],[[-3.02,1.98,0],side(.035)],[[-3.2,2.1,0],side(.028)],[[-3.6,2.1,0],side(.025)],[[-3.7,1.98,0],side(.025)],[[-3.28,.98,0],side(.045)],[[-2.98,.36,0],side(.055)]],skin);
  blade([[[-1.9,-.4,0],side(.035)],[[-2.4,-.62,0],side(.025)],[[-2.86,-.58,0],side(.025)],[[-2.86,-.28,0],side(.035)]],skin);
  for(const s of [-1,1])rod([-2.96,.55,s*.062],[-3.5,1.9,s*.034],.009,seam,4)
 })
}
// ---- Figures --------------------------------------------------------------
function carvedHead(x,y,z,k,c,turn,extra){
 object(local(x,y,z,0,turn),()=>object(frame([k,0,0],[0,k,0],[0,0,k]),()=>{
  ellipsoid(0,.02,-.012,.098,.128,.114,c);ellipsoid(0,-.055,.022,.078,.082,.088,c);
  tri([-.02,-.012,.118],[.02,-.012,.118],[0,.046,.112],tint(c,1.06));tri([-.02,-.012,.118],[0,-.02,.146],[0,.046,.112],tint(c,1.1));tri([.02,-.012,.118],[0,-.02,.146],[0,.046,.112],tint(c,.92));tri([-.02,-.012,.118],[.02,-.012,.118],[0,-.02,.146],tint(c,.8));
  for(const s of [-1,1]){rod([s*.018,.05,.108],[s*.062,.052,.088],.011,tint(c,.86),6);ellipsoid(s*.036,.028,.098,.014,.009,.01,tint(c,.62),8,5);ellipsoid(s*.1,.008,-.004,.016,.032,.022,c,8,6)}
  rod([-.024,-.062,.104],[.024,-.062,.104],.007,tint(c,.66),5);ellipsoid(0,-.112,.07,.034,.022,.026,c,9,6);extra?.(c)
 }))
}
function hand(p,r,c){ellipsoid(...p,r,r*1.12,r*.86,c,10,7)}
// The geologist in front of Donetskheolohiia, Sybirtseva, 17: silver paint,
// hands at the chest, one boot on a higher ledge of the rock.
function geologist(x,z,turn){
 const c='b9c3c9',d='a3afb7',rock=['7b838b','8b939a','6d757d','969ea4','828a92'];
 place(x,z,()=>keyed(x,z,()=>{
  box(0,0,0,2.6,.22,2.4,'a7a69c');
  // The boulder: a tall block with chipped facets.
  const R0=[[1.06,.96,0],[1,.9,.5],[.9,.84,1.15],[.78,.7,1.72],[.66,.58,2.02]],n=11,ring=R0.map(([a,b,y],i)=>Array.from({length:n},(_,k)=>{const e=k*TAU/n+.2,q=1+.1*sin(k*2.7+i*1.3)+.05*sin(k*5+i*2.1);return [a*q*cos(e),y+.1+.05*sin(k*3+i),b*q*sin(e)]}));
  for(let i=1;i<ring.length;i++)for(let k=0;k<n;k++){const j=(k+1)%n;tri(ring[i-1][k],ring[i-1][j],ring[i][j],rock[(k+i*2)%5]);tri(ring[i-1][k],ring[i][j],ring[i][k],rock[(k*2+i)%5])}
  for(let k=0;k<n;k++)tri([0,2.16,0],ring[4][k],ring[4][(k+1)%n],rock[k%2+1]);
  box(-.2,2.2,.24,.42,.2,.36,rock[1]);
  object(local(0,2.14,0),()=>object(frame([1.14,0,0],[0,1.14,0],[0,0,1.14]),()=>{
   // Boots, breeches, belt and a jacket with a turned-up collar.
   for(const [f,k,h] of [[[-.17,.16,.26],[-.18,.62,.26],[-.11,1.02,.02]],[[.18,.02,-.05],[.17,.52,.04],[.11,1.02,0]]]){
    limb([[f[0],f[1]+.1,f[2]],lerp(f,k,.62),k],[.07,.082,.09],d,12);limb([k,lerp(k,h,.45),h],[.098,.128,.128],c,12);
    tube([[f[0],f[1]+.02,f[2]-.1],[f[0],f[1]+.045,f[2]+.02],[f[0],f[1]+.035,f[2]+.18]],[[.055,.05],[.062,.062],[.045,.034]],d,10);
    tube([add(k,[0,-.07,0]),add(k,[0,-.1,0])],[[.1,.1],[.092,.092]],c,12)
   }
   tube([[0,.9,.01],[0,1.02,.01],[0,1.14,.01],[0,1.3,.025],[0,1.44,.02],[0,1.53,0],[0,1.58,0]],[[.225,.16],[.2,.145],[.185,.13],[.225,.15],[.245,.145],[.19,.115],[.085,.08]],c,20);
   tube([[0,1.06,.01],[0,1.12,.01]],[[.204,.148],[.2,.144]],d,16);box(0,1.09,.155,.07,.06,.03,'d9dfe2');
   tube([[0,1.54,.005],[0,1.68,.02]],[[.068,.066],[.062,.062]],c,12);
   for(const s of [-1,1]){quad([s*.02,1.52,.13],[s*.12,1.6,.06],[s*.13,1.5,.12],[s*.05,1.4,.17],tint(c,1.06));stub(s*.12,1.33,.16,.1,.1,.012,d)}
   // Both hands hold the strap of the field bag.
   for(const s of [-1,1]){const e=[s*.36,1.19,.08],q=[s*.09,1.35+(s<0?.03:-.02),.2];limb([[s*.245,1.47,0],e,q],[.078,.066,.045],c,12);hand(q,.05,c)}
   const strap=[[-.16,1.52,.1],[-.07,1.37,.185],[.08,1.2,.17],[.2,1.02,.1]];for(let i=1;i<4;i++)rod(strap[i-1],strap[i],.016,d,6);
   box(.27,.92,.06,.1,.24,.2,d);box(.27,.98,.165,.09,.1,.02,'d9dfe2');
   // The hammer hangs from the belt.
   rod([-.25,1.04,.08],[-.27,.68,.1],.014,d,6);box(-.25,1.05,.08,.035,.04,.17,d);
   carvedHead(0,1.78,.03,1.22,c,-.22,k=>{ellipsoid(0,.078,-.03,.104,.075,.112,tint(k,.93),14,8);for(let i=0;i<5;i++)rod([-.06+i*.03,.112,.066],[-.05+i*.035,.14,-.02],.017,tint(k,.93),6)})
  }))
 }),turn);
 // The petrified trunk lies beside it.
 object(at(...offsetPoint(x,z,turn,1.95,.3),0,turn+.5),()=>{rod([-.6,.3,0],[.55,.34,0],.27,'9c7a5c',12,.22);for(const s of [-1,1])for(let k=0;k<3;k++)rod([s*.6-.02,.3+s*.02,0],[s*(.605+k*.004),.3+s*.02,0],(s>0?.2:.25)-k*.07,['d4b48c','b08a63','e0c7a0'][k],12);box(0,.04,0,1.3,.12,.7,stone)});
 solid(x,z,2.3,2.1,2.3,turn);solid(...offsetPoint(x,z,turn,1.95,.3),1.3,.62,.6,turn+.5)
}
// The salt-boiling Cossack, cast by Volodymyr Raichenko, 2018. He stands on
// the paving itself, one hand on his hip, the other on a tied sack of salt.
function saltCossack(x,z,turn){
 const c='8f7359',d='6d5543',shine='a98a69';
 patch(x-2.6,x+2.6,z-2.1,z+2.1,.1,()=>pick(['b98a78','c4968a','b07f70','bd9183']),.52);
 place(x,z,()=>keyed(x,z,()=>{
  for(let k=0;k<22;k++){const e=k*TAU/22;tri([0,.112,0],[.78*cos(e),.112,.66*sin(e)],[.78*cos(e+TAU/22),.112,.66*sin(e+TAU/22)],'cbbfa8')}
  object(local(0,.11,0),()=>object(frame([1.12,0,0],[0,1.12,0],[0,0,1.12]),()=>{
   // Soft boots and wide trousers gathered at the calf.
   for(const [s,f,k] of [[-1,[-.17,.02,.1],[-.2,.56,.1]],[1,[.17,.02,-.03],[.18,.55,.03]]]){
    tube([[f[0],f[1]+.035,f[2]-.1],[f[0],f[1]+.05,f[2]+.02],[f[0]+s*.015,f[1]+.04,f[2]+.17],[f[0]+s*.02,f[1]+.06,f[2]+.24]],[[.052,.045],[.062,.06],[.046,.036],[.014,.014]],d,10);
    limb([[f[0],.08,f[2]-.03],[f[0],.34,f[2]-.01]],[.066,.085],d,12);
    tube([[f[0],.3,f[2]-.01],[f[0]+s*.01,.38,f[2]+.01],k,[s*.15,.82,.05],[s*.1,1.04,.01]],[[.088,.086],[.15,.145],[.175,.165],[.172,.17],[.135,.14]],c,18);
    for(const [a,b] of [[-.1,.06],[.02,.1],[.11,.03]])rod([f[0]+a*.8,.38,f[2]+.1+b*.3],[s*.13+a,.86,.12+b*.5],.012,d,5)
   }
   // Broad sash, loose shirt open at the neck.
   tube([[0,.98,.01],[0,1.06,.012],[0,1.14,.012]],[[.215,.165],[.222,.17],[.212,.162]],shine,16);rod([-.13,1.04,.15],[-.17,.72,.17],.03,shine,7,.045);rod([-.09,1.04,.16],[-.1,.78,.19],.026,shine,7,.04);
   tube([[0,1.1,.01],[0,1.24,.02],[0,1.4,.03],[0,1.52,.015],[0,1.61,0],[0,1.65,0]],[[.205,.155],[.225,.165],[.262,.17],[.268,.155],[.2,.12],[.09,.085]],c,20);
   for(const [a,b,e,g] of [[-.12,1.44,-.06,1.18],[.13,1.42,.08,1.2],[.02,1.3,.0,1.16]])rod([a,b,.17],[e,g,.17],.009,d,5);
   for(const s of [-1,1])rod([s*.085,1.6,.09],[0,1.4,.185],.016,shine,6);tube([[0,1.58,.005],[0,1.72,.02]],[[.088,.086],[.082,.082]],c,14);
   // Right hand on the hip, sleeves rolled above the elbow.
   limb([[-.27,1.53,0],[-.46,1.28,-.06]],[.09,.082],c,12);tube([[-.43,1.31,-.05],[-.47,1.27,-.062]],[[.094,.094],[.09,.09]],shine,12);limb([[-.46,1.28,-.06],[-.25,1.08,.08]],[.062,.045],c,12);hand([-.23,1.07,.09],.05,c);
   // Left arm reaches down to the neck of the sack.
   limb([[.27,1.53,0],[.37,1.22,.05]],[.09,.08],c,12);tube([[.36,1.26,.045],[.37,1.21,.05]],[[.092,.092],[.088,.088]],shine,12);limb([[.37,1.22,.05],[.4,.93,.17]],[.06,.044],c,12);hand([.4,.9,.18],.052,c);
   rod([.4,.92,.18],[.5,.56,.27],.022,shine,8,.03);
   tube([[.52,-.01,.27],[.53,.09,.28],[.53,.24,.28],[.52,.4,.28],[.5,.5,.27],[.5,.55,.27],[.5,.63,.27]],[[.2,.19],[.26,.25],[.25,.24],[.16,.155],[.06,.06],[.052,.052],[.1,.09]],c,18);
   for(let k=0;k<9;k++){const e=k*TAU/9;rod([.52+.17*cos(e),.38,.28+.165*sin(e)],[.5+.05*cos(e),.53,.27+.05*sin(e)],.011,d,5)}tube([[.5,.515,.27],[.5,.55,.27]],[[.068,.068],[.066,.066]],shine,12);
   carvedHead(0,1.83,.035,1.34,c,.3,k=>{
    // Shaved head with the long lock, and a drooping moustache.
    tube([[.02,.142,.03],[.06,.15,.05],[.104,.1,.05],[.118,.03,.04]],[[.026,.02],[.024,.018],[.02,.016],[.007,.007]],d,8);
    for(const s of [-1,1])tube([[0,-.038,.122],[s*.036,-.046,.112],[s*.062,-.085,.09],[s*.066,-.13,.076]],[[.014,.012],[.017,.014],[.013,.011],[.004,.004]],d,8)
   })
  }))
 }),turn);
 solid(x,z,1.5,1,2.4,turn)
}
