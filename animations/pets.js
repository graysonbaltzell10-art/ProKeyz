'use strict';
// Name, animal, coat, and the movement for a run of notes.
const pets={
 whale:['Billy','Whale','#67b7ea','dive'],
 fox:['Maple','Fox','#f59050','pounce'],
 bunny:['Clover','Bunny','#fff4ef','hop'],
 bear:['Biscuit','Bear','#c78b63','dance'],
 cat:['Miso','Cat','#efa869','pounce'],
 dog:['Waffles','Dog','#f1be7d','hop'],
 panda:['Bao','Panda','#fffaf2','roll'],
 koala:['Pebble','Koala','#aec1d5','wave'],
 frog:['Sprout','Frog','#99d67e','hop'],
 penguin:['Pip','Penguin','#465573','dance'],
 duck:['Sunny','Duck','#ffdc6a','fly'],
 owl:['Olive','Owl','#b892cc','fly'],
 pig:['Truffle','Pig','#ffaab8','roll'],
 seal:['Mochi','Seal','#d4e5f0','dive'],
 otter:['Puddle','Otter','#ac7960','wave'],
 turtle:['Kiwi','Turtle','#95d5a5','roll'],
 octopus:['Inky','Octopus','#c2a4f3','dive'],
 elephant:['Ellie','Elephant','#a6bbde','dance'],
 deer:['Fern','Deer','#d49568','pounce'],
 mouse:['Poppy','Mouse','#c8b5c4','wave'],
 snow:['Frost','Snowman','#e3f6ff','dance']
};
const extras={auto:'Match background',stars:'Shooting stars',bars:'Equalizer'};
const sceneActor=()=>prefs.actor==='auto'?({
 aurora:'whale',city:'cat',forest:'fox',alpine:'snow',sea:'whale',plain:'bars',dunes:'deer'
}[prefs.scene]||'stars'):prefs.actor;
if(!Object.hasOwn(pets,prefs.actor)&&!Object.hasOwn(extras,prefs.actor))prefs.actor='auto';

function dressedPet(){
 const id=sceneActor();
 return illustration(id,prefs.hat,prefs.glasses,prefs.tint,prefs.coats?.[id])
}
function illustration(actor,hat='none',glasses='none',tint='#639ded',customColor){
 const ink='#302c44',cream='#fff8ed',pink='#ff969f',gold='#ffc153',dark='#26314e';
 const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
 const shape=(d,c)=>`<path fill="${c}" d="${d}"/>`;
 const line=(d,c=ink,w=3)=>`<path fill="none" stroke="${c}" stroke-width="${w}" d="${d}"/>`;
 const group=(name,content)=>`<g class="${name}">${content}</g>`;
 const pair=art=>art+'<g transform="scale(-1 1)">'+art+'</g>';
 const turn=(angle,x,y,art)=>`<g transform="rotate(${angle} ${x} ${y})">${art}</g>`;
 const svg=art=>`<svg class="critter" aria-hidden="true" viewBox="-100 -119 200 200">${art}</svg>`;
 const star=shape('M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12',gold);
 if(actor==='stars')return svg(pair(line('M-60 30L45 -60',tint,5))+
  '<g transform="translate(-55 26) scale(2)">'+star+'</g><g transform="translate(45 -60) scale(1.8)">'+star+'</g>'+star);
 if(actor==='bars')return svg([-2,-1,0,1,2].map((i)=>line('M'+i*26+' '+(-62+i*i*10)+'V'+(42-i*i*10),tint,16)).join(''));
 const coat=/^#[0-9a-f]{6}$/i.test(customColor)?customColor:pets[actor][2];
 const is=(...ids)=>ids.includes(actor);
 const bird=is('penguin','duck','owl'),flipper=is('seal','turtle','otter');
 const fur=is('panda','penguin')?dark:coat;
 const shadow='#3e24451c',rose='#ff898da8';
 const ear=(x,y,w,h,inner=pink)=>oval(x,y,w,h,coat)+oval(x,y,w*.64,h*.66,inner);
 const pointy=shape('M15 -39 Q47 -80 51 -66 Q59 -52 53 -10Z',coat)+shape('M28 -40L47 -59L48 -23Z',is('fox')?'#8a4651':pink);
 const ears={
  bunny:turn(13,27,-55,ear(27,-62,15,43,'#ffbdc5')),
  cat:pointy,fox:pointy,
  bear:ear(40,-40,20,20,'#925e51'),
  otter:ear(43,-32,14,14,'#7d5546'),
  mouse:ear(45,-44,30,30,'#ffbfc7'),
  panda:oval(41,-43,21,20,dark),
  koala:ear(51,-30,29,29,cream),
  elephant:ear(53,-14,33,39,'#f8bbca'),
  dog:turn(-23,48,-16,oval(50,-12,19,40,'#9f674c')),
  deer:line('M29 -40Q53 -60 47 -80M44 -58Q61 -60 65 -71','#865845',8)+turn(55,49,-33,ear(49,-33,14,24,'#ffb28e')),
  pig:shape('M13 -42Q41 -69 58 -52L45 -19Z',coat)+shape('M27 -42L51 -50L43 -29Z','#e37890'),
  frog:oval(29,-35,23,22,coat),
  owl:shape('M8 -42L53 -60L48 -15Z',coat)
 };
 let back='',body='',face='',front='';
 if(is('fox','cat','dog','otter')){
  const tail=is('fox')?shape('M23 53Q95 73 91 -15Q83 -1 62 2Q18 5 23 53',coat)+shape('M91 -15Q87 10 82 18L61 2Q76 1 91 -15',cream):
   line('M14 51Q71 58 69 12',is('dog')?'#ab6a48':coat,16)+line('M69 13L69 10',cream,16);
  back+=group('tail',tail)
 }
 if(is('whale')){
  back=group('tail',shape('M28 22Q59 26 68 -9Q53 -10 51 -34Q71 -33 75 -22Q89 -40 99 -34Q95 -11 80 -9Q75 40 29 50Z',coat));
  body=shape('M-68 4C-69 -65 41 -74 53 -2Q55 21 73 14C57 79 -69 82 -68 4',coat)+
   shape('M-67 14Q-20 51 69 21C43 78 -59 75 -67 14',cream)+
   group('arm',shape('M34 14Q59 24 54 45Q28 41 25 20',coat)+shape('M34 14Q59 24 54 45Q28 41 25 20','#302c4433'))+
   oval(-38,-26,10,5,'#ffffff66')+oval(-24,-31,4,3,'#ffffff66');
 }else if(is('octopus')){
  back=pair(group('arm',line('M13 9Q64 64 70 21',coat,20)));
  body=pair(line('M8 25Q9 75 24 49M26 26Q41 64 51 40',coat,21))+oval(0,-2,58,50,coat)+
   pair(oval(39,-22,6,5,'#ffffff70'))+oval(0,14,9,9,'#945eaf')+oval(0,14,5,5,ink)
 }else{
  if(is('turtle'))back=oval(0,27,53,38,'#448d71')+oval(0,26,49,34,'#69ac70');
  if(is('seal'))back=group('tail',shape('M10 51Q53 50 64 24Q88 20 75 40Q105 45 79 56Q40 69 10 62Z',coat));
  body=oval(0,29,39,39,fur)+oval(0,32,39,36,shadow)+oval(0,36,27,29,is('turtle')?'#ffe4a3':cream);
  if(!is('seal','snow'))body+=pair(group('foot',oval(25,59,16,11,bird?gold:fur)+oval(25,64,13,5,shadow)));
  const arm=is('snow')?line('M29 30L61 4M49 13L48 0M52 10L66 11','#905546',5):
   turn(bird||flipper?-42:-22,38,31,oval(38,31,12,bird||flipper?26:21,fur)+oval(38,39,11,13,shadow));
  body+=pair(group('arm',arm));
  if(is('snow'))body+=oval(0,38,4,4,ink)+oval(0,54,4,4,ink);
  body+=line('M-31 27Q0 41 31 27M20 33L31 50',tint,12)+line('M-30 31Q0 42 30 31',shadow,3);
  back+=pair(group('ear',ears[actor]||''));
  face=oval(0,-6,56,43,coat)+shape('M-55 3Q0 55 55 3Q41 37 0 37Q-41 37 -55 3',shadow);
  if(is('fox','deer','otter'))face+=shape('M-55 -4Q-22 -4 0 13Q22 -4 55 -4Q51 34 0 36Q-51 34 -55 -4',cream);
  if(is('cat'))face+=pair(line('M16 -44L12 -33','#c47649',6))+line('M0 -45V-32','#c47649',7);
  if(is('deer'))face+=pair(oval(24,-29,4,5,cream)+oval(36,-22,3,4,cream));
  if(is('dog'))face+=turn(25,24,-6,oval(24,-6,19,23,'#b77b55'));
  if(is('panda'))face+=pair(turn(33,24,-2,oval(24,-2,15,20,dark)));
  if(is('owl','penguin'))face+=pair(oval(20,1,27,28,cream));
  if(is('bear','bunny','dog','mouse','seal'))face+=oval(0,13,19,14,cream);
 }
 const eye=(is('panda')||customColor?oval(24,0,7,8,'#fff9'):'')+oval(24,0,6,7,ink)+oval(22,-2,2.3,2.3,'white');
 const eyes=group('eyes',pair(eye));
 let mouth=line('M-6 12Q0 19 6 12');
 if(is('frog','whale'))mouth=line('M-10 10Q0 21 10 10');
 else if(is('pig'))mouth=oval(0,12,15,10,'#ed7999')+pair(oval(6,12,2.8,4,ink));
 else if(is('elephant'))mouth=line('M0 10Q-3 38 13 30','#839cca',15)+line('M-4 14L4 16M-4 21L4 22','#627eb4',2);
 else if(is('snow'))mouth+=shape('M-3 0L17 5L-3 8Z','#fa874a');
 else if(bird)mouth=is('duck')?oval(0,11,16,8,'#ff9943')+line('M-12 11Q0 14 12 11','#dd702b',2):shape('M-8 8Q0 1 8 8L0 17Z','#ffab35');
 else if(is('octopus'))mouth='';
 else if(!is('turtle'))mouth+=is('koala')?oval(0,4,9,11,ink):oval(0,8,5.4,3.8,is('bunny','mouse')?pink:ink);
 if(is('cat','seal','mouse'))mouth+=pair(line('M42 8L60 5M41 14L58 18',ink,1.7));
 const specs={
  sun:pair(shape('M5 -9Q21 -14 44 -9Q44 13 25 13Q7 13 5 -9',dark)+line('M15 -4L22 -6','#9ab2de',3))+line('M-9 -4Q0 -8 9 -4',dark,5),
  round:pair(oval(24,0,16,16,'#ffffff24')+'<circle cx="24" r="16" stroke="#67424a" stroke-width="3"/>')+line('M-8 -2Q0 -7 8 -2','#67424a'),
  heart:pair(shape('M24 15C-12 -7 14 -23 24 -10C35 -23 59 -6 24 15','#ef537e')+oval(15,-6,4,2,'#ffd5de'))+line('M-9 -3H9','#ef537e')
 };
 const hats={
  cap:shape('M-29 1Q-29 -33 0 -33Q29 -33 29 1Z',tint)+oval(0,-34,8,8,cream)+line('M-30 0H30',tint,11)+line('M-29 2H29',shadow,6),
  crown:shape('M-24 0L-30 -29L-12 -17L0 -36L12 -17L30 -29L24 0Z',gold)+pair(oval(30,-29,4,4,gold))+oval(0,-36,4,4,gold)+oval(0,-11,5,6,tint),
  bucket:shape('M-38 2L-26 -10L-21 -29Q0 -33 21 -29L26 -10L38 2Q0 10 -38 2',tint)+line('M-24 -11Q0 -7 24 -11',cream,4),
  party:shape('M-21 0L0 -48L21 0Z',tint)+oval(0,-48,7,7,gold)+line('M-13 -12L10 -20M-5 -30L3 -33',cream,5),
  beret:oval(0,-9,35,17,tint)+line('M-22 1H22',tint,10)+line('M0 -21L-3 -31',tint,6)+line('M-21 2H21',shadow,5),
  flower:'<g transform="translate(34 4)">'+Array.from({length:6},(_,i)=>turn(i*60,0,0,oval(0,-11,7,10,tint))).join('')+oval(0,0,8,8,gold)+'</g>'
 };
 front=pair(oval(34,11,8,4,rose))+eyes+mouth+(specs[glasses]||'');
 const head='<g transform="translate(-3 -42) rotate(-9)">'+(hats[hat]||'')+'</g>';
 return svg(back+body+face+(is('whale')?'<g transform="translate(-11 0)">'+front+head+'</g>':front+head))
}
