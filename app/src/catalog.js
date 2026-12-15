const scenes=[],sceneNames=[],groups=[],covers=[],tiles=[],builtins=new Map();
let selected=0,sceneTime=0,shownGroup=null;
function addGroup(title,entries){
 const group={title,indices:[],cursor:0};
 group.tab=button('',title,()=>switchScene(group.indices[group.cursor]));
 group.tab.textContent=title;
 $('groups').append(group.tab);groups.push(group);
 entries.forEach((entry,index)=>{
  const i=scenes.length;
  const item={zoom:1,hue:0,angle:0,fold:0,custom:false,...entry,group,index};
  scenes.push(item);sceneNames.push(item.name);group.indices.push(i);
  const tile=button('tile',item.name+' ('+(index+1)+')',()=>switchScene(i));
  const pic=new Image();pic.alt='';pic.decoding='async';pic.src=sources.covers[item.image];
  if(item.hue)pic.style.filter='hue-rotate('+item.hue+'deg)';
  tile.innerHTML='<span class="tileLabel"></span><span class="activeMark">'+icon('check')+'</span>';
  tile.firstChild.textContent=item.name;tile.prepend(pic);
  tiles.push(tile);covers.push(pic);
  if(!item.custom)builtins.set(item.id,item);
 });
}
sources.catalog.forEach((g,bank)=>addGroup(g.title,g.scenes.map((entry,slot)=>({...entry,slot,bank,image:scenes.length+slot}))));
const builtinCount=scenes.length;
function markScene(){
 const {group,index,hue}=scenes[selected];
 group.cursor=index;
 if(group!==shownGroup){
  shownGroup=group;
  $('testGroup').textContent='Проверить «'+group.title+'» ('+group.indices.length+')';
  $('tiles').replaceChildren(...group.indices.map(i=>tiles[i]));
  for(const g of groups)press(g.tab,g===group);
  if($('groups').scrollWidth>$('groups').clientWidth)group.tab.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 for(const i of group.indices)press(tiles[i],i===selected);
 $('poster').style.backgroundImage='url("'+covers[selected].src+'")';
 $('poster').style.filter='hue-rotate('+(prefs.hue+hue*Math.PI/180)+'rad)';
 $('sentScene').textContent=sceneNames[selected];
 if($('tiles').scrollWidth>$('tiles').clientWidth)tiles[selected].scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
}
function changeGroup(step){
 const n=groups.length,g=groups[(groups.indexOf(shownGroup)+step+n)%n];
 switchScene(g.indices[g.cursor]);
}
function nextAuto(){
 const {group,index}=scenes[selected];
 return prefs.rangeAuto==='group'?group.indices[(index+1)%group.indices.length]:selected+1;
}
function updateTestLabel(){
 $('test').textContent='Проверить все сцены ('+scenes.length+')';
 $('report').textContent='Все сцены займут около '+Math.ceil(scenes.length*2.8)+' с. Один раздел — до 23 с.';
}
function resetPack(){
 if(bench)finishBenchmark(true);
 if(scenes.length===builtinCount)return;
 if(selected>=builtinCount)selected=0;
 previousScene=-1;fadeStart=0;
 groups.pop().tab.remove();
 for(const a of [scenes,tiles,covers,sceneNames])a.length=builtinCount;
 $('removePack').hidden=true;markScene();updateTestLabel();
}
function installPack(data,show){
 if(show)resetPack();
 addGroup(data.title,data.scenes.map(v=>({...builtins.get(v.source),...v,custom:true})));
 $('removePack').hidden=false;
 if(show){switchScene(builtinCount);closePanels();toast('Подключён набор «'+data.title+'»')}
 updateTestLabel();
}
async function importPack(file){
 if(!file)return;
 try{
  if(file.size>65536)throw Error('Набор больше 64 КБ');
  const data=parsePack(await file.text(),builtins);
  installPack(data,true);
  try{localStorage.setItem('pulsar-pack',JSON.stringify(data))}catch{}
 }catch(e){toast(e.message,5000)}
}
$('attachPack').onclick=()=>$('packPicker').click();
$('packPicker').onchange=e=>{importPack(e.target.files[0]);e.target.value=''};
$('removePack').onclick=()=>{
 resetPack();try{localStorage.removeItem('pulsar-pack')}catch{}
 toast('Набор отключён');
};
$('exportPack').onclick=()=>{
 const data={title:'Мой микс',scenes:shownGroup.indices.map(i=>{
  const {id:source,name,zoom,angle,hue,fold}=scenes[i];return {source,name,zoom,angle,hue,fold};
 })};
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 a.download='Pulsar-remix.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
};
try{const text=localStorage.getItem('pulsar-pack');if(text)installPack(parsePack(text,builtins),false)}catch{}
markScene();updateTestLabel();
