'use strict';
const Switch=require('../app/src/audio-switch.js'),assert=require('node:assert/strict');
function makeStream(id){
 const track={readyState:'live',stop(){this.readyState='ended'},getSettings(){return {deviceId:id}},addEventListener(k,f){this[k]=f}};
 return {getTracks:()=>[track],getAudioTracks:()=>[track],track};
}
(async()=>{
 const player={paused:false,currentTime:26.7,pause(){this.paused=true}},err=[],pending=[];
 let connected=null;
 const input=new Switch({player,openGraph:async()=>({createMediaStreamSource(stream){return {stream,disconnect(){this.dead=true}}}}),
  activate:n=>connected=n,changed:()=>{},fail:e=>err.push(e),resume:()=>player.paused=false,
  acquire:id=>new Promise((resolve,reject)=>pending.push({id,resolve,reject}))});
 const first=makeStream('one'),second=makeStream('two'),late=makeStream('late');
 let job=input.listen();await Promise.resolve();assert.ok(input.pending&&!player.paused);
 pending.shift().reject(new Error('denied'));await job;
 assert.ok(!player.paused&&!input.live&&err.length===1);
 job=input.listen();await Promise.resolve();input.files();pending.shift().resolve(late);await job;
 assert.ok(late.track.readyState==='ended'&&!player.paused&&!input.live);
 job=input.listen();await Promise.resolve();pending.shift().resolve(first);await job;
 assert.ok(input.live.id==='one'&&player.paused&&connected.stream===first);
 job=input.listen('missing');await Promise.resolve();pending.shift().reject(Error('No such device'));await job;
 assert.equal(input.live.id,'one');assert.equal(err.length,2);
 job=input.listen('two');await Promise.resolve();pending.shift().resolve(second);await job;
 assert.ok(input.live.id==='two'&&first.track.readyState==='ended');
 first.track.ended();assert.equal(input.live.id,'two');
 input.files();assert.ok(!player.paused&&!input.live&&connected===null&&second.track.readyState==='ended');
 assert.equal(player.currentTime,26.7);
 for(let i=0;i<30;i++){
  player.paused=!!(i%2);const stream=makeStream('mic');
  job=input.listen();await Promise.resolve();pending.shift().resolve(stream);await job;
  assert.ok(input.live&&player.paused);input.files();
  assert.equal(player.paused,!!(i%2));assert.equal(stream.track.readyState,'ended');
 }
 const dropped=makeStream('gone');player.paused=false;job=input.listen();await Promise.resolve();pending.shift().resolve(dropped);await job;
 dropped.track.ended();assert.ok(player.paused&&!input.live&&!connected);
 console.log('Input switching, pending request, denial, cancellation, device replacement, disconnect, 30 round trips OK');
})().catch(e=>{console.error(e);process.exitCode=1});
