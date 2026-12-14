import {marking} from './ultra.js'
import {car as buildGT} from './gt.js'
import * as T from './three.module.js'
import {road,mod,N} from './track.js'
const sin=Math.sin,cos=Math.cos,pi=Math.PI
const vec=(...a)=>new T.Vector3(...a),clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function mesh(g,geo,m,x=0,y=0,z=0){let obj=new T.Mesh(geo,m);obj.position.set(x,y,z);g.add(obj);return obj}
function car(data){
let g=buildGT(data)
mesh(g,new T.BoxGeometry(.497,.116,.016),new T.MeshStandardMaterial({color:0x101215}),0,.515,2.284)
for(let [label,w,h,y,z] of [['GT3',.222,.078,.515,2.294]]){
let map=tex(512,96,c=>{c.fillStyle='#eee';c.font=label==='GT3'?'italic 900 85px Arial':'bold 62px Arial';c.textAlign='center';c.fillText(label,256,75,505)})
mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,y,z)}
let shade=tex(256,512,c=>{
 function patch(x,y,w,h,opacity){
  c.save();c.translate(x,y);c.scale(w,h)
  const b=c.createRadialGradient(0,0,.24,0,0,1)
  b.addColorStop(0,'#060408');b.addColorStop(.65,'#050309af');b.addColorStop(1,'#06040800')
  c.globalAlpha=opacity;c.fillStyle=b;c.fillRect(-1,-1,2,2);c.restore()
 }
 patch(132,251,124,253,.7);patch(128,256,89,222,.95)
 for(const x of [68,188])for(const y of [159,351])patch(x,y,24,44,.95)
})
mesh(g,new T.PlaneGeometry(3.55,6.6),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,.069,0).rotation.x=-pi/2
return g}
export function create(canvas,art,data){
let renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
let scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.08,590),vehicle=car(data)
const ultra=!!art.ultra
let flare,brakeLight
if(ultra){
 for(const part of vehicle.children){
  if(part.name==='guards')Object.assign(part.material,{clearcoat:1,clearcoatRoughness:.082,roughness:.235,envMapIntensity:1.26})
  if(part.name==='glass')Object.assign(part.material,{roughness:.09,metalness:.63,envMapIntensity:1.14})
 }
 flare=new T.Sprite(new T.SpriteMaterial({map:texture(art.glow),transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,fog:false}))
 flare.renderOrder=8;flare.scale.set(150,150,1);scene.add(flare)
 const glow=tex(256,128,c=>{
  for(let x of [65,191]){
   let g=c.createRadialGradient(x,64,1,x,64,64);g.addColorStop(0,'#ff22017f');g.addColorStop(1,'#fb180000')
   c.fillStyle=g;c.fillRect(x-64,0,128,128)
  }
 })
 brakeLight=mesh(vehicle,new T.PlaneGeometry(3,1.9),new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,.09,2.38)
 brakeLight.rotation.x=-pi/2;brakeLight.renderOrder=3
}
scene.add(vehicle,new T.HemisphereLight(0xfff8ec,0x8996a3,2.1))
let sun=new T.DirectionalLight(0xffe6bd,2.5);sun.position.set(6,7,3);scene.add(sun)
function texture(image,repeat=false){
let t=new T.CanvasTexture(image);t.colorSpace=T.SRGBColorSpace
if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
return t}
let sky=texture(art.sky);sky.wrapS=T.MirroredRepeatWrapping;scene.background=sky
scene.fog=new T.FogExp2(ultra?0xd4cfc1:0xadc2c7,ultra?.00365:.004)
let env=tex(1024,512,(c,w,h)=>{c.drawImage(art.sky,0,0,w,310);c.fillStyle='#414342';c.fillRect(0,275,w,240)
for(let i=0;i<23;i++)c.drawImage(art.trees[i%6],i*46-25,178+32*sin(i*8),100,112)
if(ultra){
 for(let i=0;i<65;i++)c.drawImage(art.trees[i%6],i*16-15,215+18*sin(i*8),45,74)
 c.fillStyle='#c9cfd2';c.fillRect(0,283,w,4);c.fillRect(0,291,w,2)
 let g=c.createRadialGradient(660,122,4,660,122,133)
 g.addColorStop(0,'#fff');g.addColorStop(1,'#ffda8900');c.fillStyle=g;c.fillRect(510,0,300,260)
}
})
env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.78
let seed=276,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function surface(im){return new T.MeshBasicMaterial({map:texture(im,true),vertexColors:true,side:T.DoubleSide})}
let roadMat=surface(art.road),field=surface(art.grass),slab=surface(art.concrete),shadow=surface(art.shade)
shadow.transparent=true;shadow.depthWrite=false;shadow.opacity=ultra?.71:.65
const paint=ultra?new T.MeshBasicMaterial({map:texture(art.graffiti,true),side:T.DoubleSide,transparent:true,opacity:.68,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}):null
let solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
let trees=art.trees.map(image=>new T.MeshBasicMaterial({side:T.DoubleSide,alphaTest:.39,vertexColors:true,map:texture(image)}))
let grid=tex(256,128,c=>{c.strokeStyle='#c1c8cc88';c.lineWidth=1;c.beginPath();for(let x=-128;x<=384;x+=9){c.moveTo(x,0);c.lineTo(x+128,128);c.moveTo(x,0);c.lineTo(x-128,128)}c.stroke()})
let wire=new T.MeshBasicMaterial({map:grid,side:T.DoubleSide,transparent:true,opacity:.63,depthWrite:false})
function pos(p,x,h=0){return [p.x-cos(p.a)*x,p.y+x*p.bank+h,p.z+sin(p.a)*x]}
function buffer(){let vs=[],cs=[],uv=[],ix=[]
return {quad(a,b,c,d,col,low=0,high=1){let i=vs.length/3;vs.push(...a,...b,...c,...d);ix.push(i,i+1,i+2,i,i+2,i+3);uv.push(0,low,1,low,1,high,0,high);for(let n=0;n<4;n++)cs.push(col.r,col.g,col.b)},
finish(g,m){if(!vs.length)return;let geo=new T.BufferGeometry();for(let [name,v,k] of [['position',vs,3],['color',cs,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(v,k));geo.setIndex(ix);mesh(g,geo,m)}}}
let chunks=new Map(),count=Math.ceil(N/42),active=road
function chunk(k){
seed=k*12971+9
let g=new T.Group(),r=buffer(),ink=buffer(),o=buffer(),grass=buffer(),fence=buffer(),cement=buffer(),shadows=buffer(),f=trees.map(buffer)
for(let j=k*42;j<Math.min(N,k*42+42);j++){
let p=road[j],q=road[mod(j+1)],shade=.99+.06*sin(j*.18)+.035*sin(j*.39),width=5.3
function strip(b,x,u,v,w,color){b.quad(pos(p,x,u),pos(p,v,w),pos(q,v,w),pos(q,x,u),color,j/(b===shadows?16:b===grass?2:b===cement?1:5),(j+1)/(b===shadows?16:b===grass?2:b===cement?1:5))}
strip(r,-width,0,width,0,new T.Color().setScalar(shade))
if(ultra&&!p.bowl){
 const id=marking(j)
 if(id>=0)ink.quad(pos(p,-4,.018),pos(p,4,.018),pos(q,4,.018),pos(q,-4,.018),new T.Color(0xffffff),1-(id+1)/6,1-id/6)
}
if(p.bowl&&Math.abs(p.bank)>.04){let side=-Math.sign(p.bank);strip(cement,side*.4,.025,side*5.08,.025,new T.Color(0xffffff))}
if(j===0)o.quad(pos(p,-5,.015),pos(p,5,.015),pos({...p,x:p.x+sin(p.a)*.55,z:p.z+cos(p.a)*.55},5,.015),pos({...p,x:p.x+sin(p.a)*.55,z:p.z+cos(p.a)*.55},-5,.015),new T.Color(0xffffff))
let open=sin(j*.025)+cos(j*.043)>.85||p.bowl
if(!open)strip(shadows,-8.25,.056,8.25,.056,new T.Color(0xffffff))
for(let s of [-1,1]){
strip(grass,5.3*s,-.02,9*s,-.05,new T.Color(0xffffff).multiplyScalar(shade))
strip(o,8.04*s,-.031,8.72*s,-.036,new T.Color(0x394328))
if(j%6===0){
 const post={...p,x:p.x+sin(p.a)*.17,z:p.z+cos(p.a)*.17}
 o.quad(pos(p,8.39*s,.86),pos(post,8.39*s,.86),pos(post,8.39*s,1.14),pos(p,8.39*s,1.14),new T.Color(0x252b30))
 const x=8.39*s
 o.quad(pos(p,x-.073,1),pos(p,x+.073,1),pos(p,x+.073,1.13),pos(p,x-.073,1.13),new T.Color(s===1?0xff6532:0xfff5df))
}
if(ultra){
 const intensity=.68+.25*sin(j*.23)+.09*cos(j*.7)
 strip(o,s*8.34,.969,s*8.27,.993,new T.Color(0xf4f0e2).multiplyScalar(intensity))
 for(let y of [.17,.44,.71])strip(o,s*8.29,y,s*8.32,y+.045,new T.Color(0x252932))
 if(!open){
  strip(o,s*8.92,3.65,s*8.92,3.69,new T.Color(0x697374))
  const arm={...p,x:p.x+sin(p.a)*.072,z:p.z+cos(p.a)*.072}
  o.quad(pos(p,9.3*s,3.21),pos(arm,9.3*s,3.21),pos(arm,8.92*s,3.69),pos(p,8.92*s,3.69),new T.Color(0x596568))
  strip(o,s*9.31,1.91,s*9.31,1.95,new T.Color(0x657173))
 }
}
let u=s>0?1:0,dx=p.space?.[u]??43,ex=q.space?.[u]??43
grass.quad(pos(p,9*s,-.05),pos(p,dx*s,Math.min(open?2:6,(dx-10)*.13)),pos(q,ex*s,Math.min(open?2:6,(ex-10)*.13)),pos(q,9*s,-.05),new T.Color(0xcfd1ab),j/2,(j+1)/2)
if(!open||s===-1){
let e={...p,x:p.x+sin(p.a)*.074,z:p.z+cos(p.a)*.074}
fence.quad(pos(p,9.3*s,.4),pos(q,9.3*s,.4),pos(q,9.3*s,3.2),pos(p,9.3*s,3.2),new T.Color(0xffffff))
o.quad(pos(p,9.3*s,0),pos(e,9.3*s,0),pos(e,9.3*s,3.25),pos(p,9.3*s,3.25),new T.Color(0x596568))
strip(o,9.3*s,3.22,9.3*s,3.26,new T.Color(0x677278))}
if(Math.abs(p.c)>.002||p.k===0)strip(o,s*5.25,.04,s*6.05,.08,new T.Color(j%2?0xc2251b:0xeee9da).multiplyScalar(shade))
for(let h of [.17,.44,.71]){strip(o,8.35*s,h,8.29*s,h+.15,new T.Color(0x55606a));strip(o,8.29*s,h+.15,8.35*s,h+.26,new T.Color(0xd4dce0))}
let end={...p,x:p.x+sin(p.a)*.17,z:p.z+cos(p.a)*.17}
o.quad(pos(p,8.42*s),pos(end,8.42*s),pos(end,8.42*s,.96),pos(p,8.42*s,.96),new T.Color(0x373f43))
if(j%6===0)strip(o,s*8.27,.68,s*8.29,.75,new T.Color(0xfff4dd))
if(ultra&&!open&&dx>12){
 const h=2.3+1.4*cos(j*71+s)+.45*sin(j*.61)
 const x=s*(10.74+.4*cos(j))
 f[5].quad(pos(p,x-1.6,-.33),pos(p,x+1.6,-.33),pos(p,x+1.6,h),pos(p,x-1.6,h),new T.Color(0xa6ad8d))
 if(j%2===0&&dx>21){
  const tree=f[(j+3+s)%6],w=4.8+1.2*sin(j)
  const r=s*(18+cos(j*513))
  tree.quad(pos(p,r-w,0),pos(p,r+w,0),pos(p,r+w,2.9*w),pos(p,r-w,2.9*w),new T.Color(0x989d85))
 }
}
for(let l=0;l<3;l++){
let type=Math.floor(rand()*6),height=8+rand()*9+l*2,x=s*(13+rand()*4+l*7)
if(l===0&&j%2){type=5;height=2.2+rand()*3;x=s*(10.8+rand()*2)}
if((open&&s===-1&&l<2)||Math.abs(x)>dx-1)continue
let h=height*(open&&s===-1?.48:1),w=h*(type===3?.34:.442),a=p.a+rand()*.45,base=pos(p,x,l*.95-.6),t=f[type],c=new T.Color().setScalar((.58+rand()*.52)*(l===2?.76:1))
for(let n=0;n<2;n++){a+=pi/2;let pt=(sign,y)=>[base[0]+sign*cos(a)*w,base[1]+y,base[2]+sign*sin(a)*w];t.quad(pt(-1,0),pt(1,0),pt(1,h),pt(-1,h),c)}}
}
if(j%250===0||p.k!==road[mod(j-1)].k){
let label=j%250===0?j/250+' km':String(p.k).padStart(2,'0')
let map=tex(128,96,c=>{c.fillStyle='#161d22';c.fillRect(0,0,128,96);c.fillStyle='#ee3129';c.fillRect(0,0,128,10);c.fillStyle='white';c.font='bold 34px Arial';c.textAlign='center';c.fillText(label,64,63)})
let sign=mesh(g,new T.PlaneGeometry(1.6,1.2),new T.MeshBasicMaterial({map}),...pos(p,8.3,1.54));sign.rotation.y=p.a+pi;sign.userData.sign=true}
}
r.finish(g,roadMat);if(ultra)ink.finish(g,paint);grass.finish(g,field);shadows.finish(g,shadow);cement.finish(g,slab);fence.finish(g,wire);o.finish(g,solid);f.forEach((v,i)=>v.finish(g,trees[i]));scene.add(g);chunks.set(k,g)}
// Shared arrays keep skid marks attached to the banked road.
const vertices=new Float32Array(2*144*6*3),tracks=new T.BufferGeometry()
tracks.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage))
let skid=mesh(scene,tracks,new T.MeshBasicMaterial({color:0x0b0909,side:T.DoubleSide,transparent:true,opacity:.77,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
skid.frustumCulled=false;skid.renderOrder=3
let dust=tex(96,96,c=>{
 let f=c.createRadialGradient(48,48,1,48,48,48)
 f.addColorStop(0,'#f1f3f5dd');f.addColorStop(.52,'#dbe1e86b');f.addColorStop(1,'#fbfbff00')
 c.fillStyle=f;c.fillRect(0,0,96,96)
})
let particles=Array.from({length:36},()=>{let o=new T.Sprite(new T.SpriteMaterial({map:dust,transparent:true,depthWrite:false}));scene.add(o);o.renderOrder=4;return o})
function effects(s){
 let ptr=0
 for(let [a,b] of s.marks||[]){
  if(s.m-b.m>14)continue
  let p=sample(a.m),q=sample(b.m)
  for(let sign of [-1,1]){
   let x=a.x+.79*sign,y=b.x+.79*sign
   if(Math.max(Math.abs(x),Math.abs(y))>5.22)continue
   let l=pos(p,x-.143,.075),r=pos(p,x+.143,.075),u=pos(q,y-.143,.075),v=pos(q,y+.143,.075)
   for(let pt of [l,r,v,l,v,u]){vertices.set(pt,ptr);ptr+=3}
  }
 }
 tracks.setDrawRange(0,ptr/3);if(ptr)tracks.attributes.position.needsUpdate=true
 particles.forEach((o,i)=>{
  let p=s.puffs?.[i];o.visible=!!p
  if(!p)return
  let age=s.t-p.t,sz=.26+age*2.7
  o.position.set(...pos(sample(p.m+age*2.6),p.x+p.side*(.08+age*.64),.19+age*.87))
  o.scale.set(sz*1.35,sz,1);o.material.opacity=(.12+.32*p.a)*Math.max(0,1-age/.76)**1.5
 })
}
let last=-1
function sample(m){let i=Math.floor(m/4),p=road[mod(i)],q=road[mod(i+1)],t=m/4-i,b={};for(let k of ['x','y','z','bank','grade'])b[k]=p[k]+(q[k]-p[k])*t;b.a=p.a+t*Math.atan2(sin(q.a-p.a),cos(q.a-p.a));return b}
const ceiling=ultra?2:1.65
let cap=ceiling,elapsed=0,frames=0,previous=0
function resize(){
 let w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight
 renderer.setPixelRatio(Math.min(cap,devicePixelRatio,Math.sqrt((ultra?2400000:2000000)/(w*h))))
 renderer.setSize(w,h,false);camera.aspect=w/h
 frames=elapsed=previous=0
}
resize();window.addEventListener('resize',resize)
const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(canvas)
function draw(state){
 const now=performance.now(),dt=now-previous;previous=now
 if(dt>0&&dt<130){
  elapsed+=dt;frames++
  if(elapsed>1750){
   const avg=elapsed/frames,old=cap
   if(avg>22)cap=Math.max(1,cap-.2)
   else if(avg<17.5)cap=Math.min(ceiling,cap+.08)
   frames=elapsed=0
   if(Math.min(old,devicePixelRatio)!==Math.min(cap,devicePixelRatio))resize()
  }
 }
let {m,x,v,cam,steer,brake,slip}=state,idx=mod(Math.floor(m/4)),k=Math.floor(idx/42)
if(active!==road){for(let [id,g] of [...chunks]){chunks.delete(id);chunks.set(-id-1,g)}last=-1;active=road;count=Math.ceil(N/42)}
if(last!==k){last=k;let want=[];for(let i=-1;i<=3;i++){let id=(k+i+count)%count;want.push(id);if(!chunks.has(id))chunk(id)}
for(let [id,g] of chunks)if(!want.includes(id)){scene.remove(g);g.children.forEach(o=>{o.geometry.dispose();if(o.userData.sign){o.material.map.dispose();o.material.dispose()}});chunks.delete(id)}}
let p=sample(m),bump=(Math.abs(x)>4.55?.028:.002)*sin(m*2)
vehicle.position.set(...pos(p,x,.025+bump+(state.heave||0)));vehicle.rotation.set(Math.atan(p.grade)+(state.pitch||0),p.a+pi-.045*steer-.22*slip,-Math.atan(p.bank)+steer*.018,'YXZ')
effects(state);vehicle.visible=cam!==2;vehicle.lit.emissiveIntensity=brake?3:.55;vehicle.lit.color.set(brake?0xff9b76:0xef0710)
// Soft canopy lighting changes with distance, independent of frame rate.
const j=m/4,canopy=clamp((.9-sin(j*.025)-cos(j*.043))*.9,0,1)
const cover=canopy*(.52+.24*sin(j*.47)+.18*sin(j*.91))
sun.intensity=2.65-1.26*cover
scene.environmentIntensity=.82-.19*cover
if(ultra){
 scene.environmentRotation.y=.095*sin(.085*m)+.034*sin(.29*m)
 scene.environmentIntensity=1.05-.35*cover
 sun.intensity=2.92-1.86*cover
 brakeLight.visible=!!brake
 flare.position.set(p.x+100*sin(-1.86),p.y+21,p.z+100*cos(-1.86))
 flare.material.opacity=(.28-.2*cover)*Math.max(0,cos(p.a+1.86))**5
 flare.visible=flare.material.opacity>.006
}
let far=cam===0,offset=far?-8.45:cam===1?-5.37:1.55,h=far?3.37:cam===1?1.76:1.04
let eye=vec(...pos(p,x,h+bump+(state.kick||0)*(cam===2?1.6:1)));eye.addScaledVector(vec(sin(p.a),p.grade,cos(p.a)),offset)
let aim=sample(m+(far?10:14)+v*.048)
const target=vec(...pos(aim,x*.91+(cam===2?steer*.55:0),far?.37:cam===1?.26:.89))
if(cam===1&&camera.aspect<1){
 // Follow the car centre more closely when the horizontal field of view is narrow.
 const focus=vec(...pos(p,x,.26)).addScaledVector(vec(sin(p.a),p.grade,cos(p.a)),14+v*.048)
 target.lerp(focus,.9)
}
camera.position.copy(eye);camera.lookAt(target);camera.rotateZ(-p.bank*.41+.012*steer)
camera.fov=(camera.aspect<1?(cam===1?73:74):cam===1?53:54)+v*.105;sky.repeat.set(Math.min(1,camera.aspect*.34),.55);sky.offset.set(.5-sky.repeat.x/2+2*p.a/pi,-.063-p.grade*.46)
camera.updateProjectionMatrix();renderer.render(scene,camera)
}
draw.dispose=()=>{
 observer?.disconnect();window.removeEventListener('resize',resize)
 scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 env.dispose();sky.dispose();renderer.dispose();renderer.forceContextLoss()
}
return draw
}
