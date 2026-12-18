export function parse(value){
 const m=/^https:\/\/github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/([\w.-]{1,104})\/?$/i.exec(value.trim())
 const name=m?.[2].replace(/\.git$/i,'')
 if(!name||/^\.+$/.test(name)||name.length>100||m[1].includes('--'))throw Error('url')
 return m[1]+'/'+name
}
const reservedOwners=new Set([
 'about','account','apps','codespaces','collections','contact','customer-stories','dashboard',
 'enterprise','events','explore','features','gist',' issues','join','login','logout','marketplace',
 'new','notifications','orgs','organizations',' packages','pricing','pulls','readme','search',
 'security',' session','settings','signup','site','sponsors','stars','team','topics','trending','users','watching'
].map(s=>s.trim()))
export function parseInput(value){
 const raw=String(value??'').trim().replace(/^<|>$/g,'').trim()
 if(!raw)throw Error('blank')
 if(/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?\/[\w.-]{1,104}\/?$/i.test(raw)){
  const slug=parse('https://github.com/'+raw.replace(/\/+$/,''))
  if(reservedOwners.has(slug.split('/')[0].toLowerCase()))throw Error('url')
  return slug
 }
 let candidate=raw
 if(/^(?:www\.)?github\.com(?:\/|$)/i.test(candidate))candidate='https://'+candidate
 else if(/^http:\/\/(?:www\.)?github\.com(?:\/|$)/i.test(candidate))candidate='https://'+candidate.slice(7)
 if(!/^https?:\/\//i.test(candidate))throw Error('host')
 if(/(?:\/|%2f)\.{1,2}(?:\/|%2f|$|[?#])/i.test(candidate))throw Error('url')
 let u
 try{u=new URL(candidate)}catch{throw Error('host')}
 if(u.username||u.password||!['github.com','www.github.com'].includes(u.hostname.toLowerCase()))throw Error('host')
 let decoded
 try{decoded=u.pathname.split('/').filter(Boolean).map(s=>decodeURIComponent(s))}catch{throw Error('url')}
 if(decoded.some(p=>p==='.'||p==='..'||/[\0-\x1f\\]/.test(p)))throw Error('url')
 if(decoded.length<2)throw Error('owner')
 const [owner,repoPart]=decoded
 if(reservedOwners.has(owner.toLowerCase()))throw Error('url')
 return parse('https://github.com/'+owner+'/'+repoPart)
}
// Retire the optional GitHub token cached by older releases.
try{globalThis.window?.sessionStorage?.removeItem('repo2launch.token.v1')}catch{}
let githubToken=''
export let tokenRevision=0
export function getToken(){return githubToken}
export function setToken(value){
 const clean=String(value??'').trim()
 if(/^(?:sk-|AIza|AQ\.)/.test(clean)||clean&&!/^[\x21-\x7e]{10,256}$/.test(clean))return false
 if(clean!==githubToken)tokenRevision++
 githubToken=clean
 return true
}
globalThis.window?.addEventListener?.('pagehide',()=>{githubToken=''})
export const pathPart=p=>p.split('/').every(v=>v&&v!=='.'&&v!=='..'&&!/[\\\0-\x1f\u202a-\u202e\u2066-\u2069]/.test(v))
export const encode=p=>p.split('/').map(encodeURIComponent).join('/')
export function target(repo,item){
 const root='https://github.com/'+repo+'/'
 const url=item.html_url
 if(typeof url==='string'&&url.startsWith(root)&&/^(blob|tree)\//.test(url.slice(root.length)))return url
 return root+(item.type==='dir'?'tree':'blob')+'/HEAD/'+encode(item.path)
}
const api='https://api.github.com'
export function extractMeta(data){
 return {
  description:typeof data?.description==='string'?data.description.replace(/[\0-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,350):'',
  topics:Array.isArray(data?.topics)?data.topics.filter(t=>typeof t==='string'&&/^[a-z0-9][a-z0-9-]{0,49}$/i.test(t)).slice(0,12):[],
  language:typeof data?.language==='string'?data.language.trim().slice(0,40):'',
  homepage:typeof data?.homepage==='string'&&/^https?:\/\/[^\s<>"]+$/i.test(data.homepage.trim())?data.homepage.trim().slice(0,200):'',
  stars:Number.isSafeInteger(data?.stargazers_count)&&data.stargazers_count>=0?data.stargazers_count:null,
  license:typeof data?.license?.spdx_id==='string'&&data.license.spdx_id!=='NOASSERTION'?data.license.spdx_id.slice(0,32):'',
  archived:data?.archived===true
 }
}
async function request(repo,resource,signal=AbortSignal.timeout(12000)){
 // Only follow redirects for GitHub's repository identity endpoint. Browser
 // manual redirects are opaque; never use a Location from the pasted URL.
 const identity=resource===''
 if(parse('https://github.com/'+repo)!==repo)throw Error('url')
 const tok=getToken()
 const init={
  credentials:'omit',redirect:identity?'follow':'manual',referrerPolicy:'no-referrer',signal
 }
 if(tok)init.headers={Authorization:'Bearer '+tok}
 const r=await fetch(api+'/repos/'+repo+(identity?'':'/'+resource),init)
 if(identity&&r.url&&!r.url.startsWith(api+'/'))throw Error('moved')
 if(r.type==='opaqueredirect'||(r.status>=300&&r.status<400))throw Error('moved')
 if(r.status===404&&resource==='readme')return null
 if(r.status===401&&tok)throw Error('token')
 if(r.status===429||(r.status===403&&(r.headers?.get('x-ratelimit-remaining')==='0'||r.headers?.get('retry-after'))))throw Error('limited')
 if(r.status===403)throw Error('denied')
 if(r.status===409)throw Error('empty')
 if(r.status===404)throw Error('missing')
 if(!r.ok)throw Error('github')
 const data=await r.json()
 if(identity){
  if(!Number.isSafeInteger(data?.id)||data.id<1||data.private!==false||typeof data.full_name!=='string')throw Error('moved')
  const canonical=data.full_name
  if(![api+'/repositories/'+data.id,api+'/repos/'+repo,api+'/repos/'+canonical].includes(r.url))throw Error('moved')
  try{if(parse('https://github.com/'+canonical)!==canonical)throw Error('url')}
  catch{throw Error('moved')}
  return {canonical,meta:extractMeta(data)}
 }
 return data
}
export async function listing(repo,path='',signal){
 if(path&&!pathPart(path))throw Error('url')
 const raw=await request(repo,'contents'+(path?'/'+encode(path):''),signal)
 if(!Array.isArray(raw)||!raw.length)throw Error('empty')
 const entries=raw.slice(0,1000).filter(i=>typeof i.name==='string'&&pathPart(i.name)&&!i.name.includes('/')&&i.path===(path?path+'/':'')+i.name)
 if(!entries.length)throw Error('empty')
 return entries
}
function decodeBase64Doc(data){
 if(!data||data.encoding!=='base64'||typeof data.content!=='string')return ''
 const bytes=Uint8Array.from(atob(data.content.replace(/\s/g,'').slice(0,87384)),c=>c.charCodeAt(0))
 let raw=new TextDecoder().decode(bytes.slice(0,65536))
 if(data.size>65536)raw=raw.slice(0,Math.max(0,raw.lastIndexOf('\n')))
 return raw
}
export async function readme(repo,signal){
 const data=await request(repo,'readme',signal)
 return decodeBase64Doc(data)
}
export function findChineseReadmePath(repo,raw,entries=[]){
 if((String(raw||'').match(/[\u4e00-\u9fff]/g)||[]).length>=80)return ''
 const files=(Array.isArray(entries)?entries:[])
  .filter(e=>typeof e==='string'||e?.type!=='dir')
  .map(e=>typeof e==='string'?e:(e?.path||e?.name||''))
  .filter(Boolean)
 const rootSimplified=files.find(f=>/^readme[._-]?(?:zh[._-]?(?:cn|hans)|cn)\.md$/i.test(f))
 if(rootSimplified&&pathPart(rootSimplified))return rootSimplified
 const rootGenericZh=files.find(f=>/^readme[._-]?zh\.md$/i.test(f))
 if(rootGenericZh&&pathPart(rootGenericZh))return rootGenericZh

 const head=String(raw||'').slice(0,8000)
 const repoLower=String(repo||'').toLowerCase()
 const normalizeHref=href=>{
  let p=String(href||'').trim().replace(/[?#].*$/,'')
  if(!p)return ''
  const ghMatch=/^https?:\/\/(?:www\.)?github\.com\/([^/\s]+\/[^/\s]+)\/blob\/[^/\s]+\/(.+)$/i.exec(p)
  if(ghMatch){
   if(ghMatch[1].toLowerCase()!==repoLower)return ''
   p=ghMatch[2]
  }else if(/^(?:https?:|mailto:|javascript:|#)/i.test(p)){
   return ''
  }
  p=p.replace(/^\.?\//,'')
  if(!/\.md$/i.test(p)||p.includes('..')||!pathPart(p))return ''
  return p
 }
 const candidates=[]
 const pushCandidate=(href,label)=>{
  const p=normalizeHref(href)
  if(!p)return
  const base=p.split('/').pop()||''
  const cleanLabel=String(label||'').replace(/<[^>]+>/g,' ').trim()
  const isTrad=/(?:zh[._-]?(?:tw|hk|hant)|繁體|繁体)/i.test(base+' '+cleanLabel)
  const isSimpName=/readme[._-]?(?:zh[._-]?(?:cn|hans)|cn)\.md$/i.test(base)
  const isZhName=/readme[._-]?zh\.md$/i.test(base)
  const isZhLabel=/简体中文|中文/.test(cleanLabel)
  if(!isSimpName&&!isZhName&&!isZhLabel)return
  const score=(isSimpName?4:0)+(isZhName?3:0)+(isZhLabel?3:0)-(isTrad?5:0)
  if(score>0)candidates.push({p,score})
 }
 for(const m of head.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]{1,120}?)<\/a>/gi)){
  pushCandidate(m[1],m[2])
 }
 for(const m of head.matchAll(/\[([^\]\n]{1,60})\]\(([^)\s]+)\)/g)){
  pushCandidate(m[2],m[1])
 }
 candidates.sort((a,b)=>b.score-a.score)
 return candidates[0]?.p||''
}
export async function chineseReadme(repo,entries,raw,signal=AbortSignal.timeout(8000)){
 const path=findChineseReadmePath(repo,raw,entries)
 if(!path)return ''
 try{
  const data=await request(repo,'contents/'+encode(path),signal)
  const text=decodeBase64Doc(data)
  return (text.match(/[\u4e00-\u9fff]/g)||[]).length>=20?text:''
 }catch{return ''}
}

// Fetch repository identity + metadata first (1 RTT, immediate 404 detection,
// automatic rename resolution), then fetch root contents and README in parallel.
export async function importRepo(repo,signal=AbortSignal.timeout(24000)){
 let {canonical,meta}=await request(repo,'',signal)
 const loadFiles=async slug=>{
  const [entries,raw]=await Promise.all([listing(slug,'',signal),readme(slug,signal)])
  return {repo:slug,entries,raw,meta}
 }
 try{return await loadFiles(canonical)}
 catch(err){
  if(signal.aborted||(!['moved','missing'].includes(err.message)&&!(err instanceof TypeError)))throw err
  let next
  try{next=await request(canonical,'',signal)}
  catch(e){
   if(err.message==='moved'&&e.message==='missing')throw Error('moved')
   throw e
  }
  if(next.canonical===canonical)throw err
  meta=next.meta
  return loadFiles(next.canonical)
 }
}
