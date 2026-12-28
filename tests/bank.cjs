const fs=require('fs'),assert=require('node:assert/strict')
const s=fs.readFileSync('dist/index.html','utf8')
let a=s.slice(s.lastIndexOf('Ws.push(...'),s.indexOf('Ym.createRoot(document.getElementById("root"))'))
let Ws=[],toronto=[],ml=[],targets={}
Function('Ws','toronto','ml','targets',a)(Ws,toronto,ml,targets)
const all=[...Ws,...toronto,...ml]
assert.equal(new Set(all.map(x=>x.id)).size,24)
for(const item of all){
assert(item.strongPoints.length===2&&targets[item.id])
assert(!JSON.stringify(item).includes('undefined'))
if(item.scenario){assert(item.questions.length===2&&item.samples.length===2&&item.samples.every(t=>t.length>90))}
else assert(item.sample.length>200&&item.prompt&&item.focus)
}
for(const bad of ['window.runBench','window.check=','sample.wav','C:/Users/','window.testctx','api_key=','<script src="http://localhost','navigator.mediaDevices.getUserMedia=async'])assert(!s.includes(bad))
console.log('Verified 24 additions, all IDs, answer guidance and 34 samples. No test hooks.')
