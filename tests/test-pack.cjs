'use strict';
const assert=require('node:assert/strict');
const parse=require('../app/src/pack.js'),catalog=require('../app/src/catalog.json');
const ids=new Set(catalog.flatMap(g=>g.scenes.map(v=>v.id)));
const read=data=>parse(JSON.stringify(data),ids);
const a=read({title:'Тест',scenes:[{source:'tide',name:'Имя',code:'not executable'}]});
assert.deepEqual(a.scenes[0],{source:'tide',name:'Имя',zoom:1,angle:0,hue:0,fold:0});
assert.deepEqual(a,read(a));
for(const v of [{source:'bad'},{angle:800},{hue:'3'},{fold:1},{fold:2.5},{fold:-3},{fold:17},{zoom:0},{zoom:4},{name:''},{name:3}]){
 assert.throws(()=>read({title:'Test',scenes:[{source:'tide',name:'test',...v}]}));
}
for(const data of [{},{title:'no',scenes:[]},{title:'too many',scenes:Array(9).fill(a.scenes[0])}])assert.throws(()=>read(data));
assert.throws(()=>parse('{',ids));
assert.throws(()=>parse(' '.repeat(65537),ids));
const example=require('../app/Remix.json');
assert.equal(read(example).scenes.length,8);
console.log('Scene pack validation, round trip and bounds OK');
