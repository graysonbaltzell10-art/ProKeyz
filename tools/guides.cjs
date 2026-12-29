// Build melody practice files offline. One beat = 24 ticks, one pitch per attack.
const fs=require('node:fs'),path=require('node:path');
module.exports=file=>{
 const abc=require(path.resolve(file)), scores=new Map();
 function capture(row,raw,lines){
  const key=JSON.stringify(row),source=row[2];
  if(scores.has(key)||source===7)return;
  if(source===0){
   // Only use public domain listings with a dated historical edition.
   if(!/\b(1[5-8]\d\d|19[012]\d)\b/.test(raw[8])||!lines[1]?.attacks)return;
   scores.set(key,lines[1].attacks)
  }else if(source===6){
   // Incipits are pitch-only drills. Never imply original rhythm.
   scores.set(key,lines[0].map((pitch,i)=>[i,pitch,0.84]))
  }else scores.set(key,raw)
 }
 function timed(raw){
  const tune=abc.parseOnly('X:1\n'+raw.replace(/^X:.*$/gm,'').trim())[0];
  const track=tune.setUpAudio({}).tracks.find(t=>t.some(e=>e.cmd==='note'));
  return track.filter(e=>e.cmd==='note').map(e=>[4*e.start,e.pitch,4*e.duration])
 }
 function pack(events){
  const attacks=new Map();
  for(const [beat,n,duration] of events){
   const t=Math.round(beat*24);
   if(!Number.isInteger(n)||n<0||n>127||!Number.isFinite(t))continue;
   if(!attacks.has(t)||attacks.get(t)[1]<n)attacks.set(t,[t,n,Math.round(duration*24)])
  }
  const a=[...attacks.values()].sort((x,y)=>x[0]-y[0]).slice(0,2400);
  if(a.length<8)return;
  return a.flatMap(([t,n,d],i)=>{
   const gap=a[i+1]?a[i+1][0]-t:24;
   return [t-a[0][0],n,Math.max(1,Math.min(d||Math.min(24,gap),gap))]
  })
 }
 function write(songs){
  const flags=[],dir='songs/guides';
  fs.mkdirSync(dir,{recursive:true});
  for(let start=0;start<songs.length;start+=100){
   const chunk={};
   for(let i=start;i<Math.min(start+100,songs.length);i++){
    const row=songs[i],data=scores.get(JSON.stringify(row));
    flags.push(0);
    if(!data)continue;
    try{
     const packed=pack(typeof data==='string'?timed(data):data);
     if(!packed)continue;
     chunk[i]=packed;flags[i]=row[2]===6?2:1
    }catch{ /* Skip unsupported scores without affecting recognition. */ }
   }
   if(Object.keys(chunk).length)fs.writeFileSync(path.join(dir,start/100+'.json'),JSON.stringify(chunk))
  }
  console.log('Timed',flags.filter(x=>x===1).length,'Drills',flags.filter(x=>x===2).length);
  return flags.join('')
 }
 return {capture,write}
};
