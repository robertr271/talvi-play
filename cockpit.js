// Driver-space interior in metres. The eye is fixed at the origin while looking around.
function cockpit(T,camera){
 const root=new T.Group()
 root.visible=false;camera.add(root)
 const mirrorTarget=new T.WebGLRenderTarget(384,96,{type:T.UnsignedByteType})
 const rear=new T.PerspectiveCamera(20,4,.3,260)
 let last=-1,view,mirrorTime=-1
 const themes=[
 ['335i',0xc7a176,0x51362b,'#ff9944',2,0],['458 ITALIA',0xa92b24,0x232226,'#ffcf22',1,1],
 ['GT3 RSR',0xb42727,0x212425,'#ff602b',3,2],['AMG GLS',0xd6c4ac,0x452a24,'#81baff',4,0],
 ['MISSION E',0xd9d9cf,0x303c48,'#56e7fb',5,0],['CARRERA 4S',0x783c30,0x262633,'#f8f6df',3,0],
 ['M3',0x3e516b,0x383c46,'#ff883e',2,0],['R8 LMS',0xbe2933,0x302d30,'#9bff66',6,2],
 ['HELSINKI',0x416987,0x283640,'#addffe',2,0]]
 // Shared canvas for the speed, transmission, rev counter and warning lamps.
 function panel(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const m=new T.MeshBasicMaterial({map:tex});m.color.setScalar(1.7)
  return [c.getContext('2d'),m]
 }
 const [g,instruments]=panel(1024,384),[h,screen]=panel(768,320),[logo,badge]=panel(256,256)
 const glass=new T.MeshBasicMaterial({map:mirrorTarget.texture,side:T.DoubleSide})
 const grain=document.createElement('canvas');grain.width=grain.height=256
 const ctx=grain.getContext('2d'),data=ctx.createImageData(256,256)
 for(let i=0;i<data.data.length;i+=4){const x=138+Math.random()*111;data.data.set([x,x,x,255],i)}
 ctx.putImageData(data,0,0)
 const hide=new T.CanvasTexture(grain);hide.wrapS=hide.wrapT=T.RepeatWrapping;hide.repeat.set(3,3)
 function build(i){
  if(view){
   const geometries=new Set(),mats=new Set()
   root.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);mats.add(o.material)}})
   geometries.forEach(m=>m.dispose())
   mats.forEach(m=>{if(![instruments,badge,screen,glass].includes(m))m.dispose()})
   root.clear()
  }
  const [name,seat,insert,color,style,race]=themes[i],bus=i===8
  const mat=(color,r=.51,m=.08,texture=false)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m,envMapIntensity:.35,...(texture?{map:hide,bumpMap:hide,bumpScale:.001}: {})})
  const leather=mat(0x282b30,.61,0,true),black=mat(0x101218),chrome=mat(0xabb3b9,.23,.78),metal=mat(0x606574,.33,.62)
  const trim=mat(insert,.35,.29,true),stitch=mat(seat,.57,0,true),rubber=mat(0x161919,.63,0,true),glove=mat(race===2?0x373a43:0xb47759,.68,0,true)
  const lit=new T.MeshBasicMaterial({color}),led=new T.MeshBasicMaterial({color:0xff2e13})
  const sphere=new T.SphereGeometry(1,32,20),cube=new T.BoxGeometry()
  function mesh(p,geo,m,x,y,z){
   const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o
  }
  function egg(p,m,x,y,z,w,l,d){const o=mesh(p,sphere,m,x,y,z);o.scale.set(w,l,d);return o}
  function box(p,m,x,y,z,w,l,d,r=0){
   if(!r){const o=mesh(p,cube,m,x,y,z);o.scale.set(w,l,d);return o}
   r=Math.min(w/2.1,l/2.1,d/2.1,r)
   const a=w/2-r,b=l/2-r,s=new T.Shape()
   s.moveTo(-a,b);s.lineTo(a,b);s.lineTo(a,-b);s.lineTo(-a,-b);s.closePath()
   const geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSegments:4,bevelSize:r,bevelThickness:r}).translate(0,0,r-d/2)
   return mesh(p,geo,m,x,y,z)
  }
  function disc(p,m,x,y,z,r,d){
   return mesh(p,new T.CylinderGeometry(r,r,d,48).rotateX(Math.PI/2),m,x,y,z)
  }
  function torus(p,m,x,y,z,r,b){return mesh(p,new T.TorusGeometry(r,b,12,80),m,x,y,z)}
  function face(p,m,x,y,z,w,l){return mesh(p,new T.PlaneGeometry(w,l),m,x,y,z)}
  function join(p,m,a,b,r,r2=r){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),C=A.clone().lerp(B,.5)
   const o=mesh(p,new T.CylinderGeometry(r2,r,A.distanceTo(B),24),m,...C.toArray())
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o
  }
  // Hood, wipers, pillars, doors, roof and seat bolsters.
  const body=mat([0x008556,0xc80e12,0xe7e5df,0x444c57,0xeaecea,0x748e9e,0x2d61b6,0xcacdd3,0x197cbd][i],.24,.49)
  if(!bus){
   egg(root,body,.34,-.474,-1.56,1,.092,.818)
   for(let x of [-.25,.84])egg(root,body,x,-.444,-1.62,.203,.089,.672)
  }
  const top=bus?.55:i===3?.34:.237
  box(root,leather,.34,top,.09,1.84,.086,1.29,.041)
  box(root,rubber,.34,-.98,0,1.94,.17,2.4)
  for(const side of [-1,1]){
   const x=.34+side*.878,y=.34+side*.76
   join(root,leather,[x,-.47,-1.108],[y,top,-.47],.088,.057)
   join(root,black,[x-side*.069,-.43,-1.113],[y-side*.051,top,-.47],.033,.017)
   box(root,leather,x,-.573,0,.138,.62,1.92,.05)
   box(root,trim,x-side*.05,-.36,0,.076,.059,1.77,.028)
   box(root,metal,x-side*.094,-.328,0,.01,.008,1.77)
   box(root,black,x-side*.08,-.447,-.35,.045,.089,.31,.022)
   box(root,chrome,x-side*.109,-.442,-.361,.02,.025,.174,.008)
   egg(root,black,x+side*.11,-.193,-.675,.153,.083,.086)
   egg(root,metal,x+side*.11,-.191,-.63,.127,.065,.052)
   join(root,black,[x,-.29,-.62],[x+side*.1,-.221,-.686],.039)
   const sideView=mesh(root,new T.CircleGeometry(1,48),glass,(x+side*.11)*.846,-.164,-.568)
   sideView.scale.set(-.117,.058,1)
   const uv=sideView.geometry.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*.52+(side>0?0:.48))
   const sx=.34+side*.362
   box(root,stitch,sx,-.714,.01,.538,.167,.554,.073)
   box(root,stitch,sx,-.36,.282,.515,.747,.161,.07).rotation.x=.12
   for(let j of [-1,1]){
    egg(root,leather,sx+j*.206,-.33,.2,.08,.374,.121)
    egg(root,leather,sx+j*.214,-.622,-.021,.067,.099,.31)
    join(root,chrome,[sx+j*.066,-.03,.31],[sx+j*.066,.097,.31],.011)
   }
   box(root,stitch,sx,.112,.31,.263,.21,.156,.06)
   for(let j=0;j<7;j++)box(root,trim,sx,-.51+.067*j,.184,.284,.004,.008)
  }
  box(root,black,.33,.126,-.744,.319,.09,.04,.019)

  face(root,glass,.33,.126,-.722,-.296,.07)
  join(root,rubber,[.33,.16,-.76],[.33,top+.018,-.53],.016)
  for(let x of [-.25,.46])join(root,rubber,[x,-.367,-1.28],[x+.54,-.342,-1.26],.009)
  // Layered dashboard and sculpted binnacle.
  box(root,leather,.33,-.478,-.94,1.86,.449,.539,.103)
  box(root,trim,.33,-.373,-.68,1.76,.116,.067,.031)
  box(root,chrome,.33,-.311,-.67,1.7,.009,.017,.004)
  box(root,metal,.33,-.443,-.676,1.72,.016,.034,.007)
  if(style===4||style===5)box(root,lit,.33,-.442,-.653,1.65,.004,.008)
  box(root,rubber,0,-.262,-.821,.469,.191,.201,.055)
  if(style!==4&&style!==5)egg(root,leather,0,-.215,-.862,.248,.061,.116)
  box(root,black,0,-.254,-.732,.407,.167,.052,.025)
  face(root,instruments,0,-.246,-.699,.307,.115)
  const centre=i===1?.692:.412,sy=i===0||i===6?-.241:i===3?-.232:-.218
  box(root,chrome,centre,sy,-.763,.331,.156,.04,.014)
  box(root,black,centre,sy,-.747,.325,.152,.036,.014)
  face(root,screen,centre,sy,-.719,.302,.126)
  for(let x of [-.336,.326,.471,.966]){
   if([1,3,7].includes(i)){
    disc(root,rubber,x,-.373,-.64,.055,.03)
    torus(root,chrome,x,-.373,-.622,.05,.006)
   }else box(root,black,x,-.373,-.641,.141,.083,.034,.016)
   for(let j=-2;j<=2;j++)box(root,metal,x,-.373+j*.012,-.622,i===1||i===3||i===7?.072:.129,.003,.012)
   box(root,chrome,x,-.373,-.614,.025,.007,.011,.003)
  }
  box(root,rubber,.396,-.489,-.635,.299,.107,.079,.032)
  for(let x of [.292,.5]){
   disc(root,metal,x,-.48,-.581,.032,.049);disc(root,black,x,-.48,-.552,.03,.017)
   torus(root,lit,x,-.48,-.545,.025,.0018)
  }
  for(let j=0;j<5;j++){
   box(root,metal,.347+j*.024,-.48,-.582,.022,.021,.036,.006)
   box(root,lit,.347+j*.024,-.477,-.563,.009,.003,.002)
  }
  box(root,leather,.366,-.704,-.174,.282,.254,.91,.076)
  box(root,metal,.366,-.583,-.264,.19,.031,.545,.015)
  join(root,chrome,[.35,-.599,-.387],[.35,-.452,-.355],.018)
  egg(root,black,.35,-.45,-.352,.04,.054,.044)
  // Wheel rotates about its own shaft. Arms follow the grips in driver space.
  const shaft=new T.Group(),wheel=new T.Group()
  shaft.position.set(0,-.29,-.533);shaft.rotation.x=bus?-.55:-.213;root.add(shaft);shaft.add(wheel)
  const radius=bus?.201:race===2?.153:.171
  join(root,black,[0,-.348,-.742],[0,-.315,-.54],.053)
  torus(wheel,rubber,0,0,0,radius,.0188)
  torus(wheel,trim,0,0,.008,radius-.015,.0021)
  if(race||i===6)box(wheel,lit,0,radius,0,.012,.04,.041,.005)
  for(const s of [-1,1]){
   box(wheel,metal,s*.105,-.018,-.003,.128,.057,.024,.01).rotation.z=s*.16
   box(wheel,black,s*.102,-.012,.013,.077,.046,.026,.012).rotation.z=s*.16
   box(wheel,chrome,s*.13,.043,-.043,.029,.099,.012,.005).rotation.z=-s*.32
   for(let j=-1;j<2;j++)box(wheel,lit,s*(.104+.015*j),-.012,.028,.007,.003,.003)
   egg(wheel,rubber,s*.151,.044,.002,.023,.039,.022)
  }
  box(wheel,metal,0,-.101,0,.056,.133,.029,.012)
  box(wheel,black,0,-.099,.012,.036,.107,.023,.01)
  disc(wheel,chrome,0,0,.026,.079,.021)
  egg(wheel,leather,0,0,.042,.08,.076,.032)
  disc(wheel,chrome,0,0,.073,.03,.006)
  disc(wheel,badge,0,0,.077,.028,.005)
  logo.fillStyle=i===1?'#ffc82b':'#111721';logo.fillRect(0,0,256,256)
  logo.fillStyle=i===1?'#151521':'white';logo.textAlign='center';logo.font='bold italic 55px system-ui'
  logo.fillText(['BMW','458','RSR','AMG','E','911','M3','R8','HSL'][i],128,147)
  if(i===0||i===6)for(let j=0;j<4;j++){
   logo.beginPath();logo.moveTo(128,128);logo.arc(128,128,73,j*Math.PI/2,(j+1)*Math.PI/2);logo.fillStyle=j%2?'#eee':'#218add';logo.fill()
  }
  badge.map.needsUpdate=true
  const lamps=[],arms=[]
  if(race)for(let j=-4;j<=4;j++){
   const y=Math.sqrt(radius*radius-j*j*.000169)
   disc(wheel,black,j*.013,y,.02,.006,.003)
   const bulb=disc(wheel,j>1?led:lit,j*.013,y,.022,.0046,.003)
   lamps.push(bulb)
  }
  for(const s of [-1,1]){
   const hand=new T.Group();wheel.add(hand)
   hand.position.set(s*(radius+.008),.018,.027);hand.rotation.z=-s*.19
   egg(hand,glove,s*.005,0,.013,.038,.06,.031)
   for(let j=0;j<4;j++){
    const y=.035-j*.0195
    egg(hand,glove,s*.014,y,-.012,.018,.012,.034)
    egg(hand,glove,-s*.005,y,-.038,.029,.011,.013)
   }
   egg(hand,glove,-s*.022,.017,.011,.017,.043,.018).rotation.z=s*.59
   const cuff=egg(root,trim,0,0,0,.047,.048,.045)
   const arm=mesh(root,new T.CylinderGeometry(.044,.075,1,32),leather,0,0,0)
   arms.push({hand,arm,cuff,s})
  }
  // Infotainment: a road trace, driving mode and car-specific typography.
  h.fillStyle='#0c1521';h.fillRect(0,0,768,320)
  h.fillStyle=color;h.fillRect(35,51,7,48)
  h.font='600 43px system-ui';h.fillText(name,68,90)
  h.fillStyle='#d2dbe3';h.font='28px system-ui';h.fillText(bus?'KAUPPATORI':race?'TRACK   /   SPORT':'SPORT   /   INDIVIDUAL',41,155)
  h.fillStyle='#8296a6';h.font='24px system-ui';h.fillText('HELSINKI    ·    FI',41,266)
  h.save();h.beginPath();h.rect(421,0,347,320);h.clip();h.translate(605,165);h.rotate(-.27)
  for(let j=-5;j<=5;j++){h.fillStyle='#273644';h.fillRect(j*64,-280,6,550);h.fillRect(-280,j*77,550,6)}
  h.strokeStyle=color;h.lineWidth=7;h.beginPath();h.moveTo(0,200);h.lineTo(0,0);h.lineTo(130,0);h.lineTo(130,-240);h.stroke()
  h.beginPath();h.arc(0,2,14,0,Math.PI*2);h.fillStyle='white';h.fill();h.restore()
  screen.map.needsUpdate=true
  return {arms,wheel,lamps,style,color,name,i,surfaces:[leather,black,chrome,metal,trim,stitch,rubber,glove,body]}
 }

 function gauges(kph,rev,tc){
  const {color,style,i}=view
  const txt=(t,x,y,size,c='#fff')=>{g.fillStyle=c;g.font='600 '+size+'px system-ui';g.textAlign='center';g.fillText(t,x,y)}
  const line=(x,y,r,a,b,c,w)=>{g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  const dial=(x,r,progress,max,main=false)=>{
   const y=188,start=2.36,len=4.7
   line(x,y,r,0,6.29,'#536070',7)
   line(x,y,r*.84,start,start+len,'#202e3a',r*.13)
   line(x,y,r*.84,start,start+len*progress,color,r*.1)
   if(main)line(x,y,r*.95,6.38,7.06,'#ff4321',9)
   for(let j=0;j<=40;j++){
    const a=start+len*j/40
    line(x,y,r*.9,a,a+.014,'white',j%5?7:17)
    if(j%5===0)txt(Math.round(max*j/40),x+Math.cos(a)*r*.69,y+Math.sin(a)*r*.69+9,r*.171)
   }
   const a=start+len*progress
   g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*.81,y+Math.sin(a)*r*.81);g.strokeStyle='#ff5329';g.lineWidth=7;g.stroke()
   txt(main?rev.gear:Math.round(kph),x,y+39,r*.42)
  }
  g.fillStyle='#080d13';g.fillRect(0,0,1024,384)
  if(style===2||style===4){
   dial(202,160,kph/specs[i][0],specs[i][0]);dial(819,160,rev.ratio,rev.limit/1000,true)
  }else if(style===1||style===3){
   dial(512,167,rev.ratio,rev.limit/1000,true)
   if(style===3){dial(210,119,kph/specs[i][0],specs[i][0]);dial(821,119,.75,120)}
  }else{
   for(let j=0;j<32;j++){g.fillStyle=j>rev.ratio*32?'#202934':j>27?'#ff4332':color;g.fillRect(52+j*29,37,23,53)}
  }
  const x=style===3?210:style===1?184:512
  if(style!==3)txt(Math.round(kph),x,197,101)
  txt('km/h',x,254,31,color)
  if(style!==3&&style!==1)txt(rev.gear+'',512,96,47,color)
  if(style===1||style===5||style===6)txt(Math.round(rev.rpm),820,198,54,color)
  txt(tc?'TC ON':'TC OFF',x,319,25,tc?'#78fbc4':'#ffaa53')
  instruments.map.needsUpdate=true
 }
 function update(i,speed,steer,rev,angle,light,tc){
  if(last!==i){view=build(i);last=i}
  root.quaternion.copy(camera.quaternion).invert().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle))
  view.wheel.rotation.z=steer*1.22
  view.lamps.forEach((m,j)=>m.visible=rev.ratio>.55+j*.052)
  root.updateMatrixWorld(true)
  const inv=root.matrixWorld.clone().invert()
  for(const {hand,arm,cuff,s} of view.arms){
   const a=new T.Vector3(s*.23,-.52,-.082),b=new T.Vector3(s*.009,-.028,.037).applyMatrix4(hand.matrixWorld).applyMatrix4(inv)
   cuff.position.copy(b).lerp(a,.08)
   arm.position.copy(a).lerp(b,.5);arm.scale.y=a.distanceTo(b)
   arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
  }
  for(const mat of view.surfaces)mat.envMapIntensity=.04+.31*light
  gauges(speed,rev,tc)
 }
 update.group=root
 update.steering=()=>view.wheel.rotation.z
 update.mirror=(renderer,scene,cam,car)=>{

  if(performance.now()-mirrorTime<90)return
  mirrorTime=performance.now()
  rear.position.copy(cam.position);rear.rotation.set(-.04,car.rotation.y+Math.PI,0,'YXZ')
  const auto=renderer.shadowMap.autoUpdate
  root.visible=false;renderer.shadowMap.autoUpdate=false
  renderer.setRenderTarget(mirrorTarget);renderer.render(scene,rear)
  renderer.shadowMap.autoUpdate=auto;root.visible=true
 }
 return update
}
