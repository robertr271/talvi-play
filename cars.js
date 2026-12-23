function talviModels(T){
const {max,min,sin,cos,hypot,atan2,PI,abs,sqrt,random:rnd}=Math,V=T.Vector3,clamp=T.MathUtils.clamp,cube=new T.BoxGeometry(),mats=new Map(),scene=new T.Group();
function group(p=scene){let g=new T.Group;p.add(g);return g}
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}));return mats.get(c)}
function obj(p,g,c,x=0,y=0,z=0){let a=new T.Mesh(g,mat(c));p.add(a);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;return a}
function box(p,x,y,z,w,h,d,c,a=0){
 let o=obj(p,cube,c,x,y,z);o.scale.set(w,h,d);o.rotation.y=a;return o}
function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
function geometry(g,mat,v,idx,uv,col,style,shadow=true){
 if(!v.length)return
 let geo=new T.BufferGeometry()
 for(let [n,a,d] of [['position',v,3],['uv',uv,2],['color',col,3],['style',style,1]])if(a)geo.setAttribute(n,new T.Float32BufferAttribute(a,d))
 geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
 let o=obj(g,geo,mat);o.castShadow=shadow;return o}
const satin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43,metalness:.16})
function fuse(g,material=satin,pick=o=>o.material.color,into=g){
 g.updateWorldMatrix(true,true)
 let inv=into.matrixWorld.clone().invert(),v=[],col=[],ids=[],norm=[],tmp=new V,mat=new T.Matrix4(),normal=new T.Matrix3(),selected=[]
 g.traverse(o=>{
 if(!o.isMesh||o.material.transparent||o.material.map||o.isInstancedMesh)return
 let c=pick(o);if(!c)return
 let a=o.geometry.attributes,base=v.length/3,idx=o.geometry.index
 mat.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(mat)
 for(let i=0;i<a.position.count;i++){
 tmp.fromBufferAttribute(a.position,i).applyMatrix4(mat);v.push(tmp.x,tmp.y,tmp.z)
 tmp.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize();norm.push(tmp.x,tmp.y,tmp.z);col.push(c.r,c.g,c.b)}
 for(let i=0;i<(idx?.count||a.position.count);i++)ids.push(base+(idx?idx.getX(i):i))
 selected.push(o)})
 if(!v.length)return
 selected.forEach(o=>o.removeFromParent())
 let geo=new T.BufferGeometry
 for(let [n,a] of [['position',v],['color',col],['normal',norm]])geo.setAttribute(n,new T.Float32BufferAttribute(a,3))
 geo.setIndex(ids);return obj(into,geo,material)}
// Original sport bodies, three-dimensional wheel assemblies and chassis response.
const specs=[
 {name:'Emerald M4',type:'Coupé  /  R6',color:0x009567,vmax:68,force:10.4,grip:1.04,half:2.4,width:1.005,axle:1.475,r:.367,spokes:10,hz:58},
 {name:'Korppi R',type:'Keskimoottori  /  V10',color:0xc31426,vmax:83,force:13.6,grip:1.17,half:2.34,width:1.027,axle:1.401,r:.351,spokes:5,hz:89},
 {name:'Aava S',type:'Roadster  /  B4',color:0x4ab9de,vmax:59,force:9.75,grip:1.26,half:2.065,width:.941,axle:1.256,r:.326,spokes:7,hz:75},
 {name:'Kaira 71',type:'Fastback  /  V8',color:0xf8ad22,vmax:63,force:10.7,grip:.89,half:2.47,width:.993,axle:1.41,r:.347,spokes:5,hz:43},
 {name:'Säde X',type:'Sähkö  /  AWD',color:0xcccfd6,vmax:77,force:15.7,grip:1.12,half:2.39,width:1.04,axle:1.487,r:.372,spokes:9,hz:145},
 {name:'Valkama RS',type:'Rata-auto  /  B6',color:0x6543bc,vmax:79,force:12.45,grip:1.31,half:2.24,width:.992,axle:1.344,r:.351,spokes:8,hz:72}
]
const paints=[null,0xaf0729,0x016451,0x144cb4,0xe68c0e,0x322438,0xd4e2eb,0x191e26,0x9649b1,0x83a51e]
const emerald=group(),models=[],metal=0xa9b4bd,trim=0x161b22,tire=0x141519
const garageEnv=tex(1536,768,c=>{
 let grad=c.createLinearGradient(0,0,0,768)
 for(let [pos,c] of [[0,'#83acf0'],[.332,'#dbe9fe'],[.46,'#fff7ea'],[.485,'#707680'],[.51,'#293033'],[.57,'#655f59'],[.72,'#404143'],[1,'#101218']])grad.addColorStop(pos,c)
 c.fillStyle=grad;c.fillRect(0,0,1536,768)
 for(let x=0;x<1536;x+=73){
 let h=38+rnd()*88
 c.fillStyle=rnd()>.5?'#182430':'#5f6c75';c.fillRect(x,393-h,70,h)
 for(let i=0;i<5;i++)for(let y=403-h;y<385;y+=14){c.fillStyle=rnd()<.48?'#bdd4e5':'#3e4a56';c.fillRect(x+i*14+2,y,10,9)}
 if(x%2===0){c.fillStyle='#fff';c.fillRect(x-21,197,124,20);c.fillRect(x-18,225,123,6)}
 c.fillStyle='#151b22';c.fillRect(x,235,5,157)}})
garageEnv.mapping=T.EquirectangularReflectionMapping
const glassPaint=new T.MeshPhysicalMaterial({color:0x172532,metalness:.63,roughness:.115,envMap:garageEnv,envMapIntensity:1.15,clearcoat:1,side:T.DoubleSide})
const machined=new T.MeshStandardMaterial({color:0x9ca5ae,metalness:.85,envMap:garageEnv,envMapIntensity:1.7,roughness:.235,side:T.DoubleSide})
const daytime=new T.MeshBasicMaterial({color:0xe9fcff})
const brakeLight=new T.MeshBasicMaterial({color:0xe32538})
const spinMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.36,envMap:garageEnv,roughness:.42,side:T.DoubleSide})
const rimCache=new Map()
function detailLine(g,path,w,m,curved=true){
 let pts=path.map(p=>new V(...p))
 let curve=new T.CatmullRomCurve3(pts,false,'centripetal')
 if(!curved){curve=new T.CurvePath();pts.slice(1).forEach((p,i)=>curve.add(new T.LineCurve3(pts[i],p)))}
 return obj(g,new T.TubeGeometry(curve,max(6,pts.length*3),w,7,false),m)}
function band(g,rows,m){
 let v=[],idx=[],count=rows[0].length
 for(let [i,row] of rows.entries()){
 for(let [j,a] of row.entries()){
 v.push(...a)
 if(i&&j){let n=i*count+j;idx.push(n-count-1,n-count,n,n,n-1,n-count-1)}}}
 return geometry(g,m,v,idx)}
function rimGeometry(k){
 if(rimCache.has(k))return rimCache.get(k)
 let cfg=specs[k],p=new T.Group,r=cfg.r,disc=r*(k===3?.67:.807)
 function torus(r,w,x,m){obj(p,new T.TorusGeometry(r,w,9,48),m,x,0,0).rotation.y=PI/2}
 function cylinder(r,w,x,c){obj(p,new T.CylinderGeometry(r,r,w,48),c,x,0,0).rotation.z=PI/2}
 cylinder(r,.243,0,tire)
 torus(r-.037,.038,.113,0x1b1b1d);torus(r-.037,.035,-.106,0x151619)
 for(let j of [-.08,-.035,.035,.08])torus(r,.004,j,0x090b0f)
 cylinder(disc,.031,.135,0x070b0e);torus(disc,.011,.158,k===3?0xe0ded3:0x777e83)
 cylinder(disc*.794,.012,.153,0x46484c)
 for(let i=0;i<24;i++){
 let a=i*PI/12
 obj(p,new T.CylinderGeometry(.008,.008,.008,6),0x11151c,.16,cos(a)*disc*.68,sin(a)*disc*.68).rotation.z=PI/2}
 let color=[0x80898e,0x404550,0xb9c2c2,0xdce1df,0x4a4b4e,0xad8750][k]
 for(let i=0;i<cfg.spokes;i++){
 let a=PI*2*i/cfg.spokes
 for(let j of k===3||k===4?[0]:[-1,1]){
 let l=.045,b=a+j*.126,end=disc*.983
 let y1=l*cos(a),z1=l*sin(a),y2=end*cos(b),z2=end*sin(b)
 box(p,.171,(y1+y2)/2,(z1+z2)/2,.022,hypot(y2-y1,z2-z1)+.012,k===3?.061:k===4?.057:.019,color).rotation.x=atan2(z2-z1,y2-y1)
 if(k===1||k===4)box(p,.18,y2*.9,z2*.9,.008,.065,.012,0xbfc6cf).rotation.x=b}
 }
 cylinder(.059,.046,.169,0x303540)
 for(let i=0;i<5;i++)obj(p,new T.SphereGeometry(.007,6,5),metal,.195,.041*cos(i*1.257),.041*sin(i*1.257))
 cylinder(.024,.012,.195,k===0?0x288dc2:color)
 let geo=fuse(p,spinMat).geometry;rimCache.set(k,geo);return geo}
function sample(a,t){
 let v=clamp(t,0,.999999)*(a.length-1),i=Math.floor(v),f=v-i
 let A=a[max(0,i-1)],B=a[i],C=a[i+1],E=a[min(i+2,a.length-1)]
 return B+.5*f*(C-A+f*(2*A-5*B+4*C-E+f*(3*B-A-3*C+E)))}
function shell(g,k,paint){
 const {width:w,half:L,axle,r}=specs[k]
 const profiles=[
 null,
 [[.49,.72,.84,.811,.802,.872,.94,.89,.798],[.51,.59,.65,.7,.71,.714,.812,.84,.793],[.782,.935,.997,.935,.907,.977,1,.98,.89]],
 [[.61,.716,.815,.817,.81,.82,.872,.832,.758],[.593,.667,.714,.78,.723,.78,.815,.795,.795],[.735,.95,.992,.925,.934,.96,1,.964,.854]],
 [[.78,.876,.919,.924,.91,.94,.98,.924,.86],[.812,.87,.903,.933,.87,.862,.944,.946,.893],[.882,.96,.999,.982,.964,.956,1,.995,.912]],
 [[.58,.751,.838,.851,.861,.872,.956,.944,.908],[.583,.656,.693,.736,.724,.747,.849,.902,.904],[.835,.967,.99,.958,.944,.977,1,.989,.853]],
 [[.564,.803,.919,.829,.786,.82,.949,.915,.817],[.52,.645,.681,.72,.735,.775,.822,.797,.8],[.685,.94,.998,.954,.922,.983,1,.97,.781]]][k]
 let firstRow,lastRow
 for(let side of [-1,1]){
 let outside=[],inside=[],window=[]
 for(let i=0;i<=150;i++){
 let t=i/150,z=(t*2-1)*L,W=side*w*sample(profiles[2],t),hood=sample(profiles[1],t),shoulder=sample(profiles[0],t)
 let dx=abs(abs(z)-axle),arch=r+.041
 let base=dx<arch?r+Math.sqrt(arch**2-dx**2):.145
 let shoulderY=max(shoulder,base+.076),shift=clamp((.69-dx)*.6,0,.129)
 let smooth=base>.2?1:0
 let row=[[0,hood,z],[W*.26,hood+.006,z],[W*.511,hood+.014,z],[W*.63,hood+.033,z],[W*.72,max(hood+.01,base+.041),z],[W*.84,shoulderY-.019,z],[W*.909,shoulderY,z],[W*.965,shoulderY-.021,z],[W,shoulderY-.061,z],[W*.994,.63*shoulderY+.37*base,z],[W*(.948+shift*.35),.39*shoulderY+.61*base,z],[W*(.966+.03*smooth),base+.015,z],[W*.919,base,z]]
 outside.push(row)
 inside.push([row.at(-1),[W*.835,base-.009,z],[W*.787,.111,z],[0,.111,z]])
 if(!i||i===150){
 let rear=i>0,end=rear?L:-L
 let front=row.slice(0,9)
 band(g,[front,front.map(([x,y])=>[x,.364,end+(rear?.015:-.018)]),front.map(([x,y])=>[x*.951,.149,end])],paint)
 }}
 band(g,outside,paint);band(g,inside,satinDark)
 // Painted wheel flares, black liners and side skirts.
 for(let zz of [-axle,axle]){
 let P=[]
 for(let j=0;j<=32;j++){
 let a=PI*j/32,z=zz+cos(a)*(r+.04),y=r+sin(a)*(r+.041)
 P.push([side*w*sample(profiles[2],(z/L+1)/2),y,z])}
 detailLine(g,P,.022,paint);detailLine(g,P.map(([x,y,z])=>[x*.991,y-.021,z]),.018,satinDark)}
 detailLine(g,[[side*w*.938,.183,-axle+.393],[side*w*.96,.149,-.1],[side*w*.979,.179,axle-.392]],.046,satinDark)
 detailLine(g,[[side*w*.944,.224,-axle+.419],[side*w*.974,.181,.22],[side*w*.979,.23,axle-.437]],.023,paint)
 let belt=k===3?.91:.795
 box(g,side*w*.985,belt-.095,.321,.031,.028,.218,trim)
 if(k===1||k===5)detailLine(g,[[side*w*.933,.277,.067],[side*w*.98,.456,.501],[side*w*.982,.674,.744]],.061,satinDark)
 let mx=side*w*.864
 detailLine(g,[[mx,belt,-.644],[mx*1.112,belt+.109,-.687],[mx*1.24,belt+.125,-.7]],.026,satinDark)
 let o=obj(g,new T.SphereGeometry(1,16,10),k===3?machined:paint,side*(w+.084),belt+.143,-.69)
 o.scale.set(.137,.069,.096);o.rotation.y=side*.16
 box(g,side*(w+.084),belt+.148,-.607,.181,.068,.015,trim,side*.16)
 }
 let bot=k===3?.89:.778
 let cab=[
 null,[-1.28,-.291,.459,1.58,1.184,.815],[-.985,-.393,.39,.825,1.243,.813],[-1.03,-.415,.692,1.782,1.345,.88],[-1.487,-.344,.491,1.856,1.291,.894],[-1.23,-.431,.53,1.784,1.319,.834]][k]
 let [start,A,B,end,H,W]=cab
 let pane=[],roof=[],posts=[[],[]]
 for(let i=0;i<=50;i++){
 let s=i/50,z=start+(end-start)*s
 let f=z<A?(z-start)/(A-start):z<B?1:(end-z)/(end-B)
 let rise=1-(1-f)**1.39
 if(k===2&&z>A+.002)continue
 let h=bot+(H-bot)*rise,width=W*(.965+.035*sin(s*PI))
 let top=width*(1-.222*rise)
 let row=[[-width,bot,z],[-top-.05*rise,h-.081*rise,z],[-top,h-.041*rise,z],[-top*.76,h-.013*rise,z],[0,h,z],[top*.76,h-.013*rise,z],[top,h-.041*rise,z],[top+.05*rise,h-.081*rise,z],[width,bot,z]]
 pane.push(row)
 if(z>=A&&z<=B)roof.push(row.slice(2,7).map(([x,y,z])=>[x,y+.014,z]))
 for(let j of [0,1])posts[j].push(row[j?6:2])
 }
 band(g,pane,glassPaint)
 if(k!==2)band(g,roof,k===4?satinDark:paint)
 for(let post of posts)detailLine(g,post,.035,paint)
 for(let side of [-1,1]){
 detailLine(g,[[side*W*.961,bot,start],[side*W,bot+.021,k===2?-.68:.1],[side*W*.974,bot,k===2?A:end]],.022,paint)
 if(k!==2)detailLine(g,[[side*W,bot,B*.48],[side*W*.803,H-.073,B*.72]],k===3?.027:.051,satinDark)
 }
 if(k===2){
 box(g,0,.794,.066,1.521,.062,.957,trim)
 detailLine(g,pane.at(-1),.027,paint)
 for(let j of [-1,1]){
 let x=j*.367
 box(g,x,.912,.248,.456,.294,.209,0x633624).rotation.x=.15
 let head=obj(g,new T.SphereGeometry(1,16,10),0x894637,x,1.09,.282);head.scale.set(.166,.132,.096)
 obj(g,new T.TorusGeometry(.181,.032,8,24,PI),machined,x,1,.44)
 box(g,x,.94,.425,.403,.136,.092,trim)}
 obj(g,new T.TorusGeometry(.146,.018,8,28),trim,-.346,.919,-.195).rotation.x=-.31}
 else for(let j of [-1,1])detailLine(g,[[W*.985*j,bot,end-.065],[W*.877*j,H-.144,B+.388],[W*.77*j,H-.045,B]],.056,paint)
}
const satinDark=new T.MeshStandardMaterial({color:trim,roughness:.42,side:T.DoubleSide})

function fittings(g,k,paint){
 const {width:w,half:L,axle,r}=specs[k]
 let front=-L-.027,rear=L+.026
 if(k!==0)for(let side of [-1,1]){
 let y=k===3?.89:.774
 detailLine(g,[[side*.944,y-.047,-.867],[side*.935,.36,-.798],[side*.929,.234,-.645],[side*.936,.242,.419],[side*.943,.335,.607],[side*.961,y-.072,.648]],.005,satinDark)
 for(let j=0;j<4;j++)box(g,side*(.67+.039*j),.354,front+.011,.019,.177,.019,trim).rotation.z=side*-.257
 if(k!==3)detailLine(g,[[side*.371,.251,rear+.047],[side*.695,.238,rear+.047],[side*.827,.361,rear+.014]],.018,paint)
 }
 function flatLamp(x,y,z,rx,ry,m){
 let o=obj(g,new T.SphereGeometry(1,24,12),m,x,y,z);o.scale.set(rx,ry,.037);return o}
 function circle(x,y,z,r,m){
 obj(g,new T.TorusGeometry(r,.012,9,36),m,x,y,z)}
 if(k!==0){
 let q=k===3?.892:.806
 detailLine(g,[[-q,.16,front+.11],[-q*.78,.139,front],[0,.128,front-.039],[q*.78,.139,front],[q,.16,front+.11]],.049,satinDark)
 box(g,0,.323,front,k===1?.71:1.04,.216,.041,trim)
 for(let j=0;j<4;j++)box(g,0,.245+j*.049,front-.026,k===1?.68:1,.009,.012,0x44484a)
 box(g,0,.289,rear,1.488,.248,.055,trim)
 if(k===1||k===4){
 box(g,0,.654,rear,1.684,.156,.041,trim)
 detailLine(g,[[-.81,.682,rear+.031],[0,.629,rear+.027],[.81,.682,rear+.031]],.018,brakeLight)}
 if(k===3){
 box(g,0,.629,front,1.692,.263,.071,0x11151c)
 for(let j=0;j<6;j++)box(g,0,.532+j*.041,front-.044,1.445,.012,.008,0x4c5051)
 for(let side of [-1,1])detailLine(g,[[side*.27,.815,-2.16],[side*.27,.855,-1.47],[side*.27,.89,-1.05]],.061,satinDark)
 }
 }
 for(let side of [-1,1]){
 if(k===1||k===4){
 let y=k===1?.426:.529
 let p=[[side*.413,y,front],[side*.623,y+.022,front-.002],[side*.79,y+.04,front+.057],[side*.925,y+.197,-L+.314]]
 detailLine(g,p,.058,satinDark);detailLine(g,p.map(([x,y,z])=>[x+side*.019,y+.025,z-.042]),.016,daytime)
 if(k===1)detailLine(g,[[side*.623,y+.015,front-.051],[side*.706,.345,front-.05],[side*.772,.306,front-.035]],.015,daytime)
 else box(g,side*.211,.526,front-.018,.432,.019,.016,daytime)
 for(let j=0;j<3;j++)box(g,side*(.56+.083*j),.269,front-.012,.048,.125,.043,trim).rotation.z=side*-.38
 if(k===1)for(let j=0;j<6;j++)box(g,side*.354,.828+j*.012,1.46+j*.128,.501,.019,.074,trim)
 }
 if(k===2||k===5){
 let y=k===5?.487:.501,x=side*(k===5?.545:.542)
 let a=flatLamp(x,y,front+.016,.14,.123,satinDark);a.rotation.x=.34
 let b=flatLamp(x,y+.017,front-.012,.116,.099,daytime);b.rotation.x=.34
 flatLamp(x,y+.018,front-.036,.072,.077,glassPaint)
 box(g,.591*side,.648,rear,.447,.116,.065,trim)
 for(let j of [-1,1])box(g,.591*side,.646+j*.033,rear+.041,.422,.024,.016,brakeLight)
 if(k===5)box(g,.225*side,.682,rear,.453,.019,.024,brakeLight)
 }
 if(k===3){
 for(let q of [.512,.737]){flatLamp(side*q,.63,front-.052,.094,.094,daytime);circle(side*q,.63,front-.086,.099,machined)}
 box(g,side*.612,.658,rear,.455,.198,.033,trim)
 for(let j of [-1,0,1])box(g,side*(.62+.131*j),.658,rear+.023,.078,.164,.022,brakeLight)
 box(g,side*.406,.432,front-.039,.8,.046,.09,machined)}
 if(k===0){
 box(g,side*.764,.552,rear,.258,.019,.034,brakeLight)
 box(g,side*.918,.951,.14,.019,.029,1.6,trim)
 detailLine(g,[[side*.771,.969,-.98],[side*.671,1.374,-.27],[side*.643,1.388,.53],[side*.744,.949,1.76]],.028,paint)
 box(g,side*.984,.543,-.83,.038,.24,.167,trim).rotation.x=.26
 }
 if(k!==4){
 for(let offset of k===3||k===2?[0]:[-.09,.09]){
 let x=side*(k===5?.267:.567)+offset
 obj(g,new T.CylinderGeometry(.076,.076,.143,22),trim,x,.241,rear+.036).rotation.x=PI/2
 circle(x,.241,rear+.109,.073,machined)}}
 if(k===5||k===1){
 let H=k===5?1.13:.997
 box(g,side*.544,(H+.796)/2,L-.189,.044,H-.75,.137,trim).rotation.x=.167
 box(g,side*.924,H,L-.162,.036,.153,.397,trim)}
 }
 if(k===5||k===1){let H=k===5?1.13:.997
 box(g,0,H,L-.164,1.856,.047,.294,trim).rotation.x=-.17
 box(g,0,H+.042,L-.025,1.856,.026,.031,paint)}
 for(let j=-3;j<=3;j++)box(g,j*.136,.176,rear-.056,.029,.122,.221,trim)
 let plate=tex(512,112,c=>{c.fillStyle='#eeeedd';c.fillRect(0,0,512,112);c.fillStyle='#173689';c.fillRect(0,0,55,112);c.fillStyle='white';c.font='bold 24px Arial';c.fillText('FIN',4,90);c.fillStyle='#16171b';c.font='bold 90px monospace';c.fillText(['HEL-004','KRP-010','AVA-002','KRA-071','SDE-008','VRS-006'][k],79,88,405)})
 box(g,0,.485,rear+.005,.58,.161,.035,0x12161a)
 obj(g,new T.PlaneGeometry(.542,.121),new T.MeshStandardMaterial({map:plate}),0,.485,rear+.027)
}
function buildModel(k){
 let cfg=specs[k],root=group(emerald),body=group(root),wheelParts=[]
 let paint=new T.MeshPhysicalMaterial({color:cfg.color,metalness:.61,roughness:.22,clearcoat:1,clearcoatRoughness:.103,envMap:garageEnv,envMapIntensity:1.35,side:T.DoubleSide})
 if(k===0){
 for(let [n,[v,f]] of Object.entries(CAR)){
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(f);geo.computeVertexNormals()
 let m={Jade:paint,Glass:glassPaint,Carbon:satinDark,Blue:mat(0x288add),LED:daytime,Tail:brakeLight,Alloy:machined,Tyre:mat(tire)}[n]
 obj(body,geo,m)}}
 else shell(body,k,paint)
 fittings(body,k,paint)
 let materials=[paint,glassPaint,daytime,brakeLight,machined]
 fuse(body,satin,o=>materials.includes(o.material)?null:o.material.color)
 for(let m of materials)fuse(body,m,o=>o.material===m?new T.Color(0xffffff):null)
 for(let side of [-1,1])for(let dir of [-1,1]){
 let pivot=group(root)
 pivot.position.set(side*(cfg.width-(k===0?.077:.105)),cfg.r+.003,dir*(cfg.axle+(k===0?dir*-.015:0)))
 let wheel=obj(pivot,rimGeometry(k),spinMat)
 if(side<0)wheel.rotation.y=PI
 let rotor=box(pivot,side*.144,.039,.185,.028,.162,.065,k===1?0xf9bd29:0xde2735);rotor.rotation.x=.25
 wheelParts.push({pivot,wheel,dir,side})}
 root.name=cfg.name;root.visible=false
 return {root,body,wheelParts,paint}}
return buildModel}
function makeCar(T,index=0){const k=[0,4,1,3,2][index%5],m=(makeCar.factory??=talviModels(T))(k);if(!index)m.paint.color.setHex(0x009567);m.root.visible=true;m.root.removeFromParent();const stretch=4.7/[4.7,4.68,4.13,4.94,4.78][k];m.body.scale.z=stretch;for(let w of m.wheelParts)w.pivot.position.z*=stretch;m.root.userData.wheels=m.wheelParts;return m.root}
function cockpit(T,camera){
 const group=new T.Group(),wheel=new T.Group()
 camera.add(group);group.add(wheel)
 const skin=(color,roughness=.66)=>new T.MeshStandardMaterial({color,roughness,metalness:.18,emissive:color,emissiveIntensity:.21})
 const leather=skin(0x171b22),alloy=skin(0x687683,.24),rubber=skin(0x090b0e),marker=skin(0xf74b18)
 function part(parent,shape,m,x,y,z){
  const node=new T.Mesh(shape,m);node.position.set(x,y,z);parent.add(node);return node
 }
 function oval(p,x,y,z,a,b,c,m){
  const n=part(p,new T.SphereGeometry(1,48,20),m,x,y,z);n.scale.set(a,b,c);return n
 }
 function bar(p,path,r,m){
  const curve=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)))
  return part(p,new T.TubeGeometry(curve,24,r,12),m,0,0,0)
 }
 oval(group,.29,-.48,-.77,1.56,.225,.32,leather)
 oval(group,.15,.57,-.61,1.4,.202,.32,rubber)
 for(const s of [-1,1]){
  const frame=[[s*.57,-.34,-.53],[s*.55,-.15,-.55],[s*.48,.18,-.56],[s*.42,.4,-.54]]
  bar(group,frame,.042,leather)
  bar(group,frame.map(([x,y,z])=>[x-s*.041,y,z]),.006,rubber)
  for(let i=0;i<2;i++){
   const x=s*(.275+i*.102)
   part(group,new T.TorusGeometry(.045,.004,9,48),alloy,x,-.31,-.534)
   oval(group,x,-.31,-.54,.045,.045,.008,rubber)
   for(let j=-2;j<=2;j++)part(group,new T.BoxGeometry(.074,.003,.012),leather,x,-.31+j*.012,-.53)
  }
  bar(group,[[s*.21,-.37,-.52],[s*.37,-.37,-.51],[s*.65,-.33,-.46]],.004,alloy)
 }
 oval(group,0,-.335,-.662,.245,.154,.139,rubber)
 wheel.position.set(0,-.298,-.489);wheel.rotation.x=-.24
 part(wheel,new T.TorusGeometry(.173,.021,24,112),leather,0,0,0)
 part(wheel,new T.TorusGeometry(.173,.0218,20,10,.094),marker,0,0,0).rotation.z=1.524
 oval(wheel,0,0,.011,.078,.067,.028,rubber)
 oval(wheel,0,0,.039,.022,.022,.004,alloy)
 oval(wheel,0,0,.042,.019,.019,.003,leather)
 for(let s of [-1,1]){
  bar(wheel,[[s*.04,-.023,0],[s*.102,-.007,0],[s*.167,.011,0]],.018,leather)
  bar(wheel,[[s*.048,-.041,.01],[s*.099,-.026,.01],[s*.152,-.007,.01]],.004,alloy)
  oval(wheel,s*.162,.041,.002,.023,.042,.024,leather)
  for(let i=0;i<3;i++)part(wheel,new T.BoxGeometry(.013,.012,.005),rubber,s*(.087+i*.018),-.005,.018)
 }
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=300
 const c=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 part(group,new T.PlaneGeometry(.324,.101),new T.MeshBasicMaterial({map:texture,toneMapped:false}),0,-.244,-.515).rotation.x=-.22
 let last
 function update(speed,steer=0){
  wheel.rotation.z=-steer*1.72
  const n=Math.round(speed)
  if(last===n)return
  last=n
  c.fillStyle='#080d11';c.fillRect(0,0,960,300)
  c.textAlign='center';c.textBaseline='middle'
  for(const x of [180,780]){
   const v=x===180?Math.abs(n)/300:.12+(Math.abs(n)%43)/52
   c.save();c.translate(x,155)
   for(let j=0;j<=60;j++){
    const a=2.38+j*.077
    c.save();c.rotate(a)
    c.fillStyle=j>50?'#fa533a':'#d0e7f2'
    c.fillRect(j%5?123:110,-1, j%5?7:20,3)
    c.restore()
    if(j%10===0){c.font='bold 20px Arial';c.fillText(j*(x===180?5:.1),89*Math.cos(a),89*Math.sin(a))}
   }
   c.rotate(2.38+Math.min(v,1)*4.62);c.fillStyle='#ff5522';c.fillRect(-10,-3,134,6);c.restore()
  }
  c.fillStyle='#eef8ff';c.font='bold 106px Arial';c.fillText(Math.abs(n),480,120)
  c.font='23px Arial';c.fillText('km/h',480,193)
  c.fillStyle='#89ccf8';c.font='bold 23px Arial';c.fillText((n<0?'R':'D')+'     •     −6 °C',480,240)
  texture.needsUpdate=true
 }
 update.group=group;update(0);return update
}

