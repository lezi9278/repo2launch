// Conservatively recognize an indexed API catalog. Never copy service names,
// links, prices or descriptions from rows into claims about the repository.
const cells=line=>line.trim().replace(/^\||\|$/g,'').split('|').map(s=>s.trim())
const schema='api|description|auth|https|cors'
function catalog(raw,description){
 if(!/\bcors\b/i.test(raw))return
 const lines=raw.slice(0,65536)
  .replace(/<!--[\s\S]*?(?:-->|$)|<(pre|script|style|code)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi,'\n')
  .split(/\r?\n/)
 let fence='',index=false,header=''
 const indexed=new Set(),topics=new Map()
 for(let i=0;i<lines.length;i++){
  const line=lines[i]
  if(fence){
   const close=line.match(/^ {0,3}(`{3,}|~{3,})\s*$/)
   if(close?.[1].startsWith(fence))fence=''
   continue
  }
  const open=line.match(/^ {0,3}(`{3,}|~{3,})/)
  if(open){fence=open[1];continue}
  if(!header)header=line.match(/^(?:#\s+|<h1\b[^>]*>)([^<>]{1,90})(?:<\/h1>)?\s*$/i)?.[1]||''
  if(/^#{1,4} +(?:index|categories|table of contents|目录|分类)\s*$/i.test(line)){index=true;continue}
  if(/^#{1,6} /.test(line))index=false
  if(index){
   for(const m of line.matchAll(/\[`?([\p{L} &-]{2,28})`?\]\(#[\p{L}\d_-]+\)/gu))indexed.add(m[1])
   continue
  }
  const key=line.match(/^#{2,4} +([\p{L} &-]{2,28})\s*$/u)?.[1].trim()
  if(!key||!indexed.has(key)||topics.has(key))continue
  if(/free|unlimited|ignore|api ?key|sponsor|without|no auth|免费|忽略|无需|免密|赞助/i.test(key))continue
  let j=i+1
  while(j<lines.length&&!lines[j].trim())j++
  if(cells(lines[j]||'').join('|').toLowerCase()!==schema)continue
  const divider=cells(lines[j+1]||'')
  if(divider.length!==5||!divider.every(s=>/^:?-{3,}:?$/.test(s)))continue
  const links=new Set()
  for(const row of lines.slice(j+2,j+10)){
   if(!row.trim())break
   const col=cells(row)
   if(col.length!==5||!col[1]||!col[2]||!col.slice(3).every(s=>/^(yes|no|unknown)$/i.test(s)))continue
   const link=col[0].match(/^\[[^\]]{1,120}\]\((https?:\/\/[^\s|]+)\)$/i)
   if(link)links.add(link[1])
  }
  if(links.size>=2)topics.set(key,{heading:line.trim(),columns:lines[j].trim()})
 }
 const intent=/\b(?:public apis?\b|api (?:directory|catalog|list)s?\b|(?:list|directory|catalog) of (?:\w+ ){0,3}apis\b)|API\s*(?:目录|列表|合集)/i
 if(topics.size<2||!intent.test(header+' '+description))return
 if(/\b(?:sdk|client|library|wrapper|framework)\b|客户端|框架/i.test(header+' '+description))return
 return topics
}

export function directoryBrief(base,raw){
 const topics=catalog(raw,base.meta?.description||'')
 if(!topics)return
 const {zh}=base
 const names=[...topics.keys()]
 const choices=names.length>2?[names[0],names[Math.floor(names.length/2)],names.at(-1)]:names
 const tags=zh?choices.join('、'):choices.slice(0,-1).join(', ')+(choices.length===3?', and ':' and ')+choices.at(-1)
 const feature=zh?'这份 API 目录按主题分组，表格列出了各条目的认证方式、HTTPS 和跨域支持情况。':'This API directory groups entries by topic and lists authentication, HTTPS and CORS information.'
 const pain=zh?'接入前还要核对服务方的最新文档、价格和配额。':'Check each provider’s current documentation, pricing and quotas before integrating.'
 const titles=zh?['按主题查找 API','对照三列筛选 API','网页能直接调用这个 API 吗？']:['Find APIs by topic','Compare API access requirements','Can your browser call this API?']
 const question=zh?'你会先看认证要求，还是先查浏览器能否跨域访问？':'Which do you check first, authentication or browser access?'
 return {...base,kind:'api-directory',style:0,titles,choices,tags,feature,pain,question,
  audience:zh?'正在为项目挑选接口的开发者':'Developers choosing APIs for a project',
  topic:zh?'API 资源目录':'API directory',lead:feature,verified:true,needs:false,
  evidence:[...choices.map(k=>topics.get(k).heading),topics.get(choices[0]).columns],
  highlights:[],commands:[],requirement:pain}
}

export function directoryHeadlines(m,ch){
 return m.titles.map(title=>ch===2?title:m.name+(m.zh?'：':' — ')+title)
}

export function directoryPost(m,tone,ch,angle,mode,weight){
 const {zh,note,choices,tags}=m
 const url='https://github.com/'+m.repo
 const join=(...parts)=>parts.filter(Boolean).join('\n\n')
 const heading=directoryHeadlines(m,ch)[angle]
 const lead=zh?'这份 API 目录按主题分组，可以从 '+tags+' 等分类里找接口。':'Browse the API directory by topic, including '+tags+'.'
 const compare=zh?'先看 Auth 需要什么凭证，再对照 HTTPS 和 CORS，判断网页能否通过加密连接跨域读取数据。':'Check Auth for credentials, HTTPS for secure transport and CORS for cross-origin browser access.'
 const detail=zh?'做网页时，先挑同一分类里的两个接口。即使都支持 HTTPS，浏览器也可能受跨域限制。若 CORS 标为 Unknown，就到服务方文档核实允许的来源。':'For a web app, shortlist two APIs in one category. HTTPS alone doesn’t mean a browser can read the response across origins. If CORS is unknown, check which origins the provider allows.'
 const tip=zh?['不要把私密密钥写进网页。','如果需要密钥，先确认怎样保管它。','接入前先核对认证步骤。'][tone]:
  ['Keep secret keys out of client code.','If a key is required, decide where to store it safely.','Check the sign-in steps before integrating.'][tone]
 if(ch===0){
  const compact=zh?'按主题查 API，像 '+choices.slice(0,2).join('、')+'。对比 Auth、HTTPS 和 CORS，筛选适合网页接入的接口。':
   'Find APIs by topic, e.g. '+choices.slice(0,2).join(' and ')+'. Compare Auth, HTTPS and CORS before choosing one for a web app.'
  const full=join(note,lead,compare,url)
  const post=weight(join(heading,full))<=280?{heading,body:full}:{heading,body:join(compact,url)}
  if(weight(join(post.heading,post.body))>280)post.heading=m.titles[angle]
  if(note&&!post.body.includes(note)){
   post.body=join(note,url)
   if(weight(join(post.heading,post.body))>280)post.heading=m.titles[angle]
  }
  if(mode!=='short')post.reply=join(detail,tip)
  return post
 }
 const brief=mode==='short'||ch===5
 if(ch===5)return {heading,body:join(note,lead,zh?'用 Auth、HTTPS 和 CORS 三列初筛，再查服务方文档。':compare,url)}
 if(ch===2)return {heading,body:join(note,lead,compare,brief?'':tip,url)}
 const section=ch===3&&!brief?'### 网页能否直接接入？':''
 return {heading,body:join(note,lead,section,compare,brief?'':detail,!brief&&mode==='detail'?tip:'',brief?'':m.pain,ch===1?m.question:'',url)}
}
