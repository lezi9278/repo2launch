// Run from project root with jsdom@24 and @napi-rs/canvas installed.
// Tests anonymous GitHub access via curl, without a browser or a web server.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import samples from '../dist/examples.js'
import {analyze,draft,weight} from '../dist/editor.js'
Object.defineProperty(globalThis.navigator,'language',{value:'en-US',configurable:true})
const require=createRequire(import.meta.url)
const {JSDOM}=require('jsdom'),{createCanvas}=require('@napi-rs/canvas')
const {window:w}=new JSDOM(readFileSync('dist/index.html','utf8'),{pretendToBeVisual:true,url:'https://studio.test/'})
const q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)]
globalThis.history=w.history;globalThis.location=w.location
globalThis.window=w;globalThis.document=w.document
globalThis.requestAnimationFrame=w.requestAnimationFrame.bind(w)
globalThis.cancelAnimationFrame=w.cancelAnimationFrame.bind(w)
w.matchMedia=()=>({matches:false})
w.document.fonts={load:async()=>{}}
w.HTMLCanvasElement.prototype.getContext=function(){if(!this.real){this.real=createCanvas(this.width,this.height);const ctx=this.real.getContext('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(c,...args)=>draw(c.real,...args)}return this.real.getContext('2d')}
w.HTMLCanvasElement.prototype.toDataURL=function(){return this.real.toDataURL()}
import {unzipSync,strFromU8} from '../dist/vendor/fflate.js'
w.HTMLElement.prototype.scrollIntoView=function(){}
w.confirm=()=>true
globalThis.localStorage=w.localStorage
globalThis.sessionStorage=w.sessionStorage
w.scrollTo=()=>{}
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
let errors=[]
w.addEventListener('error',e=>errors.push(e.error))
w.HTMLAnchorElement.prototype.click=function(){}
const fixture=process.argv[2]
// Explicit offline mode for repeatable download and UI checks. No automatic
// fallback in live mode: an API or transport failure must remain visible.
function offlineResponse(url){
 const [owner,slug,key,...path]=url.split('/').slice(4)
 const repo=owner+'/'+slug
 if(!key){
  return {id:101,full_name:repo,private:false,description:'',topics:[],language:repo==='pallets/flask'?'Python':'JavaScript',stargazers_count:1500,license:{spdx_id:'MIT'},archived:false}
 }
 const example=samples.find(row=>row[0]===repo)
 const text=example?.[2]??({
  'pallets/flask':'Flask is a WSGI web application framework. It doesn’t enforce any dependencies or project layout. Python web apps.\n@app.route("/")\ndef index(): return "Hello, World!"',
  'markedjs/marked':'Marked is for parsing Markdown. It does not sanitize the output HTML.',
  'octocat/Hello-World':'Hello World!'
 })[repo]
 assert.equal(typeof text,'string',url)
 if(key==='readme')return {encoding:'base64',content:Buffer.from(text).toString('base64')}
 const names=path.length===2?['app.py']:path.length?['flask']:example?.[1]??['src','README.md']
 return names.map(name=>({name,path:[...path,name].join('/'),type:['src','flask'].includes(name)?'dir':'file'}))
}
let clipboard,mode=200,requests=0,zip,image
navigator.clipboard={writeText:async s=>{clipboard=s}}
URL.createObjectURL=blob=>{if(blob.type==='image/png')image=blob;else zip=blob;return 'blob:test'}
globalThis.fetch=async(url,options)=>{
 assert.match(url,/^https:\/\/api\.github\.com\/repos\/[\w.-]+\/[\w.-]+(?:\/(contents(\/[\w.,%-]+){0,2}|readme))?$/)
 assert.equal(options.credentials,'omit');assert.equal(options.redirect,url.split('/').length===6?'follow':'manual')
 requests++
 const json=()=>{
  if(fixture==='--offline')return offlineResponse(url)
  if(fixture&&!url.includes('/contents/')){
   const parts=url.split('/').slice(4)
   if(parts.length===2){
    const metaPath=fixture+'/'+parts[1]+'-meta.json'
    return existsSync(metaPath)?JSON.parse(readFileSync(metaPath,'utf8')):{id:101,full_name:parts[0]+'/'+parts[1],private:false}
   }
   const [slug,key]=url.split('/').slice(-2)
   return JSON.parse(readFileSync(fixture+'/'+slug+'-'+key+'.json','utf8'))
  }
  return JSON.parse(execFileSync('curl',['-fsS','--max-time','20',url],{maxBuffer:3e6}))
 }
 return {url,ok:mode===200,status:mode,json}
}
await import('../dist/app.js')
const submit=async url=>{q('form input').value=url;await q('form').onsubmit({preventDefault(){},basic:true})}
async function png(){
 image=null;q('#save').onclick()
 const data=Buffer.from(await image.arrayBuffer())
 assert.deepEqual(data,q('#card').real.toBuffer('image/png'))
 assert.equal(data.readUInt32BE(16),1200);assert.equal(data.readUInt32BE(20),630)
 return data
}
const btn=(s,n=0)=>all(s)[n].click()
const change=(s,v,type='input')=>{q(s).value=v;q(s).dispatchEvent(new w.Event(type))}
const click=s=>btn(s)
const prepare=(lang,out='auto')=>{
 click('#settings');assert(q('#prefs').open)
 change('#language',lang,'change');change('#output',out,'change')
 assert.equal(q('#voices'),null)
 click('#confirm')
 assert(!q('#prefs').open)
 assert.equal(q('html').lang,lang==='zh'?'zh-CN':'en')
 assert.equal(JSON.parse(localStorage.getItem('repo2launch.prefs.v4')).tone,1)
}
const setChannel=i=>change('#channels',i,'change')
const body=()=>q('#copytext').value
const title=()=>q('#posttitle').value
assert(q('article').hidden)
assert.equal(q('#settings span').textContent,'Settings')
assert.equal(q('#langtoggle').textContent,'中文')
for(const [i,s] of samples.entries()){
 click('#examples');btn('#samples button',i)
 assert.equal(q('#title').textContent,s[0]);assert.equal(q('#source').textContent,'Saved sample')
 assert(!q('#copytext').readOnly,s[0])
 click('#back');assert(!q('#home').hidden)
}
assert.equal(requests,0)
// Exercise the default thread directly before switching to single-post cases.
click('#examples');btn('#samples button',0)
assert(!q('#thread').hidden)
assert(!q('#launchlink').hidden&&q('#launchlink').href.startsWith('https://x.com/intent/post?text='))
const firstPost=[title(),body()].join('\n\n')
const rootLink='https://github.com/prettier/prettier'
const explanation=q('#reply').value+'\n\nYour edit.'
change('#reply','文'.repeat(141))
assert.match(q('#replytotal').textContent,/282\/280 · Over/)
assert(!q('#meter').classList.contains('warn'))
assert(!q('#resetdraft').hidden)
change('#reply',explanation+'\n'+rootLink)
await q('#copy').onclick();assert.equal(clipboard,firstPost)
await q('#copyreply').onclick();assert.equal(clipboard,explanation+'\n'+rootLink)
await q('#copythread').onclick()
const bothPosts='[1/2 · First post]\n'+firstPost+'\n\n[2/2 · Reply]\n'+explanation+'\n'+rootLink
assert.equal(clipboard,bothPosts)
await q('#copylong').onclick()
assert.equal(clipboard,firstPost.split('\n\nhttps://')[0]+'\n\n'+explanation+'\n\n'+rootLink)
setChannel(1);assert(q('#thread').hidden);setChannel(0)
assert.equal(q('#reply').value,explanation+'\n'+rootLink)
click('#zip')
assert.equal(strFromU8(unzipSync(new Uint8Array(await zip.arrayBuffer()))['X.txt']),bothPosts)
// Test Reset draft button
click('#resetdraft');assert(q('#resetdraft').hidden)
assert(!q('#reply').value.includes('Your edit.'))
change('#reply',explanation+'\n'+rootLink)
const access=navigator.clipboard
navigator.clipboard=null;await q('#copythread').onclick()
assert(q('#manual').open);assert.equal(q('#manualtext').value,bothPosts)
click('#manual .close');navigator.clipboard=access
click('#back');assert.equal(requests,0)
// A renamed project must propagate to the entire kit, not only the URL box.
const normalFetch=globalThis.fetch
const canonical='current/example',legacy='legacy/kit'
globalThis.fetch=async(url,options)=>{
 const base='https://api.github.com/repos/'
 if(url===base+legacy){
  assert.equal(options.redirect,'follow')
  return {url:'https://api.github.com/repositories/35',status:200,ok:true,json:()=>({id:35,full_name:canonical,private:false})}
 }
 assert(url.startsWith(base+canonical+'/'))
 const replies={
  contents:[{name:'src',type:'dir',path:'src'}],
  readme:{encoding:'base64',content:btoa('Example is a JavaScript library for displaying interactive charts in a browser.')},
  'contents/src':[{name:'index.js',type:'file',path:'src/index.js'}]
 }
 const data=replies[url.slice((base+canonical+'/').length)];assert(data)
 return {url,status:200,ok:true,json:()=>data}
}
await submit('https://github.com/'+legacy)
assert.equal(q('#title').textContent,canonical)
assert.equal(q('#github').href,'https://github.com/'+canonical+'#readme')
assert.equal(q('form input').value,'https://github.com/'+canonical)
click('#codemap')
await q('aside .file button').onclick()
assert.equal(q('aside .children a').href,'https://github.com/'+canonical+'/blob/HEAD/src/index.js')
click('#map .close')
if(q('#copytext').readOnly){change('#pitch','Use Example to display charts on the web.');click('#apply')}
assert(body().includes('https://github.com/'+canonical))
click('#zip')
const movedFiles=unzipSync(new Uint8Array(await zip.arrayBuffer()))
assert(strFromU8(movedFiles['X.txt']).includes('https://github.com/'+canonical))
click('#back')
globalThis.fetch=normalFetch
console.log('Moved-repository entry form, README link, map, draft and ZIP passed.')
for(const repo of ['expressjs/express','prettier/prettier','pallets/flask','markedjs/marked']){
 // Also exercise normalized input formats (missing scheme / deep link) on express
 const enteredUrl=repo==='expressjs/express'?'github.com/expressjs/express/tree/master/lib':'https://github.com/'+repo
 await submit(enteredUrl)
 assert.equal(q('#title').textContent,repo,q('#status').textContent)
 assert.equal(q('#source').textContent,'Live GitHub')
 assert(q('#home').hidden)
 // Exercise the original single-post path with all its existing assertions.
 const lengthMode=mode=>{click('#settings');change('#length',mode,'change');click('#confirm')}
 lengthMode('short')
 click('#customize');assert(q('#writing').hidden)
 const original=await png()
 click('#write');assert(q('#arttools').hidden)
 const measure=()=>{
  const post=[title(),body()].filter(Boolean).join('\n\n')
  assert.equal(q('#meter').hidden,false)
  assert.equal(q('#total').textContent.split('/')[0],String(weight(post)))
  return post
 }
 measure()
 if(repo==='prettier/prettier'){
  prepare('en')
  const replayLegacy=tone=>{
   const legacy=draft(analyze(...samples[0]),tone,0,0)
   const [head,...rest]=legacy.split('\n\n')
   change('#posttitle',head);change('#copytext',rest.join('\n\n'))
  }
  assert.match(measure(),/^Prettier formats (?:your )?code automatically/)
  assert(!q('#thread').open&&q('#thread').hidden)
  replayLegacy(0)
  const full=measure()
  assert.match(full,/git show/)
  assert.equal(weight(full),266)
  click('#meter');assert(!q('#counthelp').hidden)
  assert.match(q('#counthelp').textContent,/23/)
  change('#posttitle','中Eng');change('#copytext','修复\n\nhttps://github.com/doocs/md')
  assert.equal(weight(measure()),36)
  change('#copytext','文'.repeat(150))
  assert.match(q('#total').textContent,/307\/280 · Over/)
  assert(q('#meter').classList.contains('warn'))
  setChannel(1);assert(q('#meter').hidden);assert(!q('#count').hidden);assert(!q('#count').textContent.includes('/280'))
  setChannel(0);assert.equal(weight(measure()),307)
  click('#angles');btn('#hooks button',2);assert(weight(measure())<=280)
  click('#angles');btn('#hooks button',0);assert.equal(weight(measure()),307)
  prepare('zh','en');assert.match(q('#meter').textContent,/X 字符（估算）/);assert.match(q('#total').textContent,/超限/)
  prepare('en');assert.equal(weight(measure()),307)
  click('#resetdraft');assert.match(measure(),/^Prettier formats (?:your )?code automatically/)
  replayLegacy(1);assert.equal(weight(measure()),260)
  await q('#copy').onclick();click('#zip')
  const kit=unzipSync(new Uint8Array(await zip.arrayBuffer()))
  assert.equal(strFromU8(kit['X.txt']),measure());assert.equal(clipboard,measure())
  assert.deepEqual(Buffer.from(kit['cover.png']),await png())
 }
 click('#customize');assert.equal(q('#arttools').hidden,false)
 click('#remix');assert(!(await png()).equals(original))
 for(const b of all('#styles button')){b.click();await png()}
 // Unbroken 70-char cover headline renders cleanly without errors
 change('#headline','0123456789'.repeat(7));await png()
 click('#auto')
 change('#headline','My edited cover')
 click('#write');assert(!q('#writing').hidden)
 change('#posttitle','Custom title');change('#copytext','My own draft');await q('#copy').onclick()
 assert.equal(clipboard,'Custom title\n\nMy own draft')
 click('#angles');btn('#hooks button',1);assert.notEqual(body(),'My own draft')
 await new Promise(resolve=>requestAnimationFrame(resolve))
 assert.equal(w.document.activeElement,q('#posttitle'))
 change('#posttitle','Another headline');change('#copytext','Independent edit')
 click('#angles');btn('#hooks button',0);assert.equal(body(),'My own draft')
 lengthMode('auto')
 prepare('zh');assert.equal(q('#channels').value,'3')
 assert.match(body(),/[\u4e00-\u9fff]/)
 if(repo==='prettier/prettier')assert.equal(title(),fixture==='--offline'?'Prettier：自动统一代码排版，把缩进和换行争论留在提交前':'Prettier：把代码排版争论留在提交之前，长参数调用一眼看清')
 assert.equal(all('#channels option').length,6)
 change('#posttitle','中文标题');change('#copytext','中文草稿')
 click('#settings');change('#length','detail','change');click('#confirm')
 assert.notEqual(body(),'中文草稿')
 change('#copytext','详细内容');click('#settings');change('#length','auto','change');click('#confirm')
 assert.equal(body(),'中文草稿')
 click('#settings');change('#length','detail','change');click('#confirm');assert.equal(body(),'详细内容')
 click('#settings');change('#length','auto','change');click('#confirm')
 setChannel(4);const wx=body();setChannel(5);assert.notEqual(body(),wx)
 // Reddit in Chinese mode shows English community notice
 setChannel(1);assert(!q('#channelnote').hidden)
 setChannel(3);assert(q('#channelnote').hidden);assert.equal(body(),'中文草稿')
 for(const i of [1,2,0]){
  click('#angles');btn('#hooks button',i);assert.equal(body()==='中文草稿',i===0)
 }
 lengthMode('short')
 prepare('zh','en');assert.equal(body(),'My own draft');assert.equal(title(),'Custom title')
 assert.equal(q('#headline').value,'My edited cover')
 lengthMode('auto')
 prepare('en','zh');assert.equal(body(),'中文草稿')
 click('#customize');change('#headline','修改过的标题');const saved=await png()
 click('#write')
 btn('.stamps button',0);assert.equal(q('.stamps button').getAttribute('aria-pressed'),'true')
 click('#zip')
 const files=unzipSync(new Uint8Array(await zip.arrayBuffer()))
 assert.equal(Object.keys(files).length,8)
 assert.deepEqual(Buffer.from(files['cover.png']),saved)
 assert.equal(strFromU8(files['掘金.md']),'中文标题\n\n中文草稿')
 assert(strFromU8(files['微信公众号.txt']).includes(wx))
 assert.match(strFromU8(files['发布护照.txt']),/修改过的标题/)
 lengthMode('short')
 prepare('en');click('#zip')
 const english=unzipSync(new Uint8Array(await zip.arrayBuffer()))
 assert.equal(Object.keys(english).length,5)
 assert.equal(strFromU8(english['X.txt']),'Custom title\n\nMy own draft')
 click('#sources');assert(q('#evidence p'));click('#brief .close')
 if(repo==='pallets/flask'){
  click('#codemap')
  const expand=async el=>{assert(el);await el.onclick();assert.equal(el.getAttribute('aria-expanded'),'true')}
  await expand(q('aside .file button'))
  assert(q('aside .children a').href.includes('github.com/pallets/flask/'))
  await expand(q('aside .children .file button'))
  assert(q('aside .children .children a').href.includes('/src/flask/'))
  click('#map .close')
 }
 click('#back');click('#resume');assert.equal(body(),'My own draft')
 click('#back');console.log('UI, bilingual edits and both kits',repo,'passed')
}
await submit('https://github.com/octocat/Hello-World')
assert(q('#copytext').readOnly);assert(q('#copy').disabled)
change('#pitch','A place to practice using Git.');click('#apply')
assert.match(title(),/Hello-World/)
assert.match(body(),/practice using Git/)
assert(!q('#promptdone').hidden&&q('#promptform').hidden)
click('#editpitch');assert(!q('#promptform').hidden)
navigator.clipboard=null;await q('#copy').onclick();assert(q('#manual').open)
assert(q('#manualtext').value.includes(body()));click('#manual .close');click('#back')
for(mode of [301,404,409,429,503]){await submit('https://github.com/a/b');assert(q('#status').textContent)}
const n=requests
for(const [bad,expected] of [
 ['','Enter a public GitHub'],
 ['not a url','github.com'],
 ['https://github.com/owner','repository name'],
 ['https://github.com.evil/a/b','github.com'],
 ['https://github.com/a/..','valid GitHub'],
 ['https://github.com@evil.example/a/b','github.com'],
 ['https://github.com/settings/profile','valid GitHub']
]){
 await submit(bad);assert.match(q('#status').textContent,new RegExp(expected,'i'))
}
assert.equal(requests,n)
globalThis.fetch=async url=>({url,status:200,ok:true,json:()=>url.split('/').length===6?{id:9,full_name:'a/b',private:false}:url.endsWith('contents')?[{name:'<img onerror=x>',path:'<img onerror=x>',html_url:'https://evil.example/'}]:{encoding:'base64',content:btoa('<img src=x onerror=alert(1)>')}})
await submit('https://github.com/a/b');click('#codemap')
assert.equal(q('#tree img,aside img,#evidence img'),null)
assert(q('aside a').href.startsWith('https://github.com/a/b/'))
assert.deepEqual(errors,[])
console.log('Folders, fallback, URL normalization, clipboard fallback, rate limit and untrusted markup passed')
process.exit(0)
