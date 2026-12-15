// A single media element feeds the analyser before the master volume.
const player=$('audio');
let ctx,analyser,detail,gain,sourceNode,raw,fast,spectrum,analysisTimer;
const bands=new Float32Array(64),power=new Float32Array(4),accents=new Float32Array(4);
let previousAttack=0,previousSnare=0;
function syncLevel(){
 $('level').value=prefs.level;fill($('level'));
 if(gain)gain.gain.setTargetAtTime(prefs.level/100,ctx.currentTime,.012);
 else player.volume=prefs.level/100;
 setIcon($('mute'),prefs.level?'volume':'muted',prefs.level?'Отключить звук (M)':'Включить звук (M)');
}
let remembered=72;
$('level').oninput=()=>{prefs.level=+$('level').value;syncLevel()};$('level').onchange=save;
$('mute').onclick=()=>{if(prefs.level){remembered=prefs.level;prefs.level=0}else prefs.level=remembered;syncLevel();save()};
async function connect(){
 if(!ctx){
  try{
   ctx=new AudioContext({latencyHint:'interactive'});
   spectrum=new PulseSpectrum(ctx.sampleRate);
   function makeAnalyser(size){
    const fft=ctx.createAnalyser();fft.fftSize=size;fft.minDecibels=-96;fft.maxDecibels=0;
    fft.smoothingTimeConstant=0;return fft;
   }
   analyser=makeAnalyser(spectrum.longN);detail=makeAnalyser(spectrum.shortN);
   raw=new Uint8Array(analyser.frequencyBinCount);fast=new Uint8Array(detail.frequencyBinCount);
   gain=ctx.createGain();gain.gain.value=prefs.level/100;
   sourceNode=ctx.createMediaElementSource(player);
   sourceNode.connect(gain);gain.connect(ctx.destination);
   sourceNode.connect(analyser);analyser.connect(detail);player.volume=1;
  }catch(err){analyser=null;console.warn(err);toast('Анализатор звука недоступен в этом браузере')}
 }
 if(ctx&&ctx.state==='suspended')await ctx.resume();
}
function clearAnalysis(){
 spectrum?.reset();previousAttack=previousSnare=0;
 power.fill(0);bands.fill(0);accents.fill(0);
}
function running(){return analyser&&(inputSwitch.live||(!player.paused&&!player.ended&&!player.seeking&&player.readyState>=2))}
function pullSpectrum(now){
 if(!spectrum||now-spectrum.lastTime<7)return;
 if(running()&&(!inputSwitch.live||readMicLevel(now))){
  analyser.getByteFrequencyData(raw);detail.getByteFrequencyData(fast);
  spectrum.push(now,raw,fast);
 }else spectrum.push(now,null,null);
}
function scheduleAnalysis(){
 clearInterval(analysisTimer);
 if(inputSwitch.live||!player.paused)analysisTimer=setInterval(()=>pullSpectrum(performance.now()),10);
}
player.addEventListener('play',scheduleAnalysis);
player.addEventListener('pause',scheduleAnalysis);
function sampleAudio(now,dt){
 if(spectrum){
  pullSpectrum(now);
  spectrum.read(now,prefs,power,accents,bands);
 }
 const onset=(power[3]>.51&&previousAttack<.33)||(accents[0]>.58&&previousSnare<.36);
 previousAttack=power[3];previousSnare=accents[0];
 if(inputSwitch.live)meterInput(now);
 if(panel==='reaction')drawMeters(now,power,accents,bands);
 if(running()&&(!inputSwitch.live||now<gateUntil)&&prefs.auto&&!bench){
  sceneTime+=dt;
  if(sceneTime>=+prefs.interval&&(onset||sceneTime>=+prefs.interval+1.25))switchScene(nextAuto(),true);
 }
}
const demo={url:sources.demo,title:'Орбита',artist:'Демотрек',demo:true};
let queue=[demo],current=demo,shuffle=false,repeatMode=1,generation=0;
function drawList(){
 const list=$('songs');list.replaceChildren();$('count').textContent=queue.length;
 queue.forEach((song,i)=>{
  let entry=document.createElement('div');entry.className='entry'+(song===current?' on':'');
  let b=button('name',song.title,()=>song===current?togglePlay():loadSong(song,true));
  let title=document.createElement('span');title.textContent=song.title;
  if(song===current)b.innerHTML=icon(player.paused?'play':'pause');else b.textContent=(i+1)+'.';
  b.append(title);entry.append(b);
  for(let [d,ic,txt] of [[-1,'up','Выше'],[1,'down','Ниже']]){
   if(!queue[i+d])continue;
   let move=button('icon',txt,()=>{[queue[i],queue[i+d]]=[queue[i+d],queue[i]];drawList()});setIcon(move,ic);entry.append(move);
  }
  let del=button('icon','Убрать трек',()=>removeSong(song));setIcon(del,'x');entry.append(del);
  if(song.demo)del.disabled=true;
  list.append(entry);
 });
 $('clear').disabled=!!current.demo;$('clear').style.visibility=current.demo?'hidden':'visible';
}
function removeSong(song){
 let i=queue.indexOf(song);if(i<0||song.demo)return;
 queue.splice(i,1);
 if(queue.length===0)queue=[demo];
 if(song===current)loadSong(queue[Math.min(i,queue.length-1)],!player.paused&&!queue[0].demo);
 URL.revokeObjectURL(song.url);drawList();
}
$('clear').onclick=()=>{
 const old=queue;queue=[demo];loadSong(demo,false);
 for(let item of old)if(!item.demo)URL.revokeObjectURL(item.url);
};
function hhmm(ss){
 if(!Number.isFinite(ss))return '0:00';
 const s=Math.max(0,Math.floor(ss));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function updateTime(){
 $('elapsed').textContent=hhmm(player.currentTime);$('duration').textContent=hhmm(player.duration);
 $('seek').value=player.duration?1000*player.currentTime/player.duration:0;fill($('seek'));
}
$('seek').oninput=()=>{if(isFinite(player.duration)){player.currentTime=player.duration*$('seek').value/1000;fill($('seek'))}};
for(const e of ['timeupdate','loadedmetadata','durationchange'])player.addEventListener(e,updateTime);
async function play(){
 if(inputSwitch.live||inputSwitch.pending)inputSwitch.files(false);
 let id=generation;
 try{const pending=connect();await Promise.all([pending,player.play()])}
 catch(e){if(id===generation&&e.name!=='AbortError')toast(e.name==='NotAllowedError'?'Нажмите ▶ для запуска звука':'Не удалось воспроизвести трек. Проверьте аудиофайл.',4200)}
}
function togglePlay(){
 if(inputSwitch.live||inputSwitch.pending){inputSwitch.files(true);return}
 if(player.paused)play();else player.pause()
}
function loadSong(song,start){
 generation++;player.pause();clearAnalysis();current=song;
 $('track').textContent=song.title;$('artist').textContent=song.artist;$('song').title=song.title+' · Плейлист';
 player.src=song.url;player.load();updateTime();drawList();sceneTime=0;
 if(start)play();
}
function skip(direction,ended=false){
 let idx=queue.indexOf(current)+direction;
 if(shuffle&&queue.length>1)idx=(queue.indexOf(current)+1+Math.floor(Math.random()*(queue.length-1)))%queue.length;
 if(ended&&repeatMode===0&&idx>=queue.length){player.currentTime=0;return}
 if(ended&&repeatMode===2)idx=queue.indexOf(current);
 let dest=queue[(idx+queue.length)%queue.length];
 if(dest===current){player.currentTime=0;play()}else loadSong(dest,true);
}
player.onended=()=>{if(!inputSwitch.live)skip(1,true)};
player.addEventListener('playing',()=>{if(inputSwitch.live)player.pause()});
player.onseeking=clearAnalysis;
player.onpause=player.onplay=()=>{
 setIcon($('play'),player.paused?'play':'pause',player.paused?'Воспроизвести (пробел)':'Пауза (пробел)');
 drawList();
};
$('play').onclick=togglePlay;
$('prev').onclick=()=>skip(-1);$('next').onclick=()=>skip(1);
$('song').onclick=()=>toggle('playlist');
$('shuffle').onclick=()=>{shuffle=!shuffle;press($('shuffle'),shuffle);if(shuffle&&queue.length===1)toast('Случайный порядок включится со второго трека')};
function setRepeat(){
 press($('repeat'),repeatMode!==0);
 setIcon($('repeat'),repeatMode===2?'one':'repeat',['Без повтора','Повтор списка','Повтор трека'][repeatMode]);
}
setRepeat();$('repeat').onclick=()=>{repeatMode=(repeatMode+1)%3;setRepeat();toast($('repeat').title,1500)};
function addFiles(files){
 const songs=Array.from(files).filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|m4a|ogg|opus|aac|flac)$/i.test(f.name)).map(f=>{
  const parts=f.name.replace(/\.[^.]+$/,'').split(/\s+[–—-]\s+/);
  return {url:URL.createObjectURL(f),title:parts.length>1?parts.slice(1).join(' — '):parts[0],artist:parts.length>1?parts[0]:f.name.split('.').pop().toUpperCase()+' · Локальный файл'};
 });
 if(!songs.length){toast('Выберите MP3 или другой аудиофайл');return}
 if(current.demo){
  queue=songs;loadSong(queue[0],!inputSwitch.live&&!inputSwitch.pending);
  if(inputSwitch.live){inputSwitch.wasPlaying=false;toast('Музыка добавлена. Для запуска выберите плеер.')}
 }
 else{queue.push(...songs);drawList();toast('Добавлено в плейлист: '+songs.length)}
}
$('pick').onchange=e=>{addFiles(e.target.files);e.target.value=''};
$('add').onclick=$('more').onclick=()=>$('pick').click();
let dragTimer;
document.addEventListener('dragover',e=>{
 e.preventDefault();$('drop').hidden=false;clearTimeout(dragTimer);dragTimer=setTimeout(()=>$('drop').hidden=true,300);
});
document.addEventListener('drop',e=>{e.preventDefault();$('drop').hidden=true;const files=e.dataTransfer.files;if(files.length===1&&/\.json$/i.test(files[0].name))importPack(files[0]);else addFiles(files)});

