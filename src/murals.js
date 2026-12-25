// Short bands of exterior insulation follow individual apartments. Each
// window is a real opening with a reveal, a drip edge and a deeper sill.
let insulationCount=0,tagIndex=0;
function retrofit(x,z,w,h,columns,floors,artSide){
 const n=abs(Math.round(47*x+13*z)),bay=w/columns,dy=h/floors;
 const colors=['f4b780','fce6b0','e4e8de','9fcdc5','e5937c','dfbf8f','b9cbdb'];
 const corners=[];
 for(const s of [1,-1]){
  if((n+s+3)%5===0&&s<0&&x!==11.85)continue;
  for(let a=0;a<((floors>=5&&n%3)||(floors===4&&s===1&&n%2)?2:1);a++){
   const k=1+((n+5+s+2*a)%(floors-1)),i0=(n+3+s+3*a)%(columns-1),bays=(n+a)%4===0?1:2;
   const col=colors[(n+3+s+3*a+(s>0&&n%7===1?4:0))%colors.length],y=(k+.54)*dy;
   insulationCount++;
   if(i0===0||i0+bays===columns)corners.push({side:i0===0?-1:1,k,s,col});
   for(let j=i0;j<i0+bays;j++){
    const u=bay*(j+.5)-w*.5,half=bay*.5,L=.454,H=.505;
    const face=(p,q,b,d,c)=>box(u+p,y+q,s*2.338,b,d,.082,stucco(c));
    for(const e of [-1,1]){
     face(0,e*(dy*.48+H)/2,bay-.009,dy*.48-H,col);
     face(e*(half+L)/2,0,half-L-.009,H*2,col)
    }
    box(u,y-H,s*2.39,1.02,.055,.198,white);
    box(u,y-dy*.48,s*2.354,bay,.045,.089,tint(col,.75));
    if((n+j+k)%4===0){
     for(let e of [-1,1])for(const v of [-.56,0,.56])
      panel(u+e*(half-.126),y+v,s*2.386,.05,.05,tint(col,.84))
    }
   }
  }
 }
 // Continue a few apartment wraps around the corner and leave painted
 // end walls completely clear, including the two facing the boulevard.
 for(const side of [-1,1]){
   if(side===artSide)continue;
   const join=corners.find(p=>p.side===side);
   const k=join?join.k:1+(n+side+2)%(floors-1);
   const col=join?join.col:colors[(n+2+side)%colors.length];
   const end=join?-side*join.s:(n%2?1:-1);
   object(local(side*w/2,0,0,0,side*PI/2),()=>{
     endWrap(end,k,dy,col,!!join);
     if((n+side)%3===0)endWrap(-end,k,dy,col,false);
     else if(floors>=5&&n%2===0)endWrap(-end,k===1?3:k-1,dy,colors[(n+side+5)%colors.length],false)
   })
 }
}
function streetTag(){
 const i=tagIndex++,str=['ДІМ','ЛІТО','ТИША','ТУТ','ВІТЕР','СНИ','ХВИЛЯ','ТЕПЛО','САД','ДАЛІ','ЛОВИ'][i%11];
 const c=['f6c153','e87b68','88c5c6','f4dcb0'][i%4];
 object(local(.42,.701,-2.38,0,PI,(i%3-1)*.118),()=>{
  const w=str.length*.401;
  tri([-w/2-.17,-.13,0],[w/2+.223,-.04,0],[-w/2-.42,.32,0],jade);
  sign(str,.031,0,.018,.41,ink,.92);sign(str,0,.048,.042,.41,c,.92);
  for(let n=0;n<3;n++){
    let x=w*.5+.121+n*.104;
    tri([x,.16,.041],[x+.068,.21,.041],[x+.15,.35+.122*sin(i+n),.041],ink)
  }
 })
}
const wallArt=[];
// The frame is 4.46 by 8 design units. Vector layers are flat triangles,
// so the phone, WebGL and software renderers share exactly the same art.
// Give the picture a taller wall without stretching the painted figures.
function paintedEnd(w,h,side,id){
 const margin=(flatHeight(h)-h)*.5;
 object(local(0,margin,0),()=>mural(w,h,side,id))
}
function mural(w,h,side,id){
 // Preserve the old scene's seeded paint stream for the surrounding gardens.
 if(id<=18||id===21)for(let j=0;j<21;j++)rand();
 object(local(side*(w*.5+.04),.121,0,0,side*PI/2),()=>object(frame(X,[0,(h-.27)/8,0],Z),()=>{
   wallArt.push({id,plane:base});
   let depth=0;
   const deep='21395b',teal='1c716e',skyBlue='68c1d0',sun='ffbc42',chalk='fff0ce',leaf='84b956',pink='f48374',scarlet='d53847',plum='703552';
   const rect=(x,y,w,h,c)=>panel(x,y,depth+=.00167,w,h,c);
   const disk=(x,y,r,c,n=16)=>circle(x,y,depth+=.00167,r,c,n);
   function shape(c,...pts){
    const z=depth+=.00167;
    for(let i=2;i<pts.length-2;i+=2)tri([pts[0],pts[1],z],[pts[i],pts[i+1],z],[pts[i+2],pts[i+3],z],c)
   }
   function line(c,d,x,y,u,v){
    const k=d/(2*Math.hypot(u-x,v-y)),a=k*(y-v),b=k*(u-x);
    shape(c,x+a,y+b,u+a,v+b,u-a,v-b,x-a,y-b)
   }
   function petal(c,x,y,a,h,d){
    const u=cos(a),v=sin(a);
    shape(c,x,y,x+u*h*.43-v*d,y+v*h*.43+u*d,x+u*h,y+v*h,x+u*h*.44+v*d,y+v*h*.44-u*d)
   }
   function bloom(x,y,r,c,count=11){
    for(let j=0;j<count;j++)petal(j%2?tint(c,.847):c,x,y,j*TAU/count,r,r*2.43/count);
    disk(x,y,r*.294,deep,10);disk(x-.055,y+.05,r*.181,sun,9)
   }
   function swift(x,y,r,c){
    shape(c,x,y,x-r,y+r*.51,x-r*.51,y+r*.46,x,y+.15*r);
    shape(c,x,y,x+r*.91,y+.68*r,x+.33*r,y+.54*r,x,y+.09*r)
   }
   function waves(y,c,d=.74){
    for(let j=0;j<6;j++){
     const u=-2.221+j*.74;
     shape(c,u,y,u+.747,y,u+.747,y+d+.19*sin(j*2+1),u,y+d+.19*sin(j*2-1))
    }
   }
   function fish(x,y,s,c){
    petal(c,x-1.08*s,y,0,2.11*s,.669*s);
    shape(c,x-.694*s,y,x-1.257*s,y+.521*s,x-1.257*s,y-.52*s);
    disk(x+s*.56,y+.086*s,s*.104,deep,8);
    for(let j=0;j<3;j++)line(chalk,.037,x-s*.281+j*.193*s,y-.284*s,x-s*.414+j*.193*s,y+.219*s)
   }
   const bg=[0,'275f76','fac57d','366ba2','447e71','d5c4a5','325564','f0a988','468f99','393e62','ffce80','466892','e47253','78b7bc','256968','f6a05e','255864','535483','33628a','78bcc9','69b9d6','2e7371'][id];
   rect(0,4,4.47,8,bg);
   if(id===21){
    for(let j=0;j<3;j++){
     const x=[-.87,.85,-.31][j],y=[3.04,4.81,6.41][j];
     line('8ac476',.114,x-.5,0,x,y);
     for(let k=0;k<4;k++)petal(k%2?'b2d672':'75a753',x-.3,.46+k*.5,k%2?.87:2.29,1.197,.248);
     for(let k=0;k<13;k++)petal([scarlet,pink,'f35c4a',chalk][k%4],x,y,2.4*k,1.3-k*.077,.48-k*.024);
     disk(x,y,.13,sun,8)
    }
   }else if(id===1||id===8||id===17){
    const sunflower=id===1,poppy=id===8;
    disk(.48,5.83,1.69,poppy?'ffbb83':sunflower?'78c7b7':'db8098');
    for(let j=0;j<(sunflower?1:3);j++){
     const x=sunflower?0:(j-1)*1.14,y=sunflower?5.32:[3.91,6.24,4.93][j];
     line(teal,.143,0,0,x,y);
     for(let k=1;k<5;k++)petal(k%2?leaf:'69a26b',x*k/5,k*y*.167,k%2?.72:2.57,sunflower?2.15:1.02,.321);
     if(!poppy)bloom(x,y,sunflower?2.12:.974,sunflower?sun:chalk,sunflower?18:9);
     else{
      for(let k=0;k<5;k++)disk(x+.413*cos(k*1.256),y+.419*sin(k*1.256),.489,k%2?scarlet:'ef5843',9);
      disk(x,y,.229,deep,8)
     }
    }
   }else if(id===2||id===11){
    const coral=id===2;
    if(coral){
     // A bunch of grapes, with the stem running down from the top cornice.
     line(teal,.18,-1.4,7.97,.27,5.95);
     for(let j=0;j<5;j++)petal(j%2?leaf:teal,-.19,6.53,j*.64+2.58,1.82,.42);
     for(let j=0;j<4;j++)for(let k=0;k<4-j;k++){
      const x=(k-1.5+.5*j)*.896,y=4.46-j*.878;
      disk(x,y,.556,(j+k)%2?plum:deep,11);disk(x-.164,y+.22,.105,'b791c5',7)
     }
    }else{
     disk(.237,5.91,1.7,'fac263');
     for(let j=0;j<7;j++)waves(j*.61,[teal,skyBlue,'407fa2'][j%3]);
     fish(.27,4.38,1.38,scarlet);fish(-.709,2.3,.97,chalk);fish(.9,1.08,.77,sun)
    }
   }else if(id===3||id===10){
    const day=id===10;
    disk(day?-.55:.45,5.88,1.469,day?'f48457':chalk);
    for(let k=0;k<4;k++)swift(sin(k*8)*.947,6.55-k*1.23,.67+.132*k,day?deep:teal);
    for(let k=0;k<4;k++)waves(k*.532,[deep,teal,leaf,day?'e89842':skyBlue][k]);
    if(!day)for(let j=0;j<9;j++)disk(-1.92+j*.42,7.51-.53*sin(j),.058,chalk,5);
    else for(const x of [-1.49,1.31]){line(deep,.122,x,.127,x,3.6);petal(teal,x,1.03,PI/2,3.36,.448)}
   }else if(id===4||id===13){
    const night=id===4;
    disk(.21,5.93,1.672,night?sun:chalk);
    for(let j=0;j<6;j++){
     const x=j*.72-1.82,y=2+1.22*cos(j*2.6);
     rect(x,y/2,.708,y,j%2?deep:plum);
     shape(j%2?scarlet:deep,x-.373,y,x,y+.507,x+.38,y);
     for(let k=0;k<2;k++)rect(x-.155+k*.328,y-.357,.131,.376,chalk)
    }
    if(night){
     // House cat above the rooftops.
     disk(-.27,3.5,1,deep);
     shape(deep,-1.16,3.83,-1.19,5.04,-.31,4.21);shape(deep,.638,3.82,.61,5.04,-.264,4.15);
     for(let s of [-1,1]){
      petal(sun,-.265+s*.114,3.55,s===1?.19:PI-.19,.611,.178);
      disk(-.27+s*.415,3.616,.077,deep,7);
      for(let v of [0,.163])line(chalk,.037,-.26+s*.423,3.156+v,s*1.516,2.917+v)
     }
    }else{
     disk(.1,5.88,1.211,scarlet);
     shape(scarlet,-.952,5.281,1.155,5.281,.425,4.32,-.23,4.32);
     petal(sun,.1,7.069,-1.57,2.741,.653);
     rect(.1,3.882,.58,.458,deep);
     for(let s of [-1,1])line(deep,.061,.1+s*.284,4.47,.1+s*.201,4)
    }
   }else if(id===5){
    // Interpretation of the 2021 lettering work on Levanevskoho.
    for(let j=0;j<13;j++){
     const x=-2.16+j*.32;
     shape([plum,'e8d113',teal,deep,'ee682d'][j%5],x,.77+(j%4)*.26,x+.38,6.72+sin(j)*.93,x+.447,1.086)
    }
    for(let j=0;j<4;j++){
     let y=6.443-j*1.692;
     rect(.186,y,1.886,1.529,[sun,deep,scarlet,teal][j]);
     sign('TRUE'[j],.095,y,depth+=.003,1.163,j===0?deep:milk,1.642);
     sign('FAKE'[j],-1.41,y-.254,depth+=.003,.69,j%2?pink:deep,1.054)
    }
   }else if(id===6||id===18){
    // Salt crystals, facets in reflected colour.
    disk(id===6?-.446:.56,5.608,1.659,id===6?pink:'ffc657');
    for(let j=0;j<6;j++){
     let x=(j-2.5)*.667,y=2.26+3.14*abs(sin(id+j*.891)),s=sin(j)*.32;
     shape(j%2?teal:skyBlue,x-.34,.03,x+s-.32,y,x+s,y+.65,x,.03);
     shape(j%2?milk:'c5cfef',x,.03,x+s,y+.65,x+s+.31,y,x+.322,.03)
    }
    for(let j=0;j<5;j++)petal(chalk,-1.938+j*.876,7.35-.662*sin(j),PI/2,.348,.044)
   }else if(id===7||id===15){
    const wheel=id===15;
    disk(0,5,2.021,chalk,26);disk(0,5,1.909,bg,26);
    if(wheel){
     for(let k=0;k<12;k++){
      const x=1.918*cos(k*PI/6),y=5+1.918*sin(k*PI/6);
      line(chalk,.052,x,y,0,5);rect(x,y,.427,.332,k%2?deep:scarlet)
     }
     for(let s of [-1,1])line(deep,.2,0,5,s*1.418,.22);
     disk(0,5,.352,deep)
    }else{
     disk(0,5,1.724,deep);disk(0,5,1.577,chalk);
     for(let k=0;k<12;k++)disk(1.369*sin(k*PI/6),5+1.369*cos(k*PI/6),.067,deep,5);
     line(scarlet,.115,0,5,-.82,5.55);line(deep,.1,0,5,1.01,5.726);
     for(let t=0;t<3;t++)waves(t*.671,[teal,plum,deep][t])
    }
   }else if(id===9||id===14){
    const night=id===9;
    disk(.386,6,1.503,night?milk:sun);
    if(night)disk(-.177,6.266,1.476,bg);
    for(let i=0;i<5;i++){
     const x=-1.74+.837*i;
     let y=3.71+1.336*sin(i+id);
     line(sun,.071,x,0,x+.196,y);
     for(let k=0;k<5;k++)for(let s of [-1,1])petal(k%2?'ffd987':'ec9845',x+.154,y-1.79+.333*k,1.57-.46*s,.819,.167)
    }
   }else if(id===12||id===16){
    const water=id===16;
    disk(0,5.72,1.757,water?'f7aa56':chalk);
    if(water){
     for(let k=0;k<4;k++)waves(k*.658,[skyBlue,teal,deep,'3e98a1'][k]);
     shape(scarlet,-1.89,3.3,1.93,3.3,1.22,2.59,-1.22,2.59);
     rect(0,5.137,.078,3.82,deep);
     shape(chalk,-.153,6.913,-.158,3.481,-1.73,3.481);shape(milk,.098,6.038,.098,3.47,1.693,3.47)
    }else{
     for(let j=0;j<7;j++)disk(-1.64+.449*j,6.48-.164*j,.342-j*.027,deep,9);
     rect(.63,4.82,.493,1.36,deep);rect(-.54,3.366,1.972,2.907,teal);
     rect(-.62,4.05,1.144,1.094,chalk);
     rect(.494,2.871,2.486,1.798,deep);rect(0,1.948,3.957,.324,plum);
     for(let j=-1;j<2;j++){disk(1.173*j,1.346,.614,deep);disk(1.173*j,1.346,.373,chalk)}
    }
   }else familyPainting(id===19,{shape,rect,disk,line,petal,bloom});
 }))
}
// The two figures are original illustrations after the subject of the paired
// murals at 105 and 107 Chaikovskoho. Nothing is sampled from the photographs.
function familyPainting(mother,{shape,rect,disk,line,petal,bloom}){
 const hair='523647',skin='f6b187',shadow='b95c52',denim='23518c',sun='ffdb78';
 for(let j=0;j<17;j++)disk(-1.98+(j*1.397)%4,4.45+3.29*abs(sin(13*j)),.039+.07*abs(cos(j)),milk,7);
 disk(.045,5.674,1.803,mother?'f9cf8c':'a2e0e3',24);
 const face=(x,y,r,s,kid)=>{
  disk(x-.08*s,y+.067,r*1.074,hair);
  disk(x+.039*s,y-.046,r,skin);
  shape(skin,x+.63*r*s,y+.36*r,x+1.18*r*s,y-.087*r,x+.704*r*s,y-.28*r);
  disk(x-.56*r*s,y-.14*r,r*.251,shadow,9);
  petal(hair,x-r*s,y+r*.39,s===1?.24:PI-.24,1.81*r,.53*r);
  disk(x+.47*r*s,y+.043*r,r*.084,hair,8);
  line(shadow,.049,x+.46*r*s,y-.47*r,x+.733*r*s,y-.38*r);
  if(kid)for(let j=0;j<5;j++)disk(x+s*r*(j*.33-.7),y+.72*r+.06*sin(j),r*.367,'874338',9)
 };
 if(mother){
  // A little girl in a wreath, held up against the sky.
  shape('e48569',.32,5.86,1.04,5.88,2.11,4.22,.16,4.36);
  line(white,.35,.56,5.73,1.8,4.38);
  for(let j=0;j<5;j++)petal(white,.71,5.734,-1.82+j*.292,1.39,.327);
  line(skin,.22,1.26,4.29,1.91,3.86);line(skin,.21,1.91,3.86,2.07,4.22);
  face(.627,6.19,.478,-1,true);
  for(let i=-2;i<=2;i++)bloom(.608+i*.237,6.621-.039*i*i,.201,i%2?'f15c55':white,6);
  shape(milk,-1.78,0,-1.34,2.89,-.62,3.497,.233,2.68,.81,0);
  shape('ebb391',-.81,2.96,-.93,4.121,-.32,4.26,-.07,3.18);
  face(-.686,4.032,.674,1,false);
  for(let i=0;i<7;i++)petal(i%2?'87464b':hair,-.938-i*.063,4.493-i*.035,-1.43-.068*i,3.69-.206*i,.422);
  for(let i=-2;i<=1;i++)bloom(-.797+i*.291,4.677-.077*i*i,.232,i%2?sun:white,6);
  line(skin,.373,-.175,2.781,1.184,3.279);line(skin,.302,1.061,3.177,.72,4.73);
  disk(.729,4.722,.22,skin);line(skin,.214,.447,5.705,-.251,4.645);disk(-.263,4.623,.156,skin)
 }else{
  shape('204773',-1.811,0,-1.61,2.526,-.118,3.551,1.491,2.641,2.068,0);
  shape(denim,-.611,0,-.053,3.129,1.243,2.79,1.863,0);
  line(skin,.386,-.69,4.334,-1.259,2.28);line(skin,.367,.496,4.362,1.136,2.231);
  shape('244c98',-1.19,4.11,-.669,5.921,.324,5.917,.893,4.216,.212,3.788);
  shape('4979c0',-.226,4.268,-.751,5.825,.334,5.752,.871,4.478);
  line(skin,.277,.282,5.618,1.2,6.273);line(skin,.253,1.135,6.201,1.441,7.349);
  line(skin,.251,-.617,5.65,-1.494,5.103);line(skin,.232,-1.494,5.103,-1.311,4.504);
  disk(1.442,7.379,.175,skin);face(-.219,6.261,.563,-1,true);
  face(.027,3.559,.742,-1,false);
  for(let s of [-1,1]){
   line(skin,.411,1.487*s,1.016,1.063*s,2.528);disk(1.064*s,2.547,.249,skin);
   line('4087a7',.437,1.071*s,1.774,1.226*s,1.569);
   line('368bad',.548,s*1.082,.11,1.45*s,1.241)
  }
  petal(white,1.47,7.541,.427,.674,.076);petal(white,1.83,7.682,2.66,.386,.095)
 }
}
