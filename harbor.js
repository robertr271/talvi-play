function shore(scene,T,box){
let seed=463,rand=()=> (seed=seed*16807%2147483647)/2147483647
const mat=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
function mesh(g,m,x,y,z,parent=scene){
 const a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);a.receiveShadow=true;return a
}
const clock={value:0}
const sea=mesh(new T.PlaneGeometry(3000,3000),new T.ShaderMaterial({
 uniforms:{t:clock,light:daylight},vertexShader:`
 varying vec3 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,fragmentShader:`
 uniform float t,light; varying vec3 p;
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
 gl_FragColor=vec4((col+vec3(6.,3.2,1.1)*sun+.18*r.y)*(.08+.92*light),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),0,-.42,1499);sea.rotation.x=-Math.PI/2
const jet=new T.Group();scene.add(jet);jet.position.set(12,-.42,32)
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
for(let i=0;i<12500;i++)pts.push(rand()*270-160,rand()*26,rand()*140-100)
flakes.setAttribute('position',new T.Float32BufferAttribute(pts,3))
const snowfall=new T.Points(flakes,new T.ShaderMaterial({
 uniforms:{stamp:clock},transparent:true,depthWrite:false,
 vertexShader:`
 uniform float stamp;
 varying float alpha;
 void main(){
 vec3 p=position;
 p.y=mod(p.y-stamp*(1.+fract(p.x)*1.12),26.);
 p.x+=stamp*.51+sin(stamp*.81+p.z)*.74;
 p.z+=cos(stamp*.54+p.x)*.39;
 p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+65.,130.)-65.;
 vec4 eye=viewMatrix*vec4(p,1.);
 alpha=.73*smoothstep(1.,4.,-eye.z)*(1.-smoothstep(27.,64.,-eye.z));
 gl_PointSize=clamp(23./max(1.,-eye.z),1.,4.);
 gl_Position=projectionMatrix*eye;}`,
 fragmentShader:`varying float alpha; void main(){
 float f=1.-smoothstep(.15,.5,length(gl_PointCoord-.5));
 gl_FragColor=vec4(.9,.95,1.,alpha*f);}`}))
snowfall.frustumCulled=false
scene.add(snowfall)
return {jet,sea,snowfall,update(t){
 clock.value=t;jet.position.y=-.42+.04*Math.sin(t*2);jet.rotation.z=.034*Math.sin(t*1.8)
}}
}
