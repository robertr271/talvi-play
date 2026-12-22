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
const light=new T.DataTexture(new Uint8Array(bounce),96,160)
light.magFilter=light.minFilter=T.LinearFilter;light.needsUpdate=true
function box(x,y,z,w,h,d,c){
let m=c.isMaterial?c:new T.MeshStandardMaterial({color:c})
if(w===20&&d===36&&y<0){m.lightMap=light;m.lightMapIntensity=4}
let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
hall(scene,T,box)
scene.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material.envMapIntensity=.08})
const coast=shore(scene,T,box),cars=[0,1,2,3].map(i=>{let o=makeCar(T,i);o.position.set(-10+i*6,0,28);o.rotation.y=Math.PI;scene.add(o);return o}),jet=coast.jet,dash=cockpit(T,camera)
const keys=new Set(),pos=new T.Vector3(),clamp=T.MathUtils.clamp
let ride,yaw,pitch,speed,turn,step=0,first=true
function enter(o){if(ride)ride.visible=true;uniforms.gain.value=o?.45:.82;ride=o;help.hidden=!!o;speed=turn=yaw=0;pitch=o&&o!==jet?0:-.07;first=o!==jet;if(!o)pos.set(4,0,13)}
enter(null)
canvas.onclick=()=>canvas.requestPointerLock()
onmousemove=e=>{if(document.pointerLockElement){yaw-=e.movementX*.002;pitch=clamp(pitch-e.movementY*.002,-1.3,1.3)}}
onblur=()=>keys.clear()
onkeyup=e=>keys.delete(e.code)
onkeydown=e=>{
keys.add(e.code);if(e.repeat)return
let k=e.key.toLowerCase()
if(+k>=1&&+k<=4)enter(cars[k-1])
if(k==='j')enter(jet)
if(k==='h')enter(null)
if(k==='i')help.hidden=!help.hidden
if(k==='v')first=!first
if(k==='f'){
if(ride){let p=ride.position.clone(),a=ride.rotation.y,isJet=ride===jet
if(isJet&&Math.hypot(p.x-82,p.z-32)>6)return
let dest=isJet?new T.Vector3(80,0,32):[-2,2].map(d=>p.clone().add(new T.Vector3(d*Math.cos(a),0,-d*Math.sin(a)))).find(q=>free(q.x,q.z,.32))
if(dest){enter(null);pos.copy(dest);yaw=a}
}else{let o=[...cars,jet].find(o=>pos.distanceTo(o.position)<3.7);if(o)enter(o)}
}}
function free(x,z,r){
if(ride===jet)return x>82&&x<236&&Math.abs(z)<149
if(x< -160+r||x>80-r&&!(x<82&&Math.abs(z-32)<1.8&&!ride)||Math.abs(z)>150-r||coast.blocked(x,z,r))return false
if(Math.abs(x)<10.7+r&&Math.abs(z)<18.6+r){
if(ride||Math.abs(x)>8.95||z< -17.5||z>17.4&&Math.abs(x)>3.6)return false}
return !cars.some(o=>o!==ride&&Math.hypot(o.position.x-x,o.position.z-z)<2+r)}
let then=performance.now()
function tick(now){
let dt=Math.min(.05,(now-then)/1000),t=now*.001;then=now
let axis=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b)),gas=axis('W','S'),lr=axis('A','D')
coast.update(t)
dash.group.visible=!!ride&&ride!==jet&&first
let p=ride?ride.position:pos
if(ride){
turn=T.MathUtils.damp(turn,lr,7,dt)
speed=clamp(speed+dt*(gas*(gas*speed<0?17:9)-speed*(keys.has('Space')?5:.28)),-8,32)
ride.rotation.y+=dt*turn*1.6*Math.tanh(speed/6)
let a=ride.rotation.y,x=p.x-Math.sin(a)*speed*dt,z=p.z-Math.cos(a)*speed*dt
if(free(x,z,2)) {p.x=x;p.z=z}else speed*=-.2
ride.visible=!dash.group.visible
if(ride!==jet){dash(Math.abs(speed)*3.6,turn);for(let w of ride.userData.wheels){w.wheel.rotation.x-=speed*dt*3;if(w.dir===-1)w.pivot.rotation.y=turn*.44}}
camera.position.copy(p)
if(first)camera.position.add(new T.Vector3(ride===jet?0:-.34,ride===jet?1.54:1.13,.14).applyAxisAngle(new T.Vector3(0,1,0),a))
else camera.position.add(new T.Vector3(0,2.7,6.6).applyAxisAngle(new T.Vector3(0,1,0),a+yaw))
camera.rotation.set(first?pitch:-.29+pitch*.45,a+yaw,ride===jet?ride.rotation.z*.4:0,'YXZ')
}else{
let d=dt*(keys.has('ShiftLeft')?6:3)/Math.max(1,Math.hypot(gas,lr)),x=p.x-d*(gas*Math.sin(yaw)+lr*Math.cos(yaw)),z=p.z-d*(gas*Math.cos(yaw)-lr*Math.sin(yaw))
if(free(x,p.z,.32))p.x=x;if(free(p.x,z,.32))p.z=z
step+=Math.hypot(gas,lr)*d*2.8
camera.position.copy(p);camera.position.y=1.69+.027*Math.sin(step*2)+.008*Math.sin(t*2)
camera.rotation.set(pitch,yaw,.009*Math.sin(step),'YXZ')}
let inside=Math.abs(p.x)<10&&Math.abs(p.z)<18
uniforms.gain.value=T.MathUtils.damp(uniforms.gain.value,inside?.82:.45,3,dt)
uniforms.time.value=t
info.textContent=ride?(ride===jet?'VESIJETTI':['SÄDE X','KORPPI R','KAIRA 71','AAVA S'][cars.indexOf(ride)])+'   /   '+Math.round(Math.abs(speed)*3.6)+' KM/H':inside?'TALVI    /    RANTAHALLI':'TALVI    /    RANTA'
sun.target.position.set(Math.round(p.x),0,Math.round(p.z));sun.position.copy(sun.target.position).add(new T.Vector3(-70,25.9,-23.8))
sky.position.copy(camera.position)
renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,ortho)
requestAnimationFrame(tick)}
tick(then)



