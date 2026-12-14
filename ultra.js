// Fixed track coordinates keep each painted marking in the same place every lap.
export function marking(j){
 if(j===3)return 0
 if(j%113===43||j%113===46||j%71===20)return (j*7+3)%6
 return -1
}
function layer(w,h,paint){
 const im=document.createElement('canvas');im.width=w;im.height=h
 paint(im.getContext('2d'),w,h);return im
}
export function enhance(base){
 let seed=807,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const road=layer(1024,2048,(c,w,h)=>{
  c.drawImage(base.road,0,0)
  for(let n=0;n<10;n++){
   c.save();c.translate(65+750*r(),80+1490*r());c.rotate((r()-.5)*.11)
   let a=30+r()*153,b=68+r()*284
   c.fillStyle=n%3?'#13182330':'#cfbd9720';c.fillRect(0,0,a,b)
   c.strokeStyle='#1617205a';c.lineWidth=2;c.strokeRect(0,0,a,b);c.restore()
  }
  for(let n=0;n<42000;n++){
   c.fillStyle=n%3?'#16131c33':'#fffde646'
   c.fillRect(w*r(),h*r(),1+r()*2,1+r()*2)
  }
  for(let x of [30,994]){
   let g=c.createLinearGradient(x-32,0,x+32,0)
   g.addColorStop(0,'#1a131600');g.addColorStop(.5,'#29171232');g.addColorStop(1,'#29171200')
   c.fillStyle=g;c.fillRect(x-32,0,64,h)
  }
 })
 const shade=layer(768,2048,(c,w,h)=>{
  for(let n=0;n<19;n++){
   let size=315+550*r(),side=n%4===0?-1:1
   c.save();c.translate(side===1?0:w,r()*h);c.rotate(side*1.12)
   c.globalAlpha=.31+r()*.42;c.drawImage(base.trees[n%6],-size*.39,-size*.94,size*.78,size);c.restore()
  }
  c.globalCompositeOperation='source-in';c.fillStyle='#0c1525';c.fillRect(0,0,w,h)
  c.globalCompositeOperation='destination-in'
  let g=c.createLinearGradient(0,0,0,h)
  for(let v of [0,.08,.92,1])g.addColorStop(v,v===0||v===1?'transparent':'black')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const grass=layer(512,512,(c,w,h)=>{
  c.drawImage(base.grass,0,0)
  for(let n=0;n<8000;n++){
   c.fillStyle=['#24371bb0','#ccbd597a','#9da84a85','#e8d8a09a'][n%4]
   c.fillRect(r()*w,r()*h,1+r()*2,r()*8)
  }
 })
 const graffiti=layer(768,1536,(c,w,h)=>{
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  for(let [i,label] of ['911','20.832','FLAT SIX','EIFEL','GT3','VOLL GAS'].entries()){
   c.save();c.translate(285+r()*197,i*256+128);c.rotate((r()-.5)*.15)
   c.strokeStyle=['#fff2dc','#fff2dc','#facc58','#fff2dc','#ff6750','#fff2dc'][i];c.lineWidth=5
   c.font='italic 900 126px Arial';c.strokeText(label,0,0,465)
   c.beginPath();c.moveTo(-182,68);c.lineTo(189,57);c.lineTo(-114,77);c.stroke()
   if(!i){c.beginPath();c.ellipse(0,0,202,98,-.055,0,7);c.stroke()}
   c.restore()
  }
  c.globalCompositeOperation='destination-out';c.fillStyle='#0009'
  for(let i=0;i<32000;i++)c.fillRect(w*r(),h*r(),2+r()*6,1+r()*5)
 })
 const glow=layer(512,512,c=>{
  c.translate(256,256)
  let g=c.createRadialGradient(0,0,0,0,0,256)
  for(let [v,col] of [[0,'#fffdeaff'],[.065,'#fff6d8b0'],[.25,'#ffd39259'],[1,'#efa85600']])g.addColorStop(v,col)
  c.fillStyle=g;c.fillRect(-256,-256,512,512)
  for(let i=0;i<25;i++){
   c.rotate(.06+r()*.54);c.globalAlpha=.05+r()*.21;c.beginPath();c.moveTo(0,0);c.lineTo(256,-6);c.lineTo(256,18*r());c.fill()
  }
 })
 return {...base,grass,shade,road,graffiti,glow,ultra:true}
}
