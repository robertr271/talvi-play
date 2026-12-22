function powder(T,scene){
const count=1350,xyz=new Float32Array(count*3),velocity=new Float32Array(count*3),life=new Float32Array(count)
xyz.fill(-1000)
const g=new T.BufferGeometry(),a=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
g.setAttribute('position',a)
const flakes=new T.Points(g,new T.PointsMaterial({color:0xf1f7ff,size:.039,transparent:true,opacity:.87,depthWrite:false}))
flakes.frustumCulled=false;scene.add(flakes)
let cursor=0
return function(dt,car,speed,depth){
 for(let i=0;i<count;i++)if(life[i]>0){
 let j=i*3;life[i]-=dt;velocity[j+1]-=9.81*dt
 for(let k=j;k<j+3;k++)xyz[k]+=velocity[k]*dt
 if(life[i]<=0||xyz[j+1]<0){xyz[j+1]=-1000;life[i]=0}}
 if(car&&speed>1&&depth>0){
 let c=Math.cos(car.rotation.y),s=Math.sin(car.rotation.y)
 for(let i=0;i<Math.min(95,dt*speed*depth*165);i++){
 let slot=cursor++%count,j=slot*3,side=Math.random()<.5?-1:1,lateral=side*(.7+Math.random()*.22),z=Math.random()<.5?1.47:-1.47
 let out=side*Math.random()*3.8,back=Math.random()*speed*.48
 xyz[j]=car.position.x+c*lateral+s*z;xyz[j+1]=.19;xyz[j+2]=car.position.z-s*lateral+c*z
 velocity[j]=out*c+back*s;velocity[j+1]=Math.random()*(1.9+depth*3.1);velocity[j+2]=-out*s+back*c
 life[slot]=.32+Math.random()*.65}}
 a.needsUpdate=true
}}

