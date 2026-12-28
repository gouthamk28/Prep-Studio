function ModelBadge(){
const c=useCoach(),h=N.createElement
const name=c.ready?(c.mode==='ollama'?'Ollama ('+c.size+')':'Qwen3.5 '+c.size+'B'):'MiniLM'
const sub=c.busy?'Loading '+c.size+'…':c.ready?(c.mode==='cpu'?'Local CPU + rubric':c.mode==='ollama'?'Ollama on your laptop':'Local AI + rubric'):'Standard + rubric'
return h('button',{type:'button','data-testid':'model-badge','aria-live':'polite','aria-label':'Active grading model: '+name+(c.mode==='cpu'?' (CPU mode)':c.mode==='ollama'?' (Ollama mode)':'')+'. Open model settings',onClick:()=>{
const panel=document.getElementById('model-settings')
panel.open=true
panel.style.scrollMarginTop=(document.querySelector('header').offsetHeight+12)+'px'
panel.scrollIntoView({block:'start'})
panel.querySelector('summary').focus({preventScroll:true})
},className:'shrink-0 rounded-xl border border-border bg-card px-3 py-1 text-xs font-medium',style:{textAlign:'right',lineHeight:1.45}},
h('span',{style:{display:'block',whiteSpace:'nowrap',fontWeight:700}},h('span',{style:{color:c.ready?'var(--status-ok, #148060)':'currentColor'},'aria-hidden':true},'● '),name),
h('span',{className:'text-muted-foreground'},sub))
}
function torontoRubric(){
return {...Ih,title:'U of T Engineering practice rubric',intro:'Score each area from 1 to 5 using evidence from your answer. These are practice criteria.',caveat:'Use 1 for missing evidence, 3 for a relevant but incomplete answer and 5 for specific, well-supported reasoning. These scores are for practice only.',
criteria:Ih.criteria.map((item,i)=>({...item,label:['Reasoning','Specific detail','Insight','Relevance','Communication'][i],hint:[
'Explain why you chose this step. For a design problem, compare it with a realistic alternative.',
'Name an action you took or give a concrete assumption, quantity or constraint.',
'Describe what changed your thinking or how you would test your conclusion.',
'Answer every part of the prompt. Connect personal examples to the question you were asked.',
'State your main point early, explain the steps in order and finish with a clear takeaway.'
][i]}))}
}
function TorontoGuide(){
const h=N.createElement
return h('div',{className:'rounded-xl border border-border bg-card p-5'},h('h2',{className:'font-display text-lg font-bold text-primary'},'U of T Engineering Personal Profile'),
h('ul',{className:'mt-3 space-y-2 text-sm text-foreground/90'},
h(at,{label:'Format'},'Three randomly selected timed video questions in the Engineering Supplemental Application.'),
h(at,{label:'What to practise'},'Explain your thinking out loud. Draw on your experiences and interest in engineering.'),
h(at,{label:'Practice timing'},'Here you get 10 seconds to prepare and 2 minutes to speak. Follow your portal for official timing.'),
h(at,{label:'Before you start'},'Check your camera and microphone. Plan to complete the official profile in one sitting.')),
h('button',{className:'mt-3 text-sm font-semibold text-primary underline',onClick:()=>document.querySelector('[data-testid=tab-uoft]').click()},'Open U of T drills →'))
}
function TorontoSteps(){
const h=N.createElement
return h('div',{className:'rounded-xl border border-border bg-card p-5'},
h('h3',{className:'font-display text-base font-bold'},'Explain your reasoning — U of T'),
h('p',{className:'mt-1 text-sm text-muted-foreground'},'Try this with a design question or a personal example.'),
h('ol',{className:'mt-3 space-y-2'},...[
['Answer directly','Name the problem or the decision you faced.'],
['State your assumptions','What did you know? What information was missing?'],
['Explain your choice','Compare options and describe the trade-off that mattered most.'],
['Check the result','Give the outcome and lesson, or explain how you would test your idea.']
].map(([title,body],i)=>h(wn,{key:i,n:String(i+1),title},body))))
}

