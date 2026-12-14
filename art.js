let ready
export function artwork(){
return ready ||= Promise.all(['hills','track','tree0','tree1','tree2','tree3','tree4','tree5','tail','close'].map(async name=>{
let im=new Image();im.src=name+'.webp';await im.decode();return im
})).then(([sky,raw,...trees])=>{
function paint(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
let [tail,close]=trees.splice(6);let seed=433,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let road=paint(1024,2048,(c,w,h)=>{
c.drawImage(raw,0,0);c.save();c.translate(0,h);c.scale(1,-1);c.drawImage(raw,0,0);c.restore()
c.fillStyle='#19213739';c.fillRect(0,0,w,h)
for(let x of [165,332,639,806]){
let a=c.createLinearGradient(x-58,0,x+58,0);a.addColorStop(0,'#14151c00');a.addColorStop(.5,'#14151c29');a.addColorStop(1,'#14151c00')
c.fillStyle=a;c.fillRect(x-58,0,116,h)}
for(let i=0;i<5;i++){
let x=74+r()*864,start=r()*1600
c.beginPath();c.moveTo(x,start);for(let t=0;t<120;t++){x+=(r()-.47)*7;c.lineTo(x,start+t*4)}
c.lineWidth=1+r()*3;c.strokeStyle='#120f1680';c.stroke()}
for(let x of [9,1001]){
c.fillStyle='#f9f8e7ef';c.fillRect(x,0,14,h);c.fillStyle='#45463e40'
for(let j=0;j<3900;j++)c.fillRect(x+r()*14,r()*h,2,2)}
})
let grass=paint(512,512,c=>{
c.fillStyle='#717d36';c.fillRect(0,0,512,512)
for(let i=0;i<75000;i++){c.fillStyle=i%2?'#25341055':'#e6dc713b';c.fillRect(r()*512,r()*512,r()*3,r()*7)}
c.globalCompositeOperation='multiply';c.globalAlpha=.48;c.drawImage(raw,0,0,512,512)})
let shade=paint(512,1536,(c,w,h)=>{
c.filter='grayscale(1) brightness(0) blur(2px)'
for(let n=0;n<11;n++){let side=n%2?1:-1;c.save();c.translate(side===1?0:w,200+r()*1140);c.rotate(side*1.3);let size=200+310*r();c.globalAlpha=.24+r()*.21;c.drawImage(trees[n%6],-size*.44,-size*.88,size,size);c.restore()}
c.filter='none';c.globalCompositeOperation='destination-in';let f=c.createLinearGradient(0,0,0,h);for(let [x,v] of [[0,0],[.15,1],[.85,1],[1,0]])f.addColorStop(x,'rgba(0,0,0,'+v+')');c.fillStyle=f;c.fillRect(0,0,w,h)
})
let concrete=paint(512,1024,(c,w,h)=>{c.fillStyle='#baafa0';c.fillRect(0,0,w,h);c.globalAlpha=.38;c.drawImage(raw,0,0,w,h);c.globalAlpha=1
c.fillStyle='#363837';c.fillRect(0,0,w,6);c.fillStyle='#ded9cc';c.fillRect(0,6,w,3)})
return {tail,close,sky,road,grass,trees,shade,concrete}
})}
