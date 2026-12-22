function motorSound(){
 const ctx=new AudioContext(),master=ctx.createGain(),engine=ctx.createGain(),noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 master.gain.value=.18;master.connect(ctx.destination)
 engine.gain.value=0;engine.connect(master)
 const pipes=[1,1.51,2,3.012].map((multiple,i)=>{
 let o=ctx.createOscillator(),gain=ctx.createGain()
 o.type=i?'sine':'triangle';gain.gain.value=.48/(1+i*.7)
 o.connect(gain);gain.connect(engine);o.start();return o})
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const grit=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),tires=ctx.createGain()
 grit.buffer=noise;grit.loop=true;filter.type='bandpass';filter.Q.value=1.6
 tires.gain.value=0;grit.connect(filter);filter.connect(tires);tires.connect(master);grit.start()
 function update(active,v,gas,slip,winter){
 let t=ctx.currentTime,gear=Math.floor(v/11),freq=39+v*7.7/(1+gear*.37)+Math.abs(gas)*14
 pipes.forEach((o,i)=>o.frequency.setTargetAtTime(freq*[1,1.51,2,3.012][i],t,.087))
 engine.gain.setTargetAtTime(active?.23+.38*Math.abs(gas):0,t,.09)
 filter.frequency.setTargetAtTime((winter?710:1180)+slip*540,t,.04)
 tires.gain.setTargetAtTime(active?slip*.72+v*.002:0,t,.055)
 }
 update.bump=v=>{
 const src=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime
 src.buffer=noise;tone.frequency.value=650;tone.frequency.exponentialRampToValueAtTime(80,now+.22)
 gain.gain.value=Math.min(3,v*.23);gain.gain.exponentialRampToValueAtTime(.001,now+.32)
 src.connect(tone);tone.connect(gain);gain.connect(master);src.start();src.stop(now+.33)
 }
 return update}
let motor,muted=false
addEventListener('keydown',e=>{
 if(e.code==='KeyM'&&!e.repeat)muted=!muted
 if(!motor&&window.AudioContext)motor=motorSound()
})
addEventListener('blur',()=>motor?.(false,0,0,0,false))
