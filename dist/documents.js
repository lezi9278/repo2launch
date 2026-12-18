// Shared material contract. No dependency on the copy editor or project classifiers.
export const inputLimit=96*1024, wireLimit=192*1024, docLimit=1024*1024
export const safetyName=/^(?:docs?\/)?safety\.md$/i
export const drivingScope=s=>/\b(?:driver[- ]assistance|assisted driving|adaptive cruise control|automated lane centering)\b|辅助驾驶|驾驶辅助|自适应巡航/i.test(s)
export const safetyLink=s=>s.match(/(?:\]\(|href=["'])(?:\.\/)?((?:docs?\/)?safety\.md)[)"']/i)?.[1]
const encoder=new TextEncoder()
export const byteCount=s=>encoder.encode(s).byteLength
export const docName=/^(?:(?:docs?|translations?|i18n)\/)?readme(?:[._-](?:en(?:[._-]us)?|zh(?:[._-](?:cn|hans))?|cn))?(?:\.(?:md|mdown|markdown|rst|txt|adoc|org|html|wiki|asciidoc))?$/i
// Fail closed for recognizable credentials. Never treat commands or URLs as actions.
export const sensitive=s=>/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u200b\u202a-\u202e\u2066-\u2069]|-----BEGIN [^\n]*PRIVATE KEY|(?:github_pat_|gh[pousr]_|\bsk-|AIza|AKIA|AQ\.)[\w-]{15,}|\bbearer\s+[a-z0-9._~+/-]{12,}|(?:password|secret|api[_-]?key|access[_-]?token|token|密码|密钥)["']?\s*[:=]\s*["']?[\w+./-]{8,}|https?:\/\/[^/\s:]+:[^/\s]+@/i.test(s)
export const maskQuery=raw=>raw.replace(/([?&](?:token|key|api[_-]?key|access[_-]?token|signature)=)[^&#\s"'<>)]*/ig,'$1[removed]')
const email=/[\w.+-]{1,64}@[\w.-]+\.[a-z]{2,}/ig
const separator=s=>/^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(s)
const essential=s=>/\b(?:not for production|do not use in production|not for commercial use|research (?:purposes|use) only|no longer (?:being )?(?:updated|maintained)|not (?:suitable |intended )?for production|must not be used in production|non-commercial use only)\b|禁止商用|不得商用|禁止用于生产|不得用于生产|仅供研究|仅限研究|停止更新|不再更新|不再维护|停止维护/i.test(s)
const caution=/\b(?:limitations?|restrictions?|requirements?|deprecated|unsupported|warning|caution|must|requires?|only|unless|not supported|no longer|privacy|security)\b|限制|不支持|须|禁止|警告|条件|仅限|隐私|注意|风险/i

// Keep complete Markdown sections when possible. For giant tables and sections
// use whole blocks/rows. Preserve original order and report gaps by line number.
function sampleSections(raw,budget){
 const lines=raw.match(/[^\n]*\n|[^\n]+$/g)||[]
 if(lines.length>120000)throw Error('size')
 const sizes=lines.map(byteCount),chosen=new Set(),sections=[],heads=[],tables=[],priority=[]
 let section,code=''
 for(let i=0;i<lines.length;i++){
  const line=lines[i],fence=line.match(/^\s{0,3}(`{3,}|~{3,})/)?.[1]
  if(fence)code=code?(fence.startsWith(code)?'':code):fence
  const heading=!code&&(/^ {0,3}#{1,6}\s+\S|^\s*<h[1-6]\b/i.test(line)||(/\S/.test(line)&&/^ {0,3}(?:=+|-{3,})\s*$/.test(lines[i+1]||'')))
  if(!section||heading){
   section={begin:i,end:i,important:!i||caution.test(line)||/index|contents|目录|usage|how to|安装|用法|参数|options/i.test(line)}
   sections.push(section)
   if(heading)heads.push([i,i+1])
  }
  section.end=i+1
  if(!code&&line.includes('|')&&separator(lines[i+1]||'')){
   let end=i+2
   while(end<lines.length&&lines[end].includes('|')&&!separator(lines[end+1]||''))end++
   tables.push({start:i,end})
  }
  if(!code&&caution.test(line))priority.push([i,i+1])
 }
 let left=budget
 function take(a,b){
  let need=0
  for(let i=a;i<b;i++)if(!chosen.has(i)&&(need+=sizes[i])>left)return false
  for(let i=a;i<b;i++)chosen.add(i)
  left-=need
  return true
 }
 // Repeated bisection spreads selection through the document even if the
 // complete set of headers alone would exhaust the budget.
 function* spread(list){
  if(!list.length)return
  yield list[0]
  if(list.length<2)return
  yield list.at(-1)
  const queue=[[1,list.length-1]]
  for(let i=0;i<queue.length;i++){
   const [a,b]=queue[i]
   if(a>=b)continue
   const m=(a+b)>>1
   yield list[m];queue.push([a,m],[m+1,b])
  }
 }
 // Reserve the opening definition, safety links and end conditions.
 for(const [i,line] of lines.entries())if(drivingScope(line)||safetyLink(line)||essential(line))take(i,i+1)
 for(let i=0;i<Math.min(32,lines.length)&&left>budget*.87;i++)take(i,i+1)
 for(const item of spread(priority.filter(([i])=>!lines[i].includes('|'))))if(left>budget*.77)take(...item)
 for(const h of spread(heads))take(...h)
 for(const t of spread(tables))t.ok=take(t.start,t.start+2)
 for(const s of spread(sections))if(s.important&&s.end-s.begin<500&&sizes.slice(s.begin,s.end).reduce((a,b)=>a+b,0)<=budget/5)take(s.begin,s.end)

 for(const t of spread(tables))if(t.ok&&t.start+2<t.end)take(t.start+2,t.start+3)
 for(const t of spread(tables))if(t.ok&&t.start+3<t.end&&left>budget*.23)take(t.start+3,t.start+4)
 for(const item of spread(priority))if(left>budget*.18)take(...item)
 for(const s of spread(sections))if(s.end-s.begin<1000)take(s.begin,s.end)
 // Fill remaining room fairly with whole paragraphs or complete table rows.
 const queues=[]
 for(const s of sections){
  const blocks=[]
  let start=s.begin
  for(let i=start;i<s.end;i++){
   if(lines[i].includes('|')||!lines[i].trim()||i+1===s.end){
    if(i>start&&lines[i].includes('|'))blocks.push([start,i]),start=i
    blocks.push([start,i+1]);start=i+1
   }
  }
  queues.push([...spread(blocks)])
 }
 let active=[...spread(queues)]
 for(let n=0;active.length&&left>0;n++){
  active=active.filter(q=>q.length>n)
  for(const q of active)take(...q[n])
 }
 const parts=[]
 for(let i=0;i<lines.length;){
  if(!chosen.has(i)){i++;continue}
  const start=i
  while(chosen.has(i))i++
  parts.push({line:start+1,text:lines.slice(start,i).join('')})
 }
 if(!parts.some(p=>p.text.trim()))throw Error('size')
 return parts
}
export function material(repo,files,unavailable=[],limit=inputLimit){
 if(!files.length)throw Error('empty')
 const docs=files.map(({name,raw})=>{
  const bytes=byteCount(raw)
  if(!raw.trim())throw Error('empty')
  if(bytes>docLimit)throw Error('size')
  const safe=maskQuery(raw).replace(email,'[email removed]')
  if(sensitive(maskQuery(raw))||sensitive(safe))throw Error('sensitive')
  return {name,bytes,masked:raw!==safe,safe,size:byteCount(safe)}
 })
 const quotas=docs.map(d=>Math.min(d.size,Math.floor(limit/docs.length)))
 let extra=limit-quotas.reduce((n,v)=>n+v,0)
 for(let i=0;i<docs.length;i++){
  const add=Math.min(extra,docs[i].size-quotas[i]);quotas[i]+=add;extra-=add
 }
 const documents=[]
 for(let i=0;i<docs.length;i++){
  const {name,bytes,masked,safe,size}=docs[i]
  const budget=quotas[i]
  const partial=size>budget
  const parts=partial?sampleSections(safe,budget):[{line:1,text:safe}]
  if(partial){
   const chosen=new Set(parts.flatMap(p=>p.text.split('\n').map((line,i)=>line.trim()?p.line+i:0)))
   if(safe.split('\n').some((line,i)=>!chosen.has(i+1)&&(drivingScope(line)||safetyLink(line)||essential(line))))throw Error('safety')
  }
  if(partial&&drivingScope(safe)&&!parts.some(p=>drivingScope(p.text)))throw Error('safety')
  if(partial&&safetyName.test(name))throw Error('safety')
  documents.push({name,bytes,partial,masked,parts})
 }
 const p={repo,documents,unavailable}
 if(byteCount(JSON.stringify(p))>wireLimit)throw Error('wire')
 verifyMaterial(p)
 return p
}
export function verifyMaterial(p){
 const shape=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(' ')===keys
 const must=x=>{if(!x)throw Error('material')}
 must(shape(p,'documents repo unavailable')&&typeof p.repo==='string'&&/^[a-z\d][a-z\d-]{0,38}\/(?!\.+$)[\w.-]{1,100}$/i.test(p.repo))
 must(Array.isArray(p.documents)&&p.documents.length>=1&&p.documents.length<=3&&Array.isArray(p.unavailable)&&p.unavailable.length<=1)
 const names=[...p.documents.map(d=>d.name),...p.unavailable]
 must(names.length<=3&&new Set(names.map(n=>n.toLowerCase())).size===names.length&&names.every(n=>typeof n==='string'&&(docName.test(n)||safetyName.test(n))))
 must(docName.test(p.documents[0].name)&&names.filter(n=>docName.test(n)).length<=2&&names.filter(n=>safetyName.test(n)).length<=1)
 const safety=p.documents.find(d=>safetyName.test(d.name))
 const readmes=p.documents.filter(d=>docName.test(d.name)).flatMap(d=>d.parts.map(x=>x.text)).join('\n')
 const link=safetyLink(readmes)
 if(link&&(!safety||safety.name!==link)||safety&&safety.partial)throw Error('safety')
 const corpus=[readmes,safety?.parts?.[0]?.text||''].join('\n')
 // A driver-assist pitch without a first-party operational boundary is unsafe.
 if(drivingScope(corpus)&&!/(?:not (?:an? )?(?:autonomous|self-driving)|非自动驾驶|不是自动驾驶)/i.test(corpus))throw Error('safety')
 let total=0
 for(const d of p.documents){
  must(shape(d,'bytes masked name partial parts')&&typeof d.partial==='boolean'&&typeof d.masked==='boolean'&&Number.isSafeInteger(d.bytes)&&d.bytes>0&&d.bytes<=docLimit)
  must(Array.isArray(d.parts)&&d.parts.length>0)
  let last=0,size=0
  for(const part of d.parts){
   must(shape(part,'line text')&&Number.isSafeInteger(part.line)&&part.line>last&&part.line<=docLimit&&typeof part.text==='string'&&part.text.length)
   last=part.line+part.text.split('\n').length-1-(part.text.endsWith('\n')?1:0)
   size+=byteCount(part.text)
  }
  must(d.parts.some(x=>x.text.trim()))
  must(d.partial||d.parts.length===1&&d.parts[0].line===1&&(d.masked||size===d.bytes))
  total+=size
 }
 const s=JSON.stringify(p)
 must(total<=inputLimit&&byteCount(s)<=wireLimit&&!sensitive(s)&&!s.match(email)&&p.documents.every(d=>d.parts.every(x=>!sensitive(x.text))))
}

// This is a negative test only. A short but descriptive line must remain
// eligible. Never infer a purpose from a heading, a name or a greeting.
export function bareMaterial(packet){
 const slug=packet.repo.split('/')[1].toLowerCase()
 return packet.documents.filter(d=>docName.test(d.name)).every(d=>d.parts.every(p=>
  p.text.split('\n').every(line=>{
   const v=line.trim().replace(/^#+\s*|^>\s*/,'').replace(/[*~\x60]/g,'').trim().toLowerCase()
   return v===slug||!/[a-z\p{L}\p{N}]/u.test(v)||/^(?:readme|hello(?:[ ,]+world)?|hi|你好(?:世界)?)[！!。 .]*$/i.test(v)
  })))
}
