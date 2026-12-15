let hideTimer,projectPoll,locked=false;
function setClean(on){
 if(on){closePanels();$('toast').hidden=true}
 document.body.classList.toggle('clean',on);
}
function showUI(){
 if(locked)return;
 setClean(false);clearTimeout(hideTimer);
 if(document.fullscreenElement)hideTimer=setTimeout(()=>{if(!panel&&!popup)setClean(true)},2600);
}
function lockUI(){
 if(popup)return;
 locked=!clean();setClean(locked);if(!locked)showUI();
}
async function fullscreen(win){
 const d=win.document;
 try{
  if(d.fullscreenElement)await d.exitFullscreen();
  else await d.documentElement.requestFullscreen({navigationUI:'hide'});
 }catch{if(win===window)lockUI();toast('Полноэкранный режим недоступен. Для показа можно использовать F11.')}
}
$('full').onclick=()=>fullscreen(window);
document.addEventListener('fullscreenchange',()=>{
 locked=false;setIcon($('full'),document.fullscreenElement?'contract':'expand',document.fullscreenElement?'Выйти из полного экрана (F)':'На весь экран (F)');
 showUI();if(document.fullscreenElement&&!popup)setClean(true);
});
document.addEventListener('mousemove',showUI);
document.addEventListener('pointerdown',()=>{if(!clean())showUI()});
$('stage').addEventListener('click',e=>{
 if(e.target.closest('#sending'))return;
 if(clean()){locked=false;showUI()}else if(document.fullscreenElement)setClean(true);
});
$('stage').addEventListener('dblclick',e=>{if(!popup&&!e.target.closest('#sending'))fullscreen(window)});
window.addEventListener('resize',resize);
new ResizeObserver(measure).observe(document.querySelector('.lower'));
function moveSurface(win,dest){
 if(bench)finishBenchmark(true);
 try{host.cancelAnimationFrame(raf)}catch{}
 host=win;dest.append(surface);fpsSince=lastFrame=deadline=0;
 resetQuality();offset=popup?0:wantedOffset;
 raf=host.requestAnimationFrame(frame);
}
function endProjector(){
 if(!popup)return;
 const old=popup;popup=null;clearInterval(projectPoll);
 moveSurface(window,$('stage'));$('sending').hidden=true;
 $('project').classList.remove('on');$('project').querySelector('.proText').textContent='Проектор';
 try{if(!old.closed)old.close()}catch{}
 showUI();
}
function projector(){
 if(popup){endProjector();return}
 const win=window.open('','_blank','popup=yes,width=1120,height=630');
 if(!win){toast('Разрешите всплывающие окна для проектора или нажмите F.',4800);return}
 popup=win;locked=false;showUI();
 const d=win.document;
 d.title='PULSAR • Проектор';
 d.documentElement.lang='ru';
 const style=d.createElement('style');
 style.textContent='*{margin:0;overflow:hidden;background:#000}canvas{display:block;width:100vw;height:100vh;object-fit:contain;cursor:none}';
 d.head.append(style);
 win.addEventListener('dblclick',()=>fullscreen(win));
 win.addEventListener('keydown',e=>keys(e,win));
 win.addEventListener('resize',resize);
 win.addEventListener('pagehide',()=>{if(win===popup)endProjector()},{once:true});
 moveSurface(win,d.body);
 $('project').classList.add('on');$('sending').hidden=false;
 $('project').querySelector('.proText').textContent='Отключить';
 projectPoll=setInterval(()=>{if(popup?.closed)endProjector()},600);
 toast('Перенесите окно на проектор и дважды щёлкните по картинке.',5500);
}
$('project').onclick=projector;$('stopSending').onclick=endProjector;
window.addEventListener('pagehide',()=>{if(popup)popup.close()});
function keys(e,win){
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if((e.target.tagName==='SELECT'&&e.code!=='KeyI'&&e.code!=='Escape')||(e.target.tagName==='INPUT'&&e.code.startsWith('Arrow')))return;
 const k=e.code;
 if(e.repeat&&k!=='ArrowRight'&&k!=='ArrowLeft')return;
 if(/^Digit[1-8]$/.test(k)){const i=shownGroup.indices[+k.slice(-1)-1];if(i!==undefined)switchScene(i);return}
 switch(k){
  case 'PageDown':changeGroup(1);break;
  case 'PageUp':changeGroup(-1);break;
  case 'KeyI':toggleInput();break;
  case 'KeyF':fullscreen(win);break;
  case 'KeyP':projector();break;
  case 'KeyA':$('auto').click();break;
  case 'Space':togglePlay();break;
  case 'KeyM':if(!inputSwitch.live)$('mute').click();break;
  case 'KeyH':lockUI();break;
  case 'KeyO':$('pick').click();break;
  case 'KeyR':locked=false;showUI();toggle('reaction');break;
  case 'KeyS':locked=false;showUI();toggle('settings');break;
  case 'KeyL':if(inputSwitch.live)inputSwitch.files(false);locked=false;showUI();toggle('playlist');break;
  case 'ArrowRight':switchScene(selected+1);break;
  case 'ArrowLeft':switchScene(selected-1);break;
  case 'Escape':locked=false;closePanels();showUI();return;
  default:return;
 }
 e.preventDefault();
}
window.addEventListener('keydown',e=>keys(e,window));
boot();
