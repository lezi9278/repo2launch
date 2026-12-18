import assert from 'node:assert/strict'
import {generate} from '../dist/generate.js'
import {readingPlan} from '../dist/budget.js'
import {explain} from '../dist/enhance.js'
const key='DEMO-ONLY-9999'
const data=readingPlan('demo/format',[{name:'README.md',raw:'# Format\nBasic formatting for Markdown.'}]).standard
let calls=0,reply
globalThis.fetch=async(url,options)=>{
 calls++
 assert.equal(url,'https://api.deepseek.com/chat/completions')
 assert.equal(options.redirect,'error')
 return reply()
}
assert.equal((await generate('https://example.invalid',key,data)).error,'P-PROVIDER')
assert.equal((await generate('deepseek',key,{...data,url:'https://example.invalid'})).error,'P-EVIDENCE')
assert.equal(calls,0)
for(const [status,code,expected] of [[401,'','G-401'],[403,'','G-403'],[403,'region_not_supported','G-REGION'],[429,'','G-429'],[402,'','G-BILLING'],[503,'','G-5XX'],[302,'','G-REDIRECT']]){
 reply=()=>Response.json({error:{code,message:key}},{status})
 const before=calls
 const {error}=await generate('deepseek',key,data)
 assert.equal(error,expected)
 assert.equal(calls,before+1)
 for(const i of [0,1])assert(!explain(error,(...pair)=>pair[i]).includes(key))
}
const draft=content=>Response.json({choices:[{finish_reason:'stop',message:{role:'assistant',content}}]})
reply=()=>draft(JSON.stringify({en:key}))
assert.equal((await generate('deepseek',key,data)).error,'R-SAFE')
reply=()=>draft('not json')
assert.equal((await generate('deepseek',key,data)).error,'G-TEXT')
reply=()=>draft(JSON.stringify({opening:{zh:'把毫秒转换成易读的时长。',en:'Basic formatting turns milliseconds into a readable duration.'}}))
assert.match((await generate('deepseek',key,data)).book.facts[0].en,/Basic formatting/)
console.log('Provider allowlist, errors, no automatic retry, key echo rejection, ordinary prose passed.')
