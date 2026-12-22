function hall(scene,T,box){
let seed=78,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),V=T.Vector3;
const pieces=[];
function b(x,y,z,w,h,d,c,a=0){const obj=new T.Object3D();obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,a,0);pieces.push([obj,c]);return obj}
function bar(p,q,w,c){const v=new V(...p),u=new V(...q),m=v.clone().lerp(u,.5);b(...m.toArray(),w,v.distanceTo(u),w,c).quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize())}
function tex(draw){let el=document.createElement('canvas');el.width=el.height=1024;let ctx=el.getContext('2d');draw(ctx);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function surface(floor){
let t=tex(g=>{
g.fillStyle=floor?'#453e35':'#564737';g.fillRect(0,0,1024,1024)
let w=floor?128:128,h=floor?128:48
for(let j=0;j<1024;j+=h)for(let i=-w;i<1024;i+=w){
let l=(floor?35:48)+r()*11;g.fillStyle='hsl('+(floor?34:22)+','+(floor?10:21)+'%,'+l+'%)';g.fillRect(i+(j/h%2)*w/2,j,w-2,h-2)}
for(let i=0;i<1000;i++){
let x=r()*1024,y=r()*1024,s=r()*130;let k=g.createRadialGradient(x,y,0,x,y,s);k.addColorStop(0,r()<.55?'#211d15aa':'#dfdcc055');k.addColorStop(1,'#30241c00');g.fillStyle=k;g.fillRect(x-s,y-s,2*s,2*s)}
if(!floor)for(let i=0;i<500;i++){let x=r()*1024;g.fillStyle='#14191219';g.fillRect(x,0,r()*14,r()**3*800)}
let data=g.getImageData(0,0,1024,1024);for(let i=0;i<data.data.length;i+=4){let n=(r()-.5)*53;for(let j=0;j<3;j++)data.data[i+j]+=n}g.putImageData(data,0,0)
})
if(floor)t.repeat.set(5,9)
return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.035,roughness:floor?.57:.94})
}
const wall=surface(false),iron=0x392f2a,steel=0x534137,stone=0x766c60
box(0,-.12,0,20,.24,36,surface(true));box(0,9.12,0,21,.24,37,wall)
box(0,4.5,-18.2,20,9,.4,wall)
for(let s of [-1,1])box(s*7,4.5,18.2,6,9,.4,wall)
box(0,6.6,18.2,8,4.8,.4,wall)
for(let j=-18;j<=18;j+=6){
for(let s of [-1,1]){
box(s*10,4.5,j,1.05,9,1.4,wall)
b(s*9.39,4.5,j,.23,9,.31,iron)
b(s*9.39,.42,j,.59,.84,.67,stone)
bar([s*9.4,5.7,j],[s*6,7.9,j],.16,iron)
}
for(let y of [7.85,8.85])b(0,y,j,19,.14,.18,steel)
for(let i=-9;i<9;i++)bar([i,7.85+Math.abs(i%2),j],[i+1,7.85+Math.abs((i+1)%2),j],.07,iron)
}
for(let x=-9;x<=9;x+=1.5)b(x,8.85,0,.1,.22,36,iron)
const panes=[],rays=[]
function mergeQuads(list){
 const positions=[],uvs=[]
 for(const m of list){
  const g=m.geometry
  for(const k of g.index.array){
   const p=g.attributes.position
   positions.push(p.getX(k),p.getY(k),p.getZ(k))
   if(g.attributes.uv)uvs.push(g.attributes.uv.getX(k),g.attributes.uv.getY(k))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 if(uvs.length)geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 const mat=list[0].material
 mat.forceSinglePass=true
 scene.add(new T.Mesh(geo,mat))
}
for(let z=-15;z<=15;z+=6){
let x=-10
box(x,1,z,.55,2,4.6,wall);box(10,4.5,z,.55,9,4.6,wall)
b(x,1.98,z,1,.16,4.8,stone)
for(let k=-4;k<=4;k++){
let u=k*.5;b(x,4,z+u,.09,4,.055,iron)
let p=Math.PI*(k+4)/8;bar([x,6,z],[x,6+2.3*Math.sin(p),z+2.3*Math.cos(p)],.05,iron)}
for(let y=2;y<=6;y++)b(x,y,z,.09,.07,4.6,iron)
for(let i=0;i<32;i++){
let p=Math.PI*i/32,q=p+Math.PI/32,h=6+2.3*Math.sin((p+q)/2),u=z+1.15*(Math.cos(p)+Math.cos(q))
b(x,(9+h)/2,u,.6,9-h,2.3*(Math.cos(p)-Math.cos(q))+.01,stone)
bar([x,6+2.3*Math.sin(p),z+2.3*Math.cos(p)],[x,6+2.3*Math.sin(q),z+2.3*Math.cos(q)],.16,iron)}
let pane=new T.MeshBasicMaterial({color:0xffe7ac,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})
for(let u=-2;u<2;u+=.5)for(let y=2;y<6;y++)if(r()<.6){
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x,y,z+u,x,y+1,z+u,x,y+1,z+u+.5,x,y+r()**3,z+u+.5],3));g.setIndex([0,1,2,0,2,3]);panes.push(new T.Mesh(g,pane))}
for(let i=0;i<14;i++){
let y=2+r()*4.7,u=z+r()*4-2,d=r()*.55+.08
let geom=new T.PlaneGeometry(1,1),p=geom.attributes.position
for(let k=0;k<4;k++){let l=p.getX(k)+.5;p.setXYZ(k,-9.8+19*l,y-7.03*l,u+6.46*l+d*p.getY(k))}
let beam=new T.Mesh(geom,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(1.,.72,.35,.095*(1.-v.x)*sin(v.y*3.14159));}'}));rays.push(beam)}
}
mergeQuads(panes);mergeQuads(rays);function tag(word,x,y,z,a,col){
let map=tex(g=>{g.translate(500,510);g.rotate(-.1);g.transform(1,0,-.22,1,0,0);g.textAlign='center';g.font='900 italic 285px Arial';g.lineJoin='round'
for(let i=0;i<450;i++){g.fillStyle='#120e0a88';g.fillRect((r()-.5)*850,(r()-.5)*320-60,4,r()**9*300)}
for(let [n,c] of [[62,col],[45,'#131214'],[14,'#efe5c4'],[6,'#090a0b']]){g.strokeStyle=c;g.lineWidth=n;g.strokeText(word,0,40,805)}
g.fillStyle=col;g.fillText(word,0,40,805)})
let m=new T.Mesh(new T.PlaneGeometry(7,8),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false}));m.rotation.y=a;m.position.set(x,y,z);scene.add(m)}
tag('KIDE',1,2,-17.98,0,'#ca5131');tag('SULA',9.7,2,3,-Math.PI/2,'#36a7a5');tag('24',9.7,2,-9,-Math.PI/2,'#d7a936')
for(let i=0;i<1450;i++){
let x=(r()<.5?-1:1)*(1-r()**3)*9.6,z=r()*35-17.5,w=.025+r()**4*.28
b(x,w*.16,z,w,w*.32,w*r(),[stone,iron,0xa28a72,0x645c56][i%4],r()*6).rotation.x=r()*.4}
for(let i=0;i<22;i++)b(r()*16-8,.05,r()*32-16,.14,.06,.6+r()*2,0x705038,r()*6)
for(let i=0;i<4;i++){let x=7+i*.44;b(x,.11,-4,.4,.21,2.2,0x926a47)}
b(7.65,.3,-4,1.62,.21,2.05,0xbfb39b);b(7.65,.49,-4.7,.76,.18,.42,0xdedacc,.08)
for(let i=0;i<24;i++)b(7.65,.44+r()*.05,-4.2+i*.05,1.55,.14,.08,0x344953,r()*.04)
for(let i=0;i<6;i++)b(6+r(),.09,-3+r(),.11,.18,.11,i%2?0x99392a:0x95978b,r())
box(6,.22,-4,.16,.35,.16,new T.MeshBasicMaterial({color:0xffdc86}));b(6,.43,-4,.23,.09,.23,iron)
let lamp=new T.PointLight(0xff912e,8,6);lamp.position.set(6,.59,-4);scene.add(lamp)
let batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),pieces.length)
pieces.forEach(([o,c],i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new T.Color(c))})
batch.castShadow=batch.receiveShadow=true;scene.add(batch)
}


