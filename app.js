'use strict';
const stage=document.querySelector('main');
const gallery=$('gallery');
$('scenes').onclick=()=>{
 panel(false);
 $('views').replaceChildren();
 for(const option of $('scene').options){
  const card=document.createElement('button'),image=document.createElement('canvas');
  image.setAttribute('aria-hidden','true');
  landscape(image,option.value,true);
  const label=document.createElement('span');
  label.textContent=option.text;
  card.append(image,label);
  card.setAttribute('aria-pressed',String(option.selected));
  card.onclick=()=>{prefs.scene=option.value;apply();gallery.close()};
  $('views').append(card)
 }
 gallery.showModal();
 gallery.querySelector('[aria-pressed=true]').focus()
};
$('closeGallery').onclick=()=>gallery.close();
function immersive(active){
 panel(false);
 stage.classList.toggle('immersive',active);
 for(const el of stage.querySelectorAll('header .brand,header .row > :not(#focusMode),section,footer'))el.inert=active;
 const toggle=$('focusMode');
 toggle.setAttribute('aria-pressed',String(active));
 toggle.title=active?'Show controls (Esc)':'Hide controls and play';
 toggle.querySelector('span').textContent=active?'Show controls':'Immersive'
}
$('focusMode').onclick=()=>immersive(!stage.classList.contains('immersive'));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.querySelector('dialog[open]'))immersive(false)
});
function atmosphere(){
 const air=$('air');
 air.replaceChildren();
 stage.dataset.motion=prefs.motion;
 stage.dataset.scene=prefs.scene;
 if(prefs.motion==='off'||prefs.scene==='plain')return;
 for(let i=0;i<(prefs.motion==='gentle'?10:32);i++){
  const mote=document.createElement('i');
  mote.style.cssText='left:'+((i*37)%100)+'%;top:'+((i*23)%92)+'%;animation-duration:'+(8+i%9)+'s;animation-delay:-'+(i%13)+'s';
  air.append(mote)
 }
}
function lightKey(n,velocity){
 if(prefs.motion==='off'||!keys.has(n))return;
 const key=keys.get(n),ray=document.createElement('i');
 const height=(prefs.motion==='gentle'?4:9)*(0.5+velocity/127);
 ray.style.cssText='left:'+key.style.left+';width:'+key.style.width+';height:'+height+'cqw';
 ray.className='ray';
 ray.onanimationend=()=>ray.remove();
 const trails=$('trails');
 if(trails.childElementCount>=40)trails.firstChild.remove();
 trails.append(ray)
}
$('scene').onchange=()=>{prefs.scene=$('scene').value;apply()};
let lastLandscape;
function apply(){
 window.songDetective?.reset();
 for(const id of ['trigger','motionLevel','hat','glasses'])$(id).value=prefs[id==='motionLevel'?'motion':id];
 $('showNote').checked=prefs.showNote;
 $('scene').value=prefs.scene;
 if(!$('scene').selectedOptions.length)$('scene').value=prefs.scene=defaults.scene;
 $('scenes').querySelector('span').textContent=$('scene').selectedOptions[0].text;
 if(stage.dataset.motion!==prefs.motion||stage.dataset.scene!==prefs.scene)atmosphere();
 $('trails').replaceChildren();
 root.dataset.mode=prefs.mode;document.querySelector('main').classList.toggle('light',prefs.mode==='light');
 $('theme').title=prefs.mode==='dark'?'Switch to light mode':'Switch to dark mode';
 $('theme').setAttribute('aria-label',$('theme').title);
 for(const k of ['accent','highlight','tint'])$(k).style.setProperty('--swatch',prefs[k]);
 resetMotion();
 updateStudio();
 root.style.setProperty('--accent',prefs.accent);root.style.setProperty('--keys',prefs.highlight);
 for(const [key,prop] of [['accent','--contrast'],['highlight','--note-ink']]){
  const lum=prefs[key].slice(1).match(/../g).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*((parseInt(v,16)/255+.055)/1.055)**2.4,0);
  root.style.setProperty(prop,lum>.18?'#090910':'white')
 }
 const background=[prefs.scene,prefs.mode,prefs.accent].join();
 if(lastLandscape!==background){
  try{landscape();lastLandscape=background}catch(e){console.warn(e)}
 }
 savePrefs();
}
$('theme').onclick=()=>{prefs.mode=prefs.mode==='dark'?'light':'dark';apply()};
$('reset').onclick=()=>{
 const {mode,piano,advanced,manualRange,showNote,transpose,middleC,detect}=prefs;
 prefs={...defaults,mode,piano,advanced,manualRange,showNote,transpose,middleC,detect};apply()
};
function panel(open){$('settings').hidden=!open;$('colors').setAttribute('aria-expanded',String(open))}
$('colors').onclick=()=>panel($('settings').hidden);
document.addEventListener('click',e=>{if(!e.composedPath().some(el=>el.matches?.('#settings,#colors,dialog')))panel(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))panel(false)});
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{$('full').title='Press F11 to enter full screen'}};
apply();
const keys=new Map(),voices=new Set(),held=new Map(),pedals=new Set(),ports=new Map();
const setup=$('setup'),button=$('connect'),selector=$('type');
const types=[
 ['Yamaha C5','yc',1],['Steinway B','sb',1],['Kawai Grand','kg',1],
 ['Knight Upright','kn',1],['Yamaha Upright','yu',1],['Kawai Upright','ku',1],
 ['Velvet C5','yc',.17],['Bright Steinway','sb',2.1],['Mellow Grand','kg',.24],
 ['Midnight Knight','kn',.15],['Bright Upright','yu',2.2],['Soft Upright','ku',.28]
];
let ctx,master,boost,midi,loading=false,error='',samples=new Map(),nearest=[],tone=1,bank='';
const catalog=[["80s FM Piano", "r0", "Sampled keys"], ["Clavisynth", "r1", "Sampled keys"], ["Pipe Organ", "r2", "Sampled keys"], ["Renaissance", "r3", "Sampled keys"], ["English Harpsi", "r4", "Sampled keys"], ["Italian Harpsi", "r5", "Sampled keys"], ["Folk Harp", "r6", "Strings"], ["Concert Harp", "r7", "Strings"], ["\u0110\u00e0n Tranh", "r8", "Strings"], ["Strumstick", "r9", "Strings"], ["Vibraphone", "r10", "Mallets & bells"], ["Marimba", "r11", "Mallets & bells"], ["Xylophone", "r12", "Mallets & bells"], ["Balafon", "r13", "Mallets & bells"], ["Glockenspiel", "r14", "Mallets & bells"], ["Tubular Bells", "r15", "Mallets & bells"], ["Kalimba", "r16", "Mallets & bells"], ["Hand Chimes", "r17", "Mallets & bells"], ["Tenor Sax", "r18", "Winds"], ["Ocarina", "r19", "Winds"], ["Alto Recorder", "r20", "Winds"], ["Harmonica", "r21", "Winds"], ["Wine Glass", "r22", "Glass & drums"], ["Timpani", "r23", "Glass & drums"], ["Night Drive", "s0", "80s electric keys"], ["Tine Machine", "s1", "80s electric keys"], ["Neon Suit", "s2", "80s electric keys"], ["Glass FM", "s3", "80s electric keys"], ["Mall Radio", "s4", "80s electric keys"], ["Silver Tines", "s5", "80s electric keys"], ["Tape Deck", "s6", "80s electric keys"], ["Studio 84", "s7", "80s electric keys"], ["Chorus Keys", "s8", "80s electric keys"], ["Blue Hour", "s9", "80s electric keys"], ["Laser Lead", "s10", "Synth leads"], ["Soft Pulse", "s11", "Synth leads"], ["Arcade Lead", "s12", "Synth leads"], ["Sunset Synth", "s13", "Synth leads"], ["Ribbon Lead", "s14", "Synth leads"], ["Saw Stack", "s15", "Synth leads"], ["Velvet Lead", "s16", "Synth leads"], ["Analog Brass", "s17", "Synth leads"], ["High Voltage", "s18", "Synth leads"], ["Stadium Lead", "s19", "Synth leads"], ["Daybreak", "s20", "Atmospheric pads"], ["Glacier", "s21", "Atmospheric pads"], ["Low Clouds", "s22", "Atmospheric pads"], ["Deep Space", "s23", "Atmospheric pads"], ["Moonlit", "s24", "Atmospheric pads"], ["Bloom", "s25", "Atmospheric pads"], ["Cathedral", "s26", "Atmospheric pads"], ["Halo Pad", "s27", "Atmospheric pads"], ["Airwaves", "s28", "Atmospheric pads"], ["Aurora", "s29", "Atmospheric pads"], ["Sub Bass", "s30", "Synth bass"], ["Rubber Bass", "s31", "Synth bass"], ["Tape Bass", "s32", "Synth bass"], ["Funk Pulse", "s33", "Synth bass"], ["Metro Bass", "s34", "Synth bass"], ["Disco Bass", "s35", "Synth bass"], ["Acid Drop", "s36", "Synth bass"], ["Racing Bass", "s37", "Synth bass"], ["Square Sub", "s38", "Synth bass"], ["Wire Bass", "s39", "Synth bass"], ["Crystal Bell", "s40", "Plucks & bells"], ["Wind Chime", "s41", "Plucks & bells"], ["Toy Box", "s42", "Plucks & bells"], ["Ice Drops", "s43", "Plucks & bells"], ["Dream Pluck", "s44", "Plucks & bells"], ["Copper String", "s45", "Plucks & bells"], ["Pixel Harp", "s46", "Plucks & bells"], ["Clockwork", "s47", "Plucks & bells"], ["Rain Pluck", "s48", "Plucks & bells"], ["Bamboo", "s49", "Plucks & bells"], ["Warm Organ", "s50", "Organs"], ["Jazz Club", "s51", "Organs"], ["Gospel Keys", "s52", "Organs"], ["Reed Organ", "s53", "Organs"], ["Rotor Keys", "s54", "Organs"], ["Fairground", "s55", "Organs"], ["Rock Organ", "s56", "Organs"], ["Hollow Pipe", "s57", "Organs"], ["Soul Keys", "s58", "Organs"], ["Sunlit Organ", "s59", "Organs"], ["Bubble Pop", "s60", "Arcade & FX"], ["Laser Zap", "s61", "Arcade & FX"], ["Power Up", "s62", "Arcade & FX"], ["Space Radio", "s63", "Arcade & FX"], ["Bit Crush", "s64", "Arcade & FX"], ["Robot Talk", "s65", "Arcade & FX"], ["Pocket Game", "s66", "Arcade & FX"], ["Dive Bomb", "s67", "Arcade & FX"], ["Star Jump", "s68", "Arcade & FX"], ["Alien Echo", "s69", "Arcade & FX"]];
const categories=['Grand pianos','Upright pianos','Grand presets','Upright presets'].flatMap(name=>Array(3).fill(name));
for(const [name,key,category] of catalog){
 types.push([name,key,1]);categories.push(category);
}
for(const cat of new Set(categories)){
 const group=document.createElement('optgroup');group.label=cat;
 types.forEach(([name],i)=>{if(categories[i]===cat)group.append(new Option(name,i))});
 selector.append(group);$('family').append(new Option(cat,cat))
}
function results(){
 const list=$('choices'),query=$('find').value.trim().toLowerCase().replace(/['’]/g,'');
 list.replaceChildren();
 types.forEach(([name],i)=>{
  const category=categories[i];
  if(($('family').value&&category!==$('family').value)||!(name+' '+category).toLowerCase().includes(query))return;
  const item=document.createElement('button');
  item.textContent=name;item.dataset.index=i;item.setAttribute('aria-pressed',String(i===selected));
  const label=document.createElement('span');label.textContent=category;item.append(label);
  item.onclick=async()=>{
   if(pending)return;
   $('picked').textContent='Loading '+name+'…';
   try{
    await sound(i);
    $('picked').textContent=name;
    for(const el of list.children)el.setAttribute('aria-pressed',String(+el.dataset.index===i));
    $('preview').click()
   }catch{$('picked').textContent='Could not load sound. Try again.'}
  };
  list.append(item)
 });
 if(!list.children.length)list.textContent='No matching sounds. Try another name or group.';
}
$('find').oninput=$('family').onchange=results;
$('browse').onclick=()=>{
 panel(false);$('picked').textContent=types[selected][0];results();$('library').showModal();$('find').focus()
};
$('done').onclick=()=>$('library').close();
let selected=types.findIndex(t=>t[0]===prefs.piano);
if(selected<0)selected=0;
selector.value=selected;
const title=document.querySelector('h1');
function fitTitle(){
 title.style.fontSize=Math.min(6.1,86/title.textContent.length)+'cqw';
 $('category').textContent=categories[selected]
}
title.textContent=types[selected][0];fitTitle();
let middleOctave=4;
const note=n=>n==null?'—':['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][((n%12)+12)%12]+(Math.floor(n/12)-5+middleOctave);
const black=n=>[1,3,6,8,10].includes(n%12);
let range=[21,108],low,high,device,manual=false;
function buildKeys(container,a,b,register){
 container.replaceChildren();
 let count=0;
 for(let n=a;n<=b;n++)if(!black(n))count++;
 let pos=black(a)?.313:0;
 count+=pos+(black(b)?.313:0);
 for(let n=a;n<=b;n++){
  const k=document.createElement('div'),dark=black(n);
  k.className=dark?'key black':'key';
  k.style.left=(pos-(dark?.313:0))*100/count+'%';
  k.style.width=(dark?.626:1)*100/count+'%';
  if(!dark)pos++;
  k.dataset.note=n;container.append(k);register?.set(n,k);
 }
}
function keyboard(a,b){
 window.songDetective?.reset();
 range=[a,b];keys.clear();clearNotes();
 buildKeys($('keyboard'),a,b,keys);
 describeRange();
 draw();
}
function describeRange(){
 const [a,b]=range;
 $('range').textContent=(b-a+1)+' keys · '+note(a)+' – '+note(b);
 $('deck').setAttribute('aria-label',$('range').textContent);
}
let noteTimer,chordStart=-Infinity,chord=[];
function clearNotes(){
 clearTimeout(noteTimer);chord=[];$('notes').replaceChildren();
 $('pet').classList.remove('lift')
}
$('showNote').onchange=()=>{
 prefs.showNote=$('showNote').checked;clearNotes();savePrefs()
};
function setTranspose(value){
 value=Math.max(-transposeLimit,Math.min(transposeLimit,value));
 if(value!==prefs.transpose){
  prefs.transpose=value;
  clearNotes();
  savePrefs()
 }
 $('shift').value=(value>0?'+':'')+value;
 $('transposeReset').classList.toggle('shifted',value!==0);
 $('transposeDown').disabled=value<=-transposeLimit;
 $('transposeUp').disabled=value>=transposeLimit
}
$('transposeDown').onclick=e=>setTranspose(prefs.transpose-(e.shiftKey?12:1));
$('transposeUp').onclick=e=>setTranspose(prefs.transpose+(e.shiftKey?12:1));
$('transposeReset').onclick=()=>setTranspose(0);
setTranspose(prefs.transpose);
function showPlayedNote(n){
 if(!prefs.showNote||!keys.has(n))return;
 const now=performance.now();
 if(!chord.length||now-chordStart>65){chord=[];chordStart=now}
 if(!chord.includes(n))chord.push(n);
 chord.sort((a,b)=>a-b);
 const badge=document.createElement('span');
 badge.className='noteBadge';
 badge.textContent=chord.map(key=>note(key+prefs.transpose)).join('  ');
 const key=keys.get(chord[Math.floor(chord.length/2)]);
 badge.style.left=(parseFloat(key.style.left)+parseFloat(key.style.width)/2)+'%';
 const notes=$('notes');
 notes.replaceChildren(badge);
 const edge=badge.offsetWidth/2;
 badge.style.left='clamp('+edge+'px,'+badge.style.left+',100% - '+edge+'px)';
 const pet=$('pet'),animal=pet.getBoundingClientRect(),label=badge.getBoundingClientRect();
 if(animal.left<label.right&&label.left<animal.right&&prefs.motion!=='off')pet.classList.add('lift');
 clearTimeout(noteTimer);
 noteTimer=setTimeout(clearNotes,1800)
}
function guidedRange(){
 let saved;
 if(device)try{saved=JSON.parse(localStorage.getItem('prokeyz.range.'+device))}catch{}
 return validRange(saved)?saved:null
}
const editor=$('manualRange'),from=$('rangeLow'),to=$('rangeHigh'),size=$('keyCount');
$('middleC').value=['3','4','5'].includes(prefs.middleC)?prefs.middleC:'auto';
function refreshOctaves(){
 const automatic=/\bkeystation\s*49e\b/i.test(ports.get(device)?.name||'')?3:4;
 $('middleC').options[0].text='Auto (C'+automatic+')';
 middleOctave=Number($('middleC').value)||automatic;
 clearNotes();
 describeRange();
 for(const field of [from,to])for(const option of field.options)option.text=note(+option.value);
 if(editor.open)previewRange()
}
$('middleC').onchange=()=>{
 prefs.middleC=$('middleC').value;refreshOctaves();savePrefs()
};
refreshOctaves();
for(let n=0;n<128;n++){
 if(n<127)from.add(new Option(note(n),n));
 if(n>0)to.add(new Option(note(n),n))
}
function previewRange(source){
 const a=+from.value;
 size.max=128-a;
 if(source===size){
  to.value=size.validity.valid?a+size.valueAsNumber-1:''
 }else{
  size.value=+to.value>a?+to.value-a+1:''
 }
 const valid=size.validity.valid&&+to.value>a;
 $('applyRange').disabled=!valid;
 $('rangeFeedback').textContent=valid?note(a)+' – '+note(+to.value)+' · '+size.value+' keys':
  source===size?'Enter 2 to '+size.max+' keys starting at '+note(a)+'.':'Choose a highest note above '+note(a)+'.';
 $('miniKeys').style.opacity=valid?'1':'.25';
 if(valid)buildKeys($('miniKeys'),a,+to.value);
 for(const b of $('sizes').children){
  b.disabled=+b.value>+size.max;
  b.setAttribute('aria-pressed',String(valid&&b.value===size.value))
 }
}
for(const n of [25,37,49,61,76,88]){
 const b=document.createElement('button');b.type='button';b.value=n;b.textContent=n;
 b.onclick=()=>{size.value=n;previewRange(size)};
 $('sizes').append(b)
}
for(const el of [from,to,size])el.oninput=()=>previewRange(el);
function editRange(){
 from.value=range[0];to.value=range[1];previewRange();
 editor.showModal()
}
function rangeMode(){
 $('advanced').checked=prefs.advanced;
 $('calibrate').textContent=prefs.advanced?'Edit range':'Set range'
}
$('cancelRange').onclick=()=>editor.close();
editor.onclose=rangeMode;
$('rangeForm').onsubmit=e=>{
 e.preventDefault();
 const pair=[+from.value,+to.value];
 if(!validRange(pair)||size.valueAsNumber!==pair[1]-pair[0]+1)return;
 prefs.manualRange=pair;prefs.advanced=true;savePrefs();
 silence();keyboard(...pair);editor.close();panel(false)
};
$('advanced').onchange=()=>{
 if($('advanced').checked)return editRange();
 prefs.advanced=false;savePrefs();rangeMode();
 silence();keyboard(...(guidedRange()||[21,108]))
};
rangeMode();keyboard(...(prefs.advanced?prefs.manualRange:range));
function guide(){
 const done=high!=null;
 $('step').textContent=done?'Setup complete':low==null?'Keyboard setup · 1 of 2':'Keyboard setup · 2 of 2';
 $('prompt').textContent=done?(high-low+1)+' keys detected':low==null?'Play your lowest note':'Play your highest note';
 $('hint').textContent=done?'You can switch sounds anytime in Settings → Sound. Choose one now or keep playing with '+types[selected][0]+'.':low==null?'Press the far-left key on your connected piano.':'Now press the far-right key on the same piano.';
 $('low').textContent=note(low);$('high').textContent=note(high);
 $('low').parentElement.classList.toggle('next',low==null);
 $('high').parentElement.classList.toggle('next',low!=null&&!done);
 $('skip').textContent=done?'Keep playing':manual?'Cancel':'Skip for now';
 $('restart').hidden=low==null;
 $('choose').hidden=!done;
}
function begin(isManual=false){
 silence();panel(false);manual=isManual;low=high=null;guide();
 if(!setup.open)setup.showModal();
}
$('restart').onclick=()=>begin(manual);
$('skip').onclick=()=>setup.close();
$('choose').onclick=()=>{setup.close();panel(true);selector.focus()};
$('calibrate').onclick=()=>{if(prefs.advanced||!ports.size)editRange();else begin(true)};
function capture(port,n){
 if(low==null){low=n;device=port;refreshOctaves();guide();return}
 if(port!==device||n<=low){
  $('hint').textContent=port!==device?'Use the same piano for both notes.':'Play a higher note, or start over to change the lowest note.';return
 }
 high=n;keyboard(low,high);guide();
 try{localStorage.setItem('prokeyz.range.'+port,JSON.stringify(range))}catch{}
}
function updateStatus(){
 const connected=!!ports.size&&ctx?.state==='running';
 $('message').parentElement.classList.toggle('on',connected);
 $('message').textContent=error||(loading?(midi?'Preparing piano…':'Allow MIDI access in your browser…'):!midi?'No MIDI piano connected':!ports.size?'Waiting for a USB MIDI piano':!connected?'Audio paused':[...ports.values()].map(p=>p.name||'MIDI piano').join(' · '));
 button.disabled=loading;button.textContent=loading?'Connecting…':connected?'Disconnect':error?'Try again':midi&&!ports.size?'Refresh connection':midi?'Resume audio':'Connect piano';
}
async function unlock(){
 if(!ctx){
  ctx=new AudioContext({latencyHint:'interactive'});master=ctx.createGain();
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-12;limiter.knee.value=10;limiter.ratio.value=16;limiter.attack.value=.001;
  boost=ctx.createGain();
  // Leave normal levels linear. Round off the loudest peaks below digital full scale.
  const ceiling=ctx.createWaveShaper();
  ceiling.curve=Float32Array.from({length:8193},(_,i)=>{
   const x=(i/4096-1)*4,level=Math.abs(x);
   return level<=.8?x:Math.sign(x)*(.8+.18*Math.tanh((level-.8)/.18))
  });
  setOutput(Number($('volume').value),true);
  master.connect(limiter).connect(boost).connect(ceiling).connect(ctx.destination);
  ctx.onstatechange=updateStatus;
 }
 await ctx.resume();
}
let pending;
async function sound(index){
 if(location.protocol==='file:'){
  $('notice').textContent='Open Pro Keyz through GitHub Pages or a local web server.';
  throw new Error('Audio loading requires an HTTP or HTTPS page.');
 }
 if(pending)return pending;
 const [name,key,color]=types[index];
 selector.disabled=$('preview').disabled=true;
 $('notice').textContent='Preparing '+name+'…';
 pending=(async()=>{
  await unlock();
  if(bank!==key){
   const files=sampleFiles[key];
   if(!files)throw new Error('Missing sound bank: '+key);
   const next=new Map();
   // Fetch only the selected bank (relative URLs also work on GitHub project Pages).
   await Promise.all(Object.entries(files).map(async([n,path])=>{
    const response=await fetch(path);
    if(!response.ok)throw new Error('Audio sample unavailable: '+path+' ('+response.status+')');
    next.set(+n,await ctx.decodeAudioData(await response.arrayBuffer()));
   }));
   const roots=[...next.keys()].sort((a,b)=>a-b);
   nearest=Array.from({length:128},(_,n)=>roots.reduce((a,b)=>Math.abs(n-a)<=Math.abs(n-b)?a:b));
   samples=next;bank=key;
  }
  tone=color;selected=index;title.textContent=prefs.piano=name;fitTitle();
  savePrefs();
  $('notice').textContent='';
 })();
 try{await pending} catch(e){$('notice').textContent='Could not load this sound. Try again.';throw e}
 finally{pending=null;selector.value=selected;selector.disabled=$('preview').disabled=false}
}
selector.onchange=()=>sound(+selector.value).catch(console.warn);
$('preview').onclick=async()=>{
 try{
  await sound(selected);silence(s=>s==='demo');
  const v=play('demo',Math.max(range[0],Math.min(range[1],60)),92);
  if(v)setTimeout(()=>{if(held.get(v.id)===v){held.delete(v.id);release(v);draw()}},1400);
 }catch(e){console.warn(e)}
};
function setOutput(value,initial=false){
 // The last 30% drives the compressor harder and adds makeup gain.
 const amount=Math.max(0,(value-70)/30);
 const drive=value/100*1.8*10**(18*amount/20);
 // The shaper maps its input back to four times the level before soft limiting.
 const makeup=10**(4*amount/20)/4;
 for(const [param,target] of [[master.gain,drive],[boost.gain,makeup]]){
  if(initial)param.value=target;
  else param.setTargetAtTime(target,ctx.currentTime,.012)
 }
}
function volume(){
 const v=Number($('volume').value);$('level').textContent=v===100?'MAX':v+'%';
 if(master)setOutput(v);
}
$('volume').oninput=volume;
function draw(){
 const active=new Set([...held.values()].map(v=>v.n));
 for(const [n,key] of keys)key.classList.toggle('down',active.has(n));
 const latched=pedals.has('screen');
 $('pedal').classList.toggle('on',pedals.size>0);
 $('pedal').setAttribute('aria-pressed',String(latched));
 $('state').textContent=latched?'On':pedals.size?'MIDI':'Off';
}
function release(v,fast=false){
 if(!v||v.ended||(v.released&&!fast))return;
 v.released=true;const t=ctx.currentTime,d=fast ? 0.035:Math.max(.18,.56-(v.n-21)*.004);
 v.gain.gain.setTargetAtTime(0,t,d/5);v.node.stop(t+d);
 if(fast)voices.delete(v);
}
function silence(test=()=>true){
 for(const [id,v] of held)if(test(v.source))held.delete(id);
 for(const s of pedals)if(test(s))pedals.delete(s);
 for(const v of voices)if(test(v.source))release(v,true);
 draw();
}
$('pedal').onclick=()=>pedal('screen',!pedals.has('screen'));
function sustaining(source){return pedals.has('screen')||pedals.has(source)}
function pedal(s,on){
 if(on)pedals.add(s);
 else {pedals.delete(s);for(const v of voices)if(!sustaining(v.source)&&held.get(v.id)!==v)release(v)}
 draw();
}
function play(s,n,velocity){
 const id=s+':'+n;
 if(!samples.size||ctx.state!=='running')return;
 release(held.get(id),true);
 if(voices.size>=96)release(voices.values().next().value,true);
 // Track releases and highlights by the physical key, even if transpose changes mid-note.
 const pitch=n+prefs.transpose,base=nearest[Math.max(0,Math.min(127,pitch))],force=velocity/127;
 const node=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
 node.buffer=samples.get(base);node.playbackRate.value=2**((pitch-base)/12);
 filter.type='lowpass';filter.Q.value=-3;filter.frequency.value=Math.min(20000,(1550+16500*force**1.6+440*2**((pitch-69)/12))*tone);
 gain.gain.value=.64*force**1.35;
 node.connect(filter);filter.connect(gain);gain.connect(master);
 const v={node,gain,source:s,id,n};held.set(id,v);voices.add(v);
 node.onended=()=>{v.ended=true;voices.delete(v);node.disconnect();filter.disconnect();gain.disconnect()};
 node.start();draw();
 if(!setup.open){
  react(n,velocity);lightKey(n,velocity);showPlayedNote(n);
  if(s!=='demo')window.songDetective?.hear(n)
 }
 return v;
}
function onMIDI(port,{data:[status,n,v]}){
 if(!ports.has(port))return;
 const op=status&240,s=port+':'+(status&15),id=s+':'+n;
 if(op===176){
  if(n===64||n===121)pedal(s,n===64&&v>=64);
  if(n===120||n===123)silence(src=>src===s);
 }else if(op===128||(op===144&&v===0)){
  const voice=held.get(id);held.delete(id);if(!sustaining(s))release(voice);draw();
 }else if(op===144&&v){
  if(setup.open&&high==null)capture(port,n);
  if(keys.has(n)||setup.open)play(s,n,v);
 }
}
function sync(){
 if(!midi)return;
 const available=[...midi.inputs.values()].filter(p=>p.state==='connected');
 for(const [id,p] of ports)if(!available.includes(p)){
  p.onmidimessage=null;ports.delete(id);silence(s=>s.slice(0,s.lastIndexOf(':'))===id);
 }
 for(const p of available)if(!ports.has(p.id)){
  ports.set(p.id,p);p.onmidimessage=e=>onMIDI(p.id,e);
 }
 if(!ports.has(device)){
  setup.close();device=available[0]?.id;
  refreshOctaves();
  const saved=guidedRange();
  if(!prefs.advanced&&device){
   keyboard(...(saved||[21,108]));
   if(!saved&&!editor.open)begin()
  }
 }
 updateStatus();
}
function disconnect(){
 if(midi)midi.onstatechange=null;
 for(const p of ports.values()){p.onmidimessage=null;p.close?.().catch(()=>{})}
 ports.clear();midi=null;device=null;setup.close();silence();refreshOctaves();updateStatus();
}
button.onclick=async()=>{
 if(loading)return;
 if(ports.size&&ctx?.state==='running'){disconnect();return}
 error='';
 if(!window.isSecureContext||!navigator.requestMIDIAccess){error='Open the HTTPS site in desktop Chrome or Edge.';updateStatus();return}
 loading=true;updateStatus();
 try{
  const [access]=await Promise.all([midi||navigator.requestMIDIAccess({sysex:false}),sound(selected)]);
  midi=access;midi.onstatechange=sync;sync();
 }catch(e){
  error=['NotAllowedError','SecurityError'].includes(e.name)?'Allow MIDI access in browser settings, then retry.':(location.protocol==='file:'?'Open the site through GitHub Pages or a local web server.':'Connection failed. Check that all project files were uploaded, then retry.');
 }finally{loading=false;updateStatus()}
};
$('stop').onclick=()=>{silence();clearNotes();window.songDetective?.reset()};
window.addEventListener('pagehide',disconnect);

for(const id of ['trigger','motionLevel','hat','glasses']){
 const key=id==='motionLevel'?'motion':id;
 $(id).oninput=()=>{prefs[key]=$(id).value;apply()}
}
const touches=new Map();
function lift(id){
 const data=touches.get(id);if(!data)return;
 touches.delete(id);
 const key='touch:'+id+':'+data.n,voice=held.get(key);
 held.delete(key);if(!sustaining('touch:'+id))release(voice);
 draw()
}
$('keyboard').onpointerdown=async e=>{
 const target=e.target.closest('.key');if(!target||e.button!==0)return;
 e.preventDefault();
 const id=e.pointerId,n=+target.dataset.note;
 $('keyboard').setPointerCapture(id);
 const entry={n};touches.set(id,entry);
 try{
  if(!samples.size||ctx.state!=='running')await sound(selected);
  if(touches.get(id)===entry)play('touch:'+id,n,97);
  else if(!touches.has(id)){
   const v=play('tap:'+id,n,97);
   if(v){held.delete(v.id);if(!sustaining(v.source))release(v);draw()}
  }
 }catch{$('message').textContent='Could not load sound. Try another instrument.'}
};
$('keyboard').onlostpointercapture=e=>lift(e.pointerId);
window.addEventListener('blur',()=>{for(const id of touches.keys())lift(id)});
