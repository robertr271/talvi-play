function parkLife(T,scene,box){
 const tram=new T.Group(),winter=new T.Group(),solids=[],batches=new Map()
 scene.add(tram,winter)
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,12),wheel=new T.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2)
 const steel=new T.MeshStandardMaterial({roughness:.31,metalness:.64}),mat=new T.MeshStandardMaterial(),light=new T.MeshBasicMaterial({toneMapped:false})
 const dark=0x23282d,trim=0xb6b8ae,green=0x006144,cream=0xf5dfaa,glass=0x193138,bronze=0x36554d
 function put(parent,x,y,z,w,h,d,c,shape=cube,m=mat,angle=0,tilt=0){
  const key=[parent.id,shape.id,m.id].join('.')
  if(!batches.has(key))batches.set(key,{parent,shape,m,items:[]})
  const obj=new T.Object3D()
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(tilt,0,angle);obj.updateMatrix()
  batches.get(key).items.push([obj.matrix,new T.Color(c)])
 }
 function label(parent,text,x,y,z,w,h,angle,fg,bg){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144
  const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,144)
  ctx.font='bold 98px sans-serif';ctx.fillStyle=fg;ctx.textAlign='center';ctx.fillText(text,384,107,715)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  obj.position.set(x,y,z);obj.rotation.y=angle;parent.add(obj)
 }
 const car=(...args)=>put(tram,...args)
 for(let x of [-7.95,0,7.95]){
  car(x,.55,0,7.49,.68,2.32,green)
  car(x,1.98,0,7.49,2.2,2.34,cream)
  car(x,3.08,0,7.52,.17,2.38,green)
  car(x,3.27,0,5.5,.28,1.98,0x596262)
  for(let i=-8;i<=8;i++)car(x+i*.3,3.29,0,.056,.29,2,dark)
  for(let s of [-1,1]){
   car(x,1.12,s*1.17,7.49,.47,.055,green)
   car(x,.91,s*1.18,7.49,.046,.054,cream)
   car(x,2.05,s*1.17,7.49,1.27,.048,dark)
   for(let j=-2;j<=2;j++){
    const a=x+j*1.46,door=j===(x===0?0:Math.sign(x))
    if(door){
     car(a,1.46,s*1.21,1.43,2.48,.04,dark)
     for(let q of [-1,1]){
      car(a+.35*q,1.62,s*1.24,.62,1.89,.025,glass)
      car(a+.35*q,.47,s*1.24,.62,.35,.025,green)
     }
     car(a,.235,s*1.23,1.41,.054,.045,0xffcb43)
    }else{
     car(a,2.06,s*1.202,1.37,1.11,.02,glass)
     car(a,2.495,s*1.214,1.33,.047,.012,0x8c9995,cube,steel)
     car(a,2.37,s*1.216,1.39,.034,.01,dark)
    }
   }
   for(let q of [-1,1])car(x+q*2.08,.365,s*.51,.64,.64,.19,0x454947,wheel,steel)
  }
 }
 for(let s of [-1,1]){
  for(let j=-4;j<=4;j++)car(s*3.975+j*.055,1.66,0,.049,2.84,j%2?2.16:2.28,j%2?dark:0x56595a)
  car(s*11.74,1.9,0,.23,2.29,2.28,cream)
  car(s*11.88,2.08,0,.05,1.31,2.12,glass,cube,mat,-s*.098)
  car(s*11.79,.768,0,.38,1.01,2.36,green)
  car(s*11.98,.49,0,.095,.17,2.29,dark)
  for(let k of [-1,1]){
   car(s*11.98,.88,k*.8,.08,.28,.49,dark)
   car(s*12.03,.88,k*.8,.044,.14,.395,0xfff3cd,cube,light)
   car(s*11.979,1.97,k*.32,.042,.86,.036,dark,cube,mat,-s*.098,.34)
  }
  label(tram,'E   ESPLANADI',11.94*s,2.894,0,1.92,.309,s*Math.PI/2,'#ffb74c','#171913')
  label(tram,'HELSINKI     421',0,2.88,s*1.177,1.75,.28,s===1?0:Math.PI,'#154735','#f5dfaa')
  car(.735,3.96,s*.36,1.94,.054,.057,dark,cube,steel,.6)
  car(.735,5.035,s*.36,1.94,.054,.057,dark,cube,steel,-.6)
 }
 car(0,5.59,0,.16,.062,1.74,dark)
 for(let s of [-1,1]){
  const z=-58.5+s*.51
  put(scene,-394,.03,z,492,.019,.19,0x302f2e)
  put(scene,-394,.046,z+s*.038,492,.02,.075,trim,cube,steel)
 }
 put(scene,-394,5.625,-58.5,492,.026,.026,dark)
 put(scene,-394,6.21,-58.5,492,.022,.022,dark)
 for(let x=-627;x<-156;x+=6){
  put(scene,x,5.918,-58.5,.012,.59,.012,dark)
  if((x+627)%30||[-471,-344,-145,-254].some(a=>Math.abs(a-x)<11))continue
  solids.push([x,-53,.22,.22])
  put(scene,x,3.27,-53,.15,6.54,.15,dark)
  put(scene,x,.47,-53,.3,.94,.3,dark)
  put(scene,x,6.23,-56,.084,.085,6,dark)
  put(scene,x,5.62,-54.39,.071,.071,3.04,dark,cube,mat,0,.39)
 }
 // Bronze figure, red granite plinth and the allegorical figure at its foot.
 const sculpt=(x,y,z,...args)=>put(scene,x-401,y,z-25,...args)
 solids.push([-401,-25,4.4,4.4])
 for(let i=0;i<4;i++)sculpt(0,.095+.19*i,0,4.4-i*.64,.19,4.4-i*.64,0x807777)
 sculpt(0,2,0,1.88,2.54,1.74,0x815b52)
 for(let y of [.84,1.05,3.22,3.4])sculpt(0,y,0,2.16,.16,2.03,0x654942)
 function figure(y,z,k,lady){
  const cast=(a,b,c,w,h,d,r=0)=>sculpt(a*k,y+b*k,z+c*k,w*k,h*k,d*k,bronze,ball,steel,r)
  for(let s of [-1,1]){
   cast(.2*s,.56,.05,.33,1.28,.37,-.07*s)
   cast(.21*s,.1,.152,.35,.22,.54)
   cast(.49*s,1.69,0,.29,.88,.36,s*.17)
   cast(.5*s,1.29,.17,.24,.63,.3,-s*.35)
   cast(.394*s,1.04,.23,.184,.314,.184)
   cast(.316*s,1.18,-.21,.49,1.94,.53,-s*.14)
  }
  cast(0,1.56,0,1.01,1.31,.69)
  cast(0,2.26,0,.346,.46,.39)
  cast(0,2.575,.04,.526,.71,.504)
  cast(0,2.739,-.044,.601,.456,.552)
  cast(0,2.564,.292,.082,.164,.122)
  if(lady)cast(0,.789,0,.989,1.685,.84)
  else sculpt(-.39,y+1.12,z+.351,.57,.359,.099,bronze)
 }
 figure(3.47,0,1,false);figure(.601,1.26,.738,true)
 label(scene,'RUNEBERG',-401,2.93,-24.12,1.53,.29,0,'#deb575','#60443e')
 for(let z of [-47,-34,-16,-3])for(let x=-627;x<-156;x+=12){
  if([-642,-471,-344,-145].some(a=>Math.abs(a-x)<11))continue
  for(let j=0;j<46;j++){
   const a=j*.91
   put(winter,x+.316*Math.cos(a),.5+j*.084,z+.316*Math.sin(a),.066,.066,.066,0xffcb76,cube,light)
  }
 }
 // Paired timber benches and lanterns on the central promenade.
 for(let x=-615;x<-162;x+=24){
  if([-642,-471,-401,-344,-145].some(a=>Math.abs(a-x)<14))continue
  for(let side of [-1,1]){
   const z=-25+side*5.35
   const post=x+3
   solids.push([post,z,.25,.25],[x,z,2.1,.69])
   put(scene,post,1.94,z,.104,3.88,.104,dark)
   put(scene,post,.38,z,.233,.76,.233,dark)
   put(scene,post,3.95,z,.46,.15,.46,dark)
   put(scene,post,4.31,z,.345,.581,.345,0xffcb76,ball,light)
   put(scene,post,4.61,z,.51,.12,.51,dark)
   put(scene,post,4.68,z,.28,.099,.28,dark)
   for(let j of [-1,1]){
    put(scene,x+j*.814,.28,z,.079,.56,.52,dark)
    put(scene,x+j*.814,.671,z+side*.278,.063,.76,.07,dark)
   }
   for(let j=-2;j<3;j++)put(scene,x,.52,z+.119*j,2.11,.064,.106,0x854d2c)
   for(let j=0;j<3;j++)put(scene,x,.676+.134*j,z+side*.273,2.11,.122,.057,0x854d2c)
   put(winter,x,.568,z,2.136,.055,.608,0xe3ecf7)
  }
 }
 for(const {parent,shape,m,items} of batches.values()){
  const group=new T.InstancedMesh(shape,m,items.length)
  items.forEach(([matrix,color],i)=>{group.setMatrixAt(i,matrix);group.setColorAt(i,color)})
  group.receiveShadow=group.castShadow=m!==light;parent.add(group)
 }
 let phase=Math.acos(152/225)
 tram.position.set(-242,0,-58.5)
 return {tram,solids,season(n){winter.visible=n===0},tick(dt,daylight=1,blocked){
  if(!blocked?.(-394+225*Math.cos(phase+dt*.044),-58.5))phase+=dt*.044
  tram.position.x=-394+225*Math.cos(phase)
  light.color.setScalar(3.8-2.1*daylight)
 }}
}
