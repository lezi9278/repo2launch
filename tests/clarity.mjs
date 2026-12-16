// Run with no network. Optional snapshot directory is shared with thread.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {analyze,studioCopy,firstPost,order,weight,longerPost} from '../dist/editor.js'
import samples from '../dist/examples.js'
const dir=process.argv[2]
const build='Vite is a build tool. A dev server provides Hot Module Replacement. Optimized build.'
const testing='Vitest is a testing framework powered by Vite.'
const formatter=samples[0][2]+'\nJavaScript TypeScript JSON Markdown\nfoo(reallyLongArg(), omgSoManyParameters(), IShouldRefactorThis(), isThereSeriouslyAnotherOne())'
const cases=[
 ['vitejs/vite',build,/打包|热更新|构建/,/dev server|HMR|web edits|bundles?r?|frontend dev/i],
 ['vitest-dev/vitest',testing,/自动化测试|自动化用例|自动化校验/,/automated|regressions|code changes/i],
 ['prettier/prettier',formatter,/排版|格式化|规则|重排代码/,/format.*code|code formatter|code style|whitespace|formatting/i],
 ['team/panel','A library for building user interfaces.',/界面|交互控件|按钮/,/interfaces?|UI|buttons/i],
 ['team/tally','A JavaScript library for visualizing data with a low-level approach, built on web standards.',/图表|图形|可视化/,/charts?|shapes?|visual(?:s|izations?)?|graphics/i]
]
let count=0
for(const zh of [true,false]){
 for(const repo of ['vitejs/vite','vitest-dev/vitest','prettier/prettier']){
  const missing=analyze(repo,[],'Hello!',zh)
  assert(missing.needs)
  for(const c of order(zh))assert.equal(firstPost(studioCopy(missing,1,c,0)),'')
 }
 assert.equal(analyze('team/check',[],testing+' '+build,zh).category,'testing')
 assert.equal(analyze('team/build',[],build+' '+testing,zh).kind,'build')
 for(const [repo,raw,cn,en] of cases){
  const slug=repo.split('/')[1]
  const inputs=[raw]
  if(dir&&!repo.startsWith('team/')){
   const api=JSON.parse(readFileSync(dir+'/'+slug+'-readme.json','utf8'))
   inputs.push(Buffer.from(api.content,'base64').subarray(0,65536).toString())
  }
  for(const text of inputs){
   const m=analyze(repo,[],text,zh)
   assert(!m.needs,repo)
   for(const channel of order(zh))for(const mode of ['short','auto','detail'])for(let a=0;a<3;a++){
    const variants=new Set()
    for(let t=0;t<3;t++){
     const v=studioCopy(m,t,channel,a,mode)
     const first=firstPost(v)
     const all=[first,v.reply].filter(Boolean).join('\n')
     const visible=(channel===2?m.name+'\n':'')+first.replace(/https?:\/\/\S+/g,'')
     assert(visible.includes(m.name),visible)
     assert.match(v.heading,zh?cn:en)
     assert.doesNotMatch(all,/\bfoo\b|README|我用过|亲测|I tried|undefined/u)
     if(slug==='vitest')assert.doesNotMatch(all,/打包|部署文件|开发服务器|bundle|dev server/i)
     if(slug==='vite')assert.doesNotMatch(all,/自动化测试|automated tests/i)
     if(slug==='prettier'){
      assert.doesNotMatch(all,/超过.{0,6}行宽.{0,4}就|hard limit|wraps it to fit/i)
      if(zh&&channel===3&&mode!=='short'){
       assert.match(v.body,/四个[\s\S]+calculateOrderTotal\([\s\S]+calculateOrderTotal\(\n  merchandiseSubtotal,\n  shippingCost,/)
       assert.match(v.body,/printWidth.*80/)
       assert.match(v.body,/保存时格式化/)
      }
     }
     if(channel===0){
      assert(weight(first)<=280&&weight(v.reply||'')<=280)
      if(slug==='panel'||mode==='short')assert(!v.reply)
      else assert(v.reply,all)
      assert(longerPost(v,repo).startsWith(v.heading))
     }
     if(channel===2)assert([...v.heading].length<=60&&[...v.body].length<=500)
     if(channel===5)assert([...first].length<210)
     variants.add(all)
     count++
    }
    assert.equal(variants.size,3,repo+' '+channel+' '+mode)
   }
  }
 }
}
console.log('Clarity:',count,'studio variants, project purpose, mixed references, examples, unsupported evidence and limits passed.')

