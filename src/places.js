// Sign lettering in the same world space as the buildings. The grid is 4 by 6.
// Stroke pairs are connected in order. Spaces lift the pen.
const strokes={
 M:'0600234046',O:'103041453616050110',V:'002640',
 // Separate small letters keep shop names legible at street level.
 р:'08023243453606',а:'0232434616051434',н:'0206 0444 4246',с:'421203051646',
 у:'02043545 42463718',к:'0206 420446',п:'06024246',о:'123243453616050312',
 ш:'02064642 2226',т:'0242 2226',r:'0602 04133242',o:'123243453616050312',
 m:'06021422344246 2226',a:'0232434616051434',v:'022642',u:'020516364542 4546',
 s:'4212031434453606',t:'20253646 0242',

 Ж:"002340 2306 2346 2026",F:'060040 0333',K:'0006 400346',Ю:'0006 0323 2040462620',Щ:'00054540 2025 3546',
 A:'062046 1434',R:'06003041423303 2346',T:'0040 2026',W:'0006234640',I:'0040 2026 0646',
 N:'06004640',E:'40000646 0333',Y:'002340 2326',
 А:'062046 1434', Б:'4000063645443303',В:'0600304142320303 033344453606',Г:'060040',
 Д:'15103035 0545 0506 4546',Е:'40000646 0333', Є:'401001051646 0333',З:'003041423344453606 1333',
 И:'00064046',І:'1030 2026 1636',Ї:'1030 2026 1636',Й:'01064146 1030',К:'0006 400346',Л:'06104046',
 М:'0600234046',Н:'0006 4046 0343',О:'103041453616050110',П:'06004046',Р:'06003041423303',С:'401001051646',
 Т:'0040 2026',У:'001343 40453606',Ф:'2026 114145150511',Х:'0046 4006', Ц:'0006363040 3646',
 Ч:'00023343 4046',Ш:'00064640 2026',Ь:'00063645443303',Я:'46401001021343 2306',
 '4':'300444 3036','9':'003041453606 040331','G':'4010010516464323','U':'000516364540','S':'40100102134344453606',
 '6':'40100105163645443303','3':'003041423323 33444606','5':'4000033344453606','.':'2526',
 '8':'1030414233030110 03334445360603','-':'0343','1':'022026 1030 0646','2':'01103041420646','0':'103041453616050110','7':'004016'
};
function sign(str,x,y,z,height,c,w=.88){
 const s=height/6;
 for(let i=0;i<str.length;i++){
  const ox=x+((i-(str.length-1)/2)*6.5-2)*s*w;
  for(const run of (strokes[str[i]]||'').split(' ')){
   let old;
   for(let j=0;j<run.length;j+=2){
    let a=[ox+Number(run[j])*w*s,y+(3-Number(run[j+1]))*s,z];
    if(old){
      // Diagonals join the uprights inside the letter. A full square
      // extension at both ends would leave spikes on И, К and М.
      const dir=unit(sub(a,old)),perp=mul(cross(Z,dir),s*.54);
      const cap=s*(dir[0] && dir[1] ? .056 : .51);
      const b=add(old,dir,-cap),e=add(a,dir,cap);
      quad(add(b,perp),add(e,perp),sub(e,perp),sub(b,perp),c)
    }
    old=a
   }
  }
 }
}
function arched(x,y,z,w,h,trim=milk,c=glass){
 const r=w/2,top=y+h-r;
 function shape(d,b,dep,col){
  panel(x,(top+b)/2,dep,d*2,top-b,col);
  for(let k=0;k<14;k++){
   let a=PI*k/14,e=a+PI/14;
   tri([x,top,dep],[x+d*cos(a),top+d*sin(a),dep],[x+d*cos(e),top+d*sin(e),dep],col)
  }
 }
 shape(r,y,z,trim);shape(r-.09,y+.09,z+.019,c);
 panel(x,top,z+.038,w,.065,trim);
 panel(x,y+h*.5,z+.039,.058,h,trim);
 box(x,y,z,w+.16,.105,.24,trim)
}
function tileRoof(x,z,w,d,y,rise,col){
 for(let side of [-1,1]){
   quad([x-w/2,y,z+side*d/2],[x+w/2,y,z+side*d/2],[x+w/2-.65,y+rise,z],[x-w/2+.65,y+rise,z],col);
   tri([x+side*w/2,y,z-d/2],[x+side*w/2,y,z+d/2],[x+side*(w/2-.65),y+rise,z],col);
   box(x,y,z+side*d/2,w,.117,.1,iron)
 }
}
function clockDial(x,y,z,r){
 object(local(x,y,z),()=>{
  rod([0,0,0],[0,0,.09],r,iron,32);rod([0,0,.091],[0,0,.116],r*.9,milk,32);
  for(let j=0;j<12;j++){
   let s=sin(j*PI/6),c=cos(j*PI/6);
   rod([s*r*.69,c*r*.69,.13],[s*r*.84,c*r*.84,.13],r*.023,iron,4)
  }
  rod([0,0,.15],[-.36*r,.215*r,.15],.053*r,ink,5);
  rod([0,0,.15],[.57*r,.33*r,.15],.044*r,ink,5)
 })
}
const stationX=-63,marketX=31.6;
// Rotate the full forecourt on the globe. The rails run north-south and the
// station overlooks Kosmonavtiv to the east. Use the same frame for collision.
const railAxis=normal(stationX,-4);
function railTurn(v){return rot(v,railAxis,PI/2)}
function railPoint(x,z){
 const n=railTurn(normal(x,z));
 return [atan2(n[0],n[1])*R,Math.asin(n[2])*R]
}
function station(){
 finish();
 const start=staticBatches.length,from=blockers.length;
 stationModel();
 for(let s of [-1,1]){
   planter(stationX+4.69*s,5.224,-.3*s,'d9585a',1.79);
   bin(stationX+7.09*s,3.187)
 }
 finish();
 for(const b of staticBatches.slice(start)){
   let a=b.data;
   for(let j=0;j<a.length;j+=6)a.set(railTurn([a[j],a[j+1],a[j+2]]),j);
   if(b.center)b.center=railTurn(b.center)
 }
 for(const b of blockers.slice(from)){
   b.n=railTurn(b.n);b.right=railTurn(b.right);b.back=railTurn(b.back)
 }
}
function stationModel(){
 const x=stationX,z=-5.6,sand='ddc8a7',slate='4e8278',bronze='a38371';
 patch(x-11.85,x+11.85,-11.9,9.8,.079,'d8cabb',1);
 for(let j=-5;j<=5;j++)patch(x+j*2-.04,x+j*2+.04,-3.3,10,.091,'b6aaa1',.96);
 solid(x,z,6.1,6.4,7.8);
 place(x,z,()=>{
   box(0,2.44,0,6,6.52,6.12,sand);
   for(let j=0;j<14;j++){
    let p=i=>[6.35*(i/14-.5),5.7+1.68*(1-(i/7-1)**2)];
    const [u,v]=p(j),[a,b]=p(j+1);
    quad([u,v,-3.24],[u,v,3.24],[a,b,3.24],[a,b,-3.24],slate);
    for(let k of [-1,1]){
      quad([u,5.68,k*3.07],[u,v,k*3.07],[a,b,k*3.07],[a,5.68,k*3.07],sand);
      rod([u,v,k*3.22],[a,b,k*3.22],.126,milk,5)
    }
   }
   for(let k of [0,PI])object(local(0,0,0,0,k),()=>{
     for(let t of [-1,1]){
      box(2.77*t,2.8,3.12,.36,5.62,.28,bronze);
      box(1.86*t,2.81,3.12,.38,5.62,.24,milk);
      for(let h of [.31,5.28])box(1.86*t,h,3.2,.64,.28,.4,milk);
      panel(t*2.37,2.45,3.15,.53,3.21,'b59884');
     }
     box(0,5.64,3.15,6.39,.27,.57,milk);
     box(0,5.34,3.12,5.97,.105,.37,bronze);
     panel(0,2.52,3.08,3.1,5.36,milk);panel(0,2.49,3.12,2.81,5.18,iron);
     for(let j=-2;j<=2;j++)panel(j*.52,3.46,3.15,.059,3.12,'e2ddcc');
     for(let h of [2.06,3.45,4.75])panel(0,h,3.16,2.78,.08,milk);
     for(let j of [-1,1]){
       panel(j*.68,.9,3.15,1.22,1.79,'815141');
       panel(j*.68,1.26,3.18,.92,.87,glass);
       box(.17*j,.92,3.23,.06,.34,.08,gold);
     }
     for(let i=0;i<3;i++)box(0,.18-.088*i,3.28+.16*i,3.74+.27*i,.22,.57,stone);
     clockDial(0,6.46,3.16,.547);
     box(0,2.24,3.43,4.59,.74,.39,'216e77');
     sign('БАХМУТ',0,2.24,3.637,.527,white,1.13);
   });
 });
 for(const s of [-1,1]){
  const wx=x+6.14*s,ex=x+10.86*s;
  solid(wx,z,6.18,4.52,4.28);solid(ex,z,3.36,5.26,5.22);
  place(wx,z,()=>{
    box(0,1.4,0,6.33,4.64,4.5,sand);box(0,.006,0,6.35,.97,4.61,bronze);
    box(0,3.71,0,6.57,.23,4.7,milk);tileRoof(0,0,6.6,4.85,3.86,.76,slate);
    for(let t of [0,PI])object(local(0,0,0,0,t),()=>{
     for(let j of [-2.24,-.747,.747,2.24])arched(j,.68,2.285,1.2,2.6,milk,'52737a')
    })
  });
  place(ex,z,()=>{
    box(0,2,0,3.35,5.12,5.38,sand);
    box(0,4.62,0,3.52,.22,5.58,milk);tileRoof(0,0,3.85,5.91,4.79,1.26,slate);
    for(let t of [0,PI])object(local(0,0,0,0,t),()=>{
      for(let j of [-.78,.78])for(let y of [1.16,3.36]){
        panel(j,y,2.7,1.22,1.85,milk);panel(j,y,2.74,.99,1.59,glass);
        panel(j,y,2.77,.055,1.65,milk);panel(j,y+.36,2.78,1,.065,milk)
      }
      box(0,2.2,2.7,3.5,.15,.25,bronze)
    })
  });
  for(let j=0;j<3;j++)tree(x+9.55*s,-1+j*4.45,rand(3.48,5.33),1);
  lantern(x+4.3*s,1.14);lantern(x+6.1*s,8.68);bench(x+6.88*s,1.88,0);roses(x+6.16*s,5.3)
 }
 // Short local siding, two blue coaches, platform lamps and signal.
 patch(x-12.8,x+12.8,-16.71,-12.35,.065,'918a7d',.84);
 for(let j=-12;j<=12;j++)place(x+j,-14.4,()=>box(0,.133,0,.22,.12,2.24,'6b5750'));
 for(let s of [-1,1])for(let j=-13;j<13;j++){
   const a=-14.4+s*.76;rod(surface(x+j,a,.25),surface(x+j+1,a,.25),.068,iron,5)
 }
 for(let s of [-1,1]){
  solid(x+s*5.9,-14.4,10.69,2.48,3.76);
  place(x+s*5.9,-14.4,()=>{
   box(0,1.93,0,10.47,2.62,2.39,'2f67a2');box(0,3.23,0,10.49,.33,2.38,'acc4c7');
   box(0,3.46,0,10.41,.18,2.05,'a9c1c3');box(0,1.48,0,10.51,.19,2.44,gold);
   box(0,2.01,0,10.87,1.98,1.22,ink);
   for(let k of [-1,1]){
    for(let j=-3;j<=3;j++){
     panel(j*1.19,2.35,1.21*k,1.04,1.08,milk);panel(j*1.19,2.35,1.23*k,.94,.973,iron)
    }
    for(let v of [-1,1]){
     box(4.65*v,1.83,k*1.2,.84,2.47,.075,'4b91b0');panel(4.65*v,2.34,k*1.27,.59,.94,iron);
     rod([v*3.56,.562,k*.68],[v*3.56,.562,k*1.05],.462,ink,10)
    }
   }
  });
  lantern(x+s*9.2,-10.42)
 }
 finish(null,normal(x,z),19)
}
function storefront(x,z,label,c,turn=0,name=label,number=''){
 solid(x,z,5.54,3.9,3.86,turn);
 place(x,z,()=>{
  box(0,1.5,0,5.54,3.74,3.9,stucco('e6d8c1'));
  weatherHouse(x,z,5.54,3.37,3.9,'e6d8c1',0,0,2);
  box(0,3.41,0,5.89,.26,4.18,iron);box(0,3.68,0,5.61,.36,3.83,'b4b1a5');
  retrace(-2.774,3.803,2.76,3.811,1.923,.017);
  retrace(-2.75,3.583,-1.49,3.57,1.923,.013);
  shopName(name,c);
  if(number){
    panel(2.39,2.232,2.102,.57,.406,'36678a');sign(number,2.39,2.238,2.119,.219,white)
  }
  for(let i of [-1,1]){
   panel(1.68*i,1.29,1.97,1.86,2.03,glass);panel(1.68*i,1.85,1.99,1.89,.058,milk);
   panel(1.68*i,1.3,2.01,.066,2.06,milk);
   box(1.76*i,.37,2.01,1.99,.39,.31,'b9a084');
   retrace(.778*i,.503,2.707*i,.519,2.173,.016);
   retrace(2.657*i,2.221,2.665*i,.558,1.965,.02)
  }
  box(0,1.205,1.95,1.22,2.415,.13,iron);panel(0,1.365,2.04,1,1.73,'678584');
  box(.32,1.16,2.12,.056,.42,.074,milk);
  if(label==='Укрпошта'){
    box(0,2.537,2.414,5.52,.098,.87,slate);
    box(0,2.533,2.85,5.48,.079,.042,'ffca14')
  }else awning(0,2.63,2.12,5.35,.94,c);
  retrace(.634,.264,.628,2.37,2.025,.019);
  shopDetails(label,c);sideWall(label,c);
  box(1,3.87,-.58,1.54,.47,.99,glass);
  for(let i of [-1,1])panel(i*1.49,1.64,-1.96,1.23,1.65,iron)
 },turn)
}
function awning(x,y,z,w,d,c){
 retrace(x-w*.499,y-.345,x+w*.497,y-.35,z+d+.006,.012,'4c5152');
 for(let i=0;i<11;i++){
   let a=x-w/2+w*i/11,b=a+w/11,col=i%2?milk:c;
   quad([a,y,z],[b,y,z],[b,y-.213,z+d],[a,y-.213,z+d],col);
   panel((a+b)/2,y-.302,z+d,b-a,.178,col)
 }
}
function stall(x,z,c,turn=0){
 solid(x,z,4.02,1.75,2.93,turn);
 place(x,z,()=>{
   for(let s of [-1,1])for(let k of [-1,1])box(1.87*s,1.38,k*.74,.105,2.62,.103,iron);
   box(0,.48,0,3.87,.96,1.52,'a86a49');box(0,.92,0,4.05,.146,1.67,walkway);
   for(let s of [-1,1]){
     quad([-2.05,2.49,s*1.15],[2.05,2.49,s*1.15],[2.05,2.98,0],[-2.05,2.98,0],'457ba8');
     tri([2*s,2.49,-1.15],[2*s,2.49,1.15],[2*s,2.98,0],milk);
     for(let j=-5;j<=5;j++)rod([j*.36,2.519,s*1.15],[j*.36,3,0],.022,'89acbc',4)
   }
   awning(0,2.55,.88,4.09,.71,c);
   for(let j=-1;j<=1;j++){
     let v=pick(['f5523b','8eb647','ffd057','b34a5b','ea963b']);
     box(j*1.22,1.045,0,1.18,.19,1.43,wood);panel(j*1.22,.971,.849,.42,.22,milk);
     for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)orb(1.22*j+a*.316,1.16+.05*rand(),b*.375,.191,.194,.218,v,6,4,.12);
     orb(j*1.22,1.41,0,.218,.21,.236,v,6,4)
   }
 },turn)
}
function bazaar(){
 const x=marketX;
 // A paved spine with a narrow entrance, a yard for deliveries and a spur to the water.
 for(let [a,b,c,d] of [[20,43,-14.72,-6],[21,40.87,-6,1.5],[18,21,-5.8,3.4],[40.87,43.8,-4,1.5],[23.8,38.4,1.5,6.73],[28.3,34.9,6.73,11.2],[38.4,42.17,1.5,5.52],[20.1,23.8,3.4,5.57]])
  patch(a,b,c,d,.072,()=>pick(['d4c7b7','cfc4b6','d1c6ba','cebfad']),.88);
 patch(34.9,43.16,-.77,.82,.096,'c5b09a',.92);
 for(let k=-3;k<=3;k++){
   const j=x+k*3.21;
   place(j,-11,()=>{
    box(0,2.72,0,3.38,6.45,5.81,'ca9476');
    box(0,3.12,0,3.37,.19,6.15,milk);box(0,5.98,0,3.45,.27,6.05,milk);
    for(let s of [-1,1]){
     const u=s*.79;
     panel(u,4.42,2.93,1.17,1.98,milk);panel(u,4.42,2.96,.98,1.8,iron);
     panel(u,4.42,2.99,.056,1.8,milk);panel(u,4.78,3,.98,.066,milk);
     tri([u-.65,5.44,3],[u,5.81,3],[u+.65,5.44,3],milk);
     box(s*1.53,4.52,2.99,.217,2.73,.32,butter);
     arched(u,.21,2.96,1.35,2.41,milk,iron);
     quad([-1.74,6.1,s*3.36],[1.74,6.1,s*3.36],[1.74,8,0],[-1.74,8,0],'81908d');
     panel(u,4.46,-2.94,1.04,1.89,butter);panel(u,4.46,-2.957,.87,1.75,glass);
     panel(u,4.51,-2.976,.054,1.69,butter);panel(u,4.87,-2.982,.916,.073,butter);
     object(local(u,0,-2.948,0,PI),()=>arched(0,.24,.012,1.28,2.37,butter,iron));
     if(k%2)awning(u,2.839,-2.96,1.63,-.643,k===-3?'476d8a':jade);
     box(u,3.1,-2.98,1.73,.157,.236,milk)
    }
    if(k%2){
      tri([-1.19,6.11,3.34],[0,7.73,3.34],[1.19,6.11,3.34],milk);
      tri([-.93,6.16,3.36],[0,7.51,3.36],[.93,6.16,3.36],glass);
      for(let s of [-1,1])quad([1.28*s,6.11,3.42],[0,7.87,3.42],[0,7.87,0],[1.28*s,6.11,0],iron);
      panel(0,6.68,3.385,.092,1.19,milk);
    }
    if(k===-3)object(local(0,3.365,-3.125,0,PI),()=>{
     box(0,0,-.127,1.929,.19,.201,iron);
     object(frame(X,[0,.61,0],Z),()=>blueEnamel("ТОРГОВА",2.11))
    });
    let col=k===1?'b6463e':k===-3?'476d8a':'3e726a';
    const name=k===1?'АПТЕКА':k===-2?'ТКАНИНИ':k===-3?'АСТРОН':'';
    if(k===-3)object(local(-1.703,0,0,0,-PI/2),()=>{
      box(0,2.81,.038,5.81,.78,.146,'476d8a');
      sign('АСТРОН',0,2.82,.132,.499,milk);
      for(let j of [-1,0,1])arched(j*1.54,.186,.04,1.37,2.17,butter,glass);
      for(let j of [-1,0,1])panel(j*1.54,4.352,.05,.92,1.68,glass)
    });
    if(!name){if(k%2===0)awning(0,2.84,3.02,3.09,.62,k===0?jade:'bc6b52');return}
    box(0,2.78,3.21,3.22,.642,.54,col);sign(name,0,2.78,3.5,.398,milk);
   });
   solid(j,-11,3.31,5.99,7.52)
 }
 // Offset stall fronts deliberately. Keep the approach from the south and
 // the western/eastern passages clear right through to the river.
 for(let row of [
   [22.15,-4.8,'e5a842',1.24],[26.44,-4.71,red,-.16],[26.91,-1.62,'3a8380',.08],
   [36.32,-4.83,jade,.06],[40.79,-5.29,'c76249',.24],[38.46,-2.6,red,2.97],
   [21.08,1.86,jade,1.46],[25.31,3.42,'467daa',3.37],[28.23,6.15,'d57e47',1.35],
   [36.06,3.1,'d98241',3.18],[40.47,3.42,'4a9b81',2.81],[37.69,6.59,'396b89',-.16]
 ])stall(...row);
 for(const [u,v,c] of [[23,-.93,'d86b49'],[34.11,-.86,'e3a546'],[25.24,6.26,'408e8e'],[41.52,-2.46,'b44740']]){
   umbrella(u,v,c);
   for(let i=0;i<2;i++)place(u+.27+i*.49,v+.31,()=>{
     box(0,.33,0,.473,.46,.67,wood);
     for(let j=0;j<3;j++)panel(0,.19+j*.13,.346,.468,.051,'e4bf82');
     for(let j=0;j<6;j++)orb(.105*(j%2?1:-1),.59,.21*(floor(j/2)-1),.12,.116,.119,i?gold:'9eb749',5,3)
   },.21)
 }
 tree(21.36,7.24,5.4);tree(41.42,8.5,4.4,1);tree(24.62,8.52,3.97);
 bench(22.95,7.71,-.41);bench(39.7,8.73,.26);
 for(let j of [-1,1]){
   lantern(x+2.45*j,7.61);
   place(x+2.39*j,-3.34,()=>box(0,1.8,0,.17,3.8,.18,iron));
   solid(x+2.39*j,-3.34,.17,.18,3.8)
 }
 place(x,-3.34,()=>{
   box(0,3.86,0,5.71,1.277,.32,'315f61');box(0,4.54,0,5.89,.15,.47,milk);
   sign('РИНОК',0,3.85,.18,.795,white,1.09);
   for(let j of [-1,1])rod([2.39*j,2.34,0],[1.47*j,3.29,0],.075,iron,5)
 });
 finish(null,normal(x,0),22)
}
function signpost(x,z,a,text,c){
 place(x,z,()=>{
   cyl(0,1.44,0,.062,2.91,iron,6);
   box(.41,2.52,0,2.35,.75,.149,milk);
   for(let s of [0,PI])object(local(.41,2.52,0,0,s),()=>{
    panel(0,0,.083,2.23,.63,c);sign(text,0,0,.094,.343,white);
   })
 },a);solid(x,z,.16,.16,2.9)
}
function roseWalk(){
 // A leaf canopy and benches flank a winding walk behind the palace.
 patch(-12,12,-17.71,-12.38,.079,'c6b6a6',1);
 for(let i=-6;i<=6;i++){
   let x=(i<0?1.595:1.79)*i;
   for(let z of [-17.04,-12.89]){
    const h=rand(2.94,4.6);
    tree(x,z,h,2)
   }
 }
 tree(-9.68,-14.92,3.7,2);
 for(let t of [-1,1]){
  bench(t*6.06,-13.98,0);lantern(t*3.83,-16.17);roses(t*(t<0?8.07:9.13),-15.87);
 }
 signpost(10.54,-14.26,PI/2,'АЛЕЯ',jade);
 finish()
}
function river(){
 // The northern motor bridge and the central walking bridge cross the river.
 const l=westBank,r=eastBank;
 patch(l,r,-51,51,.035,water,.91);
 for(let x of [l-.46,r])patch(x,x+.46,-51,51,.056,'ead4ac',.88);
 patch(l-3.43,l-.4,-38,38,.057,'d6cdbc',.92);
 for(let i=0;i<187;i++){
   const x=rand(l+.2,r-1.46),z=rand(-50,50);
   patch(x,x+rand(.39,1.27),z,z+.068,.052,pick(['91e3d3','bcecca','63c5c0']))
 }
 for(let [z,h] of crossings){
   if(z===0){
     patch(l-6.34,r+5,-h,h,.119,walkway,.75);
     // Same footway continues beyond Partyzanska to the winery forecourt.
     patch(62.34,68.8,-1.23,1.23,.096,'d6cdbc',.74);
     for(let s of [-1,1]){
       patch(62.68,68.75,1.15*s-.069,1.15*s+.069,.109,stone,.68);
       lantern(65.01,1.64*s);planter(67.14,1.67*s,0,s>0?red:paper,1.87)
     }
   }
   for(let s of [-1,1]){
     const p=(u,v)=>surface(l+u,z+h*s,v);
     for(let j=0;j<8;j++){
       rod(p(j,.05),p(j,1.1),.063,iron);
       rod(p(j,1.06),p(j+1,1.06),.084,'397a85');
       rod(p(j,.22),p(j+1,.22),.047,milk,4);
       for(let k of [0,1])rod(p(j+k,.23),p(j+1-k,1),.036,milk,4);
       rod(p(j+.5,.602),p(j+.5,.74),.12,red,6)
     }
     rod(p(8,.04),p(8,1.1),.067,iron);
     for(let x of [l-.58,r+.53])lantern(x,z+h*s)
   }
 }
 for(let j=-40;j<39;j++){
   if(crossings.some(([z,h])=>abs(z-j-.5)<h+.95))continue;
   for(let h of [.42,.91])rod(surface(l-.43,j,h),surface(l-.43,j+1,h),.034,iron,4);
   cylAt(l-.43,j,.93,iron);
   if(j%7===0)bench(l-1.55,j,PI/2);
   for(let k=0;k<6;k++){
     const p=rand(r+.12,r+.48),q=j+rand();
     rod(surface(p,q,0),surface(p+.27,q,rand(.31,1.17)),.037,pick(['609971','8ea859']),4,.006)
   }
 }
 for(let s of [-1,1])place(l-.79,s*1.66,()=>box(0,1.93,0,.147,4.02,.138,iron));
 place(l-.79,0,()=>{
    box(0,3.87,0,4.23,1.04,.23,milk);
    for(let a of [0,PI])object(local(0,3.87,0,0,a),()=>{panel(0,0,.129,4.07,.9,'327ba2');sign('БАХМУТКА',0,0,.15,.49,white)})
 },PI/2);
 finish();
 for(let i=0;i<7;i++){
   const x=51.75+1.25*cos(i),z=3.5+i*1.06;
   const f=i===0?1:.68,c=i===0?white:'ffd553';
   orb(0,.175*f,0,.391*f,.25*f,.242*f,c,9,5);
   orb(.23*f,.47*f,0,.18*f,.187*f,.175*f,c,8,5);
   rod([.342*f,.44*f,0],[.598*f,.42*f,0],.084*f,'f68638',6,.033*f);
   for(let s of [-1,1])orb(.287*f,.52*f,s*.14*f,.034*f,.034*f,.034*f,ink,5,3);
   for(let s of [-1,1])rod([-.29*f,.071,.12*s*f],[-1.23*f,.071,.48*s*f],.027,milk,4,.003);
   finish(()=>at(x+.47*sin(time*.38+i*.14),z+1.05*sin(time*.6+i),.05+.023*sin(2.87*time+i),PI/2+.36*cos(time+i)))
 }
}
// Edge of the square, small businesses and overhead trolley lines.
function street(){
 storefront(11.73,-10.82,'ПРЕСА','476d8a',PI/2,'ВПЕРЕД');
 place(11.73,-10.82,()=>flatsAbove(4.41,'ddccb7'),PI/2);
 solid(11.73,-10.82,5.54,3.91,upperRoof(4.41)+.31,PI/2);
 apartment(11.85,-3.81,7.38,7.14,PI/2,'e2c995');
 storefront(11.55,4.68,'КАВА',rust,-PI/2);
 place(4.16,3.77,()=>{
   box(0,.25,0,3.68,.35,.56,'a48878');
   box(0,.849,0,3.58,.97,.21,'2f706f');
   sign('БАХМУТ',0,.86,.13,.54,white,1.06);
   for(let j of [-1,1])orb(j*.184,1.72,0,.241,.259,.16,'e44843',10,6);
   tri([-.42,1.67,.04],[0,1.28,.04],[.42,1.67,.04],red)
 },-.28);solid(4.16,3.77,3.66,.6,1.88,-.28);
 finish()
}
function tower(){
 const x=stationX+8,z=-27,brick='b6654c',trim='d58864';
 solid(x,z,3.84,3.84,11.36);
 place(x,z,()=>{
   cyl(0,3.6,0,2.1,7.84,brick,12,1.78);
   for(let y of [.37,.83,6.64,7.28])cyl(0,y,0,y>2?1.98:2.21,.25,trim,12);
   cyl(0,7.62,0,1.89,.81,trim,12,2.52);
   cyl(0,9.2,0,2.52,2.6,brick,12);
   cyl(0,10.53,0,2.61,.32,trim,12);
   cyl(0,11.4,0,2.82,1.57,'51716f',12,.604);
   cyl(0,12.24,0,.648,.56,iron,8);cyl(0,12.71,0,.849,.51,'466667',8,.04);
   for(let i=0;i<12;i++)object(local(0,0,0,0,(i+.5)*PI/6),()=>{
     box(.61,9.28,2.43,.14,2.45,.19,trim);
     arched(0,8.54,2.451,.65,1.54,trim,iron);
     if(i%2){
       arched(0,3.8,1.921,.64,1.83,trim,iron);
       panel(0,4.72,1.99,.39,1.31,glass)
     }
   });
   for(let t of [0,PI])object(local(0,0,0,0,t),()=>arched(0,.21,2.07,1.41,2.61,trim,iron))
 });
 patch(x-2.1,x+2.1,-40,-24,.047,walkway,1);
 for(let j of [-1,1]){tree(x+j*4.46,-27.8,5.2,1);lantern(x+2.82*j,-30.68)}
 finish(null,normal(x,z),15)
}
// Three recessed arches, the brick gables and dormer windows of the winery.
// The winery faces the square. The rear service lane looks onto the long
// street. Model each bay in its wing's local frame to follow the curvature.
function cellarWall(w,door=false){
 const brick='a2563d',warm='f4d5a4',sill='bc7554',metal='3d5954';
 panel(0,.21,.026,w,.997,'877062');
 for(const y of [.708,5.37,5.528])box(0,y,.074,w,.108,.14,y<1?sill:warm);
 const bays=door?5:3,step=w/bays;
 for(let i=0;i<=bays;i++){
   const x=(i-bays/2)*(w-.36)/bays;
   box(x,2.73,.054,.32,5.78,.155,brick);
   for(let j=0;j<14;j++)panel(x,.94+j*.31,.14,.32,.023,sill);
   box(x,.312,.126,.472,.941,.29,'866359');
   for(const y of [.77,5.16])box(x,y,.139,.485,.135,.319,warm)
 }
 for(let i=0;i<bays;i++){
   const x=step*(i-(bays-1)/2);
   if(door&&abs(x)<.1){
    arched(0,.024,.153,1.904,4.88,brick,metal);
    for(let k=-4;k<=4;k++)panel(k*.181,1.89,.204,.158,3.77,k%2?'436a61':'497467');
    for(let k of [-1,1]){
      rod([.72*k,.45,.227],[.09*k,3.17,.227],.07,metal,4);
      panel(.083*k,1.56,.237,.048,.402,gold);
      rod([k*.989,3.438,.14],[k*.989,3.96,.911],.041,iron,5)
    }
    box(0,4.013,.53,2.327,.119,1.047,metal);
    box(0,.068,.427,2.197,.18,.682,stone);
    continue
   }
   const ww=door?1.168:1.48;
   arched(x,1.267,.061,ww,3.505,brick,'344b50');
   for(let j of [-1,1])for(let k=0;k<3;k++){
     const u=x+j*(ww-.27)*.246,y=1.769+k*.811;
     panel(u,y,.117,(ww-.28)*.45,.756,k===2?'65888b':k===0?'3e5b62':'507276');
     if(k===2)quad([u-.135,y+.06,.123],[u+.01,y+.35,.123],[u+.122,y+.35,.123],[u-.02,y+.06,.123],'8dadab')
   }
   box(x,1.22,.153,ww+.174,.122,.294,warm);
   for(let j=-4;j<=4;j++){
    const a=j*.341;
    object(local(x+sin(a)*ww*.55,4.77-ww*.5+cos(a)*ww*.55,.101,0,0,-a),()=>{
     panel(0,0,.016,.179,j===0?.291:.17,j===0?warm:sill)
    })
   }
 }
 for(let s of [-1,1]){
   const x=s*(w/2-.2);
   box(x,3.21,.332,.071,.09,.486,iron);
   box(x,2.948,.518,.219,.454,.221,'ffdb83');
   for(let y of [2.69,3.18])box(x,y,.518,.321,.069,.31,metal)
 }
}
function wineryLane(){
 const x=wineryX;
 patch(x-12.94,x+12.74,-17.91,-15.23,.093,'cbbca1',.61);
 for(let k=-16;k<=16;k++)patch(x+k*.744-.017,x+k*.744+.017,-17.86,-15.39,.102,'b8a989',.51);
 for(let s of [-1,1]){
   const u=x+s*8.42;
   place(u,-11.55,()=>{
     object(local(0,0,-3.372,0,PI),()=>cellarWall(6.89));
     object(local(s*3.448,0,0,0,s*PI/2),()=>cellarWall(6.74))
   });
   planter(x+s*10.306,-15.836,PI,s<0?'c34240':'e67e65',2.14);
   place(x+s*2.188,-15.68,()=>{
     for(let j=0;j<2;j++){
       const u=s*j*.94,r=j?.361:.437,y=j?.93:1.17;
       cyl(u,y*.244,0,r*.86,y*.54,'985437',12,r);
       cyl(u,y*.75,0,r,y*.51,'bd7540',12,r*.86);
       for(let k of [.121,.342,.699,.927])cyl(u,k*y,0,r*(k<.2||k>.8?.934:1.01),.067,iron,12);
       cyl(u,y,0,r*.78,.04,'6f5434',12);
       blooms(u,y,.06,.564,j?red:paper,6)
     }
   },PI);
   solid(x+s*1.735,-15.68,1.78,.861,1.22)
 }
 place(x,-11.55,()=>object(local(0,0,-3.248,0,PI),()=>cellarWall(9.73)));
 bicycle(x+4.54,-15.807,PI-.021);
 finish()
}
const wineryX=80;
function winery(){
 const x=wineryX,z=-11.55,brick='925745',ochre='e2bd83',roof='855343';
 patch(x-12,x+12,-15.78,10,.071,'cebcaa',1.04);
 for(let j of [-1,1])patch(x+j*4.83-1.06,x+j*4.83+1.06,-3.19,8.55,.088,'8ab08b',.91);
 solid(x,z-1,9.58,4.54,8.99);
 place(x,z,()=>{
   box(0,2.74,-1,9.73,6.63,4.49,ochre);
   tileRoof(0,0,10.08,7.48,6.11,2.28,roof);
   tri([-5.14,6.08,3.77],[0,9.08,3.77],[5.14,6.08,3.77],brick);
   for(let j of [-1,1]){
    quad([j*5.21,6.12,3.93],[0,9.14,3.93],[0,9.14,-1.89],[j*5.21,6.12,-1.89],roof);
    rod([0,9.14,3.96],[5.21*j,6.12,3.96],.079,milk,5)
   }
   box(0,6.02,2.46,10.06,.25,2.71,milk);
   for(let i of [-1,0,1]){
     const u=3.08*i;
     panel(u,1.32,1.27,1.6,2.98,'754138');
     panel(u,1.5,1.31,1.24,2.24,ink);panel(u,1.51,1.34,.066,2.32,wood);
     panel(u,4.46,1.28,1.27,1.55,iron);
     panel(u,4.46,1.31,.075,1.55,wood);
     for(let j=0;j<14;j++){
       const p=(k,w)=>[u+1.235*cos(PI*k/14),4.14+1.235*sin(PI*k/14),w];
       let a=p(j,3.71),b=p(j+1,3.71);
       quad(a,b,[b[0],5.99,b[2]],[a[0],5.99,a[2]],ochre);
       quad(a,b,p(j+1,1.25),p(j,1.25),brick)
     }
   }
   for(let j of [-1.5,-.5,.5,1.5]){
     const a=j*3.08;
     box(a,1.96,2.46,.61,4.43,2.52,brick);
     box(a,5,2.46,.61,1.82,2.52,ochre);
     box(a,.18,2.46,.8,.63,2.6,stone);
     for(let i=0;i<10;i++)panel(a,3.96-i*.35,3.74,.62,.028,'c38264')
   }
   box(0,7.03,3.87,5.75,1.01,.17,'3c423e');
   sign('АРТВАЙНЕРІ',0,7.05,3.979,.523,'fada87',.917);
   for(let i of [-1,0,1])orb(.35*i,7.73+.13*(1-abs(i)),3.92,.145,.15,.125,gold)
 });
 for(let j of [-1.5,-.5,.5,1.5])solid(x+j*3.08,z+2.46,.64,2.56,6.02);
 for(let s of [-1,1]){
  place(x+8.42*s,z,()=>{
   box(0,2.67,0,6.89,6.79,6.74,ochre);
   tileRoof(0,0,7.1,7.04,6.04,1.56,roof);
   box(0,6.06,0,7.16,.195,7.15,milk);
   for(let j of [-1,1]){
     const u=1.61*j;
     box(u,3.13,3.41,1.37,4.66,.23,brick);
     panel(u,3.13,3.55,1.15,4.39,glass);
     for(let h of [2.17,3.97])panel(u,h,3.57,1.23,.13,wood);
     tri([u-1.46,6.14,3.52],[u,7.99,3.52],[u+1.46,6.14,3.52],brick);
     arched(u,6.21,3.54,1.06,1.07,wood,iron);
     for(let k of [-1,1]){
       quad([u+k*1.52,6.16,3.64],[u,8.06,3.64],[u,8.06,-.24],[u+k*1.52,6.16,-.24],roof);
       rod([u+k*1.52,6.16,3.68],[u,8.06,3.68],.065,milk,5)
     }
   }
  });solid(x+8.42*s,z,6.87,6.8,7.34);
  for(let j=0;j<3;j++){
    tree(x+s*5.05,-5.68+3.72*j,4.93-j*.38,1);roses(x+8.61*s,-5+j*3.57)
  }
  lantern(x+3.52*s,3.68);bench(x+6.64*s,4.75,-s*PI/2);
  tree(x+7.1*s,-16.61,4.15)
 }
 finish(null,normal(x,z),23);
 wineryLane()
}
// Use the same bank and pond axes as river(), pond() and shoreCollision().
// Crops are confined to the combine field. Shore reeds have their own layout.
function waterAt(x,z,margin=0){
 const lon=angle((x-52)/R)*R;
 if(abs(z)<=51+margin&&abs(lon)<=4+margin/cos(z/R))return true;
 const p=normal(x,z);
 if(p[2]>-.9)return false;
 const [u,v]=northEnd.localPoint(p);
 return Math.hypot((u+2)/(10.08+margin),(v+.71)/(3.698+margin))<=1
}
function gardens(){
 // Leave the park lawn continuous. Vary small drifts, not the ground tiles.
 const saved=seed;seed=38297;
 for(let j=0;j<48;j++){
  const x=half*(j/24-1)+rand(-2,2),z=rand(-49.4,-43.6);
  const [u,v]=northEnd.localPoint(normal(x,z));
  if(waterAt(x,z,2.35)||abs(u+3.48)<3.91&&v>0||
    v>12&&u>-4&&u<13&&abs(v-14.19-(u+3.55)*.486)<2.54)continue;
  if(j%3===0&&roadsideClear(x,z,1.62))tree(x,z,rand(3.2,4.81),j%2);
  const col=pick(['fff1c2','f6eab8','e79875','f5d67d']);
  for(let i=0;i<16;i++){
   const [a,b]=offsetPoint(x,z,.42,rand(-1.91,1.91),rand(-1.2,1.2));
   if(waterAt(a,b,.92)||onRoad(a,b,1.02))continue;
   place(a,b,()=>{
     tuft(0,.019,0,rand(.135,.345));
     if(i%3===0)poppy(.071,.028,.03,rand(.226,.429),col)
   },rand(0,TAU))
  }
  if(j%6===5)finish()
 }
 finish();seed=saved
}
