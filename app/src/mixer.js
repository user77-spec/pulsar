// The sliders control the graphics only. The original audio path stays flat.
const channels=[
 ['sensitivity','Общая реакция','#f4f6ff'],
 ['bassMix','Бас и бочка','#ff6a9e'],
 ['midMix','Мелодия','#bb96ff'],
 ['drumMix','Удары и хлопки','#ffc675'],
 ['highMix','Верх и тарелки','#60f6e2']
];
const profiles=[
 ['Мягко',[80,65,85,70,70]],['Концерт',[100,100,100,100,100]],['Драйв',[115,115,100,130,125]]
];
const strips=channels.map(([name,title,color],i)=>{
 const wrap=document.createElement('label');
 wrap.style.setProperty('--tint',color);
 wrap.innerHTML='<span class="row"><strong>'+title+'</strong><i class="pulseLine"><i></i></i><output></output></span><input type="range" aria-label="'+title+'" min="0" step="5" max="200">';
 $('mixControls').append(wrap);
 const slider=wrap.querySelector('input'),output=wrap.querySelector('output');
 slider.oninput=()=>{
  prefs[name]=+slider.value;
  if(!i){$('sensitivity').value=prefs.sensitivity;$('sensitivity').oninput()}
  syncMix();
 };
 slider.onchange=save;
 return {slider,output,level:wrap.querySelector('.pulseLine i')};
});
const presetButtons=profiles.map(([title,values])=>{
 const bt=button('',title,()=>{
  channels.forEach(([name],i)=>prefs[name]=values[i]);
  $('sensitivity').value=prefs.sensitivity;$('sensitivity').oninput();
  syncMix();save();
 });
 bt.textContent=title;$('presets').append(bt);return bt;
});
function syncMix(){
 channels.forEach(([name],i)=>{
  const {slider,output}=strips[i];slider.value=prefs[name];output.value=slider.value+'%';fill(slider);
 });
 presetButtons.forEach((bt,j)=>press(bt,channels.every(([name],i)=>profiles[j][1][i]===prefs[name])));
}
$('mixLink').onclick=()=>toggle('reaction');
const meter=$('equalizer').getContext('2d');
let meterTick=-1e5;
function drawMeters(now,power,hits,bands,force=false){
 if(!force&&now-meterTick<33)return;
 meterTick=now;
 const lows=Math.max(power[0]*.82,power[3]),highs=Math.max(power[2],hits[1],hits[2]*.8);
 const values=[Math.max(lows,power[1],hits[0],highs),lows,power[1],hits[0],highs];
 strips.forEach(({level},i)=>level.style.transform='scaleX('+clamp(values[i])+')');
 meter.clearRect(0,0,640,112);
 for(let i=0;i<64;i++){
  meter.fillStyle=channels[i<12?1:i<39?2:i<46?3:4][2];
  const h=3+Math.min(1,bands[i]) * 104;
  meter.globalAlpha=bands[i]>.015?.92:.32;
  meter.fillRect(10*i+1,110-h,7,h);
 }
 meter.globalAlpha=1;
}
