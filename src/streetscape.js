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
  [0,83,-1,1.21,'ВОКЗАЛ',true],[4,49,-1,1.21,'ВУЛ. НЕЗАЛЕЖНОСТІ',true],
  [3,58,-1,1.21,'ГОЛОВПОШТАМТ'],[10,51,-1,1.37,'ВУЛ. КОСМОНАВТІВ'],
  [2,32,-1,1.37,'ВУЛ. ЧАЙКОВСЬКОГО'],[13,29,1,1.21,'НОВИЙ РИНОК']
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
   sign(label,.195,2.694,.984,min(.262,3.51/label.length),white,.76,2.72);
   box(0,2.68,-.905,3.283,.45,.08,'36667f');
   object(local(0,2.681,-.961,0,PI),()=>sign(label,0,0,0,min(.277,3.78/label.length),white,.73,3.04));
 },yaw);
 function stopWall(u,v,w,d,h){solid(...offsetPoint(x,z,yaw,u,v),w,d,h,yaw)}
 stopWall(0,-.81,3.06,.08,2.67);stopWall(0,-.416,2.58,.484,.88);
 for(const s of [-1,1])stopWall(s*1.49,-.111,.118,1.54,2.72);
 finish()
}
function wayfinding(){
 // Place each plate parallel to its own curb. Mount the two corner plates
 // directly in the blank masonry between the windows and cornices.
 for(const [id,i,s] of [[0,174,1],[1,58,1],[1,158,-1],[2,52,-1],[3,32,1],[4,60,1],
   [6,13,-1],[7,6,-1],[8,19,1],[9,27,1],[10,40,1],[13,22,-1],[18,45,1],
   [21,6,-1],[24,56,1],[39,5,-1]]){
  const b=curb(id,i,s,.67),{x,z,yaw}=b,label=roads[id][0].toUpperCase(),w=max(1.49,label.length*.205+.32);
  place(x,z,()=>{
    cyl(0,1.104,0,.046,2.219,'4e686d',6);
    cyl(0,.274,0,.08,.394,iron,6);
    object(local(0,2.422,0),()=>blueEnamel(label,w))
  },yaw);
  solid(x,z,.112,.112,2.64);reserve(x,z,w+.1,.3,2.7,yaw);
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
     a.disk('fff6dc',-58,6,44);a.disk('c9302f',-58,6,38);a.text('fff6dc','grot','450',-58,16,31,{sx:1.02,room:59});a.text('fff6dc','grot','РОКІВ',-58,30,9.5,{gap:14,room:44});
     a.text('ffffff','grot','ДЕНЬ',56,-24,33,{gap:10,room:122});a.text('1f3a63','grot','МІСТА',56,34,33,{sx:.94,gap:6,room:122});a.rect('c9302f',-128,56,256,28);a.text('ffffff','grot','БАХМУТ · 11 ВЕРЕСНЯ',0,76,13,{gap:18})
    }else if(id===1){
     // The bakery's own picture: wheat, sky and the round mark of Korovaievo.
     a.rect('63b4dd',-128,-84,256,168);clip('fbe9c0','M-128 -8C-60 -26 40 -24 128 -12L128 84L-128 84Z');clip('eab64a','M-128 10C-50 -4 60 -2 128 8L128 84L-128 84Z');clip('d69a35','M-128 34C-40 24 60 26 128 32L128 84L-128 84Z');
     for(const s of [-1,1])for(let i=0;i<4;i++)g.ear(s*(20+i*6),-14+i*2,s<0?PI+.32-i*.17:-.32+i*.17,66);
     a.disk('f4cf5e',0,-40,59,36);a.disk('4a2a24',0,-40,56,33);a.text('f4cf5e','hand','Короваєво',0,-34,17,{gap:0,room:92});a.pen('f4cf5e',2.6,'M-20 -22C-8 -14 8 -14 20 -22',1);
     a.text('3a2019','grot','БАХМУТ-ХЛІБ',0,32,22,{gap:8,room:222});
     for(const [x,y,k] of [[-84,64,.95],[-28,68,.85],[30,66,.95],[88,64,.9]])a.put(x,y,0,k,()=>marks.loaf(a))
    }else if(id===2){
     a.rect('1f2b4a',-128,-84,256,168);clip('f4d271','M-52 -14L128 -84L128 40L-40 6Z');clip('ffe9ab','M-52 -10L128 -46L128 8L-44 2Z');
     a.disk('d9dfe4',-78,-14,44);a.disk('39466b',-78,-14,40);for(let i=0;i<5;i++)a.disk('d9dfe4',-78+23*sin(i*TAU/5),-14-23*cos(i*TAU/5),10);a.disk('d9dfe4',-78,-14,5);
     a.text('1f2b4a','grot','КІНО',62,1,38,{gap:14,room:108});a.text('ffffff','grot','ПЕРЕМОГА',0,66,28,{sx:1.02,gap:16,room:228});a.text('f4c64a','grot','ЮВІЛЕЙНА, 10',0,78,9,{gap:14})
    }else{
     a.rect('f3ead6',-128,-84,256,168);a.text('26241f','slab','ВПЕРЕД',0,-26,42,{sx:1.16,gap:8,room:216});a.rect('8b2f2a',-108,-18,216,4);a.text('26241f','grot','МІСЬКА ГАЗЕТА',0,-4,9,{gap:22});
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
 wayfinding();asphaltArt()
}
