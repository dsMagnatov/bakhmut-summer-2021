// Memories of places. Near a place there is only a small button with its name.
// The story opens when somebody asks for it, types itself in active time, so
// it waits while a dialog is open, and folds back to the button.
const readingMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reading={id:-1,candidate:-1,dwell:0,entryDelay:0,state:'idle',count:0,wait:0};
const readingOpen=()=>reading.state==='playing'||reading.state==='finished';
function readingState(state){
 reading.state=state;$('#recollection').className=state;
 const title=reading.id<0?'':notes[reading.id].title;
 $('#memory').ariaLabel=state==='offer'?'Прочитати спогад: '+title:state==='playing'?'Показати весь текст':title+'. Відкрити спогад і джерело'
}
function resetReading(){
 reading.id=reading.candidate=-1;reading.dwell=reading.entryDelay=0;readingState('idle');
 $('#recollection').hidden=true;$('#readableMemory').textContent=''
}
function paintReading(){
 const message=notes[reading.id].text;
 // Retain the invisible suffix for stable word wrapping.
 $('#typed').textContent=message.slice(0,reading.count);$('#unwritten').textContent=message.slice(reading.count)
}
function offerReading(id){
 reading.id=reading.candidate=id;reading.dwell=reading.count=0;
 $('#memoryTitle').textContent=notes[id].title;$('#readableMemory').textContent='';$('#recollection').hidden=false;readingState('offer')
}
function openReading(){
 const id=reading.id,story=notes[id];if(id<0)return;
 reading.count=0;reading.wait=.09;$('#readableMemory').textContent=story.title+'. '+story.text;
 const shot=snapshot(story);$('#memoryShot').hidden=!shot;
 if(shot){$('#memoryPhoto').src=shot.src;$('#memoryPhoto').alt=shot.about;$('#memoryAbout').textContent=shot.about;$('#memoryCredit').textContent=shot.by}
 readingState('playing');if(readingMotion.matches)finishReading();else paintReading()
}
function finishReading(){reading.count=notes[reading.id].text.length;paintReading();readingState('finished')}
function closeReading(){if(readingOpen())offerReading(reading.id)}
function updateReading(id,dt){
 reading.entryDelay=max(0,reading.entryDelay-dt);
 // Ignore fleeting entries at a boundary. An open story also stays for a few
 // steps beyond it, so that nobody loses the line.
 if(id!==reading.candidate){reading.candidate=id;reading.dwell=0}
 reading.dwell+=dt;
 if(id!==reading.id&&!reading.entryDelay&&reading.dwell>=(readingOpen()?3.5:id<0?1.1:.27)){if(id<0)resetReading();else offerReading(id)}
 if(reading.state!=='playing')return;
 const story=notes[reading.id].text,before=reading.count;reading.wait-=dt;
 while(reading.wait<=0&&reading.count<story.length){
  const c=story[reading.count++];
  reading.wait+=/[.!?…]/.test(c)?.29:/[,—]/.test(c)?.135:.044
 }
 if(before!==reading.count)paintReading();
 if(reading.count===story.length)readingState('finished')
}
function initReading(){
 $('#recollection').hidden=true;$('#readingControl').onclick=closeReading;
 readingMotion.addEventListener?.('change',()=>{if(reading.state==='playing')finishReading()})
}
