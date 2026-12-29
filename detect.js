'use strict';
window.songDetective=(()=>{
 const book=$('songBook'),list=$('songList'),toggle=$('detect'),bubble=$('songBubble');
 const recent=[],upper=[];
 let catalog,index,loading,fetchTitles,searchText,groupTimer,hideTimer,top,last=0,attack=0;
 let lastGuess='',nextGuess=0,lastPraise=-1,retryAt=0;
 const phrases=['You made that melody sparkle!','My little heart is dancing.','I could listen to you all day.','That was lovely. Encore?','You make those keys sing!'];
 const personal={whale:'That was a whale of a performance!',bunny:'You put a hop in my step!',cat:'That deserves a very loud purr.',dog:'My tail’s keeping time!',frog:'A standing ovation from the pond!',penguin:'You got my flippers clapping!',owl:'What a hoot. Play it again!',fox:'My ears perked right up!',bear:'That deserves a bear hug!',octopus:'All eight arms are clapping!'};
 const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 async function request(file){
  const response=await fetch('songs/'+file+'?v=15000-2');
  if(!response.ok)throw Error('Song library unavailable');
  return response
 }
 function titles(){
  return fetchTitles??=request('titles.json').then(r=>r.json()).then(data=>catalog=data)
   .catch(err=>{fetchTitles=null;throw err})
 }
 function load(){
  if(index||loading||Date.now()<retryAt)return;
  loading=Promise.all([titles(),request('matches.bin').then(r=>r.arrayBuffer())])
   .then(([,data])=>{
    if(!data.byteLength||data.byteLength%6)throw Error('Incomplete song library');
    index=new DataView(data);
    if(performance.now()-last<3000){
     for(let offset=0;offset<=recent.length-9;offset++)check(offset)
    }
   }).catch(()=>{retryAt=Date.now()+30000;$('browseSongs').title='Recognition unavailable. Retry in 30 seconds.'})
   .finally(()=>{loading=null})
 }
 function fingerprint(line,count){
  let h=2166136261;
  for(let i=line.length-count+1;i<line.length;i++)h=Math.imul(h^(line[i]-line[i-1]+128),16777619);
  return h>>>0
 }
 function match(line){
  if(line.length<9)return;
  const opening=catalog.openings[fingerprint(line,9)];
  if(opening)return opening;
  if(line.length<12)return;
  const phrase=line.slice(-12);
  if(new Set(phrase).size<4||new Set(phrase.slice(1).map((n,i)=>n-phrase[i])).size<3)return;
  const code=fingerprint(line,12);
  // Sorted 6-byte records: interval fingerprint and title index, little endian.
  let lo=0,hi=index.byteLength/6-1;
  while(lo<=hi){
   const mid=(lo+hi)>>>1,value=index.getUint32(mid*6,true);
   if(value===code)return catalog.songs[index.getUint16(mid*6+4,true)]?.[0];
   if(value<code)lo=mid+1;else hi=mid-1
  }
 }
 function check(offset=0){
  if(document.getElementById('practice')?.hidden===false||!index||!toggle.checked||performance.now()<nextGuess||document.querySelector('dialog[open]'))return;
  const title=match(recent.slice(0,recent.length-offset))||match(upper.slice(0,Math.max(0,upper.length-offset)));
  if(!title||title===lastGuess)return;
  lastGuess=title;nextGuess=performance.now()+35000;
  const actor=sceneActor(),choices=personal[actor]?[personal[actor],...phrases]:phrases;
  const choice=(lastPraise+1)%choices.length;
  lastPraise=choice;
  $('songGuess').textContent='Oh, is that “'+title+'”?';
  $('praise').textContent=choices[choice];
  bubble.classList.toggle('solo',!pets[actor]);
  bubble.hidden=false;
  if(pets[actor])animatePet($('pet'),true);
  hideTimer=setTimeout(()=>bubble.hidden=true,6200)
 }
 function reset(){
  clearTimeout(groupTimer);clearTimeout(hideTimer);bubble.hidden=true;
  recent.length=upper.length=0;top=null;last=0
 }
 function finish(){
  if(top==null)return;
  recent.push(top);
  // A second pass drops isolated bass attacks beneath the melody.
  if(!upper.length||top>=Math.max(...upper.slice(-4))-10)upper.push(top);
  else if(recent.length>=4&&recent.slice(-4).every(n=>n<Math.max(...upper.slice(-4))-9))upper.length=0;
  for(const line of [recent,upper])if(line.length>16)line.shift();
  top=null;check()
 }
 function hear(n){
  if(!toggle.checked||book.open)return;
  const now=performance.now();
  if(now-last>3500){
   recent.length=upper.length=0;top=null;
   if(now>=nextGuess)lastGuess=''
  }
  last=now;load();
  clearTimeout(groupTimer);
  if(top!=null&&now-attack>48)finish();
  if(top==null)attack=now;
  top=Math.max(top??n,n);
  groupTimer=setTimeout(finish,50)
 }
 toggle.checked=prefs.detect!==false;
 toggle.onchange=()=>{prefs.detect=toggle.checked;savePrefs();reset()};
 function filter(){
  if(!catalog)return;
  const query=normalize($('songSearch').value.trim()).split(/\s+/);
  searchText??=catalog.songs.map(([title,author,s])=>normalize(title+' '+author+' '+catalog.sources[s]));
  const found=[];
  catalog.songs.forEach((_,i)=>{
   if((!$('guidedOnly').checked||+catalog.guides[i])&&query.every(q=>searchText[i].includes(q)))found.push(i)
  });
  list.replaceChildren();list.scrollTop=0;
  $('songCount').textContent=found.length.toLocaleString()+(found.length===1?' match':' matches');
  let cursor=0;
  const more=document.createElement('button');
  more.textContent='Show more';
  function appendPage(){
   more.remove();
   for(const i of found.slice(cursor,cursor+80)){
    const [title,author,source]=catalog.songs[i],kind=+catalog.guides[i];
    const row=document.createElement(kind?'button':'div'),sub=document.createElement('span'),label=document.createElement('b');
    row.className='songRow';
    row.textContent=title;sub.textContent=author||catalog.sources[source];
    label.textContent=['Recognition only','Melody ›','Even beat ›'][kind];
    if(kind)row.onclick=()=>window.practice.open(i,title,kind);
    row.append(sub,label);list.append(row)
   }
   cursor+=80;
   if(cursor<found.length)list.append(more)
  }
  more.onclick=appendPage;appendPage()
 }
 $('browseSongs').onclick=async()=>{
  reset();book.showModal();$('songSearch').focus();$('songCount').textContent='Loading titles…';
  try{await titles();filter()}catch{$('songCount').textContent='Could not load titles. Reopen this list to retry.'}
 };
 $('guidedOnly').onchange=filter;
 $('songSearch').oninput=filter;
 book.querySelector('.close').onclick=()=>book.close();
 return {hear,reset}
})();
