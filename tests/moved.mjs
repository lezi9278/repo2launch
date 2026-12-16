// Offline; no SDK, network, or personal access token required.
import assert from 'node:assert/strict'
import {importRepo,listing,parse,parseInput,target,setToken,getToken} from '../dist/github.js'
import {message} from '../dist/lang.js'
const base='https://api.github.com'
const old='before/widgets',current='after/widgets-next',third='final/widgets'
const miss={status:404},moved={status:0,type:'opaqueredirect'}
const meta={id:72,full_name:current,private:false,description:'Widget toolkit for web apps.',topics:['widgets','ui'],language:'TypeScript',stargazers_count:420,license:{spdx_id:'MIT'},archived:false}
const identity={url:base+'/repositories/72',data:meta}
const currentIdentity={url:base+'/repos/'+current,data:meta}
const thirdIdentity={url:base+'/repositories/72',data:{...meta,full_name:third}}
const root={data:[{name:'src',path:'src',type:'dir'}]}
const child={data:[{name:'hello.js',path:'src/hello.js',type:'file'}]}
const doc={data:{encoding:'base64',content:btoa('README')}}
const original=globalThis.fetch

// URL normalization and distinct error codes
assert.equal(parseInput('https://github.com/expressjs/express'),'expressjs/express')
assert.equal(parseInput('github.com/expressjs/express'),'expressjs/express')
assert.equal(parseInput('http://www.github.com/expressjs/express/'),'expressjs/express')
assert.equal(parseInput('expressjs/express'),'expressjs/express')
assert.equal(parseInput('https://github.com/expressjs/express/tree/master/lib'),'expressjs/express')
assert.equal(parseInput('https://github.com/expressjs/express/blob/main/Readme.md?plain=1#L5'),'expressjs/express')
assert.equal(parseInput('https://github.com/expressjs/express.git'),'expressjs/express')
assert.throws(()=>parseInput('   '),/^Error: blank$/)
assert.throws(()=>parseInput('not a url'),/^Error: host$/)
assert.throws(()=>parseInput('https://gitlab.com/a/b'),/^Error: host$/)
assert.throws(()=>parseInput('https://github.com.evil/a/b'),/^Error: host$/)
assert.throws(()=>parseInput('https://github.com@evil.example/a/b'),/^Error: host$/)
assert.throws(()=>parseInput('https://github.com/only-owner'),/^Error: owner$/)
assert.throws(()=>parseInput('https://github.com/'),/^Error: owner$/)
assert.throws(()=>parseInput('https://github.com/a/..'),/^Error: url$/)
assert.throws(()=>parseInput('https://github.com/settings/profile'),/^Error: url$/)

let queue
function expect(...steps){
 if(queue)assert.equal(queue.length,0,'not all requests made')
 queue=steps
}
globalThis.fetch=async(url,options)=>{
 const idx=queue.findIndex(([resource])=>url===base+'/repos/'+resource)
 assert(idx>=0,'unexpected request: '+url)
 const [resource,reply]=queue.splice(idx,1)[0]
 assert.equal(options.credentials,'omit')
 assert.equal(options.referrerPolicy,'no-referrer')
 assert.equal(options.redirect,resource.split('/').length===2?'follow':'manual')
 assert(options.signal instanceof AbortSignal)
 if(getToken())assert.equal(options.headers?.Authorization,'Bearer '+getToken())
 else assert.equal(options.headers,undefined)
 if(reply instanceof Error)throw reply
 const {status=200}=reply
 return {url,status,ok:status===200,json:async()=>reply.data,...reply}
}
try{
 const entered=parseInput('https://github.com/'+old+'.git')
 expect([old,identity],[current+'/contents',root],[current+'/readme',doc],[current+'/contents/src',child])
 const result=await importRepo(entered)
 assert.equal(result.repo,current)
 assert.equal(result.raw,'README')
 assert.equal(result.meta.description,'Widget toolkit for web apps.')
 assert.equal(result.meta.language,'TypeScript')
 assert.equal(result.meta.stars,420)
 assert.equal(result.meta.license,'MIT')
 assert.deepEqual(result.meta.topics,['widgets','ui'])
 const [file]=await listing(result.repo,result.entries[0].path)
 assert.equal(target(result.repo,file),'https://github.com/'+current+'/blob/HEAD/src/hello.js')

 // Missing README returns empty string cleanly
 expect([current,currentIdentity],[current+'/contents',root],[current+'/readme',miss])
 assert.equal((await importRepo(current)).raw,'')

 // Race move after initial identity resolution re-resolves both resources
 for(const reason of [moved,{status:301},miss,new TypeError('Failed to fetch')]){
  expect([old,identity],[current+'/contents',reason],[current+'/readme',doc],[current,thirdIdentity],[third+'/contents',root],[third+'/readme',doc])
  assert.equal((await importRepo(old)).repo,third)
 }

 // Reject invalid identity payloads, private repos, or cross-origin redirects
 for(const bad of [{...identity,url:base+'.example/repositories/72'},{...identity,url:base+'/repositories/71'},...['a/..','a/b?x=y','a/b/tree/main','a@evil.com/x'].map(full_name=>({...identity,data:{...meta,full_name}})),{...identity,data:{...meta,private:true}}]){
  expect([old,bad])
  await assert.rejects(importRepo(old),/^Error: moved$/)
 }

 // 404 fails immediately in a single request instead of two
 expect([old,miss])
 await assert.rejects(importRepo(old),/^Error: missing$/)

 for(const [resp,key] of [[{status:429},'limited'],[{status:403,headers:new Headers({'x-ratelimit-remaining':'0'})},'limited'],[{status:403},'denied'],[{status:409},'empty'],[{status:500},'github']]){
  expect([old,resp])
  await assert.rejects(importRepo(old),e=>e.message===key)
 }

 // Optional session token header + 401 handling
 const store=new Map()
 globalThis.sessionStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
 setToken('ghp_testToken123456')
 assert.equal(getToken(),'ghp_testToken123456')
 expect([old,{status:401}])
 await assert.rejects(importRepo(old),/^Error: token$/)
 setToken('')
 assert.equal(getToken(),'')

 for(const name of ['TimeoutError','AbortError']){
  const failure=new DOMException('request interrupted',name)
  expect([old,failure])
  await assert.rejects(importRepo(old),e=>e===failure)
 }
 expect()
 assert.match(message('missing',true),/迁移/)
 assert.match(message('timeout',false),/too long/)
 assert.match(message('owner',false),/repository name/)
 console.log('Moved imports, metadata, URL normalization, canonical child paths, identity validation, error states and timeouts passed.')
}finally{
 globalThis.fetch=original
 delete globalThis.sessionStorage
}
