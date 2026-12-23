// Coordinates are in the same local metre grid as the existing road loops.
function centre(scene,T,box,street,snow,stone){
 const tick=station(scene,T)
 const districts=[
  [-711,-62,-923,-350,24,'Mannerheimintie'],
  [-923,-350,-562,-350,21,'Kaivokatu'],
  [-562,-350,-562,-62,15,'Mikonkatu'],
  [-708,-350,-708,-62,14,'Keskuskatu'],
  [-802.28,-186,-342,-186,16,'Aleksanterinkatu'],
  [-711,-62,-657,-62,14,'Pohjoisesplanadi'],
  [-342,-186,-342,-518,16,'Fabianinkatu'],
  [-562,-266,-254,-266,15,'Yliopistonkatu'],
  [-342,-388,-260,-388,14,'Kirkkokatu'],
  [-260,-266,-260,-518,12,'Unioninkatu'],
  [-562,-350,-436,-433,17,'Kaisaniemenkatu'],
  [-436,-433,-342,-518,17,'Kaisaniemenkatu'],
  [-342,-518,-260,-518,14,'Metsätalo']]
 const routes=districts.map(([x,z,a,b,width,name])=>{
  let len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len
  function distance(px,pz){
   const t=Math.max(0,Math.min(len,(px-x)*u+(pz-z)*v))
   return Math.hypot(px-x-u*t,pz-z-v*t)}
  return {x,z,a,b,len,u,v,width,name,distance}})
 const pavement=box(-637,-.55,-225,620,1,351,stone)
 const edge=box(-812,-.542,-363,256,1,42,stone)
 const fixtures=[]
 const dummy=new T.Object3D(),details=[]
 function detail(x,y,z,w,h,d,c,rot=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,rot,0);dummy.updateMatrix()
  details.push([dummy.matrix.clone(),new T.Color(c)])}
 const stoneColors=['#beaa8e','#cbc3b4','#b9ac96','#d0b596','#765444','#b2b4b1','#988476','#d8bc8a']
 const campus=box(-426,-.54,-433,366,1,206,stone)
 const gardens=box(-300,-.544,-336,100,1,126,stone)
 let seed=8777
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function sheet(i){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=768;c.height=1024
  function r(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
  r(0,0,768,1024,stoneColors[i])
  for(let y=0;y<1024;y+=i===4?6:34){
   r(0,y,768,1,'#30241c36')
   for(let x=rand()*65;x<768;x+=i===4?19:86)r(x,y,1,i===4?6:34,'#291e161c')}
  for(let j=0;j<32000;j++)r(rand()*768,rand()*1024,1+rand()*2,rand()*3,rand()>.5?'#0000001a':'#ffffff21')
  const rows=i===4?6:5,columns=i===4?7:6
  for(let k=0;k<rows;k++)for(let j=0;j<columns;j++){
   let x=(j+.5)*768/columns,y=43+k*773/rows,w=i===4?74:77,h=i===4?96:110
   r(x-w/2-5,y-5,w+10,h+12,'#30242370')
   r(x-w/2-3,y-3,w+6,h+6,i===4?'#46362c':'#d7cdb5')
   let lit=rand()<.21,grad=g.createLinearGradient(0,y,0,y+h)
   grad.addColorStop(0,lit?'#deac6a':'#647784');grad.addColorStop(1,lit?'#936849':'#19252e')
   r(x-w/2,y,w,h,grad)
   r(x-w/2,y,w,rand()*32,'#080e1850')
   r(x-w/2,y,w,6,'#0e111584')
   const trim=i%2?'#322925':'#bab5a7'
   r(x-1,y,3,h,trim);r(x-w/2,y+h*.32,w,3,trim)
   r(x-w/2-6,y+h,w+12,6,i===4?'#332920':'#ede7d7')
   r(x-w/2-6,y+h+6,w+12,6,'#211d1854')
  }
  r(0,805,768,219,'#201e1c')
  for(let j=0;j<6;j++){
   const x=j*128
   const grad=g.createLinearGradient(0,858,0,1024)
   grad.addColorStop(0,'#1b2c37');grad.addColorStop(.52,'#956f50');grad.addColorStop(1,'#332621')
   r(x+4,855,121,160,grad)
   for(let t=0;t<3;t++){
    for(let b=0;b<8;b++)r(x+8+b*14,908+38*t-rand()*14,8,17,'#e1ae6e69')
    r(x+5,919+38*t,119,4,'#352623')}
   r(x+5,864,115,3,'#ffdea4');r(x+51,855,3,160,'#191a1c')
  }
  g.font='bold 27px Georgia';g.fillStyle='#ffedc8';g.textAlign='center'
  g.fillText(['VALO','ATELJEE','KIRJAT','H O T E L','S T O C K M A N N','CITY','KAHVILA','AAVA'][i],384,841)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness:.7,side:T.DoubleSide})
 }
 const materials=stoneColors.map((_,i)=>sheet(i))
 const walls=materials.map(()=>({position:[],uv:[]}))
 function wall(ax,az,bx,bz,h,k){
  const length=Math.hypot(bx-ax,bz-az),rot=-Math.atan2(bz-az,bx-ax),wall=walls[k],n=Math.max(1,Math.round(length/22))
  wall.position.push(ax,0,az,bx,0,bz,ax,h,az,ax,h,az,bx,0,bz,bx,h,bz)
  wall.uv.push(0,0,n,0,0,1,0,1,n,0,n,1)
  for(let [y,d] of [[.28,.6],[h*.21,.54],[h-.5,.48],[h,.72]]){
   detail((ax+bx)/2,y,(az+bz)/2,length,.22,d,k===4?0x433934:0xc2b59d,rot)}
  const steps=Math.round(length/(k===4?3.2:5.7))
  for(let j=0;j<=steps;j++)detail(ax+(bx-ax)*j/steps,h*.5,az+(bz-az)*j/steps,.36,h,.48,k===4?0x765244:0xa59b8c,rot)
 }
 function block(points,height,style){if(points.reduce((sum,[x,z],i)=>{let [a,b]=points[(i+1)%points.length];return sum+x*b-a*z},0)>0)points.reverse()

  let shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
  const roof=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:0x4b5053,side:T.DoubleSide}))
  roof.rotation.x=-Math.PI/2;roof.position.y=height;roof.castShadow=true;scene.add(roof)
  points.forEach(([x,z],i)=>{
   const [a,b]=points[(i+1)%points.length]
   wall(x,z,a,b,height,style)
  })}
 function rect(x,z,a,b,h,k){block([[x,z],[a,z],[a,b],[x,b]],h,k)}
 // Department store, City blocks, street walls and west side of the boulevard.
 block([[-774,-174],[-719,-174],[-719,-97]],29,4)
 block([[-890,-335],[-720,-335],[-720,-198],[-788,-198]],28,5)
 for(let [a,b] of [[-697,-574],[-550,-372]]){
  let count=a===-697?3:4
  for(let i=0;i<count;i++){
   let left=a+(b-a)*i/count,right=a+(b-a)*(i+1)/count
   if(a===-697)rect(left,-335,right,-198,21+rand()*10,[1,5,6,0][i]);else{rect(left,-345,right,-277,24+rand()*7,[6,3,5,0][i]);rect(left,-255,right,-198,18+rand()*5,[1,5,6,0][i])}
   rect(left,-174,right,-88,18+rand()*9,[7,3,1,2][i])
  }}
 rect(-697,-88,-662,-72,21,3)
 rect(-372,-345,-353,-277,22,6)
 rect(-372,-255,-353,-198,20,1)
 rect(-331,-255,-265,-216,21,2)
 rect(-331,-376,-270,-278,17,7)
 rect(-331,-507,-270,-399,19,1)
 rect(-250,-507,-160,-400,21,3)
 rect(-373,-611,-226,-530,23,2)
 block([[-519,-363],[-353,-363],[-353,-485],[-430,-418]],21,0)
 block([[-550,-372],[-550,-485],[-460,-485],[-460,-432]],26,5)
 block([[-448,-443],[-448,-542],[-366,-542],[-366,-517]],22,1)
 rect(-880,-476,-716,-415,15,2)
 rect(-716,-492,-550,-476,24,1)
 
 rect(-962,-441,-880,-365,26,6)
 for(let i=0;i<6;i++){
  const t=i/6,r=(i+1)/6,x=-727-212*t,z=-51-288*t,a=-727-212*r,b=-51-288*r
  block([[x,z],[a,b],[a-38,b+28],[x-38,z+28]],19+rand()*14,[0,3,1,6,5,2][i])
 }
 // Station and square
 rect(-713,-465,-571,-451,19,7)
 for(let s=0;s<8;s++){
  const x=-697+s*16
  detail(x,10,-450,1.5,20,1.7,0xb7a58d)}
 const yard=box(-635,-.545,-408,154,1,91,stone)
 const pave=scene.getObjectByName('cobbles').material.clone()
 pave.map=pave.map.clone();pave.map.repeat.set(28,20);pave.bumpMap=pave.map
 box(-635,-.505,-407,125,1,83,pave)
 const railZone=box(-801,-.537,-425,170,1,88,stone)
 for(let [i,{position,uv}] of walls.entries()){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  let o=new T.Mesh(g,materials[i]);o.castShadow=o.receiveShadow=true;scene.add(o)}
 for(const [idx,route] of routes.entries()){
  const {x,z,a,b,u,v,width,len}=route,ang=-Math.atan2(v,u)
  let mat=street.clone();mat.map=street.map.clone();mat.map.repeat.set(len/16,width/14);mat.bumpMap=mat.map
  const road=box((x+a)/2,-.051+idx*.001,(z+b)/2,len+width,.12,width,mat)
  road.rotation.y=ang
  function paint(d,l,w,h,c,y=.028){detail(x+u*d-v*l,y,z+v*d+u*l,w,.009,h,c,ang)}
  for(let s of [-1,1]){
   if(idx<2||idx===4){
    for(let j of [-.75,.75]){
     paint(len/2,s*1.78+j,len,.21,0x292d31,.018)
     paint(len/2,s*1.78+j,len,.073,0x9ba2a3,.025)}
   }
   for(let i=14;i<len-3;i+=6){
    const atCross=routes.some(other=>other!==route&&other.distance(x+u*i,z+v*i)<15)
    if(!atCross)paint(i,s*(width*.5-.48),5.8,.1,0xcecec6)
    if(idx<2&&!atCross)paint(i,s*4.2,2,.128,0xe3dec7)
   }
   for(let i=20;i<len-8;i+=27){
    let cx=x+u*i-v*s*(width/2+1.6),cz=z+v*i+u*s*(width/2+1.6)
    if(idx===1&&Math.abs(cx+795)<16||routes.some(other=>other!==route&&other.distance(cx,cz)<14))continue
    fixtures.push([cx,cz,.27,.27])
    detail(cx,3.8,cz,.13,7.6,.13,0x283036)
    detail(cx,.53,cz,.33,1.1,.33,0x2a2d32)
    detail(cx+v*s*.84,7.63,cz-u*s*.84,.12,.12,1.89,0x283036,ang)
    detail(cx+v*s*1.67,7.55,cz-u*s*1.67,.54,.12,1.08,0xffe7ac,ang)
   }}
  if(len>80)for(let end of [17,len-17])for(let i=1;i<width;i++)paint(end,i-width*.5,3.6,.49,0xeadfc9,.038)
 }
 const detailMesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),details.length)
 details.forEach(([m,c],i)=>{detailMesh.setMatrixAt(i,m);detailMesh.setColorAt(i,c)})
 detailMesh.castShadow=detailMesh.receiveShadow=true;scene.add(detailMesh)
 // The same limits apply to walking and to corners of the rotating vehicle.
 function contains(x,z,r){
  if(x> -249||z> -48||x< -940||z< -527)return false
  if(x> -716+r&&x< -554-r&&z> -449+r&&z< -344-r)return true
  if(x> -904+r&&x< -708-r&&z> -376+r&&z< -345-r)return true
  if(z< -376+r&&x< -720)return false
  if(x< -690&&z> -176&&z< -95&&x> -789&&x< -718&&x< -774+.714*(z+174))return routes[0].distance(x,z)<16-r
  return routes.some(q=>q.distance(x,z)<q.width*.5+2-r)
 }
 return {tick,fixtures,contains,routes,
  season(n){for(let o of [edge,pavement,yard,railZone,campus,gardens])o.material=n?stone:snow;pave.emissive.setHex(n?0:0x434956)},
  district(x,z){
   if(x> -712&&x< -556&&z< -363)return 'Rautatientori'
   if(x< -712&&z< -363)return 'Päärautatieasema'
   if(x< -718&&x> -808&&z> -196&&z< -88)return 'Stockmann'
   let nearest=routes[0],distance=Infinity
   for(let q of routes){let d=q.distance(x,z);if(d<distance){distance=d;nearest=q}}
   return nearest.name
  }}
}

