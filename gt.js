import * as T from './three.module.js'
// Porsche 911 GT3 2022 by kevin (ケビン), CC BY 4.0. See credits in garage.
export function car(data){
const size=new DataView(data).getUint32(0,true)
const parts=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)))
const g=new T.Group()
for(let [name,color,roughness,metalness,n,count,start] of parts){
  start+=size+4
  const p=new Int16Array(data,start,n*3),v=new Float32Array(p.length)
  for(let i=0;i<v.length;i++)v[i]=p[i]/12000
  const ix=new (n<65536?Uint16Array:Uint32Array)(data,start+n*6,count)
  const b=new T.BufferGeometry()
  b.setAttribute('position',new T.BufferAttribute(v,3));b.setIndex(new T.BufferAttribute(ix,1));b.computeVertexNormals()
  const options={color:parseInt(color,16),roughness,metalness,side:T.DoubleSide}
  const m=name==='guards'?new T.MeshPhysicalMaterial({...options,clearcoat:.65,clearcoatRoughness:.16}):new T.MeshStandardMaterial(options)
  if(name==='led'){m.emissive.set(0xff1002);g.lit=m}
  const mesh=new T.Mesh(b,m);mesh.name=name;g.add(mesh)
}
return g
}
