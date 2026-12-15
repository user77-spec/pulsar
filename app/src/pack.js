// Data only: a remix can reference a bundled scene, never arbitrary JS, URLs or GLSL.
function parsePack(text,ids){
 if(text.length>65536)throw Error('Набор больше 64 КБ');
 let data;
 try{data=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('Не удалось прочитать JSON')}
 function name(s){
  if(typeof s!=='string'||!s.trim()||s.trim().length>16||/[\u0000-\u001f]/.test(s))throw Error('В названии должно быть от 1 до 16 символов');
  return s.trim();
 }
 if(!Array.isArray(data?.scenes)||!data.scenes.length||data.scenes.length>8)throw Error('В наборе должно быть от 1 до 8 сцен');
 return {title:name(data.title),scenes:data.scenes.map((v,i)=>{
  if(!ids.has(v?.source))throw Error('Неизвестный источник в сцене '+(i+1));
  const item={source:v.source,name:name(v.name)};
  for(const [key,def,min,max] of [['hue',0,-360,360],['angle',0,-360,360],['zoom',1,.4,3],['fold',0,0,16]]){
   const x=v[key]===undefined?def:v[key];
   if(!Number.isFinite(x)||x<min||x>max||key==='fold'&&(!Number.isInteger(x)||x===1))throw Error('Проверьте '+key+' в сцене '+(i+1));
   item[key]=x;
  }
  return item;
 })};
}
if(typeof module==='object'&&module.exports)module.exports=parsePack;
