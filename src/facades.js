// Blue values above 2 carry a plaster material flag in the existing mesh.
// No extra texture downloads, UV buffers or per-house draw calls.
function stucco(c){const [r,g,b]=rgb(c);return [r,g,b+2]}
// A second, lighter pass of a pen on selected architectural edges. Each
// stroke tapers at both ends, with an occasional much shorter afterstroke.
// Use the starting point in world space, independent of the city generator.
function retrace(x,y,u,v,z,width=.017,colour='51575b'){
 const dx=u-x,dy=v-y,length=Math.hypot(dx,dy);
 if(length<.09)return;
 const start=transform(base,[x,y,z]);
 let state=Math.floor(abs(dot(start,[457.1,713.9,877.3]))*317)+1;
 function roll(){state=state*16807%2147483647;return state/2147483647}
 const tx=dx/length,ty=dy/length;
 function p(t,h){return [x+tx*t-ty*h,y+ty*t+tx*h,z]}
 let t=roll()*.073;
 while(t<length-.07){
   const l=min(length-t,.146+roll()**1.9*1.04),h=width*(.68+.58*roll());
   const drift=width*(roll()-.5),a=width*(roll()-.5)*1.48;
   const m=t+(.29+.37*roll())*l;
   const a0=p(t,a),b0=p(m,drift+h*.54),b1=p(m,drift-h*.54);
   const c0=p(t+l,a*.26+h*.19),c1=p(t+l,a*.26-h*.19);
   tri(a0,b0,b1,colour);quad(b0,c0,c1,b1,colour);
   if(l>.36&&roll()<.32){
     const side=(roll()<.5?-1:1)*width;
     const r=t+l*.6;
     tri(p(m,side*.58),p(r,side*1.41),p(t+l,side*.86),colour)
   }
   t+=l+.026+.22*roll()**2
 }
}
let endWrapCount=0;
function endWrap(side,k,step,c,corner){
 insulationCount++;endWrapCount++;
 const y=(k+.5)*step,top=(k+(corner?1.02:.986))*step,bot=(k+(corner?.06:.033))*step;
 const r=corner?2.376:2.28,l=.077,span=r-l;
 const wall=(a,b,h,H)=>box(side*(a+b)*.5,(h+H)*.5,.038,b-a,H-h,.083,stucco(c));
 // Slightly stagger the joins. The glass plane is behind the outer skin.
 wall(l,r,y+.49,top);wall(l,r,bot,y-.49);
 wall(l,.576,y-.49,y+.49);wall(1.424,r,y-.49,y+.49);
 box(side,y-.49,.088,1.034,.055,.175,paper);
 box(side*(r+l)*.5,top,.051,span,.039,.119,'e4e3d2');
 panel(side*(r+l)*.5,bot+.023,.085,span,.051,tint(c,.73));
 panel(side*1.96,y+.093,.084,.041,.89,tint(c,.93));
 for(const a of [.23,1.83,2.146])for(const v of [-.61,.61])
  panel(side*a,y+v,.086,.046,.04,tint(c,.78))
}
// Preserve the city's original random stream. Chips and watermarks are
// fixed to an address, even if a neighbouring house is rebuilt.
function weatherHouse(x,z,w,h,d,paint,artSide,levels,columns){
 const saved=seed,key=abs(Math.round(x*221+z*997));
 seed=1+key;
 const cottage=levels===1,flats=levels>1;
 const baseCol=pick(['91897b','728b86','988079','8c928f','a38f7d','797e80']);
 const lip=cottage?.391:flats?rand(.26,.355):.238;
 const slab=flats&&key%3!==0,step=h/max(1,levels);
 for(let side of [-1,1]){
  const end=side!==artSide;
  object(local(0,0,d/2*side,0,side===1?0:PI),()=>face(w,false,side));
  if(end)object(local(side*w/2,0,0,0,side*PI/2),()=>face(d,true,side))
 }
 seed=saved;
 function face(width,end,side){
  const edge=width*.5,depth=(end?w:d)*.5;
  const off=cottage?(end?.061:.056):0;
  const line=lip-.014,rad=R-.004;
  const ground=u=>-(depth*depth+u*u)/(2*rad);
  // Plinth follows the curved ground, darkening by the downpipe and in
  // sheltered pockets. Two irregular high water lines and lime bloom.
  const span=width+(cottage?.106:0);
  const n=flats?12:8,downpipe=flats&&!end&&side>0;
  const flow=downpipe?(abs(Math.round(x*3+z))%11%2?1:-1):pick([-1,1]);
  const fall=flow*(edge-.35),t0=rand(-.6,.6);
  let prev;
  for(let i=0;i<=n;i++){
   const u=span*(i/n-.5),foot=ground(u);
   const damp=clamp(.47+.19*sin(2*u+t0)+rand(-.29,.25)+.53*max(0,1-abs(u-fall)));
   const wet=foot+(line-foot)*(.14+damp*.65);
   const point=(v,e)=>[u,v,e+off];
   const row=[point(foot-.065,.003),point(wet-.074,.003),point(wet,.003),point(line,.003)];
   if(prev)for(let j=0;j<3;j++)quad(prev[j],row[j],row[j+1],prev[j+1],
    j===0?tint(baseCol,.665):j===1?tint(baseCol,.815):baseCol);
   prev=row
  }
  panel(0,lip,off+.005,span,.034,tint(baseCol,1.17));
  // Splashes rise beyond the plinth under leaking joints. A broken
  // edge of light mineral deposits separates the stain from dry plaster.
  const center=fall*.83,radius=min(.706,edge-abs(center)-.017);
  const peak=cottage?.29:downpipe?.587:rand(.219,.489);
  let last;
  for(let i=0;i<=9;i++){
   const t=i/9,u=center+radius*(2*t-1),v=lip+peak*sin(PI*t)*rand(.35,1.14);
   const p=[[u,lip,.0062],[u,v,.0062],[u,v+.029,.0062]];
   if(last){
    quad(last[0],p[0],p[1],last[1],tint(paint,.735));
    if(i%3!==1)quad(last[1],p[1],p[2],last[2],tint(paint,1.085))
   }
   last=p
  }
  const leaks=flats&&!end?columns:end&&flats?2:0;
  // Leave open wall space between these marks. The other end of a
  // mural apartment is the only end included in this function.
  if(flats||cottage){
    const a=flow*(edge-.061),v=off+.008;
    retrace(a,lip+.07,a,min(h-.13,lip+2.96),v,.015);
    retrace(-edge+.035,lip+.059,edge-.08,lip+.059,v,.014,'5b605d');
    if(flats)retrace(-edge+.04,h-.145,edge-.08,h-.145,v,.014);
  }
  if(slab){
   for(let j=1;j<levels;j++){
    panel(0,j*step,.0026,width,.033,tint(paint,.82));
    panel(0,j*step+.028,.0027,width,.021,tint(paint,1.062));
    const u=(j%2?1:-1)*(edge-.07);
    retrace(u,j*step-.007,u*.14,j*step-.014,.0068,.012,'646661')
   }
   for(let j=1;j<leaks;j++){
    const u=(j/leaks-.5)*width;
    panel(u,h/2,.0025,.032,h-.17,tint(paint,.84))
   }
  }
  if(flats){
   for(let j=0;j<leaks;j++){
    const u=end?j*2-1:width*((j+.5)/leaks-.5);
    for(let k=1;k<levels;k++){
     if(rand()<.59)continue;
     const top=(k+(end?.5:.54))*step-.48;
     for(let s of [-1,1]){
      let xx=u+s*.36,L=rand(.13,.62);
      tri([xx-.092,top,.004],[xx+.083,top,.004],[xx+.042,top-L,.004],tint(paint,rand(.78,.894)))
     }
    }
   }
   if(width>5&&side<0){
    // Little louvred basement windows under the kitchen bays.
    for(let u of [-width*.321,width*.321]){
     panel(u,.101,.008,.585,.254,'aba894');
     panel(u,.098,.009,.533,.197,'465457');
     for(let j=-1;j<=1;j++)panel(u+.116*j,.098,.011,.027,.192,'889391')
    }
   }
  }
  // Spalled render and exposed courses stay between the window openings.
  const gap=flats?.29:.375;
  const u=pick([-1,1])*(edge-gap-.036);
  const v=rand(.88,min(h-.68,flats?3.46:1.86));
  const dry=tint(paint,.83),light=tint(paint,1.08);
  if(rand()<.54){
   let a=u,b=v;
   for(let j=0;j<6;j++){
     const c=clamp(a+rand(-.13,.132),u-.18,u+.18),e=max(.4,b-rand(.064,.2));
     quad([a,b,.006],[a+.034,b,.006],[c+.022,e,.006],[c,e,.006],tint(paint,.674));
     if(j===2)tri([a,b,.006],[a+.024,b,.006],[a+.14,b+.084,.006],dry);
     a=c;b=e
   }
  }else{
   const rim=[[1,-.14],[.69,.56],[.45,.48],[.27,1],[-.7,.74],[-.52,.43],[-1,.23],[-.82,-.67],[-.55,-.51],[.09,-.88],[.85,-.62]];
   const scale=rand(.68,1.18),flip=pick([-1,1]);
   const pt=([a,b])=>[u+flip*a*gap,v+b*.436*scale,.005];
   for(let j=0;j<rim.length;j++)tri([u,v,.005],pt(rim[j]),pt(rim[(j+1)%rim.length]),j>6?light:dry);
   // Some abrasions only expose the previous coat of paint.
   if(rand()<.58){
    const under=pick(['a3b4ad','dbbd8d','d6b49e','adaca3']);
    const inner=i=>{const [a,b]=rim[i%rim.length];return [u+flip*a*gap*.73,v+b*.27*scale,.006]};
    for(let j=0;j<rim.length;j++)tri([u,v,.006],inner(j),inner(j+1),under)
   }else{
    const brick=pick(['b07d64','ab7960','9f8473','c19576']);
    for(let j=-1;j<=1;j++){
     const du=u+flip*.047*(j%2);
     panel(du-.067,v+.113*j,.007,.186,.087,brick);
     if(j!==flip)panel(du+.117,v+.113*j,.007,.147,.087,tint(brick,.91))
    }
   }
  }
  for(let i=0;i<(flats?10:6);i++){
   const u=rand(-edge+.15,edge-.15),v=lip+rand(-.158,.12);
   const e=v>lip?0:off;
   tri([u-.093,v-.012,e+.008],[u+.148,v,e+.008],[u+rand(-.09,.11),v+.066,e+.008],
    v>lip?dry:rand()<.57?'bdaf98':tint(baseCol,.78))
  }
 }
}

// Enamel railings, occasional timber glazing, and flower boxes. All details
// sit inside the footprint of the original projecting balcony.
function summerBalcony(u,y,c,key){
 const kind=key%6;
 const rail=kind===0?'85634c':kind%2?paper:'445d5b';
 const base=kind===0?'bc9070':kind===2?'ded9ca':kind===4?'849f9b':c;
 box(u,y-.39,2.57,1.21,.59,.71,base);
 panel(u,y-.648,2.929,1.231,.074,tint(base,.73));
 panel(u,y-.118,2.933,1.252,.068,rail);
 if(kind===0||kind===2){
   const pane=kind===2?'6e8d92':'506a6b';
   panel(u,y+.221,2.911,1.20,.62,pane);
   for(let j of [-1,1])quad([u+j*.6,y-.1,2.32],[u+j*.6,y-.1,2.91],[u+j*.6,y+.55,2.91],[u+j*.6,y+.55,2.32],pane);
   for(let j=-1;j<=2;j++)panel(u+(j-.5)*.39,y+.223,2.923,.048,.666,rail);
   panel(u,y+.369,2.926,1.203,.042,rail);
   panel(u+.395,y+.105,2.917,.334,.457,kind?'a9bdbc':'b6ab94');
   box(u,y+.561,2.62,1.278,.085,.708,rail)
 }else{
   for(let i=-2;i<=2;i++)panel(u+i*.212,y-.38,2.931,.027,.44,tint(base,.82));
   for(let i of [-1,1])panel(u+i*.563,y-.394,2.935,.059,.58,rail);
   if(kind!==1)return;
   box(u+.087,y-.134,2.998,.734,.171,.218,'b76743');
   for(let i=0;i<7;i++){
    const a=u-.233+i*.104,b=y+.079+.051*cos(3.46*i);
    tri([a-.1,y-.066,3.02],[a+.084,y-.072,3.02],[a+.039,b+.061,3.02],i%2?'4f8a6a':'699351');
    if(i%2===0)circle(a,b,3.054,.067,key%4?'f9705c':'ffdf8b',5)
   }
 }
}
