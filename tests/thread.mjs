// Unit + optional replay. Run from the site root like the other Node checks.
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {analyze,studioCopy,copyFor,firstPost,threadText,longerPost,weight} from '../dist/editor.js'
import {parseRelease} from '../dist/release.js'
import samples from '../dist/examples.js'
const now=Date.parse('2026-12-15T12:00:00Z')
const counts={pairs:0,first:0,reply:0,links:0}
const repo='a/b.c',url='https://github.com/'+repo
const source=url+'/releases/tag/1.2.3'
const manual={heading:'试试 👩‍💻',body:'First\n\n'+url,reply:'A\nB\n\n'+source+'\n'+url+'/'}
assert.equal(longerPost(manual,repo),'试试 👩‍💻\n\nFirst\n\nA\nB\n\n'+source+'\n\n'+url)
assert.equal(longerPost({...manual,reply:'see '+url+'。'},repo),'试试 👩‍💻\n\nFirst\n\nsee '+url+'。')
assert.equal(longerPost({heading:'Hi',body:'Edited',reply:'No link'},repo),'Hi\n\nEdited\n\nNo link')
assert.equal(longerPost({heading:'',body:'',reply:'Only a reply'},repo),'Only a reply')
assert.equal(threadText(manual,true),'【1/2 · 首帖】\n试试 👩‍💻\n\nFirst\n\n'+url+'\n\n【2/2 · 回复】\n'+manual.reply)
assert.equal(weight('中\n🎨\n'+url),29)
for(const zh of [true,false]){
 const note=zh?'按课程整理笔记。':'Organize notes by class.'
 const thin=analyze('prettier/prettier',[],'Hello World!',zh)
 assert(thin.needs)
 assert.deepEqual(studioCopy(thin,1,0,0),{heading:'',body:''})
 const entered=studioCopy(analyze(repo,[],'',zh,note),1,0,0)
 assert(!entered.reply&&firstPost(entered).includes(note))
 const generic=analyze('a/project',[],'A library for building user interfaces.',zh)
 assert(!studioCopy(generic,1,0,0).reply)
 for(const row of samples)verify(analyze(...row,zh))
}
function verify(m){
 const titles=new Set(),voices=[new Set(),new Set(),new Set()]
 for(let a=0;a<3;a++)for(let tone=0;tone<3;tone++){
  const v=studioCopy(m,tone,0,a),first=firstPost(v)
  assert(v.reply,m.repo+' '+a+' '+tone+' '+first)
  assert.deepEqual(studioCopy(m,tone,0,a,'detail'),v)
  assert.deepEqual(studioCopy(m,tone,0,a,'short'),{heading:v.heading,body:v.body})
  assert(v.heading.includes(m.name)||v.heading.includes(m.short),v.heading)
  assert(v.body.split('\n\n').length>=2)
  const core={
   format:m.zh?/自动.*代码|排版|规则/:/format.*code|code formatter|code style/,
   components:m.zh?/网页|组件|界面/:/web page|components|UI/,
   wechat:m.zh?/公众号/:/WeChat/,
   search:m.zh?/搜.*代码|搜.*子目录|文本搜索/:/searches|search|TODO/,
   voice:m.zh?/录音.*文字|转成.*文稿|语音/:/transcrib|searchable text|speech/,
   route:/Node\.js/,wsgi:/Python/,task:/Python/,sketch:m.zh?/白板|流程图/:/whiteboard|flowchart/,
   compute:m.zh?/大语言模型|大模型/:/language models?|LLM/
  }
  assert.match(v.heading,core[m.kind])
  if(m.kind==='format')assert.doesNotMatch(v.heading,/四个|参数|半个文件|foo|git show|four arguments/i)
  titles.add(v.heading)
  voices[a].add(threadText(v,m.zh))
  assert(first.includes(m.short)&&first.endsWith('https://github.com/'+m.repo))
  assert(!v.reply.includes('https://github.com/'+m.repo+'\n'))
  assert(!first.includes('/releases/tag/'))
  assert(!v.reply.includes(v.heading))
  assert(weight(first)<=280,first)
  assert(weight(v.reply)<=280,v.reply)
  assert(!/上一条|下一条|接下来|previous post|next post|undefined|never-copy-me|HelloMessage|\bfoo\b|README/i.test(first+v.reply))
  const combined=longerPost(v,m.repo)
  assert(!combined.includes('1/2')&&!combined.includes('2/2'))
  assert(combined.endsWith('https://github.com/'+m.repo))
  assert(combined.includes(v.reply))
  assert(combined.startsWith(v.heading))
  assert.equal(combined.split('\n').filter(l=>l==='https://github.com/'+m.repo).length,1)
  if(m.release){
   assert(v.reply.includes(m.release.tag),v.reply)
   if(v.reply.includes(m.release.url)){
    assert(combined.includes(m.release.url))
    counts.links++
   }
   const old={...m.release,fetchedAt:new Date(Date.parse(m.release.publishedAt)+121*86400000).toISOString()}
   const plain=studioCopy({...m,release:null},tone,0,a)
   assert.deepEqual(studioCopy({...m,release:old},tone,0,a),plain)
  }
  counts.pairs++
  counts.first=Math.max(counts.first,weight(first))
  counts.reply=Math.max(counts.reply,weight(v.reply))
 }
 assert.equal(titles.size,3,m.repo)
 for(const set of voices)assert.equal(set.size,3,m.repo)
}
const dir=process.argv[2]
if(dir)for(const name of ['react/react','prettier/prettier','doocs/md','BurntSushi/ripgrep','astral-sh/uv','openai/whisper','expressjs/express','pallets/flask','octocat/Hello-World']){
 const api=k=>JSON.parse(read(dir+'/'+name.split('/')[1]+'-'+k+'.json'))
 for(const zh of [true,false]){
  const m=analyze(name,api('contents').map(x=>x.name),Buffer.from(api('readme').content,'base64').subarray(0,65536).toString(),zh)
  if(name==='octocat/Hello-World'){assert(m.needs);continue}
  m.release=parseRelease(name,api('latest'),now)
  verify(m)
  if(!zh)continue
  const pair=studioCopy(m,1,0,0)
  if(m.kind==='format'){
   assert.match(pair.heading,/^Prettier 能自动给代码排版.*缩进.*换行/)
   const screenshot=studioCopy(m,0,0,0)
   assert.equal(screenshot.heading,'Prettier 能自动给代码排版，缩进和换行不用自己调。')
   assert.match(screenshot.body,/旧项目.*排版和修复分开提交.*代码/)
   assert.match(screenshot.reply,/编辑器.*保存时格式化.*整个文件.*修 bug.*提交/)
   assert.doesNotMatch(firstPost(screenshot),/那行改动|第一次排版|四个长参数|淹没/)
   assert(longerPost(screenshot,m.repo).startsWith(screenshot.heading))
   assert.match(pair.reply,/解析.*行宽.*四个长参数.*各占一行.*值和顺序/)
  }
  if(m.kind==='components'){
   assert.match(firstPost(pair),/^React.*网页[\s\S]*20 元.*40 元/)
   assert.match(pair.reply,/createRoot.*单价.*数量.*40 元.*减号/)
  }
  if(m.kind==='wechat'){
   assert.match(firstPost(pair),/登录流程[\s\S]*Mermaid/)
   assert.match(pair.reply,/密码输错.*登录页.*连线.*代码/)
  }
 }
}
console.log('Threads',counts)
