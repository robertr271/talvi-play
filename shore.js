function shore(scene,T,box){
let seed=463,rand=()=> (seed=seed*16807%2147483647)/2147483647
const mat=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
function mesh(g,m,x,y,z,parent=scene){
 const a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);a.receiveShadow=true;return a
}
const c=document.createElement('canvas');c.width=3072;c.height=3840
const ctx=c.getContext('2d');ctx.scale(12.8,12.8);ctx.translate(160,150)
ctx.fillStyle='#e7eff8';ctx.fillRect(-160,-150,240,300)
for(let i=0;i<1700;i++){
 const x=rand()*240-160,z=rand()*300-150,r=rand()*9+2
 const g=ctx.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,'#50648019');g.addColorStop(1,'#50648000');ctx.fillStyle=g;ctx.fillRect(x-r,z-r,r*2,r*2)
}
function road(d,w,color){
 ctx.beginPath();ctx.roundRect(-130-d,-126-d,190+2*d,252+2*d,36+d);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
 ctx.beginPath();ctx.moveTo(-130,36+d);ctx.lineTo(60,36+d);ctx.stroke()
}
ctx.fillStyle='#a7afbd';ctx.fillRect(-16,23,31,16)
road(0,12,'#b3bcc9');road(0,9,'#818993')
for(let i=0;i<100;i++)road(rand()*10-5,.1+rand()*.45,rand()<.48?'#42454828':'#edf1fb23')
for(const d of [-3,-1.4,1.4,3])road(d,.43,'#33323952')
const pixels=ctx.getImageData(0,0,c.width,c.height)
for(let i=0;i<pixels.data.length;i+=4){const n=(rand()-.5)*38;for(let j=0;j<3;j++)pixels.data[i+j]+=n}
ctx.putImageData(pixels,0,0)
const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
const land=mesh(new T.PlaneGeometry(240,300),new T.MeshStandardMaterial({map}),-40,-.008,0);land.rotation.x=-Math.PI/2
const snow=mat(0xe4efff),timber=mat(0x584337),needles=mat(0x16312a)
box(79.85,-.65,0,.3,1.25,300,timber)
const obstacle=[],dummy=new T.Object3D()
function batch(g,m,list,shadow=false){
 const a=new T.InstancedMesh(g,m,list.length)
 list.forEach(([x,y,z,w,h,d,ry=0,rz=0],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,rz,'YXZ');dummy.updateMatrix();a.setMatrixAt(i,dummy.matrix)})
 a.castShadow=shadow;a.receiveShadow=true;scene.add(a)
}
const trees=[],green=[],frost=[],hills=[],bulbs=[]
function tree(x,z,h,decor=false){
 trees.push([x,h*.22,z,h*.021,h*.46,h*.021]);obstacle.push([x,z,.56])
 for(let i=0;i<8;i++){
 const r=h*(.187-.019*i),y=h*(.23+.094*i),angle=rand()*6
 green.push([x,y,z,r,h*.28,r,angle])
 frost.push([x,y+.041*h,z,r*.93,h*.245,r*.93,angle+.13])
 for(let j=0;j<6;j++){
 const a=j*1.047+angle,l=r*(.75+rand()*.26)
 frost.push([x+Math.cos(a)*l*.67,y-h*.043,z-Math.sin(a)*l*.67,r*.24,l*.79,r*.28,a,1.02])
 }
 }
 if(decor)for(let i=0;i<230;i++){
 const u=i/230,a=u*56,r=h*(.205-.174*u)
 bulbs.push([x+r*Math.cos(a),h*(.143+.81*u),z+r*Math.sin(a),.048,.048,.048])
 }
}
tree(19,23,8,true);tree(74,25,6,true)
for(let i=0;i<620;i++){
 const x=rand()*235-159,z=rand()*295-148
 const distance=Math.hypot(Math.max(0,Math.abs(x+35)-59),Math.max(0,Math.abs(z)-90))-36
 if(Math.abs(distance)<10||Math.abs(z-36)<10||Math.abs(x)<37&&Math.abs(z)<31||x>48&&Math.abs(z)<50)continue
 tree(x,z,3+rand()*11)
}
for(let i=0;i<130;i++){
 let x=rand()*290-220,z=(rand()>.5?1:-1)*(168+rand()*47)
 if(i%3===0){x=-190;z=rand()*350-175}
 hills.push([x,-4,z,30+rand()*29,9+rand()*28,30+rand()*20])
}
batch(new T.SphereGeometry(1,16,10),snow,hills)
batch(new T.CylinderGeometry(.6,1,1,7),timber,trees)
batch(new T.ConeGeometry(1,1,8),needles,green,true)
batch(new T.ConeGeometry(1,1,6),snow,frost)
batch(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:new T.Color(7,3,.65),toneMapped:false}),bulbs)
for(let i=0;i<25;i++)box(77+i*.2,.018,32,.19,.12,4,timber)
for(let x of [78,81.7])for(let z of [30.1,33.9]){
 mesh(new T.CylinderGeometry(.12,.15,2,12),timber,x,-.32,z)
 box(x,.69,z,.23,.04,.23,snow);obstacle.push([x,z,.16])
}
const clock={value:0}
const sea=mesh(new T.PlaneGeometry(1800,3000),new T.ShaderMaterial({
 uniforms:{t:clock},vertexShader:`
 varying vec3 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,fragmentShader:`
 uniform float t; varying vec3 p;
 void main(){
 vec3 v=normalize(cameraPosition-p);vec2 q=p.xz;vec2 n=vec2(0.);
 float f=1.;
 for(int i=0;i<7;i++){
 vec2 d=vec2(cos(float(i)*2.4),sin(float(i)*2.4));
 n+=d*cos(dot(q,d)*f+t*sqrt(f)+sin(q.x*.64+q.y*1.3))*.053/(1.+length(fwidth(q))*f);
 f*=1.87;
 }
 vec3 r=reflect(-v,normalize(vec3(n.x,1.,n.y)));
 float sun=pow(max(0.,dot(r,normalize(vec3(.81,.18,-.56)))),360.);
 vec3 col=mix(vec3(.021,.076,.092),vec3(.62,.68,.77),pow(1.-abs(v.y),4.)*.83);
 gl_FragColor=vec4(col+vec3(6.,3.2,1.1)*sun+.18*r.y,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),980,-.42,0);sea.rotation.x=-Math.PI/2
const jet=new T.Group();scene.add(jet);jet.position.set(84,-.42,32)
const rubber=mat(0x171b22,.54),paint=mat(0xf4501b,.24,.28),chrome=mat(0xc5c9cc,.23,.8)
function shell(m,x,y,z,w,h,d,tilt=0){
 const a=mesh(new T.SphereGeometry(1,36,20),m,x,y,z,jet);a.scale.set(w,h,d);a.rotation.x=tilt;a.castShadow=true;return a
}
shell(rubber,0,.08,0,.61,.32,1.69,.09)
shell(paint,0,.25,0,.59,.22,1.65,.09)
shell(rubber,0,.32,.4,.51,.12,1.17)
shell(paint,0,.48,-.64,.48,.35,.92,.16)
shell(rubber,0,.55,.44,.28,.18,.89,-.12)
shell(rubber,0,.79,-.56,.23,.33,.2,-.44)
shell(chrome,0,1.03,-.43,.49,.032,.034)
for(const s of [-1,1]){
 shell(rubber,s*.38,1.03,-.43,.125,.043,.045)
 shell(rubber,s*.41,.33,.42,.13,.06,.74)
 shell(chrome,s*.27,.58,-1.09,.125,.057,.23,.47)
}
const flakes=new T.BufferGeometry(),pts=[]
for(let i=0;i<12500;i++)pts.push(rand()*270-160,rand()*26,rand()*300-150)
flakes.setAttribute('position',new T.Float32BufferAttribute(pts,3))
const snowfall=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.048,transparent:true,opacity:.77,depthWrite:false}))
scene.add(snowfall)
let last=0
return {jet,blocked(x,z,r=.35){return obstacle.some(([a,b,s])=>(x-a)**2+(z-b)**2<(s+r)**2)},update(t){
 clock.value=t;jet.position.y=-.42+.04*Math.sin(t*2);jet.rotation.z=.034*Math.sin(t*1.8)
 const attr=flakes.attributes.position,dt=Math.min(.1,t-last);last=t
 for(let i=1;i<attr.array.length;i+=3)attr.array[i]=(attr.array[i]+26-dt*(1+i%7*.12))%26
 attr.needsUpdate=true;snowfall.position.x=2*Math.sin(.53*t)
}}
}
