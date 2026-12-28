const fs=require('fs'),assert=require('node:assert/strict')
const s=fs.readFileSync('dist/index.html','utf8')
const slice=(from,to)=>{const a=s.indexOf(from),b=s.indexOf(to,a);assert(a>=0&&b>a,'missing slice anchor: '+from+' … '+to);return s.slice(a,b)}

// Tab icon and theme colour are embedded in the single-file build.
assert(/<link\s+rel="icon"[^>]*type="image\/svg\+xml"[^>]*href="data:image\/svg\+xml,/.test(s),'inline SVG favicon missing')
assert(s.includes('<meta name="theme-color" content="#7a003d" />'),'theme colour missing')
assert(!s.includes('rel="icon" href="http'),'favicon must not depend on an external file')

// Typed and written answers use the same strict word-count floors as spoken answers.
const caps=Function(slice('function maximum(seconds,n){','function eyeGrade')+';return {maximum,typedMaximum}')()
assert.equal(caps.typedMaximum(29),0)
assert.equal(caps.typedMaximum(30),3)
assert.equal(caps.typedMaximum(44),3)
assert.equal(caps.typedMaximum(45),4)
assert.equal(caps.typedMaximum(59),4)
assert.equal(caps.typedMaximum(60),5)
assert.equal(caps.maximum(15,30),3)

// Local model prompt keeps the speech wording for video and uses response/written wording for typed answers.
const coaching=Function(slice('function coachingRequest(','const modelSizes=')+';return coachingRequest')()
const task={prompt:'Prompt?',sample:'Sample',scenario:'Scene',questions:['Q1?','Q2?'],samples:['S1','S2']}
const speech=coaching(task,0,'hello there','Rubric',false)
const typed=coaching(task,0,'hello there','Rubric',true)
const speechSys=speech.messages[0].content,typedSys=typed.messages[0].content
assert(speechSys.includes('Read the transcript carefully.')&&speechSys.includes('first-person spoken answer')&&speechSys.includes('Do NOT copy the transcript.'))
assert(typedSys.includes('Read the response carefully.')&&typedSys.includes('first-person written answer')&&typedSys.includes('Do NOT copy the response.')&&!typedSys.includes('spoken answer'))
assert.equal(JSON.parse(typed.response_format.schema).required.length,10)
assert.equal(JSON.parse(typed.messages[1].content).question,'Q1?')
assert.equal(JSON.parse(typed.messages[1].content).wordLimit,100)
const written=coaching({prompt:'Written prompt?',sample:'Sample'},null,'hello there','Rubric',true)
assert.equal(JSON.parse(written.messages[1].content).question,'Written prompt?')
assert.equal(JSON.parse(written.messages[1].content).wordLimit,170)

// Both typed entry points mount the shared feedback component.
assert(s.includes('f==="text"&&d.jsx(TypedReview,{items:[0,1].map('),'Casper typed feedback not wired')
assert(s.includes('M&&d.jsx(TypedReview,{items:[{text:y,task:r,q:null,onText:k}]})'),'McMaster written feedback not wired')

const words=n=>Array.from({length:n},(_,i)=>'decision'+i).join(' ')
const main=async()=>{
const calls=[]
const api=Function('maximum','typedMaximum','draftAnswer','predict','runCoach',slice('const mc=[','function draftAnswer(')+';return {assess}')(
  caps.maximum,caps.typedMaximum,()=>({body:'draft body',gaps:[]}),async({lines})=>lines.map(()=>[1,0]),j=>calls.push(j))
const scenario={id:'test-cs',scenario:'A scenario',questions:['Q1?','Q2?'],samples:['sample one','sample two'],strongPoints:['a','b']}

// Typed Casper answer: scored with Casper rubric, no speaking pace, Qwen queue invoked.
const casperJob={typed:true,q:0,task:scenario,text:words(70),change:()=>{}}
await api.assess(casperJob)
assert.equal(casperJob.error,'')
assert(casperJob.report&&casperJob.report===casperJob.standard)
assert.equal(casperJob.report.pace,0)
assert.equal(casperJob.report.n,70)
assert.equal(casperJob.report.scores.length,5)
assert.equal(casperJob.report.scores[0].label,'Perspective')
assert(casperJob.report.scores.every(x=>x.score>=1&&x.score<=1),'constant generic text must stay capped at 1')
assert.equal(calls.length,1)

// Written McMaster answer: scored with McMaster rubric and capped by typed length.
const writtenTask={id:'test-mc',prompt:'Tell us about a decision.',sample:'A model sample answer.',strongPoints:['a','b']}
const writtenJob={typed:true,q:null,task:writtenTask,text:words(70),change:()=>{}}
await api.assess(writtenJob)
assert.equal(writtenJob.error,'')
assert.equal(writtenJob.report.scores[0].label,'Story structure')
assert.equal(writtenJob.report.pace,0)
assert.equal(calls.length,2)

// Short or repetitive typed answers get no grades and are not sent to the coach.
const shortJob={typed:true,q:0,task:scenario,text:'I would ask the teammate privately what happened.',change:()=>{}}
await api.assess(shortJob)
assert.equal(shortJob.report,null)
assert(shortJob.error.includes('Write at least 30 words for this response.'))
const repeatJob={typed:true,q:0,task:scenario,text:Array(45).fill('team').join(' '),change:()=>{}}
await api.assess(repeatJob)
assert.equal(repeatJob.report,null)
assert(repeatJob.error.includes('Insufficient answer'))
assert.equal(calls.length,2)

// Video message and rules are unchanged.
const videoJob={q:0,task:scenario,text:words(70),duration:10,change:()=>{}}
await api.assess(videoJob)
assert.equal(videoJob.report,null)
assert(videoJob.error.includes('Record at least 15 seconds and 30 words.'))
assert.equal(calls.length,2)
}
main().then(()=>console.log('Verified favicon, typed Casper and written grading, strict word floors, typed Qwen prompt and video guard.')).catch(e=>{console.error(e);process.exit(1)})
