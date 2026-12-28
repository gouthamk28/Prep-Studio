const mc=[
['Story structure','I faced a challenge, took action and achieved a result.',/result|finally|ended up|as a result|led to|outcome|eventually|improved|achieved/i,'Start with the challenge, describe your decision, then state what changed.'],
['Specific detail','My role on the team involved a specific task and a measurable outcome.',/\d|weeks?|months?|days?|hours?|percent|students|members|teammate/i,'Name your role and give a concrete before-and-after detail.'],
['Reflection','I learned from my mistake and changed how I approach similar situations.',/learn|realiz|taught|next time|since then|now I|changed my/i,'Finish with “Since then, I…” and describe a habit you actually changed.'],
['Competency fit','',/I (asked|led|built|tried|organized|suggested|created|decided|designed|helped|worked|started)/i,'Describe one action you personally took that demonstrates the requested competency.']]
const ca=[
['Perspective','I would listen privately and ask how they feel before assuming their intentions.',/listen|feel|ask|perspective|understand|assum/i,'Name two people affected and explain what each may need.'],
['Ethical reasoning','I need to balance fairness, safety, confidentiality and honesty.',/fair|ethic|honest|integrity|safety|confidential|privacy|responsib|respect/i,'Explain which two values compete here and why you prioritize one.'],
['Options','If the situation continued I would consider another option and its consequences.',/otherwise|if |alternativ|instead|unless|however/i,'Add an if–then plan for what you would do if your first step failed.'],
['Professionalism','I would stay calm, speak in private, seek guidance and follow up.',/private|follow up|calm|guidance|supervisor|support|nonjudg|bias/i,'Give a respectful opening sentence and explain when you would seek help.']]
const targets={
'mc-eng-1':'Name one person affected by your activity. What could they do afterwards that they could not do before? Explain what that taught you.',
'mc-eng-2':'What did you start without being asked? Describe the first obstacle and how you kept it going.',
'mc-collab-1':'Name the setback, the change you proposed and how your teammates responded.',
'mc-collab-2':'Describe the private question you asked the teammate and what they agreed to deliver.',
'mc-collab-3':'Give both proposals, the evidence you compared and how the team reached a decision.',
'mc-collab-4':'Describe one moment when your usual approach failed and how you adjusted it for someone else.',
'mc-inno-1':'State your prediction, what you measured and how the result changed your design.',
'mc-inno-2':'Name the usual method, why you challenged it and what your alternative achieved.',
'mc-inno-3':'Identify the overlooked problem, the person it affected and how you tested your fix.',
'mc-res-1':'Describe the failed plan, your first recovery step and what you would do differently now.',
'mc-res-2':'Quote the difficult feedback, then give an example of how you acted on it.',
'uoft-0':'Connect one hands-on experience to a specific engineering question you want to explore at U of T.',
'uoft-1':'State your teammate’s objection and the test that helped you choose between approaches.',
'uoft-2':'Explain who struggles at the entrance, compare two fixes and say how you would measure accessibility after rainfall.',
'uoft-3':'Give a numerical estimate. State occupancy and cycling assumptions, show the calculation and explain how you would verify it.',
'uoft-4':'Describe the first failure, the single change you tested and how you compared the results.',
'uoft-5':'Name the risk of skipping the test and propose a safe alternative you could offer by the deadline.',
'cs-ai-work':['Describe how you would check the course rules and ask about the writing without accusing anyone.','Explain what evidence would justify involving the instructor and when a private conversation would be enough.'],
'cs-copy':['Give the words you would use to decline sharing your work and offer legitimate help.','Explain how you would acknowledge the pressure while keeping your boundary.'],
'cs-credit':['Give a sentence that clarifies your contribution in the meeting without attacking a colleague.','Explain how you would privately agree on credit for future work.'],
'cs-dismissive':['Say how you would intervene immediately and then check on the client.','Give the client a choice about how you help and explain how you would protect their dignity.'],
'cs-budget':['Give a fair allocation rule and use it to justify how you would split the $500.','Explain the decision to the group receiving less and offer one practical alternative.'],
'cs-safety':['Explain what you would stop and what must happen before work resumes.','Give the exact words you would use to address the skipped check without blaming a teammate.'],
'cs-secret':['Show how you would listen, check immediate safety and explain the limits of confidentiality.','Explain what would change your decision to involve someone else and how you would tell your friend.'],
'cs-ai-policy':['Take a position and distinguish two uses of AI that should be treated differently.','Give an example of an allowed use and explain how to assess each student’s own work.']
}
const vague=[
'I think it is very important to communicate and work well with everyone and always try your best.',
'I would consider all the different factors and make the best possible decision for everyone involved.',
'I learned a lot from this experience and it really helped me grow as a person.',
'There are many different things to think about and it depends on the situation. I really care about this.',
'I am passionate about engineering and teamwork and I want to make a positive impact on the world.'
]
const chunks=s=>(s.match(/[^.!?]+[.!?]*/g)||[s]).flatMap(x=>x.trim().match(/(?:\S+\s*){1,28}/g)||[]).filter(Boolean).slice(0,22)
async function quality(j,rows,prompt,ref,text,n,count){
const t=j.task,cas=j.q!=null,design=t.uoft&&['uoft-2','uoft-3','uoft-5'].includes(t.id)
const goal=targets[t.id],target=(cas?goal?.[j.q]:goal)||prompt
const parts=chunks(text),examples=chunks(ref).filter(x=>x.split(/\s+/).length>=6).slice(0,9)
const lines=[prompt,target,cas?t.scenario:t.focus,ref,...rows.map(x=>x[1]||prompt),...vague,...examples,...parts]
const vec=[]
for(let i=0;i<lines.length;i+=10)vec.push(...await predict({lines:lines.slice(i,i+10)}))
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const sim=(a,b)=>Math.max(...vec.slice(a,b).map(x=>dot(x,current)))
let current
const start=8+vague.length,end=start+examples.length
const action=/\b(?:i|we)\s+(?:(?:would|could|will|first|then|also|personally|decided to|had to|would first)\s+){0,3}(?:ask|speak|talk|say|said|check|test|compar|build|built|call|writ|wrot|measur|explain|offer|chang|assign|design|creat|report|rais|collect|count|invited|organis|organiz|stop|refus|suggest|propos|meet|met|split|listen|tell|told|show|start|work|volunteer|help|run|ran|set|mov|lead|led|tri|try|reach|plan|request|document|bring|share|give|gave|demonstrat|remov|replac|add|use|notic|estimat|assum|calculat|allocat|support|recommend|learn|find|found)\w*/i
const why=/\b(because|so that|since|instead|otherwise|rather than|which meant|to avoid|to prevent|if|would mean|risk|could cause|but|so)\b/i
const outcome=/\b(result|after|next|finally|now|since then|led to|learned|realised|realized|improved|went from|reduced|increased|finished|completed|became|able to|could now|changed|taught|ended up|first time|by the end|managed|returned|without help|no longer|passed|won)\b/i
const measure=/\b(\d+|twice|half|percent|hours?|weeks?|months?|students?|dollars?|minutes?|second|three|four|five|six|seven|eight|nine|ten)\b/i
const seen=new Set()
const evidence=parts.map((piece,i)=>{
current=vec[end+i]
const topical=sim(0,4),generic=sim(8,start),specific=sim(start,end),echo=dot(current,vec[0])>.88
const key=piece.toLowerCase().replace(/\W/g,'')
const duplicate=seen.has(key)||vec.slice(end,end+i).some(v=>dot(current,v)>.91)
seen.add(key)
const boilerplate=/\b(?:learned a lot|grow as a person|try (?:my|our|your|their) best|do (?:my|our|your|their) best|make a (?:big |positive )?difference|made a (?:big |positive )?difference|best possible|different perspectives|everyone feels|really important|it matters a lot|important to (?:listen|communicate|understand|work)|passionate about helping|always believed|consider all|right thing to do)\b/i.test(piece)
const concrete=(!boilerplate||measure.test(piece)&&action.test(piece))&&piece.trim().split(/\s+/).length>=5&&!echo&&!duplicate&&generic<.63&&generic<Math.max(topical,specific)+.14
const features=[action.test(piece),why.test(piece),outcome.test(piece),measure.test(piece)]
return {piece,boilerplate,topical,specific,generic,concrete,features,echo,duplicate,match:rows.map((x,k)=>dot(current,vec[4+k]))}
})
const solid=evidence.filter(x=>x.concrete&&x.features.some(Boolean))
const relevant=evidence.filter(x=>x.concrete&&(x.topical>=.28||x.specific>=.35))
const has=k=>solid.some(x=>x.features[k])
const fit=Math.max(0,...relevant.map(x=>x.topical))
const linked=solid.some(x=>x.topical>=.26||x.specific>=.32)
const reason=has(1),act=has(0),result=has(2),detail=has(3)
const enough=solid.length>=2&&linked&&relevant.length>=1
const full=act&&reason&&(cas||design?solid.length>=3:result)
const low=evidence.filter(x=>x.generic>.55).length>=evidence.length*.55||!solid.length||!relevant.length||!linked
const cap=Math.min(j.typed?typedMaximum(count):maximum(j.duration,count),low?1:!enough||solid.length/evidence.length<.25?2:!full||fit<.33?3:solid.length<4||relevant.length<2||fit<.42?4:5)
const points=x=>Math.min(cap,Math.max(1,Math.round(x)))
const scores=rows.map(([label,anchor,re,tip],k)=>{
const support=solid.filter(x=>re.test(x.piece)||x.match[k]>.34)
const best=Math.max(0,...solid.map(x=>x.match[k]))
const bonus=cas?[act,reason,reason,act]:[act&&reason,detail,result,fit>.4]
return {label,score:points(1+Math.min(1.4,best*2)+(support.length?1:0)+(support.length>1?.6:0)+(bonus[k]?.85:0)),tip}
})
const pace=j.typed?0:Math.round(60*n/j.duration)
scores.push({label:'Communication',score:points(1+Number(act)+Number(reason)+Number(relevant.length>=2)+Number(full&&solid.length>=4&&evidence.every(x=>!x.duplicate))),tip:'Lead with your decision, then give the reason and the consequence.'})
const ranked=[...scores].sort((a,b)=>a.score-b.score)
const weakness=x=>x.generic-x.topical+Number(x.echo||x.duplicate)+Number(!x.concrete)
const weak=evidence.slice().sort((a,b)=>weakness(b)-weakness(a))[0]
const missing=weak.echo?'This repeats the question. Give your own answer first.':weak.duplicate?'This repeats an earlier point. Replace it with new evidence.':low?'This answer needs a specific decision and a reason. Replace the general claim with what you did or would do, and who it affects.':!act?'Who did what? Name your own decision and the person or problem it affected.':!reason?'Explain why you chose that step over another option.':!cas&&!design&&!result?'Describe what changed after your action and what you learned.':ranked[0].tip
const draft=draftAnswer(text,t,j.q,evidence.map((x,i)=>({generic:x.generic,boilerplate:x.boilerplate,duplicate:x.duplicate,echo:x.echo,fit:dot(vec[end+i],vec[0])})),target)
return {eligibleWords:count,scores,avg:(scores.reduce((a,b)=>a+b.score,0)/5).toFixed(1),pace,n,quote:weak.piece.trim(),tips:[missing,target],draft,best:ranked[4].label}
}

async function assess(j){
j.error='';j.report=null;j.status='Comparing your answer with the practice rubric…';j.change()
try{
const cas=j.q!=null,t=j.task,text=(j.text||'').trim(),words=text.split(/\s+/).filter(Boolean),n=words.length
const tokens=text.toLowerCase().match(/[a-z0-9]+(?:['’][a-z]+)*/g)||[]
const useful=tokens.filter(x=>!/^(um+|uh+|erm+|ah+|hmm+|test|testing)$/.test(x))
if(!(j.typed?typedMaximum(useful.length):maximum(j.duration,useful.length))||new Set(useful).size<12||new Set(useful).size<useful.length*.18){
j.status='';j.error='Insufficient answer · No grades awarded. '+(j.typed?'Write at least 30 words for this response. ':'Record at least 15 seconds and 30 words. ')+'Avoid repeating the same phrase. Explain what you did, why and what changed.';j.change();return
}
const prompt=cas?t.questions[j.q]:t.prompt,ref=cas?t.samples[j.q]:t.sample
const rows=cas?ca:t.uoft?[
['Reasoning','I compared options and explained why I chose this approach.',/because|so |since|therefore|if |why|instead/i,'Explain why you chose your approach over one alternative.'],
mc[1],['Insight','I tested my assumption and learned what to change next.',/learn|test|assum|verify|check|changed/i,'Name one assumption and explain how you would check it.'],
['Relevance',prompt,/I |my |would/i,'Give your answer in one sentence before adding details.']]:mc
j.notice="";j.standard=j.report=await quality(j,rows,prompt,ref,text,n,useful.length);runCoach(j)
}catch(e){j.error=e.message==='short'?'Enter a longer answer to score it.':'Scoring model unavailable. Check your internet connection and retry.'}
j.status='';j.change()
}
