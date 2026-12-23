function esplanadi(T,scene,box){
const material=color=>new T.MeshStandardMaterial({color,roughness:.85})
const snow=material(0xdce6f0),grass=material(0x567947),street=scene.children.find(o=>o.geometry?.parameters?.width===450).material
const west=centre(scene,T,box,street,snow,material(0x958c82))
const senateArea=senate(scene,T,box,street)
let park=box(-393,-.51,-24,534,1,100,snow)
let north=box(-442,-.05,-62,438,.12,14,street),south=box(-393,-.05,10,534,.12,14,street)
const crossings=[-342,-254],northRoad=-186
const plaza=box(-255,-.53,-151,250,1,166,snow)
for(let x of crossings)box(x,-.05,-124,16,.12,124,street)
box(-298,-.049,northRoad,104,.12,16,street)
let roads=[north,south],links=[-642,-471,-344,-145]
for(let x of links)roads.push(box(x,-.045,-26,15,.12,72,street))
const shops=storefronts(T,scene);let components=[],trunks=[],banks=[],leaves=[]
function part(x,y,z,w,h,d,color,angle=0){let obj=new T.Object3D();obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=angle;obj.updateMatrix();components.push([obj.matrix,color])}
function instances(items,geo,mat){
let mesh=new T.InstancedMesh(geo,mat,items.length)
items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))})
mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh}
let seed=39,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const near=x=>links.some(a=>Math.abs(x-a)<11)
for(let z of [-62,10])for(let x=-654;x<-125;x+=6)if(!near(x))part(x,.024,z,2.7,.009,.12,0xe5ddd4)
for(let x of links)for(let z of [-62,10])for(let j=-6;j<=6;j++)part(x+10,.026,z+j,3,.01,.46,0xe9e6db)
for(let s of [-1,1]){
 let z=s<0?-72:21
 for(let x=-650;x<-128;x+=22){
 if(s>0&&x>=-166||s<0&&(crossings.includes(x)||x===-562))continue
 let h=15+Math.floor(rand()*3)*3.2,c=[0xc9a478,0xcac1ae,0xb39380,0xcabda0,0x939fa1][Math.floor(rand()*5)]
 part(x,h/2,z+s*8,21.95,h,16,c)
 for(let y of [.5,4,h-.5,h])part(x,y,z,22,.32,.55,0xded5bf)
 part(x,h+1,z+s*8,21.8,1.8,15.8,0x4c5860)
 for(let j=-3;j<=3;j++){
 let a=x+j*3
 shops.add(a,z-s*.206,s<0?0:Math.PI);part(a,2,z-s*.08,2.66,3.55,.18,0x253642)
 part(a,3.75,z-s*.36,2.9,.26,.88,0x43443d)
 for(let y=5.9;y<h-1;y+=3.15){
 part(a,y,z-s*.12,1.68,2.4,.28,0xeee2ca)
 part(a,y,z-s*.28,1.4,2.12,.06,rand()<.13?0xebbd76:0x344452)
 part(a,y,z-s*.33,.064,2.1,.07,0xcecec4)
 part(a,y+.41,z-s*.33,1.4,.064,.07,0xcecec4)
 part(a,y-1.16,z-s*.3,1.93,.15,.48,0xe9dec7)
 }}}
}
// North loop. Recessed windows, ground-floor shops and cornices.
for(let x of crossings)for(let sign of [-1,1])for(let i=0;i<5;i++){
 let z=-80-21.7*i,w=x+sign*11.3,h=17+Math.floor(rand()*3)*3
 part(w+sign*10,h/2,z,20,h,i===0?16:21.6,[0xc5ac91,0xcca875,0xcac1b2,0xd3c5a6,0xc29881][i])
 for(let y of [4,h-.6,h])part(w,y,z,.8,.39,21.7,0xf2e5cf)
 for(let j=-3;j<=3;j++){
 if(i===0&&j===3)continue
 let b=z+3*j
 shops.add(w-sign*.31,b,-sign*Math.PI/2);part(w-sign*.12,2,b,.29,3.8,2.77,0x293f4c)
 for(let y=6;y<h-1;y+=3.1){
 part(w-sign*.12,y,b,.32,2.2,1.8,0xe9dbc5)
 part(w-sign*.31,y,b,.12,1.98,1.54,rand()<.13?0xe8c290:0x374756)
 part(w-sign*.39,y,b,.06,2,.07,0xdacdb8)
 part(w-sign*.39,y+.4,b,.06,.076,1.58,0xdacdb8)
 }}
}
for(let s of [-1,1])for(let j=0;j<3;j++){
 let x=-320+j*22,z=northRoad+s*11,h=20+j*2
 part(x,h/2,z+s*8,22,h,16,0xd6c6a9)
 for(let y of [4,h])part(x,y,z,22,.55,.72,0xf6ebe0)
 for(let i=-3;i<=3;i++)for(let y=2;y<h-1;y+=3.25){
 part(x+i*3,y,z-s*.18,1.73,2.3,.44,0xf9ead8)
 part(x+i*3,y,z-s*.42,1.47,2,.1,0x344653)
 part(x+i*3,y,z-s*.5,.07,2,.08,0xe2d6c6)}
}
for(let x of crossings){
 for(let z=-173;z<-72;z+=6)part(x,.024,z,.12,.008,2.8,0xe5ddd4)
 for(let z of [-173,-76])for(let j=-6;j<=6;j++)part(x+j,.025,z,.48,.012,3.5,0xe8e5de)
 for(let z=-165;z<-85;z+=20)for(let d of [-1,1]){
 part(x+d*9,2.5,z,.12,5,.12,0x292f32)
 part(x+d*9,5,z,.48,.69,.48,0xffd792)
 part(x+d*9,5.4,z,.64,.12,.64,0x303338)}
}
for(let z of [-47,-34,-16,-3])for(let x=-627;x<-156;x+=12){
 if(near(x))continue
 trunks.push([x,z]);part(x,2.35,z,.38,4.7,.42,0x403736)
 for(let i=0;i<8;i++){
 let a=(rand()-.5)*1.6
 let branchZ=z+rand()*1.5-.75
 part(x-Math.sin(a)*2,4.1+Math.cos(a)*2,branchZ,.12,4,.13,0x51463e,a)
 for(let j=0;j<3;j++){
 let b=a+(rand()-.5)*1.5,d=1.5+j*.87
 part(x-Math.sin(a)*d-Math.sin(b)*.98,4.1+Math.cos(a)*d+Math.cos(b)*.98,branchZ,.046,2,.046,0x493a2d,b)
 }}
 leaves.push([new T.Matrix4().makeScale(3.7,4.1,3.8).setPosition(x,7,z),0x637b42])
}
for(let z of [-54,2])for(let x=-640;x<-125;x+=3)if(!near(x))banks.push([new T.Matrix4().makeScale(2.6,.18+rand()*.31,.95).setPosition(x,0,z),0xe1e9ef])
let piles=instances(banks,new T.SphereGeometry(1,10,6),material(0xffffff)),crowns=instances(leaves,new T.IcosahedronGeometry(1,1),material(0xffffff))
shops.finish();instances(components,new T.BoxGeometry(),material(0xffffff))
for(let z of [-43,-25,-7])box(-393,.002,z,471,.009,4,0xafa599)
const grooves=new Uint8Array(4096*2),tracks=new T.DataTexture(grooves,4096,2,T.RedFormat)
tracks.magFilter=T.LinearFilter;tracks.needsUpdate=true
function deform(mat){
 mat.onBeforeCompile=shader=>{
 shader.uniforms.compress={value:tracks}
 shader.vertexShader='uniform sampler2D compress;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 w=vec4(position,1.);
 #ifdef USE_INSTANCING
 w=instanceMatrix*w;
 #endif
 w=modelMatrix*w;
 transformed.y*=1.-.96*texture2D(compress,vec2((w.x+666.)/800.,w.z< -25.?.25:.75)).r;
 `)}
}
deform(piles.material)
const bankMat=material(0xe4edf7);deform(bankMat)
scene.traverse(o=>{if(o.isMesh&&o.position.z===-54&&o.geometry.type==='SphereGeometry')o.material=bankMat})
return {west,compress(car){
 let a=car.rotation.y,p=car.position
 for(let ax of [-1.46,1.46])for(let wheel of [-.8,.8]){
 let x=p.x+ax*Math.sin(a)+wheel*Math.cos(a),z=p.z+ax*Math.cos(a)-wheel*Math.sin(a)
 if(Math.abs(z+54)>1.35&&(x> -125||Math.abs(z-2)>1.35))continue
 let i=Math.floor((x+666)*4096/800)+(z< -25?0:4096)
 for(let j=-3;j<=3;j++)grooves[i+j]=Math.max(grooves[i+j],255-60*Math.abs(j))
 tracks.needsUpdate=true
 }},season(n){west.season(n);senateArea.season(n);grooves.fill(0);tracks.needsUpdate=true;plaza.material=park.material=n?grass:snow;piles.visible=!n;crowns.visible=!!n;crowns.material.color.setHex(n===3?0xff8627:0xffffff)},
solids:[...senateArea.solids,...west.fixtures],trees:trunks,blocked(x,z,r){return this.solids.some(([a,b,w,d])=>w>0&&Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r)|| this.outside(x,z,r)||trunks.some(([a,b])=>Math.abs(x-a)<r+.22&&Math.abs(z-b)<r+.22)},
outside(x,z,r=0){if(west.contains(x,z,r))return false;if(x> -264+r&&x< -109-r&&z> -274+r&&z< -177-r)return false;if(z< -69+r)return !(crossings.some(a=>Math.abs(x-a)<10-r)&&z> -196+r||Math.abs(z-northRoad)<10-r&&x> -352+r&&x< -244-r);return x< -659+r||z< -69+r||z>19-r},
depth(x,z){if(x< -657||z< -70&&x< -265)return 0;if(x> -246&&x< -126&&z> -258&&z< -194)return .24;if(z< -55||z>3&&x<-125||near(x)&&x< -125)return 0
return Math.abs(z+54)<1.2||x< -125&&Math.abs(z-2)<1.2?1:x< -125?.62:.32}}
}
