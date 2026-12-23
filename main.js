const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.085,700),renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement
document.body.append(canvas)
scene.add(camera)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const rt=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,samples:0})
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const uniforms={wet:{value:true},depthTex:{value:rt.depthTexture},eyeToWorld:{value:camera.matrixWorld},invProj:{value:camera.projectionMatrixInverse},proj:{value:camera.projectionMatrix},frame:{value:rt.texture},gain:{value:.82},time:{value:0}}
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 v;uniform sampler2D frame;uniform float gain,time;
uniform bool wet;uniform float light;uniform sampler2D depthTex;
uniform mat4 eyeToWorld,invProj,proj;
vec3 cameraPoint(vec2 q){
 vec4 h=invProj*vec4(2.*q-1.,2.*texture2D(depthTex,q).r-1.,1.);
 return h.xyz/h.w;
}
float hash(vec2 x){return fract(sin(dot(mod(x,1024.),vec2(12.9898,78.233)))*43758.54);}
float noise(vec2 x){
 vec2 a=floor(x),b=smoothstep(vec2(0.),vec2(1.),fract(x));
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
void main(){
vec2 p=v-.5;float r=dot(p,p);vec2 uv=.5+p*(.97+.058*r);
vec3 c=texture2D(frame,uv).rgb;
vec3 eye=cameraPoint(uv);
vec3 world=(eyeToWorld*vec4(eye,1.)).xyz;
if(wet&&abs(world.y)<.025&&((world.x< -247.&&world.z< -58.&&world.y>.003)||(abs(world.x+186.)<76.&&abs(world.z+226.)<48.&&(abs(world.z+226.)>32.||abs(world.x+186.)>60.))||(world.z< -62.&&world.z> -194.&&(abs(world.x+342.)<7.9||abs(world.x+254.)<7.9||abs(world.z+186.)<7.9&&abs(world.x+298.)<44.))||(world.y>.004&&world.z>19.)||abs(world.z+62.)<6.95||(world.x< -125.&&abs(world.z-10.)<6.95))&&eye.z>-66.){
 vec3 n=vec3(eyeToWorld[0].y,eyeToWorld[1].y,eyeToWorld[2].y);
 vec3 ray=reflect(normalize(eye),n);
 float patchiness=noise(world.xz*1.6)*.57+noise(world.xz*.52)*.43;
 float sheen=smoothstep(.22,.75,patchiness)*.49+.15;
 float fresnel=pow(1.-abs(dot(normalize(eye),n)),3.);
 vec3 reflected=vec3(.39,.46,.54)*(.06+.94*light);
 float distanceRay=.2;
 for(int k=0;k<23;k++){
 distanceRay=distanceRay*1.19+.13;
 vec3 hit=eye+ray*distanceRay;
 vec4 q=proj*vec4(hit,1.);
 vec2 screen=q.xy/q.w*.5+.5;
 if(any(greaterThan(abs(screen-.5),vec2(.499))))break;
 screen.y+=(noise(world.xz*19.)-.5)*.009;
 float difference=cameraPoint(screen).z-hit.z;
 if(difference>.08+distanceRay*.017&&difference<.36+distanceRay*.34){
 reflected=texture2D(frame,screen).rgb;break;}
 }
 c=mix(c*.79,reflected,clamp(sheen*(.24+fresnel)*(1.-smoothstep(25.,57.,-eye.z)),0.,.74));
}
for(int i=1;i<=12;i++){float f=float(i);vec2 q=vec2(cos(f*2.4)*.56,sin(f*2.4))*f*.002;
c+=clamp(texture2D(frame,uv+q).rgb-1.,0.,6.)*.002;}
c*=gain*(1.-r*.82);
c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
gl_FragColor=vec4(pow(c,vec3(.4545))+.012*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+time)*43758.54)-.5),1.);}` })))
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1600/innerWidth));renderer.setSize(innerWidth,innerHeight);rt.setSize(canvas.width,canvas.height)}
onresize()
scene.background=new T.Color(0xffdfbe)
scene.fog=new T.FogExp2(0xc8d3df,.007)
const daylight=uniforms.light={value:1}
const sky=new T.Mesh(new T.SphereGeometry(480,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',uniforms:{clock:uniforms.time,light:daylight},fragmentShader:`varying vec3 d;
uniform float clock,light;
float seed(vec2 x){return fract(sin(dot(mod(x,1024.),vec2(12.9898,78.233)))*43758.54);}
float clouds(vec2 p){
 vec2 a=floor(p),b=smoothstep(vec2(0.),vec2(1.),fract(p));
 return mix(mix(seed(a),seed(a+vec2(1,0)),b.x),mix(seed(a+vec2(0,1)),seed(a+1.),b.x),b.y);
}
void main(){vec3 v=normalize(d);float l=max(dot(v,normalize(vec3(-1.,.46,.60))),0.);gl_FragColor=vec4(mix(vec3(1.18,1.21,1.31),vec3(.09,.24,.48),smoothstep(.0,.56,v.y))+vec3(1.,.52,.17)*(pow(l,38.)*2.+pow(l,2400.)*15.),1.);
 if(v.y>.015){
 vec2 p=v.xz*1.35/(v.y+.04)+clock*.005;
 float haze=.52*clouds(p)+.26*clouds(p*2.15)+.15*clouds(p*4.9)+.07*clouds(p*11.);
 vec3 col=mix(vec3(1.48,1.4,1.32),vec3(.39,.46,.54),smoothstep(.42,.9,haze));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,col+vec3(1.,.75,.4)*pow(l,32.),smoothstep(.29,.72,haze)*smoothstep(.02,.2,v.y)*.87);
 }
 vec3 dark=mix(vec3(.032,.050,.094),vec3(.002,.006,.02),smoothstep(.0,.68,v.y));
 dark+=.66*step(.9988,seed(floor(v.xz*410.)))*smoothstep(.2,.48,v.y);
 gl_FragColor.rgb=mix(dark,gl_FragColor.rgb,light)+vec3(1.,.34,.1)*pow(l,8.)*light*(1.-light)*3.;
 }`}))
scene.add(sky)
const env=new T.Scene();env.add(sky.clone());scene.environment=new T.PMREMGenerator(renderer).fromScene(env).texture
const sun=new T.DirectionalLight(0xffbc78,5),ambient=new T.HemisphereLight(0xc3daff,0xd1a588,.38)
scene.add(sun,sun.target,ambient);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:.2,far:170})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00015
function box(x,y,z,w,h,d,c){
let m=c.isMaterial?c:new T.MeshStandardMaterial({color:c})
let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
const coast=quay(T,scene,box),jet=coast.jet,dash=cockpit(T,camera),cars=[]
let avatar=person(T)
walker(T).then(man=>{scene.remove(avatar.root);avatar=man;scene.add(man.root);lights.collect(man.root)}).catch(console.error)
scene.add(avatar.root)
const espa=esplanadi(T,scene,box),spray=powder(T,scene)
const port=terminals(T,scene,box),life=parkLife(T,scene,box)
espa.extension=port;espa.tram=life.tram;espa.solids.push(...life.solids,...port.solids)
const lights=cycleLights(T,scene)
function instructions(minimal){
 document.body.classList.toggle('minimal',minimal)
 meter.setAttribute('aria-pressed',String(minimal))
 meter.setAttribute('aria-label',minimal?'Näytä kaikki tiedot':'Näytä vain nopeus')
 guide.blur();meter.blur()
}
function toggleHUD(){instructions(!document.body.classList.contains('minimal'))}
guide.onclick=meter.onclick=toggleHUD
canvas.ondblclick=()=>{if(!ride)instructions(false)}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)instructions(false)})
const atlas=cityAtlas(espa.west.routes,port)
document.getElementById('mapButton').onclick=e=>{e.currentTarget.blur();atlas.toggle()}
const resolveMove=trafficContact(cars,coast,espa)
let shock=0,rollBody=0,nose=0,lastCrash=-1
const probe=new T.WebGLCubeRenderTarget(128,{type:rt.texture.type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const reflect=new T.CubeCamera(.2,410,probe)
reflect.position.set(0,2,-46)
sun.position.set(-70,32,0);sun.target.position.set(0,0,-46)
reflect.update(renderer,scene)
scene.environment=probe.texture
jet.rotation.y=Math.PI;jet.rotation.order='YXZ'
const names=['BMW 335i','Ferrari 458 Italia','Porsche GT3 RSR','Mercedes AMG GLS','Porsche Mission E','Porsche 911 Carrera 4S','BMW M3 E46','Audi R8 LMS','Kaupunkibussi']
let tc=false,shift,rev
traction.onclick=()=>{tc=!tc;traction.textContent='Luistonesto '+(tc?'päällä':'pois')+' · C';traction.setAttribute('aria-pressed',String(tc));traction.blur()}
const keys=new Set(),pos=new T.Vector3(),clamp=T.MathUtils.clamp
const fx=tireFX(T,scene)
let drive,lag=0,ride,yaw,pitch,speed,turn,step=0,first=false,month=0
let lastCar=null
function returnHome(car){
 repairBody(car);car.position.copy(car.userData.home)
 car.rotation.set(0,car.userData.homeAngle,0)
 car.visible=true
 car.userData.brakes(false)
 for(const w of car.userData.wheels){w.pivot.rotation.set(0,0,0);w.wheel.rotation.x=0}
}
function enter(o){
if(o===jet&&!month)return
if(o&&lastCar&&lastCar!==o){returnHome(lastCar);lastCar=null}
if(o&&o!==jet)lastCar=o
if(ride){ride.visible=true;ride.userData.brakes?.(false)}
rollBody=nose=shock=0;drive=chassis();lag=0;ride=o;street.hidden=!ride||ride===jet;speed=turn=yaw=0;pitch=-.045;first=false
if(!o){pos.set(-2,0,-41);lag=0}
traction.hidden=street.hidden
rev=null
if(!street.hidden)shift=transmission(o.userData.index)
garage.value=''
}
function park(o,i){
o.traverse(m=>{if(m.material?.metalness>.45){m.material.envMap=probe.texture;m.material.envMapIntensity=1.1}})
let size=new T.Box3().setFromObject(o).getSize(new T.Vector3())
o.userData.index=i
o.userData.bounds=i===8?{width:1.32,length:6}:{width:clamp(size.x*.46,.85,1.08),length:clamp(size.z*.49,2,2.58)}
const lamps=[]
 o.traverse(m=>{
 let mat=m.material
 if(mat&&(mat.emissive?.getHex()===0x730313||mat.color?.getHex()===0xe32538)){
 m.material=mat.clone();lamps.push(m.material)
 }})
 o.userData.brakes=on=>{for(let m of lamps)if(m.emissive)m.emissiveIntensity=on?6:.42;else m.color.setRGB(on?3:.58,on?.045:.012,.025)}
 fx.contact(o);cars[i]=o;lights.collect(o)
 if(i===8)o.position.set(28,.04,-46)
 else o.position.set(-5+i*4.4-(i>=6?35.2:0),.04,-48)
 o.userData.homeAngle=o.rotation.y
 o.userData.home=o.position.clone();o.userData.label=names[i];scene.add(o)
garage.options[i+1].disabled=false}
names.forEach((s,i)=>{garage.add(new Option((i+1)%10+'   '+s,i));garage.options[i+1].disabled=true})
names.forEach(async(name,i)=>{
 try{park(await imported(T,i),i)}catch(e){console.error(e);garage.options[i+1].text=name+' (latausvirhe)'}
})
enter(null)
function climate(){
fx.clear();month=season.selectedIndex
if(ride===jet&&!month)enter(null)
sail.hidden=!month;coast.season(month);espa.season(month);port.season(month);life.season(month)
ambient.intensity=[.94,.8,.7,.62][month];sun.intensity=[3,4,5,3.8][month]
sun.color.setHex([0xffdebc,0xffedce,0xffdeb1,0xffb574][month])
scene.fog.density=[.0067,.006,.004,.007][month]
season.blur()}
season.onchange=climate;climate()
garage.onchange=()=>{if(garage.value!=='')enter(cars[+garage.value]);garage.blur()}
sail.onclick=()=>{enter(jet);sail.blur()}
canvas.onclick=()=>canvas.requestPointerLock()
onmousemove=e=>{if(document.pointerLockElement){yaw-=e.movementX*.002;pitch=clamp(pitch-e.movementY*.002,-1.15,.85)}}
onblur=()=>keys.clear()
onkeyup=e=>keys.delete(e.code)
street.onclick=()=>{street.blur();window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyT',key:'t'}));keys.delete('KeyT')}
onkeydown=e=>{
if(e.code==='KeyP'&&!e.repeat&&e.target.tagName!=='SELECT'){e.preventDefault();atlas.toggle();return}
if(atlas.open)return
if(e.target.tagName==='SELECT'||e.target.tagName==='BUTTON'&&e.code==='Space')return
if(e.code==='Space')e.preventDefault();keys.add(e.code);if(e.repeat)return
let k=e.key.toLowerCase(),i=(+k+9)%10
if(/^\d$/.test(k)&&cars[i])enter(cars[i])
if(k==='c')traction.click()
if(k==='o'||k==='l'){
 const o=ride&&ride!==jet?ride:cars[0]
 if(!o)return
 const [x,z,a]=port.stops[k==='l'?1:0]
 enter(o);o.position.set(x,.04,z);o.rotation.y=a;fx.clear()
}
if((!ride||ride===jet)&&!cars[0]&&'kbnet'.includes(k))return
if(k==='j'&&month)enter(jet)
if(k==='k'){
 const o=ride&&ride!==jet?ride:cars[0]
 for(let x=-795;x>=-840;x-=7)if(!cars.some(c=>c!==o&&Math.hypot(c.position.x-x,c.position.z+342)<5)){
 enter(o);o.position.set(x,.04,-342);o.rotation.y=-.31;pitch=.56;fx.clear();break}}
if(k==='b'){
 const o=ride&&ride!==jet?ride:cars[0]
 for(let x=-197;x>=-239;x-=7)if(!cars.some(c=>c!==o&&Math.hypot(c.position.x-x,c.position.z+186)<5)){
 enter(o);o.position.set(x,.04,-186);o.rotation.y=0;pitch=.425;fx.clear();break}}
if(k==='n'){
 const o=ride&&ride!==jet?ride:cars[0]
 for(let z=-87;z>-165;z-=9)if(!cars.some(c=>c!==o&&Math.hypot(c.position.x+342,c.position.z-z)<5)){
 enter(o);o.position.set(-342,.04,z);o.rotation.y=0;fx.clear();break}}
if(k==='e'){
 let o=ride&&ride!==jet?ride:cars[0]
 for(let x=-172;x>-220;x-=8){
 if(cars.some(c=>c!==o&&Math.hypot(c.position.x-x,c.position.z+62)<5))continue
 enter(o);o.position.set(x,.04,-64);o.rotation.y=Math.PI/2;fx.clear();break}}
if(k==='t'){
 let vehicle=ride&&ride!==jet?ride:cars[0]
 for(let x=-30;x<85;x+=9){
 if(cars.some(c=>c!==vehicle&&Math.hypot(c.position.x-x,c.position.z+62)<5)||coast.blocked(x,-62,2))continue
 enter(vehicle);vehicle.position.set(x,.04,-62);vehicle.rotation.y=-Math.PI/2;fx.clear();break}}
if(k==='h'){if(lastCar&&onFootContact(lastCar,-2,-41,.5))returnHome(lastCar);enter(null)}
if(k==='r')uniforms.wet.value=!uniforms.wet.value;if(k==='i')toggleHUD();if(k==='escape')instructions(false)
if(k==='v'){first=!first;yaw=pitch=0}
if(k==='f'){
if(ride){let p=ride.position.clone(),a=ride.rotation.y,isJet=ride===jet
if(isJet&&Math.hypot(p.x-14,p.z-32)>7)return
let dest=isJet?new T.Vector3(17,0,32):exitPoint(ride,free)
if(dest){enter(null);pos.copy(dest);yaw=a}
}else{let o=[...cars,month?jet:null].filter(Boolean).sort((a,b)=>a.position.distanceTo(pos)-b.position.distanceTo(pos))[0];if(o&&(pos.distanceTo(o.position)<3.8||o!==jet&&onFootContact(o,pos.x,pos.z,1.65)))enter(o)}
}}
function free(x,z,r,foot=false){
let pier=x>15-r&&x<89+r&&z<44+r||x> -82-r&&x< -70+r&&z<30+r
if(ride===jet&&!foot)return month&&x> -115&&x<970&&z>2&&z<960&&!pier&&!port.land(x,z,r)
if(port.contains(x,z,r)){
 if(port.solids.some(([a,b,w,d])=>Math.abs(a-x)<w/2+r&&Math.abs(b-z)<d/2+r))return false
}else if((x< -125||z< -170)?espa.blocked(x,z,r):x>124-r||z< -69+r||z> -r&&!(x>15+r&&x<89-r&&z<44-r||x> -82+r&&x< -70-r&&z<30-r)||coast.blocked(x,z,r))return false
if(Math.abs(life.tram.position.x-x)<12.06+r&&Math.abs(z+58.5)<1.26+r)return false
return !cars.some(o=>(o!==ride||foot)&&onFootContact(o,x,z,r))}

let then=performance.now(),lastLight=then
function tick(now){
let dt=clamp((now-then)/1000,0,.05),t=now*.001;then=now
if(atlas.open){motor?.(false,0,0,0,false);requestAnimationFrame(tick);return}
let axis=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b)),gas=axis('W','S'),lr=axis('A','D')
const light=lights.tick(clamp((now-lastLight)/1000,0,.25),month,ride===jet?null:ride)
lastLight=now
life.tick(dt,light,(x,z)=>cars.some(o=>separation(footprint(x,z,0,12.25,1.29),footprint(o.position.x,o.position.z,o.rotation.y,o.userData.bounds.width,o.userData.bounds.length)))||(!ride&&Math.abs(pos.z-z)<1.68&&Math.abs(pos.x-x)<12.55))
coast.update(t);avatar.root.visible=(!ride||ride===jet)&&!first;if(ride===jet){avatar.update(t,0);avatar.root.position.copy(jet.position);avatar.root.position.y+=.21;avatar.root.rotation.y=jet.rotation.y}
dash.group.visible=!!ride&&ride!==jet&&first
let p=ride?ride.position:pos
espa.west.tick()
district.textContent=port.contains(p.x,p.z)&&p.x>124&&p.z<500?'HELSINKI / KATAJANOKKA':port.contains(p.x,p.z)&&p.z>19?(p.z>480?'HELSINKI / OLYMPIATERMINAALI':'HELSINKI / ETELÄRANTA'):ride===jet?'HELSINKI / ETELÄSATAMA':(p.x< -658||p.x< -352&&p.z< -69||p.x< -245&&p.z< -196||Math.abs(p.x+562)<11&&p.z< -62)?'HELSINKI / '+espa.west.district(p.x,p.z).toLocaleUpperCase('fi'):p.z< -258&&p.x> -264?'HELSINKI / HALLITUSKATU':p.z< -194&&p.x> -126?'HELSINKI / SNELLMANINKATU':p.z< -194&&p.x> -246?'HELSINKI / SENAATINTORI':p.z< -194?'HELSINKI / UNIONINKATU':p.z< -175?'HELSINKI / ALEKSANTERINKATU':p.z< -69&&p.x< -125?(p.x< -298?'HELSINKI / FABIANINKATU':'HELSINKI / UNIONINKATU'):p.x< -125?'HELSINKI / ESPLANADI':'HELSINKI / KAUPPATORI'
let depth=!month&&ride&&ride!==jet?Math.max(...[-1.45,0,1.45].map(d=>espa.depth(p.x+d*Math.sin(ride.rotation.y),p.z+d*Math.cos(ride.rotation.y)))):0
let drift=0,lock=ride&&ride!==jet&&keys.has('Space')
if(ride){
if(ride===jet){
turn=T.MathUtils.damp(turn,lr,7,dt)
speed=clamp(speed+dt*(gas*(gas*speed<0?17:9)-speed*.28),-8,32)
ride.rotation.y+=dt*turn*1.6*Math.tanh(speed/6)
let a=ride.rotation.y,x=p.x-Math.sin(a)*speed*dt,z=p.z-Math.cos(a)*speed*dt
if(free(x,z,2)) {p.x=x;p.z=z}else speed*=-.2
}else{
const index=ride.userData.index,[limit,,,accel]=specs[index]
let state=drive(dt,gas,lr,lock,!month,ride.rotation.y,(dx,dz,a,old)=>resolveMove(ride,dx,dz,a,old),depth,limit,tc,accel)
rev=shift(state.forward,gas,dt)
shock=Math.max(shock*Math.exp(-dt*8),Math.min(1,state.impact/14))
if(state.impact>2&&t-lastCrash>.22){dentBody(ride,state);if(!muted)motor?.bump?.(state.impact);lastCrash=t}
rollBody=T.MathUtils.damp(rollBody,clamp(state.spin*state.forward*.0019,-.045,.045),6,dt)
nose=T.MathUtils.damp(nose,clamp((state.speed-speed)/Math.max(.001,dt)*.0015,-.05,.022),8,dt)
for(let w of ride.userData.wheels){
 const roll=state.forward+state.spin*w.pivot.position.x
 if(!lock||w.dir===-1)w.wheel.rotation.x-=roll*dt/(w.radius||w.pivot.position.y)
 if(w.dir===-1){
  const steer=state.steer*.39
  const toe=Math.atan2(Math.sin(steer),Math.cos(steer)+w.pivot.position.x*Math.sin(steer)/2.75)
  w.pivot.rotation.set(0,toe,0)
 }
}
ride.userData.brakes(lock||gas*state.forward<-.5)
speed=state.speed;turn=state.steer;ride.rotation.y=state.angle
lag=T.MathUtils.damp(lag,state.slip*.66,6,dt)
drift=clamp((Math.abs(state.side)-.85)/4+(lock?speed*.16:0),0,1)
}
if(!first&&speed>1&&pitch>.18)pitch=T.MathUtils.damp(pitch,.12,3,dt)
let a=ride.rotation.y
ride.visible=!dash.group.visible

camera.position.copy(p)
if(first)camera.position.add(new T.Vector3(ride===jet?0:-.34,ride===jet?1.54:specs[ride.userData.index][4],ride.userData.index===8?-4.44:.14).applyAxisAngle(new T.Vector3(0,1,0),a))
else camera.position.add(new T.Vector3(0,ride.userData.index===8?4.95:2.16,(ride.userData.index===8?13:6.35)+speed*.034).applyAxisAngle(new T.Vector3(0,1,0),a+yaw-lag))
camera.rotation.set(first?pitch-(ride===jet?0:.135):-.194+pitch*.45,a+yaw-(first?0:lag),ride===jet?ride.rotation.z*.4:lag*.04+rollBody,'YXZ')
if(ride!==jet){
 camera.rotation.x+=nose+shock*.027*Math.sin(t*56)
 camera.position.y+=shock*.092*Math.sin(t*64)+Math.min(.025,speed*.0008)*Math.sin(t*21)
}
}else{
let d=dt*(keys.has('ShiftLeft')?6:3)/Math.max(1,Math.hypot(gas,lr)),x=p.x-d*(gas*Math.sin(yaw)+lr*Math.cos(yaw)),z=p.z-d*(gas*Math.cos(yaw)-lr*Math.sin(yaw))
if(free(x,p.z,.32))p.x=x;if(free(p.x,z,.32))p.z=z
avatar.root.position.copy(p);avatar.root.position.y=.03
avatar.root.rotation.y=yaw+(gas||lr?Math.atan2(lr,gas):0)
avatar.update(t,dt?Math.hypot(gas,lr)*d/dt:0)
step+=Math.hypot(gas,lr)*d*2.8
camera.position.copy(p);camera.position.y=1.69+.027*Math.sin(step*2)+.008*Math.sin(t*2)
camera.rotation.set(pitch,yaw,.009*Math.sin(step),'YXZ')
if(!first){
camera.position.add(new T.Vector3(0,.64,4.1).applyAxisAngle(new T.Vector3(0,1,0),yaw))
camera.rotation.set(-.23+pitch,yaw,0,'YXZ')}}
motor?.(!muted&&document.hasFocus()&&ride&&ride!==jet,Math.abs(speed),gas,drift,!month,rev?.rpm);if(depth>0)espa.compress(ride);spray(dt,ride,speed,depth);fx.draw(dt,ride,Math.max(drift,depth*Math.min(1.55,speed/5)),!month)
camera.fov=T.MathUtils.damp(camera.fov,(dash.group.visible?74:68)+(ride&&!first?Math.min(9,Math.abs(speed)*.4):0),4,dt)
camera.updateProjectionMatrix()
meter.hidden=!ride
if(ride){
 gear.hidden=revs.hidden=!rev
 if(rev){meter.style.setProperty('--rpm',rev.ratio*212+'deg');gear.textContent=rev.gear;meter.classList.toggle('limit',rev.ratio>.925)}
 km.textContent=Math.round(Math.abs(speed)*3.6);mode.textContent=lock?'KÄSIJARRU':drift>.18?'LUISTO':'KM/H';meter.style.setProperty('--arc',Math.min(295,Math.abs(speed)*1080/(rev?specs[ride.userData.index][0]:115))+'deg')}
uniforms.gain.value=.67-.14*light
uniforms.time.value=t
info.textContent=ride?(ride===jet?'Vesijetti':ride.userData.label):season.value+'   /   '+(cars.some(o=>pos.distanceTo(o.position)<3.8||onFootContact(o,pos.x,pos.z,1.65))?'F · Astu autoon':month&&pos.distanceTo(jet.position)<3.8?'F · Nouse vesijetille':'Jalan')
sun.target.position.set(Math.round(p.x),0,Math.round(p.z));sun.position.copy(sun.target.position).add(new T.Vector3(-70,32+month*6,42))
sky.position.copy(camera.position)
if(dash.group.visible){
 dash(ride.userData.index,Math.abs(speed)*3.6,turn,rev,ride.rotation.y,light,tc)
 dash.mirror(renderer,scene,camera,ride)
}
renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,ortho)
requestAnimationFrame(tick)}
tick(then)
