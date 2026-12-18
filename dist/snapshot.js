// Only the AI path needs a commit-pinned snapshot and a second public
// visibility check. Basic imports keep the existing rename handling.
import {parse,findChineseReadmePath,pathPart,encode,extractMeta,getToken,tokenRevision} from './github.js'
import {maskQuery,sensitive,docLimit,docName,safetyName,safetyLink,material} from './documents.js'
let active
globalThis.window?.addEventListener?.('pagehide',()=>{active=null})
const api='https://api.github.com'
function current(s){
 if(s!==active||s.revision!==tokenRevision)throw Error('changed')
}
function limited(r){
 const after=r.headers.get('retry-after'),reset=Number(r.headers.get('x-ratelimit-reset'))*1000
 const wait=after&&/^\d+$/.test(after)?Date.now()+Number(after)*1000:Date.parse(after)
 const until=Math.max(wait||0,r.headers.get('x-ratelimit-remaining')==='0'||!after?reset:0)
 const e=Error(getToken()?'tokenLimit':'limited')
 if(until>Date.now()&&Number.isFinite(new Date(until).getTime()))e.until=until
 return e
}
async function request(s,resource,signal){
 current(s)
 const url=api+'/repos/'+s.repo+resource
 const init={method:'GET',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal}
 if(getToken())init.headers={Authorization:'Bearer '+getToken()}
 const r=await fetch(url,init)
 current(s)
 if(r.redirected||r.url!==url||r.status>=300&&r.status<400)throw Error('moved')
 if(r.status===401)throw Error(getToken()?'token':'denied')
 if(r.status===429)throw limited(r)
 if(r.status===403){
  if(r.headers.get('x-ratelimit-remaining')==='0'||r.headers.has('retry-after')||
     /rate limit|abuse detection/i.test((await r.json().catch(()=>null))?.message||''))throw limited(r)
  throw Error('denied')
 }
 if(r.status===409)throw Error('empty')
 if(r.status===404)throw Error('missing')
 if(!r.ok)throw Error('github')
 const data=await r.json()
 current(s)
 return data
}
async function identity(s,signal){
 const m=await request(s,'',signal)
 if(m?.private===true||['internal','private'].includes(m?.visibility))throw Error('private')
 if(m?.private!==false||m.visibility!=='public'||!Number.isSafeInteger(m.id)||m.id<=0||
    typeof m.full_name!=='string'||m.full_name.toLowerCase()!==s.repo.toLowerCase()||
    m.url!==api+'/repos/'+m.full_name||m.html_url!=='https://github.com/'+m.full_name||
    !m.default_branch||typeof m.default_branch!=='string')throw Error('public')
 if(s.id&&(s.id!==m.id||s.repo!==m.full_name||s.branch!==m.default_branch))throw Error('changed')
 return m
}
async function open(repo,signal){
 if(parse('https://github.com/'+repo)!==repo)throw Error('url')
 const s=active={repo,files:new Map(),revision:tokenRevision}
 const m=await identity(s,signal)
 s.repo=m.full_name;s.id=m.id;s.branch=m.default_branch
 // GitHub's default branch head, never a pasted ref, arbitrary object
 // or fork commit. Bracket the head with explicit public identity checks.
 const commits=await request(s,'/commits?per_page=1',signal)
 const head=commits?.[0]
 if(!Array.isArray(commits)||commits.length!==1||!/^[0-9a-f]{40}$/.test(head?.sha)||
    head.url!==api+'/repos/'+s.repo+'/commits/'+head.sha||
    head.html_url!=='https://github.com/'+s.repo+'/commit/'+head.sha)throw Error('public')
 s.ref='?ref='+head.sha
 await identity(s,signal)
 current(s)
 s.at=Date.now();s.tick=performance.now();s.meta=extractMeta(m)
 return s
}
async function tree(s,path,signal){
 if(path&&!pathPart(path))throw Error('url')
 const raw=await request(s,'/contents'+(path?'/'+encode(path):'')+s.ref,signal)
 if(!Array.isArray(raw)||!raw.length)throw Error('empty')
 const entries=raw.slice(0,1000).filter(i=>typeof i.name==='string'&&pathPart(i.name)&&!i.name.includes('/')&&i.path===(path?path+'/':'')+i.name)
 if(!entries.length)throw Error('empty')
 return entries
}
function file(s,path,signal){
 current(s)
 if(path&&!pathPart(path))throw Error('url')
 if(!s.files.has(path)){
  const route=path?'/contents/'+encode(path):'/readme'
  const read=request(s,route+s.ref,signal).then(x=>{
   if(typeof x?.path!=='string'||!pathPart(x.path)||path&&x.path!==path||
      x.url!==api+'/repos/'+s.repo+'/contents/'+encode(x.path)+s.ref)throw Error('public')
   return x
  })
  s.files.set(path,read)
 }
 return s.files.get(path)
}
function optional(e){
 return ['missing','github','empty','limited','tokenLimit','denied'].includes(e.message)||e instanceof TypeError
}
function decodeBase64Doc(data){
 if(!data||data.encoding!=='base64'||typeof data.content!=='string')return ''
 const bytes=Uint8Array.from(atob(data.content.replace(/\s/g,'').slice(0,87384)),c=>c.charCodeAt(0))
 let raw=maskQuery(new TextDecoder().decode(bytes.slice(0,65536)))
 if(sensitive(raw)||getToken()&&raw.includes(getToken()))throw Error('sensitive')
 if(data.size>65536)raw=raw.slice(0,Math.max(0,raw.lastIndexOf('\n')))
 return raw
}
async function load(repo,signal){
 const s=await open(repo,signal)
 const [entries,root]=await Promise.all([
  tree(s,'',signal).catch(e=>{if(!optional(e))throw e;return []}),
  file(s,'',signal).catch(e=>{if(e.message!=='missing')throw e;return null})
 ])
 current(s)
 s.entries=entries
 s.root=root
 return s
}
export async function importRepo(repo,signal=AbortSignal.timeout(24000)){
 const s=await load(repo,signal)
 const raw=decodeBase64Doc(s.root)
 const path=findChineseReadmePath(s.repo,raw,s.entries)
 let rawZh=''
 if(path&&docName.test(path)){
  try{
   const text=decodeBase64Doc(await file(s,path,signal))
   if((text.match(/[\u4e00-\u9fff]/g)||[]).length>=20)rawZh=text
  }catch(e){if(!optional(e))throw e}
 }
 current(s)
 // Keep the private file objects separate from editable or persisted state.
 const record={repo:s.repo,entries:structuredClone(s.entries),raw,rawZh,meta:s.meta}
 s.record=record
 return record
}
export function bindImport(record,d){
 if(!active||active.record!==record||active.repo!==d.repo)throw Error('changed')
 identities.set(d,active.id)
 active.owner=d
 active.record=null
}
function fresh(s,d){
 return s&&s.revision===tokenRevision&&s.owner===d&&s.repo===d.repo&&Date.now()>=s.at&&Date.now()-s.at<60000&&performance.now()-s.tick<60000
}
const plans=new WeakMap(),identities=new WeakMap()
export async function confirmPublic(d,plan){
 const s=plans.get(plan)
 if(!s||s!==active||s.owner!==d||s.repo!==d.repo||d.sample)throw Error('changed')
 // Recheck visibility at each explicit send, including after a long review.
 // Never replace reviewed bytes with a newer revision behind the user's back.
 try{await identity(s,AbortSignal.timeout(12000));current(s)}
 catch(e){if(active===s)active=null;throw e}
}
export async function publicMaterial(d,prepare=material){
 const {repo,sample}=d
 if(sample||parse('https://github.com/'+repo)!==repo)throw Error('sample')
 const signal=AbortSignal.timeout(20000)
 const prior=active
 const s=fresh(prior,d)?prior:await load(repo,signal)
 current(s)
 if(identities.has(d)&&identities.get(d)!==s.id)throw Error('changed')
 identities.set(d,s.id)
 s.owner=d
 if(!s.root)throw Error('missingDoc')
 async function doc(path){
  const x=path?await file(s,path,signal):s.root
  if(x.size>docLimit)throw Error('size')
  if(!(docName.test(x.path)||path&&safetyName.test(path))||path&&x.path!==path||x.type!=='file'||x.encoding!=='base64'||typeof x.content!=='string')throw Error('public')
  const bytes=Uint8Array.from(atob(x.content),c=>c.charCodeAt(0))
  if(bytes.length!==x.size)throw Error('public')
  if(!bytes.length&&path)throw Error('empty')
  return {name:x.path,raw:new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)}
 }
 const root=await doc(''),files=root.raw.trim()?[root]:[],unavailable=files.length?[]:[root.name]
 const chinese=(root.raw.match(/[\u4e00-\u9fff]/g)||[]).length>=80
 const lang=!files.length?/readme/i:chinese?/readme[._-]en/i:/readme[._-](?:zh|cn)/i
 const named=n=>docName.test(n)&&lang.test(n)&&n!==root.name
 // Only fixed-name README translations, never resolve a referenced URL.
 const linked=[...root.raw.matchAll(/(?:\]\(|href=["']|^\[[^\]\n]{1,48}\]:[ \t]*)(?:\.\/)?((?:(?:docs?|translations?|i18n)\/)?readme[\w.-]+)(?=[)"'\s]|$)/igm)].map(m=>m[1]).find(named)
 let other=linked
 if(!other){
  other=s.entries.find(x=>x.type==='file'&&x.name===x.path&&named(x.name))?.name
 }
 if(other){
  try{
   const alt=await doc(other)
   if(alt.raw.trim())files.push(alt)
   else unavailable.push(other)
  }catch(e){if(!files.length||!optional(e)&&!['size','empty'].includes(e.message))throw e;unavailable.push(other)}
 }
 if(!files.length)throw Error('empty')
 const safety=files.map(f=>safetyLink(f.raw)).find(Boolean)
 if(safety){
  try{files.push(await doc(safety))}
  catch(e){e.safety=true;throw e}
 }
 current(s)
 const plan=prepare(s.repo,files,unavailable)
 if(getToken()&&JSON.stringify(plan).includes(getToken()))throw Error('sensitive')
 plans.set(plan,s)
 return plan
}

export function readError(e,t){
 const limited=e.message==='limited'||e.message==='tokenLimit'
 if(limited){
  const msg=e.message==='limited'?t('GitHub anonymous rate limit. Try later or add a token in Settings.','GitHub 匿名读取已限流，请稍后再试或在设置中填入令牌。'):
   t('GitHub token rate limit. Wait before trying again.','GitHub 令牌读取已限流，请稍后再试。')
  return msg+(e.until?t(' Retry after ',' 建议重试时间 ')+new Date(e.until).toLocaleString()+t('.','。'):'')
 }
 return ({
  sensitive:t('Possible credential or hidden control in the file. Check the public source first.','公开文件中疑似含凭据或隐藏控制字符，请先核查来源。'),
  token:t('Invalid or expired GitHub token. Check Settings.','GitHub 令牌无效或已过期，请在设置中核对或清空。'),
  private:t('Choose a public GitHub repository.','GitHub 仓库未公开，请选择公开仓库。'),
  public:t('Cannot verify the public snapshot. Check the repository address.','无法确认仓库公开或文件版本一致，请核对仓库地址。'),
  changed:t('Repository or token changed. Import again.','仓库或令牌已变化，请重新导入。'),
  moved:t('GitHub address changed. Use its current URL.','GitHub 地址已变化，请使用当前公开地址。'),
  missing:t('Missing or private repository or file. Check its URL.','仓库或文件不存在，或未公开，请核对地址。'),
  denied:t('GitHub denied read access.','GitHub 拒绝读取，请核对访问权限。')
 })[e.message]||(e.name==='TimeoutError'?t('GitHub timed out. Check your connection.','GitHub 读取超时，请检查网络。'):'')
}
