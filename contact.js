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
 return {nx,nz,min}
}
function trafficContact(cars,coast,espa){
 const fixtures=[...coast.blocked.rects.map(([x,z,w,d])=>footprint(x,z,0,w/2,d/2)),
 ...espa.trees.map(([x,z])=>footprint(x,z,0,.2,.2))]
 for(let x of [-342,-254])for(let z=-165;z<-85;z+=20)for(let s of [-1,1])fixtures.push(footprint(x+s*9,z,0,.09,.09))
 for(let i=0;i<8;i++)fixtures.push(footprint(19+i*9,43,0,.34,.23))
 function outside(x,z){
 if(x< -125||z< -170)return espa.outside(x,z)
 return x>124||z< -69||z>0&&!(x>15&&x<89&&z<44||x> -82&&x< -70&&z<30)
 }
 function obstacle(car,x,z,a){
 let {width,length}=car.userData.bounds
 let q=footprint(x,z,a,width,length)
 for(let other of cars){
 if(!other||car===other)continue
 let p=other.position
 if(Math.abs(p.x-x)>6||Math.abs(p.z-z)>6)continue
 let {width:w,length:l}=other.userData.bounds
 let hit=separation(q,footprint(p.x,p.z,other.rotation.y,w,l))
 if(hit)return hit
 }
 for(const [a,b,w,d] of espa.solids||[]){
 if(!w||Math.abs(x-a)>4+w/2||Math.abs(z-b)>4+d/2)continue
 const hit=separation(q,footprint(a,b,0,w/2,d/2))
 if(hit)return hit
 }
 for(let f of fixtures){
 if(Math.abs(x-f.x)>4+f.w||Math.abs(z-f.z)>4+f.l)continue
 let hit=separation(q,f);if(hit)return hit
 }
 for(let u of [-width,width])for(let v of [-length,length,0]){
 let px=x+q.axes[0][0]*u+q.axes[1][0]*v,pz=z+q.axes[0][1]*u+q.axes[1][1]*v
 if(!outside(px,pz))continue
 for(let [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]])if(!outside(px+nx*.65,pz+nz*.65))return {nx,nz,min:.03}
 return {nx:0,nz:pz<0?1:-1,min:.03}
 }
 return null
 }
 return function move(car,dx,dz,angle,previous){
 let p=car.position,x=p.x+dx,z=p.z+dz
 let hit=obstacle(car,x,z,angle)
 if(!hit){p.x=x;p.z=z;return true}
 const {nx,nz}=hit
 let vn=Math.min(0,dx*nx+dz*nz)
 x=p.x+(dx-vn*nx)*.91;z=p.z+(dz-vn*nz)*.91
 if(!obstacle(car,x,z,previous)){p.x=x;p.z=z}
 return hit
 }
}
