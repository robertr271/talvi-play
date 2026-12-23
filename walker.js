// Rigged Man With Walk Cycle by brightonpiers, CC BY 3.0. See WALKER-LICENSE.txt.
async function walker(T){
 const response=await fetch('walker.bin')
 if(!response.ok)throw Error('Walker asset '+response.status)
 const data=await response.arrayBuffer()
 const [n,count,frames]=new Uint32Array(data,0,3)
 const rgb=new Uint32Array(data,12,n)
 const colors=new Float32Array(3*n),tint=new T.Color()
 for(let i=0;i<n;i++)tint.setHex(rgb[i]).toArray(colors,i*3)
 const g=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(3*n),3)
 g.setIndex(new T.BufferAttribute(new Uint16Array(data,12+4*n,count),1))
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 g.setAttribute('position',positions.setUsage(T.DynamicDrawUsage))
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.25)
 const key=new Int16Array(data,12+4*n+2*count),norm=[]
 for(let j=0;j<frames;j++){
  positions.array.set(key.subarray(j*3*n,(j+1)*3*n))
  g.computeVertexNormals()
  norm.push(g.attributes.normal.array.slice())
 }
 const normals=g.attributes.normal.setUsage(T.DynamicDrawUsage)
 const root=new T.Group()
 const body=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.78}))
 body.castShadow=body.receiveShadow=true
 root.add(body)
 let last=-1,phase=0,blend=0
 function update(t,speed){
  const dt=Math.max(0,Math.min(.08,t-last)),v=Math.abs(speed)
  const old=blend
  blend+=(Math.min(1,v/1.1)-blend)*(1-Math.exp(-14*dt))
  if(blend<.001)blend=0
  body.scale.y=1+.0017*Math.sin(t*2.35)*(1-blend)
  if(!blend&&!old&&last>=0){last=t;return}
  last=t
  phase=blend?(phase+dt*Math.min(2.15,v/1.73)*(frames-1))%(frames-1):0
  const i=Math.floor(phase),a=i+1,b=a===frames-1?1:a+1
  const wb=(phase-i)*blend,wa=blend-wb,idle=1-blend
  const p=positions.array,r=normals.array
  for(let k=0;k<p.length;k++){
   p[k]=.0001*(idle*key[k]+wa*key[a*p.length+k]+wb*key[b*p.length+k])
   r[k]=idle*norm[0][k]+wa*norm[a][k]+wb*norm[b][k]
  }
  positions.needsUpdate=normals.needsUpdate=true
 }
 update(0,0)
 return {root,update}
}
