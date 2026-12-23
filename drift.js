// Local longitudinal and lateral velocities in metres per second.
function chassis(){
 let forward=0,side=0,spin=0,steer=0,recovery=0
 return function advance(dt,gas,input,lock,winter,angle,move,depth=0,limit=250,tc=false,accel=8.5){
 let impact=0,contact=null
 const n=Math.max(1,Math.ceil(dt*Math.max(120,Math.abs(forward)*4))),h=dt/n
 for(let j=0;j<n;j++){
 const v=Math.hypot(forward,side),grip=(winter?.92:1.28)*(tc?2.45:1)
 steer+=(input-steer)*(1-Math.exp(-11*h))
 let target=steer*Math.tanh(forward/3.6)*(lock?2.45:tc?1.12:1.48)/(1+v*.013+Math.max(0,v-27)**2*.00074)
 recovery=Math.max(0,recovery-h)
 spin+=(target-spin)*(1-Math.exp(-h*(recovery>0?2.45:lock?6:8)))
 const da=spin*h,c=Math.cos(da),s=Math.sin(da)
 angle+=da
 let f=forward*c-side*s
 side=(side*c+forward*s)*Math.exp(-h*(lock?.26:grip*(1.17+2.6*Math.exp(-v*.45)+(!gas&&!input?1:0))))
 side*=Math.exp(-depth*.6*h)
 const max=limit/3.6,ratio=Math.min(1,Math.abs(f)/max)
 const cut=tc&&gas*f>=0?Math.min(.62,Math.abs(side)*.09+Math.abs(steer)*.08):0
 let power=gas*(gas*f<0?(winter?7.3:10.4):accel*(1-.64*ratio)*(1-cut))*(lock?.12:1)
  // Only the engine is speed-limited. Never clip a collision impulse to reverse gear speed.
 if(power<0&&f<0)power*=Math.min(1,Math.max(0,10+f))
 if(power>0&&f>=max)power=0
 f*=Math.exp(-depth*.38*h)
 f+=h*(power*(recovery>0?.16:1)-Math.sign(f)*accel*.345*ratio*ratio)
 if(!gas||recovery>0)f=Math.sign(f)*Math.max(0,Math.abs(f)-h*(recovery>0?2.45:.7))
 if(lock)side=Math.sign(side)*Math.max(0,Math.abs(side)-h*(Math.abs(f)<3?5:1.6))
 if(lock)f=Math.sign(f)*Math.max(0,Math.abs(f)-h*6.5)
 forward=f
 const dx=h*(Math.cos(angle)*side-Math.sin(angle)*forward),dz=h*(-Math.sin(angle)*side-Math.cos(angle)*forward)
 const hit=move(dx,dz,angle,angle-da)
 if(hit!==true){
 angle-=da
 const {nx,nz,lever=0,inertia=2.2}=hit
 const vx=dx/h,vz=dz/h
 const approach=Math.max(0,-(nx*vx+nz*vz+lever*spin))
 if(approach>impact){impact=approach;contact=hit}
 const restitution=approach>2?(.155+.085*Math.min(1,approach/17))/(1+.0115*Math.max(0,approach-25)):0
 const impulse=(1+restitution)*approach/(1+lever*lever/inertia)
 // Side friction removes a bounded amount of speed, leaving a glancing hit free to slide.
 const along=vx*nz-vz*nx
 const friction=Math.sign(along)*Math.min(Math.abs(along),impulse*.17)
 const tx=vx+impulse*nx-friction*nz,tz=vz+impulse*nz+friction*nx
 forward=-Math.sin(angle)*tx-Math.cos(angle)*tz
 side=Math.cos(angle)*tx-Math.sin(angle)*tz
 spin=Math.max(-4.1,Math.min(4.1,spin+impulse*lever/inertia))
 if(approach>3)recovery=Math.max(recovery,Math.min(.52,approach*.028))
 if(approach<.1)spin*=.86
 }
 }
 return {impact,contact,angle,steer,forward,speed:Math.hypot(forward,side),side,slip:Math.atan2(side,Math.abs(forward)+1),spin}
 }
}
function tireFX(T,scene){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.52,'#ffffffaa');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 let map=new T.CanvasTexture(canvas)
 let tracks=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.46,color:0x242931,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),1200)
 tracks.count=0;tracks.frustumCulled=false;scene.add(tracks)
 let dust=Array.from({length:42},()=>{let m=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,transparent:true}));scene.add(m);m.visible=false;return m})
 let cursor=0,k=0,last=[],dummy=new T.Object3D()
 function contact(car){
 let m=new T.Mesh(new T.PlaneGeometry(car.userData.bounds.width*3.5,car.userData.bounds.length*2.83),new T.MeshBasicMaterial({map,color:0x060811,transparent:true,opacity:.88,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.y=-.012;car.add(m)}
 function draw(dt,car,strength,winter){
 for(let m of dust)if(m.visible){m.position.y+=dt*.62;m.material.opacity-=dt*.34;m.scale.addScalar(dt*1.35);m.visible=m.material.opacity>0}
 if(!car||strength<.1){last=[];return}
 let a=car.rotation.y
 for(let i=0;i<2;i++){
 let p=new T.Vector3(i?-.79:.79,0,car.userData.wheels[1].pivot.position.z).applyAxisAngle(new T.Vector3(0,1,0),a).add(car.position)
 p.y=.022
 let old=last[i],len=old?p.distanceTo(old):0
 if(old&&len<.1)continue
 if(len&&len<2.6){
 dummy.position.copy(old).lerp(p,.5);dummy.rotation.y=Math.atan2(p.x-old.x,p.z-old.z);dummy.scale.set(.24,1,len+.014);dummy.updateMatrix()
 tracks.setMatrixAt(cursor++%1200,dummy.matrix);tracks.count=Math.min(cursor,1200);tracks.instanceMatrix.needsUpdate=true
 let m=dust[k++%dust.length];m.position.copy(p);m.position.y=.23;m.material.opacity=.24*strength;m.material.color.setHex(winter?0xebf6ff:0xadaaa8);m.scale.setScalar(.68);m.visible=true}
 last[i]=p
 }}
 return {draw,contact,clear(){last=[];cursor=tracks.count=0}}
}
