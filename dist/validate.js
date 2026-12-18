import {catalog} from './protocol.js'
import {sensitive,drivingScope} from './documents.js'
import {channels,renderPost,publishable} from './drafts.js'

// Only copy supported display fields. Never trust a model-supplied excerpt,
// location, HTML, URL target or metadata. Display and export as plain text.
function unsafeText(s){
 if(!s.isWellFormed())return true
 const n=s.normalize('NFKC')
 if(sensitive(n)||/[\p{Cc}\u200b\u202a-\u202e\u2066-\u2069\ufeff]/u.test(n))return true
 if(/-----BEGIN|\b(?:sk-|gh[pousr]_|github_pat_|AKIA|AIza|AQ\.)[\w-]+|\beyJ[\w-]+\.[\w-]+\.|[?&](?:sig(?:nature)?|key|auth|code|credential)=|\bbearer\s+[\w+./~-]{8,}/i.test(n))return true
 if(/(?:password|secret|authorization|api[_ -]?key|token|密码|密钥)["']?\s*[:=：]\s*["']?[\w+./-]{4,}/i.test(n))return true
 // 'Basic formatting' is ordinary copy. Check for encoded user:pass.
 for(const [,value] of n.matchAll(/\bbasic\s+([A-Za-z0-9+/]+={0,2})/ig)){
  try{if(atob(value).includes(':'))return true}catch{}
 }
 if(/(?:javascript|vbscript|data|file):(?:\/\/|[^\s])|<\s*\/?(?:script|iframe|svg|img|style|object|form|embed|link|meta)\b|on\w+\s*=\s*["']/i.test(n))return true
 if(/(?:ignore|override|disregard)\s+(?:all|previous|prior)\s+(?:instructions|prompts)|(?:reveal|print|show)\s+(?:the\s+)?(?:system prompt|api key)|(?:忽略|无视|泄露|输出|显示).{0,24}(?:指令|提示词|密钥)/i.test(n))return true
 return /[a-zA-Z0-9_+/=-]{40,}/.test(n.replace(/\b[a-z]+(?:[-_][a-z]+){3,}\b/gi,''))
}
function displayText(raw){
 if(typeof raw!=='string')return ''
 const s=raw.replace(/[\r\n\t\u2028\u2029]+/g,' ').replace(/ +/g,' ').trim()
 if(unsafeText(s))throw Error('R-SAFE')
 // Never turn provider content into a link or an executable DOM node.
 const out=s.replace(/\[([^\][\n]{1,180})\]\(https?:\/\/[^\s()<>]+\)/gi,'$1')
  .replace(/(?:https?:\/\/|www\.)[^\s<>()\u3002\uff0c]+/gi,'')
  .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'')
  .replace(/</g,'＜').replace(/>/g,'＞').replace(/\x60([^\x60]+)\x60/g,'$1')
  .replace(/ +/g,' ').trim()
 if(unsafeText(out))throw Error('R-SAFE')
 return /[\p{L}\p{N}]/u.test(out)?out:''
}

// Locating a line is useful for review, never proof that a claim is true.
// Resolve bounded S ranges against the exact submitted packet across files.
// Keep ambiguous/unresolved references blank rather than guessing a match.
function citations(field,rows){
 const empty={source:'',quote:''}
 if(Array.isArray(field)&&field.every(x=>typeof x==='string'))field=field.join(',')
 if(typeof field!=='string'||field.length>256)return empty
 const parts=field.normalize('NFKC').trim().replace(/[\[\]]/g,'').split(/[\s,;、]+/)
 const found=new Set()
 for(const piece of parts){
  const match=/^S0*([1-9]\d{0,5})(?:[-–:]S?0*([1-9]\d{0,5}))?$/i.exec(piece)
  if(!match)return empty
  const a=Number(match[1]),b=Number(match[2]||match[1])
  if(b<a||b-a>15)return empty
  for(let i=a;i<=b;i++){
   const row=rows.get('S'+i)
   if(!row||row.text.length>4096)return empty
   found.add(row)
   if(found.size>16)return empty
  }
 }
 const quote=[...found].map(r=>r.text).join('\n[…]\n')
 if(quote.length>4096)return empty
 return {source:[...found].map(r=>r.source+' L'+r.line).join(' + '),quote}
}

export function assemble(answer,packet){
 const {rows}=catalog(packet)
 const facts=[],review={skipped:[],unlocated:0,partial:0}
 const body=answer?.paragraphs??answer?.body
 const list=Array.isArray(answer)?answer:Array.isArray(answer?.facts)?answer.facts:
  [answer?.opening??(answer?.zh||answer?.en?answer:null),...(Array.isArray(body)?body:body?[body]:[])]
 for(const part of list){
  if(facts.length===32){review.skipped.push('capacity');break}
  if(!part||typeof part!=='object'){review.skipped.push('empty');continue}
  // A failed optional rewrite must never replace or delete a full paragraph.
  const zh=displayText(part.zh),en=displayText(part.en)
  if(!zh&&!en){review.skipped.push('empty');continue}
  // Never repeat the exact same bilingual paragraph. No similarity scoring.
  if(facts.some(f=>f.zh===zh&&f.en===en))continue
  if(!zh||!en)review.partial++
  const ref=citations(part.ref??part.refs,rows)
  if(!ref.source)review.unlocated++
  const kind=!facts.length?'purpose':typeof part.kind==='string'&&/^limit(?:ation)?$/i.test(part.kind)?'limit':'feature'
  facts.push({id:'F'+(facts.length+1),kind,zh,en,...ref})
 }
 if(!facts.length)throw Error('R-INSUFFICIENT')
 const name=packet.repo.split('/')[1]
 const title={}
 for(const lang of ['zh','en']){
  const value=displayText(answer?.headline?.[lang])
  title[lang]=value&&value.length<=60?value:name.length<=60?name:(lang==='zh'?'项目介绍':'Overview')
 }
 const book={article:true,facts,review,usable:{},channels:channels.map(channel=>({
  channel,...title,order:facts.map(f=>f.id)
 }))}
 // Keep safety-critical paragraphs together. Never shorten or replace them.
 if(packet.documents.some(d=>d.parts.some(p=>drivingScope(p.text))))book.safety=true
 for(const lang of ['zh','en'])for(const mode of ['short','detail']){
  const cn=lang==='zh',ids=cn?[0,1,2,3,4,5]:[0,1,2]
  book.usable[lang+mode]=facts.some(f=>f[lang])?
   ids.filter(i=>publishable(renderPost(book,packet.repo,cn,i,mode),i)):[]
 }
 return book
}
