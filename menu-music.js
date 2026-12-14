export function menuMusic(button,home){
 const track=new Audio()
 track.loop=true
 track.preload='metadata'
 track.src='./gruene-hoelle.mp3'
 let context,gain,timer,enabled=true,started=false,wanted=false
 function label(playing){
   button.classList.toggle('playing',playing)
   button.setAttribute('aria-label',(playing?'Pausa ':'Spela ')+'Grüne Hölle')
   button.setAttribute('aria-pressed',String(playing))
 }
 function sync(){
   const on=enabled && started && home() && !document.hidden
   if(!on&&!wanted)return
   if(on&&wanted&&!track.paused&&context?.state==='running')return
   wanted=on
   clearTimeout(timer)
   if(on&&!context){
     try{
       context=new (window.AudioContext||window.webkitAudioContext)()
       gain=context.createGain()
       gain.gain.value=0
       context.createMediaElementSource(track).connect(gain).connect(context.destination)
     }catch{gain=null;track.volume=.4}
   }
   if(gain){
     const t=context.currentTime,p=gain.gain,prev=p.value
     p.cancelScheduledValues(t)
     p.setValueAtTime(prev,t)
     p.linearRampToValueAtTime(on?.4:0,t+(on?.95:.64))
   }
   if(on){
     context?.resume().catch(()=>{})
     track.play().catch(()=>{if(wanted&&track.paused){wanted=false;label(false)}})
   }else{
     label(false)
     if(document.hidden)track.pause()
     else timer=setTimeout(()=>{if(!wanted)track.pause()},665)
   }
 }
 track.onplaying=()=>label(wanted)
 track.onpause=()=>label(false)
 button.onclick=()=>{enabled=!wanted;started=true;sync()}
 document.addEventListener('click',e=>{
   if(!home()||e.target.closest('#music'))return
   started=true;if(!e.target.closest('#garage,#start'))sync()
 },true)
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',sync)
 label(false)
 return sync
}
