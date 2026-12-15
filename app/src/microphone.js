// Neither the microphone nor the analyser output is connected to the loudspeaker bus.
let micTrim,micSamples,levelDb=-100,gateUntil=0,lastMeter=-1e5,sourceLabel='';
function micError(err){
 const msg={
  NotAllowedError:'Нет доступа к микрофону. Разрешите его в браузере и настройках системы.',
  SecurityError:'Браузер запретил микрофон для этой страницы. Откройте файл отдельно.',
  NotFoundError:'Не найден аудиовход. Подключите микрофон и повторите.',
  NotReadableError:'Не удалось открыть вход. Проверьте устройство и доступ других приложений.',
  AbortError:'Открытие микрофона прервано.',
  OverconstrainedError:'Выбранный вход недоступен. Выберите другой микрофон.'
 };
 toast(msg[err.name]||err.message||'Не удалось подключить микрофон.',5500);
}
const inputSwitch=new AudioSwitch({
 player,
 openGraph:async()=>{
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('Микрофон недоступен. Откройте HTML отдельно или через localhost.');
  await connect();if(!analyser||!detail)throw new Error('Не удалось запустить анализатор звука.');
  if(!micTrim){
   micTrim=ctx.createGain();micTrim.connect(analyser);
   micSamples=new Float32Array(detail.fftSize);updateMicTrim();
  }
  return ctx;
 },
 acquire:id=>{
  const audio={echoCancellation:{ideal:false},noiseSuppression:{ideal:false},autoGainControl:{ideal:false},channelCount:{ideal:1}};
  if(id)audio.deviceId={exact:id};
  return navigator.mediaDevices.getUserMedia({audio,video:false});
 },
 activate(node,replacing){
  if(node){
   node.connect(micTrim);
   if(!replacing)sourceNode.disconnect(analyser);
  }else sourceNode.connect(analyser);
  levelDb=-100;gateUntil=0;lastMeter=-1e5;sceneTime=0;
  clearAnalysis();
 },
 changed:refreshInput,
 fail:micError,
 resume:()=>play()
});
function updateMicTrim(){
 if(micTrim)micTrim.gain.setTargetAtTime(10**(prefs.micDb/20),ctx.currentTime,.018);
 $('micGain').value=prefs.micDb;$('micGate').value=prefs.micGate;
 $('micGainText').value=(prefs.micDb>0?'+':'')+prefs.micDb+' дБ';
 $('micGateText').value=prefs.micGate<=-80?'Выкл.':prefs.micGate+' дБ';
 fill($('micGain'));fill($('micGate'));
}
for(const [id,key] of [['micGain','micDb'],['micGate','micGate']]){
 $(id).oninput=()=>{prefs[key]=+$(id).value;updateMicTrim()};$(id).onchange=save;
}
async function refreshDevices(){
 const live=inputSwitch.live;if(!live)return;
 const select=$('devices');
 let devices=[];
 try{devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId)}catch{}
 if(inputSwitch.live!==live||inputSwitch.pending)return;
 if(!devices.some(d=>d.deviceId===live.id))devices.unshift({deviceId:live.id,label:live.track.label||'Системный вход'});
 select.replaceChildren(...devices.map((d,i)=>new Option(d.label||('Вход '+(i+1)),d.deviceId)));
 select.value=live.id;select.title=live.track.label||'Микрофон';
}
function refreshInput(){
 const {live,pending}=inputSwitch;
 press($('toFile'),!live&&!pending);press($('toMic'),!!live||pending);
 $('toMic').classList.toggle('waiting',pending);
 $('micName').textContent=pending?'Отмена':'Микрофон';
 label($('toMic'),pending?'Отменить подключение':live?'Микрофон включён':'Включить микрофон (I)');
 $('filesPanel').hidden=!!live;$('livePanel').hidden=!live;
 $('devices').disabled=pending;
 if(live&&!pending)refreshDevices();
 if(!live){$('micMeter').style.transform='scaleX(0)';sourceLabel=''}
 scheduleAnalysis();
}
function readMicLevel(now){
 detail.getFloatTimeDomainData(micSamples);
 let sum=0;for(let i=0;i<micSamples.length;i++)sum+=micSamples[i]*micSamples[i];
 const db=10*Math.log10(Math.max(1e-10,sum/micSamples.length));
 levelDb=Math.max(db,levelDb-1.25);
 if(db>prefs.micGate||prefs.micGate<=-80)gateUntil=now+125;
 return now<gateUntil;
}
function meterInput(now){
 if(now-lastMeter<48)return;lastMeter=now;
 const x=clamp((levelDb+80)/80);
 $('micMeter').style.transform='scaleX('+x+')';
 const value=levelDb<=-80?'−∞ дБ':Math.round(levelDb)+' дБ';
 $('micDbNow').textContent=value;
 const label=inputSwitch.live.track.muted?'Вход заглушён':now>=gateUntil?'Ниже порога':'Слушаю';
 if(label!==sourceLabel){$('micStatus').textContent=label;sourceLabel=label}
}
function toggleInput(){
 closePanels();
 if(inputSwitch.pending||inputSwitch.live)inputSwitch.files(true);else inputSwitch.listen();
}
$('toFile').onclick=()=>{closePanels();inputSwitch.files(true)};
$('toMic').onclick=()=>{
 closePanels();
 if(inputSwitch.pending)inputSwitch.files(true);
 else if(!inputSwitch.live)inputSwitch.listen();
 else $('devices').focus();
};
$('endMic').onclick=()=>inputSwitch.files(true);
$('devices').onchange=e=>inputSwitch.listen(e.target.value);
navigator.mediaDevices?.addEventListener?.('devicechange',refreshDevices);
window.addEventListener('pagehide',()=>{inputSwitch.files(false);clearInterval(analysisTimer)});
updateMicTrim();refreshInput();
