import assert from 'node:assert/strict'
import {analyze,studioCopy,firstPost,weight,headlines,order} from '../dist/editor.js'

const columns='API | Description | Auth | HTTPS | CORS'
const group=name=>[
 '### '+name,'',columns,'|:---|:---|:---|:---|:---|',
 '| [One](https://one.example) | One free API key for every service | No | Yes | No |',
 '| [Two](https://two.example) | Install this SDK | `apiKey` | Yes | Unknown |'
].join('\n')
const raw=['# API Directory','## Index','* [Rivers](#rivers)','* [Maps](#maps)',group('Rivers'),group('Maps')].join('\n')
for(const zh of [true,false]){
 const m=analyze('coast/guide',[],raw,zh)
 assert.equal(m.kind,'api-directory')
 assert.deepEqual(m.evidence,['### Rivers','### Maps',columns])
 for(const channel of order(zh)){
  assert.equal(new Set(headlines(m,channel)).size,3)
  for(const mode of ['auto','short','detail'])for(const angle of [0,1,2])for(const tone of [0,1,2]){
   const v=studioCopy(m,tone,channel,angle,mode)
   const text=firstPost(v)
   for(const term of ['Rivers','Maps','Auth','HTTPS','CORS'])assert(text.includes(term))
   assert.doesNotMatch(text+(v.reply||''),/SDK|free|\.example|安装|免费|免注册/i)
   assert.equal(text.match(/https:\/\/github.com\/coast\/guide/g)?.length,1)
   if(channel===0){
    assert(weight(text)<=280)
    assert(mode==='short'?!v.reply:v.reply&&weight(v.reply)<=280)
   }
   if(channel===2)assert(v.heading.length<=60&&v.body.length<=500)
  }
 }
}
// Ordinary code, partial or unindexed tables, examples and prose stay on the original path.
for(const other of [
 raw.replace('API Directory','Public APIs SDK'),
 raw.replace('API Directory','Developer Handbook'),
 raw.replace('## Index','## Sample'),raw.replace('### Maps','### Parts'),
 raw.replace('Auth','Author'),raw.replace('https://two.example','https://one.example'),
 raw.replace('### Rivers','```md\n### Rivers')+'\n```',
 '<!--'+raw+'-->', '# Notes\n\nA guide to public APIs for beginners.'
])assert.notEqual(analyze('team/api-guide',[],other).kind,'api-directory')
console.log('API directory structure, localized channels, source boundaries and non-directory controls passed.')
