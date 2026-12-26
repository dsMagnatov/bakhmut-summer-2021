// Little scenes on the way: neighbours with something to say, children,
// pigeons, kittens, a goose. The hero only listens. A scene knows its cast,
// what they do when nobody is near, and a few conversations of 1 to 9 lines.
const sceneSpots={
 pigeons:[2.4,8.2],chalk:[-35.2,5.6],bikes:[-94,-4.8],babusi:[10.2,26.3],kittens:[31.6,6.4],goose:[-12.6,26.4],
 domino:[-91.2,2.2],garage:[-97.6,11.2],wedding:[70.6,7.6],miner:[46.45,7],rail:[-57.16,2.92],anglers:[westBank-1.04,-5.083]
};
// ---- What stands on the ground --------------------------------------------
function kerchief(c,trim,knot=true){
 // A headscarf over the skull, open at the face and tied under the chin.
 const rows=[[-.012,.05,-.03],[.03,.1,.012],[.09,.134,.022],[.15,.146,.02],[.21,.146,.014],[.262,.128,.012],[.302,.09,.01],[.322,.03,.008]],n=18;
 const open=y=>y<.225?1.02-.3*max(0,(y-.12)/.1):0;
 const p=(i,k)=>{const [y,r,z]=rows[i],o=open(y),a=o+(TAU-2*o)*k/n;return [r*sin(a),y,z-r*1.08*cos(a)]};
 for(let i=1;i<rows.length;i++)for(let k=0;k<n;k++)quad(p(i-1,k),p(i-1,k+1),p(i,k+1),p(i,k),i>4?tint(c,1.05):c);
 for(let i=1;i<5;i++)for(const k of [0,n])rod(p(i-1,k),p(i,k),.008,trim,4,.008,false);
 detail(()=>{for(let i=1;i<6;i++)for(let k=1;k<n;k+=2){const a=p(i,k+(i%2)),u=[a[0]*1.004,a[1],(a[2]-.014)*1.004+.014];orb(...u,.0068,.0068,.0068,trim,6,4)}});
 if(knot){orb(0,-.018,-.075,.026,.021,.022,c,6,4);for(const s of [-1,1])tri([0,-.018,-.08],[s*.075,-.075,-.088],[s*.02,-.09,-.088],trim)}
}
function chalkLine(points,w,c,shut=false){
 const q=shut?[...points,points[0]]:points;w*=1.35;
 for(let i=1;i<q.length;i++){
  const [a,b]=q[i-1],[u,v]=q[i],l=Math.hypot(u-a,v-b)||1,x=-(v-b)/l*w/2,z=(u-a)/l*w/2,k=.82+.3*((i*7)%5)/5;
  quad([a-x*k,0,b-z*k],[a+x*k,0,b+z*k],[u+x,0,v+z],[u-x,0,v-z],c)
 }
}
function chalkArt(){
 const round=(x,z,r,n=16,from=0,to=TAU,k=1)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [x+r*cos(a),z+r*k*sin(a)]});
 const white='f7f3e4',sky='8cc6e6',sun='ffd25a',rose='f19aa8',mint='9ad3a0',red='e8604f';
 // Hopscotch with numbers, a sun, the sea and a dolphin in trainers.
 object(local(1.25,0,-.55),()=>{
  const cells=[[0,0],[0,-.42],[-.21,-.84],[.21,-.84],[0,-1.26],[-.21,-1.68],[.21,-1.68]];
  cells.forEach(([x,z],i)=>{chalkLine([[x-.19,z-.19],[x+.19,z-.19],[x+.19,z+.19],[x-.19,z+.19]],.03,[white,rose,sky][i%3],true);
   object(local(x,.002,z,-PI/2),()=>unlisted(()=>write(String(i+1),0,0,0,.2,[white,rose,sky][i%3],{always:true})))});
  chalkLine(round(0,-2.05,.24,12),.03,sun)
 });
 chalkLine(round(-1.55,-1.5,.26),.045,sun,true);for(let i=0;i<9;i++){const a=i*TAU/9;chalkLine([[-1.55+.34*cos(a),-1.5+.34*sin(a)],[-1.55+.5*cos(a+.06),-1.5+.5*sin(a+.06)]],.035,sun)}
 for(let k=0;k<3;k++)chalkLine(Array.from({length:19},(_,i)=>[-1.45+i*.12,.42+k*.15+.045*sin(i*1.25+k)]),.03,sky);
 const body=[[-1.05,-.05],[-.86,-.25],[-.5,-.36],[-.12,-.3],[.16,-.12],[.34,-.1],[.2,.02],[-.1,.08],[-.5,.1],[-.82,.06],[-1.0,.18],[-1.2,.16]];
 chalkLine(body,.04,sky,true);chalkLine([[-.5,-.36],[-.38,-.58],[-.22,-.33]],.035,sky);chalkLine(round(.06,-.1,.02,6),.02,white,true);
 for(const x of [-.62,-.2]){chalkLine([[x,.1],[x+.02,.27]],.03,sky);chalkLine([[x-.05,.27],[x+.06,.27],[x+.16,.33],[x-.05,.33]],.03,red,true)}
 // A small house, a heart, and the town by its name.
 chalkLine([[-.2,-1.9],[-.2,-1.45],[.32,-1.45],[.32,-1.9],[.06,-2.16]],.035,rose,true);chalkLine([[-.2,-1.9],[.32,-1.9]],.03,rose);chalkLine([[.0,-1.45],[0,-1.66],[.13,-1.66],[.13,-1.45]],.026,mint);
 chalkLine(Array.from({length:17},(_,i)=>{const a=i*TAU/16;return [-.72+.014*16*sin(a)**3,-1.62-.014*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]}),.035,red,true);
 object(local(-.35,.002,.98,-PI/2),()=>unlisted(()=>write('БАХМУТ',0,0,0,.24,mint,{gap:22,always:true})))
}
// A Soviet saloon on a jack: three boxes, chrome and round lamps. x is ahead.
function zhiguli(){
 const c='7fb0a6',l=3.5,w=1.42,r=.1,wells=[1.12,-1.1].map(x=>wheelWell(x,.26,.27,.33));
 carBody(l,w,r,[[.26,.62,c],[.62,.66,chrome],[.66,.8,c]],i=>i%2?[]:wells.map(o=>i?{...o,x:-o.x}:o));
 box(0,.27,0,l-.4,.06,w-.2,ink);shell(l,w,r,[[0,.8],[.05,.835,c]]);
 flanks(l,w,r,(q,i)=>{
  const f=i===1;
  if(i%2===0){for(const o of wells){const p=i?{...o,x:-o.x}:o;wellInside(p,tint(c,.85),.24);roadWheel(p.x,.27,-.03,1,.27,.17,{rim:'cfd6d4',nuts:4,n:14})}
   detail(()=>{const m=i?-1:1;for(const u of [.42,-.42])stub(m*u,.72,0,.14,.025,.025,chrome);for(const u of [.86,.02,-.8])stub(m*u,.55,0,.012,.5,.006,tint(c,.7))})}
  else{
   for(const s of [-1,1]){lamp(s*.49,.62,f?.095:.05,f?clearLamp:redLamp);if(!f)lamp(s*.49,.74,.045,amberLamp)}
   if(f){stub(0,.62,0,.72,.16,.012,ink);detail(()=>{for(let k=0;k<5;k++)stub(0,.56+k*.032,.012,.7,.01,.012,chrome)});stub(0,.62,.02,.09,.09,.014,chrome)}
   else stub(0,.62,0,.44,.11,.012,'f6f4ea');
   stub(0,.42,.02,1.36,.09,.09,chrome);for(const s of [-1,1])stub(s*.4,.42,.1,.07,.16,.03,ink)
  }
 });
 // The cabin leans in at the top; glass sits between thin pillars.
 const A=[[-1.02,-.62],[.72,-.62],[.72,.62],[-1.02,.62]],B=[[-.72,-.5],[.3,-.5],[.3,.5],[-.72,.5]],p=(v,t,k)=>{const a=v===0?A:B;return a[t]&&[a[t][0],v===0?.82:1.26,a[t][1]]};
 for(let k=0;k<4;k++){const j=(k+1)%4,a=p(0,k),b=p(0,j),u=p(1,j),v=p(1,k),at=(x,y)=>lerp(lerp(a,b,x),lerp(v,u,x),y);
  quad(a,b,u,v,k%2?chrome:c);const o=cross(sub(b,a),sub(v,a)),out=mul(unit(o),dot(o,[a[0]+b[0]+.3,0,a[2]+b[2]])>0?.012:-.012),q=(x,y)=>add(at(x,y),out);
  for(const [x0,x1] of k%2?[[.05,.95]]:[[.08,.47],[.53,.92]]){quad(q(x0,.12),q(x1,.12),q(x1,.9),q(x0,.9),carGlass);quad(add(q(x0+.03,.45),out),add(q(x0+.03,.75),out),add(q(x0+(x1-x0)*.5,.88),out),add(q(x0+(x1-x0)*.3,.88),out),tint(carGlass,1.36))}}
 object(local(-.21,1.26,0),()=>shell(1.06,1.04,.08,[[-.01,0],[-.01,.025,c],[.06,.055,c]]));
 // The bonnet is up on its stay.
 object(local(.78,.86,0,0,0,.82),()=>{box(.46,0,0,.92,.03,1.24,c);box(.46,-.02,0,.84,.02,1.1,tint(c,.7))});rod([1.3,.84,.5],[1.16,1.24,.5],.012,iron,4);box(1.2,.84,0,.8,.02,1.1,ink);box(1.15,.88,-.1,.4,.1,.36,'8d9a9e');cyl(1.2,.98,-.1,.15,.08,'d3743c',10);
 // Jack, tool box and spanners on a rag.
 object(local(.3,.13,.86),()=>{box(0,-.09,0,.26,.04,.2,red);rod([-.09,-.07,0],[.06,.1,0],.025,red,5);rod([.09,-.07,0],[-.06,.1,0],.025,red,5);rod([0,.02,0],[0,.03,.34],.012,iron,4)});
 object(local(1.55,.13,1.05,0,.3),()=>{box(0,0,0,.44,.2,.22,'c9573f');box(0,.12,0,.46,.03,.24,tint('c9573f',.8));rod([-.12,.19,0],[.12,.19,0],.014,iron,5);panelUp(-.5,-.115,.1,.5,.32,'d9c79a');for(let k=0;k<4;k++)rod([-.68+k*.11,-.1,0],[-.66+k*.11,-.1,.2],.012,'aab4b5',5)})
}
// Everything that stays put. It is built with the town, before the trees.
function sceneProps(){
 const at0=sceneSpots;
 place(...at0.chalk,chalkArt,0,.108);
 bench(at0.babusi[0],at0.babusi[1],0);
 // Domino: a plank table with two stools and a game in progress.
 place(...at0.domino,()=>{
  box(0,.7,0,.92,.06,.78,'b8794a');for(const s of [-1,1])for(const k of [-1,1])rod([s*.36,.02,k*.29],[s*.36,.68,k*.29],.035,'7c5236',5);
  for(const s of [-1,1]){box(s*.86,seatHeight-.035,0,.42,.07,.62,'c58a55');for(const k of [-1,1])rod([s*.86,.02,k*.22],[s*.86,seatHeight-.07,k*.22],.04,'7c5236',5)}
  detail(()=>{const spots=[[-.3,.02,0],[-.17,.02,0],[-.04,.02,0],[.09,.02,0],[.19,.07,1],[.19,.2,1],[-.4,-.06,1]];
   for(const [x,z,t] of spots){box(x,.738,z,t?.058:.118,.016,t?.118:.058,'f3ecd8');box(x,.747,z,t?.056:.006,.002,t?.006:.056,ink);for(const s of [-1,1])for(let k=0;k<2;k++)panelUp(x+(t?(k-.5)*.03:s*.032),.7475,z+(t?s*.032:(k-.5)*.03),.011,.011,ink)}
   for(let k=0;k<4;k++)box(.36,.765,-.2+k*.075,.022,.05,.058,'f3ecd8');cyl(-.34,.78,.28,.035,.1,'8fb8a4',8)})
 });solid(...at0.domino,.95,.8,.8);for(const s of [-1,1])solid(at0.domino[0]+s*.86,at0.domino[1],.42,.62,.5);
 place(...at0.garage,()=>object(local(0,.06,0,-.035),zhiguli),0);solid(...at0.garage,3.6,1.5,1.4);
 // The kittens' box and the price on a stick.
 place(...at0.kittens,()=>{
  const c='c69a63';for(const s of [-1,1]){box(s*.3,.17,0,.02,.3,.44,c);box(0,.17,s*.22,.6,.3,.02,tint(c,.92));quad([s*.3,.32,-.22],[s*.3,.32,.22],[s*.44,.25,.22],[s*.44,.25,-.22],tint(c,1.08))}
  box(0,.03,0,.58,.02,.42,'8fa9c9');rod([.42,.02,-.3],[.42,.98,-.3],.018,'9a6b42',5);
  object(local(.42,.86,-.28,-.05),()=>{box(0,0,0,.78,.36,.02,'f4ead2');unlisted(()=>{write('КОШЕНЯТА',0,.07,.013,.076,'c23b2e',{gap:8,always:true});write('50 ГРН',0,-.08,.013,.1,ink,{gap:10,always:true})})})
 });solid(...at0.kittens,.66,.5,.4);
 // Luggage of the couple at the station.
 place(at0.rail[0]+.5,at0.rail[1]+1.42,()=>{box(0,.26,0,.62,.44,.24,'8c4a3a');for(const s of [-1,1])box(s*.18,.26,0,.05,.46,.26,'d9b06a');rod([-.09,.51,0],[.09,.51,0],.018,ink,5);box(.05,.6,0,.5,.2,.22,'3f6f7c');detail(()=>{for(const s of [-1,1])box(.05+s*.16,.6,.115,.05,.05,.01,gold)})},1.2);
 solid(at0.rail[0]+.5,at0.rail[1]+1.42,.55,.6,.8);
 finish()
}
// ---- Animals ---------------------------------------------------------------
function pigeonBody(c){
 const neck='5f8f86',head='5a6a74';
 orb(0,.105,.01,.052,.055,.1,c,8,5);orb(0,.15,-.07,.034,.05,.036,neck,7,4);orb(0,.198,-.088,.03,.031,.034,head,7,4);
 rod([0,.194,-.115],[0,.186,-.145],.009,'3d4348',4,.003);for(const s of [-1,1]){orb(s*.024,.204,-.1,.006,.006,.006,'e8872f',4,3);orb(s*.044,.115,.02,.016,.04,.088,tint(c,.86),6,3);box(s*.056,.1,.05,.008,.012,.05,'3f4a52');rod([s*.02,.06,0],[s*.022,.006,-.006],.007,'d9695a',4)}
 quad([-.03,.105,.085],[.03,.105,.085],[.045,.085,.19],[-.045,.085,.19],tint(c,.7))
}
function birdWings(c,span,chord){for(const s of [-1,1]){quad([s*.03,0,-chord*.4],[s*.03,0,chord*.5],[s*span*.6,.02,chord*.55],[s*span*.6,.02,-chord*.5],c);tri([s*span*.6,.02,-chord*.5],[s*span*.6,.02,chord*.55],[s*span,0,chord*.6],tint(c,.8))}}
function kittenBody(c,belly){
 orb(0,.095,.02,.052,.056,.1,c,8,5);orb(0,.085,.0,.045,.045,.07,belly,7,4);orb(0,.165,-.1,.062,.056,.056,c,9,5);orb(0,.15,-.145,.03,.022,.022,belly,6,3);
 for(const s of [-1,1]){tri([s*.02,.2,-.1],[s*.06,.19,-.095],[s*.05,.25,-.095],c);tri([s*.028,.203,-.105],[s*.052,.198,-.102],[s*.046,.235,-.1],'e9a7a0');orb(s*.025,.172,-.15,.011,.013,.008,'3a3230',5,3);for(const k of [-.05,.08])rod([s*.03,.07,k],[s*.032,.0,k-.008],.016,c,5)}
 orb(0,.156,-.165,.007,.006,.006,'d9827c',4,3);rod([0,.11,.11],[.02,.19,.17],.015,c,5,.013);rod([.02,.19,.17],[.0,.25,.16],.013,c,5,.006);
}
function gooseBody(){
 const w='fbf7ec',o='ee9a34';
 orb(0,.36,.04,.135,.13,.24,w,10,6);tri([-.07,.38,.24],[.07,.38,.24],[0,.46,.4],w);for(const s of [-1,1]){rod([s*.06,.26,.04],[s*.065,.03,.03],.018,o,5);tri([s*.065,.012,.06],[s*.01,.012,-.07],[s*.12,.012,-.07],o)}
}
function gooseNeck(){
 const w='fbf7ec',o='ee9a34';
 rod([0,0,.02],[0,.12,-.1],.055,w,8,.04);rod([0,.12,-.1],[0,.2,-.27],.04,w,8,.036);orb(0,.215,-.31,.048,.046,.064,w,8,5);rod([0,.225,-.36],[0,.215,-.45],.026,o,6,.012);rod([0,.196,-.355],[0,.17,-.43],.018,tint(o,.85),5,.008);for(const s of [-1,1])orb(s*.04,.235,-.325,.009,.01,.009,ink,5,3)
}
// ---- The scenes ------------------------------------------------------------
const scenes=(()=>{
 const {bell,span}=residents,sides=[-1,1],list=[],herds=[],calm=k=>1-Math.exp(-k);
 let seedling=977;const roll=(a=0,b=1)=>{seedling=seedling*16807%2147483647;return a+(b-a)*seedling/2147483647};
 const away=n=>len(sub(player.n,n))*R,facing=(dx,dz)=>atan2(-dx,-dz);
 const ahead=(p,yaw)=>p.forward=rot(onPlane(mul(Z,-1),p.n),p.n,yaw);
 function someone(name,x,z,yaw,scale,look,extra={}){
  residents.add('extra',x,z,yaw,scale,0,0,0,0,{scene:true,name,look,saying:0,yaw,xz:[x,z],...extra});return residents.all.at(-1)
 }
 // Speaking hands: the closer to the end of a word, the wider the gesture.
 const chat=(c,h,s=1,k=1)=>{const a=c.p.saying*k;return {[s]:[s*(.27-.02*a),h-.13+.42*a+.05*a*sin(5.1*c.t),-.08-.27*a-.04*a*cos(3.7*c.t)]}};
 const seated=p=>(seatHeight-p.floor)/p.scale+.133;
 // A turn begins and ends gently, and the feet step along.
 function swivel(p,yaw,dt,haste=4.2){
  const d=angle(yaw-p.yaw);p.swing=(p.swing||0)+(haste*haste*d-2*haste*(p.swing||0))*min(dt,.05);p.yaw+=p.swing*min(dt,.05);return d
 }
 function move(p,x,z,speed,dt,near=.05){
  // Walk in the plane of the scene, turn first, slow down at the goal.
  const dx=x-p.xz[0],dz=z-p.xz[1],d=Math.hypot(dx,dz),go=d>near?min(speed,d/max(dt,.001)):0;
  if(!go&&speed)p.swing=0;
  if(go){const turn=swivel(p,facing(dx,dz),dt,5.4);const k=go*dt*clamp(1.25-abs(turn));p.xz[0]+=dx/d*k;p.xz[1]+=dz/d*k;p.phase+=TAU*k/(p.scale*(p.stride||1.3))}
  p.weight+=((go?1:0)-p.weight)*calm(dt*10);settle(p);return d<=near
 }
 function settle(p){p.n=normal(...p.xz);ahead(p,p.yaw);p.floor=walker.support(p.n)}
 function scene(o){const s={ready:0,turn:0,r:4.6,rest:8,...o};s.n=s.n||(()=>s.cast[0].n);list.push(s);return s}
 // Loose things share one owner, so that far away nothing of it is drawn.
 function herd(n,reach=24){const h={at:n,reach,active:false,shown:false};herds.push(h);return h}
 function own(h,pose){const b=finish(pose);b.owner=h;return b}
 const tiny=frame(mul(X,.001),mul(Y,.001),mul(Z,.001),[0,-R,0]);
 const on=(x,z,yaw,h=0)=>{const n=normal(x,z);return basis(n,rot(onPlane(mul(Z,-1),n),n,yaw),walker.support(n)+h)};

 // ---- Phrases for the neighbours who were here before
 function oldFriends(){
  const who=r=>residents.all.filter(p=>p.role===r),alone=(r,name,lines,extra={})=>{const p=who(r)[0];p.name=name;p.saying=0;scene({id:r,cast:[p],scripts:lines.map(l=>[[0,l]]),r:3.6,rest:6,...extra})};
  alone('reader','Пан Аркадій',['Пишуть, завтра тридцять чотири. А сьогодні, виходить, прохолодно.','Кросворд. Річка в Бахмуті, вісім літер. Та я на ній виріс!','У вересні місту чотириста п’ятдесят. А на вигляд більше сорока не даси.','Новини хай полежать. Їм корисно вистигнути.']);
  alone('flowers','Оля',['Троянди з ринку. Сама собі купила, сама й радію.','Мама питає, від кого квіти. А вони від мене!','Понюхала букет, і ніби відпустка почалася.']);
  alone('basket','Пані Галина',['Помідори цього літа такі, що сіль сама проситься.','Тридцять гривень за огірки! Вони що, з вищою освітою?','Донесу, сяду на балконі, і нікого. Тільки я й вентилятор.']);
  alone('dog','Сергій',['Це не я його вигулюю. Подивіться уважно, хто попереду.','Рудий, фу! То чужий бутерброд.','Він кожного голуба знає в обличчя. І кожен голуб його.']);
  alone('traveller','Денис',['Потяг за сорок хвилин. Або за годину. Залізниця любить інтригу.','Їду до моря. Телефон показує, що я вдома. Може, він щось знає.','Валіза важча за мене. Половина там «про всяк випадок».']);
  alone('coffee','Аня',['Кава на вулиці вдвічі смачніша. Перевірено тричі за ранок.','Липень, лате з льодом і жодних планів до вечора.','Бачиш хмару? Кіт. А тепер уже пательня.']);
  const f=who('friend').sort((a,b)=>b.partner-a.partner);f[0].name='Ліда';f[1].name='Віра';for(const p of f)p.saying=0;
  scene({id:'friends',cast:f,auto:true,scripts:[
   [[1,'Чула, син Петренків на гітару записався?'],[0,'Чула. Весь під’їзд чув. П’ятий місяць одну пісню вчить.'],[1,'Яку?'],[0,'У тому й біда, що ніхто не впізнав.'],[1,'Зате під’їзд дружний став.'],[0,'Авжеж. Усі разом просять, щоб перестав.']],
   [[0,'Пам’ятаєш, які тут тополі були?'],[1,'Пам’ятаю. І пух. Ми ним у червні чхали хором.'],[0,'А я за ним сумую.'],[1,'За пухом?'],[0,'За тим червнем.']]]});
 }
 // ---- Somebody in the river, once in a visit
 // Three rounds in a circle: he asks, he bargains, he finds and loses it all,
 // and so he has every reason to begin again.
 const diver={state:'wait',look:0,clock:0,rest:55},diverRounds=[
  ['Хлопче! Ей, хлопак! Іди сюди.','Можеш, будь ласка, допомогти? Я тут шукаю золото.','Принеси мені Біг Мак меню. Не бургер, чуєш? Саме меню, з картоплею і колою.','І я покажу, де воно тут лежить.','Я його вимиваю. Тут реально є золото!','Усе. Мене тут не було.'],
  ['Хлопак! Це знову я. Ну що, приніс?','Ні? Спокійно. Може, черга. Може, в них переоблік.','А я, поки чекав, намив. Оце золото. А оце кришечка, вона за компанію.','Колу бери без льоду. Мені тут і так прохолодно.','І соус, кисло-солодкий! За соус покажу ще одне місце. Там срібло.','Тихо! Хтось іде. Я камінь.'],
  ['Хлопче! Меню вже не треба. Я знайшов!','Отакий самородок! Пішов із ним по Біг Мак сам.','Кажуть: «Здачі із золота нема». Уявляєш?','Я образився і кинув його назад у річку. На розплід.','Тепер знову голодний і знову шукаю. І де кинув, не пам’ятаю.','Давай так, хлопче: ти мене не бачив. Зараз пірну й почну спочатку.']
 ].map(r=>r.map(l=>[0,l]));
 function makeDiver(){
  const p=someone('Чоловік із річки',47.4,30,0,.93,{build:2,style:1,hair:'5d4630',beard:3,glasses:0,top:1,upper:'f4f0e4',accent:'2f6f96',skin:2,carry:2,legs:2,lower:'3b4a5c',hook:1},{lift:-3,hidden:true,
   props:bind=>{
    // Goggles pushed up on the forehead and a pan with something bright in it.
    for(const s of sides){turned(s*.052,.205,-.118,-1,[[.047,0],[.047,.02,'2f4a55'],[.036,.024,'6fc0cf'],[0,.02,'9fdbe2']],10);rod([s*.095,.205,-.11],[s*.125,.21,.03],.012,'2f4a55',4)}bind('head');
    lathe(0,0,0,[[.09,0],[.2,.05],[.215,.052],[.2,.062],[.09,.014],[0,.014]],'8d979b',16);for(let i=0;i<9;i++)orb(.09*sin(i*2.4)*(i%3+1)/3,.026,.09*cos(i*2.4)*(i%3+1)/3,.018,.012,.016,i%3?'f7cf4a':'ffe68a',5,3);bind('pan');
    // The hook: a leather cup on the forearm, a brass ring and polished steel.
    rod([0,-.13,0],[0,-.262,0],.036,'7a4a30',9,.05);rod([0,-.135,0],[0,-.155,0],.043,'4f3022',9);rod([0,-.245,0],[0,-.272,0],.055,'d9b25a',10);orb(0,-.275,0,.045,.022,.045,'4f3022',9,4);
    const bend=[[0,-.28],[0,-.34]];for(let k=0;k<=9;k++){const t=PI-k*PI*1.15/9;bend.push([.068+.068*cos(t),-.352-.078*sin(t)])}
    for(let k=1;k<bend.length;k++){const r=k=>k<8?.019:.019*(12.2-k)/4.2;rod([-bend[k-1][0],bend[k-1][1],0],[-bend[k][0],bend[k][1],0],r(k-1),'c6d0d3',8,r(k),k===bend.length-1)}bind('wrist1')},
   // Up to the waist out of the water, so that both arms are seen whole.
   act:c=>{const a=c.p.saying,w=sin(5.4*c.t),dig=bell(c.t%7.5,2.4,4.6,.5)*(1-a),m=local(-.27,1.19+.012*sin(2*c.t),-.36,.2+.07*sin(3*c.t),0,-.08);c.part('pan',m);
    return {hip:.975,feet:s=>[s*.15,.12,s*.09],pitch:-.05-.07*dig,look:.12-.42*dig,glance:.1*sin(1.3*c.t)+.3*dig,fold:s=>[s,-.75,.25],
     grip:{[-1]:transform(m,[-.02,-.015,.16]),1:[.38-.3*dig-.03*a*w,1.24+.09*dig+(.3+.05*w)*a,-.24-.1*dig-.08*a]}}}});
  diver.p=p;diver.h=herd(()=>p.n,30);
  // Rings on the water around him.
  for(let k=0;k<3;k++){for(let i=0;i<20;i++){const q=(j,r)=>[r*cos(j*TAU/20),0,r*sin(j*TAU/20)];quad(q(i,1),q(i+1,1),q(i+1,.9),q(i,.9),'d9f4ee')}
   own(diver.h,()=>{if(diver.state==='wait'||diver.state==='done')return tiny;const f=(time*.42+k/3)%1,r=.34+f*1.15,m=basis(p.n,p.forward,p.floor+.03+.004*k);return combined(m,frame(mul(X,r),Y,mul(Z,r)))})}
  // He says a line and waits for the arrow. Whoever walks away finds him later
  // at the same line, even after a new start of the page.
  const kept=()=>{try{sessionStorage.setItem('bakhmut-diver',diver.scene.turn%3+':'+diver.scene.at)}catch(e){}};
  diver.scene=scene({id:'diver',auto:true,hold:true,at:0,cast:[p],r:8,rest:1e9,ready:Infinity,scripts:diverRounds,kept,done:dive});
  try{const [turn,at]=(sessionStorage.getItem('bakhmut-diver')||'').split(':').map(Number);diver.scene.turn=turn%3||0;diver.scene.at=at>0&&at<diverRounds[diver.scene.turn].length?at:0}catch(e){}
 }
 function dive(whole=true){diver.state='sink';diver.clock=0;diver.rest=whole?55:4;diver.scene.ready=Infinity;diver.scene.kept()}
 // Open water all around: no bridge over his head, no railing, pier or jetty.
 function clearWater(n,x,z){
  if(!waterAt(x,z,-.95))return false;
  if(z>-52&&(z<-46||z>45.2||[...crossings,[railBridgeZ,1.7]].some(([c,h])=>abs(z-c)<h+1.5)))return false;
  if(blockers.some(b=>dot(b.n,n)>.985&&abs(dot(sub(n,b.n),b.right))*R<b.w+1.2&&abs(dot(sub(n,b.n),b.back))*R<b.d+1.2))return false;
  const e=onPlane(X,n),s=cross(e,n);for(let i=0;i<8;i++)for(const r of [.7,1.4])if(walker.support(unit(add(n,add(mul(e,cos(i*PI/4)),s,sin(i*PI/4)),r/R)))>.09)return false;
  return true
 }
 function advanceDiver(dt){
  const d=diver,p=d.p;d.clock+=dt;
  if(d.state==='wait'){
   if(!mode||(d.look-=dt)>0)return;d.look=.35;
   // Any water will do: the river or the pond, a few steps ahead of the hero.
   for(const a of [.45,-.45,.65,-.65,.9,-.9,1.15,-1.15])for(const far of [3.2,3.9,4.7,5.6,6.5]){
    const n=unit(add(player.n,rot(player.forward,player.n,a),far/R)),x=R*atan2(n[0],n[1]),z=R*Math.asin(n[2]);
    if(!clearWater(n,x,z))continue;
    p.n=n;p.floor=walker.support(n);d.state='rise';d.clock=0;return
   }
   return
  }
  if(d.state==='done'){p.lift=-3;p.hidden=true;if(d.clock>d.rest){d.state='wait';d.look=0}return}
  p.hidden=false;p.forward=onPlane(sub(player.n,p.n),p.n);
  const up=-.8+.018*sin(2.3*time);
  if(d.state==='rise'){const f=clamp(d.clock/.75);p.lift=-2.3+(up+2.3)*(smooth(f)+.16*sin(PI*f)*f);if(d.clock>1){d.state='talk';d.scene.ready=0}}
  else if(d.state==='talk'){p.lift=up;if(away(p.n)>13)dive(false)}
  else if(d.state==='sink'){p.lift=up-1.5*smooth(d.clock/.8);if(d.clock>1.1){d.state='done';d.clock=0}}
 }
 // ---- An old lady and her pigeons
 const flock=[];
 function makePigeons(){
  const [x,z]=sceneSpots.pigeons,p=someone('Баба Зіна',x,z,facing(-1,.35),.86,{build:2,style:3,hair:'d5d2cb',top:3,upper:'8a6fa0',legs:3,lower:'5d6b7c',boots:1,shoe:3,carry:2,glasses:1,skin:0},{
   props:bind=>{kerchief('e9e2d2','c25b6a');bind('head');box(0,-.12,0,.2,.22,.12,'d9b98a');for(let i=0;i<6;i++)orb(.05*sin(i*2),0,.03*cos(i*2),.02,.014,.02,'e9cf8e',5,3);bind('sack')},
   act:c=>{const h=1.01,f=bell(c.t%5.2,1.1,2.2,.5),a=c.p.saying;c.part('sack',local(-.25,h-.04,-.25));
    return {pitch:-.09-.06*f,look:-.26+.2*a,glance:.3*sin(.6*c.t),grip:{[-1]:[-.24,h-.02,-.2],[1]:[.16+.2*f,h+.1-.16*f+.2*a,-.24-.24*f]}}}});
  const h=herd(()=>p.n);
  for(let i=0;i<14;i++){
   const c=['8f9ba3','a3acb0','74808a','c9c4ba','8f9ba3'][i%5],b={i,perch:i<2,a:i*2.4,r:.75+.95*((i*37)%10)/10,fly:0,t:roll(0,9)};flock.push(b);
   pigeonBody(c);own(h,()=>b.m||tiny);birdWings(tint(c,.95),.27,.13);own(h,()=>b.wings||tiny)
  }
  scene({id:'pigeons',cast:[p],rest:5.5,scripts:['Оцей на плечі, то Аристарх. Він у нас головний.','Обережно, дитино, тут обідають.','Голуби погоду краще за телевізор знають. Сидять, значить, дощу не буде.','Тридцять років їх годую. Онуки прилітають рідше.','Вони ж не за хлібом. Вони за розмовою.','Аристархе, не клюй сережку. Вона пам’ятна.'].map(l=>[[0,l]]),
   step:dt=>{
    for(const b of flock){
     b.t+=dt;
     if(b.perch){const s=b.i?1:-1,m=combined(p.joints.chest||I,local(s*.17,.468,.01,0,s*.5+.4*sin(.7*b.t),0));b.m=combined(m,local(0,0,0,.1*sin(2.1*b.t)));b.wings=tiny;continue}
     const x0=x+b.r*cos(b.a+.16*sin(.21*b.t)),z0=z+b.r*sin(b.a+.16*sin(.21*b.t));
     if(!b.fly&&mode&&away(normal(x0,z0))<.95)b.fly=.001;
     if(b.fly){b.fly+=dt/3.4;if(b.fly>=1)b.fly=0}
     const f=b.fly,up=f?2.3*sin(PI*smooth(f)):0,out=f?1+1.7*sin(PI*f):1;
     const yaw=f?-b.a+(f<.5?PI/2:-PI/2)+PI:b.a*1.7+.9*sin(.33*b.t),peck=f?0:max(0,bell(b.t%3.1,.3,1.7,.2))*(.5+.5*sin(9*b.t));
     const m=on(x+(x0-x)*out,z+(z0-z)*out,yaw,up+.004);
     b.m=combined(m,local(0,0,0,f?.12:-.75*peck));b.wings=f?combined(m,combined(local(0,.12,0),frame(X,add(mul(Y,1),X,0),Z))):tiny;
     if(f){const w=sin(26*b.t);b.wings=combined(m,frame([1,.0,0],[0,1+2.4*w,0],Z,[0,.12,0]))}
    }}})
 }
 // ---- Two bicycles in the yard
 function makeBikes(){
  const [x,z]=sceneSpots.bikes,kids=[['Тимко',{build:0,style:0,hair:'6b4a34',top:1,upper:'f0c14b',accent:'3f6fa0',legs:2,lower:'50647c',shoe:0,face:1},'d8543f',0],['Соня',{build:0,style:8,hair:'b98a4a',top:0,upper:'ef8fa0',legs:2,lower:'5d7a5c',shoe:1,face:2,eyes:1},'3f8f9c',PI]].map(([name,look,paint,a])=>
   someone(name,x+2.6*cos(a),z+2.6*sin(a),0,.68,{carry:2,...look},{crown:1.34,a,roll:0,pace:1,
    props:bind=>{
     const at=(z,y=.3)=>[0,y,z];
     for(const [p,q] of [[at(.06),[0,.8,.2]],[at(.06),[0,.78,-.26]],[[0,.74,.18],[0,.8,-.27]],[at(.46),at(.06)],[at(.46),[0,.72,.18]],[[0,.98,-.3],[0,.7,-.25]]])rod(p,q,.026,paint,6,.026,false);
     for(const s of sides){rod([s*.04,.72,-.26],[s*.045,.3,-.46],.018,paint,5,.018,false);rod([0,.98,-.3],[s*.27,1.02,-.22],.015,chrome,5);rod([s*.2,1.01,-.24],[s*.3,1.03,-.2],.022,ink,5);for(let k=0;k<3;k++)rod([s*.3,1.03,-.2],[s*(.36+.02*k),.94-.03*k,-.12+.03*k],.005,['f2c23e','ffffff',paint][k],3,.005,false)}
     rod([0,.8,.2],[0,.86,.21],.02,iron,5);orb(0,.88,.24,.075,.03,.13,ink,8,4);bind('bike');
     for(const w of ['wheelA','wheelB']){for(let i=0;i<16;i++){const p=j=>[0,.27*cos(j*PI/8),.27*sin(j*PI/8)];rod(p(i),p(i+1),.028,rubber,5,.028,false);if(i%2)rod(O,p(i),.006,chrome,3,.006,false)}rod([-.05,0,0],[.05,0,0],.03,chrome,6);bind(w)}
     rod([-.07,0,0],[.07,0,0],.02,chrome,5);for(const s of sides){rod([s*.07,0,0],[s*.07,s*.15,0],.012,chrome,4);box(s*.12,s*.15,0,.1,.025,.08,ink)}bind('crank')},
    act:c=>{const {p}=c,w=-p.roll/.3,k=-p.roll/.55,free=p.name==='Тимко'?bell(p.t%9,1,4,.6):0,h=.935;
     c.part('bike',I);c.part('wheelA',local(0,.3,.46,w));c.part('wheelB',local(0,.3,-.46,w));c.part('crank',local(0,.3,.06,k));
     return {hip:.9,back:.2,feet:s=>[s*.11,.375+s*.15*cos(k),.06+s*.15*sin(k)],pitch:-.3+.24*free,look:.18,glance:.16*sin(p.t),grip:Object.fromEntries(sides.map(s=>[s,[s*(.27+.34*free),1.05+.38*free+.05*free*sin(7*p.t),-.21-.02*free]]))}}}));
  const ride=dt=>{for(const p of kids){
   const n0=p.n,to=sub(player.n,p.n),near=mode&&len(to)*R<1.7&&dot(to,p.forward)>0;p.pace+=((near?0:1)-p.pace)*calm(dt*(near?7:2));
   const v=2.05*p.pace;p.a-=v*dt/2.6;p.roll+=v*dt/p.scale;p.xz=[x+2.6*cos(p.a),z+2.6*sin(p.a)];p.yaw=facing(sin(p.a),-cos(p.a));settle(p);p.tip=local(0,0,0,0,0,.15*p.pace)}
   // Keep the pair apart even after one of them has stopped for the hero.
   const gap=angle(kids[0].a-kids[1].a);if(abs(gap)<1.6){const k=gap>0?0:1;kids[k].a+=.9*dt*kids[1-k].pace}};
  scene({id:'bikes',cast:kids,n:()=>normal(x,z),r:6.2,step:ride,scripts:[
   [[0,'Без рук! Дивись, без рук!'],[1,'А я без ніг! Ой.'],[0,'Хто останній, той купує морозиво!'],[1,'Ти ж минулого разу купував.'],[0,'Тому сьогодні я перший!'],[1,'Мама сказала до шостої. А вже яка?'],[0,'Вже вчорашня!']],
   [[1,'Давай до моря!'],[0,'На велику? Це ж три дні.'],[1,'То виїдемо зранку.'],[0,'А бутерброди?'],[1,'Бутерброди теж зранку.']]]})
 }
 // ---- Chalk on the paving
 function makeChalk(){
  const [x,z]=sceneSpots.chalk,squat=(dz,busy)=>c=>{
    const a=c.p.saying,u=c.t*2.2,k=busy*(1-a);
    return {hip:.37,back:.14,feet:s=>[s*.17,.092,s*.09-.03],pole:s=>[s*.75,.35,-1],pitch:-.82+.34*a,look:-.02+.5*a,glance:.2*sin(.7*c.t),grip:{1:[.17+.09*k*sin(u)+.06*a,.13+.42*a,-.44+.06*k*cos(1.7*u)],[-1]:[-.24,.36,-.26]}}};
  const chalk=c=>({props:bind=>{rod([0,-.09,-.02],[0,-.13,-.05],.014,c,6);bind('hand1')},crown:1.36});
  const a=someone('Марійка',x-.75,z+.62,facing(.2,-1),.62,{build:0,style:7,hair:'8a5a34',top:0,upper:'f6d15a',legs:2,lower:'c9607a',carry:2,face:1},{...chalk('8cc6e6'),act:squat(0,1)});
  const b=someone('Данько',x+.62,z+.35,facing(-.8,-.5),.6,{build:0,style:1,hair:'2f2a2b',top:1,upper:'eef2ee',accent:'5a9a6a',legs:2,lower:'47586e',carry:2,skin:3},{...chalk('e8604f'),act:squat(0,1)});
  scene({id:'chalk',cast:[a,b],r:4.2,scripts:[
   [[0,'Це море. А це я на дельфіні.'],[1,'А чого дельфін з ногами?'],[0,'Він на канікулах, йому можна.'],[1,'Тоді я домалюю йому кеди.'],[0,'Тільки не червоні! Червона крейда остання.'],[1,'Пізно.']],
   [[1,'А як піде дощ, усе змиє?'],[0,'Змиє.'],[1,'І місто?'],[0,'То ми завтра нове намалюємо. Більше.'],[1,'І з басейном?'],[0,'І з двома.']]]})
 }
 // ---- Three ladies at the entrance
 function makeBabusi(){
  const [x,z]=sceneSpots.babusi,sit=s=>c=>{const h=seated(c.p),a=c.p.saying;return {pitch:-.1,twist:s*.2,glance:s*.45+.12*sin(.8*c.t),look:-.04+.05*sin(5*c.t)*a,grip:{[-1]:[-.13,h+.07,-.34],...(a>.03?chat(c,h+.12,1,.8):{1:[.13,h+.08,-.35]})}}};
  const w=(knot,trim)=>({props:bind=>{kerchief(knot,trim);bind('head')}});
  const old={build:2,style:3,hair:'cfccc6',legs:3,boots:1,shoe:3,carry:2};
  const a=someone('Баба Нюра',x-.5,z,PI,.86,{...old,top:6,upper:'c9705a',accent:'f0d8b0',lower:'4d5a6b'},{seat:true,act:sit(-1),...w('c8504a','f5dfae')});
  const b=someone('Баба Тоня',x+.5,z,PI,.88,{...old,top:3,upper:'6f93a8',lower:'6b4f5c',glasses:1},{seat:true,act:sit(1),...w('5f8f74','f3ecd8')});
  const c0=someone('Баба Люда',x+1.55,z+.95,facing(-1,-.75),.87,{...old,top:4,upper:'8f7fae',accent:'d9cbe8',lower:'3f4a58'},{props:bind=>{kerchief('e6c25a','8a4a5a');bind('head');rod([0,-.86,0],[0,0,0],.017,'8a5a38',6);rod([0,0,.05],[0,.012,-.08],.022,'8a5a38',6);bind('cane')},
   act:c=>{const h=1.01;c.part('cane',local(.27,.87,-.24));return {pitch:-.13,look:.04,glance:.25*sin(.5*c.t),grip:{1:[.27,.885,-.24],...chat(c,h,-1,.8)}}}});
  scene({id:'babusi',auto:true,cast:[a,b,c0],n:()=>normal(x+.3,z+.4),r:5,rest:10,scripts:[
   [[0,'Хто це пішов?'],[1,'Не з нашого під’їзду. Наші о цій порі на дачі.'],[0,'Гарно йде. Мабуть, спортом займається.'],[2,'Або від когось тікає.'],[1,'У тебе як хто гарно йде, то одразу тікає.'],[2,'Я вісімдесят років тут сиджу, я бачила всяке.'],[0,'Тобі сімдесят два.'],[2,'То я сиджу наперед.']],
   [[1,'Кажуть, у серпні до сорока дійде.'],[0,'То ще нічого. У сімдесят другому асфальт тік.'],[2,'Тік, бо його тільки поклали.'],[1,'А теперішній не тече. Він і не липне.'],[0,'Зате клумби які зробили!'],[2,'Клумби мої. Хай думають, що то мерія.']],
   [[0,'Онук серед ночі як закричить! Думала, горимо.'],[1,'То наші шведам забили. На останній хвилині!'],[2,'Мій дід так зрадів, що капці на балкон улетіли.'],[0,'А мій сусіда поцілував.'],[1,'То й що? Не кожного літа таке.']]]})
 }
 // ---- Two anglers who would rather hunt
 function makeAnglers(){
  const old=residents.all.find(p=>p.role==='angler'),[x,z]=sceneSpots.anglers;old.name='Дядько Микола';old.saying=0;
  const g=someone('Григорович',x-.12,z+1.75,-PI/2-.12,.93,{build:2,style:3,hair:'6b5f56',beard:2,hat:1,cap:'5f6f4a',top:4,upper:'6f7f58',accent:'4b5a3c',legs:0,lower:'4a4f45',boots:1,shoe:3,carry:2},{
   props:bind=>{rod([0,0,.336],[0,0,-2.7],.022,'8a6a3f',6,.008);rod([0,.004,.316],[0,.004,.019],.032,ink,6);bind('prop');rod(O,[0,-1,0],.004,'c5c7b9',3,.004,false);bind('line');cyl(0,0,0,.031,.124,'f2c23e',6,.021);bind('float')},
   act:c=>{const h=1.01,a=c.p.saying,rodAt=local(.02,h+.23,-.42,.3+.014*c.breath,.1*a);c.part('prop',rodAt);
    const hand=transform(rodAt,[.04,0,.12]),aim=.5*bell(c.t%17,6,10,.7)*(1-a);
    return {pitch:-.05,look:-.18+.16*a,glance:.55*a,grip:{1:hand,[-1]:a>.05?chat(c,h,-1)[-1]:transform(rodAt,[-.05,0,-.03])},
     after:(j,world)=>{const start=transform(j.prop,[0,0,-2.7]),end=unit(transform(world,[0,0,-3.2])),bob=mul(end,R+.066+.02*sin(3.4*c.t+1));j.line=span(start,bob);j.float=basis(end,c.p.forward,len(bob)-R)}}}});
  scene({id:'anglers',cast:[old,g],n:()=>normal(x-.4,z+.9),r:4.6,scripts:[
   [[0,'Не клює.'],[1,'То не риба, то характер.'],[0,'От на полюванні краще. Ходиш, дихаєш, качок слухаєш.'],[1,'У мене рушниця з дев’яносто восьмого в чохлі. Жодного разу не стріляла, зате чиста.'],[0,'А мій пес боїться качок. Кряк, і він уже в машині.'],[1,'Тому ми тут.'],[0,'Тому ми тут. Риба хоч не кричить.'],[1,'Тихо! …Ні, здалося.']],
   [[1,'Кум торік ходив на зайця.'],[0,'І що?'],[1,'Заєць прийшов, подивився на кума й пішов.'],[0,'Культурний заєць.'],[1,'Отож. А з карасем і поговорити нема про що.'],[0,'Восени підемо на полювання.'],[1,'Ми це з дві тисячі дев’ятого кажемо.'],[0,'То й добре. Є куди збиратися.']]]})
 }
 // ---- A miner after the shift
 function makeMiner(){
  const [x,z]=sceneSpots.miner,p=someone('Степанович',x,z,-PI/2,.95,{build:2,style:3,hair:'3f3a39',beard:1,top:4,upper:'3f5a70',accent:'c9cfd0',legs:1,lower:'36444f',boots:1,shoe:3,carry:2,skin:2},{seat:true,
   props:bind=>{const c='f08a2c';lathe(0,.196,.012,[[.172,0],[.166,.016],[.156,.05],[.13,.1],[.085,.136],[.02,.152],[0,.153]],c,16);box(0,.2,-.15,.2,.014,.1,c);box(0,.275,.012,.03,.13,.27,tint(c,.86));turned(0,.262,-.142,-1,[[.036,-.02],[.036,.02,ink],[.027,.024,clearLamp],[0,.02,'fffbe6']],10);bind('head');
    cyl(0,0,0,.034,.2,'5f8a70',10);cyl(0,.115,0,.036,.05,'d9dcd6',10);bind('flask')},
   act:c=>{const h=seated(c.p),sip=bell(c.t%14,3,5.4,.9)*(1-c.p.saying),a=c.p.saying;const f=local(.17-.12*sip,h+.16+.34*sip,-.36+.1*sip,.9*sip);c.part('flask',f);
    return {pitch:-.08+.1*sip,look:.2-.1*sip,glance:.3*sin(.31*c.t)*(1-sip),grip:{1:transform(f,[.03,0,0]),...(a>.03?chat(c,h+.1,-1,.8):{[-1]:[-.2,h+.03,-.3]})}}}});
  scene({id:'miner',cast:[p],rest:6,scripts:['Двадцять шість років під землею. Тому сиджу і просто дивлюся на небо.','У шахті цілий рік чотирнадцять градусів. У липні я за нею сумую.','Сіль усюди солона, але наша найкраща. Я пробував.','Зміна скінчилася, а додому не йду. Сонце ж іще не скінчилося.','Дружина каже: вимий обличчя. А я кажу: то засмага.'].map(l=>[[0,l]])})
 }
 // ---- A couple with a guitar on their way to a wedding
 function makeTravellers(){
  const [x,z]=sceneSpots.rail,yaw=1.56+PI,m=someone('Михай',x,z-.5,yaw,.95,{build:2,style:1,hair:'2b2627',beard:2,hat:2,cap:'4a3a34',top:2,upper:'b8433c',accent:'f2c766',legs:1,lower:'3b3a4a',boots:1,shoe:3,carry:2,skin:3},{seat:true,
   props:bind=>{
    // The guitar lies across the lap: two bouts, a waist, a neck and pegs.
    const c='c98440',d='7a4526';for(const [x,r] of [[.13,.15],[-.09,.115]])turned(x,0,0,1,[[0,-.045],[r,-.045,d],[r,.045,d],[0,.047,c]],16);turned(-.0,0,.0,1,[[.045,.049],[0,.05,ink]],12);
    box(-.36,0,.045,.42,.045,.03,'4a3026');box(-.61,.006,.045,.12,.07,.022,d);box(.16,0,.055,.02,.1,.014,'3a2a22');for(let k=-1;k<2;k++)rod([.16,k*.012,.063],[-.56,k*.01,.063],.0022,'efe9d2',3,.0022,false);bind('guitar')},
   act:c=>{const h=seated(c.p),a=c.p.saying,play=1-.75*a,b=sin(9*c.t)*play,g=local(.04,h+.15,-.27,-.14,0,-.32);c.part('guitar',combined(g,local(0,0,0,0,PI)));
    return {pitch:-.12+.03*sin(4.5*c.t)*play,twist:.1,look:-.14+.2*a+.04*sin(4.5*c.t)*play,glance:.3-.2*play,grip:{1:transform(g,[.1,.07+.035*b,-.09]),[-1]:transform(g,[-.38+.03*sin(1.1*c.t),-.02,-.06])}}}});
  const w=someone('Рада',x,z+.5,yaw,.88,{build:1,style:8,hair:'262022',top:3,upper:'2f7f86',legs:3,lower:'b83f58',shoe:3,boots:1,carry:2,skin:3,face:2,eyes:0},{seat:true,
   props:bind=>{for(const s of sides)for(let i=0;i<9;i++){const q=(i,r)=>{const a=s*(.25+i*.32);return [r*sin(a),.36+(i<5?i*.012:(9-i)*.012)+(r>.2?-.16-.02*(i%2):.02),-r*.82*cos(a)+.01]};quad(q(i,.13),q(i+1,.13),q(i+1,.235),q(i,.235),i%2?'e8a93c':'d9603f')}bind('chest');
    for(const s of sides)turned(s*.108,.045,.03,s,[[.03,-.004],[.03,.004,gold],[.02,.004,gold]],10);bind('head')},
   act:c=>{const h=seated(c.p),a=c.p.saying,clap=(1-a)*.03*sin(9*c.t);return {pitch:-.08,twist:-.16,glance:-.4+.3*a,look:.02,grip:a>.03?{...chat(c,h+.12,1),[-1]:[-.14,h+.08,-.34]}:{1:[.045+clap,h+.17,-.36],[-1]:[-.045-clap,h+.17,-.36]}}}});
  scene({id:'rail',cast:[w,m],n:()=>normal(x+.4,z),r:4.4,scripts:[
   [[0,'Михаю, ти квитки взяв?'],[1,'Взяв. І гітару взяв.'],[0,'Я про квитки питала.'],[1,'А я про головне відповів.'],[0,'До доньки на весілля їдемо, а він мені концерт на пероні.'],[1,'То репетиція! Вісім годин дороги, вагон має бути готовий.'],[0,'Грай уже. Тільки ту, під яку ми познайомилися.'],[1,'Радо, я іншої й не знаю.']],
   [[0,'Потяг запізнюється.'],[1,'То не він запізнюється, то ми рано прийшли.'],[0,'На дві години рано.'],[1,'Зате місце з видом на локомотив.'],[0,'Сідайте, послухайте. З піснею дорога коротша.']]]})
 }
 // ---- Kittens that will not stay in the box
 const litter=[];
 function makeKittens(){
  const [x,z]=sceneSpots.kittens,home=[x-.8,z+.3],p=someone('Баба Катя',...home,facing(1,.4),.86,{build:2,style:3,hair:'d9d6cf',top:0,upper:'d98f5a',legs:3,lower:'4f6b62',boots:1,shoe:3,carry:2},{bow:0,task:null,stride:1.05,
   props:bind=>{kerchief('7fa6c9','f6f1e2');bind('head')},
   act:c=>{const {p}=c,b=p.bow,h=1.01-.36*b,a=p.saying*(1-b),hold=p.task&&p.task.held?1-b:0;
    return {hip:(.975-(.039+.023*cos(2*c.phase-.61))*c.g)*(1-b)+.615*b,pitch:-.07-.95*b,look:-.12+.45*b+.1*a,grip:b>.02||hold>.02?Object.fromEntries(sides.map(s=>[s,lerp([s*.09,h+.16,-.3],[s*.09,.3,-.46],b)])):chat(c,h,1)}}});
  const h=herd(()=>normal(x,z));
  ['e2a45c','8d9298','f2ede0','4b4647','c9885a'].forEach((c,i)=>{const k={i,state:'box',t:1.2+i*1.7,xz:[x+(i%3-1)*.15,z+(i>2?.09:-.08)],yaw:i*1.3,goal:null,held:false};litter.push(k);kittenBody(c,i===2?'ffffff':'f6ead6');own(h,()=>k.m||tiny)});
  // Round the box, not through it.
  const walk=(gx,gz,speed,dt,near)=>{
   const [a,b]=p.xz,dx=gx-a,dz=gz-b,l=dx*dx+dz*dz||1,t=((x-a)*dx+(z-b)*dz)/l,cx=a+dx*t-x,cz=b+dz*t-z,gap=Math.hypot(cx,cz);
   if(t<=.02||t>=.98||gap>.8||l<.02)return move(p,gx,gz,speed,dt,near);
   const q=Math.sqrt(l),side=(cx*-dz+cz*dx)>=0?1:-1;move(p,x-dz/q*side*.94,z+dx/q*side*.94,speed,dt,.02);return false
  };
  const step=dt=>{
   const outside=litter.filter(k=>k.state!=='box'&&!k.held).length;
   for(const k of litter){
    k.t-=dt;
    if(k.held){k.m=combined(p.joints.chest||I,local(0,.2,-.27,.25,PI/2,.1*sin(5*p.t)));continue}
    if(k.state==='box'){
     if(k.t<0&&outside<4){const a=roll(0,TAU),r=roll(1.05,1.62);k.goal=[x+r*cos(a),z+r*sin(a)];k.state='run';k.hop=0}
     else{k.m=on(...k.xz,k.yaw+.3*sin(p.t+k.i),.045+.02*max(0,sin(3*p.t+k.i*2)));continue}
    }
    if(k.state==='sit'&&mode&&away(normal(...k.xz))<.75&&k!==p.task){const a=roll(0,TAU);k.goal=[x+1.5*cos(a),z+1.5*sin(a)];k.state='run'}
    if(k.state==='run'){
     const dx=k.goal[0]-k.xz[0],dz=k.goal[1]-k.xz[1],d=Math.hypot(dx,dz);
     if(d<.06){k.state='sit';k.t=roll(1,3)}else{const v=min(1.55*dt,d);k.xz[0]+=dx/d*v;k.xz[1]+=dz/d*v;k.yaw+=angle(facing(dx,dz)-k.yaw)*calm(dt*14)}
     // Out of the box in one jump, then a bouncing run.
     const r=Math.hypot(k.xz[0]-x,k.xz[1]-z),wall=r<.62?.34*sin(PI*clamp(r/.62)):0;k.m=on(...k.xz,k.yaw,max(wall,.05*abs(sin(13*p.t+k.i))));continue
    }
    k.m=combined(on(...k.xz,k.yaw+.5*sin(.8*p.t+k.i)),local(0,0,0,.1*max(0,sin(2.7*p.t+k.i))))
   }
   // She picks the nearest one, carries it home and starts again.
   let t=p.task;if(!t){const free=litter.filter(k=>k.state==='sit'&&!k.held).sort((a,b)=>Math.hypot(a.xz[0]-p.xz[0],a.xz[1]-p.xz[1])-Math.hypot(b.xz[0]-p.xz[0],b.xz[1]-p.xz[1]));t=p.task=free[0]||null;p.stage=0}
   const stop=mode&&away(p.n)<.95&&dot(sub(player.n,p.n),p.forward)>0?0:1,speed=1.02*stop;
   if(!t){walk(...home,speed,dt,.05);p.bow*=1-calm(dt*6);return}
   if(p.stage===0){const dx=t.xz[0]-p.xz[0],dz=t.xz[1]-p.xz[1],d=Math.hypot(dx,dz)||1;if(t.state==='run'){p.task=null;return}if(walk(t.xz[0]-dx/d*.42,t.xz[1]-dz/d*.42,speed,dt,.07)||d<.47)p.stage=1}
   else if(p.stage===1||p.stage===3){
    move(p,...p.xz,0,dt);const at=p.stage===1?t.xz:[x,z];swivel(p,facing(at[0]-p.xz[0],at[1]-p.xz[1]),dt,5.4);p.bow+=(1.04-p.bow)*calm(dt*4.6);
    if(p.bow>.96){if(p.stage===1){t.held=true;p.stage=2}else{t.held=false;t.state='box';t.t=roll(2.5,7);t.xz=[x+(t.i%3-1)*.15,z+(t.i>2?.09:-.08)];p.task=null}}
   }else{p.bow+=(0-p.bow)*calm(dt*6);const dx=p.xz[0]-x,dz=p.xz[1]-z,d=Math.hypot(dx,dz)||1;if(p.bow<.4&&move(p,x+dx/d*.76,z+dz/d*.76,speed,dt,.05))p.stage=3}
  };
  scene({id:'kittens',cast:[p],n:()=>normal(x,z),r:4.4,rest:4.5,step,scripts:['Куди! Назад у ящик! Ой лишенько.','П’ятеро їх. Чи четверо? Стійте рівно, я рахую!','Беріть сірого, він найспокійніший. Був. Де сірий?','П’ятдесят гривень. А хто спіймає, тому задарма.','Їхня мама мишей ловить. А я ловлю їх.','Віддам тільки в добрі руки. Ваші покажіть. Годяться!'].map(l=>[[0,l]])})
 }
 // ---- The goose and the post
 function makeGoose(){
  const [x,z]=sceneSpots.goose,r=1.75,p=someone('Листоноша Оксана',x+r,z,0,.9,{build:1,style:7,hair:'a5603a',hat:1,cap:'3f6fa0',top:3,upper:'8fb6d3',legs:0,lower:'34506b',shoe:0,carry:0,bag:'2f5d8a'},{a:0,run:0,stride:1.75,clock:0,dir:1,
   props:bind=>{box(0,0,0,.2,.13,.008,'f7f0dc');tri([-.1,.065,.005],[.1,.065,.005],[0,-.01,.005],'e2d4b4');orb(.06,-.03,.006,.016,.016,.006,'c8372f',6,3);bind('letter')},
   act:c=>{const {p}=c,h=.97,s=1-p.run,a=p.saying*s,l=local(.2+.05*s,h+.22+.42*s+.05*a*sin(6*c.t),-.3-.08*s,-.2,0,.2*sin(5*c.t)*a);c.part('letter',l);
    return {pitch:-.05-.16*p.run+.1*s,look:.02-.2*s,glance:p.run*.75*sin(1.9*c.t),grip:{1:transform(l,[.05,-.06,.02]),[-1]:[-.24-.04*c.step,h+.05+.1*c.step,-.18-.16*c.step]}}}});
  const h=herd(()=>normal(x,z)),g={name:'Гусак Борис',saying:0,n:p.n,m:tiny,flap:0};
  gooseBody();own(h,()=>g.m);gooseNeck();own(h,()=>g.neck||tiny);birdWings('f1ecdf',.5,.26);own(h,()=>g.wings||tiny);
  const step=dt=>{
   p.clock+=dt;const phase=p.clock%15,near=mode&&away(p.n)<1.35&&dot(sub(player.n,p.n),p.forward)>0,want=phase<9&&!near?1:0;
   p.run+=(want-p.run)*calm(dt*4);const v=2.15*p.run;p.a+=v*dt/r;p.phase+=TAU*v*dt/(p.scale*p.stride);p.weight=p.run;
   p.xz=[x+r*cos(p.a),z+r*sin(p.a)];const along=facing(-sin(p.a),cos(p.a)),back=facing(sin(p.a),-cos(p.a));
   swivel(p,p.run>.4?along:back,dt,5.4);settle(p);
   const b=p.a-.62-.12*p.run+.05*sin(3*p.t),q=[x+r*cos(b),z+r*sin(b)],yaw=facing(-sin(b),cos(b))+.12*sin(8*p.t)*p.run;g.n=normal(...q);
   const hiss=1-p.run,m=combined(on(...q,yaw,.02*abs(sin(9*p.t))*p.run),local(0,0,0,0,0,.09*sin(9*p.t)*p.run));g.m=m;
   g.neck=combined(m,local(0,.4,-.13,.12+.5*hiss+.12*sin(7*p.t)-.25*p.run+.3*g.saying));
   g.wings=combined(m,frame(X,[0,1,0],Z,[0,.44,.02]));const w=.6+.9*sin(p.t*(8+10*p.run));g.wings=combined(m,combined(local(0,.43,.02,.1),frame([1,0,0],[0,1+6*w*(.35+.65*p.run),0],Z)))
  };
  scene({id:'goose',cast:[p,g],n:()=>normal(x,z),r:5.4,rest:7,step,scripts:[
   [[0,'Борисе, я лист принесла! Лист, а не себе!'],[1,'Га-га-га!'],[0,'Це рекомендований! Тут розписатися треба, а не щипатися!'],[1,'Га.'],[0,'Гаразд. Пенсію теж собі забереш?'],[1,'Га-га!']],
   [[0,'П’ятий день! П’ятий день він мене супроводжує!'],[1,'Га-га.'],[0,'Собаки в селі ввічливі, коти ввічливі. А цей служить.'],[1,'Га!'],[0,'Та бачу, що старший зміни.']]]})
 }
 // ---- Domino in the yard
 function makeDomino(){
  const [x,z]=sceneSpots.domino,play=k=>c=>{const h=seated(c.p),a=c.p.saying,u=(c.t+k*3.4)%6.8,lift=bell(u,.6,1.7,.5),hit=bell(u,1.95,2.25,.14),top=(.735-c.p.floor)/c.p.scale;
   return {pitch:-.2+.08*lift,look:-.2+.16*a,glance:.12*sin(c.t),grip:{1:[.14,max(top+.09,h+.12)+.3*lift-.02*hit,-.36-.06*hit],[-1]:a>.05?chat(c,h+.14,-1,.8)[-1]:[-.16,top+.08,-.34]}}};
  const a=someone('Дядько Толя',x-.86,z,facing(1,0),.94,{build:2,style:9,hair:'8a8580',beard:2,top:0,upper:'f1ede2',legs:2,lower:'51607a',shoe:1,carry:2,skin:2},{seat:true,act:play(0)});
  const b=someone('Петрович',x+.86,z,facing(-1,0),.95,{build:1,style:3,hair:'b9b5ae',hat:1,cap:'6f6a5c',top:6,upper:'5f86a3',accent:'e9e2cf',legs:1,lower:'4a463f',boots:1,shoe:3,carry:2,glasses:2},{seat:true,act:play(1)});
  scene({id:'domino',cast:[a,b],n:()=>normal(x,z),r:4.2,scripts:[
   [[0,'Риба!'],[1,'Яка риба? У тебе ще шістка-шістка на руках.'],[0,'То запасна.'],[1,'Ми з восьмого класу граємо, і ти з восьмого класу мухлюєш.'],[0,'Зате стабільність.'],[1,'Роздавай. Програєш, фарбуєш лавку.'],[0,'Я її й торік фарбував.'],[1,'Отож. Гарна лавка вийшла.']],
   [[1,'Сусід знову машину під вікном розібрав.'],[0,'Він її не розібрав, він її вивчає.'],[1,'Двадцять років вивчає.'],[0,'Професор.'],[1,'Ходи вже. Сонце сідає.'],[0,'Хай сідає. У нас лавка вільна.']]]})
 }
 // ---- Legs under a Zhiguli
 function makeGarage(){
  const [x,z]=sceneSpots.garage;
  const v=someone('Дядя Вова',x-.35,z+1.5,PI,.95,{build:2,style:0,hair:'5a4a40',top:0,upper:'8a9aa0',legs:0,lower:'3f5f8a',shoe:1,carry:2},{tip:local(0,.17,0,PI/2),still:true,
   act:c=>({hip:.975,feet:s=>[s*.17,.092,0,(s>0?.32*max(0,sin(7*c.t))*(.25+c.p.saying):.05*sin(c.t))],pitch:0,look:0,glance:0,grip:{1:[.2,1.5,-.12],[-1]:[-.2,1.5,-.12]}}),anchor:p=>add(mul(p.n,R),p.n,.95)});
  const s=someone('Славко',x+.72,z+1.55,facing(-1,.05),.7,{build:0,style:2,hair:'4a3226',top:4,upper:'d9883f',accent:'f3e2c4',legs:0,lower:'52647c',shoe:0,carry:2,face:1},{crown:1.3,
   props:bind=>{rod([0,-.1,0],[0,.13,0],.013,'b9c3c5',5);for(const k of [-1,1]){rod([0,.13,0],[k*.028,.17,0],.012,'b9c3c5',4);rod([k*.028,.17,0],[k*.018,.2,0],.011,'b9c3c5',4)}bind('key')},
   act:c=>{const h=1.01,a=c.p.saying,k=local(.24,h+.12+.24*a,-.32,-.5);c.part('key',k);return {pitch:-.12,look:-.3+.2*a,glance:.25*sin(.9*c.t),grip:{1:transform(k,[0,-.05,.02])}}}});
  scene({id:'garage',cast:[v,s],n:()=>normal(x,z+1.3),r:4.3,scripts:[
   [[0,'Ключ на сімнадцять!'],[1,'Ось.'],[0,'Це на тринадцять.'],[1,'На ньому написано сімнадцять.'],[0,'Написано! На паркані теж написано.'],[1,'Дядю Вово, а вона поїде?'],[0,'Ця копійка мого батька возила, мене возила. І тебе повезе.'],[1,'Куди?'],[0,'До моря. Щороку збираємося.']],
   [[1,'Дядю Вово, а чому ви завжди під машиною?'],[0,'Бо тут тінь.'],[1,'А деталь зайва лишилася.'],[0,'Поклади до інших.'],[1,'Там уже друга машина збирається.'],[0,'От бачиш. А казали, марно лежу.']]]})
 }
 // ---- Newlyweds and a tireless photographer
 function makeWedding(){
  const [x,z]=sceneSpots.wedding;
  const bride=someone('Юля',x-.27,z-.55,facing(.05,1),.88,{build:0,style:5,hair:'8a5a34',top:0,upper:'fffaf0',legs:3,lower:'fffdf6',shoe:0,carry:2,face:2},{
   props:bind=>{for(let i=0;i<9;i++){const q=(i,y,r)=>{const a=PI*.32+i*PI*1.36/9;return [r*sin(a),y,.01-r*cos(a)]};quad(q(i,.29,.12),q(i+1,.29,.12),q(i+1,-.02,.2),q(i,-.02,.2),'fdfbf4');quad(q(i,-.02,.2),q(i+1,-.02,.2),q(i+1,-.52,.29),q(i,-.52,.29),i%2?'f6f4ec':'fdfbf4')}for(let i=0;i<6;i++)orb(.115*sin(i-2.5),.285,-.02-.09*cos(i-2.5),.02,.02,.02,i%2?'f2a9b4':'ffffff',5,3);bind('head');
    for(let i=0;i<9;i++)orb(.075*sin(i*2.4),.05+.03*cos(i*3),.075*cos(i*2.4),.042,.04,.042,['f7c6cf','ffffff','ef8fa0'][i%3],6,4);rod([0,0,0],[0,-.16,0],.022,'6a9a62',6);for(let i=0;i<5;i++)tri([0,.0,0],[.12*cos(i*1.26),.03,.12*sin(i*1.26)],[.1*cos(i*1.26+.4),.06,.1*sin(i*1.26+.4)],'78ad66');bind('bouquet')},
   act:c=>{const h=1.01,a=c.p.saying,b=local(.07,h+.09+.05*a*sin(5*c.t),-.33);c.part('bouquet',b);return {pitch:0,look:.03,glance:-.32*bell(c.t%8,1,4)+.1*sin(c.t),grip:{1:transform(b,[0,-.09,0]),[-1]:[-.42,h+.215,-.17]},fold:s=>s>0?[.6,-.9,.5]:[-.5,-1,.35]}}});
  const groom=someone('Женя',x+.3,z-.6,facing(-.05,1),.96,{build:1,style:0,hair:'3a2b28',top:3,upper:'fbf8ef',legs:0,lower:'2c3a4c',boots:1,shoe:3,carry:2},{
   props:bind=>{for(const s of sides)tri([0,.42,-.135],[s*.05,.445,-.13],[s*.05,.395,-.13],'b8433c');orb(0,.42,-.138,.012,.012,.01,'8f2f2a',5,3);bind('chest')},
   act:c=>{const h=1.01;return {pitch:.02,look:.02+.03*sin(3*c.t)*c.p.saying,glance:.32*bell((c.t+2)%8,1,4),grip:{1:[.07,h+.14,-.27],...chat(c,h,-1)},fold:s=>s>0?[1,-.75,.1]:[-.53,-.98,.87]}}});
  // Three spots in an arc. He stands up, takes three steps sideways with his eyes
  // on the couple and squats again; a foot on the ground stays where it is.
  const arc=[-.7,.05,.75,.05],still=5.4,going=2.1,east=cos((z+1.35)/R),toCouple=a=>facing(-a*east,-1.95);
  const plant=(a,s)=>{const q=toCouple(a);return [a*east+s*.15*cos(q),-s*.15*sin(q)]};
  const stalk=dt=>{
   ph.beat+=dt;if(ph.beat>still+going){ph.beat-=still+going;ph.mark=(ph.mark+1)%4}
   const from=arc[ph.mark],way=arc[(ph.mark+1)%4]-from,t=clamp((ph.beat-still)/going)*3,i=min(2,floor(t)),v=t-i,lead=way<0?-1:1,done={};
   ph.low+=((ph.mark%2===0&&ph.beat>.9&&ph.beat<still-.9?1:0)-ph.low)*calm(dt*4);
   for(const s of [-1,1]){const u=clamp(s===lead?v*2:v*2-1),k=smooth(u);done[s]=(i+k)/3;ph.soles[s]=[...lerp([...plant(from+way*i/3,s),0],[...plant(from+way*(i+1)/3,s),0],k).slice(0,2),.075*sin(PI*u)]}
   const a=from+way*(done[1]+done[-1])/2;ph.xz=[x+a,z+1.35];ph.yaw=toCouple(a);settle(ph);
   const c=cos(ph.yaw),q=sin(ph.yaw);for(const s of [-1,1]){const [u,w,up]=ph.soles[s],e=u-a*east;ph.soles[s]=[(e*c-w*q)/ph.scale,.092+up,(e*q+w*c)/ph.scale+s*.05]}
  };
  const ph=someone('Фотограф Вадим',x+.05,z+1.35,facing(0,-1),.93,{build:1,style:5,hair:'4b382c',beard:3,hat:3,cap:'c9703f',top:0,upper:'4a5a62',legs:0,lower:'6b6455',shoe:1,carry:1,bag:'3a464c'},{low:0,beat:0,mark:0,soles:{1:[.16,.092,.05],[-1]:[-.16,.092,-.05]},
   props:bind=>{box(0,0,0,.17,.11,.08,ink);box(0,.066,.0,.07,.035,.06,iron);rod([0,0,-.04],[0,0,-.13],.045,'2b3338',10,.05);turned(0,0,-.13,-1,[[.05,0],[.04,.004,'7fb8c9'],[0,.002,'3d6675']],10);bind('camera');for(let i=0;i<8;i++){const a=i*PI/4;tri([.05*cos(a-.3),.05*sin(a-.3),0],[.05*cos(a+.3),.05*sin(a+.3),0],[.26*cos(a),.26*sin(a),0],[2.95,.98,.9])}bind('flash')},
   act:c=>{const {p}=c,b=p.low,a=p.saying,aim=1-a,h=1.01-.38*b,cam0=local(.02,h+.52-.2*a,-.3-.06*a,.05*b);c.part('camera',cam0);const lit=aim>.6&&(c.t%4.3)<.12;c.part('flash',lit?combined(cam0,local(0,.08,-.05)):frame(mul(X,.001),mul(Y,.001),mul(Z,.001)));
    return {hip:.95-.365*b,feet:s=>p.soles[s],pole:s=>[s*(.13+.35*b),0,-1],back:.1*b,pitch:-.1-.12*b,look:.06*b,glance:0,grip:{1:transform(cam0,[.085,-.03,.02]),[-1]:a>.1?chat(c,h,-1)[-1]:transform(cam0,[-.075,-.05,-.03])}}}});
  scene({id:'wedding',cast:[bride,groom,ph],n:()=>normal(x,z+.2),r:5,step:dt=>stalk(dt),scripts:[
   [[2,'Ще один кадр! Женю, дихай.'],[1,'Я дихаю з восьмої ранку.'],[2,'Юлю, глянь на нього так, ніби він помив посуд.'],[0,'Я так не вмію, я такого не бачила.'],[2,'О! Справжня усмішка! Тримайте!'],[1,'Сорок хвилин тримаємо. У мене щоки на лікарняному.'],[0,'Терпи. Онукам покажемо.']],
   [[0,'А дощ буде?'],[2,'На щастя буде!'],[1,'А без щастя, просто сухо, можна?'],[2,'Сонце стоїть ідеально. Нікуди не йдіть.'],[0,'Сонце чи ми?'],[2,'Усі!']]]})
 }
 // ---- One conversation at a time --------------------------------------------
 const talk={scene:null,line:0,clock:0,who:null,shown:false,w:0,h:0};
 // At sunset, after dark and at dawn neighbours have other things on their mind.
 const words=s=>(dusk.level>.5?s.night:s[dusk.part])||s.scripts;
 function hush(){if(talk.shown){$('#talk').hidden=true;talk.shown=false}talk.who=null}
 function speak(){
  const s=talk.scene,[who,text]=talk.words[talk.line],p=s.cast[who];
  talk.who=p;talk.clock=1.35+text.length*.056;
  $('#talkName').textContent=p.name;$('#talkText').textContent=text;$('#talk').hidden=false;talk.shown=true;talk.w=0;
  // Where the next line waits for a touch, the note shows an arrow.
  $('#talk').classList.toggle('waits',!!s.hold);if(s.hold){s.at=talk.line;s.kept()}
 }
 function finishTalk(rest){const s=talk.scene;s.at=0;s.ready=time+rest;s.turn++;talk.scene=null;hush();if(s.done)s.done()}
 // Broken off in the middle: most topics are over then, his is only put aside.
 function breakOff(rest){const s=talk.scene;if(!s.hold)return finishTalk(rest);s.ready=time+rest;talk.scene=null;hush()}
 // Everybody else waits for a touch. Three dots over the head of the one who
 // would speak first show that there is something to hear.
 const asks=[0,1,2].map(i=>({i,scene:null})),opener=s=>{const all=words(s);return s.cast[all[s.turn%all.length][0][0]]};
 const awake=s=>s.ready<=time&&!(s.only==='night'&&dusk.level<.6);
 function begin(s){
  if(!mode||closet.open||!s)return;
  if(talk.scene)breakOff(1.2);
  // On a small screen there is room for one text at a time.
  if(smallScreen())closeReading();
  const all=words(s);s.asked=!s.auto;talk.scene=s;talk.line=s.at||0;talk.words=all[s.turn%all.length];speak()
 }
 function converse(dt){
  if(!mode||closet.open){if(talk.scene){talk.scene.ready=0;talk.scene=null}hush();for(const a of asks)a.scene=null;return}
  let best=null;const near=[];
  for(const s of list){
   s.d=away(s.n());if(!awake(s))continue;
   if(s.auto){if(s.d<s.r&&(!best||s===diver.scene||best!==diver.scene&&s.d<best.d))best=s}
   else if(s.d<s.r+1.7&&s!==talk.scene)near.push(s)
  }
  const s=talk.scene;
  // Walking away ends it politely; the next visit brings the next topic.
  if(s&&s.d>s.r+2.6){breakOff(s.asked?1:3);if(s.hold)s.done(false)}
  else if(s){if((talk.clock-=dt)<=0&&!s.hold)onward()}
  else if(best&&!(readingOpen()&&smallScreen()))begin(best);
  // The dots stay where they are while their neighbour is still in reach.
  near.sort((a,b)=>a.d-b.d);near.length=min(3,near.length);
  for(const a of asks)if(!near.includes(a.scene))a.scene=null;
  for(const s of near)if(!asks.some(a=>a.scene===s)){const a=asks.find(a=>!a.scene);a.scene=s;a.shown=undefined}
  // The key and the yellow note belong to the nearest one in sight.
  const lead=near.find(s=>asks.some(a=>a.scene===s&&a.shown!==false));for(const a of asks)a.first=!!lead&&a.scene===lead
 }
 function onward(){if(++talk.line<talk.words.length)speak();else finishTalk(talk.scene.asked?1.2:talk.scene.rest)}
 function quiet(){if(talk.scene)breakOff(1)}
 // The key: on with the conversation, or a word to the nearest neighbour.
 function address(){
  if(talk.scene&&talk.shown){onward();return true}
  const a=asks.find(a=>a.scene&&a.first);if(a)begin(a.scene);return !!a
 }
 // A touch on the picture: the note itself goes on, a person starts to speak.
 function pressed(x,y){
  const b=talk.box;if(talk.shown&&b&&x>b[0]-6&&x<b[2]+6&&y>b[1]-6&&y<b[3]+10){onward();return true}
  for(const a of asks)if(a.scene)for(const p of a.scene.cast){
   if(p.hidden||p.veiled)continue;const head=onScreen(headOf(p)),foot=onScreen(mul(p.n,R+p.floor+(p.lift||0)));
   if(head[2]>.3&&abs(x-(head[0]+foot[0])/2)<max(20,.24*abs(foot[1]-head[1]))&&y>min(head[1],foot[1])-8&&y<max(head[1],foot[1])+8){begin(a.scene);return true}
  }
  return false
 }
 function advance(dt){
  for(const s of list)if(s.step&&(!mode||away(s.n())<34))s.step(dt);
  advanceDiver(dt);converse(dt);
  for(const s of list)for(const p of s.cast)p.saying+=((talk.who===p&&talk.clock>.45?1:0)-p.saying)*calm(dt*6)
 }
 function prepare(camera){
  for(const h of herds){const n=h.at(),e=sub(camera.eye,mul(n,R+.5));h.active=camera.all||camera.walk>.35&&away(n)<h.reach;h.shown=h.active&&dot(e,camera.ez)<3&&len(e)>.7}
 }
 // The paper note follows the head of whoever speaks and stays on the screen.
 const headOf=p=>p.lift>2?mul(p.n,R+p.floor+p.lift-.32):p.anchor?p.anchor(p):p.joints&&p.joints.head?add(p.joints.head.slice(12,15),p.n,.44*(p.scale||1)):add(mul(p.n,R),p.n,.95);
 // Is there a house between the camera and this head?
 function covered(q){
  const o=cam.eye,v=sub(q,o);
  return blockers.some(b=>{
   if(b.h<1.7||dot(b.n,unit(q))<.94)return false;let enter=0,leave=.94;
   for(let i=0;i<3;i++){
    const ax=i===0?b.right:i===1?b.back:b.n,r=i===0?b.w:i===1?b.d:b.h/2,a=dot(o,ax)-(i===2?R+b.h/2:0),d=dot(v,ax);
    if(abs(d)<1e-6){if(abs(a)>r)return false}else{const lo=(-r-a)/d,hi=(r-a)/d;enter=max(enter,min(lo,hi));leave=min(leave,max(lo,hi))}
    if(leave<=enter)return false
   }
   // Where the picture is cut open before the hero one sees through the wall.
   const c=mul(player.n,R+1.02+player.floor+player.jump),ray=sub(o,c),open=t=>{const w=sub(add(o,v,t),c),f=dot(w,ray)/dot(ray,ray);return f>.19&&len(w)>1.1&&len(sub(w,mul(ray,f)))<1.04*max(.01,1-f)+.1};
   return !(open(enter+.001)&&(leave>=.94||open(leave)))
  })
 }
 function paint(){
  if(!talk.shown)return;
  const p=talk.who,box=$('#talk'),W0=innerWidth,H0=innerHeight,small=smallScreen(),high=p.lift>2,top=headOf(p);
  const v=sub(top,cam.eye),z=dot(v,cam.ez),[fx,fy,ox,oy]=cam.lens,open=readingOpen();
  let x=dot(v,cam.ex)>0?W0:0,y=H0*.4;
  if(z>.3){x=(dot(v,cam.ex)*fx/z+ox+1)/2*W0;y=(1-dot(v,cam.ey)*fy/z-oy)/2*H0}
  if(!talk.w||talk.card!==open){
   talk.w=box.offsetWidth||240;talk.h=box.offsetHeight||80;talk.card=open;
   // On a wide screen the memory card keeps the right side for itself.
   const card=talk.card&&!small&&$('#recollection').getBoundingClientRect?.();talk.edge=card&&card.left>W0*.4?card.left-10:W0
  }
  const m=small?8:16,cx=clamp(x,m+talk.w/2,(small?W0:talk.edge||W0)-m-talk.w/2);
  // The note never covers the hero: over his head it goes one step up.
  const u=sub(mul(player.n,R+player.floor+player.jump+1.72),cam.eye),q=dot(u,cam.ez),hx=(dot(u,cam.ex)*fx/q+ox+1)/2*W0,hy=(1-dot(u,cam.ey)*fy/q-oy)/2*H0,wide=.42*fx/q/2*W0;
  if(high&&z>.3)y+=talk.h+14;
  const over=!high&&abs(cx-hx)<talk.w/2+wide&&y>hy-14,cy=clamp(over?hy-14:y,talk.h+(small?66:92),H0*(small?.62:.74));
  box.classList.toggle('aside',over&&abs(x-hx)<wide);box.classList.toggle('under',!!high);
  talk.box=[cx-talk.w/2,cy-talk.h-11,cx+talk.w/2,cy];
  box.style.transform='translate3d('+(cx-talk.w/2).toFixed(1)+'px,'+(cy-talk.h).toFixed(1)+'px,0)';
  box.style.setProperty('--tail',clamp(x-cx,-talk.w/2+22,talk.w/2-22).toFixed(1)+'px')
 }
 function build(){
  oldFriends();makePigeons();makeBikes();makeChalk();makeBabusi();makeAnglers();makeMiner();makeTravellers();makeKittens();makeGoose();makeDomino();makeGarage();makeWedding();makeDiver()
 }
 const kit={bell,chat,seated,move,swivel,settle,scene,herd,own,tiny,on,calm,roll,facing,someone,away};
 return {build,advance,prepare,paint,list,talk,diver,flock,litter,hush,kit,asks,begin,address,pressed,quiet,opener,headOf,covered,clearWater}
})();
