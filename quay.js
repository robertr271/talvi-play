function quay(T,scene,box){
const sea=shore(scene,T,box),blocked=market(scene,T,box)
let v=[],colors=[]
for(let [id,h,p] of blocks){
if(p.some(([x,z])=>x>1164&&z>0||z>145))continue
if(p.some(([x,z])=>x<800&&z<24&&z> -480))continue
if(p.some(([x,z])=>x>745&&x<990&&z> -300&&z< -80))continue
if(p.some(([x,z])=>x>645&&x<850&&z> -170&&z<40))continue
if(p.some(([x,z])=>x<925&&z> -35&&z<145))continue
let c=new T.Color([0x967965,0xcac0a6,0xaa8877,0xa4846d,0xafaaa0][id%5])
for(let i=1;i<p.length;i++){
let [x,z]=p[i-1],[a,b]=p[i],y=h*3.65
x-=1040;a-=1040;z-=80;b-=80
v.push(x,0,z,a,0,b,x,y,z,a,0,b,a,y,b,x,y,z)
for(let j=0;j<6;j++)colors.push(c.r,c.g,c.b)
}}
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true})))
function surface(base,scale,road=false){
let c=document.createElement('canvas');c.width=c.height=1024
let g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,1024,1024)
for(let i=0;i<2200;i++){
let x=Math.random()*1024,y=Math.random()*1024,r=Math.random()*68+1
let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,i%2?'#ffffff19':'#06152c1e');grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)}
if(road)for(let y of [114,242,400,518,696,823])for(let i=0;i<180;i++){g.fillStyle='#14191e0b';g.fillRect(Math.random()*1024-250,y+Math.random()*40,550,Math.random()*9)}
let a=g.getImageData(0,0,1024,1024)
for(let i=0;i<a.data.length;i+=4){let n=Math.random()*47-23;for(let j=0;j<3;j++)a.data[i+j]+=n}
g.putImageData(a,0,0)
let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...scale);t.anisotropy=8
return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.025,roughness:road?.34:.75})}
let snow=surface('#d6e0e9',[22,6]),stone=surface('#918779',[22,6]),ice=box(0,-.55,750,3000,.24,1600,surface('#a2bac9',[34,15]))
let ground=[box(0,-.56,-64,540,1,128,snow),box(52,-.54,22,74,1,44,snow),box(-76,-.54,15,12,1,30,snow),box(-165,-.54,55,92,1,110,snow)]
box(0,-.06,-62,450,.12,14,surface('#525355',[28,1],true))
let stripes=[]
for(let x=-160;x<160;x+=6)stripes.push([x,-62,2.7,.12])
for(let x of [-106,-29,81,114])for(let i=0;i<14;i++)stripes.push([x,-68.5+i,4,.45])
for(let s of [-1,1])for(let j of [-1,1])stripes.push([0,-62+3*s+j*.75,430,.055])
let inst=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0xcac6b6}),stripes.length)
stripes.forEach(([x,z,w,d],i)=>inst.setMatrixAt(i,new T.Matrix4().makeScale(w,.012,d).setPosition(x,.007,z)));scene.add(inst)
for(let x=-24.8;x<=20;x+=4.4)box(x,.015,-47,.08,.016,5,0xd7d5c9)
for(let i=0;i<8;i++){let x=i*9+19;box(x,.15,43,.42,.45,.42,0x282e34);box(x,.4,43,.68,.11,.44,0x22252c)}
const frost={value:1}
const square=scene.getObjectByName('cobbles')
square.material.onBeforeCompile=shader=>{
shader.uniforms.frost=frost
shader.fragmentShader='uniform float frost;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
vec2 st=vMapUv;
float f=sin(st.x*.68+sin(st.y*2.))+sin(st.y*1.12+cos(st.x*1.8))+.44*sin(4.5*st.y+1.6*st.x);
float grit=texture2D(map,st*.28).g;
float cover=smoothstep(-1.6,.9,f+grit*3.-.32);
float paths=smoothstep(.02,.07,abs(fract(st.x*.92)-.5));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.78,.9)*(.78+grit),frost*cover*(.64+.33*paths));
`)}
let winter=[]
for(let i=0;i<86;i++){
let o=new T.Mesh(new T.SphereGeometry(1,12,6),snow);o.scale.set(1+Math.random()*2,Math.random()*.38+.12,.72);o.position.set(-125+3*i,0,-54);o.receiveShadow=true;scene.add(o);winter.push(o)}
return {...sea,blocked,season(n){
for(let o of [ice,sea.snowfall,...winter])o.visible=n===0
sea.sea.visible=sea.jet.visible=n!==0
ground.forEach(o=>o.material=n?stone:snow)
frost.value=n?0:1
}}}
