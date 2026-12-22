// Adapted Blend Swap assets. See CAR-LICENSES.txt before redistribution.
async function imported(T,index){
 const response=await fetch('car'+index+'.bin')
 if(!response.ok)throw Error('Missing car '+index)
 const data=await response.arrayBuffer(),header=new DataView(data),group=new T.Group()
 const mats=[
  new T.MeshPhysicalMaterial({color:[0x008556,0xc80e12,0xe7e5df,0x444c57,0xeaecea][index],metalness:.52,roughness:.22,clearcoat:1,clearcoatRoughness:.11}),
  new T.MeshPhysicalMaterial({color:0x101b23,metalness:.52,roughness:.09,clearcoat:1}),
  new T.MeshStandardMaterial({color:0xa9b1b8,metalness:.78,roughness:.23}),
  new T.MeshStandardMaterial({color:0x15161a,roughness:.65}),
  new T.MeshStandardMaterial({color:0xdeefff,emissive:0xa1c6eb,roughness:.19}),
  new T.MeshStandardMaterial({color:0x9c0512,emissive:0x730313,roughness:.17}),
  new T.MeshStandardMaterial({color:0xe79518,roughness:.38})
 ]
 const sets=mats.map(()=>({chunks:[],vertices:0,count:0}))
 for(let at=0;at<data.byteLength;){
  const set=sets[header.getUint32(at,true)],n=header.getUint32(at+4,true),count=3*header.getUint32(at+8,true)
  at+=12
  const p=new Int16Array(data,at,n*3);at+=6*n
  const t=new Uint16Array(data,at,count);at+=2*count
  set.chunks.push([p,t]);set.vertices+=n;set.count+=count
 }
 sets.forEach(({chunks,vertices,count},i)=>{
  if(!vertices)return
  let xyz=new Float32Array(vertices*3),ids=vertices>65535?new Uint32Array(count):new Uint16Array(count),a=0,b=0
  for(let [p,t] of chunks){
   const offset=a/3
   for(let j=0;j<p.length;j++)xyz[a++]=p[j]*.0001
   for(let j=0;j<t.length;j++)ids[b++]=t[j]+offset
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setIndex(new T.BufferAttribute(ids,1))
  geo.computeVertexNormals();geo.computeBoundingSphere()
  mats[i].side=T.DoubleSide
  const mesh=new T.Mesh(geo,mats[i]);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 })
 group.name=['BMW 335i','Ferrari 458 Italia','Porsche GT3 RSR','Mercedes AMG GLS','Porsche Mission E'][index]
 group.userData.wheels=[]
 return group
}
