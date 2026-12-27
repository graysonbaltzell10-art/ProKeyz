'use strict';
const $=id=>document.getElementById(id), root=document.documentElement;
const defaults={motion:matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'full',actor:'auto',tint:'#639ded',hat:'cap',trigger:'3',scene:'aurora',mode:'dark',accent:'#b4a0fa',highlight:'#c7b4ff'};
const transposeLimit=12;
Object.assign(defaults,{glasses:'none',showNote:false,advanced:false,manualRange:[21,108],coats:{},transpose:0});
let prefs={...defaults};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('prokeyz-v1')||localStorage.getItem('dreamr-v1')))}catch{}
for(const k of ['accent','highlight','tint'])if(!/^#[0-9a-f]{6}$/i.test(prefs[k]))prefs[k]=defaults[k];
function validRange(pair){
 return Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger)&&pair[0]>=0&&pair[1]<=127&&pair[0]<pair[1]
}
if(!validRange(prefs.manualRange))prefs.manualRange=defaults.manualRange;
if(!Number.isInteger(prefs.transpose)||Math.abs(prefs.transpose)>transposeLimit)prefs.transpose=0;
function savePrefs(){
 try{localStorage.setItem('prokeyz-v1',JSON.stringify(prefs))}catch{}
}
