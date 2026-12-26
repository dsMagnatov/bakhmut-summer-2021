// Life in the streets that used to be empty: passers-by on the pavements and
// more little events. Their things are drawn near the hero only, so a quiet
// street on the other side of the globe costs nothing.
const streetSpots={
 kvass:[-.9,16.65],pit:[-59.9,-10.1],banner:[12.5,-15.5],cat:[94.6,19.1],dance:[0,37],tour:[-21.3,-24.6],ducks:[46.3,18.3],music:[-55,-33],
 lemonade:[86.7,9.5],phone:[33.95,-17.94],lunch:[119.7,-24.1],yoga:[-110,42],stars:[-71.1,41],melons:[93.8,47],boat:[-5.9,-54.3],stop:[-105.6,-30],film:[-83.8,-23]
};
// Pavements, measured from the kerbs. A walker goes to the end and comes back.
// From the gate to the house behind it.
const catHouse=[-1,-.17];
const strolls={
 sofa:[[-44,15.4],[-24,15.4]],
 north:[[-30.3,-44.35],[-22,-44.35],[-14.4,-44.15]],hills:[[-9,-44],[7.4,-44],[18,-43.3]],far:[[62,-43.2],[74.4,-44.5],[85.9,-43],[100,-43.2]],
 pokrovska:[[63.5,-18.4],[74,-17.7],[85.1,-17.7],[90,-18.2]],center:[[-66,15.7],[-58.1,15.7],[-51.1,15.7]],south:[[-48.9,50.6],[-33.3,52],[-16.4,51.5],[-3,49.3]],
 west:[[-124,-42.2],[-113.5,-42.2],[-103,-43.4]],gardens:[[62.5,39.7],[72.2,39.1],[82.8,37.8],[92,37.4]],nezalezhnosti:[[19.3,3.7],[19,16.3]],
 partyzanska:[[63.1,-8],[63.1,4.6]],kosmos:[[-48.4,37.9],[-42.5,40.4],[-29.3,40.1]],railway:[[-45.3,-15.5],[-45.5,-1]],shore:[[-48.10,19],[-49.24,22.8],[-49.87,25.6],[-50.05,30.1],[-50.07,35]]
};
const streetlife=(()=>{
 const {bell,chat,seated,move,swivel,settle,scene,herd,own,tiny,on,calm,facing,someone,away}=scenes.kit,sides=[-1,1],routes=[];
 // A default stance: weight on both feet, hands that speak with the voice.
 const idle=(f=()=>({}))=>c=>{const h=c.p.seat?seated(c.p):1.01,a=c.p.saying,{grip,...rest}=f(c,h,a);return {pitch:-.07,look:.02+.04*sin(4.6*c.t)*a,glance:.3*sin(.47*c.t+c.p.turnOf),...rest,grip:{...chat(c,h+(c.p.seat?.12:0),1),...grip}}};
 let count=0;const point=m=>m.slice(12,15);
 // Offsets are written in steps from the middle of a scene; a degree of
 // longitude is shorter near the poles, so the way sideways is stretched.
 let middle=null;const from=spot=>middle=spot,wide=(x,z)=>middle?middle[0]+(x-middle[0])/cos(z/R):x;
 const block=(x,z,...a)=>solid(wide(x,z),z,...a);
 const folk=(name,x,z,yaw,scale,look,extra={})=>someone(name,wide(x,z),z,yaw,scale,{carry:2,...look},{turnOf:count++*1.7,act:idle(),...extra});
 // Things on the ground around a scene: one mesh, one place, one owner.
 const thing=(h,x,z,yaw,fn,up=0)=>{fn();const m=on(wide(x,z),z,yaw,up);own(h,()=>m)};
 const single=lines=>lines.map(l=>[[0,l]]);
 const shovel=()=>{rod([0,.06,0],[0,-1.0,0],.016,'a9753f',6);box(0,.07,0,.12,.03,.03,'a9753f');quad([-.09,-1,-.01],[.09,-1,-.01],[.1,-1.24,.02],[-.1,-1.24,.02],'8d9aa0');tri([-.1,-1.24,.02],[.1,-1.24,.02],[0,-1.34,.03],'8d9aa0')};
 const label=(text,x,y,z,h,c,room=0)=>unlisted(()=>write(text,x,y,z,h,c,{gap:10,always:true,room}));

 // ---- Along the pavements ---------------------------------------------------
 // One walker or several who keep a distance on the same line.
 function stroll(id,cast,line,{speed=1,gap=1.9,rest=13,r=3.2,scripts,pause=3,halt=true}){
  const path=strolls[line],len2=path.slice(1).map((p,i)=>Math.hypot((p[0]-path[i][0])*cos(p[1]/R),p[1]-path[i][1])),total=len2.reduce((a,b)=>a+b,0);
  const at=d=>{let k=0;d=clamp(d,0,total);while(k<len2.length-1&&d>len2[k])d-=len2[k++];const t=d/len2[k],a=path[k],b=path[k+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
  const w={d:total*.35,way:1,wait:0,go:1,at,total,cast};routes.push(w);
  // The slower the walk, the shorter the step.
  cast.forEach((p,i)=>{p.xz=at(w.d-i*gap);p.line=i*gap;p.stride=p.stride||clamp(.6+.56*speed/p.scale,.84,1.45);settle(p)});
  const step=dt=>{
   const lead=cast[0],talking=halt&&scenes.talk.scene&&scenes.talk.scene.cast===cast,blocked=mode&&cast.some(p=>away(p.n)<1.05&&dot(sub(player.n,p.n),p.forward)>0);
   if(w.wait>0){w.wait-=dt;if(w.wait<=0)w.way=-w.way}
   w.go+=((w.wait>0||talking||blocked?0:1)-w.go)*calm(dt*5);
   w.d+=w.way*speed*w.go*dt;const back=(cast.length-1)*gap;
   if(w.wait<=0&&(w.way>0&&w.d>=total||w.way<0&&w.d<=back))w.wait=pause;
   w.d=clamp(w.d,back,total);
   for(const p of cast){
    const [x,z]=at(w.d-p.line),[a,b]=at(w.d-p.line+.4*w.way),[u,v]=at(w.d-p.line-.4*w.way);p.xz=[x,z];
    let yaw=facing((a-u)*cos(z/R),b-v);
    // A single walker turns to the listener while he speaks.
    if(talking&&cast.length===1){const q=sub(player.n,p.n),east=[p.n[1]/(Math.hypot(p.n[0],p.n[1])||1),-p.n[0]/(Math.hypot(p.n[0],p.n[1])||1),0];yaw=facing(dot(q,east),q[2]/max(.3,cos(z/R)))}
    swivel(p,yaw,dt);
    const shuffle=abs(p.swing)*(1-w.go);
    p.phase+=TAU*speed*w.go*dt/(p.scale*p.stride)+.95*shuffle*dt;p.weight=max(w.go,min(.55,.3*shuffle));settle(p)
   }
   if(w.after)w.after(dt)
  };
  scene({id,cast,n:()=>cast[0].n,r,rest,step,scripts});return w
 }
 function walkers(){
  middle=null;
  const lone=(id,line,name,scale,look,lines,extra={},options={})=>{const p=folk(name,...strolls[line][0],0,scale,look,extra);return stroll(id,[p],line,{scripts:single(lines),...options})};
  lone('student','north','Студент Ілля',.95,{style:1,hair:'5a3f2e',top:4,upper:'6a8fb0',accent:'e9e2d0',lower:'3f4a5c',carry:1,bag:'c9573f',glasses:1},['Сесію склав. Досі прокидаюся о шостій і винен комусь курсову.','Іду повільно. Уперше за рік нікуди не запізнююся.','Тему диплома обрав: «Вплив моря на людину». Лишилося море.'],{},{speed:.85});
  lone('umbrella','hills','Пані Стефа',.87,{build:2,style:6,hair:'c9c4ba',top:3,upper:'b86f8a',legs:3,lower:'4a5a6e',boots:1,shoe:3},['Парасольку взяла, щоб не було дощу. Працює.','У прогнозі сонце. У коліні дощ. Вірю коліну.','Сусідка каже, я песимістка. А я просто з парасолькою.'],{
   props:bind=>{rod([0,-.1,0],[0,.86,0],.012,'5c4436',5);for(let i=0;i<10;i++){const q=(i,r,y)=>[r*cos(i*PI/5),y,r*sin(i*PI/5)];tri([0,.9,0],q(i,.3,.8),q(i+1,.3,.8),i%2?'e8c65a':'c9573f');quad(q(i,.3,.8),q(i+1,.3,.8),q(i+1,.54,.62),q(i,.54,.62),i%2?'e8c65a':'c9573f')}bind('umbrella')},
   act:idle((c,h)=>{const m=local(.2,h+.18+.01*c.step,-.2,.06,0,-.1);c.part('umbrella',m);return {grip:{1:transform(m,[0,-.02,0])}}})},{speed:.72});
  lone('runner','far','Бігун Макс',.97,{style:3,hair:'3a2b28',top:0,upper:'f2703f',legs:2,lower:'2f3d4c',shoe:1,beard:1},['Лікар сказав бігати. Куди, не сказав.','Першого дня я біг від проблем. Тепер вони теж у формі.','Годинник рахує кроки. Я рахую лавочки.'],{stride:1.95,quick:1,act:idle((c,h,a)=>({pitch:-.16+.1*a,grip:{[-1]:[-.24,h+.12+.1*c.step,-.2-.2*c.step],...(a>.05?{}:{1:[.24,h+.12-.1*c.step,-.2+.2*c.step]})}}))},{speed:2.3,pause:2});
  lone('gentleman','pokrovska','Пан Теодор',.93,{build:2,style:9,hair:'b9b5ae',beard:2,hat:2,cap:'d9cba6',top:3,upper:'8fa3a8',legs:1,lower:'5d564c',boots:1,shoe:3},['Гуляю без мети. У моєму віці це вже мета.','Вітаюся з усіма. Половину не знаю, але їм приємно.','Колись тут поспішав. Не пам’ятаю куди.'],{
   props:bind=>{rod([0,-.84,0],[0,0,0],.016,'4a3228',6);orb(0,.01,0,.028,.024,.028,'d9b25a',6,4);bind('cane')},act:idle((c,h)=>{const m=local(.25,.86+.05*max(0,c.step),-.16-.12*c.step,.2*c.step);c.part('cane',m);return {grip:{1:point(m)}}})},{speed:.68});
  lone('stroller','center','Мама Катруся',.88,{build:0,style:7,hair:'8a5236',top:1,upper:'f6f0df',accent:'d9705a',lower:'5a7696',shoe:0,eyes:1},['Тихо… Заснув. Тепер я можу стояти тут до вечора.','Йому вісім місяців. Мені сьогодні сто дев’ять.','Колискову співаю сорок хвилин. Першою засинаю я.'],{
   props:bind=>{const c='4f8f8a';shell(.62,.42,.12,[[.08,.36],[0,.46,c],[0,.72,c],[-.015,.75,milk]],{cap:false,n:2});box(.0,.62,0,.5,.04,.36,'f3e2c4');for(let i=0;i<6;i++){const q=(k,s)=>[-.31+.3*(1-cos(k*PI/12)),.75+.3*sin(k*PI/12)*1.1,s*.2];quad(q(i,-1),q(i+1,-1),q(i+1,1),q(i,1),i%2?tint(c,1.12):c)}orb(-.12,.68,0,.075,.07,.07,'edb78f',7,5);orb(-.13,.72,0,.078,.05,.073,'f4d98a',7,4);
    for(const s of sides){rod([.25,.42,s*.2],[.42,1.02,s*.17],.014,iron,4);for(const x of [-.22,.22]){turned(x,.13,s*.22,s,[[.13,-.03],[.13,0,rubber],[.09,.005,chrome],[0,.012,chrome]],10);rod([x,.13,s*.2],[0,.4,s*.17],.012,chrome,4)}}rod([.42,1.02,-.17],[.42,1.02,.17],.018,ink,6);bind('stroller')},
   act:idle((c,h,a)=>{c.part('stroller',local(0,0,-.84,0,-PI/2));return {look:-.14+.12*a,grip:a>.05?{[-1]:[-.14,1.02,-.42]}:{1:[.14,1.02,-.42],[-1]:[-.14,1.02,-.42]}}})},{speed:.75});
  lone('courier','south','Кур’єр Тарас',.96,{style:0,hair:'2f2826',hat:1,cap:'3f9a6a',top:0,upper:'f2c23e',legs:2,lower:'39434d',shoe:1},['Адреса: «біля літака». Літак знайшов. Чекаю на уточнення.','Піца ще тепла. Я теж.','Замовили сім супів і одну виделку. Думаю про цю людину весь день.'],{
   props:bind=>{box(0,.24,.29,.42,.44,.36,'3f9a6a');box(0,.24,.475,.3,.2,.01,'f2c23e');for(const s of sides){const q=[[.09,.42,.14],[.1,.484,.04],[.103,.47,-.045],[.108,.38,-.098],[.112,.24,-.106],[.136,.1,-.085],[.172,.06,0],[.15,.08,.12]];for(let i=1;i<q.length;i++)rod([s*q[i-1][0],q[i-1][1],q[i-1][2]],[s*q[i][0],q[i][1],q[i][2]],.0145,'2f6f4e',6)}bind('chest')}},{speed:1.35});
  lone('mushrooms','west','Панас із кошиком',.92,{build:2,style:0,hair:'8f8a80',beard:3,hat:2,cap:'8f7d52',top:4,upper:'5f7352',accent:'3f4f3a',legs:1,lower:'4d4a3c',boots:1,shoe:3},['Грибів нема. Зате знайшов тишу, повний кошик.','Ліс там. А я тут, бо він на обіді.','Один гриб таки був. Ми подивилися одне на одного й розійшлися.'],{
   props:bind=>{lathe(0,-.34,0,[[.09,0],[.15,.05],[.17,.17],[.16,.17]],'a9753f',12);for(const s of sides)rod([s*.16,-.18,0],[s*.07,0,0],.012,'8a5a34',4);rod([-.07,0,0],[.07,0,0],.012,'8a5a34',4);for(let i=0;i<5;i++)tri([0,-.2,0],[.13*cos(i*1.3),-.15,.13*sin(i*1.3)],[.13*cos(i*1.3+.6),-.15,.13*sin(i*1.3+.6)],'78ad66');bind('basket')},
   act:idle((c,h)=>{const m=local(-.32,h-.16,-.02+.1*c.step,.1*c.step);c.part('basket',m);return {grip:{[-1]:point(m)}}})},{speed:.7});
  lone('marrows','gardens','Дачниця Ніна',.89,{build:2,style:3,hair:'9a8f84',top:6,upper:'e2a45c',accent:'f6eed8',legs:1,lower:'5a6a52',boots:1,shoe:3},['Кабачки. Беріть. Благаю.','Сусіди вже не відчиняють. У всіх кабачки.','Посадила три насінини. Природа почула триста.'],{
   props:bind=>{kerchief('e9d9a8','5f8f4a');bind('head');const c='5f8f9a';quad([-.3,.62,-.25],[.3,.62,-.25],[.22,.36,-.18],[-.22,.36,-.18],c);quad([-.3,.62,.35],[.3,.62,.35],[.22,.36,.24],[-.22,.36,.24],c);for(const s of sides)quad([s*.3,.62,-.25],[s*.3,.62,.35],[s*.22,.36,.24],[s*.22,.36,-.18],tint(c,.88));
    for(let i=0;i<9;i++)object(local(-.18+(i%3)*.18,.62+.07*floor(i/5),-.12+floor(i/3)*.16,0,i*.7),()=>{rod([-.15,0,0],[.15,0,0],.055,i%2?'6f9f4f':'9cc06a',7);orb(.15,0,0,.03,.03,.03,'d9cf8a',5,3)});
    for(const s of sides){rod([s*.2,.42,.25],[s*.22,.72,.95],.018,'8a5a34',5);rod([s*.18,.4,.2],[s*.18,.03,.32],.014,iron,4)}turned(.03,.15,-.36,1,[[.15,-.06],[.15,0,rubber],[.08,.005,'c9573f'],[0,.01,'c9573f']],12);bind('barrow')},
   act:idle((c,h,a)=>{c.part('barrow',local(0,0,-1.0));return {pitch:-.1,grip:a>.05?{[-1]:[-.22,.79,-.12]}:{1:[.22,.79,-.12],[-1]:[-.22,.79,-.12]}}})},{speed:.62});
  lone('balloons','nezalezhnosti','Кульковий Жора',.96,{build:2,style:2,hair:'3a2c28',beard:2,top:1,upper:'ffffff',accent:'d9503f',lower:'3f5f8a',shoe:2},['Кулька «серце» тридцять. «Динозавр» теж серце, просто з зубами.','Одна вчора втекла. Бачили її над парком. Щаслива.','Тримаю двадцять мрій на одній нитці. Вітер не радий.'],{
   props:bind=>{for(let i=0;i<13;i++){const a=i*2.4,r=.1+.035*i,y=1.0+.075*(i%5)+.02*i,q=[r*cos(a),y,r*sin(a)];rod([0,0,0],q,.0028,'e9e4d4',3,.0028,false);const c=['e8604f','f7c93e','5fa8c9','ef8fb0','7fbf6a'][i%5];orb(q[0],q[1]+.13,q[2],.115,.14,.115,c,8,6);tri([q[0]-.02,q[1]-.02,q[2]],[q[0]+.02,q[1]-.02,q[2]],[q[0],q[1]+.01,q[2]],c)}bind('balloons')},
   act:idle((c,h)=>{const m=local(.24,h+.16,-.24,.05*sin(c.t),0,.06*sin(.8*c.t));c.part('balloons',m);return {look:.08,grip:{1:point(m)}}})},{speed:.6,r:3.6});
  lone('lover','partyzanska','Закоханий Юрко',.95,{build:0,style:0,hair:'6b4630',top:3,upper:'f3ead8',lower:'34465c',shoe:0,face:2},['Третє коло. Все думаю, з чого почати. «Привіт» уже відкинув.','Написав їй вірш. Рими нема, зате є адреса.','Квіти в’януть, я теж. Ще одне коло, і подзвоню.'],{
   props:bind=>{for(let i=0;i<7;i++)orb(.06*sin(i*2.4),.1+.02*cos(i*3),.06*cos(i*2.4),.036,.034,.036,['ef6f6f','f7c6cf','ffffff'][i%3],6,4);rod([0,.07,0],[0,-.16,0],.035,'f1ead6',6,.012);bind('bouquet')},
   act:idle((c,h,a)=>{const m=local(-.16,h+.1+.12*bell(c.t%7,2,3.6),-.3,-.2);c.part('bouquet',m);return {look:-.12+.14*a,glance:.35*sin(.9*c.t),grip:{[-1]:transform(m,[0,-.08,0])}}})},{speed:.95});
  lone('radio','kosmos','Дід Онуфрій',.9,{build:2,style:9,hair:'c9c4ba',beard:3,hat:1,cap:'6f6a5c',top:6,upper:'7f93a0',accent:'d9d2c0',legs:1,lower:'4a4640',boots:1,shoe:3,glasses:1},['Радіо каже, у місті затори. Я один іду, то, мабуть, про мене.','Батарейки сіли ще в маю. А я звик носити.','Обіцяли концерт за заявками. Замовив тишу, грають.'],{
   props:bind=>{box(0,-.02,0,.09,.22,.36,'8a4a34');box(.047,.0,.06,.004,.14,.16,'d9c79a');rod([0,.1,-.12],[0,.42,-.2],.006,chrome,4);rod([0,.1,-.14],[0,.1,.14],.012,ink,4);bind('radio')},
   act:idle((c,h)=>{const m=local(.33,h-.16,-.03+.08*c.step);c.part('radio',m);return {grip:{1:transform(m,[0,.1,0])}}})},{speed:.6});
  // The hands follow the rims, let go in front and reach back for the next push.
  const wheels=lone('wheels','shore','Дід Гаврило',.93,{build:2,style:9,hair:'d5d0c6',beard:3,hat:1,cap:'5a6f7f',top:6,upper:'8a5a4a',accent:'e9dcc0',legs:0,lower:'4a5564',boots:1,shoe:3,glasses:1},['Тридцять років водив автобус. Тепер маршрут обираю сам.','Обганяйте зліва. Справа в мене гальмо.','Онук спитав, яка максимальна. Кажу, це залежить від гірки.'],{roll:0,
   props:bind=>{const steel='9fb0b5',dark='2f3f4c';box(0,.455,-.02,.46,.05,.44,dark);box(0,.75,.225,.44,.5,.035,dark);
    for(const s of sides){rod([s*.235,.45,.23],[s*.235,1.0,.24],.014,steel,5);rod([s*.235,.99,.24],[s*.235,1.0,.36],.018,ink,5);rod([s*.235,.45,-.24],[s*.235,.45,.23],.014,steel,5);rod([s*.235,.68,-.2],[s*.235,.68,.22],.014,steel,5);rod([s*.235,.68,-.2],[s*.235,.45,-.24],.014,steel,5);box(s*.235,.7,-.02,.05,.03,.3,ink);rod([s*.235,.45,-.24],[s*.13,.1,-.46],.013,steel,5);box(s*.12,.07,-.5,.17,.018,.2,dark);rod([s*.235,.45,-.2],[s*.235,.09,-.27],.012,steel,4);turned(s*.235,.085,-.27,s,[[.085,-.018],[.085,.018,rubber],[.05,.02,steel],[0,.022,steel]],10)}
    // A plaid over the knees, a bell, a pennant and a string bag with bread.
    {const fold=[[-.01,.7],[-.12,.712],[-.23,.715],[-.34,.71],[-.43,.685],[-.472,.61],[-.48,.5],[-.485,.38]];for(let i=0;i<7;i++){const [a,b]=fold[i],[c,d]=fold[i+1],k=i%2?'d9b25a':'b8433c',w=.215;quad([-w,b,a],[w,b,a],[w,d,c],[-w,d,c],k);if(i<5)for(const q of sides){const low=[a,b-.13],end=[c,d-.13];quad([q*w,b,a],[q*w,d,c],[q*w*1.02,end[1],end[0]],[q*w*1.02,low[1],low[0]],tint(k,.88));quad([q*w,d,c],[q*w,b,a],[q*w*1.02,low[1],low[0]],[q*w*1.02,end[1],end[0]],tint(k,.88))}}}
    orb(.235,.74,-.17,.03,.025,.03,chrome,7,4);rod([-.235,.45,.24],[-.27,1.75,.3],.007,steel,4);tri([-.268,1.74,.3],[-.262,1.56,.292],[-.262,1.65,.55],'f2c23e');tri([-.262,1.65,.55],[-.262,1.56,.292],[-.268,1.74,.3],'f2c23e');
    lathe(0,.5,.33,[[.05,0],[.12,.08],[.11,.22],[.09,.25]],'5f8f6a',9);rod([-.03,.6,.33],[.06,.88,.35],.035,'d9a45a',7);bind('chair');
    for(const s of sides){for(let i=0;i<20;i++){const q=(i,r,x)=>[x,r*cos(i*PI/10),r*sin(i*PI/10)];rod(q(i,.3,s*.3),q(i+1,.3,s*.3),.02,rubber,5,.02,false);rod(q(i,.262,s*.335),q(i+1,.262,s*.335),.008,chrome,4,.008,false);if(i%2)rod([s*.3,0,0],q(i,.29,s*.3),.004,chrome,3,.004,false)}rod([s*.26,0,0],[s*.33,0,0],.03,steel,7)}bind('wheels')},
   act:idle((c,h,a)=>{const p=c.p,ang=p.roll,f=(ang/2.5)%1,push=clamp(f/.56),back=smooth(clamp((f-.56)/.44)),q=-.45+1.4*(push-back),lift=.05*sin(PI*back)*(f>.56?1:0),r=.262+lift,H=.585+.035;
    c.part('chair',local(0,0,0));c.part('wheels',local(0,.32,.04,-ang));
    const hand=s=>[s*(.335+.5*lift),.32+r*cos(q),.04-r*sin(q)];
    return {hip:.585,back:.09,feet:s=>[s*.115,.17,-.44],pole:()=>[0,1,-.6],pitch:-.05-.12*push*(1-back)*p.pace,twist:0,look:.03,fold:s=>[s*.6,-.3,.9],grip:{[-1]:hand(-1),1:a>.05?chat(c,H,1)[1]:hand(1)}}})},{speed:.8,pause:3.5});
  {const p=wheels.cast[0];p.pace=1;wheels.after=dt=>{p.pace=wheels.go;p.roll+=.8*wheels.go*dt/(.3*p.scale)}}
  // Sweeping: two steps forward, one leaf back.
  lone('sweeper','railway','Двірничка Раїса',.88,{build:2,style:3,hair:'a08c7a',top:6,upper:'e8782f',accent:'f6e27a',legs:0,lower:'4a5a6a',boots:1,shoe:3},['Я цей листок знаю. Він учора був біля аптеки.','Вітер працює без вихідних. Я теж.','Чисто там, де не смітять. А я там, де смітять.'],{
   props:bind=>{kerchief('5f9ab0','f3ecd8');bind('head');rod([0,.3,0],[0,-.8,0],.015,'a9753f',5);for(let i=-3;i<=3;i++)rod([i*.012,-.78,0],[i*.05,-1.16,.04*(i%2)],.012,'c9a24a',4,.02);bind('broom');for(let i=0;i<5;i++)tri([.16*sin(i*2),.015,.12*cos(i*2)],[.16*sin(i*2)+.07,.03,.12*cos(i*2)+.02],[.16*sin(i*2)+.03,.015,.12*cos(i*2)+.07],['d9a04a','8fae4f','c9703f'][i%3]);bind('leaves')},
   act:idle((c,h,a)=>{const u=sin(2.6*c.t)*(1-a),m=local(.03+.17*u,h+.07,-.38,-.42,0,.42*u);c.part('broom',m);c.part('leaves',local(.05+.25*u,0,-1.02));return {pitch:-.2,twist:.24*u,look:-.16+.2*a,glance:.1*u,fold:s=>[s,-.6,.3],grip:{1:transform(m,[0,.1,0]),[-1]:transform(m,[0,-.13,0])}}})},{speed:.38,pause:4});
 }
 // ---- A sofa looking for its floor
 function sofa(){
  middle=null;
  const cast=[['Сеня',{build:2,style:3,hair:'4a3a30',beard:1,top:0,upper:'8fb0c0',lower:'4a5568',shoe:1},1],['Льоша',{build:1,style:2,hair:'7a4a30',top:6,upper:'d9705a',accent:'f3e6cc',lower:'5a5248',shoe:2},-1]].map(([name,look,k])=>folk(name,...strolls.sofa[0],0,.96,look,{act:idle((c,h,a)=>({pitch:-.07-.05*k,glance:-.35*a*k+.1*sin(c.t),grip:{1:[.27,h-.17,.2*k+.02],[-1]:[-.27,h-.17,.2*k+.02]}}))}));
  const w=stroll('sofa',cast,'sofa',{speed:.7,gap:2.5,r:4.2,rest:10,pause:5,scripts:[
   [[0,'Стій. Який поверх?'],[1,'П’ятий.'],[0,'А будинок?'],[1,'Ти ж казав, що знаєш.'],[0,'Я знав. На третьому поверсі ще знав.'],[1,'Може, тут поставимо й поживемо?'],[0,'Вид хороший.'],[1,'І сусіди не шумлять.']],
   [[1,'Важкий.'],[0,'То в ньому чужі спогади.'],[1,'Краще б подушки.'],[0,'Чуєш, там щось дзвенить.'],[1,'Якщо дрібні гроші, то наші.'],[0,'А якщо ключі?'],[1,'То ми заперли господарів.']]]});
  const h=herd(()=>cast[0].n),c='3f7f8a';
  box(0,.2,0,1.75,.26,.72,c);box(0,.5,.3,1.75,.5,.16,tint(c,1.1));for(const s of sides){box(s*.86,.36,0,.17,.46,.74,tint(c,.9));for(const k of sides)rod([s*.74,.08,k*.28],[s*.74,-.03,k*.28],.03,'6b4630',5);box(s*.4,.36,-.05,.76,.1,.56,tint(c,1.18))}for(let i=-2;i<=2;i++)orb(i*.32,.58,.215,.018,.018,.012,'d9e6e0',5,3);object(local(-.5,.5,.06,-.4,.2),()=>box(0,0,0,.36,.34,.1,'e8b04a'));
  own(h,()=>{const a=cast[0],b=cast[1],n=unit(add(a.n,b.n)),f=onPlane(sub(a.n,b.n),n);return combined(basis(n,f,walker.support(n)+.5+.012*sin(a.phase)),local(0,0,0,0,PI/2))})
 }
 // ---- Kvass from a yellow barrel, and a queue
 function kvass(){
  const [x,z]=from(streetSpots.kvass),h=herd(()=>normal(x,z));
  // The tap and the queue face the square and the big letters.
  thing(h,x+.35,z+.55,PI,()=>{
   const c='f2c23e';rod([-.95,.98,0],[.95,.98,0],.5,c,20);for(const s of sides){rod([s*.95,.98,0],[s*1.05,.98,0],.5,tint(c,.9),20,.36);rod([s*.55,.98,0],[s*.6,.98,0],.51,'c98f2a',20)}box(0,.4,0,1.9,.08,.5,iron);
   for(const s of sides){roadWheel(0,.27,s*.52,s,.27,.16,{rim:'d5d9d3',n:14});}
   for(const s of sides)object(local(0,1.02,s*.505,0,s>0?0:PI),()=>label('КВАС',0,0,.004,.36,'b8382f'));
   rod([1.0,.42,0],[1.7,.36,0],.04,iron,6);rod([1.55,.4,0],[1.55,.02,0],.03,iron,5);cyl(-.4,1.52,0,.13,.08,iron,10);rod([-.7,.62,.4],[-.7,.62,.6],.025,chrome,6);rod([-.7,.62,.6],[-.7,.54,.6],.02,chrome,6);rod([-.74,.66,.52],[-.66,.66,.52],.012,'b8382f',4);
   box(-.72,.36,.72,.56,.05,.36,'e9e2d0');for(const s of sides)rod([-.72+s*.22,.34,.72],[-.72+s*.22,.02,.72],.018,iron,4);for(let i=0;i<4;i++)cyl(-.9+i*.12,.44,.72,.035,.1,i%2?'c98a4a':'e6efec',8,.04)
  });block(x+.35,z+.55,2.2,1.1,1.5);
  const cast=[folk('Продавчиня Тамара',x+1.55,z-.46,facing(-1,-.1),.9,{build:2,style:6,hair:'b98a4a',top:0,upper:'f7f5ee',legs:3,lower:'f0ece0',shoe:1,face:2},{act:idle((c,h,a)=>{const pour=bell(c.t%6,1,3)*(1-a);return {glance:-.2,look:-.16*pour,grip:{1:[.26-.05*pour,h-.02-.12*pour+.3*a,-.34],[-1]:[-.1,h-.02,-.34]}}})}),
   folk('Борис Іванович',x+.55,z-1.02,facing(.8,.6),.93,{build:2,style:9,hair:'a8a39a',beard:2,top:3,upper:'d9d2b8',legs:2,lower:'7a705c',boots:0,shoe:2,glasses:1}),
   folk('Інна',x-.35,z-1.25,facing(1,.1),.88,{build:0,style:5,hair:'4a2f28',top:0,upper:'7fbfae',legs:3,lower:'f0d9a8',shoe:0,glasses:3})];
  scene({id:'kvass',cast,n:()=>normal(x+.4,z-.5),r:4.6,scripts:[
   [[2,'Хто останній?'],[1,'Я.'],[2,'А ви за ким?'],[1,'Я принципово. Я просто останній.'],[0,'Великий чи малий?'],[2,'А в чому різниця?'],[0,'За великим встигаєш подумати.'],[2,'Тоді малий. Я сьогодні вже думала.']],
   [[2,'Він холодний?'],[0,'Як мій колишній.'],[2,'То мені два.'],[1,'А у вас колишній теж хлібний?'],[0,'Ні. Він тільки обіцяв.'],[1,'Налийте й мені. За чесність.']]]})
 }
 // ---- One digs, two advise
 function pit(){
  const [x,z]=from(streetSpots.pit),h=herd(()=>normal(x,z));
  thing(h,x,z,0,()=>{for(let i=0;i<16;i++){const q=(i,r,y)=>[r*cos(i*PI/8),y,r*sin(i*PI/8)*.86];tri([0,.012,0],q(i,.62,.012),q(i+1,.62,.012),'3a2a22');quad(q(i,.6,.0),q(i+1,.6,.0),q(i+1,.72,.1+.05*(i%3===1)),q(i,.72,.1+.05*(i%3===0)),'7a5236');quad(q(i,.72,.1+.05*(i%3===0)),q(i+1,.72,.1+.05*(i%3===1)),q(i+1,1.0,.0),q(i,1.0,.0),'94663f')}
   object(local(1.25,0,-.75),()=>{for(let i=0;i<8;i++)orb(.22*cos(i*2.4),.1+.05*(i%3),.2*sin(i*2.4),.26,.2,.24,i%2?'8a5c3a':'6f4a30',6,4,0)})});
  thing(h,x-1.5,z-1.0,.4,()=>{lathe(0,.03,0,[[.16,0],[.12,.04],[.03,.5],[0,.5]],i=>i===2?'f2703f':'f2703f',10);cyl(0,.26,0,.098,.1,milk,10,.082);box(0,.015,0,.36,.03,.36,ink)});
  const dig={props:bind=>{shovel();bind('shovel')}},lean=idle((c,h,a)=>{const m=local(.06,h+.06,-.34,.04);c.part('shovel',m);return {pitch:-.13,look:-.14+.16*a,grip:{1:a>.05?chat(c,h,1)[1]:transform(m,[.03,.09,0]),[-1]:transform(m,[-.03,.08,0])}}}),vest={top:6,accent:'f6e27a',upper:'e8782f',legs:1,lower:'4a5058',boots:1,shoe:3};
  const cast=[folk('Гриша',x,z,facing(.3,1),.95,{...vest,build:1,style:0,hair:'5a4030',hat:1,cap:'e8782f'},{...dig,lift:-.72,sunk:true,act:idle((c,h,a)=>{const u=c.t%2.6,down=bell(u,.2,.9,.4)*(1-a),up=bell(u,1.4,1.9,.35)*(1-a),m=local(.04+.17*up,h+.12+.26*up-.05*down,-.33,.5-.9*up,0,-.3*up);c.part('shovel',m);return {pitch:-.16-.3*down,look:-.1+.35*a,twist:-.3*up,fold:s=>[s,-.6,.3],grip:{1:transform(m,[0,.05,0]),[-1]:transform(m,[0,-.25,0])}}})}),
   folk('Василич',x-1.25,z+.7,facing(1,-.5),.94,{...vest,build:2,style:3,hair:'9a948a',beard:2},{...dig,act:lean}),folk('Едік',x+1.2,z+.75,facing(-1,-.5),.97,{...vest,build:0,style:7,hair:'8a5236',glasses:3},{...dig,act:lean})];
  scene({id:'pit',cast,n:()=>normal(x,z+.4),r:4.6,scripts:[
   [[1,'Глибше бери.'],[2,'І ширше.'],[0,'Може, хтось спуститься й покаже?'],[1,'Ми показуємо зверху. Звідси видно перспективу.'],[0,'І що там, у перспективі?'],[2,'Обід.'],[0,'А що ми взагалі шукаємо?'],[1,'Учорашню лопату.']],
   [[0,'Я тут монету знайшов!'],[2,'Старовинну?'],[0,'П’ятдесят копійок, дві тисячі восьмого.'],[1,'То культурний шар. Клич археолога.'],[2,'Я археолог. Заочно.'],[0,'І що каже наука?'],[2,'Каже, копай далі.']]]})
 }
 // ---- Waiting for a trolleybus
 function stop(){
  middle=null;const s=shelterStops.find(s=>s.label==='НОВИЙ РИНОК'),place2=(u,v)=>offsetPoint(s.x,s.z,s.yaw,u,v),[a,b]=place2(-.55,.72),[c1,d]=place2(.5,.8),out=[a-s.x,b-s.z];
  const cast=[folk('Пан Орест',a,b,facing(...out),.92,{build:2,style:9,hair:'b9b5ae',beard:3,hat:2,cap:'c9b98a',top:3,upper:'9fb0a0',legs:1,lower:'5a5244',boots:1,shoe:3}),
   folk('Ніка',c1,d,facing(...out),.89,{build:0,style:4,hair:'b8503f',top:4,upper:'5a5f8a',accent:'e9e4f0',lower:'3a3f4c',shoe:1,hat:4,cap:'f2c23e',carry:1,bag:'8a6fa0'})];
  streetSpots.stop=[a,b];
  scene({id:'stop',cast,r:4.4,scripts:[
   [[0,'Наш був?'],[1,'Був. Але не наш.'],[0,'А наш?'],[1,'Наш завжди наступний.'],[0,'Гарно сказано. Можна, я онукам скажу, що це я?'],[1,'Кажіть. Мені теж хтось сказав на зупинці.'],[0,'А якщо пішки?'],[1,'То він одразу приїде.']],
   [[1,'Ви теж до центру?'],[0,'Я вже нікуди. Я тут просто люблю стояти.'],[1,'На зупинці?'],[0,'Єдине місце, де всі впевнені, що попереду щось буде.'],[1,'…Можна, я теж постою?'],[0,'Стійте. Місця багато.']]]})
 }
 // ---- Straight or not
 function banner(){
  const [x,z]=from(streetSpots.banner),h=herd(()=>normal(x,z));
  thing(h,x,z-.3,0,()=>{for(const s of sides){rod([s*1.25,.02,0],[s*1.25,2.75,0],.04,iron,7);box(s*1.25,.03,0,.3,.06,.3,stone)}
   object(local(0,2.25,0,0,0,.045),()=>{box(0,0,0,2.42,.68,.02,'3f7fb0');box(0,0,0,2.46,.72,.012,'f2c23e');for(const s of sides)object(local(0,0,0,0,s>0?0:PI),()=>{label('БАХМУТУ 450',0,.08,.014,.24,'ffffff',2.16);label('ДЕНЬ МІСТА',0,-.2,.014,.1,'ffe68a')});for(const s of sides)rod([s*1.2,.3,0],[s*1.25,.42,0],.01,milk,3)});
   object(local(-.85,0,.42),()=>{for(const s of sides){rod([s*.2,.02,.22],[s*.13,1.5,0],.022,'c9a24a',5);rod([s*.2,.02,-.24],[s*.13,1.5,-.02],.022,'c9a24a',5)}for(let k=0;k<4;k++)box(0,.3+k*.31,.18-k*.045,.36-.03*k,.03,.09,'b98a3a')})});
  const cast=[folk('Ігор на драбині',x-.85,z+.2,facing(0,-1),.93,{build:1,style:0,hair:'5a4436',top:0,upper:'e9e2d0',lower:'4f6a8a',shoe:1},{lift:1.08,still:true,act:idle((c,h,a)=>({pitch:-.05,glance:.9*a,look:.1-.4*a,grip:{[-1]:[-.24,h+.42,-.42],1:[.24+.1*a,h+.42-.1*a,-.42]}}))}),
   folk('Світлана Петрівна',x+.5,z+1.35,facing(-.4,-1),.89,{build:2,style:4,hair:'8a3f38',top:3,upper:'c9d3dc',legs:3,lower:'3f4a5f',shoe:3,boots:1,glasses:2},{props:bind=>{box(0,0,0,.24,.32,.03,'b8433c');panel(0,0,-.017,.2,.27,'fbf8ef');bind('folder')},act:idle((c,h,a)=>{const m=local(-.14,h+.06,-.3,-.7);c.part('folder',m);return {look:.26-.1*sin(.6*c.t),glance:.2*sin(.8*c.t),grip:{[-1]:transform(m,[-.04,-.08,.02]),...(a>.05?{1:[.26,h+.42+.06*sin(5*c.t)*a,-.38]}:{})}}})})];
  scene({id:'banner',cast,n:()=>normal(x,z+.6),r:4.4,scripts:[
   [[0,'Рівно?'],[1,'Лівий край вище.'],[0,'А тепер?'],[1,'Тепер нижче. Але з характером.'],[0,'То рівно чи ні?'],[1,'Місту чотириста п’ятдесят. Воно теж не зовсім рівне.'],[0,'То лишаємо?'],[1,'Лишаємо. Так чесніше.']],
   [[1,'Обережно там!'],[0,'Я обережно. Я вже третє свято звідси дивлюся.'],[1,'І як?'],[0,'Зверху всі щасливі. Тільки маківки видно.'],[1,'А моя?'],[0,'А ваша найвідповідальніша.']]]})
 }
 // ---- Talks with a cat at the highest level
 function cat(){
  const [x,z]=from(streetSpots.cat),h=herd(()=>normal(x,z));
  // A front garden from wall to wall: pickets, a gate with brick posts, phlox.
  const face=facing(...catHouse);
  thing(h,x,z,face,()=>{
   const pale='8fae9a',picket=(u,v,turn,h=.92)=>object(local(u,0,v,0,turn),()=>{box(0,h/2,0,.085,h,.022,pale);tri([-.0425,h,-.011],[.0425,h,-.011],[0,h+.07,0],pale);tri([.0425,h,.011],[-.0425,h,.011],[0,h+.07,0],pale)});
   for(const [a,b] of [[-1.75,-.42],[.42,1.75]]){for(const y of [.28,.72])box((a+b)/2,y,.025,b-a,.06,.03,tint(pale,.86));for(let u=a+.07;u<b-.03;u+=.133)picket(u,0,0)}
   for(const s of sides){for(const y of [.28,.72])box(s*1.75,y,-.95,.03,.06,1.9,tint(pale,.86));for(let v=-.06;v>-1.9;v-=.133)picket(s*1.75,v,PI/2)}
   for(const s of sides){box(s*.42,.6,0,.26,1.2,.26,'b5674a');detail(()=>{for(let k=0;k<7;k++)for(const q of sides)box(s*.42,.12+k*.16,q*.131,.26,.012,.004,'d9b49a')});box(s*.42,1.23,0,.34,.07,.34,'c9c2b2')}
   object(local(-.28,0,0,0,-.5),()=>{for(let k=0;k<4;k++)picket(.08+k*.14,0,0,.82+.06*sin(k*PI/3));for(const y of [.26,.66])box(.28,y,.022,.52,.05,.025,tint(pale,.86))});
   box(0,.02,-.95,.6,.04,1.9,'c9c2b2');for(const s of sides)for(let i=0;i<9;i++){const u=s*(.62+.36*(i%3)),v=-.35-.52*Math.floor(i/3);rod([u,0,v],[u+.03*sin(i),.42,v],.012,'5f9f5a',4);orb(u+.03*sin(i),.47,v,.09,.07,.09,['e98fa8','f7f5ee','c9607a'][i%3],6,4);orb(u,.16,v,.13,.12,.13,'5f9f5a',5,3)}
  });
  const side=(u,v)=>{const q=unit(transform(on(x,z,face),[u,0,v]));return [R*atan2(q[0],q[1]),R*Math.asin(q[2])]},[px,pz]=side(.42,0),wall=(u,v,w,d,h)=>solid(...side(u,v),w,d,h,face);
  from(null);wall(-1.08,0,1.4,.14,1);wall(1.08,0,1.4,.14,1);wall(0,0,.7,.14,1.2);for(const s of sides)wall(s*1.75,-.95,.14,1.9,1);
  const k={name:'Барсик',saying:0,n:normal(px,pz),scale:.5};object(frame(mul(X,1.9),mul(Y,1.9),mul(Z,1.9)),()=>kittenBody('e2914a','fbeed4'));
  own(h,()=>combined(on(px,pz,face+PI+.35*sin(.4*time),1.265),local(0,0,0,-.14*k.saying,0,0)));k.anchor=()=>mul(k.n,R+2.1);
  const p=folk('Пан Ігнат',...side(.3,1.2),face-.08,.92,{build:2,style:3,hair:'8a8279',beard:2,top:0,upper:'f1ede2',legs:2,lower:'5a6f8a',shoe:2},{props:bind=>{rod([-.12,0,0],[.12,0,0],.032,'c8604a',8);for(const s of sides)orb(s*.12,0,0,.03,.03,.03,'a94a38',6,4);bind('sausage')},act:idle((c,h,a)=>{const m=local(.16,h+.36+.06*sin(2*c.t),-.44,0,.3*sin(1.5*c.t));c.part('sausage',m);return {look:.2,glance:.06*sin(c.t),grip:{1:point(m),[-1]:[-.2,h+.02+.3*a,-.26]}}})});
  scene({id:'cat',cast:[p,k],n:()=>p.n,r:4.4,rest:9,scripts:[
   [[0,'Барсику, давай по-дорослому.'],[1,'Мяу.'],[0,'Ковбаса, рибка, і ми забуваємо про штори.'],[1,'…'],[0,'Гаразд. І крісло теж твоє.'],[1,'Мяу.'],[0,'Оце вже розмова. А я де сидітиму?'],[1,'Мр-р.']],
   [[0,'Дружина питає, коли ти злізеш.'],[1,'Мяу.'],[0,'Я їй так і сказав.'],[1,'Мяу-у.'],[0,'Ні, цього я їй не казатиму.']]]})
 }
 // ---- A dance for two, long after the music
 function dance(){
  const [x,z]=from(streetSpots.dance),h=herd(()=>normal(x,z)),hold=k=>idle((c,h,a)=>({pitch:-.02,look:-.02,glance:.12*sin(.5*c.t),grip:{[k]:[k*.36,h+.36,-.26],[-k]:[-k*.13,h+.24,-.38]}}));
  thing(h,x+1.6,z-.7,-.5,()=>{box(0,.42,0,.5,.84,.36,'9a6b42');box(0,.96,0,.46,.24,.16,'8a4a34');box(-.08,.96,.085,.2,.16,.01,'d9c79a');cyl(.14,.97,.09,.04,.02,gold,8);rod([.18,1.06,0],[.3,1.4,-.05],.006,chrome,3)});block(x+1.6,z-.7,.55,.42,1.1,-.5);
  const cast=[folk('Пані Віра',x,z-.3,0,.86,{build:2,style:6,hair:'d9d6cf',top:3,upper:'c9607a',legs:3,lower:'5a4a6e',boots:1,shoe:3,face:2},{act:hold(1)}),folk('Пан Микола',x,z+.3,PI,.93,{build:2,style:3,hair:'cfccc6',beard:2,top:3,upper:'f3efe2',legs:0,lower:'3f4654',boots:1,shoe:3},{act:hold(-1)})];
  scene({id:'dance',cast,n:()=>normal(x,z),r:4.6,rest:11,step:()=>cast.forEach((p,i)=>{const a=.42*p.t0+i*PI,q=.3+.02*sin(p.t0*2);p.xz=[x+(q*sin(a)+.45*sin(.13*p.t0))/cos(z/R),z+q*cos(a)+.3*cos(.17*p.t0)];p.yaw=a;p.phase=2.6*p.t0+i*PI;p.weight=.22;settle(p)}),scripts:[
   [[0,'Ти мені на ногу став.'],[1,'Сорок сім років стою.'],[0,'І все на ліву.'],[1,'Права за тебе заступалася.'],[0,'А музика скінчилася.'],[1,'Давно. Я не хотів казати.'],[0,'То танцюймо, поки не помітили.']],
   [[1,'Люди дивляться.'],[0,'Хай учаться.'],[1,'А якщо смішно?'],[0,'Смішно було на весіллі. Ти тоді впав у торт.'],[1,'Зате ти запам’ятала.'],[0,'Торт я запам’ятала.']]]});
  // Both keep one clock, so that they never drift apart.
  const base=scenes.list.at(-1),old=base.step;let clock=0;for(const p of cast)p.t0=0;base.step=dt=>{clock+=dt;for(const p of cast)p.t0=clock;old(dt)};base.step(0)
 }
 // ---- An excursion
 function tour(){
  const [x,z]=from(streetSpots.tour),cast=[folk('Пані Лариса',x-.95,z-.3,facing(1,.35),.9,{build:1,style:4,hair:'5a3a30',top:3,upper:'d9b04a',legs:3,lower:'3f5a6a',boots:1,shoe:3,glasses:2},{
    props:bind=>{rod([0,-.12,0],[0,.62,0],.012,ink,5);for(let i=0;i<8;i++){const q=(i,r,y)=>[r*cos(i*PI/4),y,r*sin(i*PI/4)];tri([0,.66,0],q(i,.07,.2),q(i+1,.07,.2),i%2?'c8372f':'d9503f')}bind('umbrella')},act:idle((c,h,a)=>{const m=local(-.2,h+.42+.05*sin(1.2*c.t),-.2,0,0,.12);c.part('umbrella',m);return {glance:.5*sin(.7*c.t),grip:{[-1]:point(m),...(a>.05?{1:[.52,h+.42+.06*sin(3*c.t)*a,-.16]}:{})}}})}),
   folk('Турист Вадим',x+.35,z+.45,facing(-1,-.4),.97,{build:2,style:1,hair:'6b4a34',hat:1,cap:'5a8fae',top:2,upper:'f3ead8',accent:'5a8fae',legs:2,lower:'8a7f66',shoe:1,carry:1,bag:'5f7f5a'},{props:bind=>{box(0,0,0,.14,.09,.06,ink);turned(0,0,-.03,-1,[[.036,0],[.036,.05,'2b3338'],[0,.045,'7fb8c9']],9);bind('camera')},act:idle((c,h,a)=>{const m=local(0,h+.12+.34*bell(c.t%8,2,4)*(1-a),-.32);c.part('camera',m);return {look:.1,grip:{[-1]:transform(m,[-.06,-.03,.02]),...(a>.05?{}:{1:transform(m,[.06,-.03,.02])})}}})}),
   folk('Туристка Мирослава',x+.75,z-.5,facing(-1,.1),.88,{build:0,style:8,hair:'c98a4a',hat:2,cap:'f0dfb0',top:1,upper:'ffffff',accent:'c9607a',legs:3,lower:'7fa3b8',shoe:0,glasses:3},{act:idle((c,h,a)=>({look:.08,grip:{[-1]:[-.12,h-.02,-.2]}}))})];
  scene({id:'tour',cast,n:()=>normal(x,z),r:4.4,scripts:[
   [[0,'Подивіться ліворуч: модерн. Праворуч: еклектика.'],[1,'А посередині?'],[0,'Посередині кондиціонер. Він тут теж надовго.'],[2,'А привиди є?'],[0,'Є один. Щороку обіцяє ремонт.'],[1,'А чого цегла така червона?'],[0,'Соромиться. Її довго не помічали.']],
   [[2,'А скільки років цьому будинку?'],[0,'Він просив не казати. Але бачив трамвай, якого не було.'],[1,'Як це?'],[0,'Трамвай обіцяли ще при ньому.'],[2,'І він досі чекає?'],[0,'Вікна на той бік, самі подивіться.']]]})
 }
 // ---- Ducks have the right of way
 const brood=[];
 function ducks(){
  const [x,z]=from(streetSpots.ducks),h=herd(()=>normal(x,z)),p=folk('Патрульний Артем',x-.95,z,facing(1,0),.96,{build:1,style:3,hair:'3f322b',hat:1,cap:'2f3f5a',top:3,upper:'2f3f5a',legs:0,lower:'2b3648',boots:1,shoe:3},{props:bind=>{rod([0,-.12,0],[0,.1,0],.014,milk,6);turned(0,.2,0,1,[[.11,-.012],[.11,.012,'d8433a'],[.075,.016,milk],[0,.016,milk]],14);turned(0,.2,0,-1,[[.11,-.012],[.11,.012,'d8433a'],[.075,.016,milk],[0,.016,milk]],14);bind('disc')},act:idle((c,h,a)=>{const m=local(.27,h+.44+.03*sin(3*c.t),-.3,0,.2);c.part('disc',m);return {glance:.4*sin(.6*c.t),grip:{1:point(m),[-1]:[-.46,h+.3,-.05]}}})});
  for(let i=0;i<7;i++){
   const big=i===0,k=big?1.5:.72,c=big?'8f6f4a':'f2d56a';object(frame(mul(X,k),mul(Y,k),mul(Z,k)),()=>{orb(0,.1,.02,.06,.055,.105,c,8,5);tri([-.03,.11,.11],[.03,.11,.11],[0,.15,.17],c);rod([0,.12,-.06],[0,.2,-.09],.026,c,6);orb(0,.215,-.1,.036,.034,.038,big?'5f7f4f':c,7,5);rod([0,.208,-.13],[0,.2,-.175],.016,'ee9a34',5,.008);for(const s of sides){orb(s*.026,.225,-.115,.006,.007,.006,ink,4,3);rod([s*.03,.055,.02],[s*.032,.005,.0],.008,'ee9a34',4);if(big)orb(s*.055,.1,.03,.016,.04,.08,'6f5238',6,3)}});
   const d={i,d:0};brood.push(d);own(h,()=>d.m||tiny)
  }
  let clock=0;const L=3.1,step=dt=>{clock+=dt;const T=30,u=clock%T,back=u>T/2,t=back?u-T/2:u;for(const d of brood){const s=clamp(t*.34-(d.i?.32+.23*d.i:0),0,L),q=back?L-s:s,go=s>0&&s<L?1:0;d.m=combined(on(x+.15+.05*sin(3*q+d.i),z-L/2+q,back?0:PI,.012*abs(sin(9*clock+d.i))*go),local(0,0,0,0,0,.12*sin(9*clock+d.i)*go))}};
  scene({id:'ducks',cast:[p],n:()=>normal(x,z),r:4.2,rest:6.5,step,scripts:single(['Стоїмо! Пішоходи з дітьми.','Документи в них є. Бачили лапки? Оригінал.','Третій раз за годину переходять. По-моєму, їм подобається, що всі чекають.','Мама каже «кря». У протокол так і записав.'])})
 }
 // ---- Music by request
 function music(){
  const [x,z]=from(streetSpots.music),h=herd(()=>normal(x,z));
  thing(h,x-.45,z,0,()=>{box(0,.24,0,.46,.46,.4,'8a5a38');object(local(.75,0,.75),()=>{lathe(0,.01,0,[[.17,0],[.19,.02],[.11,.03],[.1,.12],[0,.12]],'4a3a34',12);for(let i=0;i<5;i++)cyl(.06*cos(i*2),.15,.06*sin(i*2),.02,.006,gold,7)})});
  const m=folk('Маестро Юхим',x-.45,z,facing(1,.25),.94,{build:2,style:1,hair:'b9b0a4',beard:2,hat:1,cap:'4a4f5a',top:3,upper:'7a3f4a',legs:1,lower:'3b3a42',boots:1,shoe:3,glasses:1},{seat:true,
   props:bind=>{for(const s of sides){box(0,0,0,.09,.34,.17,'a8322f');box(0,0,-.088,.07,.3,.006,'e9d9a8');for(let k=0;k<8;k++)box(-s*.0,.13-k*.037,-.093,.05,.026,.006,s>0?(k%3?'fbf8ef':ink):'fbf8ef');bind('side'+s)}for(let k=0;k<9;k++){box((k-4)/9,0,0,.055,.31,.155,k%2?'d9503f':'8f2a2a')}bind('bellows')},
   act:idle((c,h,a)=>{const w=.2+.07*sin(1.7*c.t)*(1-.7*a),y=h+.2,lean=.08*sin(1.7*c.t)*(1-a);for(const s of sides)c.part('side'+s,local(s*w,y,-.29,0,-s*.12));c.part('bellows',frame([2*w-.08,0,0],Y,Z,[0,y,-.3]));return {pitch:-.06,twist:lean,look:-.1+.16*a,glance:lean*2+.1,grip:{1:[w+.07,y-.02,-.33],[-1]:[-w-.07,y-.02,-.33]}}})});
  const w=folk('Пані Ядвіга',x+1.1,z+.35,facing(-1,-.2),.87,{build:1,style:6,hair:'e0ddd4',top:3,upper:'8a9fc0',legs:3,lower:'6a4a5a',boots:1,shoe:3,glasses:1,hat:2,cap:'d9c9d0'});
  scene({id:'music',cast:[m,w],n:()=>normal(x+.3,z),r:4.6,scripts:[
   [[1,'А веселе вмієте?'],[0,'Це було веселе.'],[1,'А сумне?'],[0,'Сумне те саме, тільки повільніше.'],[1,'Грайте сумне. Мені сьогодні добре.'],[0,'Вам знижка.'],[1,'За що?'],[0,'За те, що зупинилися.']],
   [[0,'Цю пісню просив один капітан.'],[1,'У нас же нема моря.'],[0,'Тому й просив.'],[1,'І що капітан?'],[0,'Дослухав і пішов на роботу. У трамвайне депо.'],[1,'Так у нас і трамвая нема.'],[0,'Дуже самотня людина.']]]})
 }
 // ---- A company of two
 function lemonade(){
  const [x,z]=from(streetSpots.lemonade),h=herd(()=>normal(x,z));
  thing(h,x,z,0,()=>{box(0,.56,0,1.2,.05,.5,'f3e2b8');for(const s of sides)for(const k of sides)rod([s*.52,.54,k*.2],[s*.52,.02,k*.2],.024,'b98a4a',5);quad([-.6,.54,.255],[.6,.54,.255],[.6,.14,.27],[-.6,.14,.27],'f7d95a');label('ЛИМОНАД',0,.4,.285,.13,'2f6f4e',1.02);label('5 ГРН',0,.24,.285,.1,'c8372f');cyl(-.28,.74,0,.1,.3,'f6e98a',12,.085);cyl(-.28,.91,0,.1,.03,'e6f2ee',12);for(let i=0;i<4;i++)cyl(.05+i*.12,.63,.02*(i%2),.034,.09,'dff0ea',8,.04);for(let i=0;i<4;i++)orb(.1+i*.1,.61,-.15,.045,.038,.038,'f2cf3e',7,5)});block(x,z,1.25,.6,.7);
  const cast=[folk('Поліна, директорка',x-.3,z-.62,facing(.1,1),.68,{build:0,style:8,hair:'8a4f34',top:0,upper:'f2a0a8',legs:3,lower:'4f7f9a',shoe:0,glasses:1},{crown:1.34}),folk('Остап',x+.42,z-.7,facing(-.2,1),.6,{build:0,style:0,hair:'c9a05a',top:1,upper:'ffffff',accent:'5a9a6a',legs:2,lower:'5a5248',shoe:1,face:1},{crown:1.38,props:bind=>{cyl(0,0,0,.05,.13,'f6e98a',8,.06);bind('cup')},act:idle((c,h,a)=>{const s=bell(c.t%5,1.5,3)*(1-a),m=local(.1-.06*s,h+.2+.28*s,-.32+.06*s,.6*s);c.part('cup',m);return {look:.1*s,fold:s=>[s,-.55,.15],grip:{[-1]:transform(m,[-.05,0,0]),...(a>.05?{}:{1:transform(m,[.05,0,0])})}}})})];
  scene({id:'lemonade',cast,n:()=>normal(x,z),r:4.4,scripts:[
   [[0,'Лимонад! П’ять гривень! Домашній!'],[1,'Я лимони мив.'],[0,'Він у нас відділ якості.'],[1,'Я один випив. Якість є.'],[0,'Ти випив шість.'],[1,'То був контроль.'],[0,'Виручка нуль, зате відділ щасливий.']],
   [[1,'А якщо ніхто не купить?'],[0,'Підвищимо ціну.'],[1,'Навіщо?'],[0,'Щоб подумали, що справжній.'],[1,'А він який?'],[0,'Справжній. Але вони ж не знають.']]]})
 }
 // ---- The first video call
 function phone(){
  const [x,z]=from(streetSpots.phone),g=folk('Бабуся Настя',x-.42,z,PI,.86,{build:2,style:3,hair:'d9d6cf',top:4,upper:'7f9a8a',accent:'e9e4d4',legs:3,lower:'5a5068',boots:1,shoe:3,glasses:1},{seat:true,props:bind=>{kerchief('c9a0b0','fbf4e4');bind('head');box(0,0,0,.09,.17,.012,ink);panel(0,0,-.008,.078,.15,'9fdbe2');bind('phone')},act:idle((c,h,a)=>{const m=local(0,h+.2,-.42,-.5);c.part('phone',m);return {pitch:-.14,look:-.2+.14*a,glance:-.45*a,grip:{[-1]:transform(m,[-.045,-.04,.01]),...(a>.05?{}:{1:[.07+.02*sin(3*c.t),h+.22,-.45]})}}})});
  const b=folk('Онук Денис',x+.42,z,PI,.92,{build:0,style:1,hair:'5a4030',top:0,upper:'e8c65a',lower:'46566c',shoe:0},{seat:true,act:idle((c,h,a)=>({pitch:-.12,twist:.2,glance:.5,look:-.14,grip:{[-1]:[-.14,h+.06,-.34],...(a>.05?{}:{1:[.14,h+.06,-.34]})}}))});
  scene({id:'phone',cast:[g,b],r:4.2,scripts:[
   [[1,'Бабусю, натисни сюди.'],[0,'Натиснула. Ой, хто це?'],[1,'Це ти. Це камера.'],[0,'А чого я така здивована?'],[1,'Бо вперше дзвониш по відео.'],[0,'А кому дзвонити?'],[1,'Мені.'],[0,'Ти ж поруч сидиш.'],[1,'Тренуємося. Я у вересні їду вчитися.']],
   [[0,'А смайлик навіщо?'],[1,'Щоб показати настрій.'],[0,'То я голосом покажу.'],[1,'А якщо не чути?'],[0,'Тоді пиріжками. Поштою.'],[1,'Оце найкращий смайлик.']]]})
 }
 // ---- Lunch by the factory
 function lunch(){
  const [x,z]=from(streetSpots.lunch),h=herd(()=>normal(x,z));
  for(const s of sides){thing(h,x+s*.75,z,0,()=>{box(0,.24,0,.52,.48,.5,'b98a52');for(const y of [.12,.36])box(0,y,.256,.54,.09,.012,'d9ab70')});block(x+s*.75,z,.55,.52,.5)}
  thing(h,x,z+.1,0,()=>{box(0,.2,0,.5,.4,.44,'8fa3a8');box(0,.41,0,.54,.03,.48,'f3ecd8');cyl(-.1,.5,.05,.05,.16,'c9573f',9);box(.12,.45,0,.2,.05,.14,'e9c98a')});block(x,z+.1,.52,.46,.45);
  const suit={top:4,upper:'3f6a8a',accent:'f2c23e',legs:1,lower:'35586f',boots:1,shoe:3},eat=idle((c,h,a)=>{const b=bell(c.t%5.4+c.p.turnOf%2,1.4,2.7,.5)*(1-a),m=local(.14-.1*b,h+.12+.36*b,-.36+.14*b);c.part('food',m);return {look:-.08*b,grip:{1:a>.05?chat(c,h+.12,1)[1]:point(m),[-1]:[-.16,h+.05,-.33]}}}),food=bind=>{orb(0,.0,0,.055,.03,.045,'9a5a34',7,4);bind('food')};
  const cast=[folk('Паша',x-.75,z,facing(1,.35),.95,{...suit,build:0,style:0,hair:'8a5a3a'},{seat:true,props:food,act:eat}),folk('Михайлович',x+.75,z,facing(-1,.35),.93,{...suit,build:2,style:9,hair:'9a948a',beard:2},{seat:true,props:food,act:eat})];
  scene({id:'lunch',cast,n:()=>normal(x,z),r:4.4,scripts:[
   [[1,'Що в тебе?'],[0,'Котлета. А у вас?'],[1,'Теж котлета. Але з характером: дружина образилася.'],[0,'То, може, поміняємось?'],[1,'Ні. Свою образу треба з’їсти самому.']],
   [[0,'Михайловичу, а ви скільки тут працюєте?'],[1,'Тридцять один рік. З перервою на обід.'],[0,'І не набридло?'],[1,'Обід? Ні.'],[0,'А робота?'],[1,'Робота як латунь. Спершу блищить, потім звикаєш, а потім дивишся: таки блищить.']]]})
 }
 // ---- Yoga for beginners
 function yoga(){
  const [x,z]=from(streetSpots.yoga),h=herd(()=>normal(x,z));thing(h,x,z,0,()=>{for(const [u,v,c] of [[0,-1.15,'c9607a'],[-.85,.65,'5f9aae'],[.85,.65,'8aa85a']]){box(u,.02,v,.6,.02,1.5,c);rod([u-.3,.04,v+.75],[u+.3,.04,v+.75],.03,tint(c,.85),7)}});
  const tree=wobble=>c=>{const a=c.p.saying,w=wobble*sin(2.3*c.t);return {hip:.975,feet:s=>s<0?[-.07,.092,0]:[.15,.6+.03*w,-.05,-.5],pole:s=>s>0?[1,.15,-.25]:[-.13,0,-1],pitch:0,look:.03,glance:.3*w,fold:s=>[s,-.12,.3],grip:{1:[.1+.25*w*w,1.86-.5*a,-.08-.25*a],[-1]:[-.1-.25*w*w,1.86,-.08]}}};
  const cast=[folk('Інструкторка Дана',x,z-1.15,facing(0,1),.9,{build:0,style:7,hair:'5a3428',top:0,upper:'7f6fae',legs:0,lower:'3f3f5a',shoe:1},{act:tree(.12)}),
   folk('Валера',x-.85,z+.7,facing(0,-1),.96,{build:2,style:3,hair:'6b5544',beard:1,top:0,upper:'e9e4d8',legs:2,lower:'46566a',shoe:1},{act:tree(1)}),
   folk('Гена',x+.85,z+.7,facing(0,-1),.94,{build:2,style:9,hair:'8a8279',beard:3,top:1,upper:'ffffff',accent:'3f6fa0',legs:2,lower:'5a5248',shoe:2},{act:c=>{const a=c.p.saying;return {hip:.36,back:.1,feet:s=>[s*.2,.092,-.08],pole:s=>[s*.8,.4,-1],pitch:-.14,look:.12,glance:.2*sin(.8*c.t),grip:{[-1]:[-.24,.56,-.34],1:[.24,.56+.3*a,-.34]}}}})];
  scene({id:'yoga',cast,n:()=>normal(x,z),r:5,scripts:[
   [[0,'Вдихаємо. І відпускаємо все зайве.'],[1,'Живіт не відпускається.'],[0,'Подумайте про море.'],[2,'Я подумав. Захотілося шашлику.'],[0,'Тримаємо позу дерева.'],[1,'Я сосна.'],[2,'А я пеньок. Мені зручно.']],
   [[0,'Уявіть, що ви хмара.'],[2,'Дощова?'],[0,'Легка.'],[1,'Мене дружина сюди записала. Сказала, стану гнучким.'],[0,'І як?'],[1,'Уже погоджуюся з усім.']]]})
 }
 // ---- By appointment with the stars
 function stars(){
  const [x,z]=from(streetSpots.stars),h=herd(()=>normal(x,z));thing(h,x,z,0,()=>{for(let i=0;i<3;i++)rod([0,1.12,0],[.42*cos(i*2.1+.4),.02,.42*sin(i*2.1+.4)],.02,'9a6b42',5);object(local(0,1.24,0,.62),()=>{rod([0,0,.5],[0,0,-.6],.055,'f1ede2',12,.075);rod([0,0,-.6],[0,0,-.68],.088,'3f5a7a',12);rod([0,0,.5],[0,0,.6],.035,ink,9);rod([.07,.08,.2],[.07,.08,-.1],.014,ink,6)})});block(x,z,.5,.5,1.2);
  const p=folk('Астроном Вікентій',x+.03,z+.92,facing(0,-1),.92,{build:1,style:2,hair:'d5d2cb',beard:3,top:6,upper:'4a5a7a',accent:'d9d2ec',legs:1,lower:'4a4650',boots:1,shoe:3,glasses:1},{act:idle((c,h,a)=>{const b=(1-a)*(.6+.4*sin(.5*c.t));return {hip:.975-.05*b,pitch:-.1-.38*b,look:.1+.34*b,glance:.1,grip:{1:a>.05?chat(c,h,1)[1]:[.1,h+.1,-.42],[-1]:[-.14,h,-.3]}}})});
  scene({id:'stars',cast:[p],r:3.8,rest:6.5,scripts:single(['Удень зірок не видно. Але вони там, я домовився.','Сусіди думають, що я за ними стежу. А мені до Сатурна.','Хочеш глянути? Там пляма. То не планета, то голуб.','Світло від тієї зірки летіло чотириста п’ятдесят років. Якраз до свята встигло.'])})
 }
 // ---- Melons with opinions
 function melons(){
  const [x,z]=from(streetSpots.melons),h=herd(()=>normal(x,z)),melon=(u,v,y,k=1)=>{orb(u,y,v,.19*k,.17*k,.19*k,'3f7f45',10,7);for(let i=0;i<5;i++){const a=i*PI/2.5,q=t=>[u+.193*k*cos(t)*cos(a),y+.173*k*sin(t),v+.193*k*cos(t)*sin(a)];for(let j=-2;j<2;j++)rod(q(j*.6),q(j*.6+.6),.014*k,'8fc06a',4,.014*k,false)}};
  thing(h,x-.2,z-.3,0,()=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++)melon(-.6+i*.4,-.4+j*.4,.17);for(let i=0;i<3;i++)for(let j=0;j<2;j++)melon(-.4+i*.4,-.2+j*.4,.44);melon(-.2,0,.7);melon(.2,.0,.7,.9)});block(x-.2,z-.3,1.7,1.3,.8);
  thing(h,x+1.35,z+.1,-.2,()=>{box(0,.6,0,.7,.05,.5,'d9ab70');for(const s of sides)for(const k of sides)rod([s*.3,.58,k*.2],[s*.3,.02,k*.2],.022,'8a5a34',5);for(let i=0;i<3;i++)object(local(-.2+i*.2,.63,0,0,.3*i),()=>{for(let k=0;k<6;k++){const q=(k,r)=>[r*cos(PI*k/6),r*sin(PI*k/6),0];tri([0,0,.02],[...q(k,.15).slice(0,2),.02],[...q(k+1,.15).slice(0,2),.02],'e8503f');tri([0,0,-.02],[...q(k,.15).slice(0,2),-.02],[...q(k+1,.15).slice(0,2),-.02],'e8503f');quad([...q(k,.15).slice(0,2),-.02],[...q(k+1,.15).slice(0,2),-.02],[...q(k+1,.17).slice(0,2),.02],[...q(k,.17).slice(0,2),.02],'5f9f4f')}});rod([.34,.6,-.2],[.34,1.4,-.2],.018,'8a5a34',5);box(.03,1.3,-.2,.72,.3,.02,'f4ead2');label('КАВУНИ',0,1.3,-.186,.13,'2f7a45',.56);object(local(0,1.3,-.214,0,PI),()=>label('КАВУНИ',0,0,0,.13,'2f7a45',.56))});block(x+1.35,z+.1,.75,.55,.7,-.2);
  const p=folk('Продавець Рустам',x+.35,z+.85,facing(-.5,-1),.95,{build:2,style:0,hair:'2f2826',beard:2,top:0,upper:'f3efe4',legs:1,lower:'5a6a7a',shoe:2,hat:2,cap:'e0c98a',skin:3},{props:bind=>{melon(0,0,0,1.02);bind('melon')},act:idle((c,h,a)=>{const m=local(-.05,h+.12,-.38,0,.4*sin(.6*c.t)),k=(1-a)*max(0,sin(7*c.t))*bell(c.t%5,.5,2);c.part('melon',m);return {pitch:-.1,look:-.2+.2*a,glance:.35*(1-a),grip:{[-1]:transform(m,[-.17,-.1,.04]),1:a>.05?chat(c,h,1)[1]:transform(m,[.1,.14+.09*k,.06])}}})});
  scene({id:'melons',cast:[p],n:()=>normal(x+.2,z+.4),r:4.2,rest:6,scripts:single(['Чуєш, дзвенить? Це він каже: бери мене.','Солодкий, як перше вересня для батьків.','Цей мовчить. Мовчазні найсмачніші, але з ними важко.','Без кісточок? Без кісточок тільки обіцянки.'])})
 }
 // ---- A model ship and a very patient son
 function boat(){
  const [x,z]=from(streetSpots.boat),h=herd(()=>normal(x,z),30),c0=northEnd.axis(-2,-.71),toWater=onPlane(sub(c0,normal(x,z)),normal(x,z)),yaw=atan2(-dot(toWater,[cos(x/R),-sin(x/R),0]),-dot(toWater,cross([cos(x/R),-sin(x/R),0],normal(x,z))));
  const dad=folk('Тато Андрій',x,z,yaw,.96,{build:2,style:0,hair:'5a4436',beard:3,top:2,upper:'5a7f9a',accent:'f3ead8',legs:2,lower:'6a6250',shoe:1},{props:bind=>{box(0,0,0,.22,.12,.05,'3a4450');for(const s of sides)rod([s*.06,.06,0],[s*.06,.11,0],.012,chrome,5);rod([.0,.06,0],[.0,.36,-.08],.005,chrome,3);bind('remote')},act:idle((c,h,a)=>{const m=local(0,h+.1,-.34,-.5);c.part('remote',m);return {look:-.05,glance:.2*sin(.5*c.t),grip:{1:transform(m,[.1,-.02,.02]),[-1]:transform(m,[-.1,-.02,.02])}}})});
  const son=folk('Матвійко',x+.72*cos(yaw),z+.72*sin(yaw)*-1,yaw,.62,{build:0,style:1,hair:'7a5a40',top:1,upper:'fbf8ef',accent:'d9705a',legs:2,lower:'4a6a8a',shoe:0,face:1},{crown:1.36,act:idle((c,h,a)=>({look:.12*a,glance:.55*sin(.4*c.t),grip:{[-1]:[-.2,h+.02+.34*a,-.24]}}))});
  const hull='d9503f';for(const s of sides){quad([0,0,-.42],[s*.12,.1,-.1],[s*.12,.1,.32],[s*.05,0,.32],hull);quad([0,.12,-.46],[s*.12,.1,-.1],[0,0,-.42],[0,0,-.42],hull)}quad([-.12,.1,.32],[.12,.1,.32],[.05,0,.32],[-.05,0,.32],hull);quad([-.12,.1,-.1],[.12,.1,-.1],[.12,.1,.32],[-.12,.1,.32],'e9d9b4');tri([0,.12,-.46],[-.12,.1,-.1],[.12,.1,-.1],'e9d9b4');rod([0,.1,0],[0,.78,0],.01,'8a5a34',5);tri([0,.76,.01],[0,.18,.02],[.02,.18,.36],'fdfbf4');tri([0,.7,-.02],[0,.16,-.02],[0,.14,-.4],'fbeec8');own(h,()=>{const t=time*.32,n=northEnd.axis(-2+4.2*cos(t),-.71+1.7*sin(t)),m=northEnd.axis(-2+4.2*cos(t+.05),-.71+1.7*sin(t+.05));return combined(basis(n,sub(m,n),walker.support(n)+.03+.012*sin(2*time)),local(0,0,0,0,0,.1*sin(1.3*time)))});
  scene({id:'boat',cast:[dad,son],r:4.6,scripts:[
   [[1,'Тату, можна тепер я?'],[0,'Зараз, тільки розвернуся.'],[1,'Ти так казав годину тому.'],[0,'Течія.'],[1,'Це ставок.'],[0,'От бачиш, який складний ставок.'],[1,'Це ж мені подарували. На день народження.'],[0,'І бачиш, як я його бережу?']],
   [[0,'Колись у мене такого не було.'],[1,'А що було?'],[0,'Тріска. І калюжа.'],[1,'І як?'],[0,'Доплив до Америки. Двічі.'],[1,'Тату, на. Керуй ще.']]]})
 }
 // ---- After the film
 function film(){
  const [x,z]=from(streetSpots.film),cast=[folk('Дядько Олег',x-.45,z,facing(1,.35),.94,{build:2,style:3,hair:'a39a90',beard:2,top:3,upper:'6f8f9a',legs:1,lower:'4f4a44',boots:1,shoe:3,glasses:2}),
   folk('Аліса',x+.45,z+.05,facing(-1,.35),.89,{build:0,style:4,hair:'3a2b34',top:1,upper:'f7f3e6',accent:'8a5fa0',legs:3,lower:'3f3f58',shoe:1,face:1},{props:bind=>{lathe(0,-.1,0,[[.055,0],[.085,.17],[.08,.17]],i=>i%2?'d8433a':milk,10);for(let i=0;i<9;i++)orb(.05*sin(i*2.4),.09+.02*(i%3),.05*cos(i*2.4),.026,.022,.024,'fff3cf',5,3);bind('popcorn')},act:idle((c,h,a)=>{const m=local(-.12,h+.12,-.3);c.part('popcorn',m);const eat=bell(c.t%4.4,1,2)*(1-a);return {grip:{[-1]:transform(m,[-.07,0,.02]),...(a>.05?{}:{1:[.1-.04*eat,h+.2+.26*eat,-.34+.12*eat]})}}})})];
  scene({id:'film',cast,n:()=>normal(x,z),r:4.4,scripts:[
   [[1,'То він помер чи ні?'],[0,'Відкритий фінал.'],[1,'Тобто сценарист не знає.'],[0,'Сценарист довіряє глядачеві.'],[1,'А квиток я купувала за сценариста чи за глядача?'],[0,'За попкорн.'],[1,'Тоді фінал був смачний.']],
   [[0,'Колись тут показували три сеанси на день.'],[1,'І ви на всі ходили?'],[0,'На один. Але тричі.'],[1,'Такий гарний фільм?'],[0,'Гарна дівчина на касі.'],[1,'І чим закінчилося?'],[0,'Тридцять два роки. Досі йде.']]]})
 }
 function build(){walkers();film();sofa();kvass();pit();stop();banner();cat();dance();tour();ducks();music();lemonade();phone();lunch();yoga();stars();melons();boat()}
 return {build,routes,brood,kit:{...scenes.kit,idle,folk,sides,from}}
})();
