// Recognition only. Read the pitch-bearing subset of RISM's Plaine & Easie
// incipits. Skip unsupported polyphonic and mensural constructions.
const fs=require('node:fs'),path=require('node:path');
function pitches(pae){
 const data=pae.match(/^@data:(.*)$/m)?.[1];
 if(!data||/[\^$%!]/.test(data))return [];
 const keys=pae.match(/^@keysig:(.*)$/m)?.[1]||'';
 const sig={};
 for(const letter of keys.match(/[A-G]/g)||[])sig[letter]=keys.startsWith('b')?-1:1;
 const notes=[];
 let base=60,bar={},alter=null,tied=false,lastBar=[],start=0;
 for(const [token] of data.matchAll(/'+|,+|xx?|bb?|[A-Gni+/]/g)){
  if(token==='/'){
   if(start<notes.length)lastBar=notes.slice(start);
   start=notes.length;bar={};continue
  }
  if(token==='i'){notes.push(...lastBar);continue}
  if(token==='+'){tied=true;continue}
  if(token[0]==="'"){base=48+token.length*12;continue}
  if(token[0]===','){base=60-token.length*12;continue}
  if(/[xbn]/.test(token)){
   alter=token==='n'?0:token[0]==='x'?token.length:-token.length;continue
  }
  const pitch=base+'C D EF G A B'.indexOf(token);
  if(alter!==null)bar[pitch]=alter;
  const n=pitch+(bar[pitch]??sig[token]??0);
  if(!tied)notes.push(n);
  alter=null;tied=false
 }
 return notes
}
function classical({id,composer,title,label,pae},add){
 if(!/-1[5-8]\d\d\)$/.test(composer)||!/^\d+\/incipits\/[\d.]+$/.test(id))return;
 const notes=pitches(pae);
 if(notes.length<12)return;
 const author=composer.replace(/\s*\(.+$/,'').replace(/^([^,]+), (.*)$/,'$2 $1');
 const fields=title.split('; ');
 const work=fields[0].replace(/ \((?:Excerpts|Arrangement|Selection|Fragments?)[^)]*\)/gi,'').replace(/–/g,' in ').replace(/^\?+|\?+$/g,'').trim();
 if(work.length>85||work.length<3||/^(?:unknown|untitled|fragments?|collection|exercises?|N[°o]\.?\s*\d+\b)/i.test(work))return;
 const catalog=fields.slice(2,-1).find(x=>/^[\w.]+ (?:[A-Z]+:)?(?:op\.|WoO |[A-Z] )?\d/i.test(x))?.split(',')[0];
 const movement=label?.replace(/^[\d.]+\s*/,'').split(';')[0].trim();
 const parts=[work];
 if(catalog&&catalog.length<32)parts.push(catalog.replace(/^LvBWV /,''));
 if(movement&&movement.length<34&&/[a-zA-Z]{3}/.test(movement)&&!work.toLowerCase().includes(movement.toLowerCase())&&
    / in [A-G][♯♭]? (minor|major)|sonat|concert|symph|quartet|trio|suite|mass(es)?\b/i.test(work))parts.push(movement);
 add(parts.join(' · '),author,6,id,[notes])
}
module.exports=function(dir,abc,add){
 const files=fs.readdirSync(dir).sort();
 const pages=new Set(JSON.parse(fs.readFileSync(path.join(dir,'pages.json'),'utf8')));
 for(const file of files){
  if(/^vmp-\d+\.txt$/.test(file)){
   const page=file.match(/\d+/)[0];
   const tunes=fs.readFileSync(path.join(dir,file),'utf8').split(/^X:/m).slice(1);
   for(let tune of tunes){
    const ref=tune.split('\n')[0].trim();
    let title=tune.match(/^T:\s*(.+)/m)?.[1];
    if(!title)continue;
    title=title.replace(/\s*\b[A-Za-z]{2,8}\.\s*\d+[a-z]?\b/gi,'').replace(/\b[234]\s*voices?\.?/gi,'')
     .replace(/[, .]*(?:#|JGi|x)\d+$/i,'').replace(/[. ]*,\s*(The|A|An)\.?$/i,(_,a)=>', '+a)
     .replace(/\.\s*\./g,'.').replace(/[.,? ]+$/,'').trim();
    if(title.length<3||title.length>85||/untitled|no title|unidentified|^none|^unknown|^fragment|^\?|\btitle (?:illegible|missing)|^nameless|^no\.?\s*\d+$|^\d+$|^(?:waltz|quick step|march|polka|hornpipe|tune|song|slow march|country dance)(?:, the)?$/i.test(title))continue;
    tune=tune.replace(/^T:[ \t]*.*$/m,()=> 'T:'+title).split(/\nV:\s*2\b/)[0];
    abc(tune,5,page+'/'+ref)
   }
  }
  if(pages.has(file)&&/^rism-[\w-]+\.json$/.test(file)){
   for(const item of JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')))classical(item,add)
  }
 }
 // BFDB, Deedman & Barthet, CC BY-NC 4.0. Only the historical subset.
 const rows=fs.readFileSync(path.join(dir,'brit.tsv'),'utf8').split(/\r?\n/);
 for(const [line,row] of rows.entries()){
  const [name,vector]=row.split('\t');
  const match=name.match(/^(\d{4})_(.+)\.abc$/);
  if(!match||+match[1]>1850||!/^\[[-0-9, ]+\]$/.test(vector))continue;
  const title=match[2].replace(/\s*\b(?!No\.)[A-Z][a-zA-Z&]{1,7}\d*\.\s*[.\d()\[\]a-z]*\d[a-z]?\s*(?=,|$)/g,'')
   .replace(/\s+\b[A-Z]{2,6}\d+\s*(?=,|$)/g,'').replace(/\b[234]\s*voices?\.?/gi,'')
   .replace(/[. ]*,\s*(The|An|A)\.?$/i,', $1').replace(/[. ]+$/,'').trim();
  if(title.length<3||title.length>80||/untitled|no title|^unknown|^no\.?\s*\d+|^\?|^\d+$|^title|^nameless|^unidentified|^sketch|^fragment|[<>�]|^(?:waltz|march|slow march|jig|reel|hornpipe|polka|quick step|air|duetto|rondo|retreat|minuet|jigg)(?:, (?:the|a|an))?$/i.test(title))continue;
  const deltas=JSON.parse(vector);
  if(deltas.some(v=>!Number.isInteger(v)||Math.abs(v)>36))continue;
  const notes=[60];
  for(const step of deltas)notes.push(notes.at(-1)+step);
  add(title,'',7,match[1]+'/'+(line+1),[notes])
 }
}
