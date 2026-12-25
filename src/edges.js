const jettyX=-3.65;
function shoreCollision(n){
 if(n[2]>-.93)return n;
 const [x,z]=northEnd.localPoint(n),u=(x+2)/10.26,v=(z+.71)/3.84,r=Math.hypot(u,v);
 if(r>=1)return n;
 if(abs(x-jettyX)<.88&&z>1.28)return northEnd.axis(clamp(x,jettyX-.709,jettyX+.709),max(z,1.54));
 return northEnd.axis(-2+(r?u/r:0)*10.29,-.71+(r?v/r:1)*3.861)
}
function pond(){
 const {pos,here,pt,lay,heading}=northEnd;
 // A long inlet with a sandy bank and a narrow reed bed opposite it.
 function ring(a,r,y){return pt(-2+10.08*r*cos(a),-.71+3.698*r*sin(a),y)}
 for(let j=0;j<56;j++){
   const a=j*TAU/56,b=(j+1)*TAU/56;
   for(let i=0;i<14;i++){
     const p=i/14,q=(i+1)/14;
     quad(ring(a,p,.123),ring(b,p,.123),ring(b,q,.123),ring(a,q,.123),i<11?'389eaa':i<13?'50b9b7':'75c9ba')
   }
   const ra=1.22+.08*sin(5*a),rb=1.22+.08*sin(5*b);
   quad(ring(a,.96,.061),ring(a,ra,.061),ring(b,rb,.061),ring(b,.96,.061),sin(a)>.04?'efcf90':'7ca86c')
 }
 for(let j=0;j<115;j++){
   const a=rand(0,TAU),r=rand(.12,.918),x=-2+9.47*r*cos(a),z=-.71+3.3*r*sin(a),k=rand(.11,.66);
   tri(pt(x-k,z,.137),pt(x+k,z+.023,.137),pt(x,z+.069,.137),j%4?'76cfc7':'d2ebd1')
 }
 // A red and white lifebuoy, timber deck and a moored rowing boat.
 for(let j=0;j<16;j++){
  let z=1.37+j*.247;
  here(jettyX,z,()=>box(0,.176,0,1.55,.123,.235,['b86f47','c08b5b','d9a671'][j%3]))
 }
 for(let s of [-1,1])for(let k=0;k<3;k++)here(jettyX+s*.757,1.54+k*1.66,()=>{
  cyl(0,.277,0,.081,.55,wood,6);cyl(0,.559,0,.086,.043,paper,6)
 });
 here(jettyX-.966,4.539,()=>{
  box(0,.948,0,.108,1.873,.119,wood);
  const p=j=>[.431*cos(j*PI/6),1.37+.431*sin(j*PI/6),.151];
  for(let j=0;j<12;j++)rod(p(j),p(j+1),.108,j%3?tomato:white,7)
 });
 here(-1.5,1.692,()=>{
   for(let s of [-1,1]){
    for(let i=-3;i<3;i++){
     const p=(j,w,h)=>[j*.45,h,s*w*(1-j*j/9)];
     quad(p(i,.39,.101),p(i+1,.39,.101),p(i+1,.51,.53),p(i,.51,.53),'db6647');
     quad(p(i,0,.243),p(i+1,0,.243),p(i+1,.413,.243),p(i,.413,.243),wood);
     rod(p(i,.51,.53),p(i+1,.51,.53),.035,milk,5)
    }
    box(s*.486,.422,0,.205,.069,.741,milk)
   }
   rod([-.856,.54,-.276],[1.24,.563,.309],.043,wood,6)
 },1.23);
 for(let j=0;j<5;j++)here(2.915+.69*j,-1.73+.33*sin(j),()=>{
   const k=j?.71:1;
   orb(0,.23,0,.318*k,.19*k,.17*k,j?'eec462':paper,7,4);
   orb(-.218*k,.388,0,.14*k,.144*k,.15*k,j?gold:'27565a',7,4);
   box(-.389*k,.352,0,.13*k,.056,.097,gold)
 },-.16);
 finish();
 for(let j=0;j<47;j++){
  let a=PI+rand(.13,PI-.061),x=10.118*cos(a)-2,z=3.722*sin(a)-.71;
  here(x,z,()=>{
   for(let k=0;k<6;k++)tuft(rand(-.4,.38),.069,rand(-.257,.29),rand(.46,1.18));
   const h=rand(.872,1.36);
   cyl(0,.5*h,0,.024,h,'6e9551',4);cyl(0,h,0,.061,.366,'9f603b',6)
  })
 }
 for(let j=0;j<22;j++){
  let a=PI+.12+j*.137,dx=cos(a)*rand(12.1,14.5),dz=sin(a)*rand(6.73,10.2);
  tree(...pos(dx-1.86,dz-1.56),rand(3.42,6.16),j%2)
 }
 for(let i=0;i<4;i++)tree(...pos(10.8+i*.66,-3.76+i*2.31),rand(3.2,5.78),1);
 lay(-12.8,4.46,8.4,6.19,1.926,.083,'d4ba87');
 lay(8.24,6.18,11.91,1.19,1.741,.082,'d4ba87');
 lay(-3.41,5.02,-3.58,24.47,1.83,.09,'d9c38d');
 lay(-3.55,14.19,11.47,21.5,1.15,.085,'ceba8b');
 for(let x of [-9.6,2.69,6.39]){
  bench(...pos(x,6.872+.083*x),heading(x,6.872+.083*x,PI-.14));
  lantern(...pos(x-1.63,6.76+.08*x))
 }
 for(let s of [-1,1])for(let j=0;j<4;j++)tree(...pos(-3.54+s*2.463,11+j*2.69),3.43+rand(0,1.681),1);
 here(7.42,3.052,()=>{
  box(0,1.253,0,2.661,2.719,2.047,'518892');
  for(let j=-5;j<=5;j++)panel(j*.24,1.229,1.04,.181,2.493,j%2?'4b95a0':'78acb1');
  box(0,1.153,1.112,1.02,2.278,.192,'f0ddae');
  tileRoof(0,0,3.147,2.61,2.677,.79,'c66b44');
  box(0,2.462,1.286,2.47,.486,.149,tealPaint);
  sign('ЧОВНИ',0,2.476,1.38,.299,milk)
 },-.736);
 solid(...pos(7.42,3.052),2.7,2.3,2.79,heading(7.42,3.052,-.736));
 here(-6.029,7.313,()=>{
  for(let s of [-1,1])box(s*1.31,1.08,0,.11,2.1,.127,wood);
  box(0,1.917,0,3.035,.761,.12,tealPaint);
  sign('ПІВНІЧНИЙ',0,1.926,.086,.309,paper)
 });
 solid(...pos(-6.029,7.313),2.74,.114,2.272,heading(-6.029,7.313,0));
 finish()
}
const tealPaint='23616d';
function jet(){
 // Swept wings, high tailplane, round intake and a faceted aluminium skin.
 const silver='b4c3ca',dark='66859a';
 cyl(0,.224,0,2.038,.289,'aab4ae',16);
 cyl(0,.431,0,1.705,.142,'cdd0be',16);
 for(let s of [-1,1]){
  const p=(x,y,z)=>[x,y,z*s];
  quad(p(-1.66,.46,.463),p(.47,.46,.44),p(2.15,4.644,.16),p(1.08,3.582,.233),s>0?'508eb7':'6db9d9');
  quad(p(-1.66,.46,.463),p(-.93,1.05,.436),p(1.08,3.582,.233),p(2.15,4.644,.16),'56a4bf')
 }
 quad([-1.66,.46,-.463],[-1.66,.46,.463],[2.15,4.644,.16],[2.15,4.644,-.16],'97d2e5');
 quad([.47,.46,-.44],[.47,.46,.44],[2.15,4.644,.16],[2.15,4.644,-.16],'3c759a');
 object(local(0,3.901,0,0,0,.546),()=>{
  const sections=[[-3.56,.331],[-3.13,.394],[-1.75,.486],[-.56,.562],[1.52,.597],[2.77,.467],[3.124,.419]];
  for(let i=1;i<sections.length;i++){
   const [x,r]=sections[i-1],[u,v]=sections[i];
   rod([x,0,0],[u,0,0],r,i%2?silver:'c5d3d6',12,v,false)
  }
  for(let s of [-1,1]){
   const x=s>0?3.124:-3.56,r=s>0?.419:.331;
   rod([x,0,0],[x+.069*s,0,0],r,'dbe6df',14);
   rod([x+.07*s,0,0],[x+.09*s,0,0],r*.814,'26394a',14);
   let p=(x,y,z)=>[x,y,z*s];
   const wing=(a,b,c,d,col)=>{
    quad(a,b,c,d,col);
    const down=v=>add(v,Y,-.097);
    quad(...[a,b,c,d].map(down),dark);
    for(const [u,v] of [[a,b],[b,c],[c,d],[d,a]])quad(u,v,down(v),down(u),silver)
   };
   wing(p(1.46,0,.264),p(-1.47,.192,3.21),p(-2.23,.191,3.12),p(-1.19,0,.263),'c9dae0');
   wing(p(-2.917,1.308,0),p(-3.896,1.237,1.426),p(-4.43,1.236,1.414),p(-3.793,1.296,.043),silver);
   quad(p(-1.792,.312,.093),p(-3.666,1.98,.081),p(-4.199,1.969,.081),p(-3.31,.181,.094),silver);
   rod(p(.564,.033,.31),p(-1.903,.24,3.095),.032,dark,4)
  }
  quad([-3.666,1.98,.081],[-4.199,1.969,.081],[-4.199,1.969,-.081],[-3.666,1.98,-.081],dark);
  orb(.854,.511,0,.834,.442,.393,'45647a',12,6);
  orb(.991,.606,0,.528,.36,.35,'729cae',9,4);
  rod([1.01,.512,-.396],[1.01,.918,0],.028,silver,5);
  rod([1.01,.512,.396],[1.01,.918,0],.028,silver,5)
 })
}
function friendshipSquare(){
 const {pos,lay,heading,here,localPoint}=southEnd;
 const paving=(i,j)=>['dbceb0','e0d2ba','dacdb6','e4d9c6'][(i*73+j*7+floor(i/5))%4];
 for(let j=0;j<12;j++)lay(8.71,-15.932+j*2.5,8.71,-14.76+j*2.5,.093,.135,paper);
 for(let i=0;i<7;i++)lay(7.52+i*.367,-8.472,7.52+i*.367,-7.364,.209,.128,paper);
 // Diagonal walk into the square from the junction.
 lay(7.68,-7.85,-5.68,.44,2.71,.092,paving);
 lay(-5.68,-4.2,-5.68,4.58,8.67,.111,paving);
 lay(-9.23,3.847,6.872,3.847,1.794,.093,paving);
 lay(0,-16.735,0,13.7,1.829,.081,paving);
 lay(-5.68,-11,-5.68,-3.81,2.28,.089,paving);
 lay(-10.44,-10.35,7.7,-10.35,1.383,.086,paving);
 for(let s of [-1,1]){
   lay(-7.02+s*1.629,-3.679,-7.02+s*1.629,3.69,.141,.121,'b57c67');
   lay(-9.511,1.09+s*1.64,-1.8,1.09+s*1.64,.141,.125,'b57c67')
 }
 here(-7.02,1.09,jet,PI-.228);
 solid(...pos(-7.02,1.09),3.38,3.23,1.9,heading(-7.02,1.09,0));
 solid(...pos(-7.02,1.09),2.47,.757,4.58,heading(-7.02,1.09,PI-.228));
 const signLoc=pos(6.12,-4.517);
 shelterStops.push({x:signLoc[0],z:signLoc[1],yaw:heading(6.12,-4.517,PI/2),
   rx:pos(8.71,-4.517)[0],rz:pos(8.71,-4.517)[1],label:'ЗАХІДНИЙ МІКРОРАЙОН'});
 finish();
 const [x,z]=pos(5.885,-11.821),[rx,rz]=pos(8.71,-11.821);
 const yaw=heading(5.885,-11.821,PI/2);
 here(5.885,-11.821,()=>{
   object(local(0,2.422,0),()=>blueEnamel('ЧАЙКОВСЬКОГО',2.86));
   cyl(0,1.103,0,.057,2.217,iron,7)
 },PI/2);
 solid(x,z,.115,.115,2.66);
 streetBoards.push({x,z,rx,rz,yaw,id:2,label:'ЧАЙКОВСЬКОГО',w:2.86,mesh:finish()});
 // Twin residential slabs. Keep the boulevard open between their end walls.
 for(let s of [-1,1]){
  const a=s*PI/2,[x,z]=pos(s*3.387,10.66),t=heading(s*3.387,10.66,a);
  apartment(x,z,8.316,11.46,t,s>0?'cec4ab':'dfd2bb',s);
  place(x,z,()=>{
   livedIn(8.316,flatHeight(11.46),s>0?3:7);
   paintedEnd(8.316,11.46,s,s>0?19:20);
   object(local(s*4.269,.646,-1.66,0,s*PI/2),()=>blueEnamel(s>0?'105':'107',.76))
  },t);
  finish()
 }
 for(const [x,z,a] of [[-10.332,-1.59,PI/2],[-10.332,1.5,PI/2],[3.597,4.969,PI],[3.92,-9.13,0],[-8.369,-9.032,0]]){
   bench(...pos(x,z),heading(x,z,a))
 }
 for(const p of [[-9.24,-4.823],[-2.284,-4.968],[2.26,1.42],[4.039,-6.892],[-8.12,5.39]])roses(...pos(...p));
 for(const p of [[-10.421,-3.431],[-10.362,3.424],[5.71,2.589],[-8.273,-6.881],[1.492,-8.831],[10.55,-6.2],[6.45,-14.3]])lantern(...pos(...p));
 for(const [x,z] of [[-12.116,4.542],[-12.56,1],[-12.9,-2.85],[-11.76,-6.87],[-10.421,-9.63],[-7.45,8.56],[-8.42,11.439],[12.677,5.47],[12.399,1.324],[12.38,-3.212],[12.147,-7.6],[4.083,-13.33],[-5.31,-14.146],[-9.21,-12.717],[2.112,-16.107],[4.86,-19.39]]){
   tree(...pos(x,z),rand(4.38,6.03),1)
 }
 for(let [x,z] of [[-11.4,-5],[2.73,1.77],[2.81,-8.64],[-7.44,5.37],[-8.91,-5.9],[-9.39,-9.48]]){
  for(let i=0;i<11;i++)here(x+rand(-1.01,1),z+rand(-.42,.42),()=>{
    tuft(0,.032,0,.491);poppy(.091,.032,.122,.451,i%3?'e95536':gold)
  })
 }
 finish()
}
function outerDistricts(){
 const saved=seed;seed=2021;
 pond();friendshipSquare();
 seed=saved
}
