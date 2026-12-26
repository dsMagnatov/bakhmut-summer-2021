// Lettering and shop signs. Names, shapes and colours follow photographs of
// Bakhmut before 2022. The marks are redrawn here in the flat style of the town.
const lettering=[];let matt=false;
// Lit letters: painted evenly, without shade.
function neon(c){const [r,g,b]=rgb(c);return [r+2,g,b]}
const signInk=c=>rgb(c);
// Real letterforms in one flat layer, or raised when `depth` is given.
function write(str,x,y,z,h,c,{face='grot',sx=1,gap=8,align=.5,depth=0,side,back=false,turf=null,always=false,room=0}={}){
 [h,sx]=fitText(face,str,h,sx,gap,room);
 // Big letters over a shop are lamps after dark, small plates are not.
 const plain=c,glow=h>=.2&&!turf&&!matt&&rgb(c)[0]<1.9;if(glow)c=shining(c);
 const s=h/200,w=textWidth(face,str,gap)*s*sx,left=x-w*align,floorY=y-h/2;let q=left;
 // Small print is only worth drawing for a reader standing near it.
 const near=h<.13&&!back&&!always?detail:fn=>fn();
 near(()=>{for(const ch of str){
  const g=glyph(face,ch),at=(p,d)=>[q+p[0]*s*sx,floorY+p[1]*s,d];
  for(let i=0;i<g.mesh.length;i+=3){
   tri(at(g.mesh[i],z+depth),at(g.mesh[i+1],z+depth),at(g.mesh[i+2],z+depth),c);
   if(back)tri(at(g.mesh[i],z),at(g.mesh[i+2],z),at(g.mesh[i+1],z),c)
  }
  if(turf)detail(()=>{for(const r of g.rings)for(let i=0;i<r.length;i++){
   const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])*s;if(b[0]-a[0]<abs(b[1]-a[1])*.35)continue;
   for(let k=0;k*.06<L;k++){const t=(k+.5)*.06/max(.06,L),p=at([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],z+rand(.02,depth));tri([p[0]-.02,p[1],p[2]],[p[0]+.02,p[1],p[2]],[p[0]+rand(-.03,.03),p[1]+rand(.03,.07),p[2]],turf[k%2])}
  }});
  if(depth)for(const r of g.rings)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];quad(at(a,z),at(b,z),at(b,z+depth),at(a,z+depth),side||tint(plain,.7))}
  q+=(g.advance+gap)*s*sx
 }});
 lettering.push({str,at:transform(base,[left+w/2,y,z+depth]),x:base.slice(0,3),y:base.slice(4,7),n:base.slice(8,11),w,h,glow,tone:plain});
 return w
}
// The older call: a board of a given room for every letter.
function sign(str,x,y,z,height,c,w=.88,room=0){
 const h=height*1.06,natural=textWidth('grot',str,10)*h/200,wide=str.length*height*1.083*w;
 write(str,x,y,z,h,c,{sx:clamp(wide/natural,.74,1.1),gap:10,room})
}
function icon(x,y,z,k,fn){fn(picture({x,y,z,scale:k,step:.0025,flag:signInk}))}
function signBoard(x,y,z,w,h,d,c,rim=tint(c,.82)){box(x,y,z,w,h,d,rim);panel(x,y,z+d/2+.004,w-.05,h-.05,c);return z+d/2+.008}
const marks={
 // Ukrposhta: a location pin around a post horn.
 pin(a){a.fill('f2b51d','M0 50C-10 28 -34 14 -34 -14C-34 -36 -18 -50 0 -50C18 -50 34 -36 34 -14C34 14 10 28 0 50Z');a.disk('ffffff',0,-15,17);a.pen('f2b51d',8,'M-22 4C-6 14 14 4 12 -14C10 -24 -4 -24 -6 -14',0)},
 raif(a){a.rect('ffe500',-30,-30,60,60);a.pen('1b1b1b',9,'M-19 21L16 -14',0);a.pen('1b1b1b',9,'M19 21L-16 -14',0);a.fill('1b1b1b','M10 -22L24 -8L22 -20Z');a.fill('1b1b1b','M-10 -22L-24 -8L-22 -20Z')},
 atb(a){a.rect('ffffff',-52,-52,104,104);a.rect('1c55a8',-45,-45,90,90);a.ring('ffffff',0,0,36,6);a.pen('ffffff',8,'M-38 14C-8 40 34 24 42 -14',2);a.pen('ffffff',8,'M38 -14C8 -40 -34 -24 -42 14',2);a.fill('1c55a8','M-40 -13L40 -13L40 13L-40 13Z');a.text('ffffff','grot','АТБ',0,11,25,{sx:1.05,gap:4});a.text('d9302f','grot','АТБ',0,10,23,{sx:1.05,gap:6})},
 clock24(a){a.disk('d9dfe6',0,0,46);a.disk('ffffff',0,0,42);for(let i=0;i<24;i++){const t=i*TAU/24;a.pen('5a6b80',i%2?1.4:2.6,`M${37*cos(t)} ${37*sin(t)}L${41*cos(t)} ${41*sin(t)}`,0)}a.text('c9302f','grot','24',0,11,23,{sx:1.15});a.text('274c86','grot','ПРАЦЮЄМО',0,-17,7.4,{sx:.95,room:54});a.text('274c86','grot','ЦІЛОДОБОВО',0,23,6.6,{sx:.9,room:54})},
 fox(a){a.fill('d8322c','M-30 -30C-12 -34 6 -26 12 -10C26 -18 30 -4 24 8C18 26 2 34 -10 30C-28 24 -34 4 -26 -6C-34 -12 -36 -22 -30 -30Z');a.fill('ffffff','M-14 -6C-4 -14 10 -4 6 8C2 18 -12 16 -10 6C-10 2 -8 0 -4 2C-6 -4 -10 -4 -14 -6Z')},
 mill(a,c='ffffff'){a.fill(c,'M-9 30L-6 -6L6 -6L9 30Z');for(let i=0;i<4;i++)a.put(0,-8,i*PI/2+.5,1,()=>{a.pen(c,2.6,'M0 0L30 0',0);a.poly(c,8,1,29,1,29,10,8,8)});a.fill(c,'M-9 -6L0 -16L9 -6Z')},
 wheat(a,c='ffffff'){a.pen(c,2.6,'M-34 14C-14 10 10 2 34 -14',1);for(let i=0;i<7;i++){const t=i/7,x=-20+t*50,y=11-t*23;for(const s of [-1,1])a.put(x,y,-.45+s*.7,1,()=>a.fill(c,'M0 0C4 -5 12 -5 16 0C12 5 4 5 0 0Z'))}},
 cross(a,c='2f9c55'){a.poly(c,-13,-38,13,-38,13,-13,38,-13,38,13,13,13,13,38,-13,38,-13,13,-38,13,-38,-13,-13,-13);a.pen('ffffff',4.5,'M0 -22L0 24',0);a.pen('ffffff',4,'M-10 -12C12 -14 12 0 0 0C-12 2 -10 14 9 12',1)},
 loaf(a){a.fill('c4813c','M-38 16C-44 -8 -22 -22 0 -22C22 -22 44 -8 38 16C20 24 -20 24 -38 16Z');a.fill('e0a45a','M-30 2C-24 -14 -10 -18 2 -18C16 -18 28 -10 30 0C10 -8 -14 -8 -30 2Z');for(const x of [-16,0,16])a.pen('8f5526',4,`M${x-6} 10C${x-4} 0 ${x+2} -6 ${x+7} -12`,1)},
 trident(a,c){
  a.fill(c,'M0 -40C7 -28 8 -14 6 -2C5 8 7 13 13 15L13 20L-13 20L-13 15C-7 13 -5 8 -6 -2C-8 -14 -7 -28 0 -40Z');
  for(const s of [-1,1])a.put(0,0,0,s,()=>{a.fill(c,'M29 -36L29 20L11 20L11 15L23 15L23 4C19 4 16 7 15 12L10 12C11 3 15 -2 21 -3C20 -14 21 -26 29 -36Z');a.fill(c,'M0 40C2 32 12 32 13 20L8 20C7 26 2 27 0 32Z')},1)
 },
 cup(a,c='ffffff'){a.fill(c,'M-24 -8L20 -8C20 14 12 24 -2 24C-16 24 -24 14 -24 -8Z');a.ring(c,22,4,9,4.4,16);for(const x of [-12,-1,10])a.pen(c,3.6,`M${x} -14C${x-6} -22 ${x+6} -26 ${x} -36`,1)},
 bull(a,c='f6efe2'){a.fill(c,'M-30 -20C-26 -8 -18 -6 -12 -8C-6 -14 6 -14 12 -8C18 -6 26 -8 30 -20C34 -2 24 6 14 4C14 16 8 26 0 28C-8 26 -14 16 -14 4C-24 6 -34 -2 -30 -20Z')},
 wing(a,c='ffffff'){a.fill(c,'M-30 18C-34 -8 -12 -28 26 -30C16 -22 14 -16 20 -14C10 -10 8 -4 13 -1C4 1 2 6 5 10C-6 8 -18 12 -30 18Z')},
 rosette(a,c='ffffff',d='f2b51d'){for(let i=0;i<8;i++)a.put(0,0,i*TAU/8,1,()=>a.fill(i%2?c:tint(c,.88),'M4 0C12 -12 28 -12 34 0C28 12 12 12 4 0Z'));a.disk(d,0,0,8)}
};
// Everything in front of the plain wall above a shop window. The board of a
// shop is 5.5 wide with its middle at 2.97, its face lies about 2.1 out.
const brands={
 'Укрпошта':{awning:'slate',board(){
  // The light box stands on the front edge of the black canopy.
  const z=signBoard(0,3.09,2.72,3.9,.74,.3,'f7f7f2','c9ccc8');icon(-1.6,3.09,z,.0056,marks.pin);write('УКРПОШТА',.22,3.085,z+.004,.34,'33383d',{sx:.98,gap:10});
  box(0,2.98,2,5.51,.74,.2,'2d62b5');for(const s of [-1,1]){box(s*2.36,2.98,2.02,.8,.74,.2,'e9b424');box(s*2.62,1.29,2.09,.12,2.57,.14,s<0?'2d62b5':'e9b424')}
  box(0,2.52,2.42,5.52,.44,.92,'2b2e31');write('ROZETKA',0,2.52,2.89,.23,'f7f7f2',{sx:1.42,gap:16})
 }},
 'Франс.уа':{awning:'2a3166',board(){
  box(0,2.97,2,5.51,.75,.21,'20222b');icon(-1.62,2.99,2.115,.0068,a=>marks.mill(a));write('Франс.уа',.1,2.95,2.12,.36,'ffffff',{face:'hand',gap:0});
  write('пекарня',-2.2,2.83,2.12,.085,'ffffff');write('кав’ярня',2.1,2.97,2.12,.115,'ffffff')
 }},
 'АПТЕКА 61':{awning:'2f9c55',board(){
  const z=signBoard(0,2.97,2,5.51,.75,.21,'f7f5ee','d8d4c8');icon(-2.05,2.97,z,.0068,a=>marks.cross(a));write('АПТЕКА',.2,2.97,z,.46,'d0312d',{sx:1.06,gap:12,depth:.05,side:'98201f'});write('№61',2.28,2.86,z,.16,'2f9c55')
 }},
 'Aroma Kava':{awning:'3a3038',board(){box(0,2.97,2,5.51,.75,.21,'2a2328');icon(-2.05,2.98,2.115,.0068,a=>marks.cup(a,'e8c9a0'));write('AROMA KAVA',.26,2.97,2.12,.36,'f6efe2',{gap:18})}},
 'ДАЛІВІЯ':{awning:'b15c61',board(){box(0,2.97,2,5.51,.75,.21,'7f3240');write('Далівія',0,2.95,2.12,.42,'fbeedd',{face:'hand',gap:2});for(const s of [-1,1])icon(s*2.05,2.98,2.115,.0072,a=>marks.rosette(a,'f3b6b4'))}},
 'ВПЕРЕД':{awning:'39414b',board(){const z=signBoard(0,2.97,2,5.51,.75,.21,'f1ead8','3a3733');write('ВПЕРЕД',0,3.02,z,.42,'26241f',{face:'slab',sx:1.12,gap:6});write('ГАЗЕТИ  ЖУРНАЛИ  ЛИСТІВКИ',0,2.7,z,.075,'8b2f2a',{gap:14})}},
 'КОРОВАЄВО':{awning:'d9a441',board(){
  box(0,2.97,2,5.51,.75,.21,'4a2a24');for(const s of [-1,1])icon(s*2.02,2.97,2.115,.008,a=>marks.wheat(a,'e9bf55'));write('Короваєво',0,2.95,2.12,.42,'f3cf63',{face:'hand',gap:2})
 }},
 'Gusto':{awning:'c44c37',board(){box(0,2.97,2,5.51,.75,.21,'8d2f28');write('GUSTO',-.5,2.97,2.12,.42,'fff3dc',{gap:22});write('ПІЦЕРІЯ',1.86,2.86,2.12,.15,'f2c14e')}},
 'КНИГИ':{awning:'426c82',board(){box(0,2.97,2,5.51,.75,.21,'2c4a5e');write('КНИГИ',.3,2.97,2.12,.42,'f6ecd6',{gap:26});icon(-1.8,2.98,2.115,.0075,a=>{a.fill('f6ecd6','M0 -18C-12 -28 -28 -26 -38 -22L-38 20C-26 16 -12 16 0 26Z');a.fill('e2d2b0','M0 -18C12 -28 28 -26 38 -22L38 20C26 16 12 16 0 26Z')})}},
 // The butcher's oval board from Nezalezhnosti, 69.
 'ТАВР':{awning:'5a1f1f',board(){
  box(0,2.97,2,5.51,.75,.21,'e4dcc6');icon(0,2.98,2.11,.01,a=>{const o=k=>`M${-118*k-6} ${-20}C${-112*k} ${-33} ${-60} ${-37} 0 ${-37}C60 -37 ${112*k} -33 ${118*k+6} -20L${118*k+6} 20C${112*k} 33 60 37 0 37C-60 37 ${-112*k} 33 ${-118*k-6} 20Z`;a.fill('4a1c1b',o(1));a.put(0,0,0,.95,()=>a.fill('f3ead6',o(1)),.88);a.put(0,0,0,.92,()=>a.fill('5e2220',o(1)),.8)});
  write('ТАВР',.23,2.985,2.135,.36,'f3ead6',{sx:1.06,gap:16,room:1.46,depth:.03,side:'32110f'});icon(-.86,2.99,2.135,.0058,a=>marks.bull(a))
 }},
 'М’ЯСО':{awning:'2f7d4a',board(){box(0,2.97,2,5.51,.75,.21,'237344');write('СВІЖЕ М’ЯСО ТА КОВБАСА',.3,2.97,2.115,.225,'f49bb0',{sx:.94,gap:8,depth:.04,side:'a8475f'})}},
 'ROZETKA':{awning:'00a046',board(){box(0,2.97,2,5.51,.78,.21,'10a14c');panel(0,2.97,2.11,5.36,.56,'25282a');write('ROZETKA',0,2.97,2.12,.35,'f7f7f2',{sx:1.42,gap:16});for(const s of [-1,1])box(s*2.62,1.29,2.09,.14,2.57,.14,'10a14c')}},
 // The discount supermarket: a corrugated blue band, a round clock, a white cube.
 'АТБ':{awning:null,board(){
  box(0,3.2,2.1,5.62,1.24,.42,'2262b8');detail(()=>{for(let i=-27;i<28;i++)panel(i*.1,3.2,2.314,.03,1.22,'1b529e')});
  box(0,2.62,2.42,5.62,.1,.9,'dfe4e6');box(1.7,3.26,2.36,1.12,1.12,.16,'dfe4e6');icon(1.7,3.26,2.445,.0104,marks.atb);box(-1.7,3.24,2.34,1.12,1.12,.1,'1b4f9c');icon(-1.7,3.24,2.395,.0112,marks.clock24)
 }}
};
function shopName(name,c){
 const b=brands[name];if(b){b.board();return}
 box(0,2.97,2,5.51,.75,.21,c);sign(name,0,2.97,2.12,min(.47,5.25/name.length),milk)
}
function awningColour(name,c){const b=brands[name];return b?b.awning==='slate'?null:b.awning:c}
// Blue enamel with a small «вулиця» over the name, as on Vasylia Pershyna.
const streetNames={};
function blueEnamel(label,w){
 if(!streetNames.МИРУ)for(const [n] of roads)if(n)streetNames[n.toUpperCase()]=n;
 const [,upper,num]=label.match(/^(.*?)(?:\s(\d+))?$/),name=streetNames[upper]||(upper==='ТОРГОВА'?'Торгова':null);
 box(0,0,0,w,.52,.07,'f3f1e6');
 for(const a of [0,PI])object(local(0,0,0,0,a),()=>{
  panel(0,0,.0385,w-.05,.47,'1f5a96');panel(0,0,.041,w-.11,.41,'f3f1e6');panel(0,0,.0435,w-.13,.39,'1f5a96');
  if(name){
   const text=num?name+', '+num:name,room=w-.3,fit=min(1,room/(textWidth('grot',text,5)*.178/200));
   write('вулиця',0,.125,.048,.07,'ffffff',{gap:12,always:true});write(text,0,-.041,.048,.178,'ffffff',{sx:max(.74,fit),gap:5,room})
  }else write(label,0,0,.048,min(.27,(w-.2)/(textWidth('grot',label,8)/200)),'ffffff');
  for(const s of [-1,1])disc(s*(w/2-.085),0,.046,.014,'f3f1e6')
 })
}
function disc(x,y,z,r,c){circle(x,y,z,r,c,6)}
// Address on a wall. White plates came with the newer numbering, blue ones are older.
function addressPlate(x,y,z,street,num,blue=true,key=''){
 const first=lettering.length;
 const text=street?street+', '+num:String(num),h=.17,w=street?max(.62,textWidth('grot',text,5)*h/200*.9+.24):clamp(textWidth('grot',text,8)*.0012+.16,.62,.84),c=blue?'1f5a96':'f7f5ec',ink2=blue?'ffffff':'23262a';
 box(x,y,z+.02,w,street?.46:.4,.045,blue?'f3f1e6':'23262a');panel(x,y,z+.045,w-.05,street?.41:.35,c);
 if(street){write('вулиця',x,y+.1,z+.05,.066,ink2,{gap:12});write(text,x,y-.05,z+.05,h,ink2,{sx:.9,gap:5})}
 else write(text,x,y,z+.05,.24,ink2,{room:w-.15});
 if(key)for(const o of lettering.slice(first))if(o.h>.1)o.key=key
}
// The street a facade looks at, for its address.
function streetNear(x,z){
 const p=normal(x,z);let best=9.5,name='';
 for(const [n,w,line] of roads){
  if(!n)continue;
  for(const [u,v] of line){const d=len(sub(normal(u,v),p))*R-w;if(d<best){best=d;name=n}}
  for(let i=1;i<line.length;i++)for(let k=1;k<5;k++){const t=k/5,q=normal(line[i-1][0]+(line[i][0]-line[i-1][0])*t,line[i-1][1]+(line[i][1]-line[i-1][1])*t),d=len(sub(q,p))*R-w;if(d<best){best=d;name=n}}
 }
 return name
}
// The shopping centre at Nezalezhnosti, 67, on the corner of the square.
function shoppingCentre(x,z,turn){
 const w=8.3,d=4.5,F=2.75,H=3*F+.45,wall=stucco('e8a862'),pale=stucco('ecd3a2');
 place(x,z,()=>keyed(x,z,()=>{
  plinth(w,d,.35,'7b4a3f');
  faces(w,d,(L,i)=>{
   const n=i%2?2:5,b=L/n,ops=[];
   for(let j=0;j<n;j++){
    const u=(j+.5)*b-L/2,door=!(i%2)&&j===2;
    ops.push(door?{x:u,y:.3,w:1.2,h:2.15,kind:'door',plain:1,frame:'f4f3ec'}:{x:u,y:.55,w:b*.72,h:1.85,kind:'shop',plain:1,frame:'f4f3ec'});
    for(const k of [1,2])ops.push({x:u,y:k*F+.95,w:b*.6,h:1.5,kind:'plastic',frame:'f7f6ef'})
   }
   skin(L,.3,H,ops,wall);for(const o of ops)fitWindow(o,'e8a862',.2);
   for(const k of [1,2])stub(0,k*F+.38,0,L+.02,.74,.03,pale);
   for(const s of [-1,1])for(let k=0;k<17;k++)stub(s*(L/2-.14),.6+k*.47,0,.3,.2,.05,k%2?'b05a45':'f1dfbd');
   cornice(L,H,'f1e6cf',.3);
   if(i%2){
    // The exchange office of the bank has its window round the corner.
    if(i===3)return;
    const v=signBoard(0,F+.36,.1,L-.3,.62,.2,'1f4fa0');write('ОБМІН ВАЛЮТ',0,F+.36,v+.004,.27,'ffe04a',{sx:.96,gap:8});return
   }
   // The shops hang their names over the square only.
   if(i)return;
   const c=j=>(j+.5)*b-L/2,y1=F+.36,y2=2*F+.38;
   let v=signBoard(c(0),y1,.09,b-.1,.6,.18,'1f4fa0');icon(c(0)-.54,y1,v,.0056,marks.raif);write('Райффайзен',c(0)+.2,y1+.09,v+.004,.115,'ffffff',{gap:5,room:.98});write('БАНК АВАЛЬ',c(0)+.2,y1-.11,v+.004,.115,'ffffff',{sx:.95,gap:5,room:.98});
   v=signBoard(c(1),y1,.09,b-.1,.6,.18,'f7f5ee','cfccc0');write('АПТЕКА',c(1)+.17,y1,v,.23,'d0312d',{gap:10,room:1.06,depth:.04,side:'98201f'});icon(c(1)-.6,y1,v,.0046,a=>marks.cross(a));
   v=signBoard(c(3),y1,.09,b-.1,.6,.18,'2fb9dc');write('ЗЛАТА',c(3),y1,v,.26,'1c2126',{sx:1,gap:10,room:1.3,depth:.05,side:'0f1316'});
   v=signBoard(c(4),y1,.09,b-.1,.6,.18,'f28a2b');write('ДИСКОНТ',c(4),y1+.09,v,.16,'ffffff',{gap:8});write('ЦЕНТР',c(4),y1-.12,v,.16,'ffffff',{gap:12});
   v=signBoard(c(2)+.05,y2,.1,b*2.55,.74,.2,'f7f5ee','cfccc0');write('МІДА',c(2)+.05,y2+.08,v,.33,'c8262f',{face:'slab',sx:1.18,gap:10,depth:.05,side:'8a1a20'});write('ЗАПОРІЗЬКА ВЗУТТЄВА ФАБРИКА',c(2)+.05,y2-.25,v,.095,'2b3a5c',{gap:10});write('фірмова',c(2)-1.45,y2+.12,v,.075,'5a6478');write('крамниця',c(2)+1.55,y2+.12,v,.075,'5a6478');
   // Arched canopy over the common entrance and the shop's own plate.
   for(let k=0;k<8;k++){const p=j=>[c(2)+.95*cos(PI*(1-j/8)),2.55+.42*sin(PI*j/8)],[a,e]=p(k),[g,h]=p(k+1);quad([a,e,.02],[g,h,.02],[g,h,.95],[a,e,.95],'d9c9a4');quad([a,e-.05,.95],[g,h-.05,.95],[g,h,.95],[a,e,.95],'8a7a5c')}
   addressPlate(c(2)-1.14,1.72,.02,'',67)
  });
  quad([-w/2,H,-d/2],[w/2,H,-d/2],[w/2,H,d/2],[-w/2,H,d/2],'9a8f80');box(0,H+.2,0,w-.2,.4,d-.2,'e8a862');box(1.6,H+.75,-.4,1.8,.8,1.5,'c9b08a');
  // The white pylon of the electronics shop stands at the kerb.
  object(local(-w/2-.05,0,d/2+.75),()=>{box(0,1.45,0,.86,2.7,.16,'cfd2cf');for(const a of [0,PI])object(local(0,1.45,0,0,a),()=>{panel(0,0,.085,.8,2.62,'f8f7f2');icon(0,.62,.09,.0092,marks.fox);write('ФОКСТРОТ',0,.1,.092,.11,'d8322c',{sx:.98,gap:3,room:.68});write('ТЕХНІКА',0,-.32,.092,.095,'2b2e31',{room:.62});write('ДЛЯ ДОМУ',0,-.5,.092,.095,'2b2e31',{room:.68})})})
 }),turn);
 solid(x,z,w,d,H,turn);solid(...offsetPoint(x,z,turn,-w/2-.05,d/2+.75),.9,.24,2.8,turn)
}
// «Я ♥ Бахмут»: letters of artificial grass and a red heart with a trident.
// They stand on a low white plinth, which is as long as the inscription.
function loveBakhmut(x,z,turn,span=6){
 const grass='4e9a3c',shade='2f6a2c',I1=1.16,H1=.9,gap=.05;
 const word=[...'БАХМУТ'].map(l=>textWidth('grot',l)*H1/200),first=textWidth('grot','Я')*I1/200,heart=1.02;
 const natural=first+heart+.36+word.reduce((a,b)=>a+b+gap,0),k=(span-.5)/natural;
 keyed(x,z,()=>place(x,z,()=>{
  const L=span/2,D=.5,ring=[];
  for(const s of [1,-1])for(let i=0;i<=8;i++){const a=(i/8-.5)*PI;ring.push([s*(L-D)+s*D*cos(a),s*D*sin(a)])}
  ring.forEach((a,i)=>{
   const b=ring[(i+1)%ring.length],p=(q,e,y)=>[q[0]*(1-e/L),y-(q[0]*q[0]+q[1]*q[1])/(2*R),q[1]*(1-e/D)];
   quad(p(a,0,.02),p(b,0,.02),p(b,0,.33),p(a,0,.33),'e2dccb');quad(p(a,-.03,.33),p(b,-.03,.33),p(b,-.03,.39),p(a,-.03,.39),'f5f1e4');
   quad(p(a,-.03,.39),p(b,-.03,.39),p(b,.09,.39),p(a,.09,.39),'f5f1e4');tri([0,.375-0,0],p(a,.09,.375),p(b,.09,.375),'79ae6c')
  });
  detail(()=>{for(let i=0;i<46;i++){const u=rand(-L+.3,L-.3),v=pick([-1,1])*rand(.27,.36);tuft(u,.37-u*u/(2*R),v,rand(.05,.12))}
   for(let i=0;i<22;i++)poppy(-L+.4+i*(2*L-.8)/21,.36,.34,.09,i%3?'f3c84b':'fffdf2')});
  object([k,0,0,0,0,k,0,0,0,0,k,0,0,.37,0,1],()=>{
   const o={depth:.3,side:shade,back:true,gap:0,turf:['68b54e','3b7d31']};let q=-natural/2;
   const lift=u=>-(u*u*k)/(2*R);
   write('Я',q+first/2,I1/2+lift(q),-.15,I1,grass,o);q+=first+.14;
   const hx=q+heart/2;q+=heart+.22;
   word.forEach((w,i)=>{write('БАХМУТ'[i],q+w/2,H1/2+lift(q+w/2),-.14,H1,grass,{...o,depth:.27});q+=w+gap});
   const shape='M0 54C-16 34 -58 14 -58 -20C-58 -44 -40 -56 -24 -56C-12 -56 -4 -50 0 -40C4 -50 12 -56 24 -56C40 -56 58 -44 58 -20C58 14 16 34 0 54Z',e=.0082,line=traceRings(shape)[0];
   for(let i=0;i<line.length;i++){const a=line[i],b=line[(i+1)%line.length],p=(r,d)=>[hx+r[0]*e,.72-r[1]*e,d];quad(p(a,-.13),p(b,-.13),p(b,.13),p(a,.13),'a3202a')}
   for(const s of [0,PI])object(local(hx,.72,0,0,s),()=>icon(0,0,.13,e,a=>{a.fill('dd2f34',shape);a.put(0,-8,0,.92,()=>marks.trident(a,'3f8a35'))}));
   for(const s of [-1,1])rod([hx+s*.16,0,0],[hx+s*.16,.42,0],.028,'c22b30',5)
  })
 },turn));
 solid(x,z,span,1.04,1.5,turn)
}
