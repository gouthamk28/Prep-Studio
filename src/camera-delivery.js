let faceEngine
function loadFace(){
return faceEngine ||= (async()=>{
let root='https://unpkg.com/@mediapipe/tasks-vision@0.10.22-rc.20250304'
const {FaceLandmarker,FilesetResolver}=await import(root+'/vision_bundle.mjs').catch(()=>{root=root.replace('unpkg.com','cdn.jsdelivr.net/npm');return import(root+'/vision_bundle.mjs')})
return FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(root+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'IMAGE',numFaces:1})
})().catch(e=>{faceEngine=null;throw e})
}
function gaze(p){
const eye=(a,b,c,d,i)=>{
const width=Math.abs(p[a].x-p[b].x),height=p[d].y-p[c].y
if(width<.018||height<width*.21)return null
return [(p[i].x-(p[a].x+p[b].x)/2)/width,(p[i].y-p[c].y)/height]
}
const a=eye(33,133,159,145,468),b=eye(362,263,386,374,473)
if(!a||!b)return null
const turn=(p[1].x-p[33].x)/(p[263].x-p[33].x)
return turn>.32&&turn<.68&&Math.abs(a[0]+b[0])<.23&&a[1]+b[1]>.44&&a[1]+b[1]<1.28
}
function observeCamera(rec,stream){
const s=rec.stats={frames:0,seen:0,aligned:0}
const v=document.createElement('video')
v.muted=true;v.playsInline=true;v.srcObject=stream
let timer
rec.addEventListener('stop',()=>{clearInterval(timer);v.srcObject=null},{once:true})
Promise.all([loadFace(),v.play()]).then(([model])=>{
if(rec.state==='inactive')return
timer=setInterval(()=>{
if(v.readyState<2||rec.state!=='recording')return
try{
s.frames++
const p=model.detect(v).faceLandmarks[0],hit=p?gaze(p):null
if(hit!==null){s.seen++;s.aligned+=Number(hit)}
}catch{clearInterval(timer);s.error=true}
},450)
}).catch(()=>s.error=true)
}
const cameraData=new Map()
function clipURL(blob,rec){
const url=URL.createObjectURL(blob)
cameraData.set(url,rec.stats)
if(cameraData.size>15)cameraData.delete(cameraData.keys().next().value)
return url
}
function maximum(seconds,n){
return seconds<15||n<30?0:seconds<22||n<45?3:seconds<30||n<60?4:5
}
function typedMaximum(n){
return n<30?0:n<45?3:n<60?4:5
}
function eyeGrade(s,seconds,limit){
if(!limit||!s||s.error||s.seen<24||s.seen<seconds*1.45||s.seen<s.frames*.7)return 0
const ratio=s.aligned/s.seen
return Math.min(limit,ratio>=.9&&s.seen>=50&&s.seen>=seconds*1.75?5:ratio>=.76?4:ratio>=.58?3:ratio>=.35?2:1)
}
function delivery(j,a){
if(!a)return null
const limit=maximum(j.duration,a.eligibleWords)
const s=cameraData.get(j.url),h=N.createElement
const good=eyeGrade(s,j.duration,limit)
const pct=good?Math.round(100*s.aligned/s.seen):0
const eyeText=good?pct+'% of '+s.seen+' readable samples faced the lens. '+(pct<65?'Move notes next to the camera and return to the lens after each glance.':'Keep returning to the lens as you finish each point.'):s?.error?'Camera analysis unavailable. Check the model download and retry next take.':'Too few clear eye samples. Face the light and keep both eyes in frame.'
const enough=limit>0
const fillers=(j.text?.match(/\b(um+|uh+|erm+|ah+)\b/gi)||[]).length
const pauses=j.pauses||0
const grade=enough?Math.min(limit,Math.max(1,5-(a.pace<85||a.pace>195?2:a.pace<105||a.pace>170?1:0)-Math.min(2,Math.floor(fillers*35/a.n))-Math.min(2,Math.ceil(pauses*25/j.duration)))):0
return h('div',{style:{background:'var(--secondary)',borderRadius:12,padding:14,margin:'12px 0',fontSize:14}},
h('strong',null,'Eye contact · '+(good?good+'/5':'Unscored')),h('p',null,eyeText),
h('strong',{style:{display:'block',marginTop:10}},'Delivery · '+(grade?grade+'/5':'Unscored')),
h('p',null,enough?a.pace+' words/min · '+pauses+' pauses over 2s · '+fillers+' fillers in transcript. '+(a.pace>170?'Slow down at transitions.':a.pace<105?'Rehearse a shorter opening to build momentum.':pauses?'Practise linking your points with a brief transition.':fillers?'Replace filler sounds with a short breath.':'Keep this rhythm and emphasize your conclusion.'):'Needs at least 15 seconds and 30 words.'),
h('small',null,'Lens alignment is approximate. Lighting, glasses and camera position can affect the estimate.'))
}
function gaps(samples){
let count=0,quiet=0,started=false
for(let i=0;i+1600<=samples.length;i+=1600){
let energy=0
for(let k=i;k<i+1600;k++)energy+=samples[k]**2
if(energy/1600<.00004)quiet++
else{if(started&&quiet>20)count++;started=true;quiet=0}
}
return count
}
