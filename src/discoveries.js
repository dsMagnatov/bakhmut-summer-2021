// Exploration layer: postage stamps for places found on foot and a bag of
// letters that leads round the whole planet. The letters are invented.
const tripUrl='https://ua.trip-impressions.com/2022/02/bakhmut-pamiatky.html',tripRef='Пам’ятки Бахмута · Trip-Impressions';
const factsUrl='https://bahmut.in.ua/9-nasha-istoriia/420-artemovsk-bakhmut-interesnye-fakty-kotorye-vy-ne-znali-o-dorevolyutsionnykh-zdaniyakh-goroda/',factsRef='Дореволюційні будівлі · Бахмут IN.UA';
// Title, detail, hint, position, radius, tint, stamp drawing, viewpoint.
const finds=[
 ['Палац культури','Площа Свободи','Годинник над містом',0,-2.4,5.6,'e9c98f','M3 35h34M5 35V14h6v21M5 14l3-4 3 4M8 6v3M13 35V20h14v15M13 20a7 7 0 0 1 14 0M16 24v11m4-11v11m4-11v11M27 35V18h9v17',[-2,9.12,0,.06,6.4]],
 ['Топталівка','Миру, 53','Кругла стіна з колонами',-15.8,10.2,4.6,'d9d0c4','M8 36V12q12-8 24 0v24M5 36h30M8 16q12-7 24 0M8 28q12-6 24 0M13 15v11m5-13v11m5-11v11m5-9v11',[-18.13,9.64,-.962,-.062,7.56]],
 ['Колесо огляду','Верхня тераса парку','Підіймися сходами',wheelX+.9,-7.3,3.9,'8fd0c9','M20 4a14 14 0 1 1 0 28a14 14 0 1 1 0-28M20 4v28M6 18h28M10 8l20 20M30 8L10 28M20 18l-7 19m7-19l7 19M9 37h22',[-35.2,2.4,0,.08,6.4]],
 ['Центральний ринок','Сині ятки','Кавуни й помідори',marketX,1.6,5.6,'a6c9e0','M4 16h32l-4-7H8zM4 16q2 5 5 0q3 5 6 0q2 5 5 0q3 5 6 0q2 5 5 0q3 5 5 0M7 20v15m26-15v15M7 27h26M13 27a3 3 0 0 1 6 0m2 0a3 3 0 0 1 6 0',[31.6,4.4,0,.1,5.6]],
 ['Міст через Бахмутку','Набережна','Червоні серця на поручнях',52,0,3.4,'8accd2','M2 24q18-14 36 0M2 19q18-14 36 0M7 16v5m6-9v5m7-6v5m7-4v5m6-1v5M3 31q4-3 8 0t8 0t8 0t8 0M3 36q4-3 8 0t8 0t8 0t8 0',[52,.61,.93,.3,5.72]],
 ['Залізничний міст','Нижче за течією','Іржаві ферми над водою',52,railBridgeZ,4.4,'d6a183','M2 30h36M8 30l5-16h14l5 16M13 14v16m7-16v16m7-16v16M13 14l7 16 7-16M4 34h32M5 38l3-4m6 4l3-4m6 4l3-4m6 4l3-4',[45.1,27.6,-.96,.1,7]],
 ['Вокзал Бахмут II','Привокзальна площа','Годинник під округлим дахом',...railPoint(stationX-3.4,5.2),5.6,'d9b79e','M3 34h34M12 34V15a8 8 0 0 1 16 0v19M4 34V22h8m16 0h8v12M20 11a3 3 0 1 1 0 6a3 3 0 1 1 0-6M16 34v-9h8v9M7 26v5m26-5v5',[...railPoint(stationX-3.94,7.33),1.555,.123,5.88]],
 ['Водонапірна вежа','Біля колій','Цегляний велетень',stationX+8,-31.2,5,'d99476','M13 36l2-18h10l2 18M9 18V9h22v9zM9 9l11-6 11 6M17 24h6M16 30h8M13 12v3m5-3v3m5-3v3m4-3v3',[stationX+7.14,-36.82,-3.09,-.04,6.81]],
 ['АртВайнері','Велика Покровська, 87','Пляшка над підземеллям',wineryX+.6,-1,6,'b8cf9f','M17 4h6v8q4 3 4 9v15H13V21q0-6 4-9zM13 24h14m-14 7h14M16 27h8',[wineryX+1.38,2.82,.065,.158,5.76]],
 ['Літак','Сквер Дружби','Срібні крила на півдні',...southEnd.pos(-7.02,1.09),5.4,'a9d3e4','M4 24l30-13q3 0 2 3L9 27zM17 20L9 8l4-1 12 9M20 22l2 10 4-1 2-13M18 34h8m-4-6v8M12 37h20',null],
 ['Азово-Донський банк','Велика Покровська','Зелені шпилі на розі',5.2,-22.9,4.3,'e4a58e','M3 36h34M5 36V15h30v21M5 15l4-10 4 10m14 0l4-10 4 10M8 36v-8a2 2 0 0 1 4 0v8M16 20v5m4-5v5m4-5v5M16 29v4m4-4v4m4-4v4M29 20v5m0 4v4',[7.9,-20.5,.3,-.02,6.3]],
 ['Земська управа','Вулиця Миру · Коледж','Червоно-білі сходи',-16.9,-27.75,3.4,'eec0a5','M3 36h34M6 36V13h28v23M14 13V9q6-5 12 0v4M15 36v-8q5-4 10 0v8M9 18v5m0 5v4M31 18v5m0 5v4M16 17v6m4-6v6m4-6v6',[-18.3,-24.4,-.72,-.03,5.9]],
 ['Жіноча гімназія','Вулиця Миру, 15','Чотири трикутні віконця',-19.8,-28.6,3.2,'edb9cd','M3 36h34M5 36V17h26v19M3 17h30L29 9H7zM9 15l3-6 3 6m3 0l3-6 3 6M9 21v5m6-5v5m6-5v5m6-5v5M9 30v4m6-4v4m6-4v4M31 26h6v10',[-17.6,-25,.98,.03,7]],
 ['Школа мистецтв','Колишній особняк','Дуже довгий балкон',-22.3,-37.6,3.6,'d9a38b','M4 36h32M7 36V8h26v28M5 8h30M11 13v6m6-6v6m6-6v6m6-6v6M10 23h20m-20-3v3m4-3v3m4-3v3m4-3v3m4-3v3m4-3v3M12 36v-8m8 1v4m8-5v8',[-20.2,-37.2,1.57,.02,6.6]],
 ['Реальне училище','Школа № 11','Кучеряві цегляні фронтони',-11,-34,3.4,'d18a6d','M3 36h34M5 36V14h30v22M5 14v-4h2V7h5v3h2v4m12 0v-4h2V7h5v3h2v4M9 18v5m6-5v5m5-5v5m5-5v5m6-5v5M9 28v4m6-4v4m5-4v8m5-8v4m6-4v4',[-14.3,-32.1,-.62,.02,5]],
 ['Хоральна синагога','Незалежності, 40','Рожеві арки на кам’яному цоколі',18.7,33.5,4.4,'f0b3b6','M3 36h34M6 36V17h28v19M12 17q1-6 5-6q0-5 3-7q3 2 3 7q4 0 5 6M10 32v-7q3-6 6 0v7m2 0v-7q2-6 5 0v7m2 0v-7q3-6 6 0v7',[17.4,33.5,-1.57,-.02,6.4]],
 ['Купецький дім','Вулиця Миру, 58','Блакитний еркер',-20.6,-9,3.5,'a9cbe6','M3 36h34M6 36V14h28v22M6 14l5-7 5 7m13 0V8h5v6M19 17h8v9h-8zM17 29h12M10 19v5m0 6v4M31 19v5M15 36v-5m9 5v-5',[-17.9,-5.4,.85,-.02,7]],
 ['Торговий дім','Абрамовичі, 1912','Сірий ріг із датою',-20.8,7,3.3,'c6c9ce','M4 36h32M6 36V16h24v20M30 36V7h6v29M28 7h10M10 20v5m6-5v5m6-5v5M8 30h20M10 30v6m8-6v6m8-6v6M33 12v4m0 5v5',[-18.2,4.4,2.15,-.02,6.6]],
 ['Окружний суд','Садова, 149','Кругле вікно з бірюзою',-33.2,13.9,3.7,'cf8278','M3 36h34M5 36V17h30v19M15 17V5h10v12M16 24a4 4 0 0 0 8 0M20 8a3 3 0 1 1 0 6a3 3 0 1 1 0-6M20 14v12M9 21v5m22-5v5M9 30v4m22-4v4M17 36v-6h6v6',[-32.6,11.2,3.08,-.02,7.2]],
 ['Донецькгеологія','Ріг Миру і Першина','Постать із молотком',-19.9,21.4,4.4,'b3bdca','M5 36V13l9-3v26M14 10q8-5 14 0v26M28 12l7 3v21M3 36h34M17 14v5m6-5v5M17 23v5m6-5v5M8 18v4m0 5v4m24-11v4m0 4v4',[-20.35,27.3,.6,.15,3]],
 ['Храм Усіх Святих','Біля Верхнього парку','Широка золота баня',-40.2,-21.6,4.2,'f3d47a','M4 36h32M7 36V22h26v14M12 22v-5h16v5M12 17q0-9 8-10q8 1 8 10M20 7V2m-2 2h4M17 36v-7a3 3 0 0 1 6 0v7M10 26v5m20-5v5',[-40.2,-19.7,0,-.05,8]],
 ['Благовіщенський храм','Ювілейна, 19','Дзвіниця під золотим шатром',-96.2,-36,4.6,'ead08a','M3 36h34M5 36V20h16v16M8 20v-5h10v5M8 15q0-7 5-8q5 1 5 8M13 7V2m-2 2h4M26 36V22h9v14M25 22l5.500-16 5.500 16M30.500 6V2M10 36v-6a3 3 0 0 1 6 0v6M29 36v-6h3v6',[-95.7,-31.9,.62,-.05,4.9]],
 ['Свято-Миколаївський храм','Забахмутка','Сині стіни за річкою',69.4,14.4,4.8,'8fb2e0','M3 36h34M4 36V24h18v12M8 24v-6h10v6M7 18l6-11 6 11M13 7V3M26 36V16h9v20M27 16v-5h7v5M25 11l5.500-8 5.500 8M7 28v4m12-4v4M11 36v-6h4v6M29 36v-6h3v6',[70,12.7,3.1,-.05,7]],
 ['Цветмет','Східна околиця','Жовті прапори між ялинами',117.6,-17.6,4.4,'f0c85e','M3 36h34M8 36V16h24v20M14 16v-4h12v4M17 12V8h6v4M20 8V3M12 21v4m5-5v6m6-6v6m5-5v4M18 36v-6h4v6M2 36l4-12 4 12m20 0l4-12 4 12',[112.9,-17.6,-1.57,-.02,8.2]],
 ['Козак-солевар','Сквер біля ринку','Бронзовий вусань із мішком солі',31.9,13.9,3.6,'c9a57c','M12 37h18M15 36l2-13-3-9q6-5 12 0l-3 9 2 13M20 22v13M20 13a4 4 0 1 0 0-8a4 4 0 0 0 0 8M22 5q4 0 4 5M17 10q3 3 6 0M26 15l5 8M27 26q-1 9 4 9t4-9l-4-3z',[30.3,15.5,-.12,.03,2.7]]
];
finds[9][8]=[...southEnd.look(-2.92,-7.451,-7.02,1.09),.213,6.06];
const landmarkNotes=[
 {at:[5.2,-24.4],r:5.6,title:'Азово-Донський банк',text:'Банк з’явився у місті в 1900–1902 роках. Будинок на Незалежності, 60 уцілів під час Другої світової війни. Цегляні крила, парні пілястри й зелені верхівки тут повторено за світлинами.',photo:'bank',ref:factsRef,url:factsUrl},
 {at:[-15.6,-27.75],r:3.7,title:'Червоно-білий будинок',text:'У 1898 році тут оселилася повітова земська управа. У 1917-му над дахом майорів український прапор. Згодом у будинку навчалися студенти коледжу транспортної інфраструктури.',photo:'uprava',ref:factsRef,url:factsUrl},
 {at:[-21.4,-28.9],r:3.3,title:'Жіноча гімназія',text:'Рожевий будинок 1883 року стояв на Миру, 15. Поруч проходила Топталівка, улюблена вулиця для вечірніх прогулянок. Гімназію згадують серед її адрес, разом з аптекою й тютюновою крамницею.',photo:'gymnasium',ref:'Зниклі місця Бахмута · Вільне радіо',url:'https://freeradio.com.ua/bahmut-jakogo-vzhe-nema-viznachni-miscja-jakih-vi-vzhe-ne-znajdete-v-misti/'},
 {at:[-23.6,-37.6],r:4,title:'Школа мистецтв',text:'Цей особняк 1902 року колись належав Смоленському. Пізніше тут малювали й грали учні школи мистецтв. На фотографії найперше впадає в око довгий балкон на другому поверсі.',photo:'arts',ref:tripRef,url:tripUrl},
 {at:[-11,-34.6],r:3.6,title:'Реальне училище',text:'Училище з’явилося в 1911 році. Із 1925-го в цих класах відкрилася семирічна школа, а згодом тут працювала школа № 11. Подивись угору: цегляні фронтони викладені сходинками.',photo:'realschool',ref:factsRef,url:factsUrl},
 {at:[20,33.5],r:5.2,title:'Хоральна синагога',text:'Будівля 1863 року на Незалежності, 40. У 1920-х тут працював скульптор Кавалерідзе. Кондиціонер на парадній стіні справжній: автори путівника не змогли його не помітити.',photo:'synagogue',ref:tripRef,url:tripUrl},
 {at:[-22,-9],r:4.1,title:'Купецький дім',text:'На Миру, 58 стояв колишній купецький дім. На таких будинках у Бахмуті прикріпили таблички з датою побудови й давнім призначенням, щоб перехожі знали, повз що йдуть.',photo:'merchant',ref:tripRef,url:tripUrl},
 {at:[-22,7],r:3.9,title:'Торговий дім Абрамовичів',text:'Будинок 1912 року стояв на Незалежності, 75. На мініатюрній планеті він переїхав на вулицю Миру, ближче до інших крамниць. Рік побудови видно на розі.',photo:'trade',ref:tripRef,url:tripUrl},
 {at:[-33.2,15.2],r:4.6,title:'Окружний суд',text:'Суд у стилі модерн з’явився в 1912 році на Садовій, 149. Кругле вікно, бірюзові вставки й висока середня частина не дають сплутати його з жодним сусідом.',photo:'court',ref:factsRef,url:factsUrl},
 {at:[-22,22.4],r:5,title:'Камінь, що був деревом',text:'Біля управління геологів стояли пам’ятник геологу й уламок скам’янілої араукарії з кар’єру Олексієво-Дружківки. Обійди сірий будинок, вони обидва тут.',photo:'araucaria',ref:tripRef,url:tripUrl},
 {at:[-40.2,-22.4],r:4.8,title:'Храм Усіх Святих',text:'Церкву датують 1873 роком. Білі стіни й широку золоту баню видно ще з алеї Верхнього парку. На справжній мапі вона також стоїть на захід від площі.',photo:'saints',ref:tripRef,url:tripUrl},
 {at:[-96.4,-36.4],r:5.2,title:'Благовіщенський храм',text:'Храм на заході міста добудували 17 жовтня 2010 року. Він мав 29 метрів заввишки, а іконостас вирізьбили харківські майстри. Поруч стояла дзвіниця.',photo:'blago',ref:'Про Благовіщенський храм · Вільне радіо',url:'https://freeradio.com.ua/blahovishchenskyi-khram-u-bakhmuti-znyshchenyi-shcho-pro-noho-vidomo/'},
 {at:[69.2,15.2],r:5.4,title:'Синій храм',text:'Свято-Миколаївський храм стояв у старій частині міста. Дерев’яні стіни, білі наличники, зелені дахи й світлу дзвіницю змодельовано за фотографіями.',photo:'blue',ref:'Про Свято-Миколаївський храм · Вільне радіо',url:'https://freeradio.com.ua/iak-vyhliadaie-sviato-mykolaivskyi-khram-u-bakhmuti-pislia-pozhezhi-foto-video/'},
 {at:[118.4,-17.6],r:5.2,title:'Цветмет',text:'Завод кольорових металів у місті називали просто Цветмет. Алею з ялинами, жовті прапори й табло над входом видно на осінній фотографії Дмитра Балховітіна.',photo:'tsvetmet',ref:'Осінній Бахмут · Бахмут IN.UA',url:'https://bahmut.in.ua/osinnij-bahmut-dobirku-fotografij-arhitektury-dovoyennogo-mista/'},
 {at:[31.6,13.6],r:4.2,title:'Козак-солевар',text:'Двометрову бронзову постать відлив скульптор Володимир Райченко. У вересні 2018 року її поставили на бульварі Металургів, без постаменту, просто на бруківці. Мішок у руці нагадує про сіль, з якої починалося місто. У мініатюрі козак стоїть у сквері біля ринку.',photo:'cossack',ref:'Образ скульптури козака · Бахмут IN.UA',url:'https://bahmut.in.ua/novosti/v-artemovske/2203-obraz-skulpturi-kozaka-uzgodzhuvala-mistobudivna-rada'}
].map(({at:[x,z],...n})=>({p:normal(x,z),...n}));
const letters=[
 {who:'reader',to:'Пану з газетою',hint:'Лава біля фонтана на площі Свободи.',text:'«Тату, буду о шостій. Морозива не купуй, я вже доросла. Ліна».',reply:'Доросла вона… Куплю два. Дякую!'},
 {who:'dog',to:'Господарю рудого собаки',hint:'Сходи до колеса огляду у парку.',text:'«Ваш пес учора знову катався на колесі без квитка. Касирка не сердиться, але просить фото».',reply:'Ну, Рудько! Передам. Він дуже задоволений.'},
 {at:[-6.1,-34.5],face:0,to:'Школі № 11',hint:'Цегляна школа з кучерявими фронтонами, північ вулиці Миру.',text:'«Просимо не фарбувати парту біля вікна. На ній імена наших бабусь. 3-Б».',reply:'Лист у скриньці. Парту врятовано.'},
 {who:'coffee',to:'Дівчині з кавою',hint:'Квіткова кав’ярня на Соборній.',text:'«Не буде дощу, зустрінемось біля троянд. Буде дощ, теж біля троянд, але з парасолькою».',reply:'Дощу не буде. Я вже тут!'},
 {who:'basket',to:'Пані з кошиком',hint:'Ходить між синіми ятками ринку.',text:'«Залиш мені три помідори й новини за тиждень. Новин можна більше».',reply:'Новин на два кошики. Сідай, розкажу!'},
 {who:'angler',to:'Рибалці',hint:'Берег Бахмутки, трохи північніше мосту.',text:'«Повертаю гачок, який ти загубив 1998 року. Риба передавала вітання».',reply:'Тс-с… Клює. Вітання прийнято.'},
 {at:[74.4,15.3],face:PI,to:'На Забахмутку',hint:'Скринька біля синього храму, за річкою. Спробуй залізничний міст.',text:'«Пишу з іншого берега. Дзвони чути аж на нашій вулиці».',reply:'Скринька клацнула, і десь озвався дзвін.'},
 {at:[115.6,-14.3],face:-PI/2,to:'Прохідній Цветмету',hint:'Далеко на сході, між ялинами й жовтими прапорами.',text:'«Зміно, вітаємо з перемогою над бухгалтерією! М’яч поверніть, він з їхнього кабінету».',reply:'М’яч шукають. Перемогу не віддадуть.'},
 {who:'friend',to:'Подругам із лавки',hint:'Іди далі на схід, планета кругла. Двір із гойдалками.',text:'«Дівчата, вишневе варення готове. Приносьте банки й секрети».',reply:'Банки є. Секретів більше, ніж банок.'},
 {at:[-93.4,-32.9],face:0,to:'На Ювілейну',hint:'Скринька біля дзвіниці із золотим шатром.',text:'Дитячий малюнок: собака, сонце, дев’ятиповерхівка. Підпис: «Наш дім, щоб не заблукали».',reply:'Тепер точно ніхто не заблукає.'},
 {who:'traveller',to:'Людині з валізою',hint:'Привокзальна площа. Потяг ще не прийшов.',text:'«Щасливої дороги. Місто запам’ятає тебе за кроками».',reply:'А в сумці лишився ще один конверт. Мабуть, він твій.'}
];
const album={found:new Set(),letter:0,dwell:0,near:-1,toasts:[],toastLeft:0,ink:-1};
try{
 const saved=JSON.parse(localStorage.getItem('bakhmut-2021')||'{}');
 for(const i of saved.found||[])if(finds[i])album.found.add(i);
 album.letter=clamp(floor(+saved.letter||0),0,letters.length)
}catch{}
function saveAlbum(){try{localStorage.setItem('bakhmut-2021',JSON.stringify({found:[...album.found],letter:album.letter}))}catch{}}
for(const f of finds)f.n=normal(f[3],f[4]);
function letterTarget(){
 const l=letters[album.letter];
 if(!l)return null;
 if(!l.n&&l.at)l.n=normal(...l.at);
 return l.who?residents.all.find(p=>p.role===l.who)?.n:l.n
}
function stampSvg(i,known){
 const f=finds[i];
 return '<svg class="stampArt" viewBox="0 0 40 40" aria-hidden="true">'+(known?'<path d="'+f[7]+'"/>':'<path d="M14 14c0-9 13-9 13 0 0 6-7 6-7 12m0 6v.5"/>')+'</svg>'
}
function toast(html,seconds=4.6){album.toasts.push([html,seconds])}
function deliver(){
 const l=letters[album.letter++];saveAlbum();
 toast('<i class="seal">✉</i><span><small>Лист доставлено · '+album.letter+' з '+letters.length+'</small><b>'+l.to+'</b><em>'+l.reply+'</em></span>',5.4);
 const next=letters[album.letter];
 toast(next?'<i class="seal">✉</i><span><small>Наступний лист</small><b>'+next.to+'</b><em>'+next.hint+'</em></span>':
  '<i class="seal">♥</i><span><small>Останній конверт</small><b>Для тебе</b><em>«Дякую за кожен принесений лист. Місто живе, доки його хтось пам’ятає».</em></span>',next?5:9);
 for(const [i,f] of [523,659,784].entries())tone(f,f*.999,.7,.07,i*.12);
 paintMail()
}
function paintMail(){
 const l=letters[album.letter];
 $('#mailTo').textContent=l?l.to:'Усі листи доставлено';
 $('#mailCount').textContent=l?'Лист '+(album.letter+1)+' з '+letters.length:'Марки · '+album.found.size+' з '+finds.length;
 $('#mail').classList.toggle('done',!l);
 // On a phone the slip shows the whole address for a moment, then folds to
 // the needle and the distance.
 if(album.shown!==album.letter){album.shown=album.letter;album.unfold=time+7;$('#mail').classList.add('fresh')}
 $('#albumCount').textContent=album.found.size+'/'+finds.length
}
function discover(dt){
 const p=player;
 if(album.unfold&&time>album.unfold){album.unfold=0;$('#mail').classList.remove('fresh')}
 let near=-1;
 for(const [i,f] of finds.entries())if(!album.found.has(i)&&len(sub(p.n,f.n))*R<f[5])near=i;
 if(near===2&&p.floor<2)near=-1; // The wheel stamp waits on the upper terrace.
 album.dwell=near>=0&&near===album.near?album.dwell+dt:0;album.near=near;
 if(album.dwell>.42){
  album.found.add(near);album.dwell=0;saveAlbum();
  toast('<i class="mini" style="background:#'+finds[near][6]+'">'+stampSvg(near,true)+'</i><span><small>Нова марка · '+album.found.size+' з '+finds.length+'</small><b>'+finds[near][0]+'</b><em>'+finds[near][1]+'</em></span>');
  tone(880,880,.5,.05);tone(1174,1174,.8,.05,.11);paintMail()
 }
 const target=letterTarget();
 if(target){
  const v=onPlane(sub(target,p.n),p.n),d=Math.acos(clamp(dot(target,p.n),-1,1))*R;
  if(d<2.35&&p.jump===0)deliver();
  const turn=atan2(dot(v,cross(p.forward,p.n)),dot(v,p.forward)),steps=Math.round(d*1.4);
  $('#mailArrow').style.transform='rotate('+turn.toFixed(2)+'rad)';
  if(steps!==album.ink){album.ink=steps;$('#mailSteps').textContent=steps+' кр.'}
 }else if(album.ink!==-2){album.ink=-2;$('#mailSteps').textContent=''}
 album.toastLeft-=dt;
 if(album.toastLeft<=0){
  const next=album.toasts.shift(),el=$('#toast');
  if(next){el.innerHTML=next[0];el.hidden=false;album.toastLeft=next[1]}else if(!el.hidden)el.hidden=true
 }
}
function openAlbum(){
 const l=letters[album.letter];
 openPanel('ПОШТОВА СУМКА',album.found.size===finds.length?'Усі марки зібрано':'Листи й марки',
  '<div class="album">'+(l?'<article class="letter"><small>Лист '+(album.letter+1)+' з '+letters.length+' · '+l.to+'</small><p>'+l.text+'</p><span>'+l.hint+'</span></article>':
   '<article class="letter"><small>Для тебе</small><p>«Дякую за кожен принесений лист. Місто живе, доки його хтось пам’ятає».</p><span>Усі '+letters.length+' листів доставлено.</span></article>')+
  '<div class="stamps">'+finds.map((f,i)=>{const k=album.found.has(i);return (k?'<button data-find="'+i+'"':'<div')+' class="postage'+(k?'':' lost')+'"'+(k?' style="--tone:#'+f[6]+'"':'')+'>'+stampSvg(i,k)+(k?'<b>'+f[0]+'</b>':'')+'<small>'+(k?f[1]:f[2])+'</small>'+(k?'</button>':'</div>')}).join('')+'</div>'+
  '<p class="scaleNote">Марка з’являється, коли підходиш до місця. Натисни на знайдену, щоб повернутися туди. Листи й відповіді вигадано.</p>'+(album.found.size||album.letter?'<button id="wipe">Почати збирати спочатку</button>':'')+'</div>');
 dialog.scrollTop=0
}
// Yellow postal boxes and the envelope that hovers over the next addressee.
function mailbox(x,z,turn){
 place(x,z,()=>{
  cyl(0,.5,0,.05,1,'4a5b66',6);cyl(0,.05,0,.2,.1,'4a5b66',8);
  box(0,1.26,0,.52,.66,.34,'f5bd2e');lathe(0,0,0,[[.001,0],[.001,.01]],'f5bd2e',4);
  object(local(0,1.59,0,0,0,PI/2),()=>cyl(0,0,0,.17,.52,'f7c94c',10));
  panel(0,1.45,.176,.34,.05,'3d3522');box(0,1.49,.2,.38,.04,.08,'dba21f');panel(0,1.2,.176,.36,.2,'fff6dc');
  tri([-.1,1.25,.18],[.1,1.25,.18],[0,1.17,.18],'d1493a');panel(0,1.05,.176,.3,.05,'2f5c86')
 },turn);
 solid(x,z,.44,.4,1.6,turn)
}
function postalService(){
 for(const l of letters)if(l.at)mailbox(...l.at,l.face);
 finish();
 for(const s of [-1,1]){panel(0,0,s*.022,.62,.42,'fffaf0');object(local(0,0,0,0,s<0?PI:0),()=>{tri([-.31,.21,.024],[.31,.21,.024],[0,-.05,.026],'efe4cb');rod([-.31,.21,.028],[0,-.05,.03],.011,ink,3);rod([.31,.21,.028],[0,-.05,.03],.011,ink,3);circle(0,-.05,.034,.065,'d1493a',9);panel(-.25,-.17,.024,.07,.03,'2f7fc1');panel(.25,-.17,.024,.07,.03,'d1493a')})}
 box(0,0,0,.66,.46,.03,'e2cfa6');
 finish(()=>{
  const n=mode&&letterTarget();
  if(!n)return I;
  const l=letters[album.letter],h=l.at?2.25:l.who==='reader'||l.who==='friend'?2.05:2.5;
  return combined(basis(n,player.forward,h+hillAt(R*atan2(n[0],n[1]),R*Math.asin(n[2]))+.09*sin(time*2.6)),local(0,0,0,0,time*1.5))
 })
}
