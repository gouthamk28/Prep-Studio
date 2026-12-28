function engine(){
let api,asr,embed,queue=Promise.resolve()
onmessage=e=>{queue=queue.then(async()=>{
const {id,audio,lines}=e.data
try{
if(!api){
let base='https://unpkg.com/@xenova/transformers@2.17.2/dist/';try{api=await import(base+'transformers.min.js')}catch{base='https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/';api=await import(base+'transformers.min.js')}api.env.backends.onnx.wasm.wasmPaths=base
api.env.allowLocalModels=false
api.env.backends.onnx.wasm.numThreads=1
}
if(audio){
asr ||= await api.pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en')
const result=await asr(audio,{chunk_length_s:25,stride_length_s:4})
postMessage({id,value:result.text})
}else{
embed ||= await api.pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2')
const v=await embed(lines,{pooling:'mean',normalize:true})
postMessage({id,value:v.tolist()})
}
}catch(e){postMessage({id,error:String(e)})}
})}
}
function newCoach(){return new Worker(URL.createObjectURL(new Blob(['('+engine.toString()+')()'],{type:'text/javascript'})))}
let worker,seq=0
function predict(input){
return new Promise((resolve,reject)=>{
const w=worker ||= newCoach(),id=++seq
function clear(){clearTimeout(timer);w.removeEventListener('message',receive);w.removeEventListener('error',fail)}
function fail(){clear();worker=null;reject(Error('Model unavailable'))}
function receive({data}){if(data.id!==id)return;clear();data.error?reject(Error(data.error)):resolve(data.value)}
const timer=setTimeout(fail,240000)
w.addEventListener('message',receive);w.addEventListener('error',fail);w.postMessage({...input,id})
})
}
const sessions=new Map()
function prepareReview(url,task,q){
if(!url)return
const job={url,task,q,change:()=>{}}
sessions.set(url,job)
if(sessions.size>12)sessions.delete(sessions.keys().next().value)
transcribe(job,url)
}
async function transcribe(j,url){
j.report=null;j.error='';j.blocked=false;j.text='';j.draft=null;j.status='Transcribing on this device… First use downloads the AI models.';j.change()
try{
const data=await (await fetch(url)).arrayBuffer()
const audio=await new OfflineAudioContext(1,1,16000).decodeAudioData(data)
j.duration=audio.duration
if(!(j.duration>=15)){
j.blocked=true;j.status='';j.error='Too short to grade · '+Math.floor(j.duration)+' seconds recorded. Try again with at least 15 seconds and 30 words. Give your answer, a specific example and the result.';j.change();return
}
const samples=audio.getChannelData(0);j.pauses=gaps(samples)
let active=0
for(let i=0;i+1600<=samples.length;i+=1600){
let e=0
for(let k=i;k<i+1600;k++)e+=samples[k]*samples[k]
if(e/1600>=.00004)active++
}
if(active<60){j.blocked=true;j.status='';j.error='Not enough audible speech to grade. Check the microphone and record a complete answer.';j.change();return}
if(!samples.some(x=>Math.abs(x)>.012))throw Error('silent')
j.text=(await predict({audio:samples})).replace(/\[[^\]]*\]|\([^)]*\)/g,' ').trim()
if(!j.text||/^(thank you[.!]?|thanks for watching[.!]?)$/i.test(j.text))throw Error('silent')
await assess(j)
}catch(e){j.status='';j.error=e.message==='silent'?'No clear speech detected. Check your microphone or enter your answer below.':'Could not transcribe. Check your connection and retry, or enter the transcript below.';j.change()}
}
