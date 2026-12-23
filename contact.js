// 2D rigid vehicle footprint. Local axes point right and rearwards.
function footprint(x,z,a,w,l){
 const c=Math.cos(a),s=Math.sin(a)
 return {x,z,w,l,axes:[[c,-s],[s,c]]}
}
function separation(a,b){
 const dx=a.x-b.x,dz=a.z-b.z
 if(Math.abs(dx)>a.l+a.w+b.l+b.w||Math.abs(dz)>a.l+a.w+b.l+b.w)return null
 let min=Infinity,nx,nz
 for(const [x,z] of [...a.axes,...b.axes]){
 const size=q=>q.w*Math.abs(q.axes[0][0]*x+q.axes[0][1]*z)+q.l*Math.abs(q.axes[1][0]*x+q.axes[1][1]*z)
 const projection=dx*x+dz*z,overlap=size(a)+size(b)-Math.abs(projection)
 if(overlap<=0)return null
 if(overlap<min){min=overlap;nx=projection<0?-x:x;nz=projection<0?-z:z}
 }
 // Project the overlap onto the contact tangent. A centred collision has no torque.
 const tx=nz,tz=-nx
 const extent=q=>q.w*Math.abs(q.axes[0][0]*tx+q.axes[0][1]*tz)+q.l*Math.abs(q.axes[1][0]*tx+q.axes[1][1]*tz)
 const offset=-dx*tx-dz*tz,ra=extent(a),rb=extent(b)
 const tangent=(Math.max(-ra,offset-rb)+Math.min(ra,offset+rb))*.5
 const lateral=nx*a.axes[0][0]+nz*a.axes[0][1]
 const longitudinal=nx*a.axes[1][0]+nz*a.axes[1][1]
 const lever=a.w*Math.sign(lateral)*longitudinal-a.l*Math.sign(longitudinal)*lateral
 const blend=Math.min(1,Math.min(Math.abs(lateral),Math.abs(longitudinal))*7)
 return {nx,nz,min,lever:-tangent*(1-blend)+lever*blend}
}
function trafficContact(cars,coast,espa){
 const fixtures=[...coast.blocked.rects.map(([x,z,w,d])=>footprint(x,z,0,w/2,d/2)),
 ...espa.trees.map(([x,z])=>footprint(x,z,0,.2,.2))]
 for(let x of [-342,-254])for(let z=-165;z<-85;z+=20)for(let s of [-1,1])fixtures.push(footprint(x+s*9,z,0,.09,.09))
 for(let i=0;i<8;i++)fixtures.push(footprint(19+i*9,43,0,.34,.23))
 function outside(x,z){
 if(espa.extension?.contains(x,z,0))return false
 if(x< -125||z< -170)return espa.outside(x,z)
 return x>124||z< -69||z>0&&!(x>15&&x<89&&z<44||x> -82&&x< -70&&z<30)
 }
 function obstacle(car,x,z,a){
 let {width,length}=car.userData.bounds
 let q=footprint(x,z,a,width,length)
 if(espa.tram){const t=espa.tram.position,hit=separation(q,footprint(t.x,t.z,0,12.06,1.26));if(hit)return hit}
 for(let other of cars){
 if(!other||car===other)continue
 let p=other.position
 if(Math.abs(p.x-x)>15||Math.abs(p.z-z)>15)continue
 let {width:w,length:l}=other.userData.bounds
 let hit=separation(q,footprint(p.x,p.z,other.rotation.y,w,l))
 if(hit)return hit
 }
 for(const [a,b,w,d] of espa.solids||[]){
 if(!w||Math.abs(x-a)>length+width+w/2||Math.abs(z-b)>length+width+d/2)continue
 const hit=separation(q,footprint(a,b,0,w/2,d/2))
 if(hit)return hit
 }
 for(let f of fixtures){
 if(Math.abs(x-f.x)>length+width+f.w||Math.abs(z-f.z)>length+width+f.l)continue
 let hit=separation(q,f);if(hit)return hit
 }
 for(let u of [-width,width])for(let v of [-length,length,0]){
 let px=x+q.axes[0][0]*u+q.axes[1][0]*v,pz=z+q.axes[0][1]*u+q.axes[1][1]*v
 if(!outside(px,pz))continue
 // Estimate the inward normal even on diagonal roads and rounded ends.
 let nx=0,nz=0
 for(let i=0;i<16;i++){
  const t=i*Math.PI/8,ux=Math.cos(t),uz=Math.sin(t)
  if(!outside(px+ux*.72,pz+uz*.72)){nx+=ux;nz+=uz}
 }
 const length=Math.hypot(nx,nz)
 if(length<.01)return {nx:0,nz:pz<0?1:-1,min:.03,lever:0}
 nx/=length;nz/=length
 const glancing=Math.min(1,8*Math.min(Math.abs(nx*q.axes[0][0]+nz*q.axes[0][1]),Math.abs(nx*q.axes[1][0]+nz*q.axes[1][1])))
 return {nx,nz,min:.03,lever:((pz-z)*nx-(px-x)*nz)*glancing}
 }
 return null
 }
 return function move(car,dx,dz,angle,previous){
 let p=car.position,x=p.x+dx,z=p.z+dz
 let hit=obstacle(car,x,z,angle)
 if(!hit){p.x=x;p.z=z;return true}
 hit.inertia=(car.userData.bounds.width**2+car.userData.bounds.length**2)/3
 const {nx,nz}=hit
 let vn=Math.min(0,dx*nx+dz*nz)
 x=p.x+(dx-vn*nx)*.98;z=p.z+(dz-vn*nz)*.98
 if(!obstacle(car,x,z,previous)){p.x=x;p.z=z}
 return hit
 }
}

// Deform bodywork in local space, preserving tyre geometry and shared source meshes.
function dentBody(car,state){
 if(state.impact<5||!state.contact)return
 const {nx,nz,lever}=state.contact
 const c=Math.cos(state.angle),s=Math.sin(state.angle)
 const x=c*nx-s*nz,z=s*nx+c*nz
 const {width:w,length:l}=car.userData.bounds
 const depth=Math.min(.29,(state.impact-4)*.015)
 const dents=car.userData.dents??=new Map()
 const v=new THREE.Vector3()
 const excluded=new Set(car.userData.wheels.map(w=>w.pivot))
 for(const child of car.children){
 if(excluded.has(child))continue
 child.traverse(mesh=>{
 if(!mesh.isMesh||mesh.material.map&&mesh.material.transparent)return
 if(!dents.has(mesh)){
  const rel=new THREE.Matrix4()
  for(let o=mesh;o!==car;o=o.parent){o.updateMatrix();rel.premultiply(o.matrix)}
  dents.set(mesh,{original:mesh.geometry,rel,back:rel.clone().invert()})
  mesh.geometry=mesh.geometry.clone()
 }
 const {original,rel,back}=dents.get(mesh),geo=mesh.geometry,p=geo.attributes.position
 let modified=false
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(original.attributes.position,i).applyMatrix4(rel)
  if(v.y>1.16||v.y<.03)continue
  const gap=l*Math.abs(z)+w*Math.abs(x)+v.x*x+v.z*z
  const offset=v.z*x-v.x*z-lever
  const falloff=Math.max(0,1-Math.max(gap,0)/.85)*Math.max(0,1-offset*offset/2.5)*Math.min(1,(1.16-v.y)*3)
  if(falloff<=0)continue
  const amt=depth*falloff
  v.x+=x*amt;v.z+=z*amt;v.y+=amt*(.14+.15*Math.sin(v.x*13+v.z*7))
  v.applyMatrix4(back)
  p.setXYZ(i,v.x,v.y,v.z);modified=true
 }
 if(modified){p.needsUpdate=true;geo.computeVertexNormals()}
 })
 }
}
function repairBody(car){
 for(const [mesh,{original}] of car.userData.dents||[]){mesh.geometry.dispose();mesh.geometry=original}
 car.userData.dents?.clear()
}
