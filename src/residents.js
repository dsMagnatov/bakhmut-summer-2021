// Neighbours in the summer miniature. Each person has a local frame (+Y up,
// -Z forward), their own clock and one set of joints for both rendering paths.
// When the town is built in slices, people get dressed after it has opened, one
// at a time, so that nobody waits for them.
let unhurried=false;
const pageScript=typeof document!=='undefined'&&document.currentScript?.textContent||'';
const residents=(()=>{
 const waiting=[];let rested=0,needle=null;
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
 // Everyone wears something from the same wardrobe as the hero.
 const outfits={
   reader:{build:2,style:3,hair:'a9aaa8',beard:2,glasses:1,top:3,upper:'80adbd',legs:1,lower:'5a544c',boots:1,shoe:3},
   flowers:{build:0,style:8,hair:'643532',top:0,upper:'d8594c',legs:3,accent:'f4c9a8',lower:'335769',shoe:0,face:2},
   basket:{build:2,style:6,hair:'553834',top:5,upper:2,legs:3,lower:'337872',accent:'e9c676',boots:1,shoe:3},
   dog:{style:0,hair:'443634',hat:1,cap:'c9573f',top:1,upper:'efe6cb',accent:'3b7496',legs:2,lower:'a77d51',shoe:1},
   traveller:{style:1,hair:'583525',top:4,upper:'b9593c',accent:2,legs:0,lower:'38495b',carry:1,bag:'325461',shoe:0},
   coffee:{build:0,style:4,hair:'77442d',top:2,upper:'f3dfb1',accent:0,legs:3,lower:'9f5045',glasses:3,shoe:2},
   friendA:{style:6,hair:'b3a49a',top:3,upper:'8e6681',legs:3,lower:'384960',glasses:1,boots:1,shoe:3},
   friendB:{build:0,style:5,hair:'87462d',top:6,upper:'579488',accent:'f2d9b9',legs:1,lower:'705149',shoe:0},
   angler:{build:2,style:0,hair:'837164',beard:3,hat:2,cap:'cbb27a',top:6,upper:'929e69',accent:'cf9b59',legs:1,lower:'505846',boots:1,shoe:3}
 };
 const weave=softShadows?3:phone?2.5:2.1;
 function clothe(p,ready=tailored(p.spec,weave)){
   p.figure=ready;
   const body=person(p.figure,()=>p.joints,p);p.body=body;p.parts.push(body);dynamicBatches.push(body)
 }
 // Clothes are cut in a worker, away from the frames. Where a page may not have
 // one, the needle below sews a few stitches between two frames instead.
 let hand=null,asked=0;const sewing=new Map(),ready=[];
 function dismiss(){if(hand)hand.terminate();hand=false;waiting.push(...sewing.values());sewing.clear()}
 function workshop(){
   if(hand!==null)return hand;hand=false;
   try{
     const module=name=>pageScript.split('//@'+name+'\n')[1].split('\n//@')[0],code=['geometry','figure','sewing'].map(module).join('\n')+'\nsewingRoom(self)';
     const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'})),worker=new Worker(url);
     worker.onmessage=e=>{const p=sewing.get(e.data.id);sewing.delete(e.data.id);asked=0;if(p)ready.push([p,e.data.figure])};
     worker.onerror=e=>{e.preventDefault?.();dismiss()};hand=worker
   }catch(e){hand=false}
   return hand
 }
 // The closest one first, in case the walk has already begun.
 function clotheNext(){
   if(ready.length){const [p,figure]=ready.shift();clothe(p,figure);uploadFigure(p.body);return}
   // A worker that never answers is as good as none.
   if(asked&&Date.now()-asked>9000)dismiss();
   if(needle){
     // A few milliseconds a frame, but at least one piece.
     const start=Date.now();
     do{const r=needle.work.next();if(r.done){clothe(needle.p,r.value);needle=null;return}}while(Date.now()-start<3);
     return
   }
   if(!waiting.length||time<rested||sewing.size>1)return;
   waiting.sort((a,b)=>dot(b.n,player.n)-dot(a.n,player.n));
   // Nobody is dressed before the hero can see them over the horizon. The worker
   // has time to dress the first ones while the title is still on.
   const p=waiting[0],away=dot(p.n,player.n)<.79;if(p.scene&&(away||!mode&&!workshop())){rested=time+.2;return}
   waiting.shift();
   if(workshop()){const id=all.indexOf(p);sewing.set(id,p);asked=asked||Date.now();hand.postMessage({id,spec:p.spec,grain:weave});return}
   rested=time+.05;needle={p,work:tailoring(p.spec,weave)}
 }
 function makeModel(p){
   const bind=name=>{
     const b=finish(()=>p.joints[name]);b.owner=p;p.parts.push(b)
   };
   const look=p.look||outfits[p.role==='friend'?p.partner>0?'friendA':'friendB':p.role];
   p.spec={...plainHero,carry:2,skin:all.length%4,...look};
   p.shoulder=shouldersOf(p.spec);if(unhurried)waiting.push(p);else clothe(p);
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
   if(p.props){p.props(bind,p);return}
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
     if(p.hidden||dot(p.n,old)<.998)continue;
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
   const root=p.slide?combined(basis(p.n,p.forward,p.floor+(p.lift||0)),local(p.slide(),0,0)):basis(p.n,p.forward,p.floor+(p.lift||0));
   const world=combined(p.tip?combined(root,p.tip):root,frame(mul(X,k),mul(Y,k),mul(Z,k)));
   const part=(key,m)=>j[key]=combined(world,m);
   const prop=local;
   const grip={},feet=[];
   // A scene may bring its own stance: hips, feet, back, head and hands.
   const own=p.act?p.act({p,j,t,g,phase,step,breath,part}):null,back=own&&own.back||0;
   // A walk is upright, highest over the standing leg. A run is the other way
   // round: the body sinks over the foot and flies between two steps.
   const stride=p.stride||1.38,run=p.quick||0;
   let hip=own&&own.hip!==undefined?own.hip:p.seat?(seatHeight-p.floor)/k+.098:.976-((.032+.026*cos(2*phase-.5))*min(1.1,(stride/1.38)**2)*(1-run)+(.028-.034*cos(2*phase-2.4))*run)*g;
   for(const s of sides){
     const f=(phase/TAU+(s<0?.5:0))%1,contact=.557-.17*run,u=clamp((f-contact)/(1-contact));
     const roll=.126*(1-smooth(f/.13))-(.36+.5*run)*bell(f,contact-.157,contact+.062+.2*run,.142)+.126*smooth((f-.901)/.099);
     const pivot=p.path?max(0,s*sin(2*TAU*p.pivot)):0;
     const y=.092+.066*pivot+g*((.104+.17*run)*sin(PI*u)+max(.092*sin(roll),-.204*sin(roll)));
     const z=p.seat?-.518+s*.045:(f-.5*contact-smooth(u))*stride*g+s*.068*(1-g);
     const foot=[s*(p.seat?.149:.132)-s*.032*g,y,z];
     const x=s*.1+sway,hz=back-s*.012*step;
     if(own&&own.feet){const q=own.feet(s);feet.push({s,foot:q.slice(0,3),x,hz,roll:q[3]||0,free:true});continue}
     if(!p.seat){
      // The standing leg carries the body. A leg in the air gives way instead.
      const reach=sqrt(max(0,.891**2-(foot[0]-x)**2-(z-hz)**2));
      if(u>0){const soft=.05*smooth(u/.2)*smooth((1-u)/.2),d=hip-reach-y;foot[1]=max(y,hip-reach)+max(0,soft-abs(d))**2/(4*soft+1e-5)}else hip=min(hip,y+reach)
     }
     feet.push({s,foot,x,hz,roll})
   }
   part('hips',local(sway,hip,back,0,.11*step));
   for(const {s,foot,x,hz,roll,free} of feet){
     const socket=[x,hip,hz],knee=bend(socket,foot,own&&own.pole?own.pole(s):[s*.13,0,-1],.455,.437);
     part('thigh'+s,bone(socket,knee));part('calf'+s,bone(knee,foot));
     part('foot'+s,local(...foot,roll*(free?1:g),-s*.09))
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
   if(own){
     if(own.pitch!==undefined)pitch=own.pitch+.012*breath;
     if(own.twist!==undefined)twist=own.twist;
     if(own.look!==undefined)look=own.look;
     if(own.glance!==undefined)glance=own.glance+p.notice;
     Object.assign(grip,own.grip)
   }
   const torso=local(sway,h,back,pitch,twist,.014*breath-.031*sin(phase)*g);
   part('body',torso);
   part('head',combined(torso,local(0,tailor.size.head,-.012,look-.77*pitch,glance,.012*breath)));
   for(const s of sides){
     const shoulder=transform(torso,[s*p.shoulder,tailor.size.shoulder,.004]);
     const hand=eased(p,s,grip[s]||[s*(.291+.014*breath)+sway,h-.135+.066*g,.274*s*step-.075]);
     const elbow=bend(shoulder,hand,own&&own.fold?own.fold(s):[s*.53,-.98,.87],.315,.331);
     part('arm'+s,bone(shoulder,elbow));part('wrist'+s,bone(elbow,hand))
   }
   // The shared skeleton of the wardrobe under its own names.
   const big=p.crown||tailor.size.crown,grown=[big,0,0,0,0,big,0,0,0,0,big,0,0,0,0,1];
   j.waist=j.hips;j.chest=j.body;j.head=combined(j.head,grown);
   j.bag=combined(j.body,local(.075,.1,.172,-.08,.12,-.14));
   j.tail=combined(j.head,local(0,.2,.14,.05*sin(2*phase)*g+.03*breath,0,-.3*(p.glanced||0)+.07*step));
   p.glanced=glance;
   for(const s of sides){
     j['upper'+s]=j['arm'+s];j['fore'+s]=j['wrist'+s];j['shoe'+s]=j['foot'+s];
     j['hand'+s]=combined(j['wrist'+s],local(0,-tailor.size.fore,0,-.06))
   }
   if(own&&own.after)own.after(j,world);
   if(p.figure)p.figure.look[2]=1-.95*max(0,1-abs((t%4.13)-2.4)/.094);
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
   addPerson('basket',30.51,2.5,0,.876,'337872','825440','553834','bun',
     {path:[-6.38,1.04,4.46,3.68],stride:1.39,trim:'e9c676'});
   addPerson('dog',parkX,.24,0,.965,'3b7496','a77d51','443634','cap',
     {path:[-4.62,1.188,3.77,2.61],stride:1.54,trim:'ded3af',stripes:true});
   addPerson('traveller',...railPoint(stationX-2.25,1.54),1.985,.944,'b9593c','38495b','583525','crop');
   addPerson('coffee',flowerX+1.48,-26.84,2.54,.897,'f3dfb1','9f5045','77442d','bob',{trim:'c76a50'});
   addPerson('friend',yardX+4.6,8.58,0,.875,'8e6681','384960','b3a49a','bun',{seat:true,partner:1});
   addPerson('friend',yardX+5.6,8.58,0,.916,'579488','705149','87462d','bob',{seat:true,partner:-1,trim:'f2d9b9'});
   addPerson('angler',westBank-1.04,-5.083,-PI/2,.936,'929e69','505846','837164','cap',{trim:'cf9b59'})
 }
 // When somebody starts to speak or lets go of a thing, the hand gets a new goal
 // at once. The gap is kept and melts away, so the hand travels and never
 // leaps, while everything it carries stays exactly in it.
 function eased(p,s,goal){
   const all=p.hands||(p.hands={}),o=all[s],dt=o?p.t-o.t:9;
   if(!(dt>=0&&dt<.25)){all[s]={t:p.t,goal,gap:[0,0,0]};return goal}
   if(dt>0){
     const jump=sub(o.goal,goal),far=len(jump);
     if(far>.03+3.2*dt)o.gap=add(o.gap,jump);
     o.gap=mul(o.gap,Math.exp(-6.5*dt));o.goal=goal;o.t=p.t
   }
   return add(goal,o.gap)
 }
 function veils(p,eye,already){
   const c=mul(player.n,R+1.02+player.floor+player.jump),ray=sub(eye,c),v=sub(mul(p.n,R+1+p.floor+(p.lift||0)),c),f=dot(v,ray)/dot(ray,ray);
   if(f<.16||f>1.25)return false;
   return len(sub(v,mul(ray,f)))<(already?.62:.5)+.42*max(0,1-f)
 }
 function prepare(camera){
   // Only pose nearby groups. Clocks and path progress continue off camera.
   const seen=[];
   for(const p of all){
     const eye=sub(camera.eye,mul(p.n,R+1));p.away=len(eye);
     // From above the globe the people of the scenes are smaller than a pixel.
     const near=!p.hidden&&(camera.all||(p.scene?camera.walk>.35&&dot(player.n,p.n)>.81:camera.walk<.98||dot(player.n,p.n)>.59));
     const behind=dot(eye,camera.ez)>(p.role==='angler'?4:1.9);
     // Somebody behind the camera matters only while his shadow can be seen.
     p.active=near&&(!behind||p.away<5||camera.all);
     // Whoever stands between the camera and the hero steps out of the picture as
     // a whole. A person with a hole in the coat is no pretty sight.
     p.veiled=mode&&camera.walk>.9&&!camera.all&&veils(p,camera.eye,p.veiled);
     p.shown=near&&!!p.figure&&!behind&&!(camera.walk>.96&&p.away<1.05)&&!p.veiled;
     if(p.shown&&p.scene)seen.push(p)
   }
   const room=camera.all?1e9:typeof quality==='undefined'?15:quality.crowd||15;
   if(seen.length>room){seen.sort((a,b)=>a.away-b.away);for(const p of seen.slice(room))p.shown=p.active=false}
   for(const p of all)if(p.active)pose(p);
   retire()
 }
 // Too many figures on the card: the furthest ones go back to the wardrobe.
 function retire(){
   const dressed=all.filter(p=>p.scene&&p.figure);if(dressed.length<=28||softShadows)return;
   const p=dressed.sort((a,b)=>dot(a.n,player.n)-dot(b.n,player.n))[0];if(dot(p.n,player.n)>.45||!p.body.vao)return;
   gl.deleteVertexArray(p.body.vao);for(const b of p.body.store)gl.deleteBuffer(b);
   dynamicBatches.splice(dynamicBatches.indexOf(p.body),1);p.parts.splice(p.parts.indexOf(p.body),1);p.figure=p.body=null;waiting.push(p)
 }
 return {build,all,advance,prepare,pass,route,clotheNext,workshop,waiting,add:addPerson,bell,span}
})();
