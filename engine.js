import {bank} from './gt-samples.js'
import {Boxer} from './flat-six.js'
let ctx,out,node,model,latest,active=false
async function setup(){
try{
await ctx.audioWorklet.addModule('./flat-six.js')
node=new AudioWorkletNode(ctx,'boxer',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]})
}catch{
node=ctx.createScriptProcessor(1024,0,2);model=new Boxer(ctx.sampleRate)
node.onaudioprocess=e=>model.render(e.outputBuffer.getChannelData(0),e.outputBuffer.getChannelData(1))
}
if(model)model.bank=bank;else node.port.postMessage({bank})
let hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=38
node.connect(hp);hp.connect(out);if(latest)mix(latest)
}
export function audio(enabled){
active=enabled
try{
if(!ctx&&enabled){ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);setup()}
if(!ctx)return
if(enabled)ctx.resume()
out.gain.setTargetAtTime(enabled?.85:0,ctx.currentTime,.028)
if(!enabled)setTimeout(()=>{if(!active)ctx.suspend()},220)
}catch(e){console.warn(e)}}
export function mix(s){
latest=s;if(!active||!node)return
s={rpm:s.rpm,gear:s.gear,gas:s.gas,v:s.v||0}
if(model)model.set({...s});else node.port.postMessage(s)
}

// Short tyre and chassis resonances on a separate bus. The boxer mix is untouched.
let thud
export function jointSound(strength,axle,age){
 if(!active||!ctx||ctx.state!=='running'||strength<=0)return
 if(!thud){
  const rate=ctx.sampleRate
  thud=ctx.createBuffer(1,Math.ceil(rate*.115),rate)
  const wave=thud.getChannelData(0)
  for(let i=0;i<wave.length;i++){
   const t=i/rate,tau=t*2*Math.PI
   const body=Math.sin(tau*87+1.6*(1-Math.exp(-95*t)))*Math.exp(-43*t)
   const tap=(.44*Math.sin(tau*173)+.23*Math.sin(tau*327))*Math.exp(-82*t)
   wave[i]=(body+tap)*Math.min(1,t*650)*Math.min(1,(.115-t)*100)
  }
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=thud;source.playbackRate.value=axle===1?1.06:.93
 gain.gain.value=strength*(axle===1?.12:.095)
 source.connect(gain);gain.connect(out)
 source.onended=()=>{source.disconnect();gain.disconnect()}
 source.start(ctx.currentTime+Math.max(0,.022-age))
}
