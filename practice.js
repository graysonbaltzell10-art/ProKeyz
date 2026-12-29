'use strict';
window.practice=(()=>{
 const box=$('tempoBox'),bar=$('practice'),canvas=$('roll'),pen=canvas.getContext('2d');
 const seek=$('seekGuide'),bpm=$('bpm'),shift=$('guideKey'),book=$('songBook');
 let events=[],position=-4,tempo=80,running=false,clicking=false,origin=0,next=0,timer,frame,request=0;
 let active,layout,offset=0;
 const scheduled=new Set();
 const clock=()=>ctx?.currentTime||0;
 const beat=()=>position+(clock()-origin)*tempo/60;
 function schedule(){
  const now=clock(),period=60/tempo;
  while(clicking&&origin+(next-position)*period<=now+.09){
   const t=origin+(next-position)*period;
   next++;
   if(t<now-.03)continue;
   const osc=ctx.createOscillator(),env=ctx.createGain();
   osc.frequency.value=1050;
   env.gain.setValueAtTime(.12,t);
   env.gain.exponentialRampToValueAtTime(.0001,t+.044);
   osc.connect(env).connect(ctx.destination);
   scheduled.add(osc);osc.onended=()=>scheduled.delete(osc);
   osc.start(t);osc.stop(t+.05)
  }
 }
 function sync(){
  clearInterval(timer);
  for(const osc of scheduled)osc.stop();
  scheduled.clear();
  origin=clock();
  next=Math.ceil(position-1e-6);
  if(clicking&&(bar.hidden||running)){
   schedule();timer=setInterval(schedule,25)
  }
  $('tick').setAttribute('aria-pressed',clicking);
  $('metroOpen').textContent=clicking?'● '+tempo+' BPM':'Metronome';
  $('runGuide').textContent=running?'Pause':position>=+seek.max?'Replay':position===-4?'Start':'Resume';
  render()
 }
 function pause(){
  if(running)position=beat();
  running=false;sync()
 }
 function stop(){
  clicking=false;pause()
 }
 $('stop').addEventListener('click',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 $('metroOpen').onclick=()=>{
  box.hidden=!box.hidden;
  $('metroOpen').setAttribute('aria-expanded',!box.hidden)
 };
 document.addEventListener('click',e=>{
  if(bar.hidden&&!e.target.closest('#tempoBox,#metroOpen')){
   box.hidden=true;$('metroOpen').setAttribute('aria-expanded',false)
  }
 });
 $('tick').onclick=async()=>{
  if(!clicking)await unlock();
  if(running)position=beat();
  if(bar.hidden)position=0;
  clicking=!clicking;sync()
 };
 bpm.oninput=()=>{
  if(running||clicking&&bar.hidden)position=beat();
  tempo=+bpm.value;$('tempo').value=tempo+' BPM';sync()
 };
 $('runGuide').onclick=async()=>{
  if(running)return pause();
  await unlock();
  if(position>=+seek.max)position=-4;
  running=true;sync()
 };
 $('rewind').onclick=()=>{position=-4;sync()};
 $('guideRange').onclick=()=>{pause();editRange()};
 seek.oninput=()=>{position=+seek.value;sync()};
 for(let i=-24;i<=24;i++)shift.add(new Option(i>0?'+'+i:i===0?'Original':String(i),i));
 shift.onchange=()=>{offset=+shift.value;render()};
 function measure(){
  if(bar.hidden)return;
  const rect=$('keyboard').getBoundingClientRect(),top=seek.getBoundingClientRect().bottom+6;
  const parent=stage.getBoundingClientRect(),w=rect.width,h=Math.max(1,rect.top-top);
  Object.assign(canvas.style,{left:rect.left-parent.left+'px',top:top-parent.top+'px',width:w+'px',height:h+'px'});
  const scale=Math.min(2,devicePixelRatio);
  canvas.width=w*scale;canvas.height=h*scale;pen.setTransform(scale,0,0,scale,0,0);
  const cols=new Map();
  for(const [n,key] of keys){
   const r=key.getBoundingClientRect();
   cols.set(n,{x:r.left-rect.left,w:r.width})
  }
  layout={w,h,cols};render()
 }
 new ResizeObserver(measure).observe($('keyboard'));
 new ResizeObserver(measure).observe(bar);
 new MutationObserver(measure).observe($('keyboard'),{childList:true});
 function clearKey(){
  active?.classList.remove('target');active=null
 }
 function render(){
  cancelAnimationFrame(frame);clearKey();
  if(bar.hidden||!layout)return;
  const p=running?beat():position;
  if(running&&p>=+seek.max){position=+seek.max;running=false;sync();return}
  seek.value=p;
  const {w,h,cols}=layout,unit=h/4;
  pen.clearRect(0,0,w,h);
  pen.fillStyle='#ffffff36';
  for(let b=Math.ceil(p);b<p+4;b++)pen.fillRect(0,h-(b-p)*unit,w,1);
  let cue='';
  for(const [start,key,d] of events){
   if(start+d<=p)continue;
   const n=key+offset,col=cols.get(n),label=note(n),due=start<=p;
   if(!cue)cue=(due?'Play ':'Next ')+label+(!col?' · out of range':'');
   if(start>p+4)break;
   if(!col)continue;
   if(due){active=keys.get(n);active.classList.add('target')}
   const bottom=h-(start-p)*unit,height=Math.max(3,d*unit-2);
   pen.fillStyle=due?'#ffdf8c':black(n)?'#ccbaff':'#8ee8da';
   pen.beginPath();pen.roundRect(col.x+1,bottom-height,Math.max(2,col.w-2),height,5);pen.fill();
   if(height>=12&&col.w>=12){
    pen.fillStyle='#17182a';pen.font='bold 11px system-ui';pen.textAlign='center';
    pen.fillText(label,col.x+col.w/2,Math.min(h-3,bottom-3),col.w-2)
   }
  }
  const text=p>=+seek.max?'Finished!':p<0&&running?Math.ceil(-p)+' · '+cue:cue;
  if($('cue').textContent!==text)$('cue').textContent=text;
  if(running)frame=requestAnimationFrame(render)
 }
 $('songs').onclick=()=>{$('guidedOnly').checked=true;$('browseSongs').click()};
 $('changeSong').onclick=()=>{pause();$('songs').click()};
 $('exitGuide').onclick=()=>{
  bar.hidden=canvas.hidden=box.hidden=true;
  stage.classList.remove('learning');$('tempoHome').append(box);
  layout=null;stop();$('metroOpen').setAttribute('aria-expanded',false);$('songs').focus()
 };
 book.addEventListener('close',()=>request++);
 async function open(i,title,kind){
  const token=++request;
  $('songCount').textContent='Loading guide…';
  try{
   const response=await fetch('songs/guides/'+Math.floor(i/100)+'.json?v=1');
   if(!response.ok)throw Error();
   const data=(await response.json())[i];
   if(token!==request||!book.open)return;
   if(!data?.length)throw Error();
   events=[];
   for(let j=0;j<data.length;j+=3)events.push([data[j]/24,data[j+1],data[j+2]/24]);
   const last=events.at(-1);
   seek.max=last[0]+last[2];position=-4;running=false;offset=0;shift.value='0';
   panel(false);book.close();window.songDetective.reset();
   $('guideTitle').textContent=(kind===2?'Even beat · ':'')+title;
   $('tempoSlot').append(box);
   bar.hidden=canvas.hidden=box.hidden=false;
   stage.classList.add('learning');
   sync();measure();$('runGuide').focus()
  }catch{if(token===request)$('songCount').textContent='Guide unavailable. Tap the song to retry.'}
 }
 return {open}
})();
