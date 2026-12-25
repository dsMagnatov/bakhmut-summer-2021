// The wardrobe screen. The hero stays in the town and turns towards the
// viewer, the camera comes closer, and every choice is worn at once.
const closet={open:false,wait:false,blend:0,near:0,spin:.35,tab:0};
const closetTabs=[
 ['Вигляд',[['skin','Шкіра'],['eyes','Очі'],['build','Статура',['Струнка','Середня','Міцна']],['face','Риси',['Звичайні','Ластовиння','Рум’янець']],['beard','Борода',['Без бороди','Щетина','Вуса','Борода']],['glasses','Окуляри',['Без окулярів','Круглі','Прямокутні','Темні']]]],
 ['Волосся',[['style','Зачіска',['Чуб','Гривка','Кучері','Їжачок','Каре','Довге','Гулька','Хвіст','Коса','Без волосся']],['hair','Колір волосся']]],
 ['Верх',[['top','Одяг',['Футболка','Тільняшка','Соняшник','Сорочка','Худі','Вишиванка','Картата']],['upper','Колір'],['accent','Другий колір']]],
 ['Низ',[['legs','Одяг',['Джинси','Широкі штани','Шорти','Спідниця']],['lower','Колір'],['boots','Взуття',['Кросівки','Черевики']],['shoe','Колір взуття']]],
 ['Речі',[['carry','Сумка',['Поштова','Наплічник','Без сумки']],['bag','Колір сумки'],['hat','На голові',['Нічого','Кепка','Бриль','Шапка','Навушники']],['cap','Колір убору']]]
];
const dyeOf={skin:'skin',eyes:'eyes',hair:'hair',upper:'cloth',accent:'cloth',cap:'cloth',lower:'lower',shoe:'shoe',bag:'bag'};
const choices=k=>(dyeOf[k]?looks[dyeOf[k]]:wardrobe[k]).length;
function rememberHero(){try{localStorage.setItem('bakhmut-hero',JSON.stringify(walker.spec))}catch{}}
function recallHero(){
 try{
  const saved=JSON.parse(localStorage.getItem('bakhmut-hero')||'{}');
  for(const k in plainHero)if(Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<choices(k))walker.spec[k]=saved[k]
 }catch{}
}
function wear(change){
 walker.dress(change);rememberHero();paintCloset()
}
function useless(k){
 const s=walker.spec;
 return k==='accent'&&[0,5].includes(s.top)&&s.legs!==3||k==='cap'&&!s.hat||k==='bag'&&s.carry===2||k==='hair'&&s.style===9&&!s.beard
}
function paintCloset(){
 const s=walker.spec;
 $('#closetTabs').innerHTML=closetTabs.map(([name],i)=>'<button role="tab" data-tab="'+i+'" aria-selected="'+(i===closet.tab)+'">'+name+'</button>').join('');
 $('#closetBody').innerHTML=closetTabs[closet.tab][1].filter(([k])=>!useless(k)).map(([k,label,names])=>'<div class="rack"><h3>'+label+'</h3><div class="row'+(names?'':' dots')+'">'+
  Array.from({length:choices(k)},(_,i)=>'<button data-key="'+k+'" data-value="'+i+'" aria-pressed="'+(s[k]===i)+'"'+(names?'>'+names[i]:' style="--dot:#'+looks[dyeOf[k]][i]+'" aria-label="'+label+' '+(i+1)+'">')+'</button>').join('')+'</div></div>').join('')
}
function openCloset(){
 if(!mode){go(true);closet.wait=true;return}
 toggleMenu(false);goal=null;clearInputs();closet.open=true;closet.wait=false;closet.spin=.35;
 document.body.classList.add('dressing');$('#closet').hidden=false;paintCloset()
}
function closeCloset(){
 if(!closet.open)return;
 closet.open=false;document.body.classList.remove('dressing');$('#closet').hidden=true;
 // Look over the shoulder again, in the direction the hero is facing.
 player.forward=player.dir;lookedAt=-9
}
function bindCloset(){
 $('#dress').onclick=openCloset;$('#dressFirst').onclick=openCloset;$('#dressNow').onclick=openCloset;$('#closetDone').onclick=closeCloset;
 $('#closetTabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){closet.tab=+b.dataset.tab;paintCloset();$('#closetBody').scrollTop=0}};
 $('#closetBody').onclick=e=>{
  const b=e.target.closest('[data-key]');if(!b)return;
  const row=b.parentNode,at=row.scrollLeft,k=b.dataset.key,up=$('#closetBody').scrollTop;wear({[k]:+b.dataset.value});
  $('#closetBody').scrollTop=up;const again=$('#closetBody').querySelector?.('[data-key="'+k+'"]');if(again)again.parentNode.scrollLeft=at
 };
 $('#closetLuck').onclick=()=>{
  const any=k=>floor(Math.random()*choices(k)),next={};
  for(const k in plainHero)next[k]=any(k);
  // Extras stay extras: most people have neither a beard nor a hat.
  for(const [k,p] of [['beard',.7],['glasses',.65],['hat',.6],['face',.5]])if(Math.random()<p)next[k]=0;
  while(next.accent===next.upper)next.accent=any('accent');
  wear(next)
 };
 $('#closetPlain').onclick=()=>wear({...plainHero});
}
// The camera of the wardrobe: in front of the hero, closer for the face.
function closetView(dt,to,eye){
 if(closet.wait&&blend>.985)openCloset();
 const quick=1-Math.exp(-dt*5.5);
 closet.blend+=((closet.open?1:0)-closet.blend)*quick;if(!closet.open&&closet.blend<.004)closet.blend=0;
 closet.near+=((closet.tab<2?1:0)-closet.near)*quick;
 if(!closet.blend)return [to,eye,0,0];
 const p=player,tall=W<=H,c=smooth(closet.blend),n=closet.near,d=(tall?3.75:2.75)*(1-n)+(tall?1.55:1.2)*n;
 const aim=mul(p.n,R+p.floor+(tall?.94:.92)*(1-n)+1.52*n),f=rot(p.dir,p.n,closet.spin);
 return [lerp(to,aim,c),lerp(eye,add(add(aim,f,d),p.n,.07*d),c),c,tall?1:0]
}
