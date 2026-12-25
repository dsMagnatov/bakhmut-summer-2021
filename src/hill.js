// Upper park: a stone terrace with the wheel, a ticket kiosk and two stairs.
// In the photographs the wheel stands on the slope above the alley of lamps.
let wheelTurn=0;
function railDeck(x,z){
 if(abs(z-railBridgeZ)>1.8)return 0;
 const u=abs(x-52)*cos(z/R)*1.25;
 return u<6?.36:u<7.2?.36*(7.2-u)/1.2:0
}
function stoneWall(p,L,h,seedX){
 // p(u,y) maps along the wall. Irregular blocks, a coping and hanging greens.
 const c='a99a80',n=Math.ceil(L/.85);
 for(let i=0;i<n;i++)quad(p(L*i/n,-.2),p(L*(i+1)/n,-.2),p(L*(i+1)/n,h),p(L*i/n,h),c);
 return n
}
function park(){
 const q=hill,H=q.h,save=seed;seed=77121;
 const top=(x,z,y=0)=>surface(x,z,H+y);
 // Lawn, a gravel ring round the wheel and a path between the two stairs.
 patch(q.x0,q.x1,q.z0,q.z1,H,'8ec38a',1);
 patch(q.x0+.5,q.x1-.5,-8.3,-7.05,H+.02,'dcc9a6',.9);patch(q.x0+.5,q.x1-.5,-14.4,-13.05,H+.02,'dcc9a6',.9);
 patch(parkX-1.25,parkX+1.25,-7.1,q.z1,H+.025,'dcc9a6',.8);
 patch(-39.95,-38.95,-13.2,-8.2,H+.021,'dcc9a6',.9);patch(-32.9,-31.95,-13.2,-8.2,H+.021,'dcc9a6',.9);
 patch(-39.1,-36.9,q.z0,-14.3,H+.022,'dcc9a6',.8);
 const wall=(a,b,out)=>{
  // a and b are ground points; the outer side carries the relief.
  const L=Math.hypot((b[0]-a[0])*cos(a[1]/R),b[1]-a[1]),n=Math.ceil(L/1.1),pt=(t,y,e=0)=>surface(a[0]+(b[0]-a[0])*t+out[0]*e,a[1]+(b[1]-a[1])*t+out[1]*e,y);
  for(let i=0;i<n;i++){
   const s=i/n,e=(i+1)/n;
   quad(pt(s,-.1,.32),pt(e,-.1,.32),pt(e,H,.06),pt(s,H,.06),i%2?'ab9c82':'a69679');
   quad(pt(s,H-.02,.2),pt(e,H-.02,.2),pt(e,H+.17,.2),pt(s,H+.17,.2),'d6cbb2');quad(pt(s,H+.17,.2),pt(e,H+.17,.2),pt(e,H+.17,-.2),pt(s,H+.17,-.2),'e2d8c1');quad(pt(s,H+.17,-.2),pt(e,H+.17,-.2),pt(e,H,-.2),pt(s,H,-.2),'c9bda4');
   rod(pt(s,H+.17),pt(s,H+.98),.032,'3f5a58',5);rod(pt(s,H+.95),pt(e,H+.95),.038,'3f5a58',5);rod(pt(s,H+.55),pt(e,H+.55),.02,'3f5a58',4);
  }
  detail(()=>{
   for(let i=0;i<L*9;i++){
    const t=rand(.02,.98),y=rand(.08,H-.2),w=rand(.14,.3)/L,k=rand(.09,.16),e=.325-.26*y/H,c=tint('a99a80',pick([.8,.88,1.1,1.18]));
    quad(pt(t-w,y-k,e+.012),pt(t+w*.9,y-k*.9,e+.012),pt(t+w,y+k,e-.002),pt(t-w*.8,y+k*.9,e-.002),c)
   }
   for(let i=0;i<L*2.4;i++){const t=rand(.01,.99),l=rand(.3,1.5);for(let j=0;j<l/.17;j++){const y=H+.1-j*.17,w=.12/L;tri(pt(t-w,y,.3),pt(t+w,y+.03,.3),pt(t+(j%2?w:-w)*.4,y-.2,.36),pick(['5d9a5a','76ad60','4b8557']))}}
  })
 };
 const c=q.south,n=q.north;
 wall([q.x0,q.z1],[c[0]-c[1],q.z1],[0,1]);wall([c[0]+c[1],q.z1],[q.x1,q.z1],[0,1]);
 wall([q.x1,q.z1],[q.x1,q.z0],[1,0]);wall([q.x0,q.z0],[q.x0,q.z1],[-1,0]);
 wall([q.x1,q.z0],[n[0]+n[1],q.z0],[0,-1]);wall([n[0]-n[1],q.z0],[q.x0,q.z0],[0,-1]);
 const mx=(a,b)=>(a+b)/2,k=cos(.25);
 for(const [a,b,z] of [[q.x0,c[0]-c[1],q.z1],[c[0]+c[1],q.x1,q.z1],[q.x0,n[0]-n[1],q.z0],[n[0]+n[1],q.x1,q.z0]])solid(mx(a,b),z,(b-a)*k,.44,H+.9);
 for(const x of [q.x0,q.x1])solid(x,mx(q.z0,q.z1),.44,q.z1-q.z0,H+.9);
 // Stair flights with side walls, handrails and flower tubs.
 for(const [x,w,e,a] of [[...c,q.z1],[...n,q.z0]]){
  const N=11,d=(e-a)/N;
  for(let i=0;i<N;i++){
   const y=H*(1-(i+1)/N)+.12,z0=a+d*i,z1=a+d*(i+1),col=i%2?'cfc3ab':'d8cdb7';
   quad(surface(x-w,z0,y),surface(x+w,z0,y),surface(x+w,z1,y),surface(x-w,z1,y),col);
   quad(surface(x-w,z1,y-H/N),surface(x+w,z1,y-H/N),surface(x+w,z1,y),surface(x-w,z1,y),tint(col,.82));
   detail(()=>quad(surface(x-w,z1-d*.22,y+.006),surface(x+w,z1-d*.22,y+.006),surface(x+w,z1-d*.1,y+.006),surface(x-w,z1-d*.1,y+.006),'b9ac93'))
  }
  for(const s of [-1,1]){
   const u=x+s*(w+.13),v=x+s*(w-.08),o=x+s*(w+.3),f=t=>a+(e-a)*t,g=t=>H*(1-t)+.3;
   for(let i=0;i<4;i++){const t=i/4,r=(i+1)/4;
    quad(surface(v,f(t),-.1),surface(v,f(r),-.1),surface(v,f(r),g(r)),surface(v,f(t),g(t)),'b3a58a');quad(surface(o,f(t),-.1),surface(o,f(r),-.1),surface(o,f(r),g(r)),surface(o,f(t),g(t)),'a69679');
    quad(surface(v,f(t),g(t)),surface(v,f(r),g(r)),surface(o,f(r),g(r)),surface(o,f(t),g(t)),'e2d8c1');
    rod(surface(u,f(t),g(t)),surface(u,f(t),g(t)+.72),.03,'3f5a58',5);rod(surface(u,f(t),g(t)+.7),surface(u,f(r),g(r)+.7),.036,'3f5a58',5)}
   quad(surface(v,e,-.1),surface(o,e,-.1),surface(o,e,.3),surface(v,e,.3),'b3a58a');
   solid(u,mx(a,e),.26,abs(e-a),H*.5);
   const zz=e+(e>a?.42:-.42);if(e>a){place(u+s*.25,zz,()=>{lathe(0,0,0,[[.24,0],[.3,.12],[.2,.2],[.44,.62],[.48,.7],[.4,.7]],'e4dcc8',10);blooms(0,.66,0,.7,s>0?'e85a4c':'f3b8c4',9)});solid(u+s*.25,zz,.7,.7,.9)}
  }
 }
 finish();
 // Kiosk, a coin telescope, benches and trees on the terrace.
 place(-33.05,-6,()=>{
  box(0,1.1,0,1.5,2.2,1.3,'5fa7a5');for(let i=-3;i<=3;i++)for(const s of [-1,1])panel(i*.21,1.1,s*.655,.03,2.1,'4b8c8c');
  panel(0,1.42,.66,.86,.8,'f3ead4');panel(0,1.45,.67,.72,.66,'3f5f66');box(0,.98,.74,1,.07,.26,'e4d3ae');
  box(0,2.34,.1,1.8,.36,1.7,'d95b48');sign('КАСА',0,2.35,.96,.22,white);box(0,2.56,.1,1.95,.08,1.85,'f3ead4');
  detail(()=>{panel(-.24,1.6,.68,.2,.3,'f6d871');panel(.24,1.24,.68,.16,.2,'e9e2cd')})
 },PI);
 solid(-33.05,-6,1.5,1.35,2.6,PI);
 place(-38.3,-5.45,()=>{cyl(0,.5,0,.07,1.1,'5d7a7c',7);cyl(0,.06,0,.24,.14,'5d7a7c',9);object(local(0,1.22,0,-.12),()=>{rod([-.1,0,-.24],[-.1,0,.3],.1,'e0a83a',9);rod([.1,0,-.24],[.1,0,.3],.1,'e0a83a',9);rod([-.1,0,.3],[-.1,0,.33],.08,ink,9);rod([.1,0,.3],[.1,0,.33],.08,ink,9)})});
 solid(-38.3,-5.45,.3,.3,1.3);
 bench(-39,-6.4,PI/2);lantern(-36.9,-5.5);lantern(-33.5,-13.7);
 tree(-32.1,-14.5,3.3,0);tree(-40.2+.55,-14.6,3.2,2);tree(-39.8,-5.4,2.9,2);tree(-31.95,-4.98-.4,2.8,2);
 for(let i=0;i<34;i++){const x=rand(q.x0+.3,q.x1-.3),z=pick([rand(-14.9,-14.45),rand(-6.9,-5.1)]);if(abs(x-parkX)<1.5||abs(x+38)<1.3&&z<-14)continue;place(x,z,()=>{tuft(0,.02,0,rand(.2,.42));poppy(.08,.02,.05,rand(.25,.5),pick(['f46454','ffd356',white,'c48bd0']))})}
 finish();seed=save
}
