'use strict';
const $=id=>document.getElementById(id), root=document.documentElement;
const defaults={motion:matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'full',actor:'auto',tint:'#639ded',hat:'cap',trigger:'3',scene:'aurora',mode:'dark',accent:'#b4a0fa',highlight:'#c7b4ff'};
let prefs={...defaults};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('prokeyz-v1')||localStorage.getItem('dreamr-v1')))}catch{}
for(const k of ['accent','highlight'])if(!/^#[0-9a-f]{6}$/i.test(prefs[k]))prefs[k]=defaults[k];
