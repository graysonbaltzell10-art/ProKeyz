'use strict';
function landscape(canvas=$('sky'),scene=prefs.scene,preview=false){
 const g=canvas.getContext('2d'),dark=prefs.mode==='dark';
 canvas.width=preview?480:1920;canvas.height=preview?270:1080;
 if(preview)g.scale(.25,.25);
 const rgb=prefs.accent.slice(1).match(/../g).map(v=>parseInt(v,16));
 const mix=(base,k)=>'rgb('+base.map((v,i)=>Math.round(v+(rgb[i]-v)*k)).join(',')+')';
 const grad=g.createLinearGradient(0,0,0,1080);
 grad.addColorStop(0,dark?mix([13,15,31],.07):mix([249,251,255],.12));
 grad.addColorStop(.56,dark?mix([40,39,64],.54):mix([255,247,240],.23));
 grad.addColorStop(1,dark?'#10111b':'#f5f5fa');g.fillStyle=grad;g.fillRect(0,0,1920,1080);
 let seed=609;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function gradient(top,bottom,a,b){
  const c=g.createLinearGradient(0,top,0,bottom);c.addColorStop(0,a);c.addColorStop(1,b);return c
 }
 function polygon(points,color){
  g.fillStyle=color;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fill()
 }
 function ridge(x,y,X,Y,scale){
  if(X-x<4)return [[x,y]];
  const mid=(x+X)/2,h=(y+Y)/2+(rnd()-.5)*scale;
  return ridge(x,y,mid,h,scale*.59).concat(ridge(mid,h,X,Y,scale*.59))
 }
 function fill(color,y=0,h=1080){g.fillStyle=color;g.fillRect(0,y,1920,h)}
 function disk(x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 function halo(x,y,r,color){
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
  disk(x,y,r,light)
 }
 function stars(count){
  for(let i=0;i<count;i++){
   const x=rnd()*1920,y=rnd()*530,r=.25+rnd()**4*1.6;
   if(r>1.65)halo(x,y,9,'#d2efff55');
   disk(x,y,r,'#fcffffbf')
  }
 }
 function mountains(points,color,depth){
  const edge=points.slice(1).flatMap((p,i)=>ridge(...points[i],...p,depth));
  polygon([...edge,points.at(-1),[1920,1080],[0,1080]],color)
 }
 function water(y,tint){
  // Mirror narrow slices of the sky with small, uneven wave offsets.
  const image=document.createElement('canvas');
  image.width=canvas.width;image.height=canvas.height;
  image.getContext('2d').drawImage(canvas,0,0);
  const scale=canvas.width/1920;
  for(let i=0;i<400;i+=2){
   const shift=(rnd()-.5)*(6+i*.24);
   g.drawImage(image,0,(y-i-2)*scale,image.width,2*scale,shift-18,y+i,1956,2.1)
  }
  fill(gradient(y,y+320,tint+'55',tint),y);
  for(let i=0;i<1700;i++){
   const d=rnd()*250;
   g.fillStyle=rnd()>.45?'#fff7ef28':'#04092735';
   g.fillRect(rnd()*1920,y+d,3+rnd()*(10+d*.32),.5+rnd()*1.2)
  }
 }
 if(scene==='aurora'){
  fill(gradient(0,530,dark?'#050e28':'#447698',dark?'#7793bd':'#ffd9bc'));
  if(dark)stars(750);
  halo(1450,360,520,'#9effe65c');
  // Thin overlapping curtains follow the folded lower edge of the lights.
  g.save();g.globalCompositeOperation='screen';
  for(let j=0;j<3;j++){
   const curtain=document.createElement('canvas');curtain.width=2;curtain.height=400;
   const brush=curtain.getContext('2d'),fade=brush.createLinearGradient(0,0,0,400);
   const hue=['#af82ff','#42ffc6','#8cfff1'][j];
   fade.addColorStop(0,hue+'00');fade.addColorStop(.65,hue+'58');
   fade.addColorStop(.9,hue+'e0');fade.addColorStop(1,hue+'00');
   brush.fillStyle=fade;brush.fillRect(0,0,2,400);
   let noise=.6;
   for(let x=0;x<2000;x+=2){
    const y=246+j*45+88*Math.sin(x*.005+j*.64)+28*Math.sin(x*.012+j)+.13*(1200-x);
    noise=.85*noise+.15*rnd();
    g.globalAlpha=(.24+noise*.56)*(.7+.25*Math.cos(x*.034+j));
    const h=250+115*Math.sin(x*.006)+rnd()*40;
    g.drawImage(curtain,x,y-h,2.3,h)
   }
  }
  g.restore();
  mountains([[0,320],[980,418],[1210,327],[1380,439],[1660,299],[1920,398]],'#566589',67);
  mountains([[0,395],[840,365],[1090,423],[1240,401],[1480,486],[1820,345],[1920,379]],'#303f63',39);
  const bank=x=>510+19*Math.sin(x*.005)-Math.max(0,x-1540)*.21;
  const shore=[];
  for(let x=0;x<=1920;x+=4){
   const y=bank(x),h=(8+rnd()**3*40)*(x>1680?2:1);
   shore.push([x,y]);polygon([[x-h*.17,y+4],[x,y-h],[x+h*.17,y+4]],'#112640')
  }
  polygon([...shore,[1920,1080],[0,1080]],'#112640');
  g.fillStyle='#142034';g.fillRect(1445,474,73,38);
  polygon([[1435,475],[1460,450],[1503,450],[1528,475]],'#0c1830');
  for(const x of [1453,1474,1496]){
   halo(x,487,34,'#ffac4266');g.fillStyle='#ffda92';g.fillRect(x,481,11,12)
  }
  water(535,'#08162f')
 }else if(scene==='city'){
  fill(gradient(0,505,dark?'#161945':'#7092c9','#f99a89'));
  halo(1280,382,395,'#ffc38d99');disk(1280,351,64,'#ffe6b6');
  for(let i=0;i<100;i++){
   g.fillStyle='#ffd6c220';g.fillRect(rnd()*1920,210+rnd()*212,10+rnd()*205,rnd()*4)
  }
  for(let j=0;j<3;j++){
   const wall=['#775a80','#423d65','#171d3c'][j];
   for(let x=-10;x<1920;){
    const w=23+j*13+Math.floor(rnd()*47);
    const y=Math.round(429+j*38-rnd()*(105+j*30)-Math.max(0,175-Math.abs(x-1580)*.74));
    g.fillStyle=wall;g.fillRect(x,y,w,600-y);
    if(rnd()<.44){g.fillRect(x+w*.25,y-13,w*.6,14);g.fillRect(x+w*.5,y-47,2,48);disk(x+w*.5,y-47,1.8,'#ff8c72')}
    for(let a=x+6;a<x+w-6;a+=9)for(let b=y+9;b<532;b+=12){
     if(rnd()<.64)continue;
     g.fillStyle=rnd()<.5?'#ffd399cc':'#abc7ff88';g.fillRect(a,b,4,5)
    }
    x+=w+Math.floor(rnd()*7)
   }
  }
  fill('#12182f',529);water(540,'#141637')
 }else if(scene==='dunes'){
  fill(gradient(0,460,dark?'#512e57':'#ef9584','#ffd292'));
  halo(1390,315,419,'#ffce81dc');disk(1390,315,131,'#fff2c8');
  mountains([[0,380],[995,414],[1070,343],[1150,357],[1210,435],[1530,414],[1730,295],[1920,346]],'#c57663',42);
  const colors=['#ed995d','#d97046','#ab4943','#713347','#3a2139'];
  for(let j=0;j<5;j++){
   const edge=[];
   for(let x=0;x<=1920;x+=3)edge.push([x,437+69*j+68*Math.sin(x*.004+j*2.32)+17*Math.sin(x*.008+j*4.64)]);
   polygon([...edge,[1920,1080],[0,1080]],gradient(361+j*69,535+j*69,colors[j],'#51233b'));
   const crest=edge.slice(0,-1).map(([x,y],i)=>[x,y+Math.max(0,(edge[i+1][1]-y)*75)]);
   polygon([...edge,...crest.reverse()],colors[j])
  }
  for(let i=0;i<7;i++){
   const x=1030+i*36,y=260-47*Math.sin(i*.53),w=6+rnd()*10;
   g.strokeStyle='#552d46';g.lineWidth=2;g.beginPath();g.moveTo(x-w,y-5);g.quadraticCurveTo(x,y-5,x,y+2);g.quadraticCurveTo(x,y-6,x+w,y-7);g.stroke()
  }
 }else if(scene==='orbit'){
  fill(gradient(0,630,dark?'#090c22':'#544b84','#674584'));
  halo(1500,390,700,'#ce80ff80');stars(1150);
  halo(1370,319,380,'#fff1cd');halo(1370,319,230,'#fff9ec');
  disk(1370,319,178,'#ffeccc');disk(1372,321,177,gradient(140,496,'#0d112a','#554075'));
  halo(1248,191,90,'#ffda98bb');disk(1248,191,6,'#fffbe0');
  disk(1673,264,27,'#c4a9cc');disk(1669,268,26,'#514070');
  mountains([[0,446],[910,347],[1060,490],[1200,460],[1350,538],[1740,366],[1920,427]],'#50396b',70);
  mountains([[0,552],[950,428],[1200,554],[1500,607],[1920,405]],'#281e48',63);
  mountains([[0,556],[800,530],[1330,686],[1730,558],[1920,467]],'#10132d',38)
 }else if(scene==='plain'){
  g.fillStyle=dark?'#181921':'#f2f2f6';g.fillRect(0,0,1920,1080);return
 }else if(scene==='alpine'){
  g.fillStyle=gradient(0,530,dark?'#142443':'#85c1e5',dark?'#efaa9f':'#ffebd8');g.fillRect(0,0,1920,1080);
  g.fillStyle='#fff4d9';g.beginPath();g.arc(1160,260,69,0,7);g.fill();
  function peak(x,y,w,base,light,shadow){
   const left=ridge(x-w,base,x,y,100),right=ridge(x,y,x+w,base,100);
   const spine=[[x,y],[x+32,y+96],[x+12,y+127],[x+104,y+208],[x+66,y+242],[x+172,base]];
   polygon([...left,...spine],light);polygon([...right,[x+w,base],...spine.slice().reverse()],shadow);
   for(const [face,dir] of [[left,-1],[right,1]]){
    const snow=face.filter(([u])=>Math.abs(u-x)<w*.32);
    const fringe=snow.filter((_,i)=>i%5===0).map(([u,v])=>[u+dir*18,v+(18+rnd()*105)*(1-Math.abs(u-x)/w)]);
    polygon([...snow,...fringe.reverse()],dir<0?'#ffdfcb':dark?'#9499bb':'#b7d0ea');
   }
  }
  for(let x=0;x<2400;x+=285)peak(x,340+rnd()*110,380,740,'#be8992','#74658b');
  peak(970,311,470,720,'#ad8093','#52557c');
  peak(1740,263,510,790,'#bc8896','#454a70');
  peak(1385,151,580,730,dark?'#936581':'#ce98a2',dark?'#333a60':'#647da3');
  for(let j=0;j<3;j++)polygon([...ridge(0,510+j*60,1920,510+j*35,180),[1920,1080],[0,1080]],(dark?['#393858','#252744','#171a30']:['#809db8','#557697','#365174'])[j]);
 }else if(scene==='forest'){
  g.fillStyle=gradient(0,570,dark?'#122c37':'#acd7ce',dark?'#87b2a7':'#f9edd1');g.fillRect(0,0,1920,1080);
  for(let j=0;j<5;j++){
   const col=(dark?['#658f8e','#466f73','#28545c','#163942','#09252c']:['#98b8ad','#7baba1','#568b86','#316860','#184949'])[j];
   const y=x=>330+j*84+72*Math.sin(x*.005+j*1.5)-Math.max(0,x-1370)*.34;
   const edge=[];
   for(let x=0;x<=1930;x+=3)edge.push([x,y(x)]);
   polygon([...edge,[1930,1080],[0,1080]],col);
   for(let x=0;x<1950;x+=3+rnd()*j*5){
    const h=(12+j*j*10)*(.35+rnd()),top=y(x)-h;
    for(let k=0;k<6;k++){
     const w=h*(.054+.018*k),b=top+h*(.35+.14*k);
     polygon([[x,b-h*.36],[x-w,b],[x,b-h*.04],[x+w,b]],col)
    }
   }
   if(j<4){g.fillStyle=gradient(240+j*85,510+j*85,'#dfefe700','#dfefe785');g.fillRect(0,0,1920,1080)}
  }
 }else if(scene==='sea'){
  g.fillStyle=gradient(0,420,dark?'#30234f':'#92b7de','#ff967a');g.fillRect(0,0,1920,420);
  g.fillStyle='#ffebba';g.beginPath();g.arc(1390,355,83,0,7);g.fill();
  g.fillStyle=gradient(420,800,dark?'#965773':'#ef967e',dark?'#131c39':'#366992');g.fillRect(0,420,1920,660);
  for(let i=0;i<3600;i++){
   const x=rnd()*1920,y=rnd()*360;
   g.fillStyle=Math.abs(x-1390)<rnd()*(110+y*.5)?'#ffe2a7ad':rnd()<.5?'#ffd2bc35':'#22294e33';
   g.fillRect(x,420+y,4+rnd()*y*.24,1+rnd()*2)
  }
 }else{
 if(dark)for(let i=0;i<340;i++){g.fillStyle='rgba(255,255,255,'+rnd()*.58+')';g.beginPath();g.arc(rnd()*1920,rnd()*610,rnd()*1.55,0,7);g.fill()}
 const glow=g.createRadialGradient(1410,395,55,1410,395,577);
 glow.addColorStop(0,dark?'#ffcfb8a0':'#fff9eadd');glow.addColorStop(1,'#fff0');g.fillStyle=glow;g.fillRect(0,0,1920,1080);
 g.fillStyle=dark?'#fff3df':'#fffdfa';g.beginPath();g.arc(1410,395,90,0,7);g.fill();
 for(let j=0;j<6;j++){
  let rough=0;g.beginPath();g.moveTo(0,1080);
  for(let x=0;x<=1920;x+=2){
   rough=rough*.965+(rnd()-.5)*4;
   let y=457+j*54+Math.sin(x*.006+j*1.7)*46+Math.sin(x*.014+j)*13+Math.sin(x*.035+j)*4+rough+170*Math.max(0,1-x/1050)-Math.max(0,x-1510)*.21;
   g.lineTo(x,y)
  }
  g.lineTo(1920,1080);g.closePath();
  g.fillStyle=dark?mix([13,14,27],.55-j*.096):mix([239-j*15,239-j*14,248-j*12],.35);g.fill();
 }
 }
 if(preview)return;
 const bottom=g.createLinearGradient(0,690,0,1020);bottom.addColorStop(0,dark?'#10111b00':'#f6f6fb00');bottom.addColorStop(1,dark?'#10111b':'#f6f6fb');g.fillStyle=bottom;g.fillRect(0,690,1920,390)
}
