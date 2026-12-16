// Input folder holds anonymous GitHub /contents and /readme JSON by slug.
// Usage: node tests/brief.mjs /tmp/fixtures list-of-repos ...
import {analyze,draft,weight,headlines,order} from '../dist/editor.js'
import {copyFor} from '../dist/editor.js'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
const [dir,...lists]=process.argv.slice(2)
let n=0,complete=0,needs=0
for(const file of lists)for(const repo of read(dir+'/'+file,'utf8').trim().split('\n')){
 const slug=repo.split('/')[1]
 const get=key=>JSON.parse(read(dir+'/'+slug+'-'+key+'.json','utf8'))
 const names=get('contents').map(x=>x.name)
 const raw=Buffer.from(get('readme').content,'base64').subarray(0,65536).toString()
 const groups=[]
 for(const zh of [false,true]){
  let m=analyze(repo,names,raw,zh)
  if(repo==='doocs/md'){
   assert.equal(m.kind,'wechat')
   assert.match(m.feature,/Mermaid/)
   assert.match(headlines(m,3)[0],zh?/公众号/:/WeChat/)
   assert(!/支持我们|赞助|版本发布|md-cli|sponsor/i.test(draft(m,0,4,0)))
  }
  groups.push(m.needs?'input':m.kind)
  if(m.needs){
   assert.equal(draft(m,0,0,0),'')
   m=analyze(repo,names,raw,zh,zh?'用于练习版本控制。':'Practice version control.');needs++
  }else complete++
  assert(m.evidence.length||m.note)
  assert.equal(new Set(m.titles).size,3,repo)
  for(const mode of ['short','auto','detail'])for(const platform of order(zh))for(let angle=0;angle<3;angle++){
   assert.equal(new Set(headlines(m,platform)).size,3,repo)
   const voices=[]
   for(let tone=0;tone<3;tone++){
    const d=draft(m,tone,platform,angle,mode)
    assert(d.endsWith('https://github.com/'+repo))
    const {heading,body}=copyFor(m,tone,platform,angle,mode)
    const old=/试衣间|庭外和解|门卫|外套|工牌|斜杠走进|图书馆|翻译官|管家|小窝|dress code|out of court|bouncer|costume change|plot twist|walks into|[🌱🏡📦]/i
    assert(!old.test([d,...m.titles].join(' ')),d)
    assert(!d.includes('…')&&!d.includes('undefined')&&!d.includes('!。'),d)
    if(!platform)assert(weight(d)<=280,d)
    if(m.kind!=='general'){
     if(platform===0){
      const sign={components:/数量|cart|quantity/i,format:/格式化|排版|diff|format|spacing/i,wechat:/Mermaid/i,wsgi:/@app\.route/,route:/res\.send/,voice:/转写|转成文字|transcri/i,search:/忽略|gitignore|ignored/i,sketch:/PNG|SVG/,compute:/本地|local/i}
      assert(d.includes(m.short),d)
      if(sign[m.kind])assert.match(body,sign[m.kind])
      else if(m.kind!=='job')assert(d.includes(m.feature),d)
      assert(!/Use it to |Work on a single interaction first|可以用它来/.test(d),d)
     }else{
      assert(heading.length&&body.trim().length>m.repo.length+20,d)
      if(platform===2)assert([...body].length<=500,d)
     }
    }
    if(platform===2)assert([...heading].length<=60,heading)
    if([0,5].includes(platform))assert.equal(d,draft(m,tone,platform,angle,'short'))
    if(zh&&repo==='doocs/md'&&platform===4&&mode==='detail'){
     assert(body.length>400&&body.includes('KaTeX')&&body.includes('本地')&&body.includes('图床'))
     assert(m.evidence.some(s=>s.includes('KaTeX')))
    }
    if(zh&&repo==='prettier/prettier'&&platform===3&&mode==='detail')assert(body.includes('四个参数'))
    if(mode==='short')assert(body.split('\n\n').length<=2)
    voices.push(d);n++
   }
   if(m.kind!=='general')assert.equal(new Set(voices).size,3,repo+' '+platform+' '+angle+' '+voices.join(' | '))
  }
 }
 console.log(slug,groups.join('/'))
}
console.log({n,complete,needs})
