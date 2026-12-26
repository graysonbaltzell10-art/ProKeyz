'use strict';
const colorsByFamily={
 Rose:['#ffd2df','#ff98b8','#ea5982','#ae325c'],
 Coral:['#ffcebd','#ffa38c','#fb725b','#c7493c'],
 Amber:['#ffe8af','#ffd374','#efaa41','#b77926'],
 Leaf:['#dcf3bb','#addc86','#78be63','#448549'],
 Mint:['#bcf4e5','#81e0c6','#47bda2','#278071'],
 Sky:['#cbeaff','#91d5fa','#55b7ed','#327fac'],
 Blue:['#c7d8ff','#96baff','#639ded','#406ac0'],
 Violet:['#e1d8ff','#c7b4ff','#b4a0fa','#8261ce'],
 Orchid:['#f6d3ff','#e7abff','#ca79e7','#934ab4'],
 Slate:['#f5f5fa','#b8becf','#7b8195','#46485c']
};
const palette=$('palette'),studio=$('studio');
for(const key of ['accent','highlight','tint','coat']){
 $(key).onclick=()=>{
  const id=sceneActor(),current=key==='coat'?prefs.coats?.[id]:prefs[key];
  $('paletteTitle').textContent=$(key+'Label').textContent;
  $('swatches').replaceChildren();
  if(key==='coat'){
   const reset=document.createElement('button');
   reset.textContent='Use natural color';
   reset.onclick=()=>{
    prefs.coats={...prefs.coats};delete prefs.coats[id];apply();palette.close()
   };
   $('swatches').append(reset)
  }
  for(const [family,colors] of Object.entries(colorsByFamily)){
   const row=document.createElement('div');
   const name=document.createElement('span');
   name.textContent=family;row.append(name);
   colors.forEach((color,i)=>{
    const b=document.createElement('button');
    b.style.backgroundColor=color;
    b.title=family+' · '+['Pale','Soft','Bright','Deep'][i];
    b.setAttribute('aria-label',b.title);
    b.setAttribute('aria-pressed',String(current?.toLowerCase()===color));
    b.onclick=()=>{
     if(key==='coat')prefs.coats={...prefs.coats,[id]:color};
     else prefs[key]=color;
     apply();palette.close()
    };
    row.append(b)
   });
   $('swatches').append(row)
  }
  palette.showModal();
  (palette.querySelector('[aria-pressed=true]')||palette.querySelector('#swatches button')).focus()
 }
}
for(const dialog of [studio,palette]){
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }
}
const cast=$('cast');
function actorLabel(id){
 return extras[id]||pets[id][0]+' ('+pets[id][1]+')'
}
for(const id of ['auto',...Object.keys(pets),'stars','bars']){
 const b=document.createElement('button');
 b.dataset.actor=id;
 b.title=actorLabel(id);
 b.setAttribute('aria-label',b.title);
 if(pets[id]){
  b.innerHTML=illustration(id);
  const name=document.createElement('b'),animal=document.createElement('span');
  name.textContent=pets[id][0];animal.textContent=pets[id][1];b.append(name,animal)
 }else b.textContent=extras[id];
 b.onclick=()=>{
  prefs.actor=id;apply();
  if(prefs.motion!=='off')animatePet($('portrait'),true)
 };
 cast.append(b)
}
function updateStudio(){
 const id=sceneActor(),label=actorLabel(id);
 const art=dressedPet();
 $('avatar').innerHTML=$('portrait').innerHTML=art;
 $('actorName').textContent=prefs.actor==='auto'?'Auto · '+label:label;
 $('petName').textContent=label;
 $('wear').hidden=!pets[id];
 if(pets[id])$('coat').style.setProperty('--swatch',prefs.coats?.[id]||pets[id][2]);
 $('tint').parentElement.hidden=['whale','octopus'].includes(id)&&prefs.hat==='none';
 $('tintLabel').textContent=pets[id]?'Outfit color':'Effect color';
 for(const button of cast.children)button.setAttribute('aria-pressed',String(button.dataset.actor===prefs.actor));
}
$('actor').onclick=()=>{
 studio.showModal();
 cast.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
};
$('try').onclick=()=>{
 if(pets[sceneActor()])animatePet($('portrait'),true,true);
 else{
  studio.close();panel(false);react(72,105,true)
 }
};
$('studioDone').onclick=()=>{studio.close();panel(false)};
