// An original miniature of Bakhmut. North is -z, east is +x on the centre of the globe. The blocks have independent scales.
const milk='f5f2e3',butter='e3d7b9',apricot='d8ad93',red='df4941',gold='ffbd32',blue='398ac2',iron='384e52',ink='283e42',glass='50767c',wood='ad623c',jade='418578',rust='a94635',water='4abbb7';
const asphalt='728d8d',walkway='d6d9c9',stone='b5a497',white='fffdf2';
const half=R*PI;
const parkX=-35.2, yardX=-94, fieldX=-36, worksZ=28, eastBank=56,westBank=48;
const crossings=[[-21,2.44],[0,1.86]];
function land(){
 // Leave a real opening in the shell for the district heating trench.
 const grass='89ba8c';
 for(const [x0,x1,z0,z1] of [[-half,half,-half/2,worksZ-1.45],[-half,half,worksZ+1.45,half/2],
  [-half,-5,worksZ-1.45,worksZ+1.45],[5,half,worksZ-1.45,worksZ+1.45]])patch(x0,x1,z0,z1,0,grass,1.42);
 streetNetwork();
 patch(-12.33,12.33,-15,10,.10,(i,j)=>pick(['dfd9cd','dcd7cb','dcd7cb','ddd6cb','d8d2c8']),1.02);
 for(let s of [-1,1]){
   patch(min(s*6,s*10.9),max(s*6,s*10.9),-4,8.3,.127,'87b58b',.9);
   patch(s*5.5-.12,s*5.5+.12,-4,10,.135,stone);
 }
 for(let j=0;j<4;j++)patch(-5.4,5.4,5.89+j*1.38,6.04+j*1.38,.127,'bf9d92',1);
 for(let s of [-1,1])for(let a of [3.64,4.14])patch(s*a-.099,s*a+.099,-3,9.97,.132,'c59488',.92);
 for(let j=-5;j<=5;j++)patch(j-.015,j+.015,-3,9.97,.115,'b9b1a9',.82);
 finish();
}
function cylAt(x,z,h,c){rod(surface(x,z,.04),surface(x,z,h),.055,c,5)}
function palace(){
 const cx=0,cz=-8.2;
 solid(cx,cz,17.8,7.4,6.6);solid(0,-4.45,9,3,6.7);
 place(cx,cz,()=>{
   box(0,2.36,0,17.5,6,7,'dccab6');
   box(0,-.18,0,17.85,1.6,7.18,'a28a7c');
   box(0,5.46,0,17.9,.34,7.4,milk);box(0,5.72,0,17.95,.22,7.42,'a4614c');
   tileRoof(0,0,17.99,7.52,5.78,1.17,'b76752');
   for(let i=-7;i<=7;i++){
    let x=i*1.13;
    for(let s of [1,-1]){
     if(s===1&&abs(i)<4)continue;
     for(let y of [1.29,3.92]){
       panel(x,y,3.51*s,.81,1.77,milk);panel(x,y,3.53*s,.64,1.57,glass);
       panel(x,y+.27,3.55*s,.66,.073,milk);panel(x,y,3.55*s,.045,1.55,milk)
     }
    }
   }
   for(let s of [-1,1]){
    for(let i=-2;i<=2;i++)for(let y of [1.28,3.86])box(s*8.76,y,1.27*i,.05,1.66,.74,glass);
    box(6.4*s,2.53,3.61,4.8,.17,.38,'fae8c6');
    for(let x of [4.8,8.39])box(x*s,2.75,3.59,.35,5,.35,milk);
    box(s*6.58,1.25,3.63,1.11,1.89,.14,iron);
    box(s*6.58,2.46,3.9,2.97,.15,1.15,milk);
    for(let i=0;i<=10;i++)box(s*6.58-1.4+.28*i,2.8,4.43,.093,.61,.08,milk)
    box(s*6.58,3.11,4.43,2.96,.095,.14,milk);
   }
   box(0,2.74,3.63,8.34,5.36,.29,'b7937e');
   for(let x of [-2.54,0,2.54]){
     box(x,1.55,3.82,1.65,2.37,.14,butter);
     box(x,1.52,3.9,1.45,2.25,.08,'40595e');
     box(x,1.38,3.96,.08,2.04,.08,wood);
     box(x,2.24,3.96,1.47,.076,.08,wood);
     box(x,4,3.86,1.41,1.59,.18,glass);
     box(x,4,3.98,.09,1.61,.06,'fae8c6');
   }
   for(let i=0;i<5;i++)box(0,.345-i*.095,5.12+i*.26,9.45+i*.134,.29,.64,i%2?walkway:'dfc7a1');
   for(let s of [-1,1])for(let j of [1.29,3.73]){
     let x=j*s;
     cyl(x,2.9,5,.266,4.87,milk,10,.214);
     for(let y of [.56,.77,5.06,5.25])box(x,y,5,.602,.175,.61,milk)
   }
   box(0,5.44,4.36,8.92,.47,2.3,butter);box(0,5.73,4.37,9.15,.18,2.45,milk);
   box(0,6.17,4.08,8.69,.89,2.91,'dbc5b2');
   for(let z of [5.58,2.9])tri([-4.55,6.51,z],[0,8.73,z],[4.55,6.51,z],milk);
   tri([-4.02,6.57,5.61],[0,8.41,5.61],[4.02,6.57,5.61],'dbc5b2');
   retrace(-4.52,5.714,4.541,5.705,5.61,.019);
   retrace(-4.427,5.284,4.429,5.277,5.519,.023);
   for(const side of [-1,1]){
     retrace(.013,8.636,side*4.272,6.592,5.599,.024);
     retrace(side*3.914,5.777,side*3.918,6.581,5.728,.02);
   }
   for(let i=0;i<18;i++){
    let a=i*PI/18,b=a+PI/18;
    let pt=(t,r,z)=>[r*cos(t),5.81+r*.66*sin(t),z];
    tri([0,5.81,5.647],pt(a,2.69,5.647),pt(b,2.69,5.647),glass);
    quad(pt(a,2.69,5.67),pt(a,3.02,5.67),pt(b,3.02,5.67),pt(b,2.69,5.67),milk)
   }
   for(let i=-3;i<=3;i++){
    let h=1.73*sqrt(1-(i*.27)**2);
    panel(i*.728,5.81+h/2,5.697,.091,h,milk)
   }
   for(let s of [-1,1]){
     box(3.82*s,6.17,5.57,.37,.95,.3,milk);
     quad([0,8.87,5.82],[s*4.7,6.61,5.82],[s*4.7,6.61,1],[0,8.87,1],'a95e4c');
     rod([0,8.81,5.87],[s*4.7,6.55,5.87],.115,milk,5)
   }
   // Tower and four clock faces
   box(0,7.39,3.12,3,3.1,3.15,apricot);
   object(local(0,3.47,2.52),()=>{
   box(0,7.04,.6,3,2.72,3.15,'dbcabe');box(0,8.48,.6,3.36,.27,3.47,milk);
   for(let i=0;i<4;i++)object(local(0,0,.6,0,i*PI/2),()=>{
      for(let s of [-1,1]){
        box(1.27*s,7.1,1.58,.22,2.53,.19,milk);
        retrace(1.212*s,6.137,1.223*s,8.331,1.682,.021)
      }
      retrace(-1.62,8.425,1.63,8.416,1.742,.022);
      rod([0,7.27,1.57],[0,7.27,1.69],.938,iron,28);
      rod([0,7.27,1.7],[0,7.27,1.735],.817,white,28);
      for(let j=0;j<12;j++)rod([sin(j*PI/6)*.68,7.27+.68*cos(j*PI/6),1.75],[sin(j*PI/6)*.765,7.27+.765*cos(j*PI/6),1.75],.025,iron,4);
      rod([0,7.27,1.77],[-.37,7.52,1.77],.046,ink,5);rod([0,7.27,1.77],[.51,7.58,1.77],.037,ink,5)
   });
   object(local(0,8.65,.6,0,PI/4),()=>cyl(0,.74,0,2.56,1.41,'ac624f',4,.19));
   cyl(0,11.25,.6,.046,2.31,iron,6);
   });
 });
 finish();
 for(let i=0;i<12;i++){
   for(let j=0;j<2;j++)panel((i+.5)*.225,15.68-(j+.5)*.64,3.12,.234,.656,j?'ffd341':'2487d2');
   finish(()=>{
     const wave=u=>.185*sin(time*3+u*.55)*u/12;
     const m=local(0,0,wave(i)-i*(wave(i+1)-wave(i)));m[2]=(wave(i+1)-wave(i))/.225;
     return combined(at(cx,cz),m)
   });
 }
}

function tree(x,z,h,type=0){
 if(waterAt(x,z,.62))return;
 const sc=h/4,canopy=pick(['59a888','5caa82','73b992','529e83','47917a','81b978']);
 place(x,z,()=>{
   cyl(0,.29*h,0,.165*sc,h*.64,'775039',6,.10*sc);
   leafFans(h,type,canopy);
   if(type===1){
    orb(0,h*.58,0,.74*sc,h*.46,.75*sc,pick(['378669','559771','498568']),7,5,.14);
    for(let s of [-1,1])orb(.34*sc*s,h*.43,.14*sc*s,.49*sc,h*.25,.58*sc,'549476',6,4,.16);
   }else if(type===2){
    orb(0,h*.72,0,.93*sc,h*.358,1.18*sc,pick(['9bb561','b3c46d','92ba75']),8,5,.17)
   }else{
    orb(0,h*.69,0,1.44*sc,h*.385,1.43*sc,canopy,8,5,.2);
    for(let j of [0,1,2]){
      const dx=cos(j*2.1)*sc,dz=sin(j*2.1)*sc;
      rod([0,h*.27,0],[dx,h*.61,dz],.076*sc,wood,4,.046*sc);
      orb(dx,h*rand(.52,.72),dz,sc*.84,sc*.97,sc*.86,tint(canopy,rand(.82,1.12)),6,4,.17)
    }
   }
 });
 if(h>2.2)solid(x,z,.3,.3,h)
}
// The old facade templates use compressed storeys. Convert them in the
// building's own vertical frame, keeping footprints and planted streets fixed.
const floorPitch=2.76,seatHeight=.48;
function levelsFor(h){return Math.round(h/1.74)}
function flatHeight(h){return levelsFor(h)*floorPitch}
function facadeFrame(h,build){
 object(frame(X,mul(Y,flatHeight(h)/h),Z),build)
}
function apartment(x,z,w,h,turn=0,paint=null,artSide=0){
 const c=paint||pick(['c2c2ae','b8a59d','ddcabc','ddd6c4','c4ccc9','ceb798']),roof=pick(['617e76','928579','9c6551','737e79']),d=4.6;
 place(x,z,()=>{
  facadeFrame(h,()=>{
  box(0,h/2-.32,0,w,h+.64,d,stucco(c));
  box(0,h+.06,0,w+.26,.19,d+.25,roof);
  box(0,h+.27,0,w-.24,.27,d-.18,'839089');
  box(w*.21,h+.51,0,1.6,.65,1.28,roof);
  const count=Math.floor(w/1.58),levels=levelsFor(h);
  weatherHouse(x,z,w,h,d,c,artSide,levels,count);
  retrofit(x,z,w,h,count,levels,artSide);
  for(let i=0;i<count;i++){
   let xx=w*((i+.5)/count-.5);
   for(let k=0;k<levels;k++)for(let side of [-1,1]){
    const y=(k+.54)*h/levels;
    panel(xx,y,side*2.315,.87,.96,milk);panel(xx,y,side*2.33,.72,.8,pick([glass,iron,'739798']));
    if(i%3===0&&k>0&&side===1)summerBalcony(xx,y,paint?'60b3bd':pick([milk,apricot,'7eacaa']),abs(Math.round(x*13+z*17))+i*3+5*k);
    if(side===1)panel(xx+.08,y,2.36,.062,.81,milk)
   }
  }
  for(let s of [-1,1])if(s!==artSide)object(local(s*w/2,0,0,0,s*PI/2),()=>{
   for(let k=0;k<levels;k++)for(let t of [-1,1]){
    const y=(k+.5)*h/levels,trim=(k+t+count)%4?milk:'b7a38b';
    panel(t,y,.012,.839,.966,trim);
    panel(t,y,.022,.729,.837,(count+k+s*t)%3?glass:'739798');
    panel(t+.109,y,.029,.052,.85,trim);
    if((k+t)%2)panel(t,y+.18,.028,.731,.045,trim)
   }
  });
  });
  box(0,1.134,2.35,1.34,2.265,.21,iron);
  panel(0,1.2,2.462,1.17,2.068,'54665f');
  panel(0,1.2,2.467,.041,2.068,ink);
  box(.169,1.15,2.491,.045,.282,.046,milk);
  box(0,2.373,2.67,1.97,.136,1.07,roof);
  porch(w,2.32,true);
 },turn);
 solid(x,z,w,d+.1,flatHeight(h)+.4,turn)
}

function house(x,z,turn=0){
 const w=4.42,c=pick([apricot,'ecdbad','afd5c2','f6be8f','e1b596']),roof=pick([rust,'527d74','c96c46','718788']);
 place(x,z,()=>{
   object(frame(X,mul(Y,1.14),Z),()=>{
   box(0,1.04,0,w,2.65,3.5,stucco(c));box(0,.18,0,w+.12,.43,3.61,stone);
   weatherHouse(x,z,w,2.365,3.5,c,0,1,2);
   for(let s of [-1,1]){
    tri([s*2.21,2.36,-1.76],[s*2.21,3.52,0],[s*2.21,2.36,1.76],c);
    quad([-2.44,2.28,s*2.08],[2.44,2.28,s*2.08],[2.44,3.65,0],[-2.44,3.65,0],roof);
    for(let t of [-1,1]){panel(t*1.31,1.29,s*1.76,.98,1.2,milk);panel(t*1.31,1.29,s*1.79,.79,.96,glass);panel(t*1.31,1.29,s*1.81,.069,.97,milk)}
    box(s*2.22,1.31,0,.035,1,.85,glass);
   }
   box(1.43,3.17,-.71,.48,1.56,.52,'b5765b');box(0,.96,1.79,.83,1.99,.11,jade);
   porch(w,1.79,false)
   });
 },turn);solid(x,z,w,3.68,4.16,turn)
}
function lantern(x,z){
 place(x,z,()=>{
  cyl(0,1.59,0,.068,3.23,iron,6,.046);cyl(0,.39,0,.14,.74,iron,6,.08);
  for(let s of [-1,0,1]){
    if(s)rod([0,2.5,0],[s*.38,2.92,0],.047,iron);
    cyl(s*.38,s?2.95:3.22,0,.118,.11,iron,6);
    orb(s*.38,s?3.18:3.49,0,.205,.23,.205,white)
  }
 });solid(x,z,.17,.17,3.2)
}
function bench(x,z,a){
 place(x,z,()=>{
   for(let i=-1;i<=1;i++)box(0,seatHeight-.042,i*.18,2.1,.084,.16,wood);
   for(let s of [-1,1]){box(.78*s,.271,0,.092,.502,.48,iron);box(.78*s,.628,-.22,.08,.72,.092,iron)}
   for(let i=0;i<2;i++)box(0,seatHeight+.258+.21*i,-.27,2.11,.176,.084,'c58349');
 },a);solid(x,z,2.1,.61,1,a)
}
function roses(x,z){
 place(x,z,()=>{
  cyl(0,.18,0,1.05,.24,walkway,12);
  orb(0,.36,0,1.02,.42,.98,'498a4f',9,4,.17);
  for(let i=0;i<22;i++){
   const a=i*2.4,r=sqrt(rand())*.83;
   orb(r*cos(a),.8-r*r*.36,r*sin(a),.137,.135,.135,pick(['e03037','f7907b','fb5352','bb3245']),5,3);
  }
 });solid(x,z,1.7,1.7,1)
}
function fountain(){
 const z=1.95;
 place(0,z,()=>{
   cyl(0,.16,0,2.59,.3,'c38b6e',40);cyl(0,.36,0,2.43,.29,milk,40);
   cyl(0,.503,0,2.22,.04,water,40);
   cyl(0,.87,0,.49,.73,stone,12,.22);cyl(0,1.32,0,.28,.36,milk,18,.87);
   cyl(0,1.51,0,.82,.04,water,22)
 });solid(0,z,4.55,4.55,1.55);
 finish();
 for(let j=0;j<9;j++){
   const start=j===8?1.54:.54,r=j===8?0:1.93,dr=j===8?0:-1.4,h=j===8?.93:1.07;
   const pos=k=>[(r+dr*k)*cos(j*PI/4),start+4*k*(1-k)*h+.89*k*(j===8?0:1),(r+dr*k)*sin(j*PI/4)];
   for(let k=0;k<10;k++)rod(pos(k*.1),pos((k+1)*.1),.032,j===8?'88d8ed':'b0ede6',5,.039,false);
 }
 finish(()=>at(0,z,.032*sin(5*time)));
 for(let k=0;k<5;k++){
  for(let j=0;j<12;j++)orb(rand(-.34,.34),rand(2.06,2.48),rand(-.34,.34),.041,.061,.042,white,4,3);
  finish(()=>at(0,z,.185*sin(5*time+k*1.3),time+k))
 }
}
function ferris(){
 const x=parkX,z=-10.85,r=5.76,y=7,origin=at(x,z,.1,-.35);
 solid(x,z,7.1,4.1,13,-.35);
 object(origin,()=>{
   box(0,.13,0,7.3,.48,4.23,milk);
   for(let i of [-1,1])for(let j of [-1,1]){
    rod([i*2.72,.27,j*1.63],[0,y,j*.74],.18,red,7,.13);
    rod([i*2.72,.27,j*1.63],[i*2.72,.27,-j*1.63],.144,jade)
   }
   rod([0,y,-1.19],[0,y,1.19],.46,'f6af2c',12)
 });finish();
 const pt=(i,z,rad=r)=>[rad*cos(i*TAU/16),rad*sin(i*TAU/16),z];
 for(let j=0;j<16;j++){
   for(let s of [-.53,.53]){
     rod(pt(j,s),pt(j+1,s),.096,white,6);
     rod(pt(j,s,r*.87),pt(j+1,s,r*.87),.056,red,5);
     rod([0,0,s],pt(j,s),.045,milk,5);
     rod(pt(j,s),pt(j+1,s,r*.87),.041,red,4)
   }
   rod(pt(j,-.54),pt(j,.54),.067,iron,5)
 }
 finish(()=>combined(origin,local(0,y,0,0,0,time*.118)));
 for(let j=0;j<16;j++){
   const c=[gold,red,jade,blue][j%4];
   box(0,-.62,0,.9,.42,1.2,c);box(0,.05,0,1,.12,1.29,milk);
   for(let s of [-1,1])for(let k of [-1,1])box(s*.37,-.25,k*.54,.05,.55,.05,iron);
   finish(()=>combined(origin,local(cos(j*PI/8+time*.118)*r,y+sin(j*PI/8+time*.118)*r,0)))
 }
}

function bus(){
 trolleyWires();finish();
 box(0,1.07,0,6.42,1.71,1.7,'ffbd36');box(0,.44,0,6.45,.35,1.73,'237fa2');
 box(0,1.94,0,6.32,.125,1.74,'f9eed5');box(0,2.1,0,2.1,.2,1.32,'839089');
 for(let s of [-1,1]){
   for(let j=-3;j<=3;j++)panel(.895*j,1.36,.865*s,.79,.83,iron);
   box(s*3.212,1.36,0,.03,.8,1.49,glass);
   box(s*3.23,.4,0,.11,.18,1.75,iron);
   for(let j of [-1,1]){
     rod([s*2,.37,j*.8],[s*2,.37,j*.93],.36,ink,12);
     rod([s*2,.37,j*.94],[s*2,.37,j*.96],.18,'839089',10);
     box(s*3.23,.66,j*.6,.065,.15,.32,s>0?milk:red)
   }
   rod([.34,2.16,.21*s],[-3.81,3.45,.27*s],.042,iron,4)
 }
 finish(()=>trolleyPose(trolleyDistance));
}
function city(){
 land();palace();fountain();ferris();bus();tower();bazaar();roseWalk();river();street();winery();gardens();
 for(let s of [-1,1]){
  for(let z of [-2,1.6,5.3,8.64]){
    if(z!==8.64)roses(7.31*s,z);
    if(z>8&&s>0)tree(s*10.53,z,rand(4.5,6.25),1)
  }
  for(let z of [-2.67,2.65,8.57])lantern(s*5.91,z);
  for(let z of [-.34,5.65])bench(5.62*s,z,-s*PI/2);
  for(let z of [-10.6,-5.67])tree(8.73*s,z,rand(5.73,7.81),1);
 }
 finish();
 // Lower park between the railway and Myru, north-west of the square.
 patch(-45,-25,-1.4,1.13,.067,walkway,1);
 patch(parkX-1.55,parkX+1.55,-9,9.96,.08,walkway,1);
 for(let j=0;j<44;j++){
   const a=rand(-44.6,-28.7),b=rand(-14.82,9);
   if(abs(a+29.58)<1.79||abs(b)<2||abs(a-parkX)<3.54||Math.hypot(a-parkX,b+10.85)<6.6)continue;
   tree(a,b,rand(3,5.5),j%4===0)
 }
 bench(parkX-3,1.41,PI);bench(parkX+2.58,1.41,PI);lantern(parkX+1.28,1.47);
 finish();
 finish();townDetails();courtyard();repairs();country();station();coachStop();districts();plantedStreets();marketGarden();finish();outerDistricts();streetDetails();streetSeats()
}
