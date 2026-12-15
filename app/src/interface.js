const $=id=>document.getElementById(id), clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const paths={
 note:'M9 18V6l11-3v12m-11-5 11-3M9 18a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0m11-3a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
 mic:'M9 5a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6',
 micOff:'M3 3l18 18M10 3a3 3 0 0 1 5 2v6m-6-2v2a3 3 0 0 0 4 3M5 10v1a7 7 0 0 0 11 6m3-7v1a7 7 0 0 1-.6 2.8M12 18v4m-3 0h6',
 sliders:'M3 6h4m4 0h10M3 18h10m4 0h4M3 12h11m4 0h3 M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 project:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M12 18v3m-4 0h8',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 contract:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
 down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',check:'M5 12l5 5L19 7',
 shuffle:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 repeat:'M4 10V8a3 3 0 0 1 3-3h13m-3-3 3 3-3 3m3 6v2a3 3 0 0 1-3 3H4m3 3-3-3 3-3',
 one:'M4 10V8a3 3 0 0 1 3-3h13m-3-3 3 3-3 3m3 6v2a3 3 0 0 1-3 3H4m3 3-3-3 3-3M11 10l2-1v6',
 volume:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 4.5a10.5 10.5 0 0 1 0 15',
 muted:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 list:'M3 5h18M3 11h12M3 17h9M17 14l5 3-5 3z',
 plus:'M5 12h14M12 5v14',x:'M6 6l12 12M18 6 6 18',
 play:'M6 4Q6 2.7 7.3 3.5L20 11.3q1 .7 0 1.4L7.3 20.5Q6 21.3 6 20Z',
 pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 next:'M5 5l11 7-11 7zM18 5h1v14h-1Z',prev:'M19 5 8 12l11 7zM5 5h1v14H5Z',
 keys:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8'
};
function icon(name){
 const fill=['play','pause','next','prev'].includes(name)?'currentColor':'none';
 return '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true" fill="'+fill+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
}
function label(el,txt){el.title=txt;el.setAttribute('aria-label',txt)}
function setIcon(el,i,txt){el.innerHTML=icon(i);if(txt)label(el,txt)}
document.querySelectorAll('[data-i]').forEach(el=>setIcon(el,el.dataset.i,el.title));
function fill(el){el.style.setProperty('--fill',(100*(el.value-el.min)/(el.max-el.min))+'%')}
function press(el,yes){el.setAttribute('aria-pressed',String(yes))}
function button(cls,txt,click){
 const item=document.createElement('button');item.className=cls;label(item,txt);item.onclick=click;return item;
}
let toastTimer;
function toast(txt,ms=3000){
 clearTimeout(toastTimer);$('toast').textContent=txt;$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,ms);
}
const defaults={quality:'auto',rangeAuto:'all',micDb:6,micGate:-60,limit:'60',interval:'16',bassMix:100,midMix:100,drumMix:100,highMix:100,sensitivity:100,speed:100,brightness:110,delay:0,level:72,hue:0,auto:false};
let prefs={...defaults};
try{const old=JSON.parse(localStorage.getItem('pulsar1'));if(old)for(const key in defaults)if(typeof old[key]===typeof defaults[key])prefs[key]=old[key]}catch{}
function save(){try{localStorage.setItem('pulsar1',JSON.stringify(prefs))}catch{}}
const ranges=[['sensitivity','Реакция на звук',0,200,5,'%'],['speed','Скорость движения',20,200,5,'%'],['brightness','Яркость',50,175,5,'%'],['delay','Задержка картинки',0,500,10,' мс']];
for(const [id,title,min,max,step,unit] of ranges){
 let wrap=document.createElement('label');
 wrap.innerHTML='<span class="row">'+title+'<output id="'+id+'Value"></output></span><input type="range" aria-label="'+title+'" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'">';
 $('ranges').append(wrap);
 $(id).oninput=()=>{prefs[id]=+$(id).value;$(id+'Value').value=prefs[id]+unit;fill($(id))};
 $(id).onchange=save;
}
for(let id of ['quality','limit','interval','rangeAuto'])$(id).onchange=()=>{prefs[id]=$(id).value;save();if(id==='limit'||id==='quality')resetQuality()};
[[catalog.js]]
const themes=[['Исходная',0,'#ff45a4,#7646ff,#24d7ff'],['Ледник',.7,'#ff5652,#395aff,#70ffab'],['Лазер',1.75,'#fdab24,#42c9ff,#bb62f8'],['Ультрафиолет',-1.22,'#30ffc9,#884aff,#ff40ac'],['Коралл',-2.62,'#8852ff,#ff4d39,#ffdf75']];
for(const [name,value,colors] of themes){
 const b=button('',name,()=>{prefs.hue=value;applyTheme();save()});
 b.innerHTML='<i style="background:linear-gradient(115deg,'+colors+')"></i>'+name;
 $('swatches').append(b);
}
function applyTheme(){
 [...$('swatches').children].forEach((el,i)=>press(el,themes[i][1]===prefs.hue));
 $('poster').style.filter='hue-rotate('+(prefs.hue+scenes[selected].hue*Math.PI/180)+'rad)';
}
const panels={reaction:'reactBtn',settings:'settingsBtn',playlist:'listBtn',palette:'colors'};
let panel=null;
function closePanels(){
 for(const [id,btn] of Object.entries(panels)){$(id).hidden=true;$(btn).setAttribute('aria-expanded','false')}
 panel=null;
}
function toggle(id){
 const same=panel===id;closePanels();if(same)return;
 panel=id;$(id).hidden=false;$(panels[id]).setAttribute('aria-expanded','true');
 if(id==='reaction'){syncMix();drawMeters(performance.now(),power,accents,bands,true)}
 if(id==='palette'){
  const rect=$('colors').getBoundingClientRect();
  $('palette').style.right=Math.min(innerWidth-284,innerWidth-rect.right)+'px';
  $('palette').style.bottom=Math.max(10,Math.min(innerHeight-$('palette').offsetHeight-10,innerHeight-rect.top+7))+'px';
 }
}
for(const [id,btn] of Object.entries(panels))$(btn).onclick=()=>toggle(id);
document.querySelectorAll('.close').forEach(b=>b.onclick=closePanels);
document.addEventListener('pointerdown',e=>{
 if(panel&&!e.target.closest('.panel,#'+panels[panel]+',#song'))closePanels();
});
$('help').onclick=()=>$('shortcuts').hidden=!$('shortcuts').hidden;
$('roll').onclick=()=>{
 const folded=document.body.classList.toggle('fold');
 $('roll').setAttribute('aria-expanded',String(!folded));
};
$('auto').onclick=()=>{
 prefs.auto=!prefs.auto;sceneTime=0;$('auto').setAttribute('aria-checked',String(prefs.auto));save();
 if(prefs.auto)toast('Смена сцен в ритме музыки каждые '+prefs.interval+' с');
};
function syncPrefs(){
 for(const [id] of ranges){$(id).value=prefs[id];$(id).oninput()}
 for(const id of ['quality','limit','interval','rangeAuto'])$(id).value=prefs[id];
 $('auto').setAttribute('aria-checked',String(prefs.auto));applyTheme();syncLevel();syncMix();
}
$('reset').onclick=()=>{prefs={...defaults};syncPrefs();updateMicTrim();save();resetQuality();toast('Настройки сброшены')};
