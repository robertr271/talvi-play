// Local east/south metres relative to Kauppatori. Simplified waterfront profiles.
function terminals(T,scene,box){
const roads=[],solids=[],parts=[],dummy=new T.Object3D(),pi=Math.PI
const ground=scene.children.find(o=>o.geometry?.parameters?.width===540).material
const asphalt=scene.children.find(o=>o.geometry?.parameters?.width===450).material
const snow=new T.MeshStandardMaterial({map:ground.map,color:0xffffff,side:T.DoubleSide})
const dark=0x293337,white=0xf5f3e8,blue=0x1d4e7a,red=0xb6282d,glass=0x344e5b
function b(x,y,z,w,h,d,c,a=0){
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,0);dummy.updateMatrix()
 parts.push([dummy.matrix.clone(),c])
}
const zones=[
[[-345,26],[-179,26],[-156,1],[-120,1],[-120,112],[-111,239],[-84,332],[16,436],[111,554],[260,774],[260,895],[-345,895]],
[[115,-69],[885,-69],[885,501],[714,464],[502,320],[246,142],[225,70],[115,-20]]
]
function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let [a,b]=p[i],[u,v]=p[j]
 if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
 }
 return hit
}
function contains(x,z,r=0){
 return zones.some(p=>inside(x,z,p)&&(!r||inside(x+r,z,p)&&inside(x-r,z,p)&&inside(x,z+r,p)&&inside(x,z-r,p)))
}
for(const poly of zones){
 let shape=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
 let m=new T.Mesh(new T.ShapeGeometry(shape),snow);const uv=m.geometry.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/515,uv.getY(j)/145)
 m.rotation.x=-pi/2;m.position.y=-.028;m.receiveShadow=true;scene.add(m)
 for(let i=1;i<poly.length;i++){
 let [x,z]=poly[i-1],[u,v]=poly[i],a=Math.atan2(z-v,u-x),l=Math.hypot(u-x,v-z)
 b((x+u)/2,-.68,(z+v)/2,l,1.3,1,0x646263,a)
 if(i<2||i===poly.length-1)continue
 for(let j=6;j<l;j+=12){
 let X=x+(u-x)*j/l,Z=z+(v-z)*j/l
 b(X,.16,Z,.41,.42,.41,dark);b(X,.39,Z,.64,.12,.43,dark,a)
 b(X,-.48,Z,1.4,.74,1.3,0x222326,a)
 solids.push([X,Z,.55,.55])
 }
 }
}
function route(points,w=14){
 for(let i=1;i<points.length;i++){
 let [x,z]=points[i-1],[u,v]=points[i],a=Math.atan2(z-v,u-x),l=Math.hypot(u-x,v-z)
 roads.push([x,z,u,v,w])
 const strip=box((x+u)/2,-.053+roads.length*.00031,(z+v)/2,l+4,.12,w,asphalt)
 strip.rotation.y=a
 const uv=strip.geometry.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*(l+4)/450)
 for(let s of [-1,1])b((x+u)/2+s*Math.sin(a)*(w/2-.4),.021,(z+v)/2+s*Math.cos(a)*(w/2-.4),l-.2,.009,.14,0xcac9bd,a)
 for(let j=4;j<l-2;j+=6)b(x+Math.cos(a)*j,.023,z-Math.sin(a)*j,2.9,.012,.12,white,a)
 for(let j=15;j<l;j+=31){
 let X=x+j*Math.cos(a)+Math.sin(a)*(w/2+1),Z=z-j*Math.sin(a)+Math.cos(a)*(w/2+1)
 if(roads.some(([p,q,t,h])=>Math.hypot(t-X,h-Z)<10))continue
 b(X,4,Z,.13,8,.13,dark);b(X-Math.sin(a)*1.3,8,Z-Math.cos(a)*1.3,.16,.11,2.75,dark,a)
 b(X-Math.sin(a)*2.5,7.88,Z-Math.cos(a)*2.5,.55,.14,1.1,0xffebb2,a);solids.push([X,Z,.16,.16])
 }
 }
}
route([[-145,10],[-184,99],[-167,272],[-160,365],[-58,489],[38,645],[98,709],[118,707],[164,782],[198,840]])
route([[117,-62],[208,-62],[240,22],[396,72],[528,151],[732,286],[680,350],[767,409]])
route([[-167,272],[-283,285],[-325,294]])
route([[98,709],[-14,830],[-285,830]])
function sign(x,y,z,a,w,h,text,color='#13395c'){
 let el=document.createElement('canvas');el.width=1024;el.height=Math.round(1024*h/w)
 let g=el.getContext('2d');g.fillStyle=color;g.fillRect(0,0,1024,el.height)
 g.fillStyle='white';g.font='600 '+Math.round(el.height*.56)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,el.height*.52,945)
 let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.rotation.y=a;m.position.set(x,y,z);scene.add(m)
}
function local(x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 function pt(u,v){return [x+u*c+v*s,z-u*s+v*c]}
 function block(u,y,v,w,h,d,col){let [X,Z]=pt(u,v);b(X,y,Z,w,h,d,col,a)}
 function label(u,y,v,w,h,text,col,rev=false){let [X,Z]=pt(u,v);sign(X,y,Z,a+(rev?pi:0),w,h,text,col)}
 function solid(u,v,w,d){for(let j=-w/2+Math.min(2,w/2);j<w/2;j+=4){let [X,Z]=pt(u+j,v);solids.push([X,Z,Math.min(4,w)*Math.abs(c)+d*Math.abs(s),Math.min(4,w)*Math.abs(s)+d*Math.abs(c)])}}
 return [block,label,solid]
}
// Passenger halls, glazed boarding galleries and shelter roofs facing the approach roads.
function hall(x,z,a,olympia){
 let [q,label,solid]=local(x,z,a),color=olympia?0xd4cab9:0x9a4933
 q(0,6,0,88,12,24,color);solid(0,0,88,24)
 q(0,12,0,91,.55,26,white);q(4,13,0,39,2,12,dark)
 for(let s of [-1,1]){
 for(let y of [2.4,7.8]){
 q(0,y,s*12.1,86,3.8,.24,glass)
 for(let i=-43;i<=43;i+=2)q(i,y,s*12.29,.11,4,.17,white)
 q(0,y+.61,s*12.28,86,.09,.24,white)
 }
 q(0,5.1,s*14,89,.46,6,white)
 for(let u=-42;u<=42;u+=7){
 q(u,2.5,s*16,.31,5,.31,dark);solid(u,16*s,1,.4)
 }
 }
 label(0,10.84,12.33,34,2,olympia?'OLYMPIATERMINAALI   /   OLYMPIATERMINALEN':'KATAJANOKAN TERMINAALI   /   SKATUDDEN')
 q(0,7,-23,6,3.7,22,glass)
 for(let j=13;j<=33;j+=2)q(0,7,-j,6.2,3.8,.18,white)
 q(0,9,-23,6.6,.24,22,white)
 for(let u=-35;u<=35;u+=3)q(u,.032,20,.14,.012,4.8,white)
 for(let u of [-28,0,28]){
  q(u,2.1,12.41,6.1,4.2,.36,dark)
  for(let j of [-2,-1,0,1,2]){
   q(u+j*1.14,1.66,12.62,1.05,3.2,.13,0x536e76)
   q(u+j*1.14+.42,1.23,12.75,.042,.62,.074,white)
   q(u+j*1.14,1.59,12.71,1,.06,.02,white)
  }
  label(u,3.74,12.69,5.75,.61,'SISÄÄN   /   INGÅNG')
  for(let k of [-1,1]){
   q(u+4*k,.3,13.3,.27,.6,.27,0x868988)
   q(u+4*k,.6,13.3,.3,.06,.3,dark)
   q(u+4.8*k,4.79,14.4,2.1,.08,.54,0xffe6af)
   for(let j=0;j<3;j++)q(u+7*k,.49,13.2+j*.142,2,.07,.124,0x794731)
   for(let d of [-.7,.7])q(u+7*k+d,.24,13.34,.08,.48,.46,dark)
  }
 }
 for(let u of [-40,40]){
  q(u,1.42,19.5,.075,2.84,.075,dark)
  label(u,2.56,19.54,.87,.87,'P','#16529b')
 }
}
hall(155,680,-.97,true)
hall(606,344,pi-.6,false)

// Layered car decks, bridge wings, davits, lifeboats, antennae and tapered hull.
const ships=[]
function ferry(x,z,a,c,name){
 let [q,label,solid]=local(x,z,a)
 ships.push([[x,z],a]);solid(0,0,180,30)
 let outline=new T.Shape()
 outline.moveTo(-92,-12);outline.lineTo(-86,-16);outline.lineTo(59,-16)
 outline.bezierCurveTo(76,-16,95,-5,98,0);outline.bezierCurveTo(95,5,76,16,59,16);outline.lineTo(-86,16);outline.lineTo(-92,12);outline.closePath()
 let hull=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:12,bevelSegments:3,bevelSize:.6,bevelThickness:.6}),new T.MeshStandardMaterial({color:c,roughness:.43}))
 hull.rotation.order='YXZ';hull.rotation.set(-pi/2,a,0);hull.position.set(x,-2,z);hull.castShadow=true;scene.add(hull)
 for(let i=0;i<6;i++){
 let len=159-i*4
 q(-6,12+i*3.1,0,len,3.2,29,white)
 for(let s of [-1,1]){
 q(-6,13.43+i*3.1,14.61*s,len,.24,.46,0xd1d7de)
 for(let j=2;j<len-2;j+=3.1)q(j-len/2-6,12+i*3.1,s*14.54,i===5?3:1.55,1.32,.1,glass)
 }
 }
 q(58,29,0,18,3.8,37,white);q(58,29.4,0,18.3,1.85,37.3,glass)
 q(58,31,0,19,.45,38,white);q(-34,32,0,16,9,13,c);q(-34,36.4,0,16.3,1,13.3,dark)
 for(let i=-40;i<-28;i+=2)q(i,37.42,0,.8,1.7,8,dark)
 for(let X of [56,-60]){
 q(X,34,0,.49,13,.49,white)
 for(let i=0;i<3;i++)q(X,33+i*2.7,0,.34,.36,9-i*2,white)
 }
 for(let s of [-1,1]){
 label(-10,5,s*16.69,66,7,name,c===red?'#b6282d':'#1d4e7a',s<0)
 for(let j=-69;j<=52;j+=14){
 q(j,16,s*15.3,11,2.55,3.5,0xf98219)
 q(j,17.42,s*15.3,10,.5,3.4,white)
 for(let k of [-5,5])q(j+k,17,s*15.3,.28,4,3.7,white)
 }
 for(let j=-80;j<60;j+=3)q(j,9,16.68*s,1.33,.81,.24,dark)
 }
}
ferry(213,641,-.97,blue,'NORDHAV   •   STOCKHOLM')
ferry(561,412,-.6,red,'AALTO   /   TALLINN')
function building(x,z,w,d,h,c,a=0){
 let [q,label,solid]=local(x,z,a)
 q(0,h/2,0,w,h,d,c)
 if(a)solid(0,0,w,d);else solids.push([x,z,w,d])
 q(0,h,0,w+.8,.65,d+.8,0x514f4c)
 q(0,h+.42,0,w+.55,.18,d+.55,white)
 for(let s of [-1,1]){
 for(let y=2.4;y<h-1;y+=3.55){
 q(0,y-1.36,s*d/2,w,.17,.42,0xd6c6b6)
 for(let i=-w/2+2;i<w/2-1;i+=3.5){
 q(i,y,s*(d/2+.1),1.68,2.36,.25,0xe6dccf)
 q(i,y,s*(d/2+.24),1.41,2.11,.12,glass)
 }
 for(let i=-d/2+2;i<d/2-1;i+=3.5)q(s*(w/2+.11),y,i,.23,2.2,1.6,glass)
 }
 }
}
for(let [x,z,w,d,h,a] of [[-232,110,52,84,21,0],[-222,217,60,78,19,0],[-230,339,72,65,21,0],[-266,415,86,40,17,0],[-82,705,84,34,18,.2],[0,690,34,46,19,0],[12,862,103,34,20,0],[315,108,76,25,15,-.5],[440,207,85,32,15,-.6],[577,242,80,30,15,-.59],[515,30,100,46,16,0],[735,134,86,40,19,0],[816,285,79,49,21,0],[846,395,61,44,16,0]])building(x,z,w,d,h,[0xbd9473,0xe8c999,0xb2735d,0xcfc9bc][Math.abs(x)%4],a)
for(let [x,z,a,name] of [[-171,84,pi,'Eteläranta'],[-28,516,-2.5,'Laivasillankatu'],[72,663,-2.5,'Olympiaranta'],[259,19,-1.92,'Kanavakatu'],[718,320,2.6,'Katajanokka']]){
 b(x,1.95,z,.12,4,.12,dark);sign(x,3.8,z,a,5,1.1,name);solids.push([x,z,.14,.14])
}
let batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.71}),parts.length)
parts.forEach(([matrix,c],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,new T.Color(c))})
batch.castShadow=batch.receiveShadow=true;scene.add(batch)
return {zones,contains,solids,roads,stops:[[118,707,-.94],[680,350,1.49]],
 land(x,z,r=0){return contains(x,z)||ships.some(([[u,v],a])=>Math.abs((x-u)*Math.cos(a)-(z-v)*Math.sin(a))<95+r&&Math.abs((x-u)*Math.sin(a)+(z-v)*Math.cos(a))<17+r)},
 season(n){snow.color.setHex(n?0x9d978d:0xffffff)}}
}
