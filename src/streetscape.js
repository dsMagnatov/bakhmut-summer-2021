// A curb location is measured along a specific street. Local +Z always faces
// the carriageway, even with a sharp change of longitude on the sphere.
function curb(id,i,side,gap){
 const [,w,path]=roads[id],q=roadSections(path)[i];
 const foot=unit(q.point((w+gap)*side,0)),x=atan2(foot[0],foot[1])*R,z=R*Math.asin(foot[2]);
 const m=at(x,z),inward=onPlane(normal(q.x,q.z),foot);
 return {id,i,side,x,z,yaw:atan2(dot(inward,m),dot(inward,m.slice(8,11))),rx:q.x,rz:q.z}
}
// Municipal stop names. A single route runs on a subset of the town network.
function makeStops(){
 return [
  [0,83,-1,1.21,'ВОКЗАЛ',true],[4,47,-1,1.21,'ВУЛ. НЕЗАЛЕЖНОСТІ',true],
  [3,58,-1,1.21,'ГОЛОВПОШТАМТ'],[10,51,-1,1.37,'ВУЛ. КОСМОНАВТІВ'],
  [2,36,-1,1.37,'ВУЛ. ЧАЙКОВСЬКОГО'],[13,29,1,1.21,'НОВИЙ РИНОК']
 ].map(([id,i,s,g,label,active])=>({...curb(id,i,s,g),label,active}))
}
const streetBoards=[],posters=[];
function shelter({x,z,yaw,label}){
 place(x,z,()=>{
   box(0,.073,0,3.5,.15,2.08,walkway);
   for(const s of [-1,1]){
     box(s*1.49,1.41,-.1,.109,2.72,1.54,iron);
     box(s*1.49,1.53,-.24,.051,1.92,1.04,'97bec0');
     box(s*.83,.42,-.38,.086,.61,.4,iron);
     box(s*.535,1.39,-.73,.058,2.57,.088,iron)
   }
   box(0,1.42,-.81,3.04,2.59,.078,'95b6b8');
   for(let j=0;j<3;j++)box(0,.72,-.61+j*.196,2.58,.086,.171,wood);
   box(0,1.04,-.678,2.6,.194,.067,wood);
   panel(.87,1.82,-.702,.608,.95,milk);
   for(let j=0;j<6;j++)panel(.87,2.135-j*.132,-.686,.475,j?.038:.121,j?iron:blue);
   box(0,2.768,0,3.32,.198,1.88,jade);
   box(0,2.706,.912,3.32,.469,.098,'35627a');
   // The transport icon is kept clear of even the longest name.
   panel(-1.424,2.71,.971,.329,.326,blue);
   panel(-1.424,2.734,.985,.224,.211,milk);panel(-1.424,2.76,.996,.175,.093,slate);
   for(let s of [-1,1])panel(-1.424+s*.077,2.624,.991,.032,.079,ink);
   sign(label,.195,2.714,.984,min(.289,3.51/label.length),white,.709);
   box(0,2.68,-.905,3.283,.45,.08,'36667f');
   object(local(0,2.681,-.961,0,PI),()=>sign(label,0,0,0,min(.277,3.78/label.length),white,.73));
 },yaw);
 function stopWall(u,v,w,d,h){solid(...offsetPoint(x,z,yaw,u,v),w,d,h,yaw)}
 stopWall(0,-.81,3.06,.08,2.67);stopWall(0,-.416,2.58,.484,.88);
 for(const s of [-1,1])stopWall(s*1.49,-.111,.118,1.54,2.72);
 finish()
}
function blueEnamel(label,w){
 box(0,0,0,w,.48,.081,white);
 for(const a of [0,PI])object(local(0,0,0,0,a),()=>{
  panel(0,0,.049,w-.062,.42,'275779');
  sign(label,0,0,.063,.216,milk,.826);
  for(const s of [-1,1])panel(s*(w*.5-.079),0,.064,.027,.037,paper)
 })
}
function wayfinding(){
 // Place each plate parallel to its own curb. Mount the two corner plates
 // directly in the blank masonry between the windows and cornices.
 for(const [id,i,s] of [[0,174,1],[1,55,1],[1,158,-1],[2,52,-1],[3,32,1],[4,60,1],
   [6,17,-1],[7,6,-1],[8,19,1],[9,27,1],[10,40,1],[13,22,-1],[18,45,1],
   [21,6,-1],[24,56,1],[39,5,-1]]){
  const b=curb(id,i,s,.67),{x,z,yaw}=b,label=roads[id][0].toUpperCase(),w=max(1.49,label.length*.205+.32);
  place(x,z,()=>{
    cyl(0,1.104,0,.046,2.219,'4e686d',6);
    cyl(0,.274,0,.08,.394,iron,6);
    object(local(0,2.422,0),()=>blueEnamel(label,w))
  },yaw);
  solid(x,z,.112,.112,2.64);
  streetBoards.push({...b,label,w,mesh:finish()})
 }
}
function notice(q,id){
 const {x,z,yaw}=q;
 const bg=['275771','a44832','233f5b','315c62'][id];
 place(x,z,()=>{
   for(let s of [-1,1])box(s*.84,1.4,0,.099,2.79,.092,iron);
   box(0,1.777,0,2.687,1.789,.182,paper);
   for(let turn of [0,PI])object(local(0,1.777,0,0,turn),()=>{
    panel(0,0,.105,2.57,1.68,bg);
    if(id===0){
     for(let j=0;j<16;j++)object(local(-.617,.105,.121,0,0,j*PI/8),()=>{
       tri([0,.17,0],[-.066,.525,0],[.052,.631,0],j%2?gold:'ec8152')
     });
     circle(-.617,.105,.136,.367,'e06747',14);
     sign('450',-.617,.105,.15,.293,white,.82);
     sign('ДЕНЬ',.57,.342,.139,.269,white);sign('МІСТА',.57,-.02,.139,.26,white);
     sign('11 ВЕРЕСНЯ',0,-.619,.14,.185,'ffda86')
    }else if(id===1){
     for(const u of [-.15,.15])object(local(u,.236,.126,0,0,u*1.9),()=>{
      panel(0,0,0,.027,.68,butter);
      for(let j=0;j<4;j++)for(let s of [-1,1])tri([0,-.138+j*.119,.01],[.162*s,j*.119,.01],[.116*s,.129+j*.119,.01],gold)
     });
     sign('КОРОВАЄВО',0,-.292,.153,.276,white,.816);
     sign('БАХМУТ-ХЛІБ',0,-.616,.154,.149,'ffdf8f')
    }else if(id===2){
     circle(-.67,.247,.13,.451,apricot,14);
     for(let i=0;i<5;i++)circle(-.67+.269*sin(i*TAU/5),.247+.269*cos(i*TAU/5),.141,.109,bg,7);
     tri([-.236,.27,.14],[1.23,.69,.14],[1.23,-.084,.14],gold);
     sign('КІНО',.686,.27,.15,.248,slate);
     sign('ПЕРЕМОГА',0,-.452,.151,.303,white)
    }else{
     panel(0,0,.127,2.38,1.48,'ffeecc');
     sign('ВПЕРЕД',0,.424,.137,.314,bg,1.02);
     panel(0,.161,.139,2.15,.04,rust);panel(-.724,-.27,.133,.72,.588,'d98954');
     circle(-.714,-.244,.149,.165,milk,8);
     for(let j=0;j<6;j++)panel(.406,-.026-j*.106,.139,j===5?.94:1.31,.043,bg)
    }
   })
 },yaw);
 solid(x,z,2.67,.178,2.64,yaw);
 posters.push({...q,mesh:finish()})
}
function streetDetails(){
 for(let q of shelterStops)shelter(q);
 [[0,150,1],[1,26,-1],[13,43,1],[4,41,-1]].forEach(([id,i,s],n)=>notice(curb(id,i,s,.67),n));
 wayfinding();roadWear()
}
// Road marks lie in each street's tangent frame. Bend both their rims and
// centres into the same spherical surface as the tarmac.
const wearCount=[0,0,0,0,0];
function roadWear(){
 const save=seed;seed=48671;
 for(const [id,[name,w,path]] of roads.entries()){
  const list=roadSections(path),h=roadLevel(id);
  let n=0;
  for(let j=3+id%3;j<list.length-1;j+=floor(rand(5,10))){
   const o=list[j],next=list[j+1],s=n++%2?-1:1;
   if(o.x>46.8&&o.x<57||abs(o.x)<5.5&&abs(o.z-worksZ)<2||
     (abs(o.z-13)<3.9||abs(o.z+21.6)<3.9)&&[16,-18,-48,61,40].some(t=>abs(t-o.x)<1.97))continue;
   const kind=(id*7+n*3)%5,r=.4*w+rand(.02,w*.21),a=atan2(o.z-next.z,(next.x-o.x)*cos(o.z/R));
   wearCount[kind]++;
   place(o.x,o.z,()=>{
    const p=(x,z,y=.014)=>[x,h+y-(x*x+z*z)/(R*2),z];
    function slash(x,z,u,v,d,c,e=d,y=.022){
     const k=1/Math.hypot(u-x,v-z),a=(v-z)*k,b=(x-u)*k;
     quad(p(x-d*a,z-d*b,y),p(x+d*a,z+d*b,y),p(u+e*a,v+e*b,y),p(u-e*a,v-e*b,y),c)
    }
    if(kind===0||kind===1){
     const oil=kind===1,l=oil?rand(.25,.49):rand(.64,1.03),d=min(.337*w,l*.5),z=s*(oil?r:w-d-.15);
     const jitter=Array.from({length:15},()=>rand(.77,1.17));
     const edge=(i,t,y)=>p(l*t*jitter[i%15]*cos(i*TAU/15),z+d*t*jitter[i%15]*sin(i*TAU/15),y);
     for(let i=0;i<15;i++){
      tri(p(0,z),edge(i,1,.014),edge(i+1,1,.014),oil?'415657':'567677');
      tri(p(0,z,.021),edge(i,.83,.021),edge(i+1,.83,.021),oil?'504f60':'7eaaaa');
      if(i<6)quad(edge(i,.72,.027),edge(i,.55,.027),edge(i+1,.55,.027),edge(i+1,.72,.027),oil?['a59480','928099','967fa1','6e8699','649299','608780'][i]:'93bcba')
     }
     slash(-l*.47,z-.07,l*.31,z-.029,.024,oil?'736b80':'bde0d3',.007,.031);
     slash(-l*.26,z+.04,l*.63,z+.07,.012,oil?'6c8589':'a0cecc',.022,.031);
     for(let i=0;i<3;i++)slash(-l*1.1-i*.115,z+i*.11,-l-i*.13,z+i*.11+.012,.041,oil?'48585f':'577b7b',.01)
    }else if(kind===2){
     let x=-.944,z=s*r;
     for(let i=0;i<10;i++){
      const u=x+rand(.114,.288),v=clamp(z+rand(-.165,.16)-.066*s,.14-w,w-.14);
      slash(x,z,u,v,.024,'415859',.016);
      if(i===3||i===6){
       const a=x-.103,b=z-s*.196;
       slash(x,z,a,b,.015,'40595a',.012);slash(a,b,a+.123,b-s*.088,.013,'485d60',.004)
      }
      x=u;z=v
     }
    }else if(kind===3){
     const z=s*r;
     for(let i=0;i<12;i++){
       const q=(j,k,y)=>p(cos(j*PI/6)*k,z+sin(j*PI/6)*k,y);
       tri(p(0,z),q(i,.305,.014),q(i+1,.305,.014),'526568');
       tri(p(0,z,.021),q(i,.25,.021),q(i+1,.25,.021),'6d7977')
     }
     for(let k=-2;k<=2;k++)slash(-.19+.027*abs(k),z+.076*k,.19-.027*abs(k),z+.076*k,.016,iron,.016,.029)
    }else{
     const z=s*r,d=.32*w;
     quad(p(-.65,z-d),p(.59,z-d+.024),p(.7,z+d),p(-.62,z+d-.04),'596f71');
     quad(p(-.59,z-d+.042,.021),p(.53,z-d+.064,.021),p(.655,z+d-.042,.021),p(-.565,z+d-.09,.021),'657e7c')
    }
   },a)
  }
  finish()
 }
 seed=save
}
