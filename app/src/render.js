// The visual output has one drawing surface, even with a second window.
let surface=$('display'), popup=null, host=window, drawing=null;
let levels=[1080,900,720],autoIndex=0,lowRate=false,weak=0,strong=0,upBlocked=0;
let prevW=0,prevH=0,offset=0,wantedOffset=.11,clock=2.5,travel=2.5;
let lastFrame=0,deadline=0,fpsSince=0,nframes=0,lastFps=0,raf,previousScene=-1,fadeStart=0;
function clean(){return document.body.classList.contains('clean')}
function measure(){
 const h=innerHeight,start=document.querySelector('header').offsetHeight,end=h-document.querySelector('.lower').offsetHeight;
 wantedOffset=clamp(.5-(start+end)/(2*h),.0,.21);
}
function switchScene(i,automatic=false){
 if(bench&&!automatic)finishBenchmark(true);
 const next=(i+scenes.length)%scenes.length;sceneTime=0;
 if(next===selected)return;
 previousScene=selected;selected=next;fadeStart=0;
 markScene();
 if(!automatic&&panel==='palette')closePanels();
}
function resetQuality(){
 if(bench)finishBenchmark(true);
 autoIndex=0;weak=strong=0;lowRate=false;upBlocked=0;fpsSince=0;deadline=0;
 resize();
}
function resize(){
 measure();
 let h=prefs.quality==='auto'?levels[autoIndex]:+prefs.quality;
 const w=Math.round(h*16/9);
 if(w!==prevW||h!==prevH){
  surface.width=prevW=w;surface.height=prevH=h;fadeStart=0;
  $('resolution').textContent=h+'p';$('stats').title=w+' × '+h+' · '+(prefs.quality==='auto'?'Авто':'Вручную');
  updateStats();
 }
}
function updateStats(){
 const mode=drawing?.gpu?'WebGL 2':'Резервный 2D';
 $('rendermode').textContent=mode+' · '+prevW+' × '+prevH+(lastFps?' · '+lastFps+' FPS':'');
 $('fps').textContent=lastFps?lastFps+' FPS':'— FPS';
}
function adjust(now){
 if(!fpsSince){fpsSince=now;nframes=0;return}
 nframes++;
 if(now-fpsSince<1200)return;
 lastFps=Math.round(nframes*1000/(now-fpsSince));fpsSince=now;nframes=0;updateStats();
 if(!drawing.gpu&&lastFps<18&&!popup&&!bench){
  $('rendermode').textContent+=' · Попробуйте отдельное окно «Проектор»';
 }
 if(bench||prefs.quality!=='auto'||host.document.hidden)return;
 const target=lowRate?30:+prefs.limit;
 weak=lastFps<target*.78?weak+1:0;
 strong=lastFps>=target*.956?strong+1:0;
 if(weak>=2){
  if(autoIndex<2){autoIndex++;resize()}else if(target===60)lowRate=true;
  upBlocked=now+30000;weak=strong=0;
 }else if(now>=upBlocked&&strong>=14){
  if(lowRate)lowRate=false;else if(autoIndex>0){autoIndex--;resize()}
  upBlocked=now+20000;strong=0;
 }
}
function makeRenderer(gl,images){
 // One program per collection. Submit all links before checking their status.
 const samplers=['noiseTex','starTex','previous'];
 const programs=sources.programs.map(fragment=>{
  const program=gl.createProgram();
  for(const [kind,code] of [[gl.VERTEX_SHADER,sources.vert],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(kind);
   gl.shaderSource(shader,code);gl.compileShader(shader);
   gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);return {program,u:{}};
 });
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.DITHER);
 for(const {program,u} of programs){
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
   const logs=gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s));
   throw new Error(gl.getProgramInfoLog(program)+logs.join(' '));
  }
  gl.useProgram(program);
  for(const n of ['scene','tm','drive','res','audio','accents','opt','bands[0]','variation'])u[n]=gl.getUniformLocation(program,n);
  for(const [i,name] of samplers.entries())gl.uniform1i(gl.getUniformLocation(program,name),i);
 }
 for(let i=0;i<samplers.length;i++){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  if(i<2){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[i]);
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);
  }else{
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,null);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  }
 }
 let copyWidth=0,copyHeight=0,active=null;
 function draw(index,blend){
  const item=scenes[index],{program,u}=programs[item.bank];
  if(active!==program){gl.useProgram(program);active=program}
  gl.uniform2f(u.res,prevW||2,prevH||2);gl.uniform1f(u.tm,clock);gl.uniform1f(u.drive,travel);
  gl.uniform4fv(u.audio,power);gl.uniform4fv(u.accents,accents);gl.uniform1fv(u['bands[0]'],bands);
  gl.uniform1i(u.scene,item.slot);
  gl.uniform4f(u.variation,1/item.zoom,item.angle*Math.PI/180,item.fold,item.custom?1:0);
  gl.uniform4f(u.opt,prefs.hue+item.hue*Math.PI/180,prefs.brightness/100,offset,blend);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 // Trigger first-use driver setup for every program on a tiny viewport.
 gl.viewport(0,0,2,2);
 for(const group of groups.slice(0,sources.catalog.length))draw(group.indices[0],0);
 return {gpu:true,draw(now){
  gl.viewport(0,0,prevW,prevH);
  if(previousScene!==-1){
   draw(previousScene,0);
   if(copyWidth!==prevW||copyHeight!==prevH){
    gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,prevW,prevH,0);
    copyWidth=prevW;copyHeight=prevH;
   }else gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,prevW,prevH);
   fadeStart=now;previousScene=-1;
  }
  const f=fadeStart?clamp(1-(now-fadeStart)/690):0;
  draw(selected,f*f*(3-2*f));
 }};
}
// Low-feature fallback for browsers that deny WebGL. The stars and the
// spectrum are live, while the backdrops are cached shader stills.
function fallback(){
 const g=surface.getContext('2d',{alpha:false,desynchronized:true});
 // Cache the last two colour-corrected backdrops for transitions. No per-frame
 // filters or redraw of the kaleidoscope while the offset or bass zoom changes.
 const cached=[];
 function background(index){
  const item=scenes[index],image=covers[index];
  if(!image.naturalWidth)return null;
  const angle=item.angle*Math.PI/180,hue=prefs.hue+item.hue*Math.PI/180;
  if(!item.custom&&!hue&&prefs.brightness===100)return image;
  for(const entry of cached){
   if(item===entry.item&&entry.hue===hue&&entry.brightness===prefs.brightness)return entry.canvas;
  }
  const canvas=cached.length<2?document.createElement('canvas'):cached.shift().canvas;
  const w=canvas.width=960,h=canvas.height=540;
  const paint=canvas.getContext('2d',{alpha:false});
  let source=image;
  if(item.fold){
   // Mirror a single sector of the static shader cover in the 2D fallback.
   source=document.createElement('canvas');source.width=w;source.height=h;
   const q=source.getContext('2d',{alpha:false});
   q.translate(w/2,h/2);
   const a=Math.PI/item.fold;
   const z=Math.max(item.zoom,1.15,2.05*Math.sin(a));
   for(let k=0;k<item.fold;k++)for(const sign of [1,-1]){
    q.save();q.rotate(angle+2*a*k);q.scale(1,sign);
    // Extend both edges of the sector past their axes by 1.4 pixels so
    // antialiasing never exposes the black buffer between mirrored tiles.
    const overlap=1.4;
    q.beginPath();q.moveTo(-overlap/Math.tan(a/2),overlap);q.lineTo(1200,overlap);
    q.lineTo(1200*Math.cos(a)-overlap*Math.sin(a),-1200*Math.sin(a)-overlap*Math.cos(a));
    q.closePath();q.clip();
    q.drawImage(image,-w*z/2,-h*z/2,w*z,h*z);q.restore();
   }
  }
  paint.filter='hue-rotate('+hue+'rad) brightness('+prefs.brightness+'%)';
  paint.translate(w/2,h/2);
  if(!item.fold){
   const scale=Math.max(item.zoom,Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle))*16/9);
   paint.rotate(angle);paint.scale(scale,scale);
  }
  paint.drawImage(source,-w/2,-h/2,w,h);
  cached.push({canvas,item,hue,brightness:prefs.brightness});
  return canvas;
 }
 const flare=document.createElement('canvas');flare.width=flare.height=64;
 const brush=flare.getContext('2d'),glow=brush.createRadialGradient(32,32,0,32,32,32);
 glow.addColorStop(0,'#fff');glow.addColorStop(.15,'#b0f3ffb3');glow.addColorStop(.5,'#84baff33');glow.addColorStop(1,'#719aff00');
 brush.fillStyle=glow;brush.fillRect(0,0,64,64);
 const particles=Array.from({length:500},()=>[Math.random(),Math.random()*6.283,Math.random()]);
 return {gpu:false,draw(now){
  const w=prevW,h=prevH,cx=w/2,cy=h*(.5-offset),s=Math.max(h*(1+offset*2),w*9/16);
  const scene=scenes[selected];
  const [bass,mid,treble,kick]=power,[snare,hat,air,front]=accents;
  const zoom=1+.033*bass+.052*kick;
  const horizontal=scene.shape==='line'||scene.shape==='sky';
  g.globalAlpha=1;
  function layer(idx,alpha){
   const im=background(idx);if(!im)return;
   g.globalAlpha=alpha;g.drawImage(im,cx-s*zoom*8/9,cy-s*zoom/2,s*zoom*16/9,s*zoom);
  }
  if(previousScene!==-1){
   if(!fadeStart)fadeStart=now;
   let amount=clamp((now-fadeStart)/560);
   layer(previousScene,1);layer(selected,amount);
   if(amount>=1){previousScene=-1;fadeStart=0}
  }else layer(selected,1);
  g.globalAlpha=1;
  // Light sweeps follow the geometry of the backdrop. No full-frame flash.
  if(snare>.016){
   g.save();g.translate(cx,cy);g.globalCompositeOperation='lighter';
   if(scene.shape==='disk')g.rotate(.19);
   if(horizontal||scene.shape==='disk'){
    const y=(scene.id==='sunset'?.113:scene.shape==='sky'?-.12:scene.shape==='disk'?.043:0)*h;
    g.globalAlpha=Math.min(.86,snare*.71);
    g.drawImage(flare,-w*.5,y-.072*h,w,.144*h);
    for(let sign of [-1,1])g.drawImage(flare,sign*front*w*.52-h*.24,y-h*.15,h*.48,h*.30);
   }else{
    const radius=h*(.09+front*.5);
    g.scale(1,scene.id==='vortex'?.77:1);
    g.rotate(clock*.21);
    for(let k=0;k<3;k++){
     g.strokeStyle=scene.color;
     g.lineWidth=h*[.055,.016,.003][k];
     g.globalAlpha=clamp(snare*[.068,.13,.49][k]);
     g.beginPath();
     for(let a=0;a<12;a++){
      const theta=a*Math.PI/6;
      g.moveTo(Math.cos(theta)*radius,Math.sin(theta)*radius);
      g.arc(0,0,radius,theta,theta+.42);
     }
     g.stroke();
    }
   }
   g.restore();
  }
  g.fillStyle='#ffffff';
  const glimmer=hat+.5*air;
  for(let i=0;i<particles.length;i++){
   const [r0,a0,z]=particles[i];
   const r=(r0+travel*(scene.shape==='zoom'?.38:.049)*(.35+z))%1;
   const a=a0+clock*.07+Math.sin(r*6+selected)*(.13+.046*mid);
   const size=(.66+z*1.3+treble*1.4+glimmer*1.1)*h/900;
   const x=cx+Math.cos(a)*r*h+Math.sin(a0)*glimmer*h*.002;
   const y=cy+Math.sin(a)*r*h+Math.cos(a0)*glimmer*h*.002;
   g.globalAlpha=clamp(Math.min(1,r*1.83)*(.42+.48*z+.34*glimmer));
   g.fillRect(x,y,size,size);
   if(i%5===0&&glimmer>.06){
    let s=(.008+z*.01)*glimmer*h;
    g.drawImage(flare,x-s,y-s,2*s,2*s);
    if(z>.56){g.fillRect(x-s*.52,y,s*1.04,1);g.fillRect(x,y-s*.41,1,s*.82)}
   }
  }
  if(Math.max(bass,mid,treble,kick,snare,hat)>.003){
   const tint=scene.color;
   for(let pass=0;pass<2;pass++){
    g.globalAlpha=clamp(pass?.54+snare*.28+treble*.12:.18+hat*.12);
    g.strokeStyle=pass?'#e6ffff':tint;g.lineWidth=h*(pass?.0018:.006);
    g.beginPath();
    for(let i=0;i<128;i++){
     const a=i*Math.PI/64,j=i<64?i:127-i;
     const r=(.103+.018*bass+.028*kick+.007*mid*Math.sin(a*6+clock))*h;
     const l=h*(.054+.015*snare)*bands[j];
     const x=horizontal?i*w/128:cx+Math.cos(a)*r;
     const y=horizontal?cy+(.13+.034*mid*Math.sin(5*a+clock))*h:cy+Math.sin(a)*r;
     g.moveTo(x,y);g.lineTo(horizontal?x:x+Math.cos(a)*l,horizontal?y-l:y+Math.sin(a)*l);
    }
    g.stroke();
   }
  }
  g.globalAlpha=1;

 }};
}
function useFallback(){
 if(surface.getContext('webgl2')){
  const clone=surface.cloneNode();surface.replaceWith(clone);surface=clone;
 }
 drawing=fallback();updateStats();
}
function frame(){
 if(popup&&popup.closed){endProjector();return}
 raf=host.requestAnimationFrame(frame);
 const now=performance.now();
 if(now<deadline-1.9||!drawing)return;
 const period=1000/(lowRate?30:+prefs.limit);
 deadline=now-deadline>period?now+period:deadline+period;
 const dt=lastFrame?clamp((now-lastFrame)/1000,0,.25):.016;
 if(now-lastFrame>2000)fpsSince=0;
 lastFrame=now;
 sampleAudio(now,dt);
 clock+=dt*prefs.speed/100;
 travel+=dt*prefs.speed/100*(1+.54*power[0]+1.08*power[3]+.17*accents[0]);
 offset+=((popup||clean()?0:wantedOffset)-offset)*(1-Math.exp(-dt*8));
 drawing.draw(now);adjust(now);if(bench)sampleBenchmark(now);
}
async function boot(){
 measure();offset=wantedOffset;
 try{
  const gl=surface.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2 unavailable');
  const images=await Promise.all([sources.noise,sources.stars].map(url=>{const im=new Image();im.src=url;return im.decode().then(()=>im)}));
  drawing=makeRenderer(gl,images);
  surface.addEventListener('webglcontextlost',e=>{e.preventDefault();drawing=null;toast('Восстановление графики…')});
  surface.addEventListener('webglcontextrestored',()=>{try{drawing=makeRenderer(gl,images);updateStats()}catch{useFallback()}});
 }catch(err){console.warn(err);useFallback()}
 resize();updateStats();raf=host.requestAnimationFrame(frame);
}

// On-device test. A short warm-up precedes each two-second measurement.
let bench=null;
function startBenchmark(groupOnly=false){
 if(bench){finishBenchmark(true);return}
 const order=groupOnly?shownGroup.indices.slice():scenes.map((_,i)=>i);
 $('testGroup').hidden=true;
 bench={order,restore:selected,index:0,values:[],since:performance.now(),frames:0,w:prevW,h:prevH,limit:lowRate?30:+prefs.limit};
 switchScene(order[0],true);benchmarkText();
}
function benchmarkText(){
 $('test').textContent='Остановить тест';
 $('report').textContent=(bench.index+1)+' из '+bench.order.length+' · '+sceneNames[bench.order[bench.index]]+' · '+bench.w+' × '+bench.h;
}
function sampleBenchmark(now){
 if(bench.w!==prevW||bench.h!==prevH||host.document.hidden){finishBenchmark(true);return}
 const elapsed=now-bench.since;
 if(elapsed<850)return;
 if(!bench.frames)bench.first=now;
 bench.frames++;
 if(now-bench.first<1900)return;
 bench.values.push(Math.round((bench.frames-1)*1000/(now-bench.first)));
 if(++bench.index>=bench.order.length){finishBenchmark(false);return}
 bench.frames=0;bench.since=now;switchScene(bench.order[bench.index],true);benchmarkText();
}
function finishBenchmark(cancel){
 const result=bench;bench=null;$('testGroup').hidden=false;switchScene(result.restore,true);updateTestLabel();
 if(cancel){$('report').textContent='Тест остановлен';return}
 const fps=Math.min(...result.values),i=result.order[result.values.indexOf(fps)],avg=Math.round(result.values.reduce((a,b)=>a+b,0)/result.values.length);
 let advice=fps>=result.limit*.90?'Оставьте текущий режим.':fps>=29?'Для ровного показа выберите 30 FPS.':result.h>720?'Попробуйте 720p и 30 FPS.':'Проверьте аппаратное ускорение браузера.';
 $('report').textContent=result.w+' × '+result.h+' · В среднем '+avg+' FPS. Самая медленная сцена «'+sceneNames[i]+'» — '+fps+' FPS. '+advice;
 if(panel!=='settings')toast('Тест окончен. Результаты в настройках.',5000);
}
$('test').onclick=()=>startBenchmark(false);
$('testGroup').onclick=()=>startBenchmark(true);
