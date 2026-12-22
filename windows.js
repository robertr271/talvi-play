function storefronts(T,scene){
 let planes=[],dummy=new T.Object3D()
 function add(x,z,angle){
 dummy.position.set(x,1.96,z);dummy.rotation.y=angle;dummy.updateMatrix();planes.push(dummy.matrix.clone())}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1536
 const g=canvas.getContext('2d')
 let seed=127,random=()=>((seed=seed*16807%2147483647)/2147483647)
 const shops=['KIRJAT','ATELJEE','KAHVILA','KELLOT','KUKKA','STUDIO','PAKARI','VALO','GALLERIA']
 for(let j=0;j<9;j++){
 g.save();g.translate(j%3*512,Math.floor(j/3)*512)
 let grad=g.createLinearGradient(0,0,0,512)
 grad.addColorStop(0,'#1c1e21');grad.addColorStop(.45,'#9b7956');grad.addColorStop(1,'#392b23')
 g.fillStyle=grad;g.fillRect(0,0,512,512)
 for(let i=0;i<5;i++){
 let y=195+68*i
 g.fillStyle='#261e17';g.fillRect(40,y,430,10)
 for(let x=45;x<448;){
 let w=6+random()*32,h=16+random()*37
 g.fillStyle=['#cf8a4c','#795042','#f5d399','#525448','#8e3722','#d1b892'][Math.floor(random()*6)]
 g.fillRect(x,y-h,w,h);x+=w+4}}
 for(let x of [126,379]){
 let light=g.createRadialGradient(x,146,3,x,195,160)
 light.addColorStop(0,'#fff6b8eb');light.addColorStop(1,'#ffb35500')
 g.fillStyle=light;g.fillRect(0,80,512,380)
 g.fillStyle='#fff7bd';g.fillRect(x-35,123,70,6)}
 g.fillStyle=['#2d3634','#492b26','#1f2630'][j%3];g.fillRect(0,0,512,78)
 g.fillStyle='#f8deb4';g.font='600 35px Georgia';g.textAlign='center';g.fillText(shops[j].split('').join(' '),256,53)
 g.restore()}
 let atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8
 const shader=new T.ShaderMaterial({uniforms:{atlas:{value:atlas},mist:{value:scene.fog.color}},vertexShader:`
 varying vec2 uv0;varying vec3 eye;varying float cell;
 void main(){
 vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
 eye=transpose(mat3(instanceMatrix))*(cameraPosition-world.xyz);
 cell=mod(floor(abs(instanceMatrix[3].x+instanceMatrix[3].z)*.046),9.);
 uv0=uv;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`uniform sampler2D atlas;uniform vec3 mist;
 varying vec2 uv0;varying vec3 eye;varying float cell;
 void main(){
 vec2 uv=uv0;vec3 view=normalize(eye);
 if(uv.y<.84)uv.x=fract(uv.x-clamp(view.x/max(.15,view.z),-4.,4.)*.18+cell*.27);
 vec2 tile=vec2(mod(cell,3.),2.-floor(cell/3.));
 vec3 c=texture2D(atlas,(tile+uv*.99+.005)/3.).rgb;
 float fresnel=pow(1.-abs(view.z),3.);
 if(uv0.y<.84){
 c=mix(c,vec3(.29,.39,.5)*(.45+.28*sin(view.x*38.)+.08*cos(view.x*230.)),.24+fresnel*.63);
 if(abs(uv0.x-.5)<.013||abs(uv0.y-.71)<.011)c=vec3(.028);
 }
 if(max(abs(uv0.x-.5),abs(uv0.y-.5))>.48)c=vec3(.019);
 gl_FragColor=vec4(mix(c,mist,1.-exp(-dot(eye,eye)*.00008)),1.);}`})
 return {add,finish(){
 let mesh=new T.InstancedMesh(new T.PlaneGeometry(2.62,3.54),shader,planes.length)
 planes.forEach((m,i)=>mesh.setMatrixAt(i,m));scene.add(mesh)}}
}
