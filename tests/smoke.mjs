// Offline. The fixtures are data only and never imported as executable projects.
import assert from 'node:assert/strict'
import {analyze,copyFor,order,weight,draft} from '../dist/editor.js'
import {titleTokens} from '../dist/cover.js'
import {parse} from '../dist/github.js'
import examples from '../dist/examples.js'

for(const row of examples){
 const [repo]=row
 assert.equal(parse('https://github.com/'+repo),repo)
 for(const cn of [false,true]){
  const brief=analyze(...row,cn)
  assert(brief.verified && brief.evidence.length,repo)
  for(const channel of order(cn)){
   for(const tone of [0,1,2]){
    for(const mode of ['auto','short','detail']){
     const post=draft(brief,tone,channel,0,mode)
     assert(post.endsWith('https://github.com/'+repo))
     assert(!post.includes('undefined'))
     if(channel===0)assert(weight(post)<=280)
    }
   }
  }
 }
}
const empty=analyze('example/empty',[],'Hello World!',true)
assert(empty.needs)
assert(!draft(empty,0,4,0,'detail'))
const weak=analyze('example/unknown',[],'# Demo\n\n如果本项目对你有帮助，欢迎支持我们的持续维护。',true)
assert(weak.needs)
assert.throws(()=>parse('https://github.com.example.org/user/repo'))
assert.throws(()=>parse('https://github.com/user/repo/tree/main'))
const cn=analyze(...examples[0],true)
assert(copyFor(cn,1,3,0,'detail').body.length>copyFor(cn,1,3,0,'short').body.length)
assert(!copyFor(cn,1,3,0,'detail').body.includes('四个参数'))
const tokens=titleTokens('用 Markdown 排好公众号图文')
assert(tokens.includes('公众号')&&tokens.includes('Markdown'))
assert.equal(tokens.join(''),'用 Markdown 排好公众号图文')
console.log('Offline checks passed for all six examples, both languages, source validation and fallback.')
