import {readingPlan,estimate} from './budget.js'
import {generate} from './generate.js'
import {providers,eligible,validKey} from './providers.js'
import {byteCount,bareMaterial} from './documents.js'
import {publicMaterial,confirmPublic,readError} from './snapshot.js'
import {getToken} from './github.js'
import {renderPost} from './drafts.js'

const notices={
 'S-REPLY':['Unable to load the draft.','未能载入稿件。'],
 'S-FETCH':['Request interrupted.','请求中断。'],
 'P-EMPTY':['Only a name or greeting was found. Choose a README describing the project. No request.','README 只有名称或问候语，请选择写明用途的仓库。未调用模型。'],
 'P-KEY':['Check key format. No provider request.','请检查密钥格式，未调用模型。'],
 'P-EVIDENCE':['Excerpt check failed. No provider request.','公开摘录未通过校验，未调用模型。'],
 'P-PROVIDER':['Invalid provider. No request.','厂商无效，未调用模型。'],
 'P-REUSE':['Use a separate key for each provider. No request.','请使用该厂商独立的密钥，未调用模型。'],
 'G-SHAPE':['Unexpected provider response structure.','服务商响应结构异常。'],
 'G-REFUSED':['The provider declined this request.','模型拒答或内容被过滤。'],
 'G-REGION':['The provider does not support this region.','服务商不支持该地区。'],
 'G-BILLING':['Insufficient balance or spending limit reached.','余额不足或已达消费限额。'],
 'G-422':['The provider rejected the request parameters.','服务商未接受请求参数。'],
 'G-400':['Provider rejected the request. Check parameters or prerequisites.','服务商拒绝请求，请核对参数或项目条件。'],
 'G-401':['Provider authentication failed.','服务商身份验证失败。'],
 'G-403':['Provider denied access.','服务商拒绝访问。'],
 'G-404':['Provider resource or model not found.','服务商未找到所请求的资源或模型。'],
 'G-429':['Provider rate or quota limit reached.','服务商已限流或配额不足。'],
 'G-5XX':['Provider service error.','模型服务端错误。'],
 'G-REDIRECT':['Upstream redirect refused.','已阻止上游重定向。'],
 'G-HTTP':['Other upstream HTTP error.','上游返回其他 HTTP 错误。'],
 'G-FETCH':['No response. Check your connection or browser access.','模型服务未响应。'],
 'G-TIME':['The provider timed out.','等待模型响应超时。'],
 'G-BODY':['Upstream response unreadable or too large.','上游响应无法读取或过大。'],
 'G-JSON':['Invalid upstream JSON response.','上游响应不是有效的 JSON 对象。'],
 'G-EMPTY':['No usable draft returned.','未返回可用候选稿。'],
 'G-MAX':['Output token limit reached.','生成内容达到输出上限。'],
 'G-STOP':['Generation did not finish normally.','生成未正常完成。'],
 'G-TEXT':['Draft is not valid JSON.','候选稿不是有效的 JSON。'],
 'R-SAFE':['The draft contains unsafe or private text.','返回内容含可疑指令、凭据或无法安全处理的文本。'],
 'R-INSUFFICIENT':['No readable draft was returned.','模型未返回可读正文。'],
 'R-CHECK':['Could not prepare the draft.','暂时无法整理返回内容。']
}
// No provider prose, status strings or internal codes in the editor.
export function explain(code,t){
 if(!Object.hasOwn(notices,code))code='S-REPLY'
 const action=code.startsWith('R-')?t(' Check the selected source and continue editing the original.',' 可对照取材继续编辑原稿。'):
  ['G-401','G-403','G-BILLING','G-429','G-REGION'].includes(code)?t(' Check access and usage with your provider.',' 可在服务商后台核对权限和用量。'):
  ['S-REPLY','S-FETCH','G-TIME','G-FETCH'].includes(code)?t(' Check provider usage before sending again.',' 再次发送前请先核对用量。'):
  t(' Continue with the original.',' 可继续编辑原稿。')
 const reason=t(...notices[code])
 if(code.startsWith('P-')||code==='G-400')return reason+t(' No retry.','未重试。')
 return (reason+action+t(' No retry.','未重试。')).replaceAll('。 ','。')
}
export function coverage(p,t){
 const lines=p.documents.map(d=>{
  const size=d.parts.reduce((n,x)=>n+byteCount(x.text),0)
  return d.name+' · '+(d.partial?t('Partial · omitted sections not read','仅读部分，未发送的内容未读'):t('Full','全文'))+(d.masked?t(' · contact or query data masked',' · 联系方式或查询参数已遮盖'):'')+' · '+size+' / '+d.bytes+' B'
 })
 for(const name of p.unavailable)lines.push(name+t(' · unavailable, not sent',' · 未读，未发送'))
 return lines.join('\n')+'\n'+t('Material JSON','材料 JSON')+' · '+byteCount(JSON.stringify(p))+' B'
}
const sessions=new WeakMap()
// Explicit whitelist. Credentials, authorizations and pending actions never enter drafts.
export function packAI(d){
 const s=sessions.get(d)
 if(!s)return null
 return {last:s.last,active:s.active?s.last:null,
  books:[...s.books].map(([id,b])=>[id,{packet:b.packet,book:b.book,
   zh:[...b.zh],en:[...b.en],zhView:b.zhView,enView:b.enView}])}
}
export function restoreAI(d,s){
 if(!s)return
 const books=new Map(s.books.map(([id,b])=>{
  if(!Object.hasOwn(providers,id)||b.packet.repo!==d.repo)throw Error('draft')
  return [id,{...b,name:providers[id].name,zh:new Map(b.zh),en:new Map(b.en)}]
 }))
 sessions.set(d,{books,last:s.last,active:books.get(s.active)||null})
}
export function basicOnly(d){
 const session=sessions.get(d)
 if(session)session.active=null
}

export const enhanced=d=>sessions.get(d)?.active||null
export const enhancedEdits=d=>[...(sessions.get(d)?.books.values()||[])].some(b=>b.zh.size||b.en.size)
export function enhancedPost(d,cn,index,mode){
 const s=enhanced(d)
 return s&&renderPost(s.book,d.repo,cn,index,mode)
}
// Treat malformed success responses as a failed handoff before mutating
// saved drafts. Re-render the exact advertised formats against this repo.
function editorReady(book,source,...credentials){
 try{
  if(!Array.isArray(book?.facts)||!book.facts.length||book.facts.length>32||
     !Array.isArray(book.channels)||book.channels.length!==6||book.facts[0].kind!=='purpose'||
     book.facts.some(f=>![f.zh,f.en,f.quote,f.source].every(x=>typeof x==='string')||!(f.zh.trim()||f.en.trim())||
      Boolean(f.source)!==Boolean(f.quote))||
     book.channels.some(c=>typeof c.zh!=='string'||typeof c.en!=='string')||
     book.review&&!Array.isArray(book.review.skipped))return false
  const body=JSON.stringify(book)
  if(credentials.some(k=>k&&body.includes(k)))return false
  for(const lang of ['zh','en'])for(const mode of ['short','detail']){
   const ids=book.usable?.[lang+mode],cn=lang==='zh'
   if(!Array.isArray(ids)||Boolean(ids.length)!==book.facts.some(f=>f[lang].trim())||ids.length>6||
     !ids.every(i=>Number.isInteger(i)&&i>=0&&i<(cn?6:3)&&!renderPost(book,source.repo,cn,i,mode).blocked))return false
  }
  return true
 }catch{return false}
}
export function setupEnhancement($,current,t,render){
 const launch=$('#enhance'),panel=$('#review'),key=$('#onekey'),send=$('#generate'),info=$('#notice'),compare=$('#compare')
 const picker=$('#provider'),request=$('#request'),forget=$('#forgetkey')
 let pending=false,problem='',plan,packet,target,epoch=0
 const used=new Map()
 launch.hidden=false
 for(const [id,p] of Object.entries(providers))picker.add(new window.Option(p.name+' · '+p.model,id))
 function clear(){
  key.value='';send.disabled=forget.disabled=true
 }
 function clearPanel(){
  epoch++;clear();plan=packet=target=null;problem=''
 }
 function enable(){
  forget.disabled=!key.value
  send.disabled=pending||key.disabled||request.hidden||!packet||!eligible(picker.value)||!validKey(key.value)
 }
 function refresh(){
  clear()
  const id=picker.value,session=sessions.get(target),book=session?.books.get(id)
  picker.disabled=pending
  packet=plan?.standard
  compare.hidden=!book
  compare.textContent=book&&session.active===book?t('View original','查看原稿'):t('View saved draft','查看已生成的稿件')
  request.hidden=key.disabled=true
  info.textContent=''
  if(book)return
  if(!packet){
   info.textContent=problem||t('Reading public README…','正在读取公开 README…')
   return
  }
  if(bareMaterial(packet)){info.textContent=t(...notices['P-EMPTY']);return}
  if(!eligible(id))return
  if(!window.isSecureContext||window.top!==window.self){
   info.textContent=t('Open this page directly over HTTPS.','请直接打开 HTTPS 页面。')
   return
  }
  const name=providers[id].name
  $('#tokens').textContent=t('Estimated input · ','预计输入 ')+estimate(id,packet)+' tokens'
  key.placeholder=name+t(' API key',' API 密钥')
  $('#outbound').textContent=t('Your restricted key, public repo name and README/SAFETY excerpts go directly to '+name+'. Charges may apply.',
   '密钥、公开仓库名及 README / SAFETY 摘录直发 '+name+'，可能扣费。请用限权密钥。')+
   (id==='gemini'?t(' Professionals 18+ only. Paid only in EEA, UK and Switzerland.','限合规地区成年专业用户，欧洲经济区、英国及瑞士须用付费服务。'):'')
  request.hidden=false
  key.disabled=pending
  if(pending)info.textContent=t('Generating…','正在生成…')
 }
 forget.onclick=()=>{clear();key.focus()}
 picker.onchange=refresh
 key.oninput=()=>{info.textContent='';enable()}
 panel.addEventListener('cancel',clearPanel)
 panel.addEventListener('click',e=>{
  if(e.target.closest('.close'))clearPanel()
 },true)
 panel.addEventListener('close',()=>{if(!panel.open)clearPanel()})
 window.addEventListener('pagehide',()=>{if(panel.open)panel.close();clearPanel();used.clear()})
 function readProblem(e){
  const detail=readError(e,t)
  if(!detail&&!e.safety)return ''
  return (e.safety?t('Required safety documentation unavailable. ','必要安全说明读取失败。'):'')+detail+t(' No model request.','未调用模型。')
 }
 launch.onclick=async()=>{
  clearPanel()
  const ticket=epoch,d=target=current()
  const session=sessions.get(d)
  picker.value=eligible(session?.last)?session.last:'deepseek'
  refresh()
  panel.showModal();panel.scrollTop=0
  let result
  try{result=await publicMaterial(d,readingPlan)}
  catch(e){
   if(epoch!==ticket||d!==current())return
   problem=readProblem(e)|| (e.message==='sample'?t('Import a public repository first.','请先导入公开仓库。'):
    e.message==='safety'?t('Missing safety documentation or operating limits. No model request.','未读到完整安全说明或必要的使用边界，已停止生成，未调用模型。'):
    e.message==='missingDoc'?t('This public repository has no readable README. No request.','公开仓库没有可读的 README，未调用模型。'):
    e.message==='empty'?t('The README is empty. No request.','README 文件为空，缺少项目说明，未调用模型。'):
    e.message==='size'?t('README exceeds the read or sampling budget. No request.','README 超出读取或取材上限（每份最多 1 MiB），未调用模型。'):
    e.message==='sensitive'?t('Possible credential or hidden controls. Sending disabled.','发现疑似凭证或隐藏控制字符，已禁止发送。'):
    t('Unable to verify a public README (UTF-8, 1 MiB per file). Nothing sent.','GitHub 读取失败或文件无法核实（需公开的 UTF-8 README）。未调用模型。'))
   refresh();return
  }
  if(epoch!==ticket||d!==current())return
  plan=result;refresh()
 }
 compare.onclick=()=>{
  const session=sessions.get(target),b=session?.books.get(picker.value)
  if(!b||target!==current())return
  session.active=session.active===b?null:b
  session.last=picker.value
  panel.close();render()
 }

 function fail(code){
  info.textContent=explain(code,t)
  info.scrollIntoView({block:'nearest'})
 }
 send.onclick=async()=>{
  enable()
  if(send.disabled||target!==current()||!panel.open)return
  const d=target,source=packet,ticket=epoch,id=picker.value
  const here=()=>panel.open&&epoch===ticket&&current()===d&&picker.value===id&&source===packet
  let secret=key.value
  clear()
  pending=key.disabled=picker.disabled=true
  info.textContent=t('Generating…','正在生成…')
  try{
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret))
   const fingerprint=Array.from(new Uint8Array(hash)).join('.')
   if(!here())return
   if(used.has(fingerprint)&&used.get(fingerprint)!==id)return fail('P-REUSE')
   if(secret===getToken()||/^(?:github_pat_|gh[pousr]_)/i.test(secret)||JSON.stringify(source).includes(secret)||
      (id==='gemini'?/^sk-/:/^(?:AIza|AQ\.)/).test(secret)||id==='deepseek'&&/^sk-(?:proj|svcacct)-/.test(secret))return fail('P-KEY')
   try{await confirmPublic(d,plan)}
   catch(e){
    if(here()){
     plan=packet=null
     problem=readProblem(e)||t('GitHub read failed. No model request.','GitHub 读取失败，未调用模型。')
     refresh()
    }
    return
   }
   if(!here()||secret===getToken())return
   used.set(fingerprint,id)
   const {book,error}=await generate(id,secret,source)
   if(!here())return
   if(error)return fail(error)
   if(!editorReady(book,source,secret,getToken()))return fail('S-REPLY')
   const session=sessions.get(d)||{books:new Map()}
   const b={name:providers[id].name,packet:source,book,zh:new Map(),en:new Map()}
   session.books.set(id,b);session.active=b;session.last=id;sessions.set(d,session)
   d.cover=false
   panel.close();render()
  }catch{if(here())fail('S-FETCH')}
  finally{
   secret='';pending=false;clear();picker.disabled=false
   if(here())key.disabled=false
   else if(panel.open)refresh()
  }
 }
}
