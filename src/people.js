const spawnCoords=[-2,9.12],spawn=normal(...spawnCoords);
const player={n:spawn,forward:onPlane(mul(Z,-1),spawn),dir:onPlane(mul(Z,-1),spawn),gait:0,step:0,jump:0,vy:0,floor:0};
let time=0,avatar=I;
const heroScale=.917;
const heroSize=frame(mul(X,heroScale),mul(Y,heroScale),mul(Z,heroScale));
// The walker's local frame has +Y up, +X to his right and -Z ahead.
// The scene and shadow passes sample the same joint transforms.
const walker=(()=>{
 const joints={},sides=[-1,1],{thigh,shin,ankle}=tailor.size;
 const parts=[],spec={...plainHero};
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
 let floorY,run,turn,air,landing,rest,launch,pace,watch,look,up,hairX=0,hairZ=0,body=null;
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
   const turned=angle(closet.spin),viewer=closet.open&&abs(turned)<1.9?clamp(turned,-.42,.42):0;
   look+=(glance*yaw+viewer-.58*cue(13.6,.9,15.05,1.2)-look)*ease;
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
   // At the wardrobe the hero does not stare at clocks but at the viewer.
   rest=speed>.08||p.jump>0||closet.open?0:rest+dt;
   if(speed>.08||rest<.27)floorY+=(support(p.n)-floorY)*ease(34);
   attention(dt);
   if(p.jump>0&&air===0)launch=cos(p.step-.6)>=0?1:-1;
   air+=(+(p.jump>0)-air)*ease(p.jump>0?25:28);
   if(air<.001)air=0;
   turn+=(clamp(yaw*1.7,-1,1)-turn)*ease(10);
   landing*=Math.exp(-dt*12);
   hairX+=(.1*landing-.34*run*p.gait+.05*sin(p.step*2)*p.gait-.3*air-hairX)*ease(7);hairZ+=(-.35*turn+.12*sin(p.step)*p.gait-hairZ)*ease(6);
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
   p.floor=floorY;blink();
   avatar=combined(basis(p.n,p.dir,floorY+p.jump),heroSize);
   const part=(name,parent,...a)=>joints[name]=combined(parent,local(...a));
   part('waist',avatar,sway,height,0,0,twist,-.043*sin(p.step+.26)*move);
   for(const {s,y,z,dx,hipZ,hipY,roll} of feet){
     // Analytic two-link solution in the leg's own vertical plane.
     const dy=height+hipY-y,dz=hipZ-z,drop=Math.hypot(dx,dy);
     const d=clamp(Math.hypot(drop,dz),abs(thigh-shin)+.0001,thigh+shin-.0001);
     const a=atan2(dz,drop)+Math.acos(clamp((thigh*thigh+d*d-shin*shin)/(2*thigh*d),-1,1));
     const b=a-Math.acos(clamp((d*d-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1));
     const x=s*.1+sway;
     const upper=part('thigh'+s,avatar,x,height+hipY,hipZ,a,0,atan2(dx,dy));
     part('calf'+s,upper,0,-thigh,0,b-a);
     part('shoe'+s,avatar,x+dx,y,z,roll,-s*(.045+.084*still))
   }
   const pitch=-.038-.19*run*move-.034*move-.099*air-.129*landing-.061*watch+.012*breath+.081*up;
   const chest=part('chest',avatar,sway,height+.035+.005*breath,.004,pitch,
        -.168*wave*move+.23*look+.126*bank+.065*watch-.143*launch*air,.041*lean+.145*bank-.047*sin(p.step)*move);
   const head=part('head',chest,0,tailor.size.head,-.012,-.79*pitch-.034-.54*watch+.016*sin(1.65*time)+.86*up,
      .77*look+.071*wave*move+.32*bank+.22*watch+.034*sin(time*1.51),-.103*bank-.072*look-.036*lean);
   // Loose hair trails behind every nod and step.
   part('tail',head,0,.2*tailor.size.crown,.14*tailor.size.crown,hairX,0,hairZ);const big=tailor.size.crown;
   for(const k of ['head','tail'])joints[k]=combined(joints[k],[big,0,0,0,0,big,0,0,0,0,big,0,0,0,0,1]);
   part('bag',chest,.075+.016*sin(p.step-.53)*move,.1+.03*run*move*sin(p.step*2-.42)+.04*air,
       .172+.02*run*move+.035*air,-.08+.1*sin(p.step*2)*move-.16*air,.12,-.14+.07*move*sin(p.step-.32));
   for(const s of sides){
     const check=s<0?watch:0,lead=s===launch?-1:1;
     const swing=-s*cos(p.step-.42)*move;
     const flex=.238+.084*move+1.04*run*move+.185*swing+.99*air+.295*landing;
     const lift=-.115+(.421+.31*run)*swing-.104*move*run+.027*s*breath;
     const upper=part('upper'+s,chest,s*body.sw,tailor.size.shoulder,.004,
       lift*(1-air)+air*(lead*.76-.26)+.65*check,
       s*.06,s*(.13+.09*move+.054*landing+.61*air+.09*check));
     const fore=part('fore'+s,upper,0,-tailor.size.upper,0,flex+1.56*check,-s*(.06+.156*move)-.99*check,-s*.06);
     part('hand'+s,fore,0,-tailor.size.fore,0,-.081+.068*sin(p.step+.2)*move,s*.113,.06*s)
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
   indexGround();dress();reset()
 }
 // Cut a new outfit. Only colours change without touching the mesh.
 function dress(change={},grain=softened()?2.7:phone?1.75:1.45){
   const shape=Object.keys(change).some(k=>wardrobe[k])||!body;Object.assign(spec,change);
   if(shape){
     const next=tailored(spec,grain);
     if(body)Object.assign(body,next);else body=next;
     if(!parts.length){const b=person(body,()=>joints);parts.push(b);dynamicBatches.push(b)}
     parts[0].stale=true
   }else Object.assign(body,dyes(spec,body.sw,body.joints))
   return body
 }
 function blink(){
   body.look[2]=1-.95*max(0,1-abs((time%3.87)-2.17)/.094);
 }
 return {build,reset,advance,joints,parts,cut,support,dress,spec}
})();
function figure(){walker.build()}
function visitors(){
 residents.build();
 for(let i=0;i<8;i++){
   let x=rand(.8,3.9),z=rand(7.15,8.3);
   orb(0,.165,0,.094,.119,.168,glass);orb(0,.28,-.1,.078,.082,.084,iron);
   rod([0,.3,-.16],[0,.286,-.245],.035,gold,4,.002);
   let a=rand(0,TAU);
   finish(()=>{
     let jump=max(0,1-Math.hypot(dot(player.n,normal(x,z))-1)*500);
     return at(x+.22*sin(.96*time+i),z+.22*cos(.96*time+i),.11+sin(time*6+i)*.023+jump*2,a+sin(.96*time+i))
   })
 }
}
