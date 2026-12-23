// Each entry lists the four axle centres/radii and the vertex/index counts
// per material, ordered body, left front, left rear, right front, right rear.
function extraRig(T,group,index){
 const [axes,counts]=[[[[[-0.76969, 0.33727, -1.23944], 0.33663], [[-0.76575, 0.35325, 1.22424], 0.35298], [[0.76661, 0.33727, -1.2402], 0.33663], [[0.76267, 0.35325, 1.22398], 0.35298]], [[[21440, 128007], [0, 0], [0, 0], [0, 0], [0, 0]], [[4970, 27846], [0, 0], [0, 0], [0, 0], [0, 0]], [[13329, 75711], [7349, 45120], [7349, 45117], [7350, 45120], [7350, 45120]], [[66960, 391641], [9298, 51468], [9301, 51465], [9299, 51468], [9305, 51465]], [[5947, 35544], [0, 0], [0, 0], [0, 0], [0, 0]], [[4306, 24693], [192, 1140], [192, 1140], [192, 1140], [192, 1140]]]], [[[[-0.7551, 0.31544, -1.47476], 0.31574], [[-0.7551, 0.31544, 1.27225], 0.31574], [[0.76563, 0.31544, -1.47476], 0.31574], [[0.76563, 0.31544, 1.27225], 0.31574]], [[[11994, 68013], [0, 0], [0, 0], [0, 0], [0, 0]], [[752, 3684], [0, 0], [0, 0], [0, 0], [0, 0]], [[6339, 35577], [9526, 34881], [9532, 34878], [9986, 34884], [9986, 34884]], [[10354, 76395], [3654, 21498], [3654, 21498], [3654, 21498], [3654, 21498]], [[5951, 33846], [0, 0], [0, 0], [0, 0], [0, 0]], [[10464, 61596], [3166, 18993], [3166, 18993], [3166, 18990], [3166, 18990]], [[94, 360], [0, 0], [0, 0], [0, 0], [0, 0]]]], [[[[-0.76705, 0.32476, -1.24722], 0.32616], [[-0.76106, 0.3485, 1.38949], 0.35031], [[0.76704, 0.32401, -1.24704], 0.3257], [[0.76105, 0.3477, 1.38941], 0.34982]], [[[2379, 12105], [0, 0], [0, 0], [0, 0], [0, 0]], [[532, 2676], [0, 0], [0, 0], [0, 0], [0, 0]], [[14128, 69726], [893, 4827], [892, 4824], [893, 4827], [893, 4827]], [[13968, 77919], [3661, 21465], [3667, 21465], [3673, 21468], [3683, 21465]], [[472, 2388], [0, 0], [0, 0], [0, 0], [0, 0]], [[511, 2361], [0, 0], [0, 0], [0, 0], [0, 0]], [[16, 72], [0, 0], [0, 0], [0, 0], [0, 0]]]], [[[[-1.17031, 0.45834, -3.22235], 0.45848], [[-1.0604, 0.45833, 2.87831], 0.45848], [[1.17206, 0.45842, -3.22231], 0.45849], [[1.06216, 0.45842, 2.87835], 0.45849]], [[[3416, 17247], [0, 0], [0, 0], [0, 0], [0, 0]], [[274, 978], [0, 0], [0, 0], [0, 0], [0, 0]], [[794, 3300], [1182, 6393], [1128, 6276], [1181, 6393], [1128, 6276]], [[29371, 156279], [3533, 19722], [7056, 39441], [3521, 19719], [7031, 39441]], [[599, 3024], [0, 0], [0, 0], [0, 0], [0, 0]], [[423, 2232], [0, 0], [0, 0], [0, 0], [0, 0]], [[3586, 19068], [0, 0], [0, 0], [0, 0], [0, 0]]]]][index-5]
 const meshes=group.children.slice()
 const wheels=axes.map(([xyz,radius],k)=>{
  const pivot=new T.Group(),wheel=new T.Group()
  pivot.position.fromArray(xyz);pivot.add(wheel);group.add(pivot)
  return {pivot,wheel,radius,dir:k%2?1:-1,side:k<2?-1:1}
 })
 meshes.forEach((mesh,m)=>{
  const g=mesh.geometry
  // The bus exceeds the signed 16-bit range at the normal 0.1mm scale.
  if(index===8)g.scale(2,2,2)
  const pos=g.attributes.position.array,norm=g.attributes.normal.array,ids=g.index.array
  let v=0,t=0
  counts[m].forEach(([n,len],k)=>{
   if(!n)return
   const part=new T.BufferGeometry(),indices=ids.slice(t,t+len)
   for(let j=0;j<len;j++)indices[j]-=v
   for(const [name,buffer] of [['position',pos],['normal',norm]])
    part.setAttribute(name,new T.BufferAttribute(buffer.slice(3*v,3*(v+n)),3))
   part.setIndex(new T.BufferAttribute(indices,1))
   if(k===0)mesh.geometry=part
   else{
    const w=wheels[k-1],p=w.pivot.position
    part.translate(-p.x,-p.y,-p.z)
    const rim=new T.Mesh(part,mesh.material)
    rim.castShadow=rim.receiveShadow=true;w.wheel.add(rim)
   }
   v+=n;t+=len
  })
  if(!counts[m][0][0])group.remove(mesh)
  g.dispose()
 })
 group.userData.wheels=wheels
}
