// Offline builder. See songs/sources.html for attribution and noncommercial terms.
const fs=require('node:fs'), path=require('node:path');
const dir=process.argv[2];
const practice=process.argv[3]&&require('./guides.cjs')(process.argv[3]);
const read=(file,encoding='utf8')=>fs.readFileSync(path.join(dir,file),encoding);
const entries=[],seen=new Map(),prints=new Map(),openings=new Map();
const sources=['Mutopia','O’Neill 1903','O’Neill 1907','Aird','Ryan','Village Music Project','RISM','British Folk Database'];
const extra=new Map();
function fingerprint(notes,i,length=12){
 let h=2166136261;
 for(let j=i+1;j<i+length;j++)h=Math.imul(h^(notes[j]-notes[j-1]+128),16777619);
 return h>>>0
}
function add(title,author,source,ref,lines,raw){
 title=title.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim().replace(/[.,]+$/,'').replace(/^([^,]+), The$/i,'The $1');
 if(!title||/^(untitled|unknown|no title|traditional|air|reel|jig|none|\?+)$/i.test(title)||/nigg|darkey|coon\b|darkie|n\*\*|squaw|negro|n----|n——|n\.\.\./i.test(title))return;
 const codes=new Set();
 for(const notes of lines){
  // A few familiar openings are distinctive before the accompaniment enters.
  if(['2059','931','263','1778'].includes(ref)&&source===0&&notes===lines[1]&&notes.length>=9)
   openings.set(fingerprint(notes,0,9),title);
  for(let i=0;i+12<=Math.min(notes.length,2400);i+=4){
   const phrase=notes.slice(i,i+12);
   if(new Set(phrase).size<4||new Set(phrase.slice(1).map((n,i)=>n-phrase[i])).size<3)continue;
   codes.add(fingerprint(notes,i))
  }
 }
 if(!codes.size)return;
 if(title===title.toUpperCase())title=title.toLowerCase().replace(/(^|[\s-])\p{L}/gu,m=>m.toUpperCase());
 const key=(title+' '+author).toLowerCase().replace(/[^\p{L}\d]/gu,'');
 practice?.capture([title,author,source,ref],raw,lines);
 if(source>=5){
  if(seen.has(key))return;
  if(!extra.has(key))extra.set(key,{row:[title,author,source,ref],codes:new Set()});
  const target=extra.get(key).codes;
  for(const code of codes)if(!prints.has(code))target.add(code);
  return
 }
 let id=seen.get(key);
 if(id==null){
  id=entries.length;entries.push([title,author,source,ref]);seen.set(key,id)
 }
 for(const code of codes){
  if(!prints.has(code))prints.set(code,id);
  else if(prints.get(code)!==id)prints.set(code,-1)
 }
}
// MIDI track onset groups. Keep both the upper line and combined keyboard attacks.
function midi(b){
 let pos=8+b.readUInt32BE(4);
 const lines=[],all=[];
 function variable(){
  let val=0;
  for(let j=0;j<4;j++){const c=b[pos++];val=128*val+(c&127);if(c<128)return val}
  throw Error('Invalid MIDI value')
 }
 function melody(events){
  const out=[];let last=-1;
  for(const [time,n] of events){
   if(time===last)out[out.length-1]=Math.max(n,out.at(-1));
   else out.push(n);
   last=time
  }
  return out
 }
 while(pos+8<=b.length){
  const end=pos+8+b.readUInt32BE(pos+4);
  if(end>b.length)throw Error('Truncated MIDI');
  pos+=8;
  const events=[];let time=0,status=0;
  while(pos<end){
   time+=variable();
   if(b[pos]>=128)status=b[pos++];
   if(status===255||status===240||status===247){
    if(status===255)pos++;
    const length=variable();pos+=length;continue
   }
   const type=status>>4,n=b[pos++];
   if(type===12||type===13)continue;
   const velocity=b[pos++];
   if(type===9&&velocity&&(status&15)!==9){
    const event=[time,n];events.push(event);all.push(event)
   }
  }
  if(events.length>=12){
   const line=melody(events);
   if(practice)line.attacks=events.map(([t,n])=>[t/b.readUInt16BE(12),n]);
   lines.push(line)
  }
 }
 return [melody(all.sort((a,b)=>a[0]-b[0])),...lines.slice(0,3)]
}
for(const {id,c,parts=[id]} of JSON.parse(read('catalog.json'))){
 if(c[9]!=='Public Domain')continue;
 let title=c[0];
 if(/Moonlight/.test(title))title='Moonlight Sonata';
 if(/clair de lune/i.test(title))title='Clair de Lune';
 const author=c[1].replace(/^by /,'').replace(/ \(.+?\)$/,'');
 if(c[2]&&title.length<24&&!title.includes(c[2])&&!/Elise|Moonlight|Clair de Lune|Entertainer/.test(title))title+=' · '+c[2];
 for(const part of parts)if(fs.existsSync(path.join(dir,part+'.mid')))add(title,author,0,id,midi(read(part+'.mid',null)),c)
}
// Melody-only ABC reader for historical single-voice tune books.
function abc(raw,src,ref){
 const title=raw.match(/^T:\s*(.+)/m)?.[1];
 const k=raw.match(/^K:[ \t]*([A-G])([b#]?)[ \t]*([a-z]*)[^\n]*/im);
 if(!k||!title)return;
 let fifths='FCGDAEB'.indexOf(k[1].toUpperCase())-1+(k[2]==='b'?-7:k[2]==='#'?7:0);
 const mode=k[3].toLowerCase().slice(0,3);
 fifths+=({m:-3,min:-3,aeo:-3,dor:-2,mix:-1,phr:-4,lyd:1,loc:-5})[mode]||0;
 const sig={},notes=[];
 for(const c of (fifths<0?'BEADGCF':'FCGDAEB').slice(0,Math.abs(fifths)))sig[c]=Math.sign(fifths);
 const text=raw.slice(k.index+k[0].length).replace(/%.*|^[A-Za-z]:.*|"[^"]*"|\{[^}]*\}|![^!]*!|\[[A-Za-z]:[^\]]*\]/gm,'');
 let bar={},tie=false;
 for(const [,acc,s,oct] of text.matchAll(/([_=^]*)([A-Ga-g|\-])([,']*)/g)){
  if(s==='|'){bar={};continue}
  if(s==='-'){tie=true;continue}
  const letter=s.toUpperCase();
  if(acc)bar[s+oct]=acc==='='?0:acc[0]==='^'?acc.length:-acc.length;
  const value=60+'C D EF G A B'.indexOf(letter)+(s!==letter?12:0)+(oct.startsWith(',')?-12:12)*oct.length+(bar[s+oct]??sig[letter]??0);
  if(!tie||value!==notes.at(-1))notes.push(value);
  tie=false
 }
 add(title,'',src,ref,[notes],raw)
}
for(const line of read('folk.jsonl').trim().split('\n')){
 const item=JSON.parse(line);abc(item.abc_notation,1,item.tune_id.split('-').at(-1))
}
for(const file of fs.readdirSync(path.join(dir,'oneill-HEAD/1001/abc')))abc(read('oneill-HEAD/1001/abc/'+file),2,parseInt(file));
for(const file of fs.readdirSync(dir).filter(f=>/^\d+\.abc$/.test(f)).sort((a,b)=>parseInt(a)-parseInt(b))){
 const i=parseInt(file);
 for(const tune of read(file).split(/^X:/m).slice(1))abc(tune,i<6?3:4,i<6?(i+1)+'/'+parseInt(tune):'')
}
require('./historical.cjs')(dir,abc,add);
// Keep established matches stable. Reject ambiguous phrases within the expansion.
const counts=new Map();
for(const {codes} of extra.values())for(const code of codes)counts.set(code,(counts.get(code)||0)+1);
const remaining=15000-new Set([...prints.values()].filter(id=>id>=0)).size;
const candidates=[...extra.values()].map(({row,codes})=>({
 row,codes:[...codes].filter(code=>counts.get(code)===1)
})).filter(c=>c.codes.length);
console.log('Distinct candidates',candidates.length);
// Prefer classical openings with several distinct matches, then longer melodies.
const rank=entry=>entry.row[2]===6&&entry.codes.length>=2?1000+entry.codes.length:entry.codes.length;
candidates.sort((a,b)=>rank(b)-rank(a));
for(const {row,codes} of candidates.slice(0,remaining)){
 const id=entries.push(row)-1;
 for(const code of codes)prints.set(code,id)
}
// Exclude shared phrases: an ambiguous passage should not trigger a guess.
const pairs=[...prints].filter(([,id])=>id>=0).sort((a,b)=>a[0]-b[0]);
const used=new Set(pairs.map(p=>p[1])),ids=new Map();
const songs=entries.filter((_,id)=>{if(used.has(id)){ids.set(id,ids.size);return true}});
const out=Buffer.alloc(6*pairs.length);
pairs.forEach(([code,id],i)=>{out.writeUInt32LE(code,i*6);out.writeUInt16LE(ids.get(id),i*6+4)});
fs.mkdirSync('songs',{recursive:true});
let guides=practice?.write(songs);
if(!practice&&fs.existsSync('songs/titles.json')){
 const old=JSON.parse(fs.readFileSync('songs/titles.json','utf8'));
 if(old.guides&&JSON.stringify(old.songs)!==JSON.stringify(songs))throw Error('Song IDs changed. Supply abcjs to regenerate guides.');
 guides=old.guides
}
fs.writeFileSync('songs/matches.bin',out);
fs.writeFileSync('songs/titles.json',JSON.stringify({sources,songs,openings:Object.fromEntries(openings),guides}));
console.log(songs.length,sources.map((s,i)=>[s,songs.filter(r=>r[2]===i).length]),pairs.length,out.length);
