import {providers} from '../dist/providers.js'
import {unzipSync,strFromU8} from '../dist/vendor/fflate.js'
const repo='coast/format',base='https://api.github.com/repos/'+repo
const sha='a'.repeat(40),web='https://github.com/'+repo
const raw='# Format\nFormat is a command-line tool that checks basic formatting for Markdown files.\nRun format on a directory to check all Markdown files.\nThe check command does not change files.'
const file={type:'file',name:'README.md',path:'README.md',size:new TextEncoder().encode(raw).length,url:base+'/contents/README.md?ref='+sha}
const readme={...file,encoding:'base64',content:btoa(raw)}
const article={
 headline:{zh:'一次检查整个目录',en:'Check an entire directory'},
 opening:{ref:'S2',zh:'Format 能检查 Markdown 文件的基本格式。',en:'Basic formatting checks for your Markdown files.'},
 paragraphs:[{kind:'body',ref:'S3',zh:'给 Format 传入一个目录，就能检查里面的所有 Markdown 文件。',en:'Point Format at a directory to check every Markdown file inside it.'},
 {kind:'limit',ref:'S4',zh:'检查命令不会改写文件。',en:'The check command leaves your files unchanged.'}]
}
const example='DEMO-ONLY-0123'

export async function replay(lang,id,report=console.log,stopAt=''){
 const $=s=>document.querySelector(s),key=$('#onekey'),panel=$('#review')
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const click=s=>{check(!$(s).disabled,'disabled '+s);$(s).click()}
 const type=value=>{key.value=value;key.dispatchEvent(new window.Event('input'))}
 const choose=value=>{$('#provider').value=value;$('#provider').dispatchEvent(new window.Event('change'))}
 const wait=async fn=>{
  for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,25))}
  throw Error('timeout '+$('#status').textContent+' '+$('#notice').textContent)
 }
 const calls=[],bad=[]
 let provider=id
 let reject=false,privateRepo=false,clip,zip
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{clip=s}}})
 URL.createObjectURL=blob=>{zip=blob;return 'blob:offline'}
 document.addEventListener('click',e=>{if(e.target.matches('a[download]'))e.preventDefault()},true)
 globalThis.fetch=async(url,init)=>{
  const path=new URL(url).pathname
  if(url.startsWith(base)&&!JSON.stringify(init).includes(example)){
   const json=url===base?{id:1,full_name:repo,html_url:web,url:base,visibility:'public',private:privateRepo,default_branch:'main'}:
    url===base+'/commits?per_page=1'?[{sha,url:base+'/commits/'+sha,html_url:web+'/commit/'+sha}]:
    path.endsWith('/readme')?readme:path.endsWith('/contents')?[file]:null
   return {url,ok:!!json,status:json?200:404,headers:new Headers(),json:async()=>json}
  }
  if(url!==providers[provider].endpoint||init.method!=='POST'){bad.push('unexpected');throw Error('unexpected')}
  calls.push(init)
  if(reject)return Response.json({error:provider==='gemini'?{message:'User location is not supported for the API use.'}:{code:'unsupported_country_region_territory',message:example}},{status:provider==='gemini'?400:403})
  const text=JSON.stringify(article)
  return Response.json(id==='gemini'?{candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]}:{choices:[{finish_reason:'stop',message:{role:'assistant',content:text}}]})
 }
 click('#settings')
 $('#language').value=lang;$('#output').value=lang;$('#length').value='detail'
 click('#confirm')
 $('#url').value=repo
 click('#make')
 await wait(()=>panel.open&&!key.disabled)
 choose(id)
 const tokens=$('#tokens').textContent
 check(!$('#review details,#region,#cost,#currency,#materials,#wire,#payload')&&/\d+ tokens/.test(tokens)&&!/USD|CNY|费用|查看拟提交/.test(panel.textContent),'compact panel')
 const rect=panel.getBoundingClientRect(),line=$('#tokens').getBoundingClientRect()
 if(rect.height){
  check(panel.scrollWidth<=panel.clientWidth+1&&line.height<30&&key.getBoundingClientRect().top-line.bottom<15,'panel layout')
  report(window.innerWidth+' × '+window.innerHeight+' panel '+Math.round(rect.height)+' px')
 }
 report(id+' · '+lang+' · '+tokens)
 if(stopAt==='panel')return
 type(example);click('#forgetkey');check(!key.value,'clear')
 type(example);choose(id==='gemini'?'openai':'gemini');check(!key.value,'switch')
 choose(id);type(example)
 check(!calls.length,'early send')
 click('#generate');$('#generate').click()
 await wait(()=>!panel.open&&!$('#toBasic').hidden)
 check(calls.length===1&&!key.value,'single request')
 const req=calls[0]
 check(req.headers[id==='gemini'?'x-goog-api-key':'authorization']===(id==='gemini'?example:'Bearer '+example),'header')
 check(!req.body.includes(example)&&req.body.includes('Self-check silently')&&!req.headers['x-r2-region'],'body')
 check(req.credentials==='omit'&&req.redirect==='error'&&req.referrerPolicy==='no-referrer','transport')
 click('#platforms button[value="1"]')
 const expected=[article.headline[lang],article.opening[lang],...article.paragraphs.map(p=>p[lang]),web].join('\n\n')
 check($('#copytext').value===expected.split('\n\n').slice(1).join('\n\n'),'editor')
 if(stopAt==='draft')return
 click('#copy')
 check(clip===expected,'copy')
 click('#zip');await wait(()=>zip?.type==='application/zip')
 const files=unzipSync(new Uint8Array(await zip.arrayBuffer()))
 check(strFromU8(files[lang==='zh'?'Reddit-文案.txt':'Reddit.txt'])===clip&&files['cover.png'].length>5000,'ZIP')
 check(!Object.keys(files).filter(k=>k!=='cover.png').some(k=>strFromU8(files[k]).includes(example)),'exported key')
 check(!JSON.stringify([sessionStorage,localStorage]).includes(example),'stored key')
 click('#platforms button[value="0"]');click('#copythread')
 check(clip.includes(article.opening[lang])&&clip.includes(article.paragraphs[1][lang]),'X thread')
 report('PASS · clear, switch, single request, editor, copy, ZIP, X')
 click('#toBasic');click('#back');$('#url').value=repo;click('#basic')
 await wait(()=>!$('article').hidden&&!panel.open)
 click('#platforms button[value="1"]');clip=''
 click('#copy')
 check(clip.includes(repo)&&calls.length===1,'basic')
 // Choose an unused provider to test rejection without overwriting saved work.
 const next=id==='gemini'?'openai':'gemini'
 provider=next
 reject=true
 click('#enhance');choose(next)
 await wait(()=>!key.disabled)
 type('DEMO-ONLY-2345');click('#generate')
 await wait(()=>/不支持该地区|does not support this region/.test($('#notice').textContent))
 check(calls.length===2&&!key.value&&!$('#notice').textContent.includes(example),'region error')
 if(stopAt==='error')return
 privateRepo=true
 type('DEMO-ONLY-2345');click('#generate')
 await wait(()=>/仓库未公开|Choose a public GitHub repository/.test($('#notice').textContent))
 check(calls.length===2&&!key.value&&!bad.length,'private recheck')
 click('#review .close')
 check(!$('#copy').disabled,'fallback')
 report('PASS · no-key, provider region denial, private recheck, original preserved')
}
