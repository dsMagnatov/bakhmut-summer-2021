// Memories of places. A round button hangs on every memorable building. The
// story opens on request, types itself in active time, so it waits while a
// dialog is open, and goes when it is closed or left behind.
const readingMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reading={id:-1,state:'idle',count:0,wait:0,from:null};
const readingOpen=()=>reading.state!=='idle';
function readingState(state){reading.state=state;$('#recollection').className=state;$('#recollection').hidden=state==='idle'}
function resetReading(){reading.id=-1;$('#readableMemory').textContent='';readingState('idle')}
const closeReading=resetReading;
function paintReading(){
 const message=notes[reading.id].text;
 // Retain the invisible suffix for stable word wrapping.
 $('#typed').textContent=message.slice(0,reading.count);$('#unwritten').textContent=message.slice(reading.count)
}
function openReading(id){
 const story=notes[id];if(!story)return;
 // On a small screen there is room for one text at a time.
 if(smallScreen())scenes.quiet();
 reading.id=id;reading.count=0;reading.wait=.09;reading.from=player.n;
 $('#memoryTitle').textContent=story.title;$('#readableMemory').textContent=story.title+'. '+story.text;
 $('#memorySource').href=story.url;$('#memorySource').textContent=story.ref+' ↗';
 const shot=snapshot(story);$('#memoryShot').hidden=!shot;
 if(shot){$('#memoryPhoto').src=shot.src;$('#memoryPhoto').alt=shot.about;$('#memoryAbout').textContent=shot.about;$('#memoryCredit').textContent=shot.by}
 readingState('playing');if(readingMotion.matches)finishReading();else paintReading();if(id===0)chime()
}
function finishReading(){reading.count=notes[reading.id].text.length;paintReading();readingState('finished')}
function updateReading(dt){
 if(!readingOpen())return;
 // Whoever walks on has read enough.
 if(len(sub(player.n,reading.from))*R>5){resetReading();return}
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
 // A touch on the page shows the rest of the text at once.
 $('#memory').onclick=e=>{if(reading.state==='playing'&&!e?.target?.closest?.('a'))finishReading()};
 readingMotion.addEventListener?.('change',()=>{if(reading.state==='playing')finishReading()})
}
