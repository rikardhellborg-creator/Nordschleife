// Track each finger independently. Never latch a pedal just because it owns pointer capture.
export function bindControls(buttons,update){
 const touches=new Map(), pointers=new Map(), bindings=Object.entries(buttons)
 const active=()=>{const held=new Set([...touches.values(),...pointers.values()]);for(const [id,b] of bindings){
  const down=held.has(id)
  if(b.classList.contains('on')!==down){b.classList.toggle('on',down);update(id,down)}
 }}
 function hit(x,y){
  for(const [id,b] of bindings){const r=b.getBoundingClientRect()
   if(r.width&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return id}
 }
 const hasTouch='ontouchstart' in window
 function touch(e){
  if(e.type==='touchstart')for(const t of e.changedTouches){
   const item=bindings.find(([,b])=>b.contains(t.target))
   if(item)touches.set(t.identifier,item[0])
  }
  if(!touches.size)return
  const live=new Set()
  for(const t of e.touches){
   live.add(t.identifier)
   if(touches.has(t.identifier))touches.set(t.identifier,hit(t.clientX,t.clientY))
  }
  for(const id of touches.keys())if(!live.has(id))touches.delete(id)
  if(e.cancelable&&Array.from(e.changedTouches).some(t=>bindings.some(([,b])=>b.contains(t.target))))e.preventDefault()
  active()
 }
 const ac=new AbortController(),options={capture:true,passive:false,signal:ac.signal}
 const on=(obj,name,fn)=>obj.addEventListener(name,fn,options)
 if(hasTouch)for(const type of ['touchstart','touchend','touchcancel','touchmove'])on(window,type,touch)
 for(const [id,b] of bindings){
  on(b,'pointerdown',e=>{
   if((hasTouch&&e.pointerType==='touch')||e.button!==0)return
   e.preventDefault();pointers.set(e.pointerId,id)
   try{b.setPointerCapture(e.pointerId)}catch{}
   active()
  })
 }
 function up(e){
  if(e.pointerType==='touch'&&hasTouch&&e.type==='pointercancel'){touches.clear();active()}
  if(pointers.delete(e.pointerId))active()
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(window,type,up)
 on(window,'pointermove',e=>{
  if(!pointers.has(e.pointerId))return
  if(!e.buttons)return up(e)
  pointers.set(e.pointerId,hit(e.clientX,e.clientY));active()
 })
 on(window,'pointerout',e=>{if(!e.relatedTarget)up(e)})
 function reset(){pointers.clear();touches.clear();active()}
 for(const type of ['blur','pagehide','orientationchange','contextmenu'])on(window,type,reset)
 on(document,'visibilitychange',reset)
 return {reset,dispose(){reset();ac.abort()}}
}
