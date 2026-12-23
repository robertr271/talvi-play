// Draw streets from the same world coordinates used for collision and driving.
function cityAtlas(routes,port){
 const panel=document.createElement('dialog')
 panel.id='atlas'
 panel.setAttribute('aria-label','Helsingin pelikartta')
 panel.innerHTML='<header><b>HELSINKI &nbsp; / &nbsp; PELIKARTTA</b><button type="button" class="dismiss">Sulje · P</button></header><canvas width="1800" height="1000" role="img" aria-label="Katuverkko ja sijaintisi"></canvas><div class="places"></div>'
 document.body.append(panel)
 const destinations=[
  ['k','Päärautatieasema',-795,-342,-18,-42],
  ['n','Fabianinkatu',-342,-87,-69,76],
  ['b','Senaatintori',-197,-186,89,-72],
  ['e','Esplanadi',-172,-62,61,119],
  ['t','Kauppatori',-30,-62,71,-94],
  ['o','Olympiaterminaali',118,707,-162,87],
  ['l','Katajanokka',680,350,28,92]]
 const sheet=panel.querySelector('canvas'),g=sheet.getContext('2d')
 panel.querySelector('.dismiss').onclick=()=>panel.close()
 for(const [key,name] of destinations){
  const button=document.createElement('button')
  button.type='button';button.textContent=key.toUpperCase()+' · '+name
  button.onclick=()=>{panel.close();window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+key.toUpperCase(),key}));keys.delete('Key'+key.toUpperCase())}
  panel.querySelector('.places').append(button)}
 function draw(){
  g.setTransform(.75,0,0,.68,934,397)
  g.fillStyle='#192e3d';g.fillRect(-1300,-600,2500,1550)
  g.fillStyle='#123f58';g.fillRect(-120,0,1300,950)
  const line=(points,c,width)=>{
   g.lineWidth=width;g.strokeStyle=c;g.beginPath();for(let [x,z] of points)g.lineTo(x,z);g.stroke()}
  for(let i=-1000;i<200;i+=50)line([[i,-600],[i,130]],'#233a49',.6)
  for(let i=-550;i<150;i+=50)line([[-1040,i],[220,i]],'#233a49',.6)
  function region(x,z,w,h,color){g.fillStyle=color;g.fillRect(x,z,w,h)}
  for(let poly of port.zones){g.fillStyle='#243b49';g.beginPath();for(let [x,z] of poly)g.lineTo(x,z);g.closePath();g.fill()}
  region(-642,-55,497,62,'#30574e')
  region(-246,-258,120,64,'#455764')
  region(-125,-55,250,55,'#455764')
  region(15,0,74,44,'#455764')
  region(-710,-450,150,87,'#455764')
  const streets=routes.map(({x,z,a,b})=>[[x,z],[a,b]]).concat(port.roads.map(([x,z,a,b])=>[[x,z],[a,b]]))
  streets.push([[-657,-62],[122,-62]],[[-645,10],[-145,10]],[[-342,-186],[-118,-186],[-118,-266],[-254,-266],[-254,-62]])
  for(let x of [-642,-471,-344,-145])streets.push([[x,10],[x,-62]])
  streets.push([[-342,-186],[-342,-62]])
  g.lineCap='round';g.lineJoin='round'
  for(let width of [14,8])for(let s of streets)line(s,width===14?'#0c2131':'#8798a1',width)
  const label=(title,x,z,color,size=15)=>{
    g.font='600 '+(size*1.48)+'px system-ui';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
    g.strokeStyle='#132738';g.lineWidth=4;g.strokeText(title,x,z);g.fillText(title,x,z)}
  label('STOCKMANN',-758,-138,'#cad7df',12)
  label('KAISANIEMI',-486,-504,'#88a4b8',14)
  label('KRUUNUNHAKA',-103,-396,'#88a4b8',14)
  label('Aleksanterinkatu',-505,-205,'#adc1cd',12)
  label('Rautatientori',-637,-405,'#c7d7e1',12)
  label('ULLANLINNA',-192,594,'#88a4b8',14)
  label('ETELÄSATAMA',209,230,'#72b3d2',13)
  for(let [key,name,x,z,dx,dz] of destinations){
   line([[x,z],[x+dx,z+dz]],'#ffce89',1.8)
   g.beginPath();g.arc(x,z,7,0,Math.PI*2);g.fillStyle='#ffbf73';g.fill()
   label(key.toUpperCase()+' · '+name,x+dx,z+dz,'#ffce89',16)}
  const here=ride?ride.position:pos
  g.save();g.translate(here.x,here.z);g.rotate(ride?-ride.rotation.y:-yaw)
  g.beginPath();g.arc(0,0,16,0,Math.PI*2);g.fillStyle='#0084a8';g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.stroke()
  g.beginPath();g.moveTo(0,-11);g.lineTo(9,8);g.lineTo(0,4);g.lineTo(-9,8);g.fillStyle='white';g.fill()
  g.restore()
 }
 return {get open(){return panel.open},toggle(){
  if(panel.open){panel.close();return}
  keys.clear();document.exitPointerLock?.();draw();panel.showModal()
 }}
}
