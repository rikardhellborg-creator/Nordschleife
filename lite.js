import {marking} from './ultra.js'
import {road,mod} from './track.js'
export function create(canvas,art){
const c=canvas.getContext('2d'),sin=Math.sin,cos=Math.cos,rand=n=>Math.abs(sin(n*261.328)*731.13)%1
let W,H,f
function resize(){let w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;let d=Math.min(art.ultra?1.8:1.4,devicePixelRatio,Math.sqrt((art.ultra?960000:620000)/(w*h)));W=canvas.width=Math.round(w*d);H=canvas.height=Math.round(h*d);f=Math.min(W*.88,H*.9)}
resize();addEventListener('resize',resize);const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(canvas)
const grad=(a,b,...colors)=>{let g=c.createLinearGradient(0,a,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function poly(col,...p){c.fillStyle=col;c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
function auto(s){
c.save()
let w=Math.min(W*(s.cam?.56:.48),H*(s.cam?.414:.255)),k=s.cam?1.8:1.955
c.translate(W/2,H*(.762+((s.kick||0)-(s.heave||0)+1.2*(s.pitch||0))*(s.cam?.25:.14)));c.rotate(-road[mod(Math.floor(s.m/4))].bank*.46+s.steer*.024)
c.scale(w,w);c.translate(-s.slip*.12,0);c.transform(1,0,-s.steer*.08-s.slip*.32,1,0,0)
let shadow=c.createRadialGradient(0,-.045,.22,0,-.045,.59)
shadow.addColorStop(0,'#000e');shadow.addColorStop(1,'#0000')
c.save();c.translate(0,s.cam?-.115:-.094);c.scale(1.13,.27);c.fillStyle=shadow;c.fillRect(-.62,-.69,1.24,1.36);c.restore()
for(const side of [-1,1]){
 const foot=c.createRadialGradient(side*.345,-.15,0,side*.345,-.15,.14)
 foot.addColorStop(0,'#09060ab0');foot.addColorStop(1,'#07040b00')
 c.save();c.scale(1,.51);c.fillStyle=foot;c.fillRect(side*.345-.14,-.29,.28,.28);c.restore()
}
c.drawImage(s.cam?art.close:art.tail,-k/2,s.cam?-1.03:-1.155,k,k*2/3)
if(s.brake){c.shadowColor='#ff2400';c.shadowBlur=10;c.fillStyle='#ff5a37';let y=s.cam?-.371:-.359
c.beginPath();c.moveTo(-.34,y-.022);c.quadraticCurveTo(0,y+.016,.34,y-.022);c.strokeStyle='#ff6045';c.lineWidth=.014;c.stroke();c.fillRect(-.104,s.cam?-.514:-.529,.208,.009)}
c.restore()}
const sprites=art.trees
function ribbon(im,b,d,start,end,u,v){
let [x1,y1]=b.pt(start),[x2,y2]=b.pt(end),[x3,y3]=d.pt(start),[x4,y4]=d.pt(end)
if(Math.min(y1,y2,y3,y4)>H||Math.max(y1,y2,y3,y4)<0||y1<=y3)return
c.save();c.beginPath();c.moveTo(x1,y1+1);c.lineTo(x2,y2+1);c.lineTo(x4,y4-1);c.lineTo(x3,y3-1);c.closePath();c.clip()
let a=Math.max(1,Math.min(180,Math.ceil((y1-y3)/9)))
const near=Math.max(.25,b.depth),far=Math.max(.25,d.depth)
const projectUV=t=>t*near/(far*(1-t)+near*t)
for(let n=0;n<a;n++){
let t=n/a,z=(n+1)/a,x=x1+(x3-x1)*t,y=y1+(y3-y1)*t,w=(x2-x1)*(1-t)+(x4-x3)*t
if(y<0||y-(y1-y3)/a>H||w<.2)continue
let sy=(y2-y1)*(1-t)+(y4-y3)*t
c.setTransform(1,sy/w,0,1,x,y)
const first=projectUV(t),last=projectUV(z)
c.drawImage(im,0,(1-u-last*(v-u))*im.height,im.width,(v-u)*(last-first)*im.height,0,-(y1-y3)/a,w,(y1-y3)/a+(art.ultra&&(im===art.shade||im===art.graffiti)?0:1))
}c.restore()}
const draw=s=>{
let i=Math.floor(s.m/4),u=s.m/4-i,p=road[mod(i)],q=road[mod(i+1)],a=p.a+u*Math.atan2(sin(q.a-p.a),cos(q.a-p.a)),x=p.x+(q.x-p.x)*u,z=p.z+(q.z-p.z)*u,y=p.y+(q.y-p.y)*u
let horizon=H*(.345+(s.kick||0)*(s.cam===2?.33:.16)),eye=[3.35,2.02,1.15][s.cam],back=[8.45,4.62,0][s.cam],lens=f*(1-s.v*.0016)
let sw=Math.max(W*1.35,H*1.5)
c.fillStyle='#607046';c.fillRect(0,0,W,H)
c.drawImage(art.sky,(W-sw)*(.5+.48*sin(a)),horizon-sw*.355+H*p.grade,sw,sw*.5)
function line(j){let b=road[mod(j)],dx=b.x-x,dz=b.z-z,depth=dx*sin(a)+dz*cos(a)+back
if(depth<.24&&j>i+2)return null
let scale=lens/Math.max(.25,depth),cx=W/2+(-dx*cos(a)+dz*sin(a)-s.x)*scale,cy=horizon+(eye+y-b.y+(depth-back)*p.grade+p.bank*s.x)*scale
return {pt:(side,h=0)=>[cx+scale*side,cy-(h+side*b.bank)*scale],scale,depth}}
let stop=i+1;while(stop<i+89&&line(stop+1)&&line(stop+1).depth>line(stop).depth)stop++
for(let far=stop;far>i-2;){
let j=far-(far>i+32?4:far>i+12?2:1);let b=line(j),d=line(far);far=j;if(d.depth<=.2)continue
let strip=(color,x1,x2,h1=0,h2=0)=>poly(color,b.pt(x1,h1),b.pt(x2,h2),d.pt(x2,h2),d.pt(x1,h1))
let l=Math.round(68+7*sin(j*.8)+rand(j)*5)
strip('#647439',-70,70,-.06,-.06)
strip('rgb('+l+','+(l+1)+','+(l+3)+')',-5.3,5.3)
if(j<i+26&&d.depth>0){
let phase=j<i+12?mod(j)%5/5:mod(j)%4/4
ribbon(art.road,b,d,-5.65,5.65,phase,Math.min(1,phase+(j>=i+12?.5:.2)))
if(road[mod(j)].bowl&&Math.abs(road[mod(j)].bank)>.04){
 let left=road[mod(j)].bank>0
 ribbon(art.concrete,b,d,left?-5.08:.4,left?-.4:5.08,0,1)
}
if(j<i+9&&b.depth>1){
 const g=mod(j)%2*.5
 ribbon(art.grass,b,d,-8.6,-5.27,g,g+.5)
 ribbon(art.grass,b,d,5.27,8.6,g,g+.5)
}
if(art.ultra&&j<i+12&&!road[mod(j)].bowl){
 let id=marking(mod(j))
 if(id>=0){c.globalAlpha=.68;ribbon(art.graffiti,b,d,-4,4,1-(id+1)/6,1-id/6)}
}
let v=mod(j)%16/16;c.globalAlpha=art.ultra?.66:.44
ribbon(art.shade,b,d,-8.25,8.25,v,Math.min(1,v+(j>=i+12?.125:.0625)));c.globalAlpha=1
}
for(let side of [-1,1]){
strip('#eee8da',side*5,side*5.16)
if(Math.abs(road[mod(j)].c)>.002)strip(j%2?'#e7dfd1':'#bd3429',side*5.28,side*6.05)
if(b.depth>1){
let open=side===-1&&(sin(j*.025)+cos(j*.043)>.85||road[mod(j)].bowl)
strip('#546631',side*10,side*32,0,open?1:4.5)
for(let k=b.depth>130?0:1;k>=0;k--){let n=j*7+side*2+k,[tx,ty]=b.pt(side*(13+k*6+rand(n)*4),-.3),h=(open?5:12+rand(n+2)*7)*b.scale
if(tx+h*.3>0&&tx-h*.3<W)c.drawImage(sprites[Math.floor(rand(n+6)*6)],tx-h*.47,ty-h,h*.94,h)}
if(art.ultra&&!open&&j<i+24){
 const [sx,sy]=b.pt(side*10,-.3),sz=b.scale*(2.3+rand(j+side)*2.5)
 c.drawImage(sprites[5],sx-sz*.6,sy-sz,sz*1.2,sz)
}
if(!open&&j<i+30){strip('#939f9e',side*9.4,side*9.4,3.13,3.17)
let [fx,fy]=b.pt(side*9.4);c.fillStyle='#919692';c.fillRect(fx,fy-b.scale*3.17,Math.max(1,.052*b.scale),3.17*b.scale)}
let [tx,ty]=b.pt(side*8.46);c.fillStyle='#343d41';c.fillRect(tx,ty-b.scale,.12*b.scale,b.scale)}
if(b.depth>1){
 strip('#39462c',8.04*side,8.54*side)
 if(mod(j)%6===0){
  let [rx,ry]=b.pt(8.4*side,1.14),w=.15*b.scale
  c.fillStyle='#24282c';c.fillRect(rx-w/2,ry,w,2*w)
  c.fillStyle=side>0?'#ff733f':'#fff4d9';c.fillRect(rx-w/2,ry,w,.87*w)
 }
}
if(art.ultra&&b.depth>1){
 strip('#18211a66',side*7.55,side*8.46)
 strip('#222b33',side*8.38,side*8.38,.96,1.04)
}
for(let h of [.14,.44,.74]){strip('#465155',8.4*side,8.4*side,h,h+.21);strip('#bfc5bf',8.4*side,8.4*side,h+.21,h+.29)}
}
if(j===0)poly('#eee',b.pt(-5),b.pt(5),b.pt(5,.015),b.pt(-5,.015))
if(b.depth>65&&Math.floor(j/12)!==Math.floor((j+(j>i+30?4:2))/12)){c.globalAlpha=Math.min(.26,b.depth*.001);c.fillStyle='#afc6ce';c.fillRect(0,0,W,H);c.globalAlpha=1}
}
if(s.cam!==2){
 function rear(point,side,height=0,advance=0){
  let depth=back+point.m-s.m+advance
  if(depth<.9)return null
  let sc=lens/depth,dx=side-s.x,delta=point.m-s.m
  return [W/2+(dx+p.c*delta*delta*.5)*sc,horizon+(eye-height-p.bank*dx)*sc,sc]
 }
 const tracks=[...(s.marks||[])]
 if(s.trail&&s.cam!==2)tracks.push([s.trail,{...s.trail,m:s.m-(s.cam?.93:.70),x:s.x-.26*s.slip}])
 for(let [a,b] of tracks){
  if(s.m-b.m>back)continue
  for(let side of [-.79,.79]){
   let x=a.x+side,y=b.x+side
   if(Math.max(Math.abs(x),Math.abs(y))>5.24)continue
   let v=[rear(a,x-.14),rear(a,x+.14),rear(b,y+.14),rear(b,y-.14)]
   if(v.every(Boolean))poly('rgba(10,9,10,'+(.56+.31*b.a)+')',...v)
  }
 }
 auto(s)
 for(let puff of s.puffs||[]){
  let age=s.t-puff.t,pt=rear(puff,puff.x+puff.side*(.09+age*.65),.23+age*.9,age*2.6)
  if(!pt)continue
  let [x,y,sc]=pt,r=(.17+1.4*age)*sc
  let mist=c.createRadialGradient(x,y,0,x,y,r);mist.addColorStop(0,'#f3f5f8');mist.addColorStop(1,'#cdd4db00')
  c.globalAlpha=(.16+.31*puff.a)*Math.max(0,1-age/.76)**1.5;c.fillStyle=mist;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.globalAlpha=1
}
if(art.ultra){
 const angle=a+1.86
 if(cos(angle)>0){c.globalAlpha=.55*cos(angle)**4;c.drawImage(art.glow,W/2+lens*sin(angle)-H*.73,-H*.56,H*1.46,H*1.46);c.globalAlpha=1}
 c.fillStyle=grad(0,H,'#ffc47c1c','#ffbe7305','#0b0d1d25');c.fillRect(0,0,W,H)
}
}
draw.dispose=()=>{observer?.disconnect();removeEventListener('resize',resize)}
return draw
}
