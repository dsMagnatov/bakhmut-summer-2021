// Neighbours in the summer miniature. Each person has a local frame (+Y up,
// -Z forward), their own clock and one set of joints for both rendering paths.
const residents=(()=>{
 const {cut,support}=walker,all=[],sides=[-1,1];
 const dark='3c3030',linen='f9ebcc',leather='744734',rubber='464451',leaf='468053';
 const softShadows=typeof soft!=='undefined'&&soft;
 const bell=(t,a,b,r=.55)=>smooth((t-a)/r)*(1-smooth((t-b)/r));
 const point=m=>m.slice(12,15);

 // Align the local -Y axis of each limb to the two joint centres.
 function bone(a,b){
   const y=unit(sub(a,b)),x=onPlane(abs(y[0])>.97?Z:X,y);
   return frame(x,y,cross(x,y),a)
 }
 function bend(a,b,pole,upper,lower){
   const delta=sub(b,a),d=max(.001,len(delta)),dir=mul(delta,1/d);
   const along=clamp((upper*upper-lower*lower+d*d)/(2*d),0,upper);
   return add(add(a,dir,along),onPlane(pole,dir),sqrt(max(0,upper*upper-along*along)))
 }
 function addPerson(role,x,z,angle,scale,shirt,trousers,hair,style,extra={}){
   const person={role,x,z,angle,scale:scale*.96,shirt,trousers,hair,style,
     t:all.length*1.913,skin:['edaf83','da936c','e6a278','edb78f'][all.length%4],
     joints:{},parts:[],phase:0,weight:0,notice:0,clock:0,travel:0,...extra};
   all.push(person);
   if(person.path){
     const [end,speed,delay,initial]=person.path;
     person.distance=abs(end-z);person.duration=person.distance/speed+.6;
     person.half=person.duration+delay;person.clock=initial;
   }
   makeModel(person);locate(person);pose(person)
 }
 function makeModel(p){
   const {role,style,hair,skin,shirt,trousers,trim=linen}=p;
   const bind=name=>{
     const b=finish(()=>p.joints[name]);b.owner=p;p.parts.push(b)
   };
   const slim=['bun','bob','braid'].includes(style);
   const width=slim?.208:role==='reader'?.254:.235;
   p.shoulder=width;
   // The hem and shoulder line give each silhouette its own proportions.
   cut([[-.091,.172,.128],[.02,.205,.15],[.138,.174,.118]],trousers,8);bind('hips');
   cut([[-.012,.21,.155],[.061,.214,.157],[.187,slim?.166:.199,.137],
     [.38,width*.89,.155,-.013],[.487,width,.14],[.542,.92*width,.109],[.587,.087,.085]],shirt,10);
   cut([[.544,.077,.084],[.70,.07,.069,-.018]],skin,8);
   cyl(0,.569,0,.102,.035,trim,9,.088);
   if(p.stripes){
     for(let i=0;i<4;i++){
       const y=.221+i*.063,w=width*.88;
       cut([[y,w,.154,-.01],[y+.022,w+.004,.157,-.013]],trim,10)
     }
   }else{
     for(const s of sides){
       tri([s*.084,.586,-.061],[s*.144,.53,-.094],[s*.066,.45,-.153],trim);
       tri([s*.18,.023,.076],[s*.13,.193,.095],[s*.148,.044,.12],tint(shirt,.86))
     }
     for(let i=0;i<4;i++)orb(0,.18+.086*i,-.145-.024*sin(i*.53),.009,.009,.007,trim,5,3);
   }
   if(role==='traveller'){
     for(const s of sides){
       rod([.144*s,.533,.109],[.165*s,.54,-.087],.029,leather);
       rod([.165*s,.54,-.087],[.15*s,.264,-.123],.024,leather);
       rod([.15*s,.264,-.123],[.203*s,.117,.082],.021,leather)
     }
     box(0,.298,.205,.352,.42,.212,'325461');box(0,.203,.313,.29,.164,.09,'b57443')
   }
   bind('body');
   // Jaw, brows, ears, lips, bridge of the nose and hair are separate facets.
   cut([[0,.051,.059,-.061],[.041,.093,.101,-.024],[.124,.119,.124,-.005],
        [.215,.116,.12],[.267,.078,.081]],skin,10);
   for(const s of sides){
     orb(s*.114,.117,.001,.024,.038,.024,skin,6,3);
     rod([s*.024,.158,-.125],[s*.082,.153,-.093],.007,hair,5,.005);
     orb(s*.049,.13,-.119,.011,.012,.008,dark,6,3);
     tri([0,.14,-.13],[s*.022,.09,-.123],[0,.093,-.163],s===1?tint(skin,.81):tint(skin,1.04));
     if(slim)orb(s*.127,.083,0,.014,.017,.014,'e5b462',5,3)
   }
   rod([-.028,.057,-.124],[.031,.06,-.124],.005,slim?'a34d48':'914c43',5);
   cut([[.071,.096,.058,.065],[.171,.132,.103,.041],[.23,.118,.107,.02],[.268,.086,.088]],hair,10);
   cut([[.185,.122,.126],[.236,.133,.137,-.014],[.287,.09,.103,-.012,-.014],
        [.301,.042,.048,-.023,-.026]],hair,10);
   if(style==='cap'){
     cut([[.179,.141,.147],[.245,.131,.14],[.304,.081,.085]],trim,10);
     orb(0,.184,-.145,.139,.016,.104,trim,8,3)
   }else if(style==='bun'){
     orb(0,.227,.129,.091,.097,.089,hair,8,5);
     orb(-.073,.225,-.078,.072,.057,.068,hair,7,4)
   }else if(style==='bob'){
     for(const s of sides)orb(s*.106,.128,.03,.052,.156,.106,hair,7,5);
     orb(0,.115,.084,.144,.153,.073,hair,7,5)
   }else if(style==='braid'){
     for(let i=0;i<6;i++)orb(.016*sin(i*3),.198-i*.062,.152+i*.012,.054-i*.004,.059,.052-i*.003,i===5?trim:hair,6,4);
     orb(.046,.23,-.1,.088,.056,.064,hair,8,4)
   }else{
     orb(-.052,.244,-.084,.087,.054,.073,hair,7,4);
     if(style==='silver'){
       rod([-.041,.081,-.119],[.041,.081,-.119],.013,hair,6);
       for(const s of sides){
         for(let j=0;j<8;j++){
           const q=i=>[s*(.057+.043*cos(i*PI/4)),.123+.032*sin(i*PI/4),-.135+.012*cos(i*PI/4)];
           rod(q(j),q(j+1),.0045,ink,4,.0045,false)
         }
         rod([.104*s,.124,-.117],[.119*s,.126,0],.0045,ink,4)
       }
       rod([-.014,.122,-.146],[.014,.122,-.146],.005,ink,4)
     }
   }
   bind('head');
   for(const s of sides){
     cut([[-.493,.068,.065],[-.44,.081,.083],[-.19,.096,.112],[.006,.109,.124],[.049,.088,.089]],trousers,7);
     bind('thigh'+s);
     cut([[-.407,.066,.063],[-.226,.072,.081,.013],[-.115,.079,.085],[.031,.078,.08]],trousers,7);
     cyl(0,-.403,0,.061,.081,trim,7);
     bind('calf'+s);
     cut([[-.091,.076,.148,-.058],[-.059,.077,.151,-.058]],rubber,8);
     cut([[-.059,.077,.151,-.058],[-.019,.075,.148,-.06],[.039,.056,.078]],slim?linen:leather,8);
     bind('foot'+s);
     orb(0,0,0,.086,.078,.086,shirt,7,4);
     cyl(0,-.099,0,.079,.214,shirt,7,.091);cyl(0,-.202,0,.082,.034,trim,7);
     cyl(0,-.264,0,.052,.127,skin,7,.064);
     orb(0,-.313,0,.052,.054,.052,skin,6,4);
     bind('arm'+s);
     cut([[-.375,.026,.031,-.006],[-.326,.042,.049],[-.261,.034,.036],[-.105,.054,.054],[.017,.05,.051]],skin,7);
     rod([-.021*s,-.283,-.027],[-.023*s,-.337,-.057],.016,skin,5,.012);
     bind('wrist'+s)
   }
   props(p,bind);
   if(softShadows&&!p.seat){
     for(let i=0;i<12;i++){
       const a=j=>[.075+.32*cos(j*PI/6),.012,.259*sin(j*PI/6)];
       tri([.075,.012,0],a(i),a(i+1),'858884')
     }
     bind('base')
   }
 }
 function props(p,bind){
   switch(p.role){
     case 'reader':
       // A folded broadsheet, ink columns and a two-colour masthead.
       for(const s of sides)object(local(0,0,0,0,-.26*s),()=>{
         const x=s*.144;
         panel(x,.062,0,.29,.392,'f5edd3');
         for(const face of [-1,1]){
           const z=.002*face;
           panel(x,.209,z,.255,.048,s>0?'b45641':'42798c');
           for(let i=0;i<2;i++)for(let j=0;j<10;j++){
             if(i===0&&j<4)continue;
             panel(x+(i-.5)*.128,.147-j*.026,z,.104-.013*(j%3),.009,'88867e')
           }
           panel(x-.064,.104,z,.11,.097,'8da5a0')
         }
       });
       bind('prop');break;
     case 'flowers':
       for(let i=0;i<7;i++){
         const x=.154*sin(2.4*i),z=.129*cos(2.4*i),y=.44+.043*sin(3.56*i);
         rod([-.025,-.209,.04],[x,y,z],.01,leaf,5);
         tri([0,.11,0],[1.53*x,.44,1.39*z],[x-.07,.266,z],i%2?'527a47':'779a52');
         const petal=['f89172','fbdec2','d65056','ffc557'][i%4];
         for(let j=0;j<5;j++)orb(x+.044*cos(j*TAU/5),y,z+.044*sin(j*TAU/5),.048,.058,.043,petal,6,3);
         orb(x,y+.046,z,.032,.034,.032,gold,6,3)
       }
       cyl(0,.093,0,.034,.32,'cf9469',8,.169);
       cyl(0,0,0,.075,.034,'d94d49',8);
       bind('prop');break;
     case 'basket':
       cut([[-.474,.175,.115],[-.441,.205,.141],[-.176,.237,.156]],'bd7a3f',10);
       for(let k=0;k<6;k++){
         const y=-.42+.04*k;
         cut([[y,.213+.005*k,.147+.003*k],[y+.012,.214+.005*k,.148+.003*k]],'edb363',10)
       }
       for(const s of sides){
         rod([s*.189,-.198,0],[s*.066,0,0],.016,leather);
         for(let j=-1;j<=1;j++)orb(j*.117,-.163,.057*s,.063,.064,.062,s<0?'d84f37':'89a947',6,4)
       }
       rod([-.066,0,0],[.066,0,0],.017,leather);
       rod([.127,-.212,.011],[.199,.13,.014],.046,'f4c575',7,.039);
       bind('prop');break;
     case 'coffee':
       cyl(0,0,0,.044,.142,'db8754',9,.061);
       cyl(0,.074,0,.066,.019,linen,9);
       cyl(0,-.012,0,.054,.039,'52645a',9,.058);bind('prop');break;
     case 'traveller':
       box(0,0,0,.089,.173,.015,'303946');panel(0,0,.009,.077,.154,'91b8c0');
       bind('prop');
       box(0,.357,0,.398,.572,.277,'457583');
       for(let i=-2;i<=2;i++)box(i*.074,.36,.138,.026,.44,.038,'5c92a0');
       for(const s of sides){
         rod([s*.145,.069,-.144],[s*.145,.069,.144],.061,rubber,8);
         cyl(s*.091,.784,0,.014,.304,'b7b9bd',5)
       }
       box(0,.932,0,.249,.038,.038,rubber);
       box(.089,.743,.025,.093,.138,.018,'fff1b4');bind('case');break;
     case 'angler':
       rod([0,0,.336],[0,0,-2.94],.023,'704739',6,.008);
       rod([0,.004,.316],[0,.004,.019],.033,ink,6);
       rod([0,0,-.06],[0,-.111,-.06],.012,iron,5);
       rod([-.046,-.111,-.06],[.046,-.111,-.06],.045,'ba913f',8);
       bind('prop');
       rod(O,[0,-1,0],.004,'c5c7b9',3,.004,false);bind('line');
       cyl(0,0,0,.031,.124,'e75735',6,.021);bind('float');break;
     case 'dog':
       dogModel(bind);break
   }
 }
 function dogModel(bind){
   const fur='aa5b33',tan='d99047',cream='fff0ca';
   orb(0,0,0,.153,.174,.317,tan,8,5);
   orb(0,.043,-.173,.157,.184,.154,cream,8,4);
   rod([0,.016,-.139],[0,.193,-.218],.129,fur,8,.109);
   rod([0,.111,-.182],[0,.163,-.211],.129,'bc4132',8);
   bind('dogBody');
   orb(0,0,0,.136,.134,.148,tan,8,5);
   orb(0,-.042,-.111,.094,.079,.112,cream,8,4);
   orb(0,-.011,-.211,.04,.029,.03,dark,6,4);
   for(const s of sides){
     orb(s*.072,.028,-.12,.019,.022,.015,dark,6,4);
     rod([s*.097,.072,.009],[s*.124,.216,.041],.072,fur,5,.013);
     tri([s*.066,.102,-.037],[s*.144,.1,-.027],[s*.123,.207,.024],'efac81')
   }
   bind('dogHead');
   rod(O,[0,.087,.198],.048,fur,6,.058);rod([0,.087,.198],[0,.183,.226],.059,cream,6,.017);
   bind('tail');
   for(let i=0;i<4;i++){
     rod(O,[0,-.196,0],.065,tan,6,.043);
     rod([0,-.18,0],[0,-.304,0],.044,cream,6,.034);
     orb(0,-.305,-.026,.051,.044,.079,cream,6,3);bind('paw'+i)
   }
   for(let i=0;i<3;i++){
     rod(O,[0,-1,0],.012,'a5342e',5,.012,false);bind('lead'+i)
   }
 }
 // Time at each stop includes the turn. Integrating a trapezoid avoids a
 // discontinuity in velocity or foot phase when starting the return trip.
 function route(p,t){
   const time=t%(2*p.half),back=time>=p.half,leg=time%p.half;
   const d=p.duration,r=.6,u=min(d,leg);
   const edge=min(u,d-u),area=edge<r?edge*edge/(2*r):edge-r/2;
   const along=(u<d/2?area:d-r-area)*p.path[1];
   const turn=smooth((leg-d-.56)/1.33);
   return {z:p.z+(back?along-p.distance:-along),yaw:PI*(+back+turn),
     pace:clamp(edge/r),travel:back?p.distance+along:along,still:max(0,leg-d)}
 }
 function locate(p){
   const q=p.path?route(p,p.clock):null;
   const z=q?q.z:p.z;
   p.n=normal(p.x,z);
   p.yaw=q?q.yaw:p.angle;
   p.rest=q?q.still:0;
   p.forward=rot(onPlane(mul(Z,-1),p.n),p.n,p.yaw);
   if(p.path){
     p.phase=TAU*q.travel/(p.scale*p.stride);p.travel=q.travel;
     p.pace=q.pace;
     p.pivot=clamp((p.rest-.56)/1.33);
     if(p.role==='dog'){
       const root=basis(p.n,p.forward);
       const target=unit(transform(root,[.808+.06*sin(1.43*p.t),0,-.527-.084*sin(1.12*p.t)]));
       // The dog can pass on the inside of a turn if a foot is in the way.
       const toDog=sub(target,player.n),d=len(toDog)*R;
       p.pet=mode&&d<.56?unit(add(player.n,onPlane(toDog,player.n),.56/R)):target
     }
   }
   p.floor=support(p.n);
   if(p.role==='traveller')p.suitcase=unit(transform(basis(p.n,p.forward),[.445*p.scale,0,0]))
 }
 function advance(dt){
   for(const p of all){
     p.t+=dt;
     const delta=sub(player.n,p.n),distance=len(delta)*R;
     if(p.path){
       const forward=dot(delta,p.forward)*R,side=dot(delta,cross(p.forward,p.n))*R;
       const near=mode&&forward>0&&abs(side)<.79&&distance<1.55;
       const petDist=p.pet&&mode?len(sub(player.n,p.pet))*R:10;
       const petAhead=p.pet&&dot(sub(player.n,p.pet),p.forward)>0;
       // Yield before entering the player's personal space. An actor who
       // already stopped at a destination can still turn away.
       const walkRate=near&&!p.rest?smooth((distance-.87)/.68):1;
       const rate=petAhead&&!p.rest?min(walkRate,smooth((petDist-.69)/.61)):walkRate;
       p.clock=(p.clock+dt*rate)%(2*p.half);
       locate(p);
       p.weight+=(p.pace*rate-p.weight)*(1-Math.exp(-dt*15))
     }
     const canLook=mode&&distance<3.62&&dot(delta,p.forward)>0&&!p.seat;
     const turn=canLook?atan2(-dot(delta,cross(p.forward,p.n)),dot(delta,p.forward)):0;
     p.notice+=(clamp(turn,-.69,.69)*smooth((3.62-distance)/1.5)-p.notice)*(1-Math.exp(-dt*5))
   }
 }
 // Keep the component of the player's step along the pedestrian. Avoid
 // moving the player on arrival and do not alter the static collision map.
 function slide(old,next,centre,radius){
   const delta=sub(old,centre),d=len(delta);
   if(len(sub(next,centre))>=min(radius/R,d))return next;
   const axis=onPlane(delta,old);
   return unit(add(next,axis,-min(0,dot(sub(next,old),axis))))
 }
 function pass(old,next){
   for(const p of all){
     if(dot(p.n,old)<.998)continue;
     next=slide(old,next,p.n,p.seat?.85:.64);
     if(p.suitcase)next=slide(old,next,p.suitcase,.515);
     if(p.pet)next=slide(old,next,p.pet,.485)
   }
   return next
 }
 // A grip is the end effector, not a decoration glued to an animated sleeve.
 // The elbows bend out of the chest and the knees bend towards the toes.
 function pose(p){
   const {joints:j,t,role,scale:k,phase,weight:g}=p;
   const breath=sin(2.12*t),sway=.022*sin(phase)*g,step=cos(phase)*g;
   const root=basis(p.n,p.forward,p.floor);
   const world=combined(root,frame(mul(X,k),mul(Y,k),mul(Z,k)));
   const part=(key,m)=>j[key]=combined(world,m);
   const prop=local;
   const grip={},feet=[];
   let hip=p.seat?(seatHeight-p.floor)/k+.098:.975-(.039+.023*cos(2*phase-.61))*g;
   const stride=p.stride||1.38;
   for(const s of sides){
     const f=(phase/TAU+(s<0?.5:0))%1,contact=.557,u=clamp((f-contact)/(1-contact));
     const roll=.126*(1-smooth(f/.13))-.36*bell(f,.4,.619,.142)+.126*smooth((f-.901)/.099);
     const pivot=p.path?max(0,s*sin(2*TAU*p.pivot)):0;
     const y=.092+.066*pivot+g*(.104*sin(PI*u)+max(.092*sin(roll),-.204*sin(roll)));
     const z=p.seat?-.518+s*.045:(f-.5*contact-smooth(u))*stride*g+s*.068*(1-g);
     const foot=[s*(p.seat?.149:.132)-s*.032*g,y,z];
     const x=s*.105+sway,hz=-s*.012*step;
     if(!p.seat)hip=min(hip,y+sqrt(max(0,.891**2-(foot[0]-x)**2-(z-hz)**2)));
     feet.push({s,foot,x,hz,roll})
   }
   part('hips',local(sway,hip,0,0,.11*step));
   for(const {s,foot,x,hz,roll} of feet){
     const socket=[x,hip,hz],knee=bend(socket,foot,[s*.13,0,-1],.455,.437);
     part('thigh'+s,bone(socket,knee));part('calf'+s,bone(knee,foot));
     part('foot'+s,local(...foot,roll*g,-s*.09))
   }
   if(softShadows&&!p.seat)j.base=root;
   let pitch=-.05-.045*g+.012*breath,twist=-.115*step,glance=.142*sin(.95*t)+p.notice,look=-.032;
   const h=hip+.035+.006*breath;
   if(role==='reader'){
     const rest=bell(t%13.41,7.2,9.95,.8);
     pitch=-.17+.105*rest;look=-.396+.553*rest;glance=.092*sin(t*2.74)+.42*rest;
     const page=prop(0,h+.318-.092*rest,-.507+.041*rest,-.43-.56*rest+.02*breath);
     part('prop',page);
     for(const s of sides)grip[s]=transform(page,[s*.233,-.02,.059])
   }else if(role==='friend'){
     const turn=p.partner,cycle=(time+(turn>0?0:4.96))%9.92;
     const talk=bell(cycle,0,3.07,.64),nod=bell(cycle,5.17,6.52,.42);
     const gesture=talk*(.86+.14*cos(4.7*cycle));
     pitch=-.138-.074*talk;twist=-turn*(.301+.133*talk);
     glance=-turn*(.71+.07*breath);look=-.033+.089*nod*sin(8*cycle);
     grip[turn]=[turn*(.167+.165*gesture),h+.061+.359*gesture,-.338-.106*gesture];
     grip[-turn]=[-turn*.176,h+.061,-.328]
   }else if(role==='flowers'){
     const smell=bell(p.rest,.15,1.5,.55);
     const bouquet=prop(.212-.179*smell,h+.263+.038*step,-.381-.018*g,.346-.081*smell,0,-.32*(1-smell));
     part('prop',bouquet);grip[1]=point(bouquet);look-=.26*smell;glance-=.25*smell;
     grip[-1]=[.002,h+.139,-.284]
   }else if(role==='basket'){
     const m=prop(.393,h-.081+.012*step,-.065+.105*step,.084*step,0,-.047);
     part('prop',m);grip[1]=point(m);glance+=.55*bell(p.rest,0,2.3);look-=.317*bell(p.rest,0,2.5)
   }else if(role==='coffee'){
     const sip=bell(t%10.93,2.18,3.84,.85);
     const cup=prop(.171-.141*sip,h+.316+.345*sip,-.343+.101*sip,.765*sip);
     part('prop',cup);grip[1]=transform(cup,[.046,0,0]);look+=.128*sip;glance*=1-sip;
   }else if(role==='traveller'){
     const check=bell(t%11.9,.6,6.3,.77);
     const phone=prop(-.282+.158*check,h-.095+.432*check,-.163-.266*check,-.83+.424*check,-.13);
     part('prop',phone);grip[-1]=transform(phone,[-.028,-.049,0]);
     part('case',local(.445,.001,.003));grip[1]=[.417,.931,.002];
     look=.23-.835*check;glance=.252*check-.461*(1-check);
   }else if(role==='angler'){
     const tug=bell(t%12.7,7.2,8.35,.46);
     const rod=prop(.021,h+.285+.089*tug,-.431,.263+.359*tug+.015*breath);
     part('prop',rod);grip[1]=transform(rod,[.041,0,.124]);grip[-1]=transform(rod,[-.052,0,-.03]);
     const start=transform(j.prop,[0,0,-2.94]),end=unit(transform(world,[0,0,-3.48]));
     const bob=mul(end,R+.066+.022*sin(4*t)+.052*tug);
     j.line=span(start,bob);j.float=basis(end,p.forward,len(bob)-R);
     look=-.251+.202*tug;glance*=.26
   }else if(role==='dog'){
     const check=bell(t%6.2,1.2,3.15);
     grip[1]=[.39,h+.053,-.292+.057*step];look-=.484*check;glance-=.644*check;
     dogPose(p,transform(world,grip[1]))
   }
   const torso=local(sway,h,0,pitch,twist,.014*breath-.031*sin(phase)*g);
   part('body',torso);
   part('head',combined(torso,local(0,.623,-.024,look-.77*pitch,glance,.012*breath)));
   for(const s of sides){
     const shoulder=transform(torso,[s*p.shoulder,.485,.006]);
     const hand=grip[s]||[s*(.291+.014*breath)+sway,h-.135+.066*g,.274*s*step-.075];
     const elbow=bend(shoulder,hand,[s*.53,-.98,.87],.315,.331);
     part('arm'+s,bone(shoulder,elbow));part('wrist'+s,bone(elbow,hand))
   }
 }
 // The lead and fishing line are the only pieces whose length varies.
 function span(a,b){
   const m=bone(a,b);m.splice(4,3,...sub(a,b));return m
 }
 function dogPose(p,hand){
   const j=p.joints,t=p.t;
   const turning=sin(PI*p.pivot);
   const g=max(p.weight,turning),f=2*p.phase+4*TAU*p.pivot;
   const sniff=bell(p.rest,.08,1.51,.46);
   const n=p.pet;
   const ground=basis(n,p.forward,support(n));
   const body=combined(ground,local(0,.352+.022*g*sin(2*f),0,-.096*sniff,.104*sin(f)*g));
   j.dogBody=body;
   j.dogHead=combined(body,local(0,.211-.179*sniff,-.233-.091*sniff,
     -.058-.921*sniff+.09*g*cos(2*f),.331*sin(2*t),.097*cos(2.22*t)));
   j.tail=combined(body,local(0,.047,.248,.078*cos(7*t),.686*sin(8.74*t)));
   for(let i=0;i<4;i++){
     const a=f+(i===1||i===2?PI:0),dz=i<2?-.178:.179;
     j['paw'+i]=combined(ground,local(i%2?.096:-.096,.349+.026*g*max(0,sin(a)),dz,.404*g*cos(a)))
   }
   const collar=transform(body,[0,.156,-.189]);
   const at=u=>add(lerp(hand,collar,u),n,-.41*u*(1-u));
   for(let i=0;i<3;i++)j['lead'+i]=span(at(i/3),at((i+1)/3))
 }
 function build(){
   // Seat positions share the same centres and forward directions as bench().
   addPerson('reader',-5.62,5.65,-PI/2,.941,'80adbd','5a544c','c6b8a1','silver',{seat:true,trim:'fff6de'});
   // Walk from the southern edge toward the palace, just west of the fountain.
   addPerson('flowers',-3.65,8.02,0,.872,'d8594c','335769','643532','braid',
     {path:[.67,1.14,3.51,1.67],stride:1.421});
   addPerson('basket',30.51,5.44,0,.876,'337872','825440','553834','bun',
     {path:[-6.38,1.04,4.46,3.68],stride:1.39,trim:'e9c676'});
   addPerson('dog',parkX-.41,.24,0,.965,'3b7496','a77d51','443634','cap',
     {path:[-4.62,1.188,3.77,2.61],stride:1.54,trim:'ded3af',stripes:true});
   addPerson('traveller',...railPoint(stationX-2.25,1.54),1.985,.944,'b9593c','38495b','583525','crop');
   addPerson('coffee',flowerX+1.48,-26.84,2.54,.897,'f3dfb1','9f5045','77442d','bob',{trim:'c76a50'});
   addPerson('friend',yardX+5.08,8.58,0,.875,'8e6681','384960','b3a49a','bun',{seat:true,partner:1});
   addPerson('friend',yardX+6.08,8.58,0,.916,'579488','705149','87462d','bob',{seat:true,partner:-1,trim:'f2d9b9'});
   addPerson('angler',westBank-1.04,-5.083,-PI/2,.936,'929e69','505846','837164','cap',{trim:'cf9b59'})
 }
 function prepare(camera){
   // Only pose nearby groups. Clocks and path progress continue off camera.
   for(const p of all){
     const eye=sub(camera.eye,mul(p.n,R+1));
     p.active=camera.walk<.98||dot(player.n,p.n)>.59;
     const behind=dot(eye,camera.ez)>(p.role==='angler'?4:1.9);
     p.shown=p.active&&!behind&&!(camera.walk>.96&&len(eye)<1.05);
     if(p.active)pose(p)
   }
 }
 return {build,all,advance,prepare,pass,route}
})();
