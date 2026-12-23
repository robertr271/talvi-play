// Per-vehicle gameplay tuning: km/h, rpm, transmission, launch, driver's eye height.
const specs=[
 [250,7000,6,6.1,1.14],[325,9000,7,9.3,1.01],[300,9400,6,9.8,1.03],
 [280,6700,9,7.2,1.62],[250,16000,1,9.4,1.08],[306,7500,8,8.8,1.06],
 [250,8000,6,6.3,1.15],[305,8500,6,9.7,1.02],[90,2450,5,2.1,1.91]
]
function transmission(index){
 const [max,limit,count]=specs[index]
 const ratios=Array.from({length:count},(_,i)=>count===1?max:max*(.228+.772*i/(count-1)))
 let n=0,rpm=count===1?0:850
 return (forward,gas,dt)=>{
  const k=Math.abs(forward)*3.6
  while(n<count-1&&k>ratios[n]*.985)n++
  while(n>0&&k<ratios[n-1]*.83)n--
  const target=count===1?k/max*limit:Math.max(index===8?570:850,k/ratios[n]*limit,gas*forward>=0&&gas?limit*.29:0)
  rpm+=(Math.min(limit,target)-rpm)*(1-Math.exp(-14*dt))
  return {gear:forward<-.2?'R':n+1,rpm,ratio:rpm/limit,limit}
 }
}
function cycleLights(T,scene){
 let hour=12
 const lamp=new T.SpotLight(0xffedcd,0,85,.54,.74,1.55)
 scene.add(lamp,lamp.target)
 const dusk=new T.Color(0xd48463),night=new T.Color(0x243450),day=new T.Color(0xc8d3df)
 const paint=new Set()
 let previous=-1
 function collect(root){
  previous=-1
  root.traverse(o=>{if(o.material?.isMeshStandardMaterial){
   const m=o.material
   if(m.userData.initialIntensity==null)m.userData.initialIntensity=m.envMapIntensity
   paint.add(m)
  }})
 }
 collect(scene)
 return {collect,set(v){hour=v},tick(dt,month,vehicle){
  hour=(hour+dt/15)%24
  const daylightHours=[12,15,20,13][month]
  const light=T.MathUtils.smoothstep(daylightHours/2-Math.abs(hour-12),-.68,.68)
  daylight.value=light
  document.getElementById('hour').textContent=String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0')
  scene.fog.color.copy(night).lerp(day,light).lerp(dusk,1.7*light*(1-light))
  ambient.intensity=.19+light*[.75,.65,.56,.52][month]
  sun.intensity=.075+light*[3,4,5,3.8][month]
  sun.color.setHex(0x90b9ff).lerp(new T.Color(0xff8a49),Math.min(1,light*3)).lerp(new T.Color([0xffdebc,0xffedce,0xffdeb1,0xffb574][month]),light*light)
  if(light!==previous){for(const mat of paint)mat.envMapIntensity=mat.userData.initialIntensity*(.071+.929*light);previous=light}
  lamp.intensity=vehicle?550*(1-light):0
  if(vehicle){
   const a=vehicle.rotation.y,p=vehicle.position,s=Math.sin(a),c=Math.cos(a),r=vehicle.userData.bounds.length
   lamp.position.set(p.x-s*r,.78,p.z-c*r)
   lamp.target.position.set(p.x-s*17,0,p.z-c*17)
  }
  return light
 }}
}
function onFootContact(o,x,z,r){
 const a=o.rotation.y,c=Math.cos(a),s=Math.sin(a),dx=x-o.position.x,dz=z-o.position.z
 const {width,length}=o.userData.bounds
 return Math.abs(dx*c-dz*s)<width+r&&Math.abs(dx*s+dz*c)<length+r
}
function exitPoint(o,free){
 const {width,length}=o.userData.bounds
 const a=o.rotation.y,c=Math.cos(a),s=Math.sin(a)
 for(const dist of [.91,.63,1.42,2.1]){
  const w=width+dist,l=length+dist
  for(const [u,v] of [[-w,0],[w,0],[-w,-length*.66],[w,-length*.66],[-w,length*.66],[w,length*.66],[0,l],[0,-l]]){
   const x=o.position.x+c*u+s*v,z=o.position.z-s*u+c*v
   if(free(x,z,.44,true))return new THREE.Vector3(x,0,z)
  }
 }
}
