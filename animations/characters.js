'use strict';
const fx=$('motion').getContext('2d');
const sceneActor=()=>prefs.actor==='auto'?({forest:'fox',alpine:'snow',sea:'whale',plain:'bars'}[prefs.scene]||'stars'):prefs.actor;
let direction=1;
let beats=[],events=[],lastBurst=-5000,burst=-5000,raf=0;
function react(n,v,force=false){
 if(prefs.motion==='off')return;
 const now=performance.now();
 beats=beats.filter(t=>now-t<1550);beats.push(now);
 events.push({n,v,t:now});events=events.slice(-20);
 if(force||(beats.length>=Number(prefs.trigger)&&now-lastBurst>1550)){
  direction*=-1;burst=lastBurst=now;beats=[];
 }
 renderMotion();
}
function resetMotion(){
 events=[];beats=[];burst=lastBurst=-5000;renderMotion()
}
function renderMotion(){
 cancelAnimationFrame(raf);
 const now=performance.now(),age=(now-burst)/1000,active=age<1.55;
 fx.clearRect(0,0,1920,1080);
 if(prefs.motion==='off')return;
 events=events.filter(e=>now-e.t<1250);
 const actor=sceneActor(),c=prefs.tint,ink='#20263f',white='#fffaf0',pi=Math.PI;
 const dot=(x,y,r,color,h=r)=>{fx.fillStyle=color;fx.beginPath();fx.ellipse(x,y,r,h,0,0,pi*2);fx.fill()};
 function path(color,d,width=0){
  const p=new Path2D(d);if(width){fx.lineWidth=width;fx.strokeStyle=color;fx.stroke(p)}else{fx.fillStyle=color;fx.fill(p)}
 }
 function spark(x,y,r){
  fx.save();fx.translate(x,y);fx.scale(r,r);path(white,'M0 -1 Q.08 -.1 .8 0 Q.08 .1 0 1 Q-.08 .1 -.8 0 Q-.08 -.1 0 -1');fx.restore()
 }
 fx.lineCap='round';fx.lineJoin='round';
 const last=events.at(-1),t=last?(now-last.t)/1000:2;
 const tap=t<.48?Math.sin(t*pi/.48)*(1-t/.48)*(.5+last.v/140):0;
 const jump=active?Math.sin(pi*age/1.55):0;
 const swing=active?Math.sin(age*4*pi)*jump:0;
 const strength=prefs.motion==='gentle'?.45:1;
 function face(x,y,w){
  dot(x-w,y,4,ink,5);dot(x+w,y,4,ink,5);
  dot(x-w-5,y+9,6,'#ff907c99',3);dot(x+w+5,y+9,6,'#ff907c99',3);
  fx.save();fx.translate(x,y);path(ink,'M-6 8 Q0 15 6 8',2.7);fx.restore()
 }
 function hat(y){
  if(prefs.hat==='none')return;
  fx.save();fx.translate(0,y);fx.rotate(-.14);
  if(prefs.hat==='cap'){
   path(c,'M-33 0 Q-29 -36 3 -36 Q32 -34 34 0Z');dot(0,-37,9,white);
   path(ink,'M-33 0 L34 0',11);path(c,'M-34 0 L34 0',7)
  }else{
   path('#ffcf5c','M-27 0 L-32 -31 L-12 -17 L0 -39 L14 -17 L33 -31 L27 0Z');dot(0,-13,6,c)
  }fx.restore()
 }
 fx.save();
 if(actor==='stars'&&active){
  for(let j=0;j<5;j++){
   const q=(age-j*.17)/.84;if(q<0||q>1)continue;
   fx.save();fx.globalAlpha=Math.sin(pi*q)*strength;
   fx.translate(1590+(j%3)*146-q*690,82+j*37+q*255);fx.rotate(-.36);
   const trail=fx.createLinearGradient(0,0,260,0);trail.addColorStop(0,white);trail.addColorStop(.32,c);trail.addColorStop(1,c+'00');
   path(trail,'M0 0 L260 0',4);spark(0,0,16);fx.restore();
  }
 }
 if(actor==='snow'||actor==='fox'){
  const snow=actor==='snow',h=strength*(tap*32+Math.abs(swing)*52);
  dot(1410,651,82-h*.32,'#12182f4d',11);
  fx.save();fx.translate(1410,649-h);fx.rotate((swing*.24+tap*.13)*strength);
  if(snow){
   for(const side of [-1,1]){
    fx.save();fx.scale(side,1);fx.translate(39,-69);fx.rotate((-tap*.75-side*swing*.6)*strength);
    path('#633f36','M0 0 L51 -31 M38 -23 L40 -39 M43 -26 L58 -25',6);fx.restore()
   }
   dot(0,-54,60,'#c8e7f6',58);dot(-6,-60,54,'#f7fcff',51);
   for(const y of [-74,-49,-24])dot(1,y,5,ink);
   dot(0,-130,47,'#d8eafa');dot(-4,-134,43,'#fff');face(0,-134,21);
   path('#ff994c','M-3 -133 L15 -130 L-3 -126Z');hat(-161);
   path(c,'M-36 -99 Q0 -90 36 -99 M20 -95 L34 -66',15)
  }else{
   fx.save();fx.translate(30,-20);fx.rotate((.45*swing+.22*tap)*strength);
   path('#ed7538','M0 0 Q86 18 87 -83 Q66 -59 37 -60 Q-15 -54 0 0');path(white,'M87 -83 Q85 -48 72 -32 L56 -37 L49 -59 Q68 -61 87 -83');fx.restore();
   dot(0,-42,43,'#de602b',44);dot(0,-35,25,white,33);
   for(const side of [-1,1]){
    fx.save();fx.scale(side,1);path('#ed7331','M16 -128 L57 -160 L55 -92Z');path('#793a38','M31 -121 L51 -146 L48 -107Z');fx.restore();
    dot(side*23,-8,17,ink,10)
   }
   dot(0,-98,65,'#fa8339',48);path(white,'M-64 -95 Q-25 -105 0 -79 Q25 -105 64 -95 Q51 -48 0 -48 Q-51 -48 -64 -95');
   face(0,-97,28);dot(0,-87,7,ink,5);hat(-136);path(c,'M-34 -56 Q0 -44 34 -56',12)
  }fx.restore()
 }
 if(actor==='whale'){
  const line=prefs.scene==='sea'?558:630;
  fx.save();fx.beginPath();fx.rect(0,0,1920,line);fx.clip();
  const q=Math.min(1,age/1.55);
  fx.translate(1368-142*direction*Math.cos(pi*q),line+1-((1-(2*q-1)**2)*285*strength)-tap*45);
  fx.scale(-direction,1);fx.rotate((q-.5)*1.4*strength*jump);
  path(c,'M-100 4 C-104 -117 49 -111 81 -32 Q103 9 128 -40 Q111 -42 109 -74 Q137 -74 143 -54 Q157 -80 184 -70 Q177 -34 145 -31 C128 101 -96 91 -100 4');
  path('#d9f3ff','M-99 1 Q-66 54 87 22 C36 85 -83 85 -99 1');
  dot(-61,-16,6,ink);dot(-63,-18,2,white);dot(-52,-5,9,'#ff968e',4);path(ink,'M-96 -6 Q-84 2 -75 -6',3);
  path('#24335a66','M-8 0 Q-2 50 44 39 Q34 0 -8 0');hat(-75);fx.restore();
  for(let j=0;j<3;j++)dot(1368-142*direction*Math.cos(pi*q)+j*27,line+j*7,116-22*j,'#fff4ddba',2);
  if(active)for(let i=0;i<20;i++){
   const a=age-(i%2?1.19:0);if(a>=0&&a<.36)dot((1368+(i%2?142:-142)*direction)+Math.sin(i*7)*a*550,line-110*Math.sin(pi*a/.36)*(.3+i%5*.16),4,'#e6faff')
  }
 }
 if(actor==='bars')for(let i=0;i<23;i++){
  const h=8+events.reduce((s,e)=>s+90*Math.exp(-Math.abs(i-(e.n%23))*.5-(now-e.t)/290),0);
  fx.fillStyle=c;fx.beginPath();fx.roundRect(1150+i*22,386-Math.min(170,h),13,Math.min(170,h)*2,7);fx.fill()
 }
 for(const e of events){
  const a=(now-e.t)/1250;
  fx.globalAlpha=(1-a)**2*strength;
  const x=1040+(e.n*79)%740,y=170+(e.n*43)%385-110*a;
  if(actor==='stars')spark(x,y,8+13*Math.sin(a*pi));
  else if(actor!=='bars')dot(x,y,2+e.v/30,actor==='fox'?'#ffe994':white)
 }
 fx.restore();
 if(events.length||active)raf=requestAnimationFrame(renderMotion)
}
