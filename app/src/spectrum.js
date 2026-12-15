// Two FFT windows, a fixed sampling cadence and a time-stamped output ring.
// Each analyser supplies bytes in [-96, 0] dB. Accumulate power in linear units.
class PulseSpectrum {
 constructor(rate,longN=rate>64000?4096:2048){
  this.rate=rate;this.longN=longN;this.shortN=longN/2;
  this.db=Float32Array.from({length:256},(_,i)=>i?10**((i-255)*96/2550):0);
  this.edges=[32,165,420,1500,2900,5500,10500,18000];
  this.floor=[.016,.008,.004,.0025,.0019,.0014,.00085];
  this.lanes=new Uint8Array(64);this.lo=new Uint16Array(64);this.hi=new Uint16Array(64);
  this.count=new Uint8Array(7);
  // Split each octave range without gaps. Keep one bin in narrow bass slots.
  const widths=[12,8,12,7,7,10,8];
  for(let j=0,i=0;j<7;j++){
   const n=j<2?this.longN:this.shortN;
   const bin=k=>Math.min(n/2,Math.max(1,Math.round(this.edges[j]*(this.edges[j+1]/this.edges[j])**(k/widths[j])*n/rate)));
   for(let k=0;k<widths[j];k++,i++){
    this.lo[i]=bin(k);this.hi[i]=Math.min(n/2,Math.max(bin(k+1),this.lo[i]+1));this.lanes[i]=j;
    if(this.lo[i]<this.hi[i])this.count[j]++;
   }
  }
  for(const key of ['sum','rise','ref','action','mean','env'])this[key]=new Float32Array(7);
  this.binPrev=new Float32Array(64);this.binEnv=new Float32Array(64);
  this.peak=new Float32Array(64);
  this.hits=new Float32Array(3);this.at=new Float64Array(3);
  this.times=new Float64Array(128);this.frames=Array.from(this.times,()=>new Float32Array(72));
  this.reset();
 }
 reset(){
  this.head=0;this.lastTime=-1000;this.thump=0;
  this.times.fill(-1e6);this.at.fill(-1e6);this.hits.fill(0);
  for(const a of [this.mean,this.env,this.binEnv,this.binPrev,this.peak,...this.frames])a.fill(0);
  this.ref.set(this.floor);
 }
 // normalised attack, short peak hold and independent decay for each drum family
 strike(i,now,score,refractory,tail){
  let age=now-this.at[i];
  if(score>.22&&age>=refractory){
   this.at[i]=now;this.hits[i]=Math.min(1,score);age=0;
  }else if(age<=32)this.hits[i]=Math.max(this.hits[i],Math.min(1,score));
  return this.hits[i]*Math.exp(-Math.max(0,age-23)/tail);
 }
 push(now,slow,fast){
  const dt=this.lastTime<0?.01:Math.min(.25,Math.max(.001,(now-this.lastTime)/1000));
  this.lastTime=now;
  this.head=(this.head+1)%128;const out=this.frames[this.head];this.times[this.head]=now;
  this.sum.fill(0);this.rise.fill(0);
  const decay=Math.exp(-dt*.43),follow=1-Math.exp(-dt*19),fall=1-Math.exp(-dt*11);
  for(let i=0;i<64;i++){
   const j=this.lanes[i],fft=j<2?slow:fast;
   let e=0;
   if(fft)for(let k=this.lo[i];k<this.hi[i];k++)e+=this.db[fft[k]];
   const amp=Math.sqrt(e),floor=this.floor[j]*.022;
   const x=Math.max(0,amp-floor),diff=Math.max(0,x-this.binPrev[i]);
   this.sum[j]+=x*x;this.rise[j]+=diff*diff;
   this.binPrev[i]+=follow*(x-this.binPrev[i]);
   this.peak[i]=Math.max(this.floor[j]*.68,x,this.peak[i]*decay);
   const z=Math.min(1,Math.sqrt(x/this.peak[i]));
   this.binEnv[i]+=(z-this.binEnv[i])*(z>this.binEnv[i]?.68:fall);
   out[8+i]=this.binEnv[i];
  }
  for(let j=0;j<7;j++){
   const amp=Math.sqrt(this.sum[j]),flux=Math.sqrt(this.rise[j]);
   this.ref[j]=Math.max(this.floor[j],amp,this.ref[j]*decay);
   const x=amp/this.ref[j],delta=flux/this.ref[j];
   const focus=Math.max(0,x-.95*this.mean[j]);
   this.action[j]=Math.min(1.4,Math.max(0,delta-.07)*1.14+Math.max(0,focus-.055)*.7);
   this.mean[j]+=(x-this.mean[j])*(1-Math.exp(-dt*6.1));
   const target=x**.76,rate=target>this.env[j]?(j<3?36:62):(j<3?11:17);
   this.env[j]+=(target-this.env[j])*(1-Math.exp(-dt*rate));
  }
  const e=this.env,d=this.action;
  // Coincident mid / presence transients favour claps and snare over sustained tones.
  const edge=Math.min(d[3],d[4]),body=Math.max(d[1],d[2]);
  const kick=this.strike(0,now,(d[0]-.10)*1.63,157,123);
  const punch=.35+.65*Math.min(1,Math.sqrt(this.sum[3]+this.sum[4])/Math.max(.001,this.ref[3],this.ref[4]));
  // Limit false events from harmonics of a pluck or the weak treble tail of a clap.
  const presence=this.sum[3]+this.sum[4];
  const width=Math.min(1,5*Math.sqrt(Math.min(this.sum[3],this.sum[4])/(presence+1e-10)));
  const colour=Math.min(1,Math.max(0,5.2*Math.sqrt((this.sum[5]+this.sum[6])/(presence+1e-7))-.24));
  const broadband=Math.max(width,Math.min(1,Math.sqrt(presence/(this.sum[2]+1e-7))*.5));
  const snare=this.strike(1,now,broadband*punch*1.5*(.32*Math.max(d[3],d[4])+.39*edge+.29*Math.min(body,Math.max(d[3],d[4]))-.105),112,112);
  const hat=this.strike(2,now,colour*(Math.max(d[5],d[6])-.115)*1.45,62,52);
  this.thump+=(kick-this.thump)*(1-Math.exp(-dt*68));
  out[0]=e[0];out[1]=.28*e[1]+.48*e[2]+.24*e[3];out[2]=(.64*e[5]+.36*e[6])*(.38+.62*colour);out[3]=this.thump;
  out[4]=snare;out[5]=hat;out[6]=e[6];out[7]=Math.min(1,(now-this.at[1])/335);
 }
 read(now,prefs,power,accents,bands){
  let idx=this.head;
  for(let k=1;k<128&&this.times[idx]>now-prefs.delay;k++)idx=(idx+127)%128;
  const f=this.frames[idx],g=prefs.sensitivity*.0001;
  const bass=g*prefs.bassMix,mid=g*prefs.midMix,snap=g*prefs.drumMix,top=g*prefs.highMix;
  power[0]=Math.min(1.42,f[0]*bass);power[1]=Math.min(1.6,f[1]*mid);
  power[2]=Math.min(1.62,f[2]*top);power[3]=Math.min(1.54,f[3]*bass);
  accents[0]=Math.min(1.62,f[4]*snap);accents[1]=Math.min(1.7,f[5]*top);
  accents[2]=Math.min(1.6,f[6]*top);accents[3]=f[7];
  for(let i=0;i<64;i++)bands[i]=Math.min(1.4,f[8+i]*(i<12?bass:i<39?mid:i<46?snap:top));
 }
}
if(typeof module==='object'&&module.exports)module.exports=PulseSpectrum;
