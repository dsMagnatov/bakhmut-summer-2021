const $=s=>document.querySelector(s),dialog=$('dialog'),sky=$('#sky'),pen=sky.getContext('2d');
initReading();
const held=new Set(),stick=[0,0];
let mode=false,blend=0,homeAngle=-.118,homeTilt=.411,tilt=.34,dist=5.3;
let goal=null,drag=null,pad=null,lastMove=0,start=0,idle=true,memory=-1;
let audio=null,volume=null,waterGain=null,chimesAt=-30,birdAt=0;
const notes=[
 {p:normal(0,-5),r:10.8,title:'Годинник на площі',text:'Щогодини з вежі Палацу культури лунала мелодія. Наталія Волошина згадувала, як улітку крізь відчинені вікна її квартири на вулиці Миру було чути і годинник, і голубів на площі.',photo:'clock',ref:'Спогади Наталії Волошиної · Свої.City',url:'https://svoi.city/articles/398088/vulicya-miru-u-bahmuti'},
 {p:normal(0,2),r:8.3,title:'Літня площа',text:'На клумбах у центрі міста цвіли троянди. На свята вулицею Миру йшла урочиста хода, а в парку збиралися на гуляння. Діти з навколишніх будинків могли дивитися на ходу просто з балконів.',photo:'roses',ref:'Спогади Наталії Волошиної · Свої.City',url:'https://svoi.city/articles/398088/vulicya-miru-u-bahmuti'},
 {p:normal(parkX,-10.85),r:14.7,title:'Колесо огляду',text:'Колесо огляду видно над деревами на світлинах Бахмута навесні 2021 року. В архіві Дмитра Балховітіна поруч із ним збереглися вулиці, магазини й міська площа.',photo:'wheel',ref:'Фото міста · Бахмут IN.UA',url:'https://bahmut.in.ua/arhivni-foto-vesnyanogo-bahmuta-yak-vyglyadalo-misto-do-rujnuvan/'},
 {p:normal(...railPoint(stationX,-3.51)),r:14,title:'Під годинником вокзалу',text:'Вокзал звели у 1912–1913 роках, коли прокладали залізницю між Лиманом і Микитівкою. Знайомий багатьом силует з округлим фронтоном з’явився пізніше. Центральну частину відбудували в 1953 році за іншим проєктом.',photo:'station',ref:'Історія вокзалу · Свій дім',url:'https://sviydim.media/articles/stories/takym-zalyshytsya-v-istoriyi-vokzal-bahmut/'},
 {p:normal(marketX,-2.5),r:13.2,title:'Під синіми дахами',text:'На весняній світлині Дмитра Балховітіна ятки стоять майже впритул одна до одної. Над синіми дахами видно другий поверх старого будинку, чотири трикутні віконця й вивіску аптеки.',photo:'market',ref:'Світлини ринку · Бахмут IN.UA',url:'https://bahmut.in.ua/arhivni-foto-vesnyanogo-bahmuta-yak-vyglyadalo-misto-do-rujnuvan/'},
 {p:normal(52,0),r:9.55,title:'Прогулянка біля води',text:'На фотографіях, які надіслали до місцевої редакції самі бахмутяни, можна побачити улюблені місця їхніх прогулянок. Серед них — набережна, алея троянд і міські парки.',photo:'river',ref:'Місто очима мешканців · Бахмут IN.UA',url:'https://bahmut.in.ua/40-noviny/5572-yak-vyhliadav-bakhmut-do-viiny-fotopidbirka/'},
 {p:normal(0,-15.5),r:11.85,title:'Двадцять сім ясенів',text:'1 квітня 2017 року бахмутяни висадили на площі Свободи 27 золотих ясенів. Кожне дерево присвятили одному з регіонів України. Так у центрі міста з’явилася Алея Єднання.',photo:'square',ref:'Бахмутська міська рада',url:'https://artemrada.gov.ua/news/16180'},
 {p:normal(stationX+8,-26.61),r:11,title:'Вода для паровозів',text:'Біля залізниці звели цегляну водонапірну вежу, щоб заправляти паровози. Для неї облаштували Північний став. Згодом його береги стали місцем відпочинку бахмутян.',photo:'tower',ref:'З історії залізниці · Свій дім',url:'https://sviydim.media/articles/stories/takym-zalyshytsya-v-istoriyi-vokzal-bahmut/'},
 {p:normal(wineryX,-3.6),r:14.4,title:'Підземні галереї',text:'Під Бахмутом видобували гіпс. Згодом у старих штольнях почали витримувати ігристе вино. Галереї заводу розташовані на глибині 72 метрів.',photo:'cellars',ref:'Історія виробництва · АртВайнері',url:'https://artwinery.com.ua/'},
 {p:normal(laneX,-1.3),r:11.85,title:'На вулиці Миру',text:'У довоєнному путівнику навпроти назв кав’ярень стоять знайомі адреси. «Франс.уа» працювала на Миру, 50, а Aroma Kava — на Миру, 53. У мініатюрі відстань між ними скорочено.',photo:'myru',ref:'Путівник Бахмутом · Свої.City',url:'https://svoi.city/articles/40531/putivnik-bahmutom'},
 {p:normal(flowerX,-28),r:8.93,title:'Кава серед троянд',text:'На Соборній, 30 була квіткова кав’ярня «Далівія». Тут пили каву серед троянд та еустом і купували львівський шоколад. Вивіска й фасад у цій прогулянці намальовані за мотивами опису.',photo:'bench',ref:'Путівник Бахмутом · Свої.City',url:'https://svoi.city/articles/40531/putivnik-bahmutom'},
 {p:normal(yardX,.5),r:12.2,title:'Двір з дитинства',text:'На знімку бахмутського двору видно жовтий фасад, блакитні балкони, дитячу гірку й ряд вкопаних шин. Гойдалки, карусель і пісочницю змодельовано за описами міських майданчиків. У цієї сцени немає точної адреси.',photo:'yard',ref:'Фотографії бахмутян · Бахмут IN.UA',url:'https://bahmut.in.ua/40-noviny/5572-yak-vyhliadav-bakhmut-do-viiny-fotopidbirka/'},
 {p:northEnd.axis(-2,-.71),r:14.88,title:'Північний ставок',text:'На північному заході Бахмута за залізницею лежав довгий ставок. Краєзнавці пов’язують його появу з потребами залізниці. Форму водойми й піщаний берег підказала карта. Місток, човен і будиночок тут уявні.',photo:'pond',ref:'Про ставки Бахмута · Вільне радіо',url:'https://freeradio.com.ua/u-bakhmuti-znyk-vosmyi-stavok-na-zakhidnii-okolytsi-shcho-pro-tse-kazhut-fakhivtsi/'},
 {p:southEnd.axis(-7.02,1.09),r:9.65,title:'Зустрінемось біля Літака',text:'На перехресті Чайковського й Корсунського, у сквері Дружби, стояв МіГ-17 на блакитному постаменті. Від цього орієнтира пішла й місцева назва мікрорайону. Поруч у мініатюрі можна знайти дві стіни з родинними муралами.',photo:'jet',ref:'Сквер на околиці · Вільне радіо',url:'https://freeradio.com.ua/v-bahmuti-majzhe-za-5-miljoniv-griven-onovljat-skver-na-okolici-mista-foto/'},
 {p:southEnd.axis(0,5.26),r:8.8,title:'Два будинки, одна історія',text:'На Чайковського, 105 і 107 у 2020 році з’явилися парні мурали. Батько посадив сина на плечі, а мама підняла доньку у вінку. Ці дві ілюстрації передають сюжети оригіналів. Більшість інших малюнків у мініатюрі вигадані.',photo:'family',ref:'Спогади й світлини · МеморіДім',url:'https://saltway.in.ua/natalya-tkachenko-murali-na-samoloti/'},
 {p:normal(-80,-36.27),r:5.14,title:'Поміж літер',text:'На Леваневського, 117 у серпні 2021 року Ян Птушко створив мурал про те, як легко повірити яскравій картинці. Придивись до двох слів, TRUE і FAKE. У цій мініатюрі вони складені заново, за мотивами оригіналу.',photo:'truefake',ref:'Відкриття муралу · Вільне радіо',url:'https://freeradio.com.ua/true-fake-v-bakhmuti-prezentuvaly-prosvitnii-mural-z-prykhovanym-sensom/'}
];
notes.push(...landmarkNotes);
// Arrival viewpoints are on walkable ground. Angles follow the local horizon.
const stops=[
 ['Площа Свободи',...spawnCoords,0,.143,5.42],
 ['Вокзал Бахмут II',...railPoint(stationX-3.94,7.33),1.555,.123,5.88],
 ['Нижній парк',parkX+1.36,3.05,.09,.104,6.12],
 ['Центральний ринок',marketX,3.04,0,.176,5.26],
 ['Міст через Бахмутку',52,.61,.93,.439,5.72],
 ['Алея Єднання',4.23,-14.83,1.55,.24,4.39],
 ['Водонапірна вежа',stationX+7.14,-36.82,-3.09,-.04,6.81],
 ['АртВайнері',wineryX+1.38,2.82,.065,.158,5.76],
 ['Вулиця Миру',laneX-.54,3.57,-.062,.137,4.79],
 ['Квіткова кав’ярня',flowerX-1.15,-25.08,-.174,.015,5.22],
 ['Двір із гойдалками',yardX-.91,5.12,-.043,.255,6.67],
 ['Заміна труб',-.21,worksZ+4.26,.118,.582,6.06],
 ['Поле за містом',fieldX-3.6,31.9,-.1,.3,6.33],
 ['Кінотеатр «Перемога»',-80.33,-23.61,1.58,.073,5.61],
 ['Будинок із колонами',-18.13,9.64,-.962,-.062,7.56],
 ['За площею',16.81,15.41,-2.32,.108,6.09],
 ['Північний ставок',...northEnd.look(-2.76,8.096,-1.809,-.831),.71,8.86],
 ['Сквер Дружби',...southEnd.look(-2.92,-7.451,-7.02,1.09),.213,6.06],
 ['Родинні мурали',...southEnd.look(.64,.822,0,7.14),-.179,7.89],
 ['Поміж літер',-76.54,-35.41,1.41,-.156,4.39]
];
function arriveAt(n,turn,t,d){
 const p=player;
 clearInputs();goal=null;memory=-1;
 p.n=n;p.dir=p.forward=rot(onPlane(mul(Z,-1),p.n),p.n,turn);
 p.jump=p.vy=p.step=p.gait=0;walker.reset();tilt=t;dist=arm=d;
 resetReading();
}
function arrive(i){
 const [,x,z,turn,t,d]=stops[i];
 arriveAt(i===0?spawn:normal(x,z),turn,t,W<H&&i>=10&&i<=12?[8.21,7.22,7.92][i-10]:d)
}
// Diagram in walking coordinates, north at the top. Landmark pins are anchored
// to the buildings rather than to the viewing positions in front of them.
const guidePoints=[[0,3],[stationX+2,-4],[parkX,-11],[marketX,-3],[52,0],[2,-15],[stationX+8,-28],[wineryX,-12],[laneX,-3.89],[flowerX,-30],[yardX,1],[0,worksZ],[fieldX,29],[-90.92,-23.79],[-13.55,8.11],[22.67,21.25],northEnd.pos(-2,-.71),southEnd.pos(-5.68,.42),southEnd.pos(0,6.552),[-80,-36.27]];
function walkMap(){
 // Fit a whole circumference so the streets that cross the map seam
 // emerge on the opposite side at exactly the same height.
 const px=u=>188+u*1.65,py=v=>91+v*2.19;
 const scale=180/(1.65*half),screenX=u=>180+(u-188)*scale;
 const lon=R*atan2(player.n[0],player.n[1]),lat=R*Math.asin(player.n[2]);
 let active=-1,nearest=10.41;
 for(let i=0;i<stops.length;i++){
   const [x,z]=guidePoints[i],d=min(len(sub(player.n,normal(x,z))),len(sub(player.n,normal(stops[i][1],stops[i][2]))))*R;
   if(d<nearest){nearest=d;active=i}
 }
 const caption=stops.map(s=>s[0]);
 // The two polar streets are projected in the inset below.
 const roadInk=roads.filter(([,,points])=>!points.some(([,z])=>z>46)).map(([,w,points])=>'<path d="M'+points.map(([x,z])=>px(x).toFixed(1)+' '+py(z).toFixed(1)).join('L')+'" stroke-width="'+(w*3.54).toFixed(1)+'"/>').join('');
 const plots=blockers.filter(b=>b.w>1.97&&b.d>1.64&&b.h>2.56).map(b=>{
   const x=R*atan2(b.n[0],b.n[1]),z=R*Math.asin(b.n[2]),axis=at(x,z);
   const a=atan2(dot(b.right,axis.slice(8,11)),dot(b.right,axis.slice(0,3)))*180/PI;
   return '<rect fill="#c9b591" width="'+3.3*b.w+'" height="'+4.38*b.d+'" x="'+(-1.65*b.w)+'" y="'+(-2.19*b.d)+'" transform="translate('+px(x).toFixed(1)+' '+py(z).toFixed(1)+') rotate('+a.toFixed(1)+')"/>'
 }).join('');
 let plan='<div class="plan"><svg viewBox="0 -27 360 236" aria-hidden="true"><rect width="360" y="-27" height="236" fill="#a1c899"/><rect width="360" height="182" fill="#e9e1c7"/><g transform="translate(180 0) scale('+scale+' 1) translate(-188 0)">'+plots+
 '<path fill="#a1c899" d="M107 45h47v63h-47zM5 67h41v43H5zM165 53h45v56h-45zM250 0h51v182h-51z"/>'+
 '<path fill="#f4c65d" d="M109 134h49v48h-49z"/><path d="M115 137v44m8-44v44m8-44v44m8-44v44m8-44v44m8-44v44" stroke="#ffdf8f" stroke-width="4"/>'+
 '<path fill="none" stroke="#5cb7bd" stroke-width="13" d="M274 -3V187"/>'+
 '<g fill="none" stroke="#fffbee" stroke-linejoin="round" stroke-linecap="round">'+roadInk+'<path stroke-width="4" d="M261 91h44M157 152h58M114 91h25M130 74v37"/><path d="M214 56h48" stroke-width="2.4" stroke-dasharray="2 3"/></g>'+
  '<path stroke="#536360" fill="none" stroke-width="1.4" d="M65 55v54m5-54v54"/><path stroke="#536360" stroke-dasharray="1 3" stroke-width="8" d="M67.5 55v54"/>'+
 '<g fill="#24383d" text-anchor="middle" font-size="10" font-weight="800"><text x="14" y="17">Пн</text><path d="M14 21l-5 14 5-3 5 3z"/><text x="268" y="153" font-size="9" transform="rotate(-90 268 153)">Бахмутка</text></g>';
 plan+='<path d="M5 -7L76 -22L89 -11L25 0Z" fill="#5cb7bd"/><path fill="none" stroke="#fffbee" stroke-width="5" d="M60 -9L59 18M50 172L49 184L59 199L140 199L179 194L203 179M49 184L75 181L101 172"/><path fill="#c7ac90" d="M66 178h9v26h-9zM82 178h9v26h-9z"/>';
 const onMap=screenX(px(lon))>4&&screenX(px(lon))<356&&py(lat)>-9&&py(lat)<188;
 if(active<0&&onMap)plan+='<circle fill="#d54b32" stroke="#fff" stroke-width="2" cx="'+px(lon)+'" cy="'+py(lat)+'" r="5"/>';
 // Found stamps are coloured, the rest wait as small open rings.
 for(const [i,f] of finds.entries())if(abs(f[4])<45)plan+='<circle cx="'+px(f[3]).toFixed(1)+'" cy="'+py(f[4]).toFixed(1)+'" r="3.6" stroke="#24383d" stroke-width="1.1" fill="'+(album.found.has(i)?'#'+f[6]:'#fffbee99')+'"/>';
 plan+='</g></svg>';
 const inset={16:[35,-8],17:[30,192],18:[79,192],19:[74,12]};
 const pins=guidePoints.map(([x,z],i)=>{
  const [u,v]=inset[i]||[px(x),py(z)];
  return [screenX(u),v]
 });
 // Small offsets separate the touch targets on the condensed map.
 // Only the circles move. The waypoints and the street geometry stay put.
 for(let pass=0;pass<5;pass++)for(const [i,a] of pins.entries())for(let j=0;j<i;j++){
  const b=pins[j],dx=a[0]-b[0],dy=a[1]-b[1],d=Math.hypot(dx,dy);
  if(!d||d>=33)continue;
  const t=(33-d)/d*.5;
  a[0]+=dx*t;a[1]+=dy*t;b[0]-=dx*t;b[1]-=dy*t
 }
 for(const [i,[u,v]] of pins.entries()){
   plan+='<button class="pin'+(active===i?' here':'')+'" style="left:'+u/3.6+'%;top:'+(27+v)/2.36+'%" data-stop="'+i+'" aria-label="'+caption[i]+'" title="'+caption[i]+'">'+(i+1)+'</button>'
 }
 return plan+'</div><div class="mapkey"><span>Схема прогулянки</span><span>'+(onMap||active>=0?'<i></i> Ти тут':'Ти за межами схеми')+'</span></div>'
}
function destinations(){
 const details=['Палац культури','Залізничний вокзал','Колесо огляду','Торгова','Набережна','За Палацом культури','Біля колій','Велика Покровська, 87','Крамниці та аптека','«Далівія» · Соборна, 30','Дитячий майданчик','Ремонт у кварталі','Маки й соняшники','Ювілейна, 10','Миру, 53 · Топталівка','Поворот з Незалежності','Піщаний берег за залізницею','Літак · Чайковського й Корсунського','Чайковського, 105 і 107','Леваневського, 117'];
 openPanel('БАХМУТ   /   2021','Куди підемо?',walkMap()+'<div class="stops">'+stops.map(([name],i)=>
  '<button data-stop="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+name+'<small>'+details[i]+'</small></span><svg viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button>').join('')+'</div><p class="scaleNote">Відстані скорочено. Зупинки й крамниці розташовано приблизно. Вивіски перемальовано за фотографіями, частину крамниць перенесено. Мурали у місцях 19 і 20 створено за мотивами реальних робіт. Решту малюнків вигадано.</p>');
 dialog.scrollTop=0
}
$('#places').onclick=destinations;$('#mail').onclick=$('#album').onclick=openAlbum;
// The small screen keeps one button. It opens a list of everything else.
let menuOpen=false;
function toggleMenu(open=!menuOpen){
 menuOpen=open;$('#sheet').hidden=!open;$('#menu').ariaExpanded=String(open);
 $('#menuCount').textContent=album.found.size+'/'+finds.length;
 $('#menuSound').textContent=$('#sound').getAttribute('aria-pressed')==='true'?'увімкнено':'вимкнено'
}
$('#menu').onclick=()=>toggleMenu();
$('#night').onclick=skipHours;if(softened())$('#night').hidden=true;
try{if(localStorage.getItem('bakhmut-night')&&!softened()){dusk.clock=dayParts.night;readSky()}}catch(e){}
$('#sheet').onclick=e=>{
 const act=e.target.closest?.('[data-act]')?.dataset.act;if(!act)return;
 $('#'+act).click();toggleMenu(act==='sound')
};
$('#story').onclick=e=>{
 if(e.target.id==='wipe'){album.found.clear();album.letter=0;saveAlbum();paintMail();openAlbumAgain();return}
 const item=e.target.closest('[data-stop],[data-find]');
 if(!item)return;
 dialog.close();
 if(item.dataset.find!==undefined){const [x,z,...view]=finds[+item.dataset.find][8];arriveAt(normal(x,z),...view)}
 else arrive(+item.dataset.stop);
 blend=1;start=time-1.43;idle=false;
 $('#guide').style.opacity=0
};
function openAlbumAgain(){dialog.close();openAlbum()}
function openPanel(k,title,content){
 goal=null;clearInputs();$('#kicker').textContent=k;$('dialog h2').textContent=title;$('#story').innerHTML=content;dialog.showModal()
}
bindCloset();
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()});
$('#help').onclick=()=>openPanel('БАХМУТ  ·  ЛІТО 2021','Як гуляти містом','<p>Обертати планету можна мишею або пальцем. Натисни «Прогулятися», щоб опинитися на площі.</p><p>Рухайся клавішами WASD чи стрілками або натисни на землю. Утримуй Shift, щоб перейти на крок. Тягни мишею, щоб оглянутися. Коліщатко змінює відстань, пробіл відповідає за стрибок.</p><p>Три крапки над людиною означають, що їй є що розповісти. Натисни на них або на саму людину, на клавіатурі це F. На пам’ятних будівлях і пам’ятниках висить кругла кнопка з книжкою: натисни, і відкриється спогад, на клавіатурі це R. Лише дехто заговорить до тебе сам.</p><p>Поки гуляєш, день сам переходить у вечір, ніч і світанок. Коло триває трохи більше семи хвилин. Не хочеш чекати, натисни кнопку з місяцем чи сонцем або клавішу N.</p><p>На телефоні все керування під одним пальцем. Джойстик унизу веде героя, а камера сама повертається за ним. Трохи відхили джойстик, щоб іти, або відведи далі, щоб бігти. Щоб озирнутися, проведи пальцем по екрану. Карта, марки, звук і повернення на площу заховані в меню вгорі праворуч. Футболка поруч із меню відкриває гардероб.</p><p>Спогад з’являється сам, коли ти підходиш до місця. Натисни на текст, щоб прочитати всю історію та відкрити джерело. Кнопка паузи зупиняє текст, а кругова стрілка запускає його знову.</p><p>Стрілка під назвою місця показує, куди нести наступний лист і скільки до адресата кроків. Над самим адресатом висить конверт. Марка з’являється, коли підходиш до знакової споруди. Усі двадцять п’ять зберігаються в сумці, її відкриває кнопка з маркою або клавіша L.</p><hr><p>«Місця» або клавіша M відкривають схему прогулянки. Будиночок повертає на площу, глобус відкриває загальний вид. Футболка вгорі або клавіша G будь-коли відкривають гардероб: там можна змінити зачіску, одяг, сумку й кольори героя, а вибір збережеться. Розташування будинків і відстані в мініатюрі умовні.</p>');
function tone(freq,end,dur,gain,delay=0,type='sine'){
 if(!volume)return;
 const t=audio.currentTime+delay,osc=audio.createOscillator(),g=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.021);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 osc.connect(g).connect(volume);osc.start(t);osc.stop(t+dur+.01)
}
function chime(){for(let i=0;i<3;i++)for(let h of [1,2.006,3.02]){const f=[659,523,392][i]*h;tone(f,f*.999,2.9,.13/h,i*.57)}chimesAt=time}
$('#sound').onclick=async()=>{
 if(!audio){
  audio=new AudioContext();volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
  const buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),arr=buf.getChannelData(0);
  for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
  for(let f of [350,2700]){
   let src=audio.createBufferSource(),low=audio.createBiquadFilter(),g=audio.createGain();low.frequency.value=f;g.gain.value=f===350?.11:0;
   if(f===2700)waterGain=g;src.buffer=buf;src.loop=true;src.connect(low).connect(g).connect(volume);src.start()
  }
 }
 await audio.resume();let on=$('#sound').getAttribute('aria-pressed')!=='true';
 $('#sound').setAttribute('aria-pressed',String(on));volume.gain.setTargetAtTime(on?.55:0,audio.currentTime,.08);
 if(on){birdAt=0;chime()}
};
function soundscape(){
 if(!volume||$('#sound').getAttribute('aria-pressed')!=='true')return;
 waterGain.gain.setTargetAtTime(mode?.19*clamp(1-len(sub(notes[1].p,player.n))*R/12):0,audio.currentTime,.16);
 if(time>birdAt&&dusk.level>.5)birdAt=time+nightVoices();
 else if(time>birdAt){
   let f=rand(2100,3100);tone(f,f*1.42,.14,.055);tone(f*1.38,f*.91,.16,.044,.13);tone(f,f*1.21,.11,.025,.31);
   birdAt=time+rand(2.1,6.55)*(dusk.part==='morning'?.5:dusk.part==='evening'?1.5:1)
 }
 if(memory===0&&time-chimesAt>38)chime()
}
// Wind-torn clouds: one ragged outline with small islands trailing behind it.
const cloudShapes=[0,1,2,3,4].map(i=>{
 const ring=(cx,cy,rx,ry,q,n)=>Array.from({length:n},(_,j)=>{
  const a=j*TAU/n,k=1+.26*sin(2*a+q)+.17*sin(3*a+q*2.3)+.12*sin(5*a-q*1.7)+.08*sin(9*a+q*3.1)+.05*sin(17*a+q*5)+.03*sin(29*a-q*2);
  const u=rx*k*cos(a),v=ry*k*sin(a);
  return [cx+u-v*.85,cy+v+u*.05]
 });
 const q=1.7+i*2.31;
 return [ring(0,0,.78,.2,q,84),ring(.98+.1*sin(q),-.09,.17,.045,q+1,34),ring(-.93,.11+.03*sin(q*2),.21,.05,q+2.4,38),ring(.36,.33,.12,.032,q+4,26),ring(1.26,.05,.06,.02,q+5,16)]
});
function drawSky(){
 const w=sky.width,h=sky.height,k=dusk.level;pen.clearRect(0,0,w,h);twilightSky(pen,w,h);if(k)nightSky(pen,w,h,k);
 // Flat banks of colour with a single thin outline, including on turns.
 const span=min(w,h),penWidth=max(1,sky.width/innerWidth*.9);
 for(const [i,rings] of cloudShapes.entries()){
   const r=span*[.74,.45,.6,.36,.66][i];
   const speed=.006+.0019*(i%3);
   const phase=i*.617+time*speed+homeAngle*.049;
   const travel=w+3*r;
   const x=(phase-floor(phase))*travel-r*1.5;
   const y=h*[.09,.36,.17,.27,.46][i]+r*.018*sin(.17*time+i),s=i%2?-r:r;
   pen.fillStyle=cloudTone(i);pen.globalAlpha=1-.22*k;
   pen.lineWidth=penWidth;pen.lineJoin='round';pen.strokeStyle=cloudLine();
   for(const ring of rings){
    pen.beginPath();for(const [j,[u,v]] of ring.entries())pen[j?'lineTo':'moveTo'](x+u*s,y+v*r);
    pen.closePath();pen.fill();pen.stroke()
   }
 }
 pen.globalAlpha=1;
 // Swifts sleep at night.
 for(let j=0;j<(k>.5?0:6);j++){
   const x=w*(.27+(time*.007+j*.021)%1.2-.18),y=h*(.18+sin(j*.9)*.037+.02*sin(.31*time+j));let s=min(1,w/900)*(.69+.04*j);
   pen.save();pen.translate(x,y);pen.scale(s,s);pen.beginPath();let a=4*sin(time*3.6+j);
   pen.moveTo(-8,a);pen.quadraticCurveTo(-4,-3,0,2);pen.quadraticCurveTo(3,-4,8,a-1);pen.lineWidth=1.65;pen.strokeStyle='#264b4bb0';pen.stroke();pen.restore()
 }
}
function fitSky(){
 const ratio=min(2,devicePixelRatio,sqrt(quality.sky/max(1,innerWidth*innerHeight)));
 const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
 if(sky.width!==w||sky.height!==h){sky.width=w;sky.height=h}
 drawSky()
}
function fit(){resize();fitSky()}
function go(active){
 mode=active;goal=null;swing=0;clearInputs();idle=true;toggleMenu(false);
 document.body.classList.toggle('explore',active);
 for(const s of ['#route','#ingame','#back','#reset','#dress'])$(s).hidden=!active;
 $('#dressFirst').disabled=active;if(!active){closet.wait=false;closeCloset()}
 $('#enter').disabled=active;
 $('#intro').inert=active;
 if(active){start=time;moveHome();paintMail();$('#guide').style.opacity=1}
 else{resetReading();homeAngle=-.118;homeTilt=.411;blend=0;globe.spin=0;globe.way=1}
}
function moveHome(){arrive(0)}
$('#enter').onclick=()=>go(true);$('#back').onclick=()=>go(false);$('#reset').onclick=moveHome;
function hop(){if(mode&&player.jump===0&&player.vy===0){player.vy=5.8;tone(180,290,.2,.05)}}
$('#jump').onclick=e=>{if(e.pointerType!=='touch')hop()};
$('#jump').addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'){e.preventDefault();hop()}
});
function dropPad(){
 pad=null;stick.fill(0);const el=$('#pad');el.style.left=el.style.top='';el.classList.remove('active');$('#pad i').style.transform=''
}
function clearInputs(){held.clear();drag=null;dropPad()}
// An app around the page may take the focus in the middle of a swipe. A finger
// that turns the view does no harm, everything that makes the hero run stops.
window.addEventListener('blur',()=>{held.clear();dropPad();if(drag?.mouse)drag=null});
board.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(dialog.open)return;
 if(closet.open){if(e.code==='Escape'||e.code==='KeyG')closeCloset();return}
 if(e.code==='Escape'&&menuOpen){toggleMenu(false);return}
 if(mode&&e.code==='KeyG'&&!e.repeat){openCloset();return}
 if(e.code==='KeyN'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){skipHours();return}
 if(e.code==='Escape'&&mode)go(false);
 if(mode&&e.code==='KeyM'&&!e.repeat){destinations();return}
 if(mode&&e.code==='KeyL'&&!e.repeat){openAlbum();return}
 if(mode&&e.code==='KeyF'&&!e.repeat){scenes.address();return}
 if(mode&&e.code==='KeyR'&&!e.repeat){if(readingOpen())closeReading();else{const b=badges.filter(b=>b.kind&&b.on>.4&&!scenes.covered(b.probe)).sort((a,b)=>a.d-b.d)[0];if(b)openReading(b.i)}return}
 if(!mode){if(e.code==='Enter'&&e.target===document.body&&!$('#enter').disabled)go(true);return}
 if((e.code==='Space'||e.code==='Enter')&&e.target?.closest?.('#recollection'))return;
 if(e.code==='ShiftLeft'||e.code==='ShiftRight'){held.add(e.code);return}
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'].includes(e.code)){
  e.preventDefault();held.add(e.code);goal=null;
  if(e.code==='Space'&&!e.repeat)hop()
 }
});
window.addEventListener('keyup',e=>held.delete(e.code));
function tap(x,y){
 // On a phone a touch beside the open window closes it.
 if(readingOpen()&&smallScreen()){closeReading();return}
 if(pressBadge(x,y)||scenes.pressed(x,y))return;
 let [a,b,u,v]=cam.lens;
 let dir=unit(add(add(cam.ez,cam.ex,(2*x/innerWidth-1-u)/a),cam.ey,(1-2*y/innerHeight-v)/b));
 let q=dot(cam.eye,dir),det=q*q-dot(cam.eye,cam.eye)+R*R;
 if(det>0){const dest=unit(add(cam.eye,dir,-q-sqrt(det)));if(dot(dest,player.n)>.6)goal=dest}
 else if(y>innerHeight*.36 && q<0)goal=unit(add(player.n,onPlane(add(cam.eye,dir,-q),player.n),.28));
}
let follow=false,swing=0;
// A thumb owns its gesture until release. A second contact must never redirect a walk.
function setStick(x,y){
 const dx=x-pad.x,dy=y-pad.y,d=Math.hypot(dx,dy),push=clamp((d-4)/32)/(d||1);
 stick[0]=dx*push;stick[1]=-dy*push;
 $('#pad i').style.transform='translate('+stick[0]*pad.radius+'px,'+(-stick[1]*pad.radius)+'px)'
}
// Upright, the pad sits in the middle where either thumb can reach it, and the
// rest of the picture turns the view. On its side the phone is held by two
// hands, so the left half moves and the right half looks around.
function padZone(x,y){
 if(innerWidth>innerHeight)return x<innerWidth*.46;
 return abs(x-innerWidth/2)<max(88,innerWidth*.26)&&y>innerHeight-max(188,innerHeight*.25)
}
let lookedAt=-9;
board.addEventListener('pointerdown',e=>{
 if(e.button!==0||dialog.open)return;
 if(menuOpen)toggleMenu(false);
 const mouse=e.pointerType==='mouse',x=e.clientX,y=e.clientY,id=e.pointerId;
 const steer=mode&&!mouse&&!closet.open&&padZone(x,y)&&!(readingOpen()&&smallScreen());
 // The first finger on an empty screen: whatever is still held is a release
 // that the phone never reported.
 if(e.isPrimary){drag=null;if(pad)dropPad()}
 if(steer?pad:drag)return;
 if(e.cancelable)e.preventDefault();
 try{board.setPointerCapture(id)}catch{}
 if(steer){
   const el=$('#pad'),r=(el.offsetWidth||100)/2;
   const midX=clamp(x,r+8,innerWidth-r-8),midY=clamp(y,r+8,innerHeight-r-8);
   pad={id,x,y,radius:max(19,r*.53),at:e.timeStamp};
   el.style.left=midX-r+'px';el.style.top=midY-r+'px';el.classList.add('active');
   if(drag)drag.shared=true;
   goal=null;setStick(x,y)
 }else{
   drag={x,y,id,d:0,mouse,shared:!!pad,started:time,at:e.timeStamp};globe.spin=0;
   if(!mouse)goal=null
 }
});
board.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!drag)board.style.cursor=mode&&badgeAt(e.clientX,e.clientY)?'pointer':'';
 if(pad&&pad.id===e.pointerId){setStick(e.clientX,e.clientY);return}
 if(!drag||e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 drag.x=e.clientX;drag.y=e.clientY;drag.d+=abs(dx)+abs(dy);
 if(!drag.mouse&&drag.d<3)return;
 if(closet.open){closet.spin-=dx*.011;return}
 if(mode){
   const yaw=-dx*(drag.mouse?.006:.00545);
   player.forward=rot(player.forward,player.n,yaw);
   tilt=clamp(tilt+dy*(drag.mouse?.004:.00355),-.07,.98);goal=null;
   if(!drag.mouse)lookedAt=time
 }else{
   homeAngle-=dx*.006;homeTilt=clamp(homeTilt-dy*.006,-1.36,1.36);
   const pass=clamp((e.timeStamp-drag.at)/1000||.016,.004,.1);drag.at=e.timeStamp;globe.spin+=(clamp(-dx*.006/pass,-3,3)-globe.spin)*.5
 }
});
// On the title the town turns by itself. A swipe hurries it on, and later it
// keeps the direction it was given.
const globe={spin:0,way:1};
function turnGlobe(dt){
 if(mode||drag)return;
 if(abs(globe.spin)>.2)globe.way=Math.sign(globe.spin);
 globe.spin+=((calmMotion.matches?0:.05*globe.way)-globe.spin)*(1-Math.exp(-dt*1.7));homeAngle+=globe.spin*dt
}
function release(e){
 if(drag&&drag.id===e.pointerId){
   if(mode&&!closet.open&&cam&&blend>.96&&!drag.shared&&!pad&&drag.d<6&&e.type==='pointerup'&&
      (drag.mouse||time-drag.started<.32)){tap(e.clientX,e.clientY);follow=!drag.mouse}
   drag=null
 }
 if(pad&&pad.id===e.pointerId)dropPad()
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,release);
board.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
board.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
// No finger left on the glass means nothing is held, whatever else was missed.
for(const event of ['touchend','touchcancel'])window.addEventListener(event,e=>{if(!e.touches?.length)setTimeout(()=>{if(drag&&!drag.mouse&&drag.at<=e.timeStamp)drag=null;if(pad&&pad.at<=e.timeStamp)dropPad()},0)},{passive:true});
board.addEventListener('wheel',e=>{e.preventDefault();if(mode)dist=clamp(dist+.006*e.deltaY,3.7,9)},{passive:false});
function resolve(n){
 for(let b of blockers){
  if(dot(n,b.n)<.89)continue;
  const dx=dot(n,b.right)*R,dz=dot(n,b.back)*R;
  const gx=b.w+.32-abs(dx),gz=b.d+.32-abs(dz);
  if(gx>0&&gz>0)n=unit(add(n,gx<gz?b.right:b.back,(gx<gz?(dx<0?-gx:gx):(dz<0?-gz:gz))/R));
 }
 const lat=Math.asin(n[2])*R,lon=atan2(n[0],n[1])*R;
 if(lon>westBank-.09&&lon<eastBank+.09&&abs(lat)<51&&!footings.some(([z,h])=>abs(lat-z)<h-.19))
  n=normal(lon<52?westBank-.09:eastBank+.09,lat);
 return shoreCollision(n)
}
function update(dt,readingDelta=dt){
 advanceTrolley(dt);wheelTurn+=dt*.118;
 residents.advance(dt);scenes.advance(dt);advanceNight(dt);turnGlobe(dt);
 const k=x=>held.has(x)?1:0,p=player;
 if(mode&&!dialog.open){
   const a=stick[0]+k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft'),b=stick[1]+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown');
   p.forward=rot(p.forward,p.n,dt*2.18*(k('KeyQ')-k('KeyE')));
   let vec=add(mul(p.forward,b),cross(p.forward,p.n),a);
   if(goal){if(len(sub(goal,p.n))*R>.19)vec=onPlane(goal,p.n);else goal=null}
   const walk=k('ShiftLeft')||k('ShiftRight');
   const speed=min(1,len(vec))*(walk?.35:1);
   let covered=0,yaw=0;
   if(speed>.036){
    const dir=unit(vec),old=p.n,next=resolve(residents.pass(old,unit(add(old,dir,dt*speed*4.97/R))));
    p.n=next;p.forward=onPlane(p.forward,next);
    let t=atan2(dot(cross(p.dir,dir),p.n),dot(p.dir,dir));
    p.dir=onPlane(rot(p.dir,p.n,t*(1-Math.exp(-dt*16))),next);
    if(goal&&len(sub(old,next))<dt*.012)goal=null;
    // With a thumb on the pad the camera comes round behind the hero. It is
    // quick on a side step and leaves a walk towards the viewer alone. A look
    // around by hand has priority for a moment.
    const free=!(drag&&!drag.mouse)&&time-lookedAt>.9;
    const want=(pad||goal&&follow)&&free?atan2(dot(cross(p.forward,dir),next),dot(p.forward,dir)):0;
    swing+=((want?Math.sign(want)*min(abs(want)*6,2.05*speed*sin(min(abs(want),PI-.12))):0)-swing)*(1-Math.exp(-dt*8));
    if(want)tilt+=(.13-tilt)*(1-Math.exp(-dt*.55));
    covered=min(4.97*speed,len(sub(old,next))*R/max(.0001,dt));
    yaw=t;lastMove=time;
   }
   else swing*=Math.exp(-dt*9);
   if(abs(swing)>1e-4)p.forward=rot(p.forward,p.n,swing*dt);
   const wasInAir=p.jump>0;
   p.vy-=16.5*dt;p.jump=max(0,p.jump+p.vy*dt);if(!p.jump)p.vy=0;
   walker.advance(dt,covered,yaw,wasInAir&&!p.jump);
   if(idle&&(time-start>8||lastMove>start+.3)){idle=false;$('#guide').style.opacity=0}
   discover(dt);
   let distTo=notes.map(n=>len(sub(p.n,n.p))*R);
   memory=distTo.findIndex((x,i)=>x<notes[i].r);
   // Smaller, building-sized stories take over from the wide neighbourhood ones.
   for(let i=16,best=1;i<notes.length;i++)if(distTo[i]/notes[i].r<best){best=distTo[i]/notes[i].r;memory=i}
   if(Math.asin(p.n[2])*R< -11.99&&distTo[6]<notes[6].r)memory=6;
   if(distTo[14]<notes[14].r&&distTo[14]<distTo[13])memory=14;
   if(distTo[15]<notes[15].r)memory=15;
   updateReading(readingDelta);
   let lat=Math.asin(p.n[2])*R,lon=atan2(p.n[0],p.n[1])*R;
   let area=lat< -48.2?'Північний ставок':
    hillAt(lon,lat)>1.5?'Верхній парк':
    lon>58&&lon<83&&lat>8.5&&lat<25?'Забахмутка':
    lon>109&&lat<-9.5&&lat>-25?'Біля заводу «Цветмет»':
    lon>17&&lon<33&&lat>27.5&&lat<38?'Вулиця Маріупольська':
    lon>-46&&lon<8&&lat<-26&&lat>-37?'Вулиця Ціолковського':
    lon<-91&&lat<-36.78&&lat>-43?'Благовіщенський храм':
    lat>45.3?(memory===14?'Чайковського · 105 і 107':'Сквер Дружби'):
    abs(lon+79)<3.93&&lat< -22?'Вулиця Леваневського':
    abs(lon-52)<7.36?'Набережна Бахмутки':
    lat< -40?'Парк біля ставка':
    lat>40?'Сквер Дружби':
    abs(lon+90.92)<12&&abs(lat+23.79)<6?'Кінотеатр «Перемога»':
    lon< -79&&lat<-26.5&&lat>-36.78?'Вулиця Ювілейна':
    abs(lon+29.9)<1.7&&lat>-21&&lat< -3.74?'Вулиця Свободи':
    abs(lon+29.6)<1.68&&lat>=-3.74&&lat<13?'Вулиця Садова':
    abs(lon-61)<2.01?'Вулиця Партизанська':
    abs(lon-16)<2.45&&abs(lat)<35?'Вулиця Незалежності':
    lat>-18&&lat<-14.2&&lon>17&&lon<44?'Вулиця Торгова':
    abs(lon-39.7)<2.41&&lat<-16?'Вулиця Магістратська':
    lat<-18.1&&lat>-23.97&&lon>-46&&lon<80?'Велика Покровська':
    abs(lat-13)<1.71&&lon>-43&&lon<16.46?'Василя Першина':
    lon>17&&lon<43&&lat>10.33&&lat<15.53?'Сквер біля ринку':
    abs(lon-22.67)<5.53&&abs(lat-21.25)<5.55?'Вулиця Незалежності':
    abs(lon)>115&&lat>4&&lat<18.4?'Житловий двір':
    lat>16.25?abs(lon-fieldX)<13.56?'Поле за містом':abs(lon)<14?'Заміна труб':'Приватний сектор':
    abs(lon-wineryX)<12&&lat>=-19.15&&lat<9?'АртВайнері':
    lat< -18?memory===7?'Водонапірна вежа':abs(lon-flowerX)<9.7?'Вулиця Соборна':'Житловий квартал':
    abs(lon+15.06)<3.49&&abs(lat+8.69)<2.82?'Укрпошта · Миру, 41':
    abs(lon-laneX)<7.42?'Вулиця Миру':abs(lon-16)<2.85?'Вулиця Незалежності':
    abs(lon-yardX)<14?'Двір із гойдалками':abs(lon-stationX)<13?'Вокзал Бахмут II':
    abs(lon-wineryX)<14?'АртВайнері':abs(lon-marketX)<13?'Центральний ринок':abs(lon-parkX)<11.8?'Нижній парк':
    abs(lon)<13.35?(lat< -12?'Алея Єднання':'Площа Свободи'):'Житловий квартал';
   if($('#location').textContent!==area)$('#location').textContent=area
 }

}
// Shorten the camera arm at walls and tree crowns. Restore it gradually in open space.
let arm=5.42;
const calmMotion=matchMedia('(prefers-reduced-motion:reduce)');
function cameraRange(o,v,dt){
 let limit=dist;
 for(const b of blockers){
   if(dot(player.n,b.n)<.932||b.h<1.24||b.w<.11)continue;
   const crown=b.w<=.16&&b.h>2.4,extra=crown?min(b.h*.293,1.57):.15;
   let enter=0,leave=limit;
   for(let i=0;i<3;i++){
     const ax=i===0?b.right:i===1?b.back:b.n;
     const r=i===0?b.w+extra:i===1?b.d+extra:b.h/2+.1;
     const a=dot(o,ax)-(i===2?R+b.h/2:0),d=dot(v,ax);
     if(abs(d)<1e-6){if(abs(a)>r)leave=-1}
     else{
       let lo=(-r-a)/d,hi=(r-a)/d;
       enter=max(enter,min(lo,hi));leave=min(leave,max(lo,hi))
     }
     if(leave<=enter)break
   }
   if(leave>enter&&leave>1.04)limit=min(limit,max(2.42,enter-.39))
 }
 arm=min(limit,arm+(limit-arm)*(1-Math.exp(-dt*6.9)));
 return arm
}
function camera(dt){
 const p=player,asp=W/H,tall=asp<=1,reduce=calmMotion.matches;
 blend=clamp(blend+(mode?1:-1)*dt*(reduce?8:(typeof soft!=='undefined'&&soft?2.55:phone?1.26:.51)));
 const w=smooth(blend);
 let a=(angle(homeAngle)+.065*sin(time*.24)*(reduce?0:1))*(1-smooth(blend*1.69))-.12*smooth(blend*1.69);
 const home=normal(a*R,(homeTilt+(.411-homeTilt)*smooth(1.8*blend))*R);
 const homeUp=unit(cross([cos(a),-sin(a),0],home));
 const hr=mul(homeUp,-1),walkDir=unit(add(mul(p.n,sin(tilt)),p.forward,-cos(tilt)));
 const f=1/Math.tan((tall?.92:.86)*.5);
 const radius=tall?min(.415*asp,.246):min(.275*asp,.412);
 const D=sqrt(1+pow(f/(2*radius),2))*(R+6.7);
 let to=mul(p.n,R+1.075+p.floor+p.jump*.43),eye1=mul(home,D),eye2=add(to,walkDir,mode?cameraRange(to,walkDir,dt):dist);
 let shown,upright;[to,eye2,shown,upright]=closetView(dt,to,eye2);
 const eye=lerp(eye1,eye2,w),aim=lerp(O,to,w),ez=unit(sub(aim,eye));
 const guide=unit(lerp(hr,p.n,w)),ex=unit(cross(ez,guide)),ey=cross(ex,ez);
 // Use the local east and north of the town, independent of camera yaw.
 // The tangent contribution vanishes continuously at the two poles.
 const east=cross(guide,Z),north=cross(guide,east);
 const [az,el]=dusk.sun,day=unit(add(add(mul(guide,sin(el)),east,-cos(el)*cos(az)),north,-cos(el)*sin(az)));
 const sun=unit(lerp(unit(add(add(mul(guide,.86),ex,-.76),ez,-.41)),day,w));
 // Narrow the walk lens to compress the distance between people and the
 // facades. Open it gradually when the camera is pushed in by a wall.
 const near=1-smooth((arm-2.42)/2.52);
 const g=1/Math.tan((tall?1.078+.312*near:.95+.298*near)*.5);
 let focal=f+(g-f)*w;
 // In the wardrobe the hero stands above the sheet or beside the panel.
 const low=(tall?-.13:-.018)*(1-w)-(tall?.218:.346)*w*smooth((arm-2.35)/2.42);
 cam={eye,ex,ey,ez,lens:[focal/asp,focal,(tall?0:.401)*(1-w)-(upright?0:.3)*shown,low+((upright?.46:0)-low)*shown],walk:w,sun}
}
let last=0,skyTime=-1,drawnAt=-100,beat=17,skyTier=-1;
function loop(t){
 requestAnimationFrame(loop);
 const gap=t-last;
 if(soft&&!mode&&!drag&&t-drawnAt<96)return;
 // Screens of 120 and more frames a second get every second one. The town
 // looks the same, and the phone stays cool.
 if(last&&gap>0){beat+=(min(gap,40)-beat)*.05;if(beat<9.6&&t-drawnAt<13)return}
 const raw=drawnAt>0?(t-drawnAt)*.001:0;drawnAt=last=t;
 const dt=clamp(raw,0,.066);
 if(dialog.open||document.hidden)return;
 time+=dt;adapt(raw);update(dt,clamp(raw,0,.65));camera(dt);render(time);scenes.paint();paintDiscs();
 residents.clotheNext();
 if(skyTier!==tier){skyTier=tier;fitSky()}
 if(time-skyTime>.08){drawSky();soundscape();skyTime=time}
}
let resizePending=false;
function syncSize(){
 if(resizePending)return;
 // A bar that slides away changes the height a little. Only a turned phone
 // has to be taken in hand anew.
 const upright=W<=H;
 resizePending=true;requestAnimationFrame(()=>{resizePending=false;if(upright!==innerWidth<=innerHeight)clearInputs();fit()})
}
window.addEventListener('resize',syncSize);
window.addEventListener('orientationchange',syncSize);
window.addEventListener('pagehide',clearInputs);
document.addEventListener?.('visibilitychange',()=>{clearInputs();last=0;goal=null});
board.addEventListener('webglcontextlost',e=>e.preventDefault());
board.addEventListener('webglcontextrestored',()=>location.reload());
// The town is built on the device. Work goes in slices of a few dozen
// milliseconds, so the title and the progress appear at once.
function* building(){
 for(const [i,part] of cityParts.entries()){part();yield .03+.62*(i+1)/cityParts.length}
 const shaders=soft?[][Symbol.iterator]():prepareShaders();shaders.next();
 figure();visitors();yield .7;
 let n=0;for(const _ of sendToGPU())if(++n%24===0){if(unhurried&&residents.workshop())residents.clotheNext();yield .7+.27*min(1,n/950)}
 while(!shaders.next().done)yield .98;
 if(unhurried){rehearse();yield .99}
}
// Both views are drawn once behind the title. The driver prepares its buffers
// and states now and not in the first second of the walk.
function rehearse(){
 const keep=arm;mode=true;blend=1;camera(0);render(time);
 mode=false;blend=0;arm=keep;time+=.001;camera(0);render(time)
}
function ready(){
 document.body.classList.remove('building');$('#enter').disabled=$('#dressFirst').disabled=false;
 paintMail();fit();requestAnimationFrame(loop)
}
function boot(){
 const saved=(()=>{try{return localStorage.getItem('bakhmut-quality')}catch{return null}})();
 if(saved!==null&&saved!==undefined&&levels[+saved]){tier=+saved;quality=levels[tier]}
 else if(phone){tier=navigator.deviceMemory<=3?3:navigator.hardwareConcurrency<=4?2:1;quality=levels[tier]}
 // Graphics built into the processor start from a level they can carry.
 else if(gl&&/Intel(?!.*Arc)|UHD|Iris|HD Graphics|SwiftShader|llvmpipe|Basic Render/i.test(cardName())){tier=2;quality=levels[tier]}
 try{const [n,day]=(localStorage.getItem('bakhmut-floor')||'').split(':').map(Number);if(n>0&&n<levels.length&&Math.round(Date.now()/864e5)-day<14)pace.floor=max(pace.floor,n)}catch{}
 recallHero();const work=building();
 if(window.buildAtOnce){for(const _ of work);ready();return}
 unhurried=!soft;document.body.classList.add('building');$('#enter').disabled=$('#dressFirst').disabled=true;
 const slice=()=>{
  const from=performance.now();let step;
  do step=work.next();while(!step.done&&performance.now()-from<28);
  if(step.done){ready();return}
  $('#progress').style.transform='scaleX('+step.value.toFixed(3)+')';
  requestAnimationFrame(()=>setTimeout(slice,0))
 };
 requestAnimationFrame(()=>setTimeout(slice,0))
}
boot()
