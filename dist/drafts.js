import {parsePost} from './vendor/twitter-text.js'
import {firstPost} from './editor.js'
export const channels=['x','reddit','ph','juejin','wechat','jike']
const join=(...a)=>a.filter(Boolean).join('\n\n')

// Split only at strong sentence boundaries. Treat qualifications, examples,
// decimals, abbreviations and unmatched brackets conservatively.
function sentences(s){
 if(/不|无|未|非|勿|禁|没|只|仅|须|需|限|若|除|当|如果|前提|条件|否则|不过|依赖|适用|取决于|隐私|[’']t\b|反之|尽管|虽然|仅供|假如|但|才|却|仍然|\b(?:no|not|never|cannot|without|unsupported|except|unless|only|if|when|while|but|until|before|after|must|requires?|needs?|otherwise|however|provided|depends?|privacy|instead|limited|conditional|subject to|incompatible|unavailable|although|despite|yet|depending|assuming|whether|excluding|excludes?|restricted|enable[ds]? by)\b/i.test(s))return [s]
 const out=[]
 let start=0
 for(const match of s.matchAll(/[。！？.!?]+[”’」』】）)\]"']*/gu)){
  const end=match.index+match[0].length,part=s.slice(start,end).trim(),rest=s.slice(end)
  if(!rest.trim()||/^[.!?]/.test(match[0])&&!/^\s+[A-Z“"‘'\p{Script=Han}]/u.test(rest))continue
  if(/(?:\b[A-Za-z]|\b(?:Mr|Mrs|Ms|Dr|Prof|vs|etc|e\.g|i\.e|Inc|Fig|No|St|approx))\.$/i.test(part)||/[.。]{2}/.test(match[0]))continue
  if(!/\p{L}{2}/u.test(part)||/^\s*[,，。:：、;；.！？!?…\])）”’]/u.test(rest))continue
  if(['()','（）','[]','【】','“”','‘’','「」','『』','""','``'].some(([a,b])=>
   a===b?(part.split(a).length-1)%2:part.split(a).length!==part.split(b).length))continue
  out.push(part);start=end
 }
 return [...out,s.slice(start).trim()]
}

// All X gates use the same v3 parser, after layout and after edits.
export const enhancedWeight=s=>parsePost(s).weightedLength
export const xReady=s=>Boolean(s?.trim()&&parsePost(s).valid)

function thread(name,url,p,features,limits,short){
 // Keep purpose and context together whenever they fit in the lead.
 const [lead,...rest]=enhancedWeight(firstPost({heading:name,body:join(p,url)}))<=280?[p]:sentences(p)
 const post={heading:name,body:join(lead,url)}
 if(enhancedWeight(firstPost(post))>280)return null
 if(short){
  post.body=join(p,[...features.slice(0,1),...limits].join('\n'),url)
  return enhancedWeight(firstPost(post))<=280?post:null
 }
 const replies=[]
 // Keep the lead short. Continue in order, without skipping a large fact
 // in favour of a later small one. Limit facts always travel intact.
 for(const line of [...rest,...features,...limits]){
  const units=enhancedWeight(line)<=280||limits.includes(line)?[line]:sentences(line)
  for(const unit of units){
   if(enhancedWeight(unit)>280)return null
   const last=replies.at(-1)
   if(last&&enhancedWeight(last+'\n'+unit)<=280)replies[replies.length-1]+='\n'+unit
   else replies.push(unit)
  }
 }
 const [reply,...more]=replies
 return {...post,reply,...(more.length?{more}:{})}
}

// Isolate the formatter. Never let one unavailable channel veto a book.
export function renderPost(book,repo,cn,index,mode){
 try{
  const post=layout(book,repo,cn,index,mode)
  if(post.blocked)return post
  const lang=cn?'zh':'en'
  const norm=s=>s.replace(/\s/g,'')
  const output=norm(join(post.body.replace('https://github.com/'+repo,''),post.reply,...post.more||[]))
  // A fresh check of the rendered output, including thread continuations.
  const core=book.article?book.facts.filter(f=>f[lang]):book.facts.filter(f=>f.kind!=='feature'||f===book.facts.find(g=>g.kind==='feature'))
  if(!publishable(post,index)||!core.every(f=>[f,f.brief].some(v=>v&&output.includes(norm(v[lang])))))throw Error('layout')
  return post
 }
 catch{
  const full=join(repo,...book.facts.map(f=>f[cn?'zh':'en']),'https://github.com/'+repo)
  return {heading:'',body:'',blocked:'R-FORMAT',full}
 }
}
// The model wrote the lead and paragraphs in reading order. No sorting,
// sentence slicing or moving qualifications to a footer. Only change the shell.
function articleLayout(book,repo,lang,index,mode){
 const heading=book.channels[index][lang],url='https://github.com/'+repo
 const all=book.facts.map(f=>f[lang]).filter(Boolean)
 const full=join(heading,...all,url)
 if(!all.length)return {heading:'',body:'',blocked:'R-FORMAT',full:''}
 const post={heading,body:join(...all,url)}
 if(index===0&&!book.safety&&mode!=='short'){
  // Keep complete paragraphs in order. A sentence boundary can rescue
  // a long paragraph, never slice through a condition or drop a clause.
  const units=all.flatMap((s,i)=>xReady(i?s:join(heading,s,url))?[s]:sentences(s))
  if(units.length>1&&units.length<=32){
   const [lead,reply,...more]=units
   const thread={heading,body:join(lead,url),reply,...(more.length?{more}:{})}
   if(publishable(thread,index))return thread
  }
 }
 if(publishable(post,index))return post
 return {heading:'',body:'',blocked:index===0?'R-X':'R-LAYOUT',full}
}
function layout(book,repo,cn,index,mode){
 if(book.article)return articleLayout(book,repo,cn?'zh':'en',index,mode)
 const lang=cn?'zh':'en',channel=book.channels.find(c=>c.channel===channels[index])
 const name=repo.split('/')[1],url='https://github.com/'+repo
 const purpose=book.facts.find(f=>f.kind==='purpose')
 const details=channel.order.map(id=>book.facts.find(f=>f.id===id))
 const features=details.filter(f=>f.kind==='feature'),limits=details.filter(f=>f.kind==='limit')
 const heading=channel[lang],short=mode==='short'||index===0&&book.safety===true
 const all=[purpose,...features,...limits],full=join(name,...all.map(f=>f[lang]),url)
 const blocked=code=>({heading:'',body:'',blocked:code,full})
 const value=(f,brief)=>brief&&f.brief&&['zh','en'].every(k=>f.brief[k].length<=f[k].length)?f.brief[lang]:f[lang]
 const compact=all.some(f=>f.brief)
 // Prefer the original text. On a tight channel, retry the layout locally with
 // validated fact variants. The URL, separators and heading count as rendered.
 const variants=compact?(short||index===5?[true,false]:[false,true]):[false]
 for(const brief of variants){
  const p=value(purpose,brief),fs=features.map(f=>value(f,brief)),ls=limits.map(f=>value(f,brief))
  const core=[...fs.slice(0,1),...ls],items=short?core:[...fs,...ls]
  const lines=(a,bullet='')=>a.map(s=>bullet+s).join('\n')
  function result(post){
   if(index===0&&!short&&!brief)return post
   return all.every(f=>post.body.includes(f[lang]))?post:{...post,full}
  }
  if(index===0){
   const post=thread(name,url,p,fs,ls,short)
   if(post)return result(post)
   continue
  }
  if(index===2||index===5){
   const fits=s=>index===2?heading.length<=60&&s.length<=500:join(heading,s).length<210
   // Never clip one language to an incomplete fraction of a fact.
   {
    const fit=[p,...fs.slice(0,1)]
    if(!fits(join(...fit,...ls,url)))continue
    if(!short&&index===2)for(const s of fs.slice(1)){
     if(!fits(join(...fit,s,...ls,url)))break
     fit.push(s)
    }
    return result({heading,body:join(...fit,...ls,url)})
   }
   continue
  }
  let body
  if(index===1)body=join(p,lines(items,'- '),url)
  else if(index===3)body=short?join(p,lines(core,'- '),url):join(p,fs.length?'## 项目细节\n'+lines(fs,'- '):'',ls.length?'## 使用限制\n'+lines(ls,'- '):'',url)
  else if(index===4)body=short?join(p,...core,url):join(p,...fs,ls.length?'使用前请注意\n'+lines(ls,'· '):'',url)
  else throw Error('format')
  return result({heading,body})
 }
 return blocked(index===0?'R-X':'R-LAYOUT')
}
export const offline=s=>/下载|download/i.test(s)&&/本机|local machine/i.test(s)&&/云端|cloud services/i.test(s)&&/请求|requests/i.test(s)
export const editions=s=>/扩展版本|extension builds/i.test(s)&&/脚本|userscripts/i.test(s)&&/不包含|do not yet include/i.test(s)
export const platform=s=>s.match(/^([A-Za-z][\w.+-]{1,24})[：:]\s*(?:暂未支持|尚不支持|不支持|not (?:yet )?supported|unsupported)/i)?.[1]

export function publishable(post,index){
 const first=firstPost(post)
 if(post.blocked||!first.trim()||!post.heading.trim()||!post.body.trim())return false
 if(index===0)return [first,...(post.reply!==undefined?[post.reply,...(post.more||[])]:[])].every(xReady)
 if(index===2)return post.heading.length<=60&&post.body.length<=500
 if(index===5)return first.length<210
 return true
}
