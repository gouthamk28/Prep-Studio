function AnswerReport({job:j,video:isVideo}){
const h=N.createElement,a=j?.report
if(!j)return null
return h('section',{className:'rounded-xl border border-border bg-card p-4 text-sm'+(isVideo?' mt-4':''),style:{lineHeight:1.55},'aria-live':'polite'},
h('strong',{className:'font-display text-lg'},'Answer quality'+(j.q==null?'':' · Q'+(j.q+1))+(a?' · '+a.avg+' / 5':'')),
a&&h(ReviewChoice,{job:j}),isVideo&&delivery(j,a),j.status&&h('p',null,j.status),j.error&&h('p',null,j.error),
a&&h('div',null,h('p',null,a.n+' words'+(a.pace?' · '+a.pace+' words/min':'')),
...a.scores.map(r=>h('div',{key:r.label,style:{display:'flex',justifyContent:'space-between',borderBottom:'1px solid #8883',padding:'5px 0'}},r.label,h('b',null,r.score+'/5'))),
Number(a.avg)>=3&&h('p',{className:'mt-3'},'Strongest area · '+a.best),h('p',null,'Revisit this line · “'+a.quote.trim()+'”'),
h('h4',{className:'mt-3 font-semibold'},'How to improve this answer'),...a.tips.map((x,i)=>h('p',{key:i},(i+1)+'. '+x)),h(PersonalDraft,{key:j.text+(a.model||''),draft:a.draft,typed:!!j.typed})),
!j.status&&!j.blocked&&h('details',{open:!!j.error,className:'mt-3'},h('summary',{style:{cursor:'pointer'}},isVideo?'Check transcript & rescore':'Edit response & rescore'),h('textarea',{className:'w-full rounded-lg border bg-background p-3',rows:6,defaultValue:j.text||'','aria-label':isVideo?'Answer transcript':'Typed response',onChange:e=>{j.draft=e.target.value}}),h('button',{className:'rounded-lg bg-primary text-primary-foreground px-3 py-1.5',disabled:!!j.pending,onClick:()=>{j.text=j.draft??j.text??'';j.onText?.(j.text);assess(j)}},'Rescore answer'),isVideo&&j.error&&h('button',{className:'px-3',onClick:()=>{j.draft=null;transcribe(j,j.url)}},'Retry audio')),
h('p',{className:'mt-3 text-xs text-muted-foreground'},isVideo?'Practice estimate from transcript analysis and pace. Optional local model scores are blended with the rubric. Camera estimates are separate. Audio stays on this device.':'Practice estimate from your typed response and the rubric. Optional local model scores are blended with the rubric. Text stays on this device.'))
}
function ReviewVideo(props){
const h=N.createElement,j=sessions.get(props.src),[,refresh]=N.useReducer(x=>x+1,0)
N.useEffect(()=>{if(j){j.change=refresh;refresh();return()=>{j.change=()=>{}}}},[j])
return h('div',null,h('video',props),j&&h(AnswerReport,{job:j,video:true}))
}
function ReviewTyped({job:j}){
const h=N.createElement,[,refresh]=N.useReducer(x=>x+1,0)
N.useEffect(()=>{if(!j)return;j.change=refresh;refresh();return()=>{j.change=()=>{}}},[j])
return j?h(AnswerReport,{job:j,video:false}):null
}
function TypedReview({items}){
const h=N.createElement
const [jobs]=N.useState(()=>items.map(x=>({typed:true,text:String(x.text||''),task:x.task,q:x.q,onText:x.onText,change:()=>{},draft:null,status:'',error:'',report:null,standard:null,notice:'',pending:false})))
N.useEffect(()=>{jobs.forEach(j=>{if(!j.started){j.started=true;assess(j)}})},[jobs])
return h('div',{className:'space-y-4','data-testid':'typed-feedback'},...jobs.map((j,i)=>h('div',{key:i},items.length>1&&h('h4',{className:'mb-2 font-display text-base font-bold'},'Question '+(i+1)+' feedback'),h(ReviewTyped,{job:j}))))
}
