import {road,mod} from './track.js'

// The concrete mesh has one transverse joint per four-metre section.
// Front and rear axle impacts excite short, independent suspension responses.
export function crossJoints(s,from,play,remaining){
 if(s.v<1||s.m<=from)return
 for(const axle of [1,-1]){
  const offset=axle*1.225
  const j=Math.floor((s.m+offset)/4)
  if(from+offset>=4*j)continue
  const p=road[mod(j)]
  if(!p.bowl||Math.abs(p.bank)<=.04)continue
  const side=-Math.sign(p.bank),x=(s.x+offset*.22*s.slip)*side
  const contacts=Number(x-.79>=.4&&x-.79<=5.08)+Number(x+.79>=.4&&x+.79<=5.08)
  if(!contacts)continue
  const strength=Math.min(1,(s.v-1)/23)*(contacts===2?1:.62)
  const age=(s.m+offset-4*j)/s.v
  ;(s.hits??=[]).push({time:s.t-age,axle,strength})
  if(remaining+age<.09)play(strength,axle,remaining+age)
 }
}
export function suspension(s,reduced){
 if(!s.hits)return
 let bounce=0,pitch=0,kick=0
 while(s.hits.length&&s.t-s.hits[0].time>.32)s.hits.shift()
 for(const hit of s.hits){
  const t=s.t-hit.time
  const impulse=hit.strength*Math.exp(-16*t)*Math.sin(39*t)
  bounce+=impulse
  pitch+=hit.axle*impulse
  kick+=hit.strength*Math.exp(-25*t)*Math.sin(74*t)
 }
 const scale=reduced?0:1
 s.heave=scale*.026*bounce
 s.pitch=scale*.009*pitch
 s.kick=scale*(.026*kick+.007*bounce)
}
