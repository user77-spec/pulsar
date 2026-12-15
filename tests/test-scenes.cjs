'use strict';
// Exercise the real catalogue and benchmark with a virtual clock and DOM stubs.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const catalog=require('../app/src/catalog.json'),pack=require('../app/Remix.json');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'../app',f),'utf8');
const built=read('index.html');
new vm.Script(built.split('<script>')[1].split('</script>')[0]);
assert.equal((built.match(/data:image\/webp;base64,/g)||[]).length,catalog.flatMap(g=>g.scenes).length);
assert.equal((built.match(/data:audio\/mpeg;base64,/g)||[]).length,1);
assert.ok(!/\[\[[\w.-]+\]\]/.test(built));
assert.ok(!/(?:src=|href=|url\()["']?https?:/i.test(built));
const el=()=>({firstChild:{},style:{},append(){},prepend(){},replaceChildren(){},remove(){}});
const elements=new Map(),$=id=>{if(!elements.has(id))elements.set(id,el());return elements.get(id)};
const env={assert,pack,window:{document:{hidden:false}},document:{hidden:false},Image:class {constructor(){this.style={}}},$,button:el,icon:()=>'',press:()=>{},toast:()=>{},closePanels:()=>{},panel:null,
  performance:{now:()=>0},sources:{catalog,covers:[]},prefs:{hue:0,limit:60}};
vm.runInNewContext([read('src/pack.js'),read('src/catalog.js'),read('src/render.js'),`
assert.equal(selected,0);
assert.deepEqual(Array.from(groups,g=>g.title).join(','),sources.catalog.map(g=>g.title).join(','));
for(let i=0;i<scenes.length;i++){
 switchScene(i);
 const s=scenes[selected];
 assert.equal(s.image,i);
 assert.equal(sources.catalog[s.bank].scenes[s.slot].id,s.id);
 assert.equal(nextAuto(),selected+1);
 prefs.rangeAuto='group';assert.equal(nextAuto(),s.group.indices[(s.index+1)%s.group.indices.length]);
 prefs.rangeAuto='all';
}
switchScene(selected+1);assert.equal(selected,0);
changeGroup(-1);assert.equal(shownGroup,groups.at(-1));
const restore=selected;
function completeRun(groupOnly){
 const start=selected,count=groupOnly?shownGroup.indices.length:scenes.length;
 const slowest=groupOnly?shownGroup.indices[Math.min(1,count-1)]:1;
 $(groupOnly?'testGroup':'test').onclick();
 assert.equal(bench.order.length,count);
 let t=0;
 for(let n=0;bench&&n<25000;n++)sampleBenchmark(t+=selected===slowest?50:16.667);
 assert.equal(bench,null);
 assert.equal(selected,start);
 assert.ok($('report').textContent.includes(sceneNames[slowest]));
 assert.ok($('report').textContent.includes('20 FPS'));
}
completeRun(true);completeRun(false);assert.equal(selected,restore);
installPack(parsePack(JSON.stringify(pack),builtins),true);
assert.equal(scenes.length,builtinCount+8);assert.ok(scenes[selected].custom);
completeRun(true);startBenchmark();resetPack();
assert.equal(bench,null);assert.equal(scenes.length,builtinCount);
assert.equal(selected,0);
`].join('\n'),env);
console.log('Catalogue, variants, navigation, full and section benchmarks, restore and HTML checks OK');
