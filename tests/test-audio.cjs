'use strict';
const assert=require('node:assert/strict');
const Spectrum=require('../app/src/spectrum.js');
for(const rate of [44100,48000,96000]){
 const settings={sensitivity:100,delay:0,bassMix:100,highMix:100,drumMix:100,midMix:100};
 const s=new Spectrum(rate),slow=new Uint8Array(s.longN/2),fast=new Uint8Array(s.shortN/2);
 const p=new Float32Array(4),h=new Float32Array(4),b=new Float32Array(64);
 function snapshot(t,opts={}){
  s.read(t,{...settings,...opts},p,h,b);
  const a=[...p,...h,...b];assert.ok(a.every(Number.isFinite));return a;
 }
 function tick(t,parts){
  for(const buf of [slow,fast]){
   buf.fill(0);
   for(const [freq,strength] of parts)buf[Math.round(freq*buf.length*2/rate)]=strength;
  }
  s.push(t,slow,fast);return snapshot(t);
 }
 const bass=[[62,210]],lead=[[660,193]],drum=[[1830,168],[2560,160],[3190,175],[4440,165]],hat=[[8100,154],[12500,148],[15800,139]];
 // Independent responses and no repeating attacks on a held spectrum.
 for(const [sound,ch] of [[bass,3],[lead,1],[drum,4],[hat,5]]){
  s.reset();let a;
  for(let t=0;t<60;t+=10)a=tick(t,sound);
  if(ch===1)assert.ok(Math.abs(a[1]-.48*(1-Math.exp(-.060*36)))<.001);
  else assert.ok(a[ch]>.45,'Missing channel '+ch);
  for(const other of [3,4,5])if(ch!==other)assert.ok(a[other]<.02);
  for(let t=60;t<1100;t+=10)a=tick(t,sound);
  assert.ok(Math.max(a[3],a[4],a[5])<.01);
  for(let t=1100;t<2300;t+=10)a=tick(t,[]);
  assert.ok(Math.max(...a.slice(0,7),...a.slice(8))<.001);
 }
 s.reset();
 // Constant bass with quiet high-frequency impulses, tested at two frame rates.
 for(let t=0;t<=3200;t+=10){
  let a=tick(t,(t>=1000&&t%200<30)?[...bass,...hat]:bass);
  if(t>=1000&&t%200===20){assert.ok(a[5]>.7);assert.ok(a[3]<.05);assert.ok(a[0]>.9)}
 }
 for(const fps of [30,60]){
  s.reset();let hits=0,prev=0,frame=0;
  for(let t=0;t<3000;t+=10){
   tick(t,t%200<30?hat:[]);
   if(t>=frame*1000/fps){
    const x=snapshot(t)[5];if(x>.45&&prev<.45)hits++;
    prev=x;frame++;
   }
  }
  assert.equal(hits,15);
 }
 s.reset();
 for(let t=0;t<=600;t+=10)tick(t,t<20?[...bass,...lead,...drum,...hat]:[]);
 for(const delay of [0,200,500]){
  assert.ok(snapshot(delay+10,{delay})[5]>.5);
  if(delay)assert.equal(snapshot(delay-10,{delay})[5],0);
 }
 let cut=snapshot(210,{delay:200,highMix:0});
 assert.ok(cut[3]>.4&&cut[4]>.45&&cut[5]===0&&cut[2]===0&&cut[6]===0);
 cut=snapshot(210,{delay:200,sensitivity:0});
 assert.equal(Math.max(...cut.slice(0,7),...cut.slice(8)),0);
 s.reset();assert.equal(snapshot(620,{delay:500})[4],0);
 console.log('FFT '+rate+' Hz — channels, transients, decay, 30/60 FPS, delay, gains and reset OK');
}
