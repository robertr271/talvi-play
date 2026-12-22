// Local longitudinal and lateral velocities in metres per second.
function chassis(){
 let forward=0,side=0,spin=0,steer=0
 return function advance(dt,gas,input,lock,winter,angle,move,depth=0){
 let impact=0
 const n=Math.max(1,Math.ceil(dt*120)),h=dt/n
 for(let j=0;j<n;j++){
 const v=Math.hypot(forward,side),grip=winter?.92:1.28
 steer+=(input-steer)*(1-Math.exp(-11*h))
 let target=steer*Math.tanh(forward/3.6)*(lock?2.45:1.48)/(1+v*.013)
 spin+=(target-spin)*(1-Math.exp(-h*(lock?6:8)))
 const da=spin*h,c=Math.cos(da),s=Math.sin(da)
 angle+=da
 let f=forward*c-side*s
 side=(side*c+forward*s)*Math.exp(-h*(lock?.26:grip*(1.17+2.6*Math.exp(-v*.45)+(!gas&&!input?1:0))))
 side*=Math.exp(-depth*.6*h)
 let power=gas*(gas*f<0?16:10.8)*(lock?.12:1)
 f*=Math.exp(-depth*.38*h)
 f+=h*(power-f*(.06+.006*Math.abs(f)))
 if(lock)side=Math.sign(side)*Math.max(0,Math.abs(side)-h*(Math.abs(f)<3?5:1.6))
 if(lock)f=Math.sign(f)*Math.max(0,Math.abs(f)-h*6.5)
 forward=Math.min(36,Math.max(-10,f))
 const dx=h*(Math.cos(angle)*side-Math.sin(angle)*forward),dz=h*(-Math.sin(angle)*side-Math.cos(angle)*forward)
 const hit=move(dx,dz,angle,angle-da)
 if(hit!==true){
 angle-=da
 const nx=hit.nx,nz=hit.nz
 const vx=dx/h,vz=dz/h,vn=Math.min(0,nx*vx+nz*vz)
 impact=Math.max(impact,-vn)
 const bounce=vn< -2?.16:0,loss=1-Math.min(.28,Math.abs(vn)*.021)
 const tx=(vx-vn*nx)*loss-vn*nx*bounce,tz=(vz-vn*nz)*loss-vn*nz*bounce
 forward=-Math.sin(angle)*tx-Math.cos(angle)*tz
 side=Math.cos(angle)*tx-Math.sin(angle)*tz
 spin*=.23
 }
 }
 return {impact,angle,steer,forward,speed:Math.hypot(forward,side),side,slip:Math.atan2(side,Math.abs(forward)+1),spin}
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
 let m=new T.Mesh(new T.PlaneGeometry(3.35,6.45),new T.MeshBasicMaterial({map,color:0x060811,transparent:true,opacity:.88,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.y=-.012;car.add(m)}
 function draw(dt,car,strength,winter){
 for(let m of dust)if(m.visible){m.position.y+=dt*.62;m.material.opacity-=dt*.34;m.scale.addScalar(dt*1.35);m.visible=m.material.opacity>0}
 if(!car||strength<.1){last=[];return}
 let a=car.rotation.y
 for(let i=0;i<2;i++){
 let p=new T.Vector3(i?-.79:.79,0,1.46).applyAxisAngle(new T.Vector3(0,1,0),a).add(car.position)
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

