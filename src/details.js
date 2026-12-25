// Street furniture and the pedestrian shopping quarter. Dimensions are in local metres.
const laneX=-18.2,slate='344450',paper='f1edd7',tomato='d85443',mint='57a391';
function ribbon(a,b,sag,r=.018,col=iron,n=12){
 const mid=t=>add(lerp(a,b,t),unit(lerp(a,b,t)),-4*t*(1-t)*sag);
 for(let i=0;i<n;i++)rod(mid(i/n),mid((i+1)/n),r,col,4,r,false)
}
function circle(x,y,z,r,c,n=12){
 for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+1)/n;
   tri([x,y,z],[x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z],c)
 }
}
function daisy(x,y,z,r,col){
 for(let i=0;i<6;i++){
   const a=i*PI/3;
   const at=(angle,d,h=0)=>[x+cos(angle)*d*r,y+sin(angle)*d*r,z+h];
   quad(at(a,.03),at(a-.41,.71),at(a,1.07,.013),at(a+.41,.71),col)
 }
 circle(x,y,z+.017,r*.37,col===gold?'794a3f':'ffc345',6)
}
function blooms(x,y,z,w,c,n=8){
 // Long leaves and flower heads angled towards the street.
 for(let j=0;j<n;j++){
   let t=j*2.398,xx=x+w*((j+.5)/n-.5),zz=z+sin(t)*.084,h=.27+.104*cos(2.3*j);
   rod([xx,y,zz],[xx+.038,y+h,zz],.018,'477559',4,.012,false);
   for(let s of [-1,1]){
    const leaf=(j+s)%3?'559669':'376958',u=xx+.124*s;
    quad([xx,y,zz],[u,y+.134,zz+.04],[u+s*.084,y+.234,zz+.012],[xx,y+.145,zz-.03],leaf)
   }
   object(local(xx+.026,y+h,zz+.057,-.3,.48*sin(t)),()=>daisy(0,0,0,.117+.021*cos(t),j%4?c:paper))
 }
}
function planter(x,z,turn,c,w=1.68){
 place(x,z,()=>{
  box(0,.25,0,w,.37,.57,'b2664d');box(0,.459,0,w+.084,.109,.63,'db8b63');
  box(0,.527,0,w-.11,.045,.52,'51473b');
  for(let j of [-1,1])box(j*(w/2-.16),.231,0,.065,.37,.59,iron);
  blooms(0,.53,.062,w-.06,c,Math.ceil(w*5))
 },turn);solid(x,z,w,.61,.8,turn)
}
function bin(x,z,c=jade,turn=0,large=false){
 place(x,z,()=>{
   if(large){
     box(0,.605,0,1.19,.883,.78,c);box(0,1.09,0,1.29,.167,.88,iron);
     box(0,1.192,0,1.05,.07,.73,c);
     for(let i of [-1,1])for(let j of [-1,1])rod([.456*i,.178,.29*j],[.456*i,.178,.389*j],.122,ink,8);
     for(let i of [-1,1])box(.476*i,.607,.4,.057,.736,.054,tint(c,.84));
     box(0,1.106,.476,.52,.078,.084,slate);
     panel(0,.76,.41,.49,.32,paper);
     for(let j=0;j<3;j++)object(local(0,.74,.43,0,0,TAU*j/3),()=>{
       panel(0,.069,.002,.126,.042,c);tri([.042,.131,0],[.118,.052,0],[.021,.036,0],c)
     })
   }else{
     cyl(0,.156,0,.261,.168,iron,10);
     cyl(0,.586,0,.265,.78,c,12,.314);
     for(let i=0;i<10;i++){
       let a=TAU*i/10;
       rod([.27*sin(a),.22,.27*cos(a)],[.316*sin(a),.93,.316*cos(a)],.015,iron,4)
     }
     cyl(0,.962,0,.358,.12,iron);cyl(0,1.029,0,.268,.029,'232f35');
     for(let j of [-1,1])box(.283*j,1.082,0,.061,.289,.078,iron);
     cyl(0,1.262,0,.367,.127,c,12,.281);
     panel(0,.68,.325,.284,.255,paper);panel(0,.67,.336,.112,.126,c);panel(0,.763,.336,.17,.032,c)
   }
 },turn);
 solid(x,z,large?1.21:.58,large?.85:.58,1.21,turn)
}
function sidewalkBoard(x,z,turn,label,c=jade){
 place(x,z,()=>{
   for(const s of [-1,1])object(local(0,.75,-s*.019,-.263*s),()=>{
    for(let j of [-1,1])box(.437*j,0,s*.179,.073,1.42,.089,wood);
    box(0,.072,s*.176,.92,1.104,.068,'c18a5a')
   });
   object(local(0,.75,-.019,-.263),()=>{
    panel(0,.071,.221,.793,.995,c);
    sign(label,0,.385,.232,.151,paper,.743);
    panel(0,.219,.233,.6,.018,paper);
    if(label==='КВІТИ')daisy(0,-.054,.247,.208,gold);
    else if(label==='КАВА')cupIcon(0,-.102,.234,.51);
    else{
      for(let j=0;j<4;j++){
        panel(-.08,.098-j*.126,.242,.333+.091*cos(j*4),.036,paper);panel(.24,.098-j*.126,.242,.079,.036,gold)
      }
    }
   })
 },turn);solid(x,z,.94,.59,1.22,turn)
}
function cupIcon(x,y,z,w){
 const p=(u,v)=>[x+u*w,y+v*w,z];
 quad(p(-.39,.22),p(.23,.22),p(.146,-.177),p(-.313,-.177),milk);
 panel(x,y-.251*w,z,.86*w,.055*w,milk);
 for(let i=0;i<7;i++){
   let at=j=>p(.179+.201*sin(j*PI/7),.028+.141*cos(j*PI/7));
   rod(at(i),at(i+1),.034*w,milk,4)
 }
 for(let j of [-.17,.05]){rod(p(j,.302),p(j+.057,.431),.021*w,milk,4);rod(p(j+.057,.431),p(j,.559),.021*w,milk,4)}
}
function tradeBadge(x,y,z,label,c){
 rod([x,y+.82,z-.92],[x,y+.82,z+.58],.044,iron,6);
 rod([x,y+.78,z-.014],[x,y+.41,z-.014],.04,iron,5);
 object(local(x,y,z,0,PI/2),()=>{
  rod([0,0,-.083],[0,0,.083],.60,slate,16);
  for(let s of [0,PI])object(local(0,0,0,0,s),()=>{
    circle(0,0,.089,.542,paper,16);circle(0,0,.097,.481,c,16);
    if(label==='КВІТИ')daisy(0,0,.11,.343,paper);
    else if(label==='КАВА')cupIcon(0,-.081,.12,.84);
    else if(label==='Укрпошта')postMark(0,0,.122,.723);
    else if(label==='АПТЕКА'){panel(0,0,.122,.223,.629,milk);panel(0,0,.121,.629,.223,milk)}
    else if(label==='ХЛІБ'){
      for(let j=0;j<3;j++)circle((j-1)*.14,0,.123,.166,'ffd279',10);
      for(let j of [-1,0,1])rod([j*.135-.047,-.081,.136],[j*.135+.047,.088,.136],.023,wood,4)
    }else if(label==='КНИГИ'){
      for(let j of [-1,1])quad([0,.131,.122],[j*.31,.2,.122],[j*.31,-.119,.122],[0,-.21,.122],paper)
    }else{sign(label[0],0,0,.122,.49,white)}
  })
 })
}
function postMark(x,y,z,k){
 object(local(x,y,z),()=>{
   circle(0,.088*k,0,.34*k,'ffca17',18);
   tri([-.34*k,.084*k,0],[.32*k,-.051*k,0],[0,-.487*k,0],'ffca17');
   circle(0,.086*k,.008,.147*k,slate,14);
   quad([.03*k,.067*k,.012],[.32*k,.341*k,.012],[.42*k,.242*k,.012],[.09*k,-.031*k,.012],slate)
 })
}
function shopName(name,c){
 const post=name==='Укрпошта',bread=name==='Франс.уа';
 box(0,2.97,2,5.51,.75,.21,post?slate:c);
 if(post){
   postMark(-2.11,2.998,2.133,.67);
   sign(name,.39,3.035,2.138,.496,white,.957)
 }else if(bread){
   sign(name,0,3.002,2.125,.504,'fff2cf',.94);
   for(let s of [-1,1])object(local(s*2.231,2.977,2.124,0,0,-.35*s),()=>{
     panel(0,-.034,.002,.021,.42,gold);
     for(let k=0;k<3;k++)for(let j of [-1,1]){
       const y=k*.115-.141;
       tri([0,y,.008],[.096*j,y+.129,.008],[.087*j,y+.044,.008],gold)
     }
     circle(0,.213,.01,.044,gold,7)
   })
 }else sign(name,0,2.97,2.12,min(.47,5.25/name.length),milk)
}
function shopDetails(label,c){
 // Recessed glass, striped fabric, a painted trade sign and items on the shelves.
 tradeBadge(-2.39,3.036,3.14,label,c);
 for(let s of [-1,1]){
  const u=1.655*s;
  panel(u,1.26,2.028,1.74,1.39,'324f55');
  for(let j=0;j<2;j++){
    const y=.614+.514*j;
    box(u,y,2.084,1.68,.077,.186,'b3845d');
    for(let i=-2;i<=2;i++){
     let a=u+i*.304;
     if(label==='КВІТИ'){
       cyl(a,y+.136,2.08,.078,.223,j?walkway:'af674c',6,.112);
       daisy(a,y+.348,2.151,.142,[red,paper,gold,'d98594'][Math.abs(i+j)])
     }else if(label==='ХЛІБ'){
       orb(a,y+.147,2.13,.139,.117,.118,j?'e3ad58':'d49142',7,4);
       panel(a,y+.206,2.226,.113,.029,milk)
     }else if(label==='Укрпошта'){
       const h=.259+.093*cos(i*5+j*3);
       box(a,y+h*.52,2.115,.287,h,.153,j?'bc854b':'d39e64');
       panel(a,y+h*.52,2.202,.042,h,'f0d1a0');panel(a+.071,y+.1,2.211,.085,.077,paper)
     }else if(label==='КАВА'){
       cyl(a,y+.132,2.108,.067,.183,j?milk:'b98562',8,.086);
       cyl(a,y+.227,2.108,.096,.035,iron,8)
     }else{
       const h=.261+.085*sin(i*3+j);
       box(a,y+h*.5,2.117,.208,h,.117,[mint,'d27c54',paper,gold,'5b91ac'][i+2]);
       panel(a,y+.13,2.181,.139,.063,'e8e5cf')
     }
    }
   }
   for(let k of [0,1]){
    let a=u-.78+k*.293;
    quad([a,1.55,2.126],[a+.18,1.55,2.126],[a+.42,1.876,2.126],[a+.24,1.876,2.126],'749693')
   }
   box(u,1.24,2.146,.055,1.41,.051,iron);
   box(s*2.62,1.29,2.077,.066,2.57,.119,'788988');
 }
 const post=label==='Укрпошта';
 panel(-.015,1.562,2.059,post?.847:.6,.253,paper);sign(post?'84511':'8-20',-.015,1.561,2.068,.134,slate);
 if(post){
   box(-.641,1.182,2.226,.528,.682,.386,'ffc518');
   panel(-.641,1.32,2.425,.413,.059,ink);
   panel(-.641,1.117,2.425,.298,.151,paper);
   for(let s of [-1,1])rod([-.641+s*.138,1.185,2.433],[-.641,1.08,2.433],.012,iron,4)
 }
 for(let s of [-1,1])rod([-.015+.201*s,1.67,2.079],[0,1.84,2.071],.009,iron,4)
}
function upperRoof(h){return 3.79+floorPitch*floor(h/2)}
function flatsAbove(h,paint){
  const y=3.79,rows=floor(h/2);
  h=upperRoof(h)-y;
  box(0,y+h*.5,0,5.47,h,3.91,stucco(paint));
  box(0,y+h+.053,0,5.68,.143,4.18,iron);
  box(0,y+h+.221,-.15,5.34,.261,3.73,'94a4a1');
  for(let side of [0,PI])object(local(0,0,0,0,side),()=>{
    retrace(-2.691,y+.041,-2.687,y+h-.06,1.964,.021);
    retrace(-2.694,y+.066,2.714,y+.048,1.963,.019);
    for(let t of [-1,0,1]){
     for(let k=0;k<rows;k++){
      const a=t*1.627,u=y+1.42+floorPitch*k;
      panel(a,u,1.963,1.193,1.573,paper);panel(a,u,1.974,1.036,1.397,glass);
      panel(a-.17,u,1.994,.061,1.401,walkway);panel(a,u+.37,1.997,1.051,.061,walkway);
      box(a,u-.76,2.061,1.29,.121,.321,paper);
      // Sill returns and interrupted frame strokes, slightly past the mitre.
      retrace(a-.632,u-.795,a+.586,u-.79,2.227,.015);
      retrace(a-.612,u+.782,a+.636,u+.794,1.981,.019);
      const jamb=a+(t===1?1:-1)*.589;
      retrace(jamb,u+.817,jamb,u-.636,1.981,.017);
      if(!side&&t===0&&k===0){
        box(a,u-.654,2.17,1.21,.27,.43,'966a50');blooms(a,u-.5,2.25,1.27,'ed5753',7)
      }
     }
    }
    if(!side){
      box(2.371,4.35,2.114,.717,.547,.41,'deded1');
      circle(2.332,4.35,2.337,.21,glass);
      for(let k=-2;k<=2;k++)panel(2.332,4.35+.072*k,2.349,.37,.025,'bfc5bf')
    }
  });
  for(let i=0;i<3;i++){
    let u=-1.98+i*.267;box(u,y+h+.579,.1,.197,.74,.27,'737e7b')
  }
}
function umbrella(x,z,col){
 place(x,z,()=>{
   cyl(0,1.49,0,.054,2.91,wood,7);
   cyl(0,.951,0,.702,.113,'e7c89e',12);
   cyl(0,.165,0,.32,.212,iron);
   for(let j=0;j<12;j++){
    let p=(i,h)=>[1.48*cos(TAU*i/12),h,1.48*sin(TAU*i/12)],c=j%2?milk:col;
    tri([0,3.087,0],p(j,2.643),p(j+1,2.643),c);
    quad(p(j,2.643),p(j+1,2.643),p(j+1,2.491),p(j,2.491),c)
   }
   for(let s of [-1,1]){
    cyl(.388*s,1.106,.103,.083,.197,milk,7,.103);cyl(.388*s,1.213,.103,.086,.019,wood,7);
    box(0,.584,s*.986,.594,.097,.604,col);box(0,.966,s*1.246,.613,.328,.092,col);
    for(let i of [-1,1])for(let k of [-1,1])box(i*.248,k===s?.68:.324,s*.986+k*.222,.05,k===s?1.182:.604,.052,iron)
   }
 });solid(x,z,1.33,2.54,1.18)
}
function cone(x,z){
 place(x,z,()=>{
  box(0,.142,0,.552,.103,.552,iron);
  for(let i=0;i<3;i++)cyl(0,.301+i*.219,0,.24-i*.059,.22,i===1?milk:'f47237',9,.181-i*.059)
 });solid(x,z,.33,.33,.8)
}
function bicycle(x,z,t){
 place(x,z,()=>{
   for(let s of [-1,1]){
    const u=.586*s;
    const rim=j=>[u+.373*cos(j*PI/10),.461+.373*sin(j*PI/10),0];
    for(let j=0;j<20;j++){
      rod(rim(j),rim(j+1),.032,ink,5,.032,false);
      if(!(j%2))rod([u,.461,0],rim(j),.008,'96acb0',3,.008,false)
    }
   }
   const p=[-.586,.461,0],q=[-.11,.452,.012],b=[-.254,.918,0],a=[.411,.924,0],f=[.586,.461,0];
   for(let [s,e] of [[p,q],[p,b],[q,b],[b,a],[q,a],[a,f]])rod(s,e,.034,'c54c39',6);
   rod(b,[-.29,1.044,0],.044,iron,6);box(-.31,1.06,0,.323,.079,.171,ink);
   rod(a,[.37,1.222,0],.036,iron,6);rod([.37,1.222,-.251],[.37,1.222,.251],.035,iron,6);
   box(.672,1.065,0,.396,.258,.348,'b07d54');
   for(let j=0;j<3;j++)panel(.672,1.005+.071*j,.178,.38,.025,walkway);
   blooms(.681,1.189,0,.415,'f27562',4)
 },t);solid(x,z,1.94,.33,1.16,t)
}
function shopping(){
 const x=laneX;
 patch(x-11,x+8.76,-17.6,10,.076,'bfc7b9',.87);
 // Keep the numbered shops on Myru. A passage and a tree-lined entrance
 // separate the bakery, the pharmacy and the tall corner coffee house.
 for(let [u,z,a,name,col,caption,number,h,wall] of [
   [-24.25,-.94,1.49,'ХЛІБ','923142','Франс.уа','50',4.6,'c7c4ab'],
   [-12.18,-8.69,-PI/2,'Укрпошта',slate,'Укрпошта','41',4.49,'dccdb4'],
   [-12.67,-15.18,-PI/2,'АПТЕКА','40836a','АПТЕКА 61','37',4.46,'dfbf9d'],

 ]){
   storefront(u,z,name,col,a,caption,number);
   place(u,z,()=>flatsAbove(h,wall),a);
   solid(u,z,5.58,3.91,upperRoof(h)+.31,a);
   finish()
 }
 umbrella(x+3.52,1.29,'bd5046');
 planter(x-3.62,-2.58,1.61,gold);planter(x+3.62,-7.01,-1.53,'ef774e');
 sidewalkBoard(x-2.77,.71,.42,'ХЛІБ','275453');sidewalkBoard(x+2.61,-13.03,-.61,'АПТЕКА',slate);
 apartment(-24.53,-8.88,8.41,7.32,PI/2,'efc392');
 house(-24.63,6.89,1.65);
 topTalivka();
 tree(-15.49,4.19,4.15,1);
 for(let s of [-1,1]){
   tree(x+s*(s>0?3.04:4.26),s>0?-11.74:-11.36,s>0?2.14:5.76);
   if(s<0)tree(x-8.71,-14.2,4.34);
   lantern(x+s*2.69,s>0?-5.53:-9.95);
   if(s<0)tree(x-9.78,6.34,5.1);
   for(let z of [-10.96,3.31,s>0?6.24:8.65]){
    const a=x+3.33*s;
    cylAt(a,z,5.91,'536569');
    rod(surface(a,z,5.38),surface(a-.931*s,z,5.38),.075,iron,6);
    place(a,z,()=>{
      box(-.998*s,5.286,0,.51,.174,.282,iron);
      box(-.998*s,5.165,0,.447,.092,.229,paper)
    });solid(a,z,.118,.118,5.9)
   }
   for(let k of [-.167,.167]){
     let p=z=>surface(x+3.33*s+k,z,5.84);
     ribbon(p(-10.96),p(3.31),.593);ribbon(p(3.31),p(s>0?6.24:8.65),.38)
   }
   if(s>0)for(let xx of [-1.45,0,1.45])patch(x+xx-.237,x+xx+.237,8.19,9.84,.115,paper,.73)
 }
 for(let z of [-10.96,3.31]){
   let pt=t=>surface(x+(t-.5)*6.68,z,5.66-3.02*t*(1-t));
   for(let j=0;j<16;j++){
    let t=j/16;
    rod(pt(t),pt(t+.0625),.021,iron,4,.021,false);
    if(j%2)tri(pt(t-.021),pt(t+.053),surface(x+(t-.483)*6.68,z+.038,5.146-3.02*t*(1-t)),[gold,milk,tomato,'62949b'][floor(j/2)%4])
   }
 }
 bicycle(x+3.21,-3.78,-1.3);
 bin(x-2.83,2.894,'407d73');bin(x-4.13,9.68,'416679',-.7,true);bin(x-5.54,9.68,'428462',-.7,true);
 cone(x+2.22,4.196);cone(x+2.28,5.11);
 for(let i of [-1,1]){
   // Utility covers, grates and short repairs to the road surface.
   place(x+i*.78,-1.56+4.1*i,()=>{
     cyl(0,.142,0,.428,.034,'415961',16);
     cyl(0,.162,0,.379,.022,'617679',16);
     for(let j=-2;j<=2;j++)box(0,.18,j*.104,.51-abs(j)*.061,.01,.029,'394e55')
   });
   for(let j=-7;j<=8;j+=4){
    place(x+i*1.22,j,()=>{
     box(0,.127,0,.265,.042,.631,'465456');
     for(let k=0;k<6;k++)box(0,.155,k*.101-.255,.231,.021,.029,'a7a8a0')
    })
   }
 }
 for(let j=0;j<14;j++){
   const u=x+1.32*sin(54*j),z=-8.46+j*1.142;
   patch(u,u+.083+abs(sin(49*j))*.184,z,z+.048,.106,'94a4a0')
 }
 finish()
}
function townDetails(){
 shopping();dalivia();
 for(const s of [-1,1]){
  bin(5.39*s,7.274,'4a8276',-.55*s);
  planter(4.98*s,8.921,-s*.19,s===1?'e96076':'eba735',1.21);
  planter(s*3.773,-.477,-.23*s,s===1?gold:red,1.34);
  bin(marketX+3.04*s,8.71,'4d796f',s*.27,true);
  planter(marketX+2.756*s,-2.36,-s*.14,'e9ac41',1.24);
  bin(wineryX+s*3.54,.66);
  planter(wineryX+s*2.34,5.86,0,'d76865',1.81);
  bin(westBank-1.49,3.97*s,'4c7f70',s);
  planter(parkX+3.22*s,2.94,-s*.31,s<0?'eb5d64':'ffba42',1.74)
 }
 sidewalkBoard(6.664,7.95,-.72,'КАВА',slate);
 bicycle(-7.959,3.306,1.52);
 bin(parkX+4.2,1.51);bin(parkX-2.29,-5.98);
 for(let s of [-1,1]){
   const a=s*5.917,p=z=>surface(a,z,2.738);
   ribbon(p(-2.67),p(2.65),.407,.015,slate);
   ribbon(p(2.65),p(8.57),.397,.015,slate);
   for(let j=0;j<12;j++){
    let t=(j%6+.5)/6,z=j<6?-2.67+t*5.32:2.65+t*5.92;
    place(a,z,()=>orb(0,2.674-t*(1-t)*1.562,0,.064,.084,.064,'fff1b9',5,3))
   }
 }
 finish()
}
