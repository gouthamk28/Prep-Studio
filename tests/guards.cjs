const fs=require('fs'),assert=require('assert/strict')
let s=fs.readFileSync('dist/index.html','utf8')
const combine=Function(s.slice(s.indexOf('function supportedDraft'),s.indexOf('function runCoach'))+';return combineReview')()
const data={grade1:'A',grade2:'A',grade3:'A',grade4:'A',grade5:'A',quote:'made up',critique:'A meaningful suggestion',next:'A practical suggestion',gap:'',rewrite:'I won 17 awards for my engineering design.'}
let original='I helped my team repair a robot and then we swapped the motors.'
let base={scores:Array.from({length:5},()=>({score:1,label:'x'})),tips:['a','b'],quote:'I helped',avg:1,draft:{body:original}}
let j=combine(base,JSON.stringify(data),original,'test')
assert(!j.safe);assert.equal(j.avg,'1.0');assert.equal(j.quote,base.quote)
data.rewrite='I helped repair a robot. We swapped the motors.'
assert(combine(base,JSON.stringify(data),original,'test').safe)
assert.throws(()=>combine(base,'{}',original,'test'))
console.log('Passed unsupported claim, low-grade cap, quote, valid rewrite and malformed output tests')
