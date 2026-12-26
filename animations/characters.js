'use strict';
const fx=$('motion').getContext('2d');
let beats=[],events=[],lastBurst=-5000,burst=-5000,raf=0;
const dances={
 hop:['scale(1.1,.85)','translate(-13%,-42%) rotate(-12deg)','translate(-18%,0) scale(1.12,.83)','translate(-9%,-28%) rotate(10deg)'],
 pounce:['scale(1.13,.73)','translate(26%,-34%) rotate(15deg)','translate(32%,0) scale(1.1,.83)','translate(15%,-18%) rotate(-15deg)'],
 roll:['rotate(-18deg)','translateY(-26%) rotate(105deg)','translateY(-29%) rotate(248deg)','rotate(372deg)'],
 dance:['translate(-14%,-7%) rotate(-19deg)','translate(-12%,0)','translate(13%,-12%) rotate(19deg)','translate(10%,0)'],
 wave:['rotate(-7deg)','translateY(-12%) rotate(13deg)','rotate(8deg)','translateY(-6%) rotate(-7deg)'],
 fly:['translate(-11%,-20%) rotate(-12deg)','translate(-5%,-41%)','translate(16%,-35%) rotate(14deg)','translate(12%,-16%)'],
 dive:['translate(-18%,-9%) rotate(-17deg)','translate(-6%,-38%) rotate(-8deg)','translate(19%,-29%) rotate(18deg)','translate(16%,0) scale(1.12,.87)']
};
function animatePet(stage,burst,preview=false){
 const actor=sceneActor(),svg=stage.querySelector('svg');
 if(!svg||(!preview&&prefs.motion==='off'))return;
 const gentle=prefs.motion!=='full';
 if(svg.getAnimations().length&&!burst)return;
 for(const anim of stage.getAnimations({subtree:true}))anim.cancel();
 const move=pets[actor]?.[3]||'fly';
 const steps=gentle?['translateY(-5%)']:burst?dances[move]:['translateY(-8%) rotate(-4deg)','scale(1.04,.96)'];
 const duration=gentle?520:burst?1300:420;
 function motion(el,transforms,ms=duration,iterations=1){
  const frames=transforms.map(transform=>({transform,easing:'ease-in-out'}));
  el.animate(frames,{duration:ms,iterations})
 }
 motion(svg,['none',...steps,!gentle&&burst&&move==='roll'?'rotate(360deg)':'none']);
 if(gentle)return;
 const repeats=burst?3:1;
 for(const part of svg.querySelectorAll('.tail,.ear,.arm,.foot')){
  const angle=part.matches('.arm')?(burst?-84:-32):part.matches('.ear')?14:28;
  motion(part,['none','rotate('+angle+'deg)','none'],duration/repeats,repeats)
 }
 const eyes=svg.querySelector('.eyes');
 if(eyes&&burst)motion(eyes,['none','scaleY(.12)','none'],260);
 if(!burst)return;
 // Droplets, hearts or twinkles follow a short arc around the character.
 for(let i=-2;i<=2;i++){
  const p=document.createElement('i');
  p.textContent=move==='dive'?'●':move==='wave'||move==='dance'?'♥':'✦';
  p.style.color=move==='dive'?'#bff6ff':i%2?'#ffadc0':'#ffe99c';
  stage.append(p);
  const x=i*41,y=-90+Math.abs(i)*23;
  const flight=p.animate([
   {opacity:0,transform:'scale(.2)'},
   {opacity:1,transform:'translate('+x*.72+'px,'+y+'px) scale(1.2)',offset:.55},
   {opacity:0,transform:'translate('+x+'px,'+(y+16)+'px) scale(.4)'}
  ],{duration:820,delay:130+Math.abs(i)*70,easing:'ease-out'});
  flight.onfinish=flight.oncancel=()=>p.remove()
 }
}
function react(n,v,force=false){
 if(prefs.motion==='off')return;
 const now=performance.now();
 beats=beats.filter(t=>now-t<1550);beats.push(now);
 events.push({n,v,t:now});events=events.slice(-20);
 const big=force||(beats.length>=Number(prefs.trigger)&&now-lastBurst>1550);
 if(big){burst=lastBurst=now;beats=[]}
 if(pets[sceneActor()])animatePet($('pet'),big);
 else renderMotion()
}
function resetMotion(){
 events=[];beats=[];burst=lastBurst=-5000;
 const actor=sceneActor();
 $('pet').innerHTML=pets[actor]?dressedPet():'';
 renderMotion()
}
function renderMotion(){
 cancelAnimationFrame(raf);
 const now=performance.now(),age=(now-burst)/1000,active=age<1.55;
 fx.clearRect(0,0,1920,1080);
 if(prefs.motion==='off')return;
 events=events.filter(e=>now-e.t<1250);
 const actor=sceneActor(),c=prefs.tint,white='#fffaf0',pi=Math.PI;
 function path(color,d,width=0){
  const p=new Path2D(d);if(width){fx.lineWidth=width;fx.strokeStyle=color;fx.stroke(p)}else{fx.fillStyle=color;fx.fill(p)}
 }
 function spark(x,y,r){
  fx.save();fx.translate(x,y);fx.scale(r,r);path(white,'M0 -1 Q.08 -.1 .8 0 Q.08 .1 0 1 Q-.08 .1 -.8 0 Q-.08 -.1 0 -1');fx.restore()
 }
 fx.lineCap='round';fx.lineJoin='round';
 const strength=prefs.motion==='gentle'?.45:1;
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
 if(actor==='bars')for(let i=0;i<23;i++){
  const h=8+events.reduce((s,e)=>s+90*Math.exp(-Math.abs(i-(e.n%23))*.5-(now-e.t)/290),0);
  fx.fillStyle=c;fx.beginPath();fx.roundRect(1150+i*22,386-Math.min(170,h),13,Math.min(170,h)*2,7);fx.fill()
 }
 for(const e of events){
  const a=(now-e.t)/1250;
  fx.globalAlpha=(1-a)**2*strength;
  const x=1040+(e.n*79)%740,y=170+(e.n*43)%385-110*a;
  if(actor==='stars')spark(x,y,8+13*Math.sin(a*pi));

 }
 fx.restore();
 if(events.length||active)raf=requestAnimationFrame(renderMotion)
}
