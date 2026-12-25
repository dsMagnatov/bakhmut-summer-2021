// Local signs, gardens and summer street scenes.
const flowerX=28;
function tuft(x,y,z,h){
 const k=rand(0,TAU);
 for(let i=0;i<4;i++){
   const a=k+i*2.4,r=h*rand(.33,.82),u=cos(a)*r,v=sin(a)*r;
   tri([x-v*.21+u*.4,y,z+u*.21+v*.4],[x+v*.21+u*.4,y,z-u*.21+v*.4],[x+u,y+h*rand(.61,1.13),z+v],pick(['9abe58','70a852','52905f','a3be5d']))
 }
}
function poppy(x,y,z,h,c=red){
 const d=.112*h+.046,b=[x,y+h,z];
 tri([x-.017,y,z],[x+.018,y,z],b,'55834e');
 for(let i=0;i<5;i++){
   const tip=(a,r,u)=>[x+d*r*cos(a),y+h+d*(u+.48*sin(a)),z+d*r*sin(a)];
   let a=i*TAU/5;
   quad(b,tip(a-.94,.68,.23),tip(a,1,.51),tip(a+.87,.77,.27),c)
 }
 tri([x-d*.41,y+h+.33*d,z],[x+d*.39,y+h+.24*d,z],[x,y+h+.31*d,z+d*.44],c===white?gold:'593d38')
}
function pickets(x,y,z,w,c){
 const n=Math.round(w/.231);
 for(const h of [.19,.45])box(x,y+h,z,w,.071,.07,'816453');
 for(let j=0;j<n;j++){
   let a=x-w*.5+w*(j+.5)/n,h=y+.61+.056*cos(j*1.1);
   quad([a-.082,y,z+.05],[a+.082,y,z+.05],[a+.082,h,z+.05],[a-.082,h,z+.05],c);
   tri([a-.082,h,z+.05],[a,h+.098,z+.05],[a+.082,h,z+.05],c)
 }
}
function porch(w,z,flats){
 box(0,.067,z+.24,1.51,.22,.55,'b3a697');box(0,.015,z+.57,1.83,.159,.27,'ceb9a7');
 if(!flats){
   box(0,2.09,z+.31,1.44,.092,.78,'576d68');
   for(let s of [-1,1])rod([s*.55,1.73,z],[s*.55,2.06,z+.58],.037,milk,5)
 }
 const paint=pick(['f2ede0','6cafa2','4a8784']);
 for(let s of [-1,1]){
  let a=w*.5-.79,u=s*(.89+a*.5),drop=-(u*u+(z+.54)**2)/(2*R);
  orb(u,drop+.01,z+.42,a*.62,.13,.68,pick(['7fac65','8ab563','689858']),8,3,.08);
  for(let j=0;j<9;j++){
   let v=u+(j-4)*a*.108,q=z+rand(.26,.9),h=-(v*v+q*q)/(2*R);
   tuft(v,h+.047,q,rand(.25,.49));
   if(j%2===0)poppy(v,h+.065,q,rand(.29,.49),pick(['f46454','ffd356',white,'eb5281']))
  }
  if(!flats)pickets(u,drop-.044,z+1.07,a+.28,paint);
  else{
    orb(u,drop+.256,z+.34,a*.39,.402,.446,'418865',7,4,.23);
    box(u,drop+.09,z+.99,a+.34,.193,.098,'47a795')
  }
 }
}
function dalivia(){
 const x=flowerX,z=-31.72;
 patch(x-9,x+9,z-2.44,-24.22,.058,'d6cbbb',.94);
 storefront(x,z,'КВІТИ','b15c61',0,'ДАЛІВІЯ','30');
 solid(x,z,5.54,3.91,upperRoof(4.43)+.31);
 place(x,z,()=>{
   flatsAbove(4.43,'eccda5');
   box(0,4.295,2.682,4.847,.68,.21,'38665b');
   sign('КАВА І КВІТИ',-.236,4.303,2.804,.304,paper);
   cupIcon(1.996,4.213,2.817,.636);
   for(let s of [-1,1])for(let j=0;j<4;j++){
     let u=(1.026+j*.474)*s,h=.42+.087*sin(j*8),v=2.519+(j%2)*.42;
     cyl(u,h/2,v,.147,h,j%2?'648582':'eadfbb',8,.213);
     blooms(u,h,v,.452,[red,'ee92a2',paper,gold][(j+(s>0?1:0))%4],5)
   }
 });
 for(let s of [-1,1]){
   tree(x+(s<0?4.55:7.68)*s,z+1.14,5.81);roses(x+(s<0?2.87:6)*s,z+6.1);
   planter(x+3.49*s,z+5.44,-s*.23,s===1?red:'ed96af',1.29)
 }
 sidewalkBoard(x-2.04,z+4.454,.36,'КВІТИ',jade);
 umbrella(x+5.97,z+4.51,'d15a55');bicycle(x-3.34,z+1.41,.71);finish()
}
function tyreArch(x,z,c){
 place(x,z,()=>{
   for(let i=0;i<9;i++){
     const p=(k,r,v)=>[cos(k*PI/9)*r,sin(k*PI/9)*r-.035,v];
     for(let v of [-.088,.088])quad(p(i,.215,v),p(i+1,.215,v),p(i+1,.352,v),p(i,.352,v),c);
     for(let r of [.215,.352])quad(p(i,r,-.088),p(i,r,.088),p(i+1,r,.088),p(i+1,r,-.088),r>.3?c:ink)
   }
 })
}
function slide(x,z){
 place(x,z,()=>{
   for(let s of [-1,1]){
     const v=.53*s;
     for(let b of [-1.6,-.61]){
       rod([v,-.08,b],[v,2.86,b],.066,red);orb(v,2.882,b,.099,.099,.099,gold)
     }
     rod([v,.014,-2.72],[v,2.66,-1.61],.07,blue);
     rod([v,2.85,-1.59],[v,2.85,-.59],.063,red);
     for(let j=0;j<5;j++)rod([v,2,-1.51+.216*j],[v,2.79,-1.51+.216*j],.032,gold,5);
     rod([v,2.12,-.57],[v,.421,1.86],.1,'419fc2');
     rod([v,.421,1.86],[v,.368,2.47],.098,blue);
     rod([v,0,1.88],[v,.418,1.88],.07,red)
   }
   for(let j=0;j<7;j++)box(0,.15+j*.292,-2.58+.138*j,.99,.085,.212,j%2?red:gold);
   box(0,1.912,-1.08,1.14,.18,1.05,red);
   quad([-.51,2,-.61],[.51,2,-.61],[.51,.313,1.88],[-.51,.313,1.88],'c8d4c9');
   box(0,.246,2.18,1.06,.112,.68,'c1cbc6')
 },-.41);solid(x,z,1.09,4.7,2.72,-.41)
}
function playground(x,z){
 const sw=x-3.53;
 patch(x-6.44,x+6.73,z-3.22,z+3.67,.061,()=>pick(['dfc99a','e1cba0','e6cfa3']),.87);
 slide(x+3.66,z-.51);
 for(let s of [-1,1])for(let q of [-1,1])
  rod(surface(sw+s*1.94,z+q*1.13,.04),surface(sw+s*1.94,z,3.52),.081,'3c99b0');
 rod(surface(sw-2.07,z,3.52),surface(sw+2.07,z,3.52),.105,red,8);
 solid(sw,z,3.91,2.14,3.51);
 const roundX=x+.15,roundZ=z+1.91;
 solid(roundX,roundZ,2.58,2.58,1.09);
 place(roundX,roundZ,()=>cyl(0,.558,0,.11,1.1,'44889b',8));finish();
 for(let j=0;j<4;j++)object(local(0,0,0,0,j*PI/2),()=>{
    rod([0,.26,0],[0,.26,1.18],.063,blue);box(0,.371,1.037,.852,.106,.448,j%2?red:gold);
    for(let s of [-1,1]){
     rod([s*.374,.33,1.166],[s*.374,.888,1.166],.041,red);
     rod([s*.374,.698,1.166],[s*.31,.652,.72],.036,red)
    }
    rod([0,.68,.67],[0,.296,.62],.038,blue);
    rod([-.373,.69,.661],[.373,.69,.661],.048,gold);
    box(0,.832,1.177,.85,.173,.083,j%2?red:gold)
 });
 finish(()=>at(roundX,roundZ,.073,.64*time));
 for(let s of [-1,1]){
   for(let j of [-1,1])rod([.409*j,0,0],[.409*j,-2.62,0],.027,'445861',5);
   box(0,-2.6,0,.922,.137,.451,jade);box(0,-2.38,-.188,.91,.213,.102,gold);
   finish(()=>combined(at(sw+s*.92,z,3.47),local(0,0,0,.41*sin(2.02*time+s*1.15))))
 }
 place(x-4.6,z+2.84,()=>{
   box(0,.126,0,2.34,.173,1.47,'f5d79b');
   for(let j of [-1,1]){
    box(j*1.175,.2,0,.203,.33,1.64,blue);box(0,.2,.762*j,2.34,.323,.189,red)
   }
   cyl(-.38,.37,.12,.146,.306,'df5848',8,.204);cyl(-.38,.534,.12,.155,.014,ink);
   orb(.51,.264,.046,.392,.203,.249,'e3ba7c')
 });solid(x-4.6,z+2.84,2.51,1.62,.43);
 for(let j=-4;j<=4;j++)tyreArch(x+3.99+j*.714,z+3.98,[iron,rust,'479593',gold][(j+4)%4]);
 finish()
}
function courtyard(){
 const x=yardX;
 patch(x-2.56,x+1.2,-13.18,10.01,.051,'98a39a',1);
 patch(x-13.66,x+13.66,5.1,7.11,.066,'9fa8a4',1);
 for(const j of [-1,1]){
   apartment(x+j*5.45,-12.16,9.34,9.74,0,'f3cf63');
   apartment(x+j*11,-1.59,10.74,8.89,-j*PI/2,j===1?'dd9871':'e6c3a7',j);
   for(let k=0;k<5;k++){
     let u=x+j*7.61,v=-7.37+k*2.86;
     tree(u,v,rand(4.42,6.34));place(u,v,()=>cyl(0,.568,0,.291,1.18,milk,7,.215));
     if(k===0)place(u,4.91,()=>pickets(0,.01,0,2.06,'439887'))
   }
   bench(x+j*5.58,8.58,PI);bin(x+j*6.99,7.79);lantern(x+j*9.54,4.38);
   planter(x+3.47*j,8.39,0,red);
   patch(x+j*6.2-1.01,x+j*6.2+1.01,4.81,5.05,.093,'378a7f')
 }
 for(let j=0;j<7;j++){
   place(x-1.92+j*.616,-7,()=>{
    const col=[red,blue,gold,'729e65'][j%4];
    for(let s of [-1,1])rod([s*.23,2.34,0],[s*.239,2.55,0],.02,iron);
    box(0,2.11,0,.51,.64+sin(j)*.23,.04,col);
    if(j%2)box(0,2.01,.024,.52,.103,.021,white)
   })
 }
 for(let j of [-1,1])cylAt(x+2.61*j,-7,2.73,'4c8787');
 ribbon(surface(x-2.61,-7,2.56),surface(x+2.61,-7,2.56),.104,.023);
 finish();playground(x,-.68)
}
function trackedDigger(x,z){
 const c='efa529',t='ffbe32',dark='314956';
 solid(x,z,4.4,2.69,3.6,-.46);
 place(x,z,()=>{
   for(let s of [-1,1]){
     const v=s*1.02;
     box(0,.534,v,3.42,.966,.64,ink);
     for(let u of [-1,1])rod([u*1.71,.526,v-.32],[u*1.71,.526,v+.32],.486,ink,10);
     for(let j=-3;j<=3;j++){
       rod([j*.531,.491,v],[j*.531,.491,v+s*.351],.254,dark,9);
       rod([j*.531,.491,v],[j*.531,.491,v+s*.37],.136,stone,8)
     }
     for(let j=-8;j<=8;j++)for(let y of [.079,.984])box(.21*j,y,v,.158,.128,.72,'415358')
   }
   cyl(0,1.095,0,.912,.4,iron,10);
   box(-.21,1.58,0,3.83,.784,2.61,c);box(-.13,1.252,0,3.85,.13,2.66,dark);
   box(-1.26,2.044,0,1.52,.84,2.53,t);
   for(let j=0;j<5;j++)panel(-1.83+.239*j,2.165,1.285,.092,.36,iron);
   box(.571,2.784,.604,1.77,1.86,1.268,dark);
   box(.592,2.814,.6,1.813,1.46,1.314,'588a97');
   box(.19,2.837,.603,.108,1.68,1.354,dark);
   box(.598,3.698,.6,2.069,.126,1.53,t);
   for(let s of [-1,1])box(.574,1.56,s*1.319,1.918,.202,.057,iron);
   cyl(-1.383,2.938,-.862,.109,1.16,ink);
   cyl(-.026,3.87,.381,.129,.239,tomato);
   rod([.66,1.95,-.569],[2.846,4.67,-.569],.383,t,6,.296);
   rod([2.846,4.67,-.569],[4.84,4.59,-.569],.296,c,6,.219);
   rod([1.26,1.65,-.174],[2.63,3.69,-.174],.132,dark);
   rod([2.63,3.69,-.174],[2.949,4.54,-.174],.086,milk);
   rod([2.36,4.712,-.57],[4.607,4.91,-.57],.088,ink);
   rod([4.607,4.91,-.57],[5.137,5.046,-.57],.057,milk);
   for(let [u,v] of [[.66,1.95],[2.846,4.67],[4.84,4.59]])rod([u,v,-1],[u,v,-.131],.157,iron,8)
 },-.46,.05);finish();
 rod([.27,.58,0],[0,-3.424,0],.202,c,6,.173);
 rod([-.19,.029,0],[-.29,-2.139,0],.103,iron);
 rod([-.29,-2.139,0],[-.192,-3.478,0],.049,paper);
 box(-.22,-3.646,0,.92,.644,1.19,dark);
 box(-.91,-3.927,0,.639,.115,1.21,ink);
 for(let j=-2;j<=2;j++)box(-1.27,-3.922,j*.248,.27,.082,.12,'78888b');
 finish(()=>combined(at(x,z,.05,-.46),local(4.84,4.59,-.569,0,0,.182+.138*sin(time*.994))))
}
function repairs(){
 const z=worksZ,road='7c8886',earth='875239',clay='b37850';
 for(let s of [-1,1]){
   let edge=z+s*1.45,verge=z+s*3.19;
   patch(-15,14,min(edge,verge),max(edge,verge),.084,road,.77);
   patch(-15,14,z+s*3.894-.702,z+s*3.894+.702,.093,walkway,.77);
   patch(s<0?-18.9:5,s<0?-5:16.4,z-1.45,z+1.45,.084,road,.77);
   for(let [n,point] of [[20,(j,y)=>surface(j/2-5,edge,y)],[8,(j,y)=>surface(s*5,z-1.45+2.9*j/8,y)]]){
     for(let i=0;i<n;i++){
       for(const [a,b,c] of [[.088,-.16,iron],[-.16,-.54,clay],[-.54,-1.33,earth]])
         quad(point(i,a),point(i+1,a),point(i+1,b),point(i,b),tint(c,.92+rand(0,.14)))
     }
   }
   for(let i=0;i<16;i++){
     const u=rand(-4.83,4.83),q=edge+rand(.056,.31)*s;
     place(u,q,()=>orb(0,.126,0,rand(.084,.31),rand(.044,.15),.17,i%3?iron:clay,5,3,.18))
   }
   for(let i of [-1,1])cone(6.76*s,z+i*1.81);
   place(s*5.68,z,()=>{
     for(let i of [-1,1]){
       box(i*.88,.61,0,.082,1.21,.096,iron);box(i*.88,.143,0,.33,.088,.71,iron);
       cyl(i*.88,1.28,0,.096,.201,gold,7)
     }
     box(0,.881,0,2.49,.394,.08,milk);
     for(let i=-3;i<=3;i++)quad([i*.328-.16,.684,.054],[i*.328,.684,.054],[i*.328+.16,1.072,.054],[i*.328,1.072,.054],red)
   },s*1.11);
   solid(s*5.68,z,.68,2.32,1.13);
   apartment(7.08*s,z-8.11,8.37,8.96,0,s>0?'e1b9a1':'dec5a1',s);
   for(let j of [-1,1])tree(s*(11.93+j*1.04),z-6.28+j,4.94);
   house(s*8.7,z+7.87,PI)
 }
 patch(-5,5,z-1.45,z+1.45,-1.315,'543934',.86);
 solid(0,z,7.99,3.01,.38);
 for(let s of [-1,1]){
   const p=(u,h)=>surface(u,z+(s>0?.41:-.78),h+(s>0?.24:.045));
   for(let j=-5;j<5;j++)rod(p(j,-.48),p(j+1,-.48),.259,s===1?'dd7040':'77adbb',10);
   for(let j of [-3.48,.62,3.159]){
     rod(p(j-.234,-.48),p(j+.234,-.48),.302,iron,10);
     for(let k of [-1,1])rod(p(j+.11*k,-.48),p(j+.19*k,-.48),.336,'c1c2aa',10)
   }
 }
 for(let i=0;i<28;i++)place(5.47+rand(-1.85,1.34),z+rand(-4.73,-2.41),()=>orb(0,.249,0,rand(.443,1.06),rand(.33,1.19),.723,pick([earth,clay,'c4895a']),6,3,.21));
 place(-8.58,z+.88,()=>{
   for(let j=0;j<3;j++){
    let y=j===2?.878:.336,p=j===2?0:j*.671-.342;
    rod([-1.53,y,p],[1.53,y,p],.329,'bc6644',10);
    rod([-1.54,y,p],[1.54,y,p],.231,ink,10)
   }
 },.42);
 solid(-8.58,z+.88,3.23,1.45,1.23,.42);
 finish();trackedDigger(-5.97,z-3.33);

}
function combineHarvester(x,z){
 const cab='558391',paint='d34c37',roof='fff1cd';
 place(x,z,()=>{
   for(let j of [-1,1])for(let s of [-1,1]){
     const r=j>0?.894:.575,v=j*1.613,u=1.32*s;
     rod([u-.322,r,v],[u+.322,r,v],r,ink,14);
     rod([u,r,v],[u+s*.351,r,v],r*.623,roof,14);
     rod([u,r,v],[u+s*.388,r,v],r*.407,paint,12);
     rod([u,r,v],[u+s*.413,r,v],r*.142,iron,10);
     for(let i=0;i<14;i++)object(local(u,r,v,PI*i/7),()=>box(0,r,0,.69,.099,.143,'34494a'))
   }
   box(0,1.383,0,2.47,.989,4.28,iron);
   box(0,2.21,-.64,3.06,1.39,3.9,paint);box(0,2.45,-.64,3.097,.213,3.94,roof);
   box(0,3.01,-1.14,2.783,.294,2.71,rust);
   box(0,3.563,-.66,2.874,.844,2.27,'ecdaaf');box(0,4.025,-.66,3.09,.153,2.42,paint);
   box(0,3.131,1.49,2.43,2.291,1.96,ink);
   box(0,3.272,1.49,2.469,1.66,1.997,cab);
   for(let s of [-1,1]){
     box(s*1.19,3.22,2.473,.113,1.951,.096,roof);box(s*1.238,3.21,1.41,.07,1.959,.119,ink);
     for(let j=0;j<8;j++)box(1.55*s,2.727,-2.36+j*.128,.034,.306,.069,iron);
     box(.97*s,2.189,2.521,.441,.261,.188,gold);
     rod([s*1.12,4.002,2.23],[s*1.645,3.736,2.48],.036,iron);
     box(1.637*s,3.598,2.518,.231,.489,.076,iron)
   }
   box(0,4.241,1.503,2.79,.22,2.31,roof);panel(.063,3.22,2.511,.069,1.79,ink);
   quad([-.865,2.69,2.512],[-.543,2.69,2.512],[.437,4.034,2.512],[.135,4.034,2.512],'85adb2');
   cyl(.944,4.509,1.513,.146,.331,'ffa023',8);
   cyl(.927,4.247,-1.743,.123,1.194,ink,8);cyl(.927,4.864,-1.743,.193,.138,iron,8);
   rod([-1.35,2.68,-1.87],[-1.931,4.117,-1.593],.289,rust,9);
   rod([-1.931,4.117,-1.593],[-4.821,4.66,.12],.231,paint,9);
   rod([-4.821,4.66,.12],[-4.821,4.06,.21],.263,iron,9,.311);
   for(let a of [-1.16,-.59])box(1.644,1.174,a,.08,2.238,.062,iron);
   for(let j=0;j<6;j++)box(1.659,.22+j*.363,-.876,.125,.076,.643,roof);
   box(0,.779,2.543,2.04,.754,1.814,'55895a');
   box(0,.28,3.492,6.721,.199,1.87,paint);
   box(0,.72,2.883,6.72,1.08,.19,paint);
   rod([-3.17,.647,3.19],[3.17,.647,3.19],.264,gold,9);
   for(let j=-12;j<=12;j++)tri([j*.25-.107,.327,4.37],[j*.25+.107,.327,4.37],[j*.25,.306,4.696],gold);
   for(let s of [-1,1])rod([s*3.28,.47,2.66],[s*3.28,1.16,3.91],.131,paint);
   const p=(u,a,r)=>[u,1.198+r*sin(a),3.86+r*cos(a)];
   for(let j=0;j<6;j++){
     let a=j*PI/3;
     rod(p(-3.26,a,.698),p(3.26,a,.698),.048,ink,5);
     for(const u of [-3.13,-1.136,1.136,3.13]){
       rod(p(u,a,0),p(u,a,.693),.051,iron,5);
       rod(p(u,a,.693),p(u,a+PI/3,.693),.042,ink,5)
     }
   }
 },-.663,.022);
 solid(x,z,3.3,5.41,4.39,-.663);
 solid(x-2.93,z+2.78,6.74,2.03,1.82,-.663)
}
function sunflower(u,v){
 place(u,v,()=>{
   let h=rand(1.14,2.03);
   rod([0,.02,0],[.056,h,0],.034,'43774d',4,.027,false);
   for(let s of [-1,1])quad([0,h*.52,0],[s*.24,h*.65,-.119],[s*.44,h*.58,0],[s*.274,h*.465,.108],'4a9353');
   const pt=(a,r)=>[.056+r*cos(a),h+r*sin(a),-.235*r*sin(a)];
   for(let i=0;i<11;i++){
     let a=TAU*i/11;
     quad(pt(a,.11),pt(a-.38,.219),pt(a,.311),pt(a+.38,.219),i%2?'ffbd19':'ffdb41')
   }
   circle(.056,h,.047,.147,'754125',9)
 },rand(-1.14,.36))
}
function wheat(x,z){
 place(x,z,()=>{
   for(let i=0;i<5;i++){
     let u=rand(-.21,.21),v=rand(-.23,.23),h=rand(.54,1.09),dx=rand(-.04,.18);
     let k=pick(['f3c249','df9f3f','ffdd63','f1ae41','ffed8f']);
     tri([u-.039,0,v],[u+.031,0,v],[u+dx,h,v+.04],k);
     tri([u-.055,.07,v],[u+.056,.07,v],[u-dx,.67*h,v+.071],k);
     quad([u+dx*.7,h*.68,v],[u+dx-.047,h*.897,v],[u+dx+.03,h+.075,v],[u+dx+.059,h*.866,v],k)
   }
 },rand(-1,1))
}
function country(){
 const x=fieldX;
 patch(x-12.47,x+13.25,23.3,39.76,.039,'d9b862',.88);
 patch(x-4.31,x+1.064,23.3,40,.057,'c99349',.85);
 for(let j=-4;j<11;j++){
   let u=x+j*1.187;
   patch(u,u+.473,23.4,39.74,.058,j<1?'e6ba62':'e3af47',.79);
   for(let k=0;k<26;k++){
     let v=23.7+k*.612;
     if(j<1||j<5&&v>24.9){
       place(u,v,()=>{for(let t=0;t<4;t++){
          let p=rand(-.44,.43);tri([p,.036,0],[p+.043,.063,0],[p+.14,rand(.12,.33),.084],'ffe299')
       }});continue
     }
     wheat(u+rand(-.19,.37),v);wheat(u+.66,v+.166)
   }
   if(j%4===0)finish()
 }
 for(let j=0;j<7;j++){
   let u=x-11.87+j*1.1;
   for(let k=0;k<14;k++)sunflower(u+rand(-.31,.29),24.2+k*1.111+rand(-.17,.17));
   finish()
 }
 patch(x-5.86,x-3.64,20.4,39.79,.066,'97ad54',1);
 for(let j=0;j<336;j++){
   let u=x+pick([rand(-5.92,-3.51),rand(4.77,13.41)]),v=rand(23.6,39.39);
   place(u,v,()=>{
     tuft(0,.034,0,.482);poppy(0,.046,0,rand(.43,1.03),j%11?pick(['ed4032','ff5546','dc3531']):white)
   },rand(0,PI))
 }
 for(let j of [-1,1])for(let k=0;k<8;k++){
   let u=x+j*2.29,v=23.9+1.999*k;
   patch(u-.102,u+.114,v,v+.93,.073,'ba853e',.83)
 }
 for(let j of [0,1,2,3])place(x+6.11+(j%2)*2.94,25.88+floor(j/2)*4.55,()=>{
   rod([0,.781,-.756],[0,.781,.732],.828,'e4a946',12);
   for(let v of [-.43,.43])rod([0,.781,v],[0,.781,v+.061],.84,'a37642',12);
   for(let r of [.694,.53,.42,.31,.19,.093])rod([0,.781,.73],[0,.781,.797-r*.082],r,r===.694||r===.42||r===.19?'ffc958':'cb9040',12)
 },-.463);
 finish();combineHarvester(x+3.9,27.2);finish();
 for(let k=0;k<21;k++)wheat(x+rand(3.56,4.72),rand(25.86,32.12));
 for(let j of [-1,1])for(let k=0;k<26;k++){
   place(j*rand(4.5,12.1),worksZ+rand(4.9,5.98),()=>{
     tuft(0,0,0,.447);poppy(0,.05,.07,.542,k%3?red:white)
   },rand(-1,1))
 }
 finish();

}
// The bus terminal on Kosmonavtiv faces the railway forecourt across the road.
function coachStop(){
 patch(-46,-39,-16,-4,.084,walkway,1);
 // A single paved station forecourt, without a second road along the kerb.
 patch(-55.6,-49.63,-2.38,9.5,.083,'cbbfae',.78);
 for(let i=0;i<7;i++)patch(-55.6,-49.63,-1.73+1.6*i,-1.66+1.6*i,.092,walkway,.78);
 place(-43,-10,()=>{
   box(0,1.85,0,9.73,4.53,4.44,'dbbb9a');
   box(0,4.25,0,10.1,.44,4.64,'ece2ca');
   for(let j=-4;j<=4;j++){
     panel(j,1.68,2.234,.947,2.68,glass);
     panel(j,2.34,2.251,.944,.057,milk);
     panel(j,2.71,2.255,.84,.59,'82a6a8')
   }
   for(let j of [-4.31,-1.51,1.51,4.31])box(j,1.61,3.72,.131,3.56,.132,iron);
   box(0,3.29,2.93,10.34,.176,2.16,jade);
   box(0,3.86,3.92,8.37,.981,.192,'336875');sign('АВТОВОКЗАЛ',0,3.86,4.031,.677,white)
 },-PI/2);
 solid(-43,-10,9.73,4.45,4.51,-PI/2);
 place(-53.22,7.65,()=>{
   box(0,1.29,0,4.74,1.965,2.07,'ffbf38');
   box(0,2.326,0,4.72,.18,2.12,milk);
   for(let s of [-1,1]){
     box(s*2.38,1.702,0,.08,.963,1.93,iron);
     for(let j=-2;j<=2;j++)panel(j*.888,1.714,s*1.046,.798,.91,iron);
     box(0,.836,s*1.054,4.692,.124,.041,red);
     for(let j of [-1,1]){
       rod([j*1.461,.4,s*.938],[j*1.461,.4,s*1.14],.421,ink,10);
       rod([j*1.461,.4,s*1.14],[j*1.461,.4,s*1.17],.219,milk,9);
       box(s*2.39,.79,j*.703,.098,.243,.39,milk)
     }
   }
 },-.07,.072);
 solid(-53.22,7.65,4.76,2.09,2.48,-.07);finish()
}
