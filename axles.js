// Measured local axle centres (x, y, z) and rolling radii in metres.
function rigWheels(T,group,index){
 const axles=[
 [[.75,.329,-1.5,.33],[.75,.329,1.25,.33]],
 [[.86,.365,-1.154,.366],[.854,.367,1.523,.366]],
 [[.855,.32,-1.245,.32],[.93,.32,1.177,.32]],
 [[.809,.433,-1.607,.433],[.809,.433,1.622,.433]],
 [[.86,.366,-1.453,.368],[.856,.381,1.519,.378]]][index]
 const wheels=[]
 for(const side of [-1,1])for(const dir of [-1,1]){
 const [x,y,z,radius]=axles[(dir+1)/2],pivot=new T.Group(),wheel=new T.Group()
 pivot.position.set(x*side,y,z);pivot.add(wheel);group.add(pivot)
 wheels.push({side,dir,pivot,wheel,radius})}
 for(const mesh of [...group.children]){
 if(!mesh.isMesh)continue
 const geo=mesh.geometry,points=geo.attributes.position.array,tri=geo.index.array
 const parents=Int32Array.from({length:points.length/3},(_,i)=>i)
 function root(i){while(i!==parents[i])i=parents[i]=parents[parents[i]];return i}
 for(let i=0;i<tri.length;i+=3){
 let a=root(tri[i]);parents[root(tri[i+1])]=a;parents[root(tri[i+2])]=a}
 const tags=new Int8Array(parents.length).fill(-1)
 for(let i=0;i<parents.length;i++){
 let k=root(i);if(tags[k]===0)continue
 const x=points[i*3],y=points[i*3+1],z=points[i*3+2]
 const id=(x>0?2:0)+(z>0?1:0),w=wheels[id],p=w.pivot.position
 const inside=Math.abs(x-p.x)<(index===1?.29:.236)&&Math.hypot(y-p.y,z-p.z)<w.radius+(index===1&&w.dir<0?.06:.015)
 tags[k]=inside&&(tags[k]<0||tags[k]===id+1)?id+1:0}
 const sets=[[],[],[],[],[]]
 for(let i=0;i<tri.length;i++)sets[tags[root(tri[i])]].push(tri[i])
 geo.setIndex(sets[0])
 for(let j=0;j<4;j++){
 const list=sets[j+1];if(!list.length)continue
 const w=wheels[j],part=new T.BufferGeometry(),map=new Map(),vertices=[],normals=[],indices=[]
 for(const i of list){
 if(!map.has(i)){map.set(i,map.size)
 for(let d=0;d<3;d++){vertices.push(points[i*3+d]-w.pivot.position.getComponent(d));normals.push(geo.attributes.normal.array[i*3+d])}}
 indices.push(map.get(i))}
 part.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 part.setAttribute('normal',new T.Float32BufferAttribute(normals,3));part.setIndex(indices)
 const piece=new T.Mesh(part,mesh.material);piece.castShadow=piece.receiveShadow=true;w.wheel.add(piece)
 }}
 // The Ferrari archive bakes steering into the front tyre vertices.
 // Use the straight assembly of the matching side on an independent upright hub.
 if(index===1)for(const front of wheels.filter(w=>w.dir<0)){
  const rear=wheels.find(w=>w.side===front.side&&w.dir>0)
  front.wheel.clear()
  const straight=rear.wheel.clone()
  straight.scale.set(.94,front.radius/rear.radius,front.radius/rear.radius)
  front.wheel.add(straight)
  front.pivot.position.x=front.side*.839
 }
 group.userData.wheels=wheels
}
