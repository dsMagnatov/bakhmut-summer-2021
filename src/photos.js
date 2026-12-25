// Real photographs of the places, one for every memory. build.py puts the
// files from assets/photos in place of the mark below, so the page stays whole.
const pictures={/*PHOTOS*/};
const press={
 trip:['Trip-Impressions','https://ua.trip-impressions.com/2022/02/bakhmut-pamiatky.html'],
 spring:['Бахмут IN.UA','https://bahmut.in.ua/arhivni-foto-vesnyanogo-bahmuta-yak-vyglyadalo-misto-do-rujnuvan/'],
 homes:['Бахмут IN.UA','https://bahmut.in.ua/40-noviny/5572-yak-vyhliadav-bakhmut-do-viiny-fotopidbirka/'],
 facts:['Бахмут IN.UA','https://bahmut.in.ua/9-nasha-istoriia/420-artemovsk-bakhmut-interesnye-fakty-kotorye-vy-ne-znali-o-dorevolyutsionnykh-zdaniyakh-goroda/'],
 places:['Бахмут IN.UA','https://bahmut.in.ua/bahmut-do-vijny-dobirka-arhivnyh-fotografij-pamyatnyh-miscz-mista/'],
 winery:['Бахмут IN.UA','https://bahmut.in.ua/artwinery-z-bahmuta-yak-vyglyadalo-pidpryyemstvo-do-vijny-fotospogady/'],
 rail:['Свій дім','https://sviydim.media/articles/stories/takym-zalyshytsya-v-istoriyi-vokzal-bahmut/'],
 palace:['Свій дім','https://sviydim.media/articles/stories/palacz-kultury-u-bahmuti-kolys-velychnyj-a-teper-znyshhenyj-rosiyanamy/'],
 show:['Вільне радіо','https://freeradio.com.ua/foto-z-bakhmuta-do-ta-pislia-vidkrytoho-vtorhnennia-rosii-pokazuiut-u-vashynhtoni-foto/'],
 pond:['Вільне радіо','https://freeradio.com.ua/pivnichnyi-stavok-u-bakhmuti-peresokh-u-chomu-prychyna-ta-naskilky-vazhlyvoiu-bula-tsia-vodoima-dlia-mistsevykh-foto/'],
 jet:['Вільне радіо','https://freeradio.com.ua/u-bakhmuti-znyshchyly-litak-pam-iatnyk-iakyi-buv-odnym-iz-symvoliv-mista-foto/'],
 murals:['Вільне радіо','https://freeradio.com.ua/v-bakhmuti-zavershyly-dva-muraly-i-pochaly-maliuvaty-tretii/'],
 letters:['Вільне радіо','https://freeradio.com.ua/true-fake-v-bakhmuti-prezentuvaly-prosvitnii-mural-z-prykhovanym-sensom/'],
 blago:['Вільне радіо','https://freeradio.com.ua/blahovishchenskyi-khram-u-bakhmuti-znyshchenyi-shcho-pro-noho-vidomo/'],
 blue:['Вільне радіо','https://freeradio.com.ua/z-iavylos-pidtverdzhennia-shcho-sviato-mykolaivskyi-khram-u-bakhmut-zhoriv-vshchent-foto-video/']
};
// What is in the picture, who took it, where it was published.
const snapshots={
 clock:['Вежа з годинником на Палаці культури','','trip'],
 roses:['Квіти біля Палацу культури','Іван Сидоров','show'],
 wheel:['Колесо огляду, весна 2021 року','Дмитро Балховітін','spring'],
 station:['Вокзал Бахмута, 2019 рік','Олександр Сотніков','rail'],
 market:['Ринок навесні 2021 року','Дмитро Балховітін','spring'],
 river:['Річка в межах міста','Іван Сидоров','homes'],
 square:['Площа Свободи у 2000-х, до висадки ясенів','Енциклопедія Сучасної України','palace'],
 tower:['Вокзал і водонапірна вежа, листівка 1910-х років','колекція Бахмутського краєзнавчого музею','rail'],
 cellars:['Пляшки в підземеллі Artwinery','Павло Панасенков','winery'],
 myru:['Вулиця Миру, будинок 67','Дмитро Балховітін','spring'],
 bench:['Троянди на бульварі Металургів. Знімка самої кав’ярні не знайдено','Іван Сидоров','show'],
 yard:['Бахмутський двір навесні','Іван Сидоров','homes'],
 pond:['Північний ставок до вторгнення','Вільне радіо','pond'],
 jet:['Літак у сквері Дружби','з відкритих джерел','jet'],
 family:['Парні мурали на Чайковського','Яна Волк','murals'],
 truefake:['Мурал на Леваневського, 117','Вільне радіо','letters'],
 bank:['Колишній Азово-Донський банк, Незалежності, 60','','trip'],
 uprava:['Коледж транспортної інфраструктури, колишня земська управа','','trip'],
 gymnasium:['Колишня жіноча гімназія, Миру, 15','','trip'],
 arts:['Школа мистецтв, колишній особняк Смоленського','','trip'],
 realschool:['Школа № 11, колишнє реальне училище','з відкритих джерел','facts'],
 synagogue:['Колишня хоральна синагога, весна 2021 року','Дмитро Балховітін','spring'],
 merchant:['Колишній купецький дім, Миру, 58','','trip'],
 trade:['Колишній торговий дім Абрамовичів, Незалежності, 75','','trip'],
 court:['Колишній окружний суд, Садова, 149','з відкритих джерел','facts'],
 araucaria:['Пам’ятник геологу й уламок араукарії біля «Донецькгеології»','','trip'],
 saints:['Церква Всіх Святих','','trip'],
 blago:['Благовіщенський храм до повномасштабної війни','','blago'],
 blue:['Свято-Миколаївський храм до вторгнення','Наталя Жукова','blue'],
 tsvetmet:['Завод кольорових металів, весна 2021 року','Дмитро Балховітін','spring'],
 cossack:['Скульптура козака-солевара','Бахмут IN.UA','places']
};
function snapshot(note){
 const s=snapshots[note.photo],data=pictures[note.photo];if(!s||!data)return null;
 const [place,url]=press[s[2]];
 return {src:'data:image/webp;base64,'+data,about:s[0],by:'Фото: '+(s[1]&&s[1]!==place?s[1]+' · ':'')+place,url}
}
// The same picture in the opened story, with a link to where it came from.
function snapshotFigure(note){
 const s=snapshot(note);if(!s)return '';
 return '<figure class="snapshot"><img src="'+s.src+'" alt="'+s.about+'" width="640" height="400"><figcaption>'+s.about+'.<br><a target="_blank" rel="noopener noreferrer" href="'+s.url+'">'+s.by+' ↗</a></figcaption></figure>'
}
