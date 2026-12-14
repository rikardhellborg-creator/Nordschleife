import {bindControls} from './input.js'
import {artwork} from './art.js'
import {road,sections,L,N,mod,kleine,selectTrack,project} from './track.js'
import {crossJoints,suspension} from './joints.js'
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
import {audio,mix,jointSound} from './engine.js'
const $=id=>document.getElementById(id),show=(id,v)=>$(id).hidden=!v,write=(id,v)=>{const el=$(id);if(el.textContent!==String(v))el.textContent=v},clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
let training=0,sound=true,assist=false,short=false,cam=0,state='home',draw,s,keys={},last,startM,finish,record
import {menuMusic} from './menu-music.js'
const music=menuMusic($('music'),()=>state==='home')
function icon(id,d){$(id).innerHTML='<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'}
icon('settings','M3 7h3m4 0h11M3 17h11m4 0h3M6 4h4v6H6zM14 14h4v6h-4z')
icon('pause','M8 5v14m8-14v14');icon('left','M15 5l-7 7 7 7');icon('right','M9 5l7 7-7 7');icon('cam','M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0')
function fmt(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+String(Math.floor(t*1000)%1000).padStart(3,'0')}
let outlineRoad,baseMap,lastDot
function map(id,i){
 if(road!==outlineRoad){
  outlineRoad=road;lastDot=-1
  baseMap=document.createElement('canvas');baseMap.width=360;baseMap.height=192
  const c=baseMap.getContext('2d');c.beginPath()
  c.strokeStyle='#ffffffee';c.lineJoin='round';c.lineWidth=5
  for(let n=0;n<N;n+=4)c.lineTo(...project(road[n]));c.closePath();c.stroke()
 }
 if(id==='map'){if(lastDot===i)return;lastDot=i}
 const c=$(id).getContext('2d');c.clearRect(0,0,360,192);c.drawImage(baseMap,0,0)
 c.beginPath();c.arc(...project(road[mod(i)]),id==='map'?10:8,0,7);c.fillStyle='#ffae30';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke()
}
function lengthText(){return (L/1000).toFixed(3).replace('.',',')+' km'}
function offset(){return kleine?[0,520,1780][training]:[0,2000,11500][training]}
function stage(){return kleine?['Tidsträning','Stigningen','Doseringen'][training]:['Tidsträning','Från Flugplatz','Karussell'][training]}
function key(){if(kleine)return 'eifel-1975-'+training+'-'+assist;return 'hellborg-ring-'+(training===2?'karussell':short)+'-'+assist}
function home(){
write('edition',kleine?'Kleine Nordschleife · 1975':'Nürburgring · Tyskland');write('hudName',kleine?'KLEINE · 1975':'NORDSCHLEIFE')
garageControls?.dispose();garageControls=null;cancelAnimationFrame(garageFrame);state='home';audio(false);music();release();show('overlay',false);show('menu',true);show('hud',false)
record=0;try{record=+localStorage.getItem(key())}catch{}
write('best',record?fmt(record):'–:––.–––');write('mode',short?'Träning':'Helt varv');write('length',short?'2,000 km':lengthText())
write('subtitle',stage()+'   ·   Torrt   ·   '+(assist?'Bromshjälp på':'Bromshjälp av'))
map('outline',offset()/4)}
function panel(title,body,buttons){
show('overlay',true);$('panel').innerHTML='<h2>'+title+'</h2><p>'+body+'</p>'
buttons.forEach(([label,fn],i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;if(!i)b.className='primary';$('panel').append(b)})}
const creditGT='<div class="byline">Motorljud · <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Porsche_992_-_engine_and_exhaust_sound_(YouTube_PqvY5ONBjxw).opus">Porsche 911 GT3 992</a> av Mr.Alexandre · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a><br>Filtrerade och varvtalsanpassade klipp blandade med syntetiskt ljud.</div>'
let garageFrame,garageControls
$('garage').onclick=()=>{
if(state!=='home')return
state='garage';music();show('overlay',true)
$('panel').innerHTML=`<div class="revPhoto"><img id="previewGT" src="gt3-rear.png" alt="Röd Porsche 911 GT3 sedd rakt bakifrån i depån vid skymning"><button class="round" id="exitGT" aria-label="Stäng">✕</button></div>
<div class="revConsole"><small>Porsche &nbsp; / &nbsp; 992</small><h2>911 GT3</h2>
<div class="row"><small>4,0 L · Boxersexa</small><b id="revs">950 rpm</b></div>
<div id="tach"><div></div></div>
<button id="revGT" class="primary">Håll inne för att gasa</button>
<button id="garageSound"></button>
<details><summary>Ljud och bilmodell</summary>${creditGT}<div class="byline"><a href="https://sketchfab.com/3d-models/porsche-911-gt3-2022-39df8be273464c6980171f5758bfde97" target="_blank" rel="noopener">Porsche 911 GT3 2022</a> av kevin (ケビン) · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a><br>Förenklad geometri, ny lack och nya material.</div></details></div>`
function showSound(){write('garageSound',sound?'Stäng av motorljud':'Slå på motorljud')}
showSound()
$('garageSound').onclick=()=>{sound=!sound;audio(sound);showSound()}
let rev=$('revGT'),gas=false,rpm=950,then=performance.now()
function stop(){cancelAnimationFrame(garageFrame);home()}
$('exitGT').onclick=stop
garageControls=bindControls({rev},(_,down)=>{gas=down;if(down)audio(sound)})
rev.onkeydown=e=>{if(['Space','Enter'].includes(e.code))gas=true}
rev.onkeyup=rev.onblur=()=>gas=false
function tick(now){
if(state!=='garage')return
let dt=Math.min(.09,(now-then)/1000);then=now
rpm=clamp(rpm+(gas?5900:-1600-rpm*.76)*dt,950,9000)
let cut=rpm===9000&&now%112<54
mix({rpm:rpm-(cut?170:0),gear:1,v:0,gas:gas&&!cut,x:0,slip:0,crash:0,marks:[],puffs:[],trail:null})
write('revs',Math.round(rpm/10)*10+' rpm');$('tach').firstChild.style.width=rpm/90+'%'
garageFrame=requestAnimationFrame(tick)}
audio(sound);tick(then)
}
let ultra=true,loadedMode
try{ultra=localStorage.getItem('hellborg.graphics')!=='classic'}catch{}
function toggleGraphics(){
 ultra=!ultra
 try{localStorage.setItem('hellborg.graphics',ultra?'ultra':'classic')}catch{}
 setup()
}
function setup(){panel('Körinställningar','Håll in gasen och styr med pilarna. Bromshjälpen kan bromsa automatiskt inför kurvor. Vid sladd, lätta på gasen och styr emot. På dator fungerar även WASD och C för kameran.',[
['Klar',home],['Grafik · '+(ultra?'Ultra':'Version 1'),toggleGraphics],[kleine?'Bana · Kleine Nordschleife 1975':'Bana · Nordschleife 20,832 km',()=>{selectTrack(!kleine);training=0;short=false;setup()}],[short?'Träning · '+stage()+' 2 km':'Helt varv · '+lengthText(),()=>{training=(training+1)%3;short=training!==0;setup()}],['Bromshjälp '+(assist?'på':'av'),()=>{assist=!assist;setup()}],['Kamera · '+['Bakom bilen','Nära bilen','Framåt'][cam],()=>{cam=(cam+1)%3;setup()}]])
$('panel').insertAdjacentHTML('beforeend',creditGT+'<div class="byline"><a href="https://sketchfab.com/3d-models/nurburgring-racing-circuit-fr-legends-mod-ec8e8c9938874058945d421d3f433a36" target="_blank" rel="noopener">Nürburgring racing circuit (FR Legends mod)</a> av Unprofessional Modeler · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a><br><a href="https://sketchfab.com/3d-models/kleine-nordschleife-1975-layout-40b25d45f0c04303969e4eff77602ae4" target="_blank" rel="noopener">Kleine Nordschleife 1975 layout</a> av Dave Bored SketchFab · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a><br>Bearbetad mittlinje, höjdprofil och dosering. Egen grafik och egna sektornamn.</div>')}
$('settings').onclick=setup
let fingers={},keyboard=new Set()
function syncKeys(){
 if(state==='run')advance(performance.now())
 keys={...fingers}
 for(const code of keyboard)keys[codes[code]]=true
 if(state==='run'&&s.gas&&(!keys.gas||keys.brake)){s.gas=false;mix(s)}
}
const controls=bindControls({left:$('left'),right:$('right'),gas:$('gas'),brake:$('brake')},(id,on)=>{
 fingers[id]=on;syncKeys()
})
function release(){controls.reset();keyboard.clear();fingers={};keys={}}
function change(){cam=(cam+1)%3;s.cam=cam}
$('cam').onclick=change
let codes={ArrowUp:'gas',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',KeyW:'gas',KeyA:'left',KeyD:'right',KeyS:'brake',Space:'brake'}
onkeydown=e=>{if(state==='garage'&&e.code==='Escape')home();if(state!=='run')return;if(codes[e.code]){e.preventDefault();keyboard.add(e.code);syncKeys()}if(!e.repeat&&e.code==='KeyC')change();if(e.code==='Escape')pause()}
onkeyup=e=>{keyboard.delete(e.code);syncKeys()}
window.addEventListener('contextmenu',e=>e.preventDefault())
function pause(){if(state!=='run')return;state='pause';release();audio(false)
panel('Paus',sections[road[mod(Math.floor(s.m/4))].k].name+' · '+fmt(s.t),[['Fortsätt',resume],['Starta om',start],['Motorljud '+(sound?'på':'av'),()=>{sound=!sound;state='run';pause()}],['Till menyn',home]])}
$('pause').onclick=pause;function interrupt(){release();if(state==='garage')home();else pause()}
onblur=interrupt;addEventListener('pagehide',interrupt)
addEventListener('orientationchange',release)
document.onvisibilitychange=()=>{if(document.hidden)interrupt()}
function resume(){lastHUD=-100;show('overlay',false);show('menu',false);show('hud',true);audio(sound);state='run';if(document.hidden)return pause();last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)}
let frame,lastHUD=-100
async function start(){try{await begin()}catch(error){console.error(error);audio(false);state='error';write('start','Starta körning →');panel('Laddningen avbröts','Prova att ladda om spelet.',[['Ladda om',()=>location.reload()]])}}
async function begin(){
if(state==='load')return
state='load';music();release();audio(sound);mix({rpm:950,gear:1,x:0,v:0,slip:0});$('start').firstChild.textContent='Laddar banan …'
startM=offset();finish=short?startM+2000:L
s={m:startM,x:0,v:0,cam,steer:0,brake:false,gas:false,slip:0,t:0,rpm:960,gear:1,shift:0,dx:0,crash:0,marks:[],puffs:[],trail:null}
if(draw&&loadedMode!==ultra){
 draw.dispose();draw=null
 const view=$('view');view.replaceWith(view.cloneNode())
}
loadedMode=ultra
let art=await artwork()
try{
 if(!draw&&ultra)art=(await import('./ultra.js')).enhance(art)
 if(!draw&&!$('view').getContext('webgl2',{antialias:true,powerPreference:'high-performance'})){draw=(await import('./lite.js')).create($('view'),art)}if(!draw){let [w,file]=await Promise.all([import('./world.js'),fetch('./gt3.bin')]);if(!file.ok)throw Error('Modellen kunde inte laddas');draw=w.create($('view'),art,await file.arrayBuffer())}draw(s)}
catch(err){console.error(err);let c=$('view').cloneNode();$('view').replaceWith(c);draw=(await import('./lite.js')).create(c,art);draw(s)}
$('start').firstChild.textContent='Starta körning ';resume()}
$('start').onclick=start
function end(){
state='finish';release();audio(false)
let win=!record||s.t<record
if(win){record=s.t;try{localStorage.setItem(key(),record)}catch{}}
panel(win?'Nytt personbästa!':'I mål!',fmt(s.t)+' · '+(short?'2 km':lengthText())+' · '+(assist?'Med bromshjälp':'Utan bromshjälp'),[['Kör igen',start],['Till menyn',home]])}
function tyreFX(s){
 const amount=Math.abs(s.slip)
 const sliding=amount>.15&&s.v>10&&Math.abs(s.x)<4.4
 if(sliding&&s.v>=170/3.6&&amount>(s.trail ? .39 : .52)){
  s.skidStart??=s.t
  if(s.t-s.skidStart>=.1){
  const pt={m:s.m-1.22,x:s.x-.26*s.slip,t:s.t,a:amount}
  if(!s.trail||pt.m-s.trail.m>.65){
   if(s.trail)s.marks.push([s.trail,pt])
   s.trail=pt
  }
  }
 }else{s.trail=null;s.skidStart=null}
 if(sliding){
  if(!s.puffs.length||s.t-s.puffs.at(-1).t>.048){
   const pt={m:s.m-1.22,x:s.x-.26*s.slip,t:s.t,a:amount}
   for(let side of [-1,1])s.puffs.push({...pt,side,x:pt.x+.8*side})
  }
 }
 while(s.marks.length&&s.m-s.marks[0][0].m>85)s.marks.shift()
 while(s.puffs.length&&s.t-s.puffs[0].t>.76)s.puffs.shift()
}
const ratios=[0,79,126,171,216,259,296,331]
function step(dt){
let idx=mod(Math.floor(s.m/4)),p=road[idx],v=s.v,turn=(+!!keys.right)-(+!!keys.left)
let target=90,c=0,distance=0
for(let j=0;j<90;j+=2){
let k=road[mod(idx+j)].c,safe=Math.sqrt(12.6/(Math.abs(k)+.0001)+18*j*4)
if(safe<target){target=safe;c=k;distance=j*4}}
s.limit=target;s.turn=c;s.distance=distance
s.brake=keys.brake||assist&&v>target+1;s.gas=!!keys.gas&&!s.brake
let off=Math.abs(s.x)>5.1
s.shift=Math.max(0,s.shift-dt);s.crash=Math.max(0,s.crash-dt)
let r=v*3.6/ratios[s.gear]
if(!s.shift&&((r>.98&&s.gear<7)||(r<.565&&s.gear>1))){s.gear+=r>.98?1:-1;s.shift=.105}
s.rpm=Math.min(9000,Math.max(950+Math.sin(s.t*15)*28,v*3.6/ratios[s.gear]*9000+(s.gas?Math.max(0,2500-v*120):0)))
let acc=(s.brake?-13.9:s.gas?(s.shift?0:Math.min(9.3,237/(v+1))):-1.9)-v*v*.000375-9.81*p.grade-(off?4.7:0)
s.v=clamp(v+dt*acc,0,88.4)
s.steer+=(turn-s.steer)*(1-Math.exp(-dt*9))
let side=v*v*p.c,grip=(off?6:14.6)*(s.brake?.86:1),excess=side-clamp(side,-grip,grip)
let demand=Math.abs(side)/grip
let counter=clamp(-Math.sign(s.slip)*s.steer,0,1)
let targetSlip=Math.sign(side)*clamp((demand-.91)*1.45,0,1)*clamp((v-9)/12,0,1)*(s.gas?1:.64)*(1-.55*counter)
s.slip+=(targetSlip-s.slip)*(1-Math.exp(-dt*(counter?8:4.7)))
s.v=Math.max(0,s.v-Math.abs(s.slip)*dt*(1.9+Math.min(3,demand)))
tyreFX(s)
let desired=clamp(v*.33,0,10)*s.steer-0.85*(assist?.37:.19)*s.x-clamp(excess*.32,-12,12)-1.1*clamp(side,-22,22)*(assist?.195:.22)-s.slip*1.35
s.dx+=(desired-s.dx)*(1-Math.exp(-dt*(off?3:6)))
s.x+=s.dx*dt*Math.min(1,v/4)
if(Math.abs(s.x)>7.1){s.x=Math.sign(s.x)*7.08;s.dx*=-.46;if(!s.crash){s.v*=.61;s.crash=.85}}
if(v||s.gas)s.t+=dt;s.m+=s.v*dt
}
function advance(now){
 if(now<=last)return
 let d=Math.min((now-last)/1000,.25);last=now
 while(d>0&&s.m<finish){const t=Math.min(d,.012),from=s.m;step(t);d-=t
  crossJoints(s,from,jointSound,d)
 }
 suspension(s,reducedMotion.matches)
}
function loop(now){if(state!=='run')return
advance(now)
if(s.m>=finish)return end()
let i=mod(Math.floor(s.m/4))
draw(s);mix(s);if(now-lastHUD<32){frame=requestAnimationFrame(loop);return}lastHUD=now;map('map',i)
write('speed',Math.round(s.v*3.6));write('gear',s.gear);write('time',fmt(s.t));write('locationName',sections[road[i].k].name);write('km',((s.m-startM)/1000).toFixed(2)+' km');$('progress').style.width=100*(s.m-startM)/(finish-startM)+'%'
$('bar').style.width=s.rpm/90+'%';$('bar').style.background=s.rpm>7700?'#ff392c':'#ffb438'
write('hint',s.crash?'Räckeskontakt':!s.t?(matchMedia('(pointer:fine)').matches?'Håll ↑ eller W för att starta':'Håll GAS för att starta'):s.v>s.limit+1?'BROMSA '+(s.turn>0?'↱':'↰'):s.distance>0&&s.distance<150&&s.limit<49?(s.turn>0?'Höger':'Vänster')+' om '+s.distance+' m':'')
frame=requestAnimationFrame(loop)}
home()
