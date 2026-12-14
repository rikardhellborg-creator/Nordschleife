// Combustion model. Two offset three-cylinder banks, separate acoustic paths.
export class Boxer{
constructor(sr){
this.seed=23713;this.air=this.airBase=this.airSoft=0
this.cursor=0;this.blend=0;this.sampleLow=0;this.sr=sr;this.phase=0;this.speed=940;this.load=0;this.gear=1;this.pos=0
this.pipe=new Float32Array(4096);this.room=new Float32Array(4096)
this.delay=[.00213,.00246,.00207,.00252,.00221,.0024].map(t=>Math.round(t*sr))
this.fire=[1,.94,1.035,.96,1.02,.985];this.bass=this.low=this.shiftLeft=0
this.f1=this.f2=this.f3=this.f4=this.f5=this.f6=this.dry=0
this.state={rpm:940,v:0,gear:1,x:0,slip:0}
this.size=2048;this.wave=new Float32Array(this.size)
for(let i=0;i<this.size;i++){let p=i/this.size;this.wave[i]=(1-Math.exp(-p*100))*(Math.exp(-p*13)-.28*Math.exp(-p*3.2))*(1-p)}
}
set(s){
if(s.gear!==this.gear){
 this.upshift=s.gear>this.gear
 this.shiftStart=this.speed
 this.shiftLength=Math.round(this.sr*(this.upshift?.083:.098))
 this.shiftLeft=s.v>5?this.shiftLength:0
 this.gear=s.gear
}
if(!s.v)this.shiftLeft=0
if(!s.v)this.air=0
this.state=s
}
sample(entry){
 const w=entry.w, position=this.cursor%w.length, i=position|0
 return w[i]+(w[(i+1)%w.length]-w[i])*(position-i)
}
render(l,r){
let s=this.state,sr=this.sr,dt=1/sr
let d1=Math.round(sr*.0044),d2=Math.round(sr*.0081),d3=Math.round(sr*.0197),d4=Math.round(sr*.0327)
// Smooth, band-limited air only at the upper end of the car's speed range.
const u=Math.max(0,Math.min(1,((s.v||0)*3.6-280)/38))
const airTarget=u*u*(3-2*u),airRate=1-Math.exp(-dt*12)
const softAir=1-Math.exp(-dt*5100),bassAir=1-Math.exp(-dt*940)
let rate=1-Math.exp(-dt*39),soft=1-Math.exp(-dt*28)
for(let i=0;i<l.length;i++){
// Keep the recorded loop and cylinder phase running throughout the handover.
let loadTarget=s.gas?1:.035
if(this.shiftLeft>0){
 const t=1-(--this.shiftLeft)/this.shiftLength
 const ease=t*t*(3-2*t),pulse=16*t*t*(1-t)*(1-t)
 this.speed=this.shiftStart+(s.rpm-this.shiftStart)*ease
 if(this.upshift)loadTarget*=1-.12*pulse
 else loadTarget+=(1-loadTarget)*.48*pulse
}else this.speed+=(s.rpm-this.speed)*rate
this.load+=(loadTarget-this.load)*soft
let n=this.speed/9000,a=this.load,idx=this.pos&4095
this.phase+=this.speed*dt*.05
if(this.phase>=6)this.phase-=6
let bank=this.phase|0,p=this.phase-bank
// Keep the cylinder harmonics, without broadband wind, tyre or intake noise.
let fire=this.wave[(p*2048)|0]*this.fire[bank]
let pulse=fire*(.42+.77*a)
this.pipe[idx]=pulse
let exh=this.pipe[(idx-this.delay[bank])&4095]+.41*this.pipe[(idx-d1)&4095]-.22*this.pipe[(idx-d2)&4095]
this.low+=(exh-this.low)*.23
this.bass+=(this.low-this.bass)*.025
this.dry+=(this.bass-this.dry)*.003
let base=this.low-this.dry,body=this.bass-this.dry
// Damped intake and exhaust resonances, driven by cylinder pulses
this.f1+=.037*(base-this.f2-.45*this.f1);this.f2+=.037*this.f1
this.f3+=.108*(fire-this.f4-.31*this.f3);this.f4+=.108*this.f3
this.f5+=.219*(fire-this.f6-.36*this.f5);this.f6+=.219*this.f5
let bark=(base*.84+body*.78+this.f1*.28)*(1.02-.26*n)
let intake=(this.f3*.24+this.f5*(.044+.119*n))*(.13+a)*(.25+.86*n)
let signal=(bark+intake)*(.71+.31*n)
if(this.bank){
 this.cursor+=this.speed*dt*6.4
 this.blend+=(1-this.blend)*dt*14
 if(this.blend>.0001){
  const bank=this.bank
  let j=0
  while(j<bank.length-2&&bank[j+1].rpm<this.speed)j++
  const lo=bank[j],hi=bank[j+1]
  let w=Math.max(0,Math.min(1,(this.speed-lo.rpm)/(hi.rpm-lo.rpm)))
  w=w*w*(3-2*w)
  const raw=(this.sample(lo)*(1-w)+this.sample(hi)*w)
  this.sampleLow+=(raw-this.sampleLow)*Math.min(.95,(2400+a*17500+n*3000)*dt)
  const throttle=.1+.88*a
  const body=this.sampleLow*(1-throttle)+raw*throttle
  const recorded=body*(.039+.071*a+.022*n)
  const fraction=this.blend*(.92-.42*Math.max(0,(1600-this.speed)/750)-.19*Math.max(0,(this.speed-8300)/700))
  signal+=(recorded-signal)*fraction
 }
}
this.room[idx]=signal
let left=signal+.19*this.room[(idx-d3)&4095],right=signal+.17*this.room[(idx-d4)&4095]
if(airTarget>0||this.air>.0001){
 this.air+=(airTarget-this.air)*airRate
 this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
 this.airSoft+=(this.seed/2147483648-1-this.airSoft)*softAir
 this.airBase+=(this.airSoft-this.airBase)*bassAir
 const wind=(this.airSoft-this.airBase)*.029*this.air
 left+=wind;right+=wind*.96
}
l[i]=left/(.8+Math.abs(left));r[i]=right/(.8+Math.abs(right));this.pos++
}
}}
if(typeof AudioWorkletProcessor!=='undefined'){
class Motor extends AudioWorkletProcessor{
constructor(){super();this.model=new Boxer(sampleRate);this.port.onmessage=e=>{if(e.data.bank)this.model.bank=e.data.bank;else this.model.set(e.data)}}
process(inputs,outputs){this.model.render(outputs[0][0],outputs[0][1]);return true}}
registerProcessor('boxer',Motor)}
