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
 const bg=['2f6fb3','63b4dd','1f2b4a','f3ead6'][id];
 place(x,z,()=>{
   for(let s of [-1,1])box(s*.84,1.4,0,.099,2.79,.092,iron);
   box(0,1.777,0,2.687,1.789,.182,paper);
   for(let turn of [0,PI])object(local(0,1.777,0,0,turn),()=>{
    panel(0,0,.105,2.57,1.68,bg);
    const a=picture({z:.108,step:.0012,flag:signInk}),g=brush(a),clip=(c,d)=>a.fill(c,d);
    if(id===0){
     // Birthday of the city: 450 years in 2021.
     a.rect('f4c64a',-128,-84,256,168);a.rect('2f6fb3',-128,-84,256,84);
     for(let i=0;i<9;i++)a.put(-58,6,-PI+(i+.5)*PI/9,1,()=>a.fill(i%2?'ffd968':'fff0b8','M20 -5L62 -9L62 9L20 5Z'));
     a.disk('fff6dc',-58,6,44);a.disk('c9302f',-58,6,38);a.text('fff6dc','grot','450',-58,17,31,{sx:1.02});a.text('fff6dc','grot','РОКІВ',-58,31,9.5,{gap:16});
     a.text('ffffff','grot','ДЕНЬ',62,-24,33,{gap:10});a.text('1f3a63','grot','МІСТА',62,26,33,{sx:.94,gap:6});a.rect('c9302f',-128,56,256,28);a.text('ffffff','grot','БАХМУТ · 11 ВЕРЕСНЯ',0,76,13,{gap:18})
    }else if(id===1){
     // The bakery's own picture: wheat, sky and the round mark of Korovaievo.
     a.rect('63b4dd',-128,-84,256,168);clip('fbe9c0','M-128 -8C-60 -26 40 -24 128 -12L128 84L-128 84Z');clip('eab64a','M-128 10C-50 -4 60 -2 128 8L128 84L-128 84Z');clip('d69a35','M-128 34C-40 24 60 26 128 32L128 84L-128 84Z');
     for(const s of [-1,1])for(let i=0;i<4;i++)g.ear(s*(20+i*6),-14+i*2,s<0?PI+.32-i*.17:-.32+i*.17,66);
     a.disk('f4cf5e',0,-40,37);a.disk('4a2a24',0,-40,34);a.text('f4cf5e','hand','Короваєво',0,-34,17,{gap:0});a.pen('f4cf5e',2.6,'M-20 -22C-8 -14 8 -14 20 -22',1);
     a.text('3a2019','grot','БАХМУТ-ХЛІБ',0,30,22,{gap:8});
     for(const [x,y,k] of [[-84,64,.95],[-28,68,.85],[30,66,.95],[88,64,.9]])a.put(x,y,0,k,()=>marks.loaf(a))
    }else if(id===2){
     a.rect('1f2b4a',-128,-84,256,168);clip('f4d271','M-52 -14L128 -84L128 40L-40 6Z');clip('ffe9ab','M-52 -10L128 -46L128 8L-44 2Z');
     a.disk('d9dfe4',-78,-14,44);a.disk('39466b',-78,-14,40);for(let i=0;i<5;i++)a.disk('d9dfe4',-78+23*sin(i*TAU/5),-14-23*cos(i*TAU/5),10);a.disk('d9dfe4',-78,-14,5);
     a.text('1f2b4a','grot','КІНО',62,2,38,{gap:14});a.text('ffffff','grot','ПЕРЕМОГА',0,62,28,{sx:1.02,gap:16});a.text('f4c64a','grot','ЮВІЛЕЙНА, 10',0,78,9,{gap:14})
    }else{
     a.rect('f3ead6',-128,-84,256,168);a.text('26241f','slab','ВПЕРЕД',0,-26,42,{sx:1.16,gap:8});a.rect('8b2f2a',-108,-18,216,4);a.text('26241f','grot','МІСЬКА ГАЗЕТА',0,-4,9,{gap:22});
     a.rect('8fb0b8',-108,6,88,60);a.disk('f4d27a',-46,24,11);clip('5f7f6b','M-108 50C-80 34 -50 42 -20 34L-20 66L-108 66Z');clip('d9c7a6','M-94 66L-94 40L-80 28L-66 40L-66 66Z');a.rect('6a4a3a',-85,50,10,16);
     for(let i=0;i<7;i++)a.rect('6a655a',-8,8+i*9,i===6?66:i%3?112:104,4)
    }
   })
 },yaw);
 solid(x,z,2.67,.178,2.64,yaw);
 posters.push({...q,mesh:finish()})
}
function streetDetails(){
 for(let q of shelterStops)shelter(q);
 [[0,147,1],[1,26,-1],[13,43,1],[4,41,-1]].forEach(([id,i,s],n)=>notice(curb(id,i,s,.67),n));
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
