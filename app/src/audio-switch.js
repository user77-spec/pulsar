// Switch only the analyser tap. The speakers are permanently wired to the file player.
// A request id makes permission dialogs cancellable, even if a stream arrives late.
class AudioSwitch {
 constructor({player,openGraph,acquire,activate,changed,fail,resume}){
  Object.assign(this,{player,openGraph,acquire,activate,changed,fail,resume});
  this.seq=0;this.live=null;this.pending=false;this.wasPlaying=false;
 }
 stop(stream){if(stream)for(const t of stream.getTracks())t.stop()}
 dispose(item){if(!item)return;try{item.node.disconnect()}catch{}this.stop(item.stream)}
 async listen(id=''){
  const ticket=++this.seq;
  this.pending=true;this.changed();
  let stream,node;
  try{
   const graph=await this.openGraph();
   if(ticket!==this.seq)return;
   stream=await this.acquire(id);
   if(ticket!==this.seq){this.stop(stream);return}
   const track=stream.getAudioTracks()[0];
   if(!track||track.readyState==='ended')throw new Error('Микрофон отключён');
   node=graph.createMediaStreamSource(stream);
   const previous=this.live;
   const active={stream,track,node,id:track.getSettings?.().deviceId||id};
   // All fallible device preparation finishes before the current input is interrupted.
   this.activate(node,!!previous);
   if(!previous){
    this.wasPlaying=!this.player.paused&&!this.player.ended;
    this.player.pause();
   }
   this.live=active;
   track.addEventListener('ended',()=>{
    if(this.live!==active)return;
    this.files(false);this.fail(new Error('Микрофон отключён. Трек оставлен на паузе.'));
   },{once:true});
   this.dispose(previous);
  }catch(err){
   this.dispose({stream,node});
   if(ticket===this.seq)this.fail(err);
  }finally{
   if(ticket===this.seq){this.pending=false;this.changed()}
  }
 }
 files(allowResume=true){
  ++this.seq;this.pending=false;
  const old=this.live,play=old&&this.wasPlaying&&allowResume;
  this.live=null;this.wasPlaying=false;
  if(old){this.dispose(old);this.activate(null,true)}
  this.changed();if(play)this.resume();
 }
}
if(typeof module==='object'&&module.exports)module.exports=AudioSwitch;
