function person(T){
 const root=new T.Group(),bones=[],legs=[]
 function joint(parent,x=0,y=0,z=0){
  const bone=new T.Group()
  bone.position.set(x,y,z);parent.add(bone);bones.push(bone);return bone
 }
 const pelvis=joint(root,0,.94),chest=joint(pelvis),head=joint(chest,0,.62)
 const suit=0x202431,satin=0x303443,black=0x10121a,white=0xf5f2ea,skin=0xbb805c,hair=0x291e19
 const sphere=new T.SphereGeometry(1,16,12)
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 // Bake rigid pieces in the local frame of each bone.
 function add(parent,color,g,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,rz=0){
  const a=new T.Mesh(g,cloth);a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,0,rz);a.updateMatrix()
  const b=g.clone().applyMatrix4(a.matrix),c=new T.Color(color)
  const data=parent.parts??={v:[],n:[],c:[],i:[]},base=data.v.length/3
  data.v.push(...b.attributes.position.array);data.n.push(...b.attributes.normal.array)
  for(const k of b.index.array)data.i.push(base+k)
  for(let i=0;i<b.attributes.position.count;i++)data.c.push(c.r,c.g,c.b)
 }
 const oval=(p,c,...args)=>add(p,c,sphere,...args)
 function form(p,c,rings){
  const vs=[],is=[]
  for(const [y,w,d,z=0,x=0] of rings){
   let off=vs.length/3
   for(let j=0;j<20;j++){
    const a=j*Math.PI/10
    vs.push(x+w*Math.sin(a),y,z+d*Math.cos(a))
    if(off){const i=off+j,k=off+(j+1)%20;is.push(i-20,k-20,i,k-20,k,i)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(is);g.computeVertexNormals();add(p,c,g)
 }
 form(chest,suit,[[-.093,.01,.01],[-.09,.205,.135,.012],[.035,.188,.12],[.19,.163,.107],[.4,.221,.136,-.014],[.49,.241,.12],[.535,.21,.091],[.57,.084,.078],[.573,0,0]])
 form(chest,white,[[.228,.01,.01,-.115],[.45,.09,.045,-.104],[.54,.095,.07,-.044],[.59,.08,.08]])
 oval(chest,skin,0,.59,0,.063,.09,.068)
 oval(head,skin,0,.115,-.014,.092,.122,.104)
 form(head,skin,[[.001,.023,.024,-.081],[.022,.059,.054,-.057],[.08,.085,.081,-.033],[.133,.086,.084,-.027]])
 oval(head,hair,0,.17,.002,.098,.084,.108)
 oval(head,hair,0,.121,.046,.09,.084,.062)
 oval(head,hair,.008,.207,-.05,.092,.047,.075,-.24,.15)
 oval(head,skin,0,.09,-.112,.016,.03,.021)
 oval(head,0x743f34,0,.048,-.111,.025,.004,.004)
 for(let i=0;i<2;i++)oval(chest,black,0,.137+i*.071,-.116,.01,.01,.006)
 for(const s of [-1,1]){
  oval(head,skin,.09*s,.092,.0,.016,.028,.019)
  oval(head,hair,.084*s,.139,.006,.012,.05,.046)
  oval(head,white,.037*s,.111,-.106,.018,.006,.006)
  oval(head,hair,.037*s,.111,-.112,.006,.006,.003)
  oval(head,hair,.037*s,.128,-.104,.025,.005,.006,0,.1*s)
  oval(chest,satin,.07*s,.391,-.137,.039,.159,.012,0,-s*.43)
  oval(chest,white,.054*s,.522,-.119,.026,.057,.012,0,s*.41)
  oval(chest,satin,.139*s,.083,-.081,.059,.013,.022,0,.2*s)
  const arm=joint(chest,s*.22,.469),elbow=joint(arm,0,-.309),hand=joint(elbow,0,-.267)
  form(arm,suit,[[-.353,.02,.02],[-.31,.052,.054],[-.26,.049,.051],[-.245,.054,.056],[-.12,.064,.069],[.008,.07,.078],[.047,.055,.061],[.068,.022,.028],[.069,0,0]])
  form(elbow,suit,[[-.25,.042,.044],[-.182,.043,.046],[-.085,.054,.055],[-.028,.051,.056],[.012,.052,.052]])
  oval(elbow,white,0,-.246,0,.04,.021,.041)
  oval(hand,skin,0,-.052,0,.027,.077,.042)
  oval(hand,skin,-s*.019,-.041,-.033,.013,.041,.016,.33)
  const thigh=joint(pelvis,s*.095),shin=joint(thigh,0,-.435),foot=joint(shin,0,-.425)
  form(thigh,suit,[[-.49,.028,.03],[-.448,.064,.068],[-.4,.061,.071],[-.23,.083,.086],[-.075,.096,.112,.006],[.046,.086,.095],[.07,0,0]])
  form(shin,suit,[[-.425,.058,.065],[-.404,.061,.067],[-.367,.052,.06],[-.35,.057,.064],[-.17,.064,.077,.013],[-.044,.064,.068],[.009,.063,.069]])
  form(foot,white,[[-.078,0,0,-.064],[-.077,.059,.141,-.064],[-.046,.062,.143,-.064],[-.029,.059,.135,-.06],[.007,.054,.088,-.016],[.034,.051,.06],[.036,0,0]])
  for(let i=0;i<4;i++)oval(foot,0xd1d2d3,0,.01-i*.008,-.064-.015*i,.039,.005,.006)
  legs.push({arm,elbow,thigh,shin,foot,s})
 }
 for(const b of bones){
  if(!b.parts)continue
  const g=new T.BufferGeometry(),{v,n,c,i}=b.parts
  for(const [name,arr] of [['position',v],['normal',n],['color',c]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3))
  g.setIndex(i);const m=new T.Mesh(g,cloth);m.castShadow=m.receiveShadow=true;b.add(m);delete b.parts
 }
 let phase=0,last=0,motion=0
 function update(t,speed){
  const dt=Math.max(0,Math.min(.08,t-last));last=t
  motion+=(Math.abs(speed)-motion)*(1-Math.exp(-13*dt))
  const a=Math.min(1,motion/1.1),run=Math.min(1,Math.max(0,(motion-2)/2)),stride=a*(.285+.112*run)
  phase+=dt*Math.min(11,Math.PI*motion/(2*Math.max(.285,stride)))
  const swing=Math.sin(phase),breath=Math.sin(t*2.7)
  pelvis.position.set(.024*swing*a,.932-a*(.024+.051*Math.cos(phase)**2+run*.055),0)
  chest.rotation.set(.03+.18*run+.005*breath,.16*a*Math.cos(phase),-.038*swing*a)
  head.rotation.set(-.022-.12*run,.06*Math.sin(t*.8)-chest.rotation.y*.64,-chest.rotation.z*.7)
  for(const {arm,elbow,thigh,shin,foot,s} of legs){
   const f=s*Math.cos(phase),lift=Math.max(0,-s*swing),z=stride*f
   const y=pelvis.position.y-.078-lift**2*a*(.123+.16*run)
   const knee=Math.acos(T.MathUtils.clamp((y*y+z*z-.435**2-.425**2)/(2*.435*.425),-1,1))
   thigh.rotation.x=Math.atan2(z,y)+Math.atan2(.425*Math.sin(knee),.435+.425*Math.cos(knee))
   shin.rotation.x=-knee;foot.rotation.x=knee-thigh.rotation.x-.37*lift*a
   arm.rotation.set(-.154-f*a*(.4+.36*run)-run*.32,0,s*(.092+.048*a))
   elbow.rotation.x=.242+.97*run+.105*a*(1-f)
  }
 }
 update(0,0);return {root,update}
}
