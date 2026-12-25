// Reading uses active elapsed time, independently of the physics timestep.
// No pending timers can keep typing after a dialog opens or the player leaves.
const readingMotion=matchMedia('(prefers-reduced-motion: reduce)');
const readingTouch=matchMedia('(pointer: coarse)');
function readingNarrow(){
 return readingTouch.matches||innerWidth<=760||(innerHeight<=509&&innerWidth<=1024)
}
const reading={id:-1,candidate:-1,dwell:0,entryDelay:0,state:'idle',count:0,wait:0,offset:0,travel:0,narrow:false};
function readingState(state){
 reading.state=state;
 $('#recollection').className=state;
 const control=$('#readingControl');
 control.title=state==='playing'?'Призупинити спогад':state==='paused'?'Продовжити спогад':'Повторити спогад';
 control.ariaLabel=control.title
}
function resetReading(){
 reading.id=reading.candidate=-1;
 reading.dwell=reading.entryDelay=0;reading.state='idle';
 $('#recollection').hidden=true;
 $('#readableMemory').textContent=''
}
function paintReading(){
 const message=notes[reading.id].text;
 // Retain the invisible suffix for stable word wrapping and ticker width.
 $('#typed').textContent=message.slice(0,reading.count);
 $('#unwritten').textContent=message.slice(reading.count)
}
function moveReading(offset){
 reading.offset=offset;
 $('#memoryLine').style.transform=offset?'translate3d('+(-offset).toFixed(2)+'px,0,0)':''
}
function measureReading(){
 const track=$('#memoryLine'),view=$('#memoryWindow');
 const narrow=readingNarrow();
 if(reading.id<0)return;
 const progress=reading.travel?reading.offset/reading.travel:0;
 const changed=narrow!==reading.narrow;
 reading.narrow=narrow;
 if(readingMotion.matches){
   reading.count=notes[reading.id].text.length;
   paintReading();moveReading(0);readingState('still');return
 }
 if(reading.state==='still')readingState('finished');
 if(!narrow){
   moveReading(0);
   if(reading.count===notes[reading.id].text.length)readingState('finished');
   return
 }
 if(reading.state==='finished')return;
 const width=view.clientWidth||innerWidth-108;
 const length=track.offsetWidth||notes[reading.id].text.length*7;
 reading.travel=max(0,length-width);
 // Start moving only when enough characters have appeared to fill the slot.
 reading.lead=clamp(.84*width/length,.05,1);
 moveReading(changed?max(0,length*reading.count/notes[reading.id].text.length-width):reading.travel*progress)
}
function startReading(id){
 const story=notes[id];
 reading.id=reading.candidate=id;
 reading.dwell=reading.count=reading.travel=0;
 reading.wait=.09;reading.tail=0;
 $('#memoryTitle').textContent=story.title;
 $('#memory').ariaLabel=story.title+'. Відкрити спогад і джерело';
 $('#readableMemory').textContent=story.title+'. '+story.text;
 const shot=snapshot(story);
 $('#memoryShot').hidden=!shot;
 if(shot){$('#memoryPhoto').src=shot.src;$('#memoryPhoto').alt=shot.about;$('#memoryAbout').textContent=shot.about;$('#memoryCredit').textContent=shot.by}
 $('#recollection').hidden=false;
 readingState('playing');
 moveReading(0);paintReading();measureReading()
}
function updateReading(id,dt){
 reading.entryDelay=max(0,reading.entryDelay-dt);
 // Ignore fleeting entries at a boundary. A brief step out and back keeps
 // the current text, including a manual pause and the exact reading position.
 if(id!==reading.candidate){reading.candidate=id;reading.dwell=0}
 reading.dwell+=dt;
 if(id!==reading.id){
   if(id<0){if(reading.dwell>=1.1)resetReading()}
   else if(reading.dwell>=.27&&!reading.entryDelay)startReading(id)
 }
 if(reading.state!=='playing')return;
 const story=notes[reading.id].text;
 if(reading.count<story.length){
   reading.wait-=dt;
   const before=reading.count;
   while(reading.wait<=0&&reading.count<story.length){
     const c=story[reading.count++];
     reading.wait+=/[.!?…]/.test(c)?.29:/[,—]/.test(c)?.135:.044
   }
   if(before!==reading.count)paintReading()
 }
 if(reading.narrow){
   if(reading.count>=story.length*reading.lead&&reading.offset<reading.travel){
     moveReading(min(reading.travel,reading.offset+dt*46))
   }
   if(reading.offset<reading.travel||reading.count<story.length)return;
   reading.tail+=dt;
   if(reading.tail<3.4)return
 }
 if(reading.count===story.length)readingState('finished')
}
function initReading(){
 $('#recollection').hidden=true;
 $('#readingControl').onclick=()=>{
   if(reading.id<0)return;
   if(reading.state==='finished')startReading(reading.id);
   else if(reading.state==='playing')readingState('paused');
   else if(reading.state==='paused')readingState('playing')
 };
 readingMotion.addEventListener?.('change',measureReading);
 readingTouch.addEventListener?.('change',measureReading);
 document.fonts?.ready.then(measureReading)
}
