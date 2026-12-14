export const L=20832, N=5208, mod=n=>(n%N+N)%N
// Survey references https://www.nordschleife-erfahren.de/streckenuebersicht/streckenplan/ and /hoehenverlauf/
let marks=[],pts=[]
for(let row of `T13|620|178 326 166 335 159 343 151 345 143 342 140 332
Hatzenbach|600|135 317 129 305 116 294 113 285 103 279 102 274 107 267 105 260 91 248 87 240 82 236 84 230 80 226 76 225 72 218 74 213 68 206
Hocheichen|556|63 201 64 196 70 194 74 187 80 183
Quiddelbacher Höhe|536|88 179 102 177 113 174 124 169
Flugplatz|563|140 161 145 156 146 150 146 145 143 137
Schwedenkreuz|548|122 103 116 93 109 88 92 83
Aremberg|523|77 81 72 77 72 71 77 65 86 63 96 63
Fuchsröhre|450|118 66 138 70 151 74 162 75 172 79 181 80 193 84 204 81
Adenauer Forst|486|213 76 222 76 227 81 233 81 238 76 243 76 247 80 248 88
Metzgesfeld|451|248 104 246 118 246 127 252 137 262 140 269 137 270 129 275 124 281 124 284 127
Kallenhard|409|290 136 295 140 301 139 305 133 306 126 311 119 311 111 315 105 316 98 325 87
Wehrseifen|350|332 81 333 76 329 72 330 68 335 67 339 70 344 69 351 62
Breidscheid|320|360 51 366 48 376 49
Ex-Mühle|335|384 53 388 52 391 46 391 39 395 35 405 35 416 37
Bergwerk|368|436 50 444 53 451 51 454 46 454 39 458 30
Kesselchen|402|464 23 475 21 509 23 532 28 553 37 564 44 575 46 583 50
Klostertal|475|596 55 608 56 618 60 634 70 643 75 645 81 640 86 637 92 638 98
Caracciola-Karussell|508|646 109 647 114 644 118 639 119 632 115 620 106 614 106
Hohe Acht|620|599 111 593 115 592 120 596 124 601 124 605 120 610 119 614 122 616 131 622 136 623 143
Wippermann|590|620 150 610 158 608 164 613 171 612 176 607 179 594 180
Eschbach|562|587 183 585 189 587 197 583 202
Brünnchen|542|574 207 571 213 573 221 570 227 564 229
Eiskurve|565|557 226 553 227 548 233 542 235 533 232
Pflanzgarten|515|520 224 510 222 506 218 507 210 502 205 493 202 475 203 462 207
Stefan-Bellof-S|494|448 214 440 220 432 221 423 227 413 228 405 234
Schwalbenschwanz|533|400 241 400 251 395 256 387 253 385 247 380 244 375 246
Galgenkopf|552|369 252 366 261 359 266 350 267 342 272
Döttinger Höhe|550|334 279 296 303 274 315 244 326
Antoniusbuche|580|231 327 216 329 202 326
Tiergarten|576|196 322 193 314 188 310 184 310
Hohenrain|606|181 314 182 320`.split('\n')){
let [name,h,data]=row.split('|'),a=data.split(' ').map(Number);marks.push([pts.length,name,+h]);while(a.length)pts.push(a.splice(0,2))}
const M=pts.length,at=i=>pts[(i+M)%M],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
let samples=[],len=0,prev=pts[0]
for(let i=0;i<M;i++){
let a=at(i-1),b=at(i),c=at(i+1),d=at(i+2)
for(let j=0;j<40;j++){let t=j/40,u=1-t,p=b.map((v,k)=>v*u*u*(1+2*t)+c[k]*t*t*(1+2*u)+.48*t*u*(u*(c[k]-a[k])-t*(d[k]-v)))
len+=dist(prev,p);samples.push([len,...p]);prev=p}}
len+=dist(prev,pts[0]);samples.push([len,...pts[0]])
export const sections=marks.map(([i,name,h])=>({s:Math.round(samples[i*40][0]*L/len),name,h}))
let j=0
export const road=Array.from({length:N},(_,i)=>{
let m=i*4,t=m*len/L;while(samples[j+1][0]<t)j++
let a=samples[j],b=samples[j+1],f=(t-a[0])/(b[0]-a[0]),pos=k=>(a[k]+(b[k]-a[k])*f)*L/len
let k=sections.findLastIndex(o=>o.s<=m),r=sections[k],next=sections[k+1]||{s:L,h:620},u=(m-r.s)/(next.s-r.s)
return {x:pos(1),z:pos(2),y:r.h+(next.h-r.h)*u+.8*Math.sin(i*Math.PI*62/N),k}})
function smooth(key,n){let vals=road.map((_,i)=>{let sum=0;for(let j=-n;j<=n;j++)sum+=road[mod(i+j)][key]*(n+1-Math.abs(j));return sum/(n+1)**2});road.forEach((p,i)=>p[key]=vals[i])}
smooth('y',28);smooth('y',16);smooth('x',3);smooth('z',3)
road.forEach((p,i)=>{let a=road[mod(i-1)],b=road[mod(i+1)];p.a=Math.atan2(b.x-a.x,b.z-a.z);p.grade=(b.y-a.y)/8})
road.forEach((p,i)=>{let d=road[mod(i+3)].a-road[mod(i-3)].a;p.c=-Math.atan2(Math.sin(d),Math.cos(d))/24;p.bank=p.k===17&&p.c>.005?-.30:Math.max(-.105,Math.min(.105,-p.c*6))})
smooth('bank',9);smooth('c',4)
