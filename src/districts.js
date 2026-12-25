// Landmark forms follow pre-war photographs. Setbacks, colours, balconies,
// paintings, back lanes and domestic details are original miniature scenery.
function topTalivka(){
 const x=-10.84,z=5.63,r=3.36,wall='e4d8c4',trim='fff2d8',bal='675c52';
 // Flat wing on Myru. The cafe occupies the ground floor.
 storefront(-12.24,-.37,'КАВА','427f74',-PI/2,'Aroma Kava','53');
 place(x,z,()=>object(frame(X,mul(Y,1.25),Z),()=>{
   box(-1.35,5.59,-4.42,3.97,11.98,8.86,wall);
   box(-1.35,11.65,-4.42,4.02,.22,8.91,trim);
   for(let a of [-PI/2,PI/2])object(local(a<0?-3.35:.65,0,-4.42,0,a),()=>{
     for(let k=-2;k<=2;k++)for(let i=0;i<5;i++){
       if(i===0&&a<0&&k<1)continue;
       const u=k*1.72,h=1.55+i*2.23;
       retrace(u-.539,h+.749,u+.534,h+.755,.03,.018);
       if(k%2)retrace(u-.528,h+.744,u-.527,h-.74,.03,.016);
       panel(u,h,.014,1.03,1.48,trim);panel(u,h,.034,.82,1.29,glass);
       panel(u,h+.26,.053,.86,.055,trim);panel(u,h,.063,.046,1.31,trim);
       if(abs(k)===2&&i>0&&i<4){
        box(u,h-.73,.23,1.32,.126,.59,trim);
        panel(u,h-.45,.535,1.29,.426,bal);
        for(let l=-3;l<=3;l++)panel(u+.16*l,h-.45,.549,.04,.41,stone)
       }
     }
     for(const h of [3.24,9.49,11.31]){
       box(0,h,.072,8.92,.169,.27,trim);
       retrace(-4.429,h-.034,4.439,h-.044,.213,.016)
     }
   });
   object(local(-3.45,4.853,-2.79,0,-PI/2),()=>{
    box(0,0,-.074,1.69,.312,.099,iron);
    blueEnamel("МИРУ 53",1.82)
   });
   // Five curved bays, an arcade, tall round columns and a stepped parapet.
   const n=5,delta=PI/(2*n);
   box(.31,5.58,1.68,.64,11.96,3.36,wall);
   object(local(.642,0,1.74,0,PI/2),()=>{
     for(let i=0;i<5;i++)for(let j of [-.79,.79]){
       const y=1.55+i*2.23;
       panel(j,y,.024,.989,1.51,paper);panel(j,y,.042,.829,1.314,glass);
       panel(j,y+.24,.066,.86,.075,paper);panel(j,y,.069,.043,1.31,paper)
     }
   });
   for(let i=0;i<n;i++)object(local(0,0,0,0,-delta*(i+.5)),()=>{
     const w=2*r*Math.tan(delta*.5);
     const section=(y,h,rad,c)=>{
       let q=rad*Math.tan(delta/2);
       quad([-q,y,rad],[q,y,rad],[q,y+h,rad],[-q,y+h,rad],c);
       for(let Y of [y,y+h])tri([-q,Y,rad],[q,Y,rad],[0,Y,0],c)
     };
     section(-.44,3.67,r,'e6d2af');section(3.22,6.24,r-.24,'c6b9a9');section(9.46,2.17,r,wall);
     for(let h of [.31,2.91,3.12,9.4,9.62,11.21,11.53])section(h,.12,h===9.4||h===3.12?r+.42:r+.103,h===3.12||h===9.4?bal:trim);
     arched(0,.16,r+.017,w*.86,2.2,trim,iron);
     retrace(-w*.47,2.827,w*.5,2.836,r+.009,.019);
     retrace(-w*.457,.14,-w*.468,1.73,r+.009,.014);
     for(let h of [4.31,6.29,8.31,10.42]){
       const d=h>9?r+.024:r-.21;
       panel(0,h,d,.838,1.31,trim);panel(0,h,d+.022,.718,1.13,glass);
       panel(0,h+.27,d+.041,.73,.052,trim);panel(0,h,d+.046,.043,1.09,trim);
       if(h<9){
         box(0,h-.62,r+.02,.93,.096,.56,trim);panel(0,h-.23,r+.31,1.08,.068,bal);
         for(let j=-3;j<=3;j++)panel(.146*j,h-.411,r+.318,.038,.423,bal)
       }
     }
     if(i===2){panel(0,2.636,r+.045,.935,.364,'386580');sign('53',0,2.64,r+.067,.238,white)}
   });
   for(let i=0;i<=n;i++)object(local(0,0,0,0,-i*delta),()=>{
     cyl(0,6.27,r+.165,.173,6.08,trim,9,.137);
     for(let h of [3.35,9.24])box(0,h,r+.155,.44,.24,.48,trim)
   })
 }));
 solid(-12.18,1.12,4.03,9.12,14.58);
 for(let i=0;i<3;i++)solid(x-.49*i-.31,z+2.55-i*1.08,1.87+i*.95,1.12,14.54);
 finish()
}
function cinema(){
 const x=-90.92,z=-23.79,a=PI/2,w=9.68;
 patch(-87.2,-81.36,-27.95,-18.92,.068,'d3c7ad',.83);
 place(x,z,()=>{
  box(0,2.6,0,w,6.15,6.52,'b78763');
  box(0,5.79,0,w+.24,.29,6.82,'884938');
  box(0,6.04,0,w+.36,.16,6.92,butter);
  box(0,2.87,3.32,w-.16,5.29,.21,'733e36');
  for(let k=-6;k<=6;k++){
    let u=k*.758;
    panel(u,4.24,3.45,.675,2.06,k%3?'466771':'698b8b');
    panel(u,4.79,3.47,.71,.058,butter);
    quad([u-.28,4.94,3.48],[u+.08,4.94,3.48],[u+.33,5.21,3.48],[u-.11,5.21,3.48],'94b1aa');
    panel(u,1.43,3.44,.677,2.43,iron);panel(u,2.01,3.47,.65,.062,butter)
  }
  box(0,2.99,3.99,w+.36,.24,1.61,'713225');
  for(let k=-3;k<=3;k++){
    box(1.64*k,1.4,4.53,.14,3.34,.18,iron);
    box(1.64*k,2.86,4.42,.32,.122,.31,'ffda83')
  }
  for(let s of [-1,1]){
   for(let k=0;k<3;k++){
     let p=s*(2.39+k*1.01),c=['427284','dc6946','549f88'][k];
     panel(p,1.52,3.527,.935,1.69,paper);panel(p,1.52,3.55,.847,1.58,c);
     circle(p,1.79,3.571,.263,k?gold:milk);
     tri([p-.414,.871,3.58],[p+.409,.871,3.58],[p+.14,1.694,3.58],slate);
     panel(p,.912,3.599,.61,.099,paper)
   }
   for(let k=-2;k<=2;k++)box(5.174*s,3.71,k*1.21,.092,1.97,.93,glass)
  }
  box(0,5.97,3.49,w+.21,1.043,.15,'7d3e36');
  retrace(-4.9,6.409,4.9,6.425,3.576,.019,'392f35');
  retrace(-4.96,3.063,4.96,3.051,4.803,.017,'352f36');
  sign('ПЕРЕМОГА',.36,6,3.587,.66,'ffe7ab',1.12);
  sign('КІНО',-3.94,5.96,3.587,.356,white);
  for(let k=-9;k<=9;k++)circle(.534*k,2.991,4.813,.051,gold,6);
  for(let k=0;k<3;k++)box(0,.22-.096*k,3.53+.32*k,5.99+.33*k,.16,.42,walkway)
 },a);
 solid(x,z,w,6.52,6.37,a);
 for(let j of [-1,1]){
  planter(-84.36,z+2.97*j,PI/2,j<0?red:gold,1.63);
  for(let k of [-1,1])place(-84.54,z+1.97*j+.548*k,()=>cyl(0,.399,0,.226,.637,iron,6))
 }
 finish()
}
function cornerHouse(){
 // Ochre stone shopfront, faceted bay and paired arch windows.
 const x=22.67,z=21.25;
 place(x,z,()=>{
   box(0,2.71,0,6.01,6.28,6.41,'b97757');
   tileRoof(0,0,6.28,6.64,5.84,1.46,'536c6b');
   for(const a of [0,PI/2,PI,-PI/2])object(local(0,0,0,0,a),()=>{
     const d=abs(sin(a))>.9?3.02:3.22;
     for(let y of [.22,2.93,5.49,5.83])box(0,y,d,6.27,.17,.3,'f0cba4');
     retrace(-2.94,3.11,2.96,3.104,d+.004,.02);
     retrace(2.921,.31,2.929,5.41,d+.004,.018);
     for(let j of [-1,0,1]){
       arched(1.842*j,.23,d+.02,1.41,2.32,'edcfad',iron);
       arched(1.842*j,3.27,d+.019,1.13,1.92,butter,glass);
       box(1.842*j,5.09,d+.1,.188,.381,.22,paper);
       if(a===PI&&j)awning(1.842*j,2.695,d+.092,1.99,.7,j>0?'c7503f':jade)
     }
     if(a===-PI/2){
       box(0,2.833,d+.212,3.29,.602,.212,'ba4336');sign('КРИЛА',0,2.85,d+.339,.397,milk);
       panel(2.61,2.17,d+.07,.49,.36,'34638a');sign('65',2.61,2.17,d+.097,.199,milk)
     }
   });
   cyl(-2.55,4.27,-2.77,1.24,2.71,'cf956f',8);
   cyl(-2.55,5.68,-2.77,1.34,.23,butter,8);
   cyl(-2.55,6.66,-2.77,1.45,1.98,iron,8,.48);
   cyl(-2.55,8.1,-2.77,.074,.96,iron);
   for(let j=0;j<4;j++)object(local(-2.55,0,-2.77,0,-.39-j*PI/4),()=>arched(0,3.45,1.162,.72,1.76,butter,glass))
 });
 solid(x,z,6.14,6.51,7.21);tree(26.89,23.53,5.37,1);bench(24.18,25.4,PI);
 finish()
}
// Original painted end walls. Each patch is geometry on the building,
// so the image stays fixed when the camera moves.
function livedIn(w,h,variant){
 const s=variant%2?1:-1;
 // Address plaque, drainpipe, air conditioners, antenna and wet washing.
 panel(-1.1,1.62,2.385,.562,.39,'356685');sign(String(12+variant*3),-1.1,1.62,2.404,.216,white);
 box(.846,1.17,2.407,.295,.437,.171,'486673');panel(.846,1.267,2.5,.213,.032,white);
 box(s*(w*.5-.27),h*.48,2.371,.094,h*.971,.121,'72847f');
 for(let k=1;k<=2;k++){
  const x=-s*(w*.33-.92*(k-1)),y=h*.51+k*.57;
  box(x,y,2.487,.584,.397,.27,walkway);circle(x-.07,y,2.626,.141,iron,8);
  for(let j=0;j<3;j++)panel(x-.07,y-.084+j*.088,2.641,.252,.032,stone)
 }
 if(variant%3){
   const y=h+1.29;
   box(-w*.23,y,0,.049,2.28,.055,iron);
   for(let i of [0,1,2])box(-w*.23+.12*i,y+.86-.207*i,0,1.63-.33*i,.033,.037,iron)
 }else tileRoof(0,0,w+.39,4.93,h+.33,.94,'99624e');
 const y=h*.61;
 if(variant%2){
   for(let j=-2;j<=2;j++){
     const x=j*.462,h0=y+.014*j*j;
     panel(x,h0,2.984,.385,.504+.059*sin(j*13),['e2af41','f9dfdc',paper,'558496','eb6451'][j+2]);
     panel(x,h0+.184,2.996,.38,.055,'fff5d9')
   }
   box(0,y+.287,2.99,2.77,.036,.035,slate);
   for(let j of [-1,1])box(j*1.39,y+.28,2.67,.036,.043,.716,slate)
 }
 // Climbing vine, cracked stucco and occasional tags near the service entrance.
 for(let i=0;i<11;i++){
   const x=s*(w*.5-.32+.13*sin(i*1.61)),y=.46+.208*i;
   tri([x,y-.34,2.45],[x-.27,y+.14,2.44],[x+.25,y+.17,2.43],i%2?'64844d':'709e57')
 }
 for(let i=0;i<12;i++){
   const x=rand(-w*.46,w*.46),y=rand(.23,.49);
   panel(x,y,-2.321,rand(.12,.41),.084,'b8977e')
 }
 if(variant%3===2)streetTag()
}
// Place entrance furniture in the building's own frame on the sphere.
function offsetPoint(x,z,a,u,v){
 const p=unit(transform(at(x,z,0,a),[u,0,v]));
 return [R*atan2(p[0],p[1]),R*Math.asin(p[2])]
}
const seatRequests=[];
function streetSeats(){
 // Validate the two ends, backrest and standing room after all neighbours,
 // plantings and bus shelters exist, including those across the map seam.
 for(const [x,z,w,a,side] of seatRequests){
   for(const [s,d] of [[side,3.89],[-side,3.89],[side,4.38],[-side,4.38]]){
     const [u,v]=offsetPoint(x,z,a,(w*.5-1.38)*s,d);
     let ok=true;
     for(const i of [-1.08,-.54,0,.54,1.08])for(const j of [-.32,.19,.67,1.08]){
       const [xx,zz]=offsetPoint(u,v,a,i,j);
       if(!roadsideClear(xx,zz,.34)){ok=false;break}
     }
     if(!ok)continue;
     bench(u,v,a);
     finish();
     break
   }
 }
 seatRequests.length=0;roadside.length=0
}
function sharedGarden(){
 // One through path across the meridian and two short approaches to the porches.
 const mid=half+.64,stone='d8cdb2';
 patch(mid-.79,mid+.79,3.42,17.72,.067,stone,.57);
 patch(120.67,133.42,14.89,16.3,.068,stone,.54);
 for(let x of [120.67,133.42])patch(x-.72,x+.72,12.43,15.19,.072,stone,.55);
 for(let i=0;i<12;i++)patch(mid-.75,mid+.75,4.12+i*.86,4.17+i*.86,.079,'b6af99',.56);
 for(let s of [-1,1]){
   const x=mid+s*3.24;
   bench(x,14.19,0);
   planter(x,13.52,0,s<0?'d8564c':'f6b735',2.27);
   lantern(x+1.58*s,14.12);
   place(x,16.98,()=>{
    pickets(0,.02,0,2.51,'438479');blooms(0,.08,.2,2.45,s<0?paper:'ee6353',14)
   });
   solid(x,16.98,2.5,.25,.64)
 }
 finish()
}
function block(x,z,w,h,a=0,art=0,houseVariant=null){
 apartment(x,z,w,h,a,null,Math.sign(art));
 const variant=houseVariant??(abs(Math.round(x*3+z))%11);
 place(x,z,()=>{
   livedIn(w,flatHeight(h),variant);
   facadeFrame(h,()=>{
   // Break up the rear elevations with enclosed balconies, painted
   // spandrels and cornices characteristic of the apartment courtyards.
   let n=floor(w/1.58),levels=levelsFor(h);
   for(let j=0;j<n;j++){
     let u=w*((j+.5)/n-.5);
     for(let k=0;k<levels;k++){
       const y=(k+.54)*h/levels;
       panel(u+.04,y,-2.35,.046,.849,paper);
       if((j+variant)%3||!k)continue;
       const paint=['80b1ae','dcc396','ece2cb','91b4bc'][(j+k+variant)%4];
       box(u,y-.506,-2.53,1.37,.419,.57,paint);
       box(u,y-.72,-2.54,1.421,.079,.634,iron);
       if(k%2===1){
         panel(u,y+.063,-2.84,1.294,.727,glass);
         for(let l of [-1,0,1])panel(u+l*.62,y+.061,-2.865,.051,.747,paper);
         box(u,y+.451,-2.524,1.44,.102,.69,paint)
       }
     }
   }
   });
   if(art)paintedEnd(w,h,Math.sign(art),abs(art))
 },a);
 if(houseVariant===null)seatRequests.push([x,z,w,a,variant%2?1:-1]);
 finish()
}
function cottage(x,z,a,k){
 house(x,z,a);
 place(x,z,()=>object(frame(X,mul(Y,1.14),Z),()=>{
   if(k%3===1){
     for(let j of [-1,1])for(let s of [-1,1])
       panel(j*1.31+s*.59,1.29,1.857,.213,1.17,'4f877e');
     for(let s of [-1,1])box(1.83*s,2.31,1.85,.096,.43,.128,paper)
   }else{
     box(-1.73,1.06,1.874,.348,.4,.158,pick([blue,jade,iron]));
     panel(-1.73,1.16,1.96,.219,.045,ink);
     box(.99,3.92,-.73,.065,1.98,.061,slate);box(.99,4.75,-.73,1.2,.046,.065,slate)
   }
   for(let j of [-1,1]){
     box(j*2.09,2.392,0,.093,.091,3.7,iron);
     box(j*1.31,.694,1.89,1.23,.152,.311,'996a4d')
   }
 }),a);finish()
}
// The exposed side of a corner shop gets a different use from its display window.
function sideWall(label,c){
 const start=seed;
 for(const s of [-1,1])object(local(s*2.786,0,0,0,s*PI/2),()=>{
   panel(0,.243,0,3.874,.493,'aa9884');box(-1.76,1.59,.09,.094,3.22,.103,'787e75');
   for(let j=0;j<8;j++){
     panel(-1.57+.347*j,.38+.062*(j%3),.019,.265,.08,j%2?'c7b19c':'b59c87')
   }
   if(s===1){
     panel(.66,1.69,.026,1.643,1.469,paper);
     panel(.66,1.686,.046,1.501,1.335,glass);
     panel(.66,1.942,.061,1.53,.076,paper);
     for(let k of [-1,1])panel(.66+.266*k,1.399,.073,.057,.87,paper);
     box(.65,.931,.119,1.741,.122,.299,butter);
     box(-1.039,2.38,.167,.782,.541,.28,'f6edd2');circle(-1.13,2.38,.318,.19,iron);
     for(let k=-2;k<=2;k++)panel(-1.13,2.38+k*.065,.329,.314,.026,paper);
     if(label==='КВІТИ'||label==='КАВА')blooms(.657,1,.213,1.44,red,7)
   }else{
     panel(.89,1.207,.023,1.17,2.236,'58726d');
     for(let k=0;k<7;k++)panel(.89,1.435+k*.1,.047,.751,.041,iron);
     box(1.264,1.12,.075,.04,.293,.094,paper);
     box(.87,2.413,.305,1.571,.116,.69,c);
     panel(-.7,1.55,.037,1.27,1.35,'87604a');
     for(let j=0;j<6;j++)object(local(-1.098+j%3*.397,1.257+.59*floor(j/3),.062+.011*j,0,0,.129*sin(j)),()=>{
       panel(0,0,0,.343,.528,j%3?paper:'efd576');
       panel(0,.169,.013,.269,.073,j%2?tomato:jade);
       for(let i=0;i<3;i++)panel(0,.051-.077*i,.017,.249,.029,iron)
     })
   }
 });
 seed=start
}

function onRoad(x,z,gap){
 const p=normal(x,z);
 return roadside.some(b=>dot(p,b.p)>1-((b.w+gap)**2/(2*R*R)))
}
function districts(){
 cinema();cornerHouse();
 const E=PI/2,N=PI,W=-E;
 for(let [x,z,a,label,col,title,num] of [
   [-122.32,-30.47,N+.116,'ПІЦА','c44c37','Gusto','51-А'],
   [-39.61,-26.24,.08,'КНИГИ','426c82'],
   [5.77,-26.43,.04,'АТЕЛЬЄ','78576c'],
   [-60.57,19.74,N-.1,'ХЛІБ','a86446','КОРОВАЄВО'],
   [35.76,19.76,N+.24,'ОВОЧІ','438269'],
   [83.5,18.71,-.05,'МЕД','c18730'],
   [105.69,-4.32,W,'КВІТИ','b95a62'],
   [-116.09,-3.28,N+.08,'ПРОДУКТИ','517264']
 ]){
    storefront(x,z,label,col,a,title,num);
    if(label==='ПІЦА'||label==='АТЕЛЬЄ'||label==='ОВОЧІ'){
     place(x,z,()=>flatsAbove(4.37,'dcc9b0'),a);solid(x,z,5.55,3.93,upperRoof(4.37)+.31,a)
    }
    finish()
 }
 const blocks=[
   [-100.61,-24.46,7.96,9.1,.068,1],[107.1,-21.25,5.69,8.83,.02,-2],
   [-99.2,-36.82,6.47,7.5,-.056],[-117.75,-17.93,10.32,10.18,E,-3],
   [-103.99,11.1,6.52,7.2,N+.195,-4],[-86.41,-36.22,5.86,8.21,.01,5],
   [-97.14,21.37,7.46,8.55,.07],[-73.43,18.94,6.46,8.8,W,6],
   [-63.15,-24.62,5.98,7.1,-.13,7],[-25.57,-26.96,6.03,6.82,.17,-8],
   [-28.62,-37.89,5.56,8.7,-.04],[-12.05,-27.29,7.22,8.96,-.026,9],
   [-10.86,-37.61,6.73,7.77,.1],[3.19,-37.56,7.11,8.1,.05,-10],
   [30.35,-38.54,5.86,6.72,-.057],[69.02,-25.76,8.5,8.45,.15,-11],
   [79.81,-25.51,6.91,7.43,-.19],[93.85,-27.06,5.06,9.31,.39],
   [95.57,-10.87,8.28,7.23,E,-12],[93.79,7.14,7.82,7.68,-.21,13],
   [105.86,10.81,6.69,6.61,.27],[120.46,9.52,8.64,7.95,-.04,-14,1],
   [106.52,-14.35,6.42,8.8,W],[-117.88,10.16,8.92,6.36,.054,0,7],
   [35.91,32.36,5.18,7.42,N-.17,21],[-90.9,30.93,5.72,8.95,N-.02]
 ];
 for(const row of blocks)block(...row);
 sharedGarden();
 const plots=[
   [-67.65,-38.32,.2],
   [-38.77,-38.22,-.11],[-114.54,23.64,-.12],[-121.03,32.55,N+.15],[-99.23,30.12,N+.26],
   [-76.24,29.45,N-.12],[-60.44,30.68,.1],
   [33.46,-26.31,-.12],[23.14,33.05,N+.12],
   [68.35,-37.21,-.21],[78.1,-37.66,.26],[94.35,-36.8,-.11],[117.72,-33.2,-.03],
   [65.55,-11.95,W],[65.43,9.18,N],[67.37,18.98,W],[69.47,30.83,N+.2],
   [90.06,18.42,-.185],[82.78,30.19,N+.1],[91.76,30.13,N-.06],[106.16,22.41,.09],
   [105.57,31.99,N+.1],[121.91,32.11,-.1],[120.77,-17.68,W],[120.89,-2.49,.17],
   [-85.38,19.32,1.55]
 ];
 plots.forEach(([x,z,a],i)=>cottage(x,z,a,i));
 for(const s of [-1,1]){
   // Painted panels on the tall western slabs and the workshop end wall.
   place(yardX+s*11,-1.59,()=>paintedEnd(10.74,8.89,s,s>0?16:15),-s*PI/2);
   place(s*7.08,worksZ-8.11,()=>{livedIn(8.37,flatHeight(8.96),2);paintedEnd(8.37,8.96,s,s<0?17:18)});
 }
 finish()
}
// Sparse leaf fans break the polygon silhouette at the edge of each crown.
// Keep the random stream local so changing a tree never moves a flower bed.
function leafFans(h,type,c){
 const start=seed,k=h/4;
 cyl(0,.513,0,.18*k,1.086,milk,6,.161*k);
 const poplar=type===1,broad=type!==2&&!poplar,r=poplar?.705:broad?1.53:1.06;
 if(poplar)c='438a68';
 if(type===2)c='96b866';
 for(let i=0;i<19;i++){
   const a=2.4*i,y=rand(-.89,.91),l=k*r*sqrt(1-y*y),u=cos(a),v=sin(a),center=h*(poplar?.58:.69)+h*y*(poplar?.44:.36);
   const point=(x,z,dy)=>[u*(l+z*k)-v*k*x,center+k*dy,v*(l+z*k)+u*k*x];
   const color=tint(c,rand(.83,1.08)+.072*y);
   for(let j=-1;j<=1;j++){
     const t=j*.15;
     tri(point(t-.29,-.24,-.19),point(t+.21,-.12,.064),point(t*1.7,rand(.09,.33),rand(.02,.36)),color)
   }
 }
 seed=start
}
function roadsideClear(x,z,margin){
 if(waterAt(x,z,margin)||onRoad(x,z,margin))return false;
 const p=normal(x,z);
 return !blockers.some(b=>dot(p,b.n)>.94&&abs(dot(p,b.right))*R<b.w+margin&&abs(dot(p,b.back))*R<b.d+margin)
}
function plantedStreets(){
 // Preserve sight lines at the named stops and on the bridges.
 const clearView=(x,z)=>!stops.some(([,u,v,a,,d])=>{
   const f=(x-u)*cos(v/R),g=z-v,depth=f*sin(a)+g*cos(a);
   return depth>=-2.39&&depth<=d+2&&abs(f*cos(a)-g*sin(a))<2.23
 });
 const available=(x,z)=>!(abs(x)>116&&z>4&&z<18)&&abs(z)<40.11&&!(x>45&&x<58)&&
  !(x<-21&&x>-51&&z>15)&&!(abs(x)<15.3&&z>17)&&
  !(x>-110&&x<-49&&z>-15.2&&z<9)&&!(x>17&&x<44&&z>-19.65&&z<10)&&
  !(abs(x)<14&&z>-17&&z<11)&&!(x>69&&x<91&&z>-17&&z<11);
 const addTree=(x,z,type=1)=>{
   if(!available(x,z)||!clearView(x,z)||!roadsideClear(x,z,1.02))return;
   // Leave a clear cone in front of the entrance across Yuvileina.
   const nearCinema=abs(x+75)<2&&abs(z+26)<2;
   const height=rand(3.52,5.87);
   const byCafe=abs(x+15.34)<.85&&abs(z+1.53)<1.28;
   tree(x,z,nearCinema||byCafe?1.93:height,type);
   place(x,z,()=>{
     for(let i=0;i<6;i++)tuft(.46*cos(i),.031,.46*sin(i),rand(.167,.411))
   });
 };
 for(const [x,z] of [[13.09,9.88],[-21,6.04],[-20.84,-4.41],[14.1,1.13],[19.48,7.86],[-32,8.98],[27.74,18.47],[-105.74,18.96],[42,18.34],[-16,-12.98],[13.81,-14.14],[3.37,-19.19]])addTree(x,z,0);
 for(const [id,[name,w,path]] of roads.entries()){
   let last=null;
   const list=roadSections(path);
   for(let i=3;i<list.length-2;i+=4){
     const p=list[i],side=(i%8===3?1:-1),toXZ=t=>[R*atan2(t[0],t[1]),R*Math.asin(t[2]/R)];
     const [x,z]=toXZ(p.point(side*(w+1.55),0));
     if(!available(x,z))continue;
     if(i%12!==7&&id!==0)addTree(x,z,i%16===3?0:1);
     if(i%12===7&&roadsideClear(x,z,.79)&&clearView(x,z)){
       place(x,z,()=>{
         orb(0,.31,0,.67,.49,.62,pick(['579264','6aa866','558872']),7,4,.17);
         for(let j=-2;j<=2;j++)poppy(.21*j,.42,.29,.22+rand(0,.19),j%2?paper:tomato)
       })
     }
     // A few uninterrupted utility runs. Project every pole independently.
     if(![2,4,8,10,11,12,18,24,26,29].includes(id)||i%12!==3)continue;
     const [u,v]=toXZ(p.point(w+.73,0));
     if(!available(u,v)||!roadsideClear(u,v,.49)||!clearView(u,v)){last=null;continue}
     const dir=atan2((list[i+1].x-p.x)*cos(v/R),list[i+1].z-p.z);
     place(u,v,()=>{
       cyl(0,2.68,0,.104,5.47,'776d5c',6,.072);
       box(0,5.14,0,1.41,.087,.1,iron);
       for(let j of [-1,0,1])cyl(j*.49,5.27,0,.074,.23,'9cb4ae',5);
       box(0,.69,0,.229,1.27,.213,'b4aa99');
       panel(0,1.72,.121,.237,.361,paper);
       for(let j=0;j<3;j++)panel(0,1.82-j*.06,.129,.173,.027,j?iron:red);
       rod([0,3.9,0],[-.79,4.37,0],.047,iron,4);
       box(-.896,4.34,0,.479,.132,.252,iron);box(-.907,4.26,0,.418,.061,.191,white)
     },dir);
     solid(u,v,.17,.17,5.48);
     const row=[-1,0,1].map(j=>transform(at(u,v,0,dir),[j*.49,5.38,0]));
     if(last&&len(sub(row[1],last[1]))<13)for(let k=0;k<3;k++)ribbon(row[k],last[k],.42+.057*k,.017,ink,9);
     last=row
   }
   finish()
 }
 for(let j=0;j<163;j++)addTree(rand(-half,half),rand(-40.1,39.9),j%3===0?0:1);
 finish();
}
// A pedestrian break between the south entrance of the market and the
// housing at the bend. The orchard and the stalls are interpretive details.
// Keep the awnings and the backs of the market shops accessible from
// both ends. Paving runs to the arcades, planted bays face the street.
function marketWalk(){
 const save=seed;seed=43161;
 patch(16.48,44.27,-17.47,-14.31,.081,(i,j)=>['d3c7b1','d6c9b8','d1c5b2','d9ccba'][(3*i+5*j+floor(i/4))%4],.58);
 for(const z of [-17.36,-15.17])patch(16.63,44.37,z,z+.12,.091,'b1937d',.6);
 for(const x of [19.2,27.7,35.92,42.43]){
   patch(x-.81,x+.81,-19.73,-17.32,.082,'d5c7b0',.62);
   for(let i=0;i<4;i++)patch(x-.81,x+.81,-19.32+i*.54,-19.29+i*.54,.097,'af9981',.52)
 }
 for(const [x,h] of [[21.32,4.8],[25.92,4.13],[31.79,5.02],[37.65,4.51],[41.12,3.96]]){
   tree(x,-18.45,h,0);
   place(x,-18.45,()=>{
     for(let i=0;i<17;i++)tuft(.49*cos(i*2.38),.029,.47*sin(i*2.38),rand(.17,.39))
   })
 }
 for(const x of [23.61,33.95,39.46])bench(x,-17.94,0);
 for(const x of [18.12,28.99,43.35])lantern(x,-17.94);
 planter(30.11,-17.88,.05,'f07555',1.52);
 planter(25.66,-17.68,-.02,'ffe9aa',1.31);
 bin(32.19,-17.85);
 finish();seed=save
}
function marketGarden(){
 marketWalk();
 patch(19.9,42.3,9.62,15.53,.039,'8cbd82',.81);
 patch(20.11,42.21,10.34,11.56,.061,'d0bea4',.94);
 patch(30.78,32.34,7.18,13.33,.075,'e2d1b8',.84);
 patch(35.24,36.66,10.83,15.73,.077,'dec9b3',.63);
 for(const [x,z,a] of [[23.34,12.33,PI],[28.49,12.56,PI-.17],[38.96,9.69,.07]])bench(x,z,a);
 for(let [x,z] of [[21.59,14.35],[25.92,12.56],[33.94,9.47],[38.58,12.98]]){
   roses(x,z);place(x,z,()=>{for(let j=0;j<11;j++)tuft(1.21*sin(j*2.37),.034,1.24*cos(j*2.37),.279)})
 }
 for(let [x,z] of [[23.81,14.74],[28.16,14.54],[36.62,12.88],[41.18,12.42]])tree(x,z,4.49,1);
 for(let x of [21.46,29.5,37.05,42.21])lantern(x,9.81);
 for(let x of [23.8,26.4])place(x,15.47,()=>pickets(0,.03,0,2.59,'528174'));
 finish()
}
