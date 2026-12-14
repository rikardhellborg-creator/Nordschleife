import ring from './ring.js'
import coordinates from './kleine.js'
export let road,sections,L,N,kleine,project
export const mod=n=>(n%N+N)%N
const zones=[[0,'Start & mål'],[290,'Första kurvan'],[710,'Stigningen'],[1200,'S-kurvorna'],[1600,'Krönet'],[2064,'Doseringen'],[2350,'Hårnålen'],[2810,'Höjdpartiet'],[3400,'Skogskurvan'],[3920,'Utförslöpan'],[4540,'Dalen'],[5010,'Teknikpartiet'],[5580,'Returrakan'],[6320,'Vändningen'],[6760,'Målrakan']].map(([s,name])=>({s,name}))
const fullZones=[[0,'T13'],[360,'Hatzenbach'],[1480,'Hocheichen'],[1880,'Quiddelbacher Höhe'],[2190,'Flugplatz'],[3020,'Schwedenkreuz'],[3640,'Aremberg'],[4110,'Fuchsröhre'],[4830,'Adenauer Forst'],[5510,'Metzgesfeld'],[6070,'Kallenhard'],[7100,'Wehrseifen'],[7790,'Breidscheid'],[8150,'Ex-Mühle'],[8820,'Bergwerk'],[9370,'Kesselchen'],[10960,'Klostertal'],[11840,'Caracciola-Karussell'],[12340,'Hohe Acht'],[13210,'Wippermann'],[13700,'Eschbach'],[14080,'Brünnchen'],[14530,'Eiskurve'],[14980,'Pflanzgarten'],[15650,'Stefan-Bellof-S'],[16330,'Schwalbenschwanz'],[17120,'Galgenkopf'],[17780,'Döttinger Höhe'],[19500,'Antoniusbuche'],[19910,'Tiergarten'],[20450,'Hohenrain']].map(([s,name])=>({s,name}))
let loops=[]
export function selectTrack(small){
 kleine=small
 const source=small?coordinates:ring;N=source.length
 L=N*4
 sections=small?zones:fullZones
 if(!loops[+small]){
  let loop=loops[+small]=source.map(([x,z,y,bank,l=43,r=43],i)=>({x,z,y,bank,k:sections.findLastIndex(t=>t.s<=i*4),space:[l,r],bowl:small?i*4>=2104&&i*4<=2284:i*4>=11940&&i*4<=12120}))
  loop.forEach((p,i)=>{
   let a=loop[mod(i-1)],b=loop[mod(i+1)]
   p.a=Math.atan2(b.x-a.x,b.z-a.z);p.grade=(b.y-a.y)/8
  })
  loop.forEach((p,i)=>{
   let d=loop[mod(i+3)].a-loop[mod(i-3)].a
   p.c=-Math.atan2(Math.sin(d),Math.cos(d))/24
   if(!small)return
   for(let j=12;j<N-12;j++){
    let q=loop[mod(i+j)],dx=q.x-p.x,dz=q.z-p.z
    if(Math.abs(dx)>95||Math.abs(dz)>95)continue
    let along=Math.sin(p.a)*dx+Math.cos(p.a)*dz
    if(Math.abs(along)>13)continue
    let lateral=-Math.cos(p.a)*dx+Math.sin(p.a)*dz,u=lateral>0?1:0
    p.space[u]=Math.max(10,Math.min(p.space[u],Math.abs(lateral)*.49))
   }
  })
 }
 road=loops[+small]
 let pts=road.map(p=>small?[p.z,-p.x]:[p.x,p.z])
 let a=pts.map(p=>p[0]),b=pts.map(p=>p[1]),x0=Math.min(...a),z0=Math.min(...b),x1=Math.max(...a),z1=Math.max(...b),scale=Math.min(326/(x1-x0),158/(z1-z0))
 project=p=>[180+((small?p.z:p.x)-(x0+x1)/2)*scale,96+((small?-p.x:p.z)-(z0+z1)/2)*scale]
}
selectTrack(false)
