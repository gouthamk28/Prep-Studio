function draftAnswer(text,task,q,signals,target){
const cas=q!=null,technical=['uoft-2','uoft-3','uoft-5'].includes(task.id)
const clean=s=>s.trim().replace(/\b(?:umm+|um|uh+|erm+|you know|basically|as I mentioned|to be honest)\b[,\s]*/gi,' ')
.replace(/^(?:so|yeah|okay|well|and then|and|like|I guess|I mean|I think that|I would say that|the thing is that)[,\s]+/i,'')
.replace(/\b(?:I was able to|I managed to) (help|work|build|find|make|take|give|show|teach|lead|create|organize|solve|finish|complete|improve|reduce|increase|test|ask|change|learn|design)\b/gi,(_,v)=>'I '+({build:'built',find:'found',make:'made',take:'took',give:'gave',show:'showed',teach:'taught',lead:'led'}[v.toLowerCase()]||v.toLowerCase().replace(/e$/,'')+'ed'))
.replace(/\bI made the decision to\b/gi,'I decided to').replace(/\bthe reason (?:for this|why) (?:was|is) (?:because|that)\b/gi,'because')
.replace(/\bin order to\b/gi,'to').replace(/\bdue to the fact that\b/gi,'because')
.replace(/\bwhat I learned from (?:this|that)(?: experience)? (?:was|is) that\b/gi,'I learned that')
.replace(/\bI would make sure to\b/gi,'I would').replace(/\bI would\b/g,'I’d')
.replace(/\b(I|we|the|and|to|would)(?:[,\s]+\1)+\b/gi,'$1').replace(/\bi\b/g,'I')
.replace(/\s+([,.!?])/g,'$1').replace(/\s+/g,' ').replace(/^[ ,]+|[ ,]+$/g,'').trim()
const cap=x=>x.replace(/^[a-z]/,v=>v.toUpperCase())
const finish=x=>cap(x)+(/[.!?]["”]?$/.test(x)?'':'.')
const input=text.replace(/(\d)\.(?=\d)/g,'$1∯').replace(/\b(Mr|Mrs|Dr|Ms|Prof)\./g,'$1∯')
const sentences=input.match(/[^.!?]+[.!?]*["”]?/g)||[input]
const items=[]
let pos=0
for(const raw of sentences){
const bits=chunks(raw),group=signals.slice(pos,pos+bits.length)
pos+=bits.length
const s=clean(raw.replaceAll('∯','.'))
if(!s||/^(?:thank you|thanks|that’s it|that's it|testing|hello)[.!?]*$/i.test(s))continue
const generic=group.length&&group.every(x=>x.boilerplate||x.generic>.55||x.echo||x.duplicate)
if(items.some(x=>x.s.toLowerCase()===s.toLowerCase())||group.length&&group.every(x=>x.duplicate||x.echo))continue
const strong=/\d|\b(?:because|instead|after|before|when|asked|built|noticed|if|unless|told|decided|created|organized|changed|measured|tested)\b/i.test(s)
const rank=Math.max(0,...group.map(x=>x.fit-x.generic*.55))+(strong?.34:0)
items.push({s:finish(s),generic:generic&&(!strong||group.every(x=>x.boilerplate)),rank})
}
let picked=items.filter(x=>!x.generic)
if(picked.length&&picked.every(x=>x.rank<.12))picked=[]
if(!picked.length&&items.length)picked=[items.slice().sort((a,b)=>b.rank-a.rank)[0]]
const budget=cas?125:230
while(picked.length>3&&picked.reduce((n,x)=>n+x.s.split(/\s+/).length,0)>budget){
const cut=picked.slice(1,-1).sort((a,b)=>a.rank-b.rank)[0]
picked=picked.filter(x=>x!==cut)
}
const lines=picked.map(x=>x.s
.replace(/^I have always cared about (.+?) because it matters a lot to me.*$/i,'I care about $1.')
.replace(/^Every (\w+) I /,'Every $1, I ')
.replace(/^Then we /,'We then ')
.replace(/^I (?:really )?think that /,'')
.replace(/^I was responsible for ([a-z]+ing) /,'My role was $1 ')
.replace(/^I learned to (.+)\.$/,'I took one lesson from this: $1.'))

const lesson=/^(?:I (?:took one lesson|learned|realized|learnt|realised)|This taught me|That taught me|Since then|Now I )/i
const action=/\b(?:I|we)(?:’d|'d| would| will| can)? (?:first |then |also )?(?:ask|spoke|speak|said|say|check|test|compar|build|built|call|writ|wrot|measur|explain|offer|chang|assign|design|creat|report|rais|collect|count|invite|organ|stop|refus|suggest|propos|meet|met|split|listen|tell|told|show|start|work|volunteer|help|run|ran|set|mov|lead|led|tri|try|reach|plan|request|document|bring|share|give|gave|demonstrat|remov|replac|add|use|estimat|assum|calculat|allocat|support|recommend|decid|made|took|taught|paired|drew|let|swap|initiat|wouldn|approach|talk)/i
if(!cas&&!technical&&lines.length>1&&lesson.test(lines[0]))lines.push(lines.shift())
if(cas&&lines.length>1&&/^(?:I think |It is |It’s |It would be )/i.test(lines[0])&&action.test(lines[1]))lines.unshift(lines.splice(1,1)[0])
const paragraphs=[]
for(let i=0;i<lines.length;i++){
let line=lines[i],next=lines[i+1]
if(next&&/^Because /i.test(next)&&/\.$/.test(line)){line=line.slice(0,-1)+' because '+next.slice(8);i++}
else if(next&&/^I (?:noticed|saw|found|realized) /.test(line)&&/^I (?:asked|changed|tried|suggested|decided|started|created|built|made|chose|proposed) /.test(next)&&line.length+next.length<195){
line='When I '+line.slice(2,-1)+', '+next;i++
}else if(next&&/^I (?:wanted|needed) to /.test(line)&&/^I (?:asked|changed|tried|suggested|decided|started|created|built|made|chose|proposed) /.test(next)&&line.length+next.length<180){
line='To '+line.slice(12,-1)+', '+next;i++
}
const prev=paragraphs.at(-1)
if(!prev||lesson.test(line)&&!/^Now I /.test(line)||prev.length>175||action.test(line)&&paragraphs.length===1&&!action.test(prev))paragraphs.push(line)
else paragraphs[paragraphs.length-1]+=' '+line
}
const body=paragraphs.join('\n\n')
const gaps=[]
if(!body||picked.every(x=>x.generic))gaps.push(target, 'Add your own decision and the outcome to the transcript, then rescore.')
else{
if(!action.test(body))gaps.push(cas?'What would you say or do first?':technical?'Which option would you choose or test?':'What specific step did you personally take?')
if(!/\b(because|so that|since|instead|otherwise|rather than|to avoid|to prevent|risk|so|to help|to make|needed to|wanted to)\b|(?:^|\n)To /i.test(body))gaps.push('Why did you choose that approach?')
if(cas&&!/\b(if|unless|otherwise|follow up|follow-up)\b/i.test(body))gaps.push('What would you do if your first step failed?')
if(technical&&!/\b(test|verify|measure|check|compare|validate|count)\w*/i.test(body))gaps.push('How would you check your assumptions?')
if(!cas&&!technical&&!/\b(result|after|eventually|finally|led to|improved|went from|reduced|increased|finished|completed|became|able to|could|ended up|first time|by the end|returned|no longer|passed|won|now)\b/i.test(body))gaps.push('What changed for someone else as a result?')
if(!cas&&!technical&&!/\b(took one lesson|learned|learnt|realized|realised|taught me|since then|now I|next time)\b/i.test(body))gaps.push('What did you learn or change afterwards?')
}
return {body,gaps:gaps.slice(0,3)}
}
function PersonalDraft({draft,typed}){
const h=N.createElement,[copied,set]=N.useState('')
return h('div',{className:'mt-4 rounded-lg border border-border p-4',style:{borderLeft:'3px solid currentColor'}},
h('h4',{className:'font-display text-lg font-semibold'},'Your answer, rewritten'),
h('small',null,'Practice draft · Aim for 5/5'),
draft.body&&h('p',{className:'mt-3',style:{whiteSpace:'pre-wrap',lineHeight:1.65}},draft.body),
draft.gaps.length>0&&h('div',{className:'mt-3'},h('strong',null,'Add these details in your own words'),...draft.gaps.map(g=>h('p',{key:g},'• '+g))),
h('p',{className:'mt-3 text-xs text-muted-foreground'},typed?'Check the wording against your experience. Edit the response below and rescore to rebuild the draft.':'Check the wording against your experience. Edit the transcript below and rescore to rebuild the draft.'),
draft.body&&h('button',{className:'mt-3 rounded-lg bg-primary text-primary-foreground px-3 py-1.5',onClick:async()=>{try{await navigator.clipboard.writeText(draft.body);set('Copied')}catch{set('Select the draft to copy it')}}},copied||'Copy draft'))
}


