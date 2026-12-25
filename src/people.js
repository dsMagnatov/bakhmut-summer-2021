const spawnCoords=[-2,9.12],spawn=normal(...spawnCoords);
const player={n:spawn,forward:onPlane(mul(Z,-1),spawn),dir:onPlane(mul(Z,-1),spawn),gait:0,step:0,jump:0,vy:0,floor:0};
let time=0,avatar=I;
const heroScale=.917;
const heroSize=frame(mul(X,heroScale),mul(Y,heroScale),mul(Z,heroScale));
// The walker's local frame has +Y up, +X to his right and -Z ahead.
// The scene and shadow passes sample the same joint transforms.
const walker=(()=>{
 const joints={},sides=[-1,1],thigh=.455,shin=.437,ankle=.092;
 const skin='e8a278',warm='c9815d',hair='37292d',lightHair='513637',denim='334b64',seam='60788a';
 const cloth='ffb72c',fold='db7e28',sunlit='ffcf56',strap='49393b',canvas='c84532',cream='fff4dc';
 const parts=[];
 const bind=name=>parts.push(finish(()=>joints[name]));
 // Tailored sections, bottom to top. A ring contains height, half-width,
 // depth and optional fore/aft and lateral offsets.
 function cut(rows,c,n=10){
   let last;
   for(const [y,w,d,z=0,x=0] of rows){
     const ring=[];
     for(let i=0;i<n;i++){
       const a=TAU*i/n;
       ring.push([x+w*sin(a),y,z-d*cos(a)])
     }
     for(let i=0;i<n;i++){
       const k=(i+1)%n;
       if(last)quad(last[i],last[k],ring[k],ring[i],c);
       else tri([x,y,z],ring[k],ring[i],c)
     }
     last=ring
   }
   for(let i=2;i<n;i++)tri(last[0],last[i-1],last[i],c)
 }
 function ribbon(path,w,c){
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i];
     quad(add(a,X,-w),add(a,X,w),add(b,X,w),add(b,X,-w),c)
   }
 }
 function face(){
   // Broad temples, defined jaw, short beard, a side part and a nape taper.
   cut([[.007,.055,.055,-.061],[.038,.092,.096,-.027],[.12,.121,.124,-.009],
     [.187,.125,.125],[.25,.098,.105],[.274,.046,.051]],skin,12);
   cut([[.002,.054,.049,-.072],[.021,.081,.076,-.051],[.053,.102,.102,-.024],
     [.068,.104,.109,-.014]],'805047',12);
   for(const s of sides){
     orb(s*.117,.115,.002,.026,.041,.027,skin,7,4);
     orb(s*.131,.116,.001,.013,.022,.016,warm,6,3);
     tri([s*.117,.148,-.037],[s*.101,.037,-.05],[s*.093,.062,-.084],'694239');
     rod([s*.019,.158,-.132],[s*.077,.16,-.106],.009,hair,5,.006);
     rod([s*.077,.16,-.106],[s*.092,.152,-.09],.006,hair,5,.002);
     orb(s*.107,.184,-.042,.022,.062,.046,hair,7,4)
   }
   const tip=[0,.095,-.166];
   for(const s of sides){
     tri([0,.148,-.131],[s*.023,.091,-.128],tip,s===1?warm:'f7b688');
     tri([0,.082,-.132],[s*.023,.091,-.128],tip,'b66b50')
   }
   orb(0,.062,-.125,.041,.012,.006,warm,8,4);
   rod([-.03,.065,-.132],[.023,.063,-.134],.0038,'743e35',5);
   rod([.023,.063,-.134],[.036,.068,-.129],.0034,'743e35',5,.001);
   cut([[.056,.072,.051,.065],[.106,.119,.082,.054],[.192,.132,.108,.034],
        [.251,.115,.104,.016],[.284,.07,.067]],hair,12);
   cut([[.195,.119,.12,-.004],[.234,.136,.14,-.017],[.287,.108,.115,-.025,-.014],
        [.31,.048,.066,-.036,-.036]],hair,12);
   object(local(-.037,.247,-.094,.24,0,.34),()=>{
     orb(0,0,0,.113,.066,.075,hair,9,5);
     tri([-.091,.034,-.039],[.042,.066,-.018],[.078,.04,-.043],lightHair);
     tri([-.099,.005,-.04],[-.058,-.097,-.032],[-.028,-.01,-.074],hair)
   });
   for(let i=-1;i<=1;i++){
     const x=.05*i;
     tri([x-.023,.247,.102],[x+.005,.29,.025],[x+.049,.256,.072],lightHair)
   }
   bind('head');
   for(const s of sides){
     object(local(.049*s,.131,-.121,0,-s*.38),()=>{
       orb(0,0,0,.011,.015,.005,'352c32',6,4);
       rod([-.016,.009,0],[.016,.009,0],.003,hair,5)
     })
   }
   bind('eyes')
 }
 function shirt(){
   cut([[-.074,.165,.131,.009],[.009,.202,.154,.007],[.122,.179,.131]],denim);
   bind('waist');
   cut([[-.014,.196,.15],[.07,.207,.145],[.17,.183,.131],[.34,.211,.145,-.01],
        [.46,.245,.146,-.008],[.54,.234,.121],[.583,.093,.097]],cloth,12);
   // An open camp collar with a cream undershirt and turned-back edges.
   const front=[[.004,.049,-.152],[.17,.05,-.134],[.34,.049,-.159],[.46,.064,-.158],[.55,.092,-.12]];
   for(const s of sides){
     for(let i=1;i<front.length;i++){
       const [a,b,c]=front[i-1],[d,e,f]=front[i];
       quad([0,a,c],[s*b,a,c+.009],[s*e,d,f+.009],[0,d,f],cream);
       quad([s*b,a,c+.007],[s*(b+.021),a,c+.01],[s*(e+.021),d,f+.01],[s*e,d,f+.007],sunlit)
     }
     quad([s*.095,.574,-.081],[s*.178,.525,-.095],[s*.13,.429,-.146],[s*.052,.484,-.161],fold);
     tri([s*.095,.58,-.081],[s*.13,.446,-.147],[s*.055,.488,-.164],sunlit);
     tri([s*.173,.104,.069],[s*.087,.168,.124],[s*.154,.087,.094],fold);
     tri([s*.194,.326,.042],[s*.173,.483,.096],[s*.146,.456,.108],sunlit)
   }
   cut([[.566,.082,.084],[.61,.076,.074],[.711,.07,.067,-.016]],skin,10);
   cut([[.552,.113,.102],[.589,.12,.106],[.611,.095,.095]],fold,10);
   cut([[.597,.112,.102],[.614,.099,.096]],sunlit,10);
   // Shallow back yoke and a small box pleat.
   for(const side of sides){
     quad([0,.426,.141],[side*.108,.448,.124],[side*.104,.467,.12],[0,.442,.142],'e58c26');
     tri([0,.427,.141],[side*.015,.431,.141],[0,.346,.144],sunlit)
   }
   // Canvas webbing from the left shoulder around the right flank.
   ribbon([[-.162,.469,.115],[-.102,.398,.141],[.011,.265,.151],[.14,.134,.124],[.201,.071,.063]],.041,strap);
   ribbon([[-.162,.469,.115],[-.181,.557,.076],[-.178,.575,0],[-.17,.55,-.084],
     [-.117,.467,-.149],[.012,.315,-.176],[.132,.174,-.128],[.194,.101,-.073],[.201,.071,.063]],.037,strap);
   object(local(-.089,.433,-.161,.035,0,-.71),()=>{
     box(0,0,0,.066,.055,.012,'e4b274');panel(0,0,-.008,.047,.035,strap)
   });
   bind('chest');
   // The satchel is attached to the lower back, with its own spring and tilt.
   cut([[-.121,.154,.055],[-.098,.202,.078],[.079,.205,.069],[.119,.166,.05]],'99332c',12);
   box(0,-.027,.057,.356,.162,.064,canvas);
   box(0,.054,.069,.368,.111,.066,'f2653e');
   box(0,.003,.103,.35,.013,.008,'ff9560');
   for(const s of sides){
     box(.123*s,-.028,.106,.028,.095,.012,'743f33');
     box(.123*s,-.016,.114,.041,.026,.009,'ffbf57')
   }
   // A stitched blue and yellow tag, immediately visible from behind.
   panel(.005,.062,.104,.099,.028,'2688c0');panel(.005,.034,.104,.099,.028,'ffcc38');
   bind('bag')
 }
 function legs(s){
   cut([[-thigh-.048,.065,.061],[-thigh,.083,.09],[-.303,.089,.095,-.006],
        [-.12,.102,.13],[.002,.104,.129],[.061,.082,.091]],denim,8);
   tri([s*.102,-.104,0],[s*.088,-.304,.019],[s*.088,-.297,-.017],'435e76');
   bind('thigh'+s);
   cut([[-shin+.057,.066,.067],[-.31,.068,.072,.009],[-.173,.078,.086,.014],
        [-.072,.076,.084],[0,.082,.088],[.048,.069,.063]],denim,8);
   tri([s*.067,-.063,.043],[0,-.089,.102],[-s*.049,-.042,.061],'233954');
   cyl(0,-shin+.027,0,.057,.112,cream,8);
   cyl(0,-shin+.078,0,.077,.051,seam,8,.075);
   bind('calf'+s);
   cut([[-ankle,.071,.142,-.061],[-.076,.079,.154,-.061],[-.05,.079,.154,-.061]],'ebdac1');
   cut([[-.056,.079,.153,-.06],[-.019,.078,.147,-.058],[.006,.071,.11,-.031],[.042,.06,.078,.003]],cream);
   box(0,.002,.076,.083,.036,.012,canvas);
   for(const side of sides){
     quad([side*.072,-.04,-.1],[side*.078,-.018,-.059],[side*.068,.014,-.018],[side*.074,-.03,-.057],canvas)
   }
   for(let j=0;j<3;j++)box(0,.017-.012*j,-.075-.028*j,.066,.009,.016,'c8bfae');
   bind('shoe'+s)
 }
 function arms(s){
   orb(0,0,0,.089,.084,.096,cloth,8,5);
   rod([0,.007,0],[0,-.223,0],.09,cloth,9,.079);
   cyl(0,-.206,0,.089,.055,sunlit,9,.088);
   cyl(0,-.232,0,.084,.012,fold,9);
   rod([0,-.211,0],[0,-.32,0],.066,skin,8,.051);
   orb(0,-.317,0,.053,.056,.055,skin,7,4);
   bind('upper'+s);
   cut([[-.268,.039,.036],[-.145,.046,.047],[-.066,.057,.059],[0,.051,.052],[.025,.047,.048]],skin,8);
   if(s<0){
     cyl(0,-.239,0,.045,.04,strap,8);
     rod([-.039,-.239,0],[-.054,-.239,0],.033,'cfa36e',10);
     rod([-.054,-.239,0],[-.058,-.239,0],.026,ink,10)
   }
   bind('fore'+s);
   cut([[-.143,.019,.035,-.016],[-.106,.038,.053,-.008],[-.045,.039,.054],[.015,.032,.035]],skin,8);
   rod([-s*.02,-.031,-.03],[-s*.025,-.087,-.056],.019,skin,6,.014);
   bind('hand'+s)
 }
 // Index only low, nearly level surfaces before the city mesh goes to the GPU.
 // Queries stay local in 3D, including at both poles and the longitude seam.
 const ground=new Map();
 const key=(x,y,z)=>floor(x)*16384+floor(y)*128+floor(z);
 function indexGround(){
   for(const {data:a} of staticBatches)for(let i=0;i<a.length;i+=18){
     const x=a[i],y=a[i+1],z=a[i+2],r=x*x+y*y+z*z;
     if(r<(R+.01)**2||r>(R+.225)**2)continue;
     const u=a[i+6],v=a[i+7],w=a[i+8],l=a[i+12],m=a[i+13],n=a[i+14];
     if(abs(u*u+v*v+w*w-r)>1.7||abs(l*l+m*m+n*n-r)>1.7)continue;
     const A=[x,y,z],B=[u,v,w],C=[l,m,n],e=sub(B,A),f=sub(C,A),normal=cross(e,f);
     const area=dot(normal,normal);
     if(area<.00032||abs(dot(normal,A))<39*sqrt(area))continue;
     const entry=[A,mul(cross(f,normal),1/area),mul(cross(normal,e),1/area),sqrt(r)-R];
     for(let i=floor(min(x,u,l)-.25);i<=max(x,u,l)+.25;i++)
      for(let b=floor(min(y,v,m)-.25);b<=max(y,v,m)+.25;b++)
       for(let c=floor(min(z,w,n)-.25);c<=max(z,w,n)+.25;c++){
         const id=key(i,b,c);
         if(!ground.has(id))ground.set(id,[]);
         ground.get(id).push(entry)
       }
   }
 }
 function support(n){
   const p=mul(n,R);
   let height=0;
   for(const [a,e,f,h] of ground.get(key(...p))||[]){
     if(h<=height)continue;
     const v=sub(mul(n,R+h),a),u=dot(e,v),w=dot(f,v);
     if(u>=-.005&&w>=-.005&&u+w<=1.005)height=h
   }
   const x=R*atan2(n[0],n[1]),z=R*Math.asin(n[2]);
   return max(height,hillAt(x,z),railDeck(x,z))
 }
 // Pause to notice a familiar skyline or check the time between walks.
 const sights=[surface(-7.9,-7.05,9.5),surface(parkX,-10.85,8),
   surface(...railPoint(stationX,-2.44),6.46),surface(stationX+8,-27,10.6)];
 let floorY,run,turn,air,landing,rest,launch,pace,watch,look,up;
 function attention(dt){
   const p=player,t=rest%24;
   const cue=(a,b,c,d)=>smooth((t-a)/b)*(1-smooth((t-c)/d));
   const glance=cue(1.83,.68,4.35,.73);
   let yaw=.49,rise=.05;
   if(glance>0){
     for(const target of sights){
       const v=sub(target,mul(p.n,R+floorY+1.8*heroScale)),z=dot(v,p.dir);
       const x=dot(v,cross(p.dir,p.n));
       if(z<1||z>22||abs(x)>z*1.08)continue;
       yaw=atan2(-x,z);rise=clamp(atan2(dot(v,p.n),Math.hypot(x,z)),0,.54);
       break
     }
   }
   const ease=1-Math.exp(-dt*(rest===0?12:9));
   look+=(glance*yaw-.58*cue(13.6,.9,15.05,1.2)-look)*ease;
   up+=(glance*rise-up)*ease;
   watch+=(cue(7.45,.6,9.21,.57)-watch)*ease
 }
 function reset(){
   floorY=support(player.n);run=turn=air=landing=rest=pace=watch=look=up=0;launch=1;
   pose()
 }
 function advance(dt,speed,yaw,landed){
   const p=player;
   const ease=rate=>1-Math.exp(-dt*rate);
   if(landed)landing=1;
   rest=speed>.08||p.jump>0?0:rest+dt;
   if(speed>.08||rest<.27)floorY+=(support(p.n)-floorY)*ease(34);
   attention(dt);
   if(p.jump>0&&air===0)launch=cos(p.step-.6)>=0?1:-1;
   air+=(+(p.jump>0)-air)*ease(p.jump>0?25:28);
   if(air<.001)air=0;
   turn+=(clamp(yaw*1.7,-1,1)-turn)*ease(10);
   landing*=Math.exp(-dt*12);
   // At full stick deflection and on the keyboard, jog. Shift or a lighter
   // touch gives a walking cycle with longer double support and heel roll.
   if(speed>.08){
     const blend=smooth((speed-1.95)/1.55);
     run+=(blend-run)*ease(15);
     pace+=(clamp(speed/1.58,.39,1)-pace)*ease(19);
     const stride=heroScale*(1.49+run*1.43)*max(.39,pace);
     p.step=(p.step+TAU*min(2.2,speed/stride)*dt*(1-air))%TAU
   }
   p.gait+=(+(speed>.08)-p.gait)*ease(speed>.08?15:12);
   if(p.gait<.002){p.gait=pace=run=0;p.step=0}
   pose()
 }
 // The planted part is linear in distance. During swing a cubic returns
 // the ankle to the next heel strike, lifting the heel before the toe.
 function footprint(s,u,g){
   const contact=.838/(1.49+run*1.43),t=clamp((u-contact)/(1-contact));
   const stride=(1.49+1.43*run)*pace;
   const back=clamp((u-contact*.53)/(.47*contact));
   const lift=sin(PI*t),heel=sin(PI*smooth(t/.82));
   const roll=.19*(1-smooth(u/.14))-.54*smooth(back)+.54*smooth(t/.6)
         +.19*smooth((t-.78)/.22)-(.24+.78*run)*heel;
   let z=(stride*(u-contact*.5-smooth(t))+.051)*g+.056*s*(1-g);
   let y=ankle+max(.083*sin(roll),-.206*sin(roll))*g+
     (.068+.286*run)*lift*(1+.36*cos(PI*t))*g;
   const lead=s===launch,flight=clamp(player.vy/5.8,-1,1);
   const tuck=smooth(player.jump/.88);
   z+=((lead?-.28:.36)+.12*flight-z)*air;
   y+=((ankle+(lead?.31:.23)*tuck+(lead?.02:.12)*air)-y)*air;
   return {s,y,z,swing:t,roll:roll*g*(1-air)+air*(lead?-.14:-.82)*(.44+.56*tuck)}
 }
 function pose(){
   const p=player,g=p.gait,u=p.step/TAU,wave=cos(p.step-.58);
   const move=g*(1-air),still=(1-g)*(1-air),breath=sin(time*2.37);
   const lean=sin(time*1.16)*still,bank=turn*(1-air);
   const sway=.031*lean+(.032-.015*run)*sin(p.step+.26)*move;
   const twist=.125*wave*move;
   const beat=cos(2*p.step-.52-.96*run);
   let height=.9805-(.04+.018*run+(.023+.014*run)*beat)*move-.108*landing-.045*air;
   const feet=sides.map(s=>footprint(s,(u+(s<0?.5:0))%1,g));
   for(const f of feet){
     f.hipZ=-f.s*.106*sin(twist);
     f.hipY=-f.s*.012*sin(p.step+.26)*move;
     f.dx=f.s*(.028*still-.024*move)-sway;
     // During swing, lift the toe to clear the ground. During stance,
     // settle the pelvis instead, keeping the supporting foot planted.
     const reach=sqrt(max(0,(thigh+shin-.0005)**2-(f.z-f.hipZ)**2-f.dx**2));
     if(f.swing>0){
       // Round the extension through the knee before the next heel strike.
       const margin=.065*move*smooth(f.swing/.18)*smooth((1-f.swing)/.12);
       const limit=height+f.hipY-reach;
       const soft=max(0,margin-abs(limit-f.y));
       f.y=max(f.y,limit)+soft*soft/(4*margin+.00001)
     }else height=min(height,f.y-f.hipY+reach)
   }
   p.floor=floorY;
   avatar=combined(basis(p.n,p.dir,floorY+p.jump),heroSize);
   const part=(name,parent,...a)=>joints[name]=combined(parent,local(...a));
   part('waist',avatar,sway,height,0,0,twist,-.043*sin(p.step+.26)*move);
   for(const {s,y,z,dx,hipZ,hipY,roll} of feet){
     // Analytic two-link solution in the leg's own vertical plane.
     const dy=height+hipY-y,dz=hipZ-z,drop=Math.hypot(dx,dy);
     const d=clamp(Math.hypot(drop,dz),abs(thigh-shin)+.0001,thigh+shin-.0001);
     const a=atan2(dz,drop)+Math.acos(clamp((thigh*thigh+d*d-shin*shin)/(2*thigh*d),-1,1));
     const b=a-Math.acos(clamp((d*d-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1));
     const x=s*.105+sway;
     const upper=part('thigh'+s,avatar,x,height+hipY,hipZ,a,0,atan2(dx,dy));
     part('calf'+s,upper,0,-thigh,0,b-a);
     part('shoe'+s,avatar,x+dx,y,z,roll,-s*(.045+.084*still))
   }
   const pitch=-.038-.19*run*move-.034*move-.099*air-.129*landing-.061*watch+.012*breath+.081*up;
   const chest=part('chest',avatar,sway,height+.035+.005*breath,.004,pitch,
        -.168*wave*move+.23*look+.126*bank+.065*watch-.143*launch*air,.041*lean+.145*bank-.047*sin(p.step)*move);
   const head=part('head',chest,0,.637,-.014,-.79*pitch-.034-.54*watch+.016*sin(1.65*time)+.86*up,
      .77*look+.071*wave*move+.32*bank+.22*watch+.034*sin(time*1.51),-.103*bank-.072*look-.036*lean);
   const blink=1-.95*max(0,1-abs((time%3.87)-2.17)/.094);
   joints.eyes=combined(head,frame(X,mul(Y,blink),Z,[0,.131*(1-blink),0]));
   part('bag',chest,.083+.018*sin(p.step-.53)*move,.116+.034*run*move*sin(p.step*2-.42)+.041*air,
       .178+.026*run*move+.04*air,-.11+.122*sin(p.step*2)*move-.19*air,.21,-.182+.084*move*sin(p.step-.32));
   for(const s of sides){
     const check=s<0?watch:0,lead=s===launch?-1:1;
     const swing=-s*cos(p.step-.42)*move;
     const flex=.238+.084*move+1.04*run*move+.185*swing+.99*air+.295*landing;
     const lift=-.115+(.421+.31*run)*swing-.104*move*run+.027*s*breath;
     const upper=part('upper'+s,chest,s*.232,.481,.002,
       lift*(1-air)+air*(lead*.76-.26)+.65*check,
       s*.06,s*(.114+.108*move+.054*landing+.61*air+.09*check));
     const fore=part('fore'+s,upper,0,-.317,0,flex+1.56*check,-s*(.06+.156*move)-.99*check,-s*.06);
     part('hand'+s,fore,0,-.258,0,-.081+.068*sin(p.step+.2)*move,s*.113,.06*s)
   }
 }
 function build(){
   if(typeof soft!=='undefined'&&soft){
     for(let j=0;j<18;j++){
       const point=i=>[.14+.51*cos(i*TAU/18),0,.29*sin(i*TAU/18)];
       tri([.14,0,0],point(j),point(j+1),'787f7b')
     }
     finish(()=>basis(player.n,player.dir,floorY+.011))
   }
   indexGround();shirt();face();
   for(const s of sides){legs(s);arms(s)}
   reset()
 }
 return {build,reset,advance,joints,parts,cut,support}
})();
function figure(){walker.build()}
function visitors(){
 residents.build();
 for(let i=0;i<8;i++){
   let x=rand(.8,3.9),z=rand(5.3,7.14);
   orb(0,.165,0,.094,.119,.168,glass);orb(0,.28,-.1,.078,.082,.084,iron);
   rod([0,.3,-.16],[0,.286,-.245],.035,gold,4,.002);
   let a=rand(0,TAU);
   finish(()=>{
     let jump=max(0,1-Math.hypot(dot(player.n,normal(x,z))-1)*500);
     return at(x+.22*sin(.96*time+i),z+.22*cos(.96*time+i),.11+sin(time*6+i)*.023+jump*2,a+sin(.96*time+i))
   })
 }
}
