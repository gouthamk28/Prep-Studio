const fs=require('fs'),assert=require('node:assert/strict')
const s=fs.readFileSync('dist/index.html','utf8')
const slice=(from,to)=>{const a=s.indexOf(from),b=s.indexOf(to,a);assert(a>=0&&b>a,'missing slice anchor: '+from+' … '+to);return s.slice(a,b)}

// Local models keep the WebGPU engine and add a WASM (CPU) engine so they still run without WebGPU.
assert(s.includes("import('https://unpkg.com/@mlc-ai/web-llm@0.2.89/lib/index.js')"),'WebGPU WebLLM import missing')
assert(s.includes("q4f'+(half?'16':'32')+'_1-MLC'"),'WebGPU Qwen3.5 model id missing')
assert(s.includes("import('https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/index.min.js')"),'wllama CDN import missing')
assert(s.includes('https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/wasm/wllama.wasm'),'wllama wasm path missing')
assert(s.includes('Qwen3.5-0.8B-Q4_K_M.gguf')&&s.includes('Qwen3.5-2B-Q4_K_M.gguf'),'CPU Qwen3.5 GGUF models missing')
assert(s.includes("chat_template_kwargs:{enable_thinking:false}"),'CPU thinking disabled flag missing')
assert(s.includes('messages:req.cpuMessages||req.messages'),'CPU engine must use the explicit-schema prompt')
assert(!/api\.openai|api\.anthropic|generativelanguage\.googleapis|api\.mistral/i.test(s),'external generation API found')

// CPU prompt: explicit JSON contract with the same 10 keys, speech/written wording and no schema drift.
const coaching=Function(slice('function coachingRequest(','const modelSizes=')+';return coachingRequest')()
const task={prompt:'Prompt?',sample:'Sample',scenario:'Scene',questions:['Q1?','Q2?'],samples:['S1','S2']}
const speech=coaching(task,0,'hello there','Rubric',false),typed=coaching(task,0,'hello there','Rubric',true)
const keys=['quote','critique','next','rewrite','gap','grade1','grade2','grade3','grade4','grade5']
for(const [req,source,draft,other] of [[speech,'transcript','spoken answer','written answer'],[typed,'response','written answer','spoken answer']]){
  assert.equal(req.cpuMessages.length,2)
  const sys=req.cpuMessages[0].content
  assert(sys.includes('Return ONE compact JSON object and nothing else'),'CPU prompt must demand one JSON object')
  assert(sys.includes(`short verbatim weak phrase from the ${source}`),'CPU quote wording wrong')
  assert(sys.includes(`first-person ${draft}`)&&!sys.includes(other),'CPU draft wording wrong')
  assert(sys.includes('Do not add, remove or rename keys'),'CPU key stability rule missing')
  assert(sys.includes('Never invent outcomes, examples, motives, numbers or credentials'),'CPU grounding rule missing')
  assert.deepEqual(Object.keys(JSON.parse(sys.match(/\{[^\n]*\}/)[0])),keys,'CPU JSON template keys changed')
  assert.equal(req.cpuMessages[1],req.messages[1],'CPU user payload must match the WebGPU payload')
}
assert.equal(JSON.parse(speech.cpuMessages[1].content).question,'Q1?')
assert.equal(JSON.parse(speech.cpuMessages[1].content).wordLimit,100)
assert.equal(JSON.parse(typed.cpuMessages[1].content).wordLimit,100)
assert.equal(JSON.parse(coaching({prompt:'Written prompt?',sample:'Sample'},null,'hi','Rubric',true).cpuMessages[1].content).question,'Written prompt?')

const probeSrc=slice('async function probeGpu(){','async function startGpuCoach(')
const makeProbe=navigator=>{
  const state={gpu:null}
  const probe=Function('navigator','inform','coachEpoch','gpuProbePlaceholder',`
    let gpuProbe=null
    ${probeSrc}
    return probeGpu`)(navigator,v=>Object.assign(state,v),0,null)
  return {probe,state}
}
const switchSrc=slice('async function switchCoach(size){','function ModelSettings(){')
const cpuModels={'0.8':'cpu-0.8.gguf','2':'cpu-2.gguf'}
async function makeSwitch({adapter,gpuFails,cpuFails}){
  const calls={gpu:[],cpu:[],unload:[]},store={},warns=[]
  const localStorage={removeItem:k=>{delete store[k]},setItem:(k,v)=>{store[k]=String(v)},getItem:k=>store[k]??null}
  const fakeConsole={warn:(...a)=>warns.push(a.map(String).join(' ')),log(){},error(){}}
  const probeGpu=async()=>adapter
  const startGpuCoach=async(size,epoch)=>{calls.gpu.push(size);if(gpuFails)throw Error('gpu failed');return {mode:'webgpu',size,chat:async()=>'',abort(){},unload:async()=>{calls.unload.push('gpu:'+size)}}}
  const startCpuCoach=async(size,epoch)=>{calls.cpu.push(size);if(cpuFails)throw Error('cpu failed');return {mode:'cpu',size,chat:async()=>'',abort(){},unload:async()=>{calls.unload.push('cpu:'+size)}}}
  const build=Function('probeGpu','startGpuCoach','startCpuCoach','cpuModels','localStorage','console',`
    let loadedCoach=null,coachEpoch=0
    const coachState={size:'',mode:'',gpu:null,message:'',busy:false,ready:false}
    const inform=v=>Object.assign(coachState,v)
    ${switchSrc}
    return {switchCoach,coachState,getLoaded:()=>loadedCoach}`)
  const api=build(probeGpu,startGpuCoach,startCpuCoach,cpuModels,localStorage,fakeConsole)
  return {...api,calls,store}
}

const main=async()=>{
  // probeGpu: no navigator.gpu, or no adapter at any preference, resolves null and reports unavailable.
  let p=makeProbe({})
  assert.equal(await p.probe(),null);assert.equal(p.state.gpu,false)
  p=makeProbe({gpu:{requestAdapter:async()=>null}})
  assert.equal(await p.probe(),null);assert.equal(p.state.gpu,false)
  // probeGpu: tries other preference/fallback options when the first request returns null.
  const tried=[],adapter={features:new Set(['shader-f16'])}
  p=makeProbe({gpu:{requestAdapter:async o=>{tried.push(o);return tried.length===3?adapter:null}}})
  assert.equal(await p.probe(),adapter);assert.equal(p.state.gpu,true)
  assert.deepEqual(tried[0],{powerPreference:'high-performance'})
  assert.equal(tried.length,3)
  assert.equal(await p.probe(),adapter);assert.equal(tried.length,3,'probe result must be memoised')

  // No WebGPU + 0.8B: WebGPU is skipped and the CPU engine (wllama) loads.
  let m=await makeSwitch({adapter:null})
  await m.switchCoach('0.8')
  assert.deepEqual(m.calls.gpu,[]);assert.deepEqual(m.calls.cpu,['0.8'])
  assert.equal(m.coachState.ready,true);assert.equal(m.coachState.mode,'cpu');assert.equal(m.coachState.size,'0.8')
  assert.equal(m.coachState.busy,false);assert.equal(m.store.studioModel,'0.8')
  assert(m.coachState.message.includes('CPU'));assert(!m.coachState.message.includes('WebGPU unavailable'))
  assert.equal(m.getLoaded().mode,'cpu')

  // No WebGPU + 2B also runs on CPU.
  m=await makeSwitch({adapter:null})
  await m.switchCoach('2')
  assert.deepEqual(m.calls.cpu,['2']);assert.equal(m.coachState.mode,'cpu');assert.equal(m.store.studioModel,'2')

  // No WebGPU + 4B: clear guidance to pick a CPU-capable size; standard grading untouched.
  m=await makeSwitch({adapter:null})
  await m.switchCoach('4')
  assert.deepEqual(m.calls.cpu,[]);assert.equal(m.coachState.ready,false)
  assert(m.coachState.message.includes('WebGPU')&&m.coachState.message.includes('0.8B or 2B')&&m.coachState.message.includes('Standard grading stays on'))
  assert.equal(m.store.studioModel,undefined)

  // WebGPU present + 4B: WebLLM path unchanged, no CPU download.
  m=await makeSwitch({adapter,})
  await m.switchCoach('4')
  assert.deepEqual(m.calls.gpu,['4']);assert.deepEqual(m.calls.cpu,[])
  assert.equal(m.coachState.mode,'webgpu');assert.equal(m.store.studioModel,'4')

  // WebGPU present but the WebGPU engine fails to start + 0.8B: falls back to CPU automatically.
  m=await makeSwitch({adapter,gpuFails:true})
  await m.switchCoach('0.8')
  assert.deepEqual(m.calls.gpu,['0.8']);assert.deepEqual(m.calls.cpu,['0.8'])
  assert.equal(m.coachState.ready,true);assert.equal(m.coachState.mode,'cpu');assert.equal(m.store.studioModel,'0.8')

  // WebGPU engine fails for 4B/9B (no CPU version offered): reports the failure, no CPU attempt.
  m=await makeSwitch({adapter,gpuFails:true})
  await m.switchCoach('9')
  assert.deepEqual(m.calls.cpu,[]);assert.equal(m.coachState.ready,false)
  assert(m.coachState.message.includes('Standard grading stays on'))

  // Generic load failure keeps standard grading and clears the remembered size.
  m=await makeSwitch({adapter:null,cpuFails:true})
  await m.switchCoach('0.8')
  assert.equal(m.coachState.ready,false);assert.equal(m.store.studioModel,undefined)
  assert(m.coachState.message.includes('Model could not load')&&m.coachState.message.includes('Standard grading stays on'))

  // Use standard unloads the active engine.
  m=await makeSwitch({adapter:null})
  await m.switchCoach('0.8')
  await m.switchCoach('')
  assert.deepEqual(m.calls.unload,['cpu:0.8']);assert.equal(m.coachState.ready,false)
  assert.equal(m.coachState.size,'');assert.equal(m.store.studioModel,undefined)

  console.log('Verified local model runtime: WebGPU path, CPU WASM fallback, model URLs, guidance and failure safety.')
}
main().catch(e=>{console.error(e);process.exit(1)})
