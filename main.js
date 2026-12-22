const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,700),renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement
document.body.append(canvas)
scene.add(camera)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const rt=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,samples:0})
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const uniforms={frame:{value:rt.texture},gain:{value:.82},time:{value:0}}
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 v;uniform sampler2D frame;uniform float gain,time;
void main(){
vec2 p=v-.5;float r=dot(p,p);vec2 uv=.5+p*(.97+.058*r);
vec3 c=texture2D(frame,uv).rgb;
for(int i=1;i<=12;i++){float f=float(i);vec2 q=vec2(cos(f*2.4)*.56,sin(f*2.4))*f*.002;
c+=clamp(texture2D(frame,uv+q).rgb-1.,0.,6.)*.002;}
c*=gain*(1.-r*.82);
c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
gl_FragColor=vec4(pow(c,vec3(.4545))+.023*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+time)*43758.54)-.5),1.);}` })))
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1600/innerWidth));renderer.setSize(innerWidth,innerHeight);rt.setSize(canvas.width,canvas.height)}
onresize()
scene.background=new T.Color(0xffdfbe)
scene.fog=new T.FogExp2(0xfad9bc,.007)
const sky=new T.Mesh(new T.SphereGeometry(480,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;void main(){vec3 v=normalize(d);float l=max(dot(v,normalize(vec3(-1.,.37,-.34))),0.);gl_FragColor=vec4(mix(vec3(1.7,1.15,.78),vec3(.09,.24,.48),smoothstep(.0,.56,v.y))+vec3(1.,.52,.17)*(pow(l,38.)*2.+pow(l,2400.)*15.),1.);}`}))
scene.add(sky)
const env=new T.Scene();env.add(sky.clone());scene.environment=new T.PMREMGenerator(renderer).fromScene(env).texture
const sun=new T.DirectionalLight(0xffbc78,5),ambient=new T.HemisphereLight(0xc3daff,0xd1a588,.38)
scene.add(sun,sun.target,ambient);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:.2,far:170})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00015
function box(x,y,z,w,h,d,c){
let m=c.isMaterial?c:new T.MeshStandardMaterial({color:c})
let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
const coast=quay(T,scene,box),jet=coast.jet,dash=cockpit(T,camera),avatar=person(T),cars=[]
scene.add(avatar.root)
const probe=new T.WebGLCubeRenderTarget(128,{type:rt.texture.type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const reflect=new T.CubeCamera(.2,410,probe)
reflect.position.set(0,2,-46)
sun.position.set(-70,32,0);sun.target.position.set(0,0,-46)
reflect.update(renderer,scene)
scene.environment=probe.texture
jet.rotation.y=Math.PI;jet.rotation.order='YXZ'
const names=['BMW M4','BMW 335i','Ferrari 458 Italia','Porsche GT3 RSR','Mercedes AMG GLS','Porsche Mission E','Säde X','Korppi R','Kaira 71','Aava S']
const keys=new Set(),pos=new T.Vector3(),clamp=T.MathUtils.clamp
let ride,yaw,pitch,speed,turn,step=0,first=false,month=0
function enter(o){
if(o===jet&&!month)return
if(ride)ride.visible=true
ride=o;speed=turn=yaw=0;pitch=-.045;first=false
if(!o)pos.set(-2,0,-41)
garage.value=''
}
function park(o,i){
o.traverse(m=>{if(m.material?.metalness>.45){m.material.envMap=probe.texture;m.material.envMapIntensity=1.1}})
cars[i]=o;o.position.set(-5+i*4.4-(i>=6?44:0),.04,-48);o.userData.label=names[i];scene.add(o)
garage.options[i+1].disabled=false}
names.forEach((s,i)=>{garage.add(new Option((i+1)%10+'   '+s,i));garage.options[i+1].disabled=true})
park(makeCar(T,0),0)
for(let i=6;i<10;i++)park(makeCar(T,i-5),i)
async function loadGarage(){
for(let i=0;i<5;i++)try{park(await imported(T,i),i+1)}catch(e){console.error(e);garage.options[i+2].text=names[i+1]+' (latausvirhe)'}}
loadGarage()
enter(null)
function climate(){
month=season.selectedIndex
if(ride===jet&&!month)enter(null)
sail.hidden=!month;coast.season(month)
ambient.intensity=[.94,.8,.7,.62][month];sun.intensity=[3,4,5,3.8][month]
sun.color.setHex([0xffe6cd,0xffedce,0xffdeb1,0xffb574][month])
scene.fog.density=[.009,.006,.004,.007][month]
season.blur()}
season.onchange=climate;climate()
garage.onchange=()=>{if(garage.value!=='')enter(cars[+garage.value]);garage.blur()}
sail.onclick=()=>{enter(jet);sail.blur()}
canvas.onclick=()=>canvas.requestPointerLock()
onmousemove=e=>{if(document.pointerLockElement){yaw-=e.movementX*.002;pitch=clamp(pitch-e.movementY*.002,-1.15,.85)}}
onblur=()=>keys.clear()
onkeyup=e=>keys.delete(e.code)
onkeydown=e=>{
if(e.target.tagName==='SELECT')return
keys.add(e.code);if(e.repeat)return
let k=e.key.toLowerCase(),i=(+k+9)%10
if(/^\d$/.test(k)&&cars[i])enter(cars[i])
if(k==='j'&&month)enter(jet)
if(k==='h')enter(null)
if(k==='i')help.hidden=!help.hidden
if(k==='v'){first=!first;yaw=pitch=0}
if(k==='f'){
if(ride){let p=ride.position.clone(),a=ride.rotation.y,isJet=ride===jet
if(isJet&&Math.hypot(p.x-14,p.z-32)>7)return
let dest=isJet?new T.Vector3(17,0,32):[-2,2,-3,3].map(d=>p.clone().add(new T.Vector3(d*Math.cos(a),0,-d*Math.sin(a)))).find(q=>free(q.x,q.z,.32,true))
if(dest){enter(null);pos.copy(dest);yaw=a}
}else{let o=[...cars,month?jet:null].filter(Boolean).sort((a,b)=>a.position.distanceTo(pos)-b.position.distanceTo(pos))[0];if(o&&pos.distanceTo(o.position)<3.8)enter(o)}
}}
function free(x,z,r,foot=false){
let pier=x>15-r&&x<89+r&&z<44+r||x> -82-r&&x< -70+r&&z<30+r
if(ride===jet&&!foot)return month&&x> -115&&x<120&&z>2&&z<168&&!pier
if(Math.abs(x)>124-r||z< -69+r||z> -r&&!(x>15+r&&x<89-r&&z<44-r||x> -82+r&&x< -70-r&&z<30-r)||coast.blocked(x,z,r))return false
return !cars.some(o=>o!==ride&&Math.hypot(o.position.x-x,o.position.z-z)<1.9+r)}

let then=performance.now()
function tick(now){
let dt=Math.min(.05,(now-then)/1000),t=now*.001;then=now
let axis=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b)),gas=axis('W','S'),lr=axis('A','D')
coast.update(t);avatar.root.visible=(!ride||ride===jet)&&!first;if(ride===jet){avatar.update(t,0);avatar.root.position.copy(jet.position);avatar.root.position.y+=.21;avatar.root.rotation.y=jet.rotation.y}
dash.group.visible=!!ride&&ride!==jet&&first
let p=ride?ride.position:pos
if(ride){
turn=T.MathUtils.damp(turn,lr,7,dt)
speed=clamp(speed+dt*(gas*(gas*speed<0?17:9)-speed*(keys.has('Space')?5:.28)),-8,32)
ride.rotation.y+=dt*turn*1.6*Math.tanh(speed/6)
let a=ride.rotation.y,x=p.x-Math.sin(a)*speed*dt,z=p.z-Math.cos(a)*speed*dt
if(free(x,z,2)) {p.x=x;p.z=z}else speed*=-.2
ride.visible=!dash.group.visible
if(ride!==jet){dash(Math.abs(speed)*3.6,turn);for(let w of ride.userData.wheels||[]){w.wheel.rotation.x-=speed*dt*3;if(w.dir===-1)w.pivot.rotation.y=turn*.44}}
camera.position.copy(p)
if(first)camera.position.add(new T.Vector3(ride===jet?0:-.34,ride===jet?1.54:1.13,.14).applyAxisAngle(new T.Vector3(0,1,0),a))
else camera.position.add(new T.Vector3(0,2.7,6.6).applyAxisAngle(new T.Vector3(0,1,0),a+yaw))
camera.rotation.set(first?pitch:-.29+pitch*.45,a+yaw,ride===jet?ride.rotation.z*.4:0,'YXZ')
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
uniforms.gain.value=.53
uniforms.time.value=t
info.textContent=ride?(ride===jet?'Vesijetti':ride.userData.label)+'  /  '+Math.round(Math.abs(speed)*3.6)+' km/h':season.value+'   /   '+(cars.some(o=>pos.distanceTo(o.position)<3.8)?'F · Astu autoon':month&&pos.distanceTo(jet.position)<3.8?'F · Nouse vesijetille':'Jalan')
sun.target.position.set(Math.round(p.x),0,Math.round(p.z));sun.position.copy(sun.target.position).add(new T.Vector3(-70,32+month*6,42))
sky.position.copy(camera.position)
renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,ortho)
requestAnimationFrame(tick)}
tick(then)



