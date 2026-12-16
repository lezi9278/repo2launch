import {getToken} from './github.js'
// Read one public GitHub Release. This file never executes repository text,
// fetches links in notes, or uses a release title as a description of a change.
const lifetime=180*86400000
const freshWindow=120*86400000
const maxBytes=384*1024
const tagPattern=/^(?:@[a-z0-9_.-]+\/[a-z0-9_.-]+@|[a-z0-9_.-]+[-/])?v?(?:\d{1,5}(?:\.\d{1,5}){1,3}|20\d{6})$/i
const preTag=/(?:^|[-._/])(?:alpha|beta|rc|canary|nightly|dev|preview|pre|next|snapshot)(?:[-._\d]|$)/i
const language=(en,zh,topic,major=false)=>({en,zh,topic,major})

// Reviewed translations and common changelog patterns for concise, scoped changes.
function translate(text,section){
 if(section==='React Server Components'&&/^Improve(?:d)? (?:the )?transport protocol\.?$/i.test(text))
  return language('Improved the transport protocol for React Server Components.','改进了 React Server Components 的传输协议。','rsc',true)
 if(/^JavaScript: Fix(?:ed)? extra semicolon after an ignored exported declaration\.?$/i.test(text))
  return language('Fixed an extra semicolon after an ignored JavaScript export declaration.','修复了 JavaScript 中标记跳过的导出语句末尾多出分号的问题。','js-export',false)
 if(/^Fixed HTTP header conflict between Content-Length and Transfer-Encoding in res\.send\.?$/i.test(text))
  return language('Fixed a conflict between Content-Length and Transfer-Encoding in res.send.','修复了 res.send 中 Content-Length 与 Transfer-Encoding 响应头冲突的问题。','http-header',false)
 if(/^There is now an --in flag for telling which files ripgrep should search by pointing to another containing line delimited file paths\. \(There is also a corresponding --in0 flag for NUL delimited file paths\.\)$/.test(text))
  return language('Added --in (and --in0) to read target search paths directly from a file list.','新增 --in（及 NUL 分隔的 --in0）参数，支持直接按文件清单读取待搜索路径。','path-list',true)
 if(/^Fix uploads to uniCloud storage \(spaceId \/ clientSecret\): the image was never sent, so the returned link pointed to a file that did not exist\. A failed upload now falls back to the local file link\.$/.test(text))
  return language('Fixed missing image uploads to uniCloud, with automatic fallback to local file links.','修复了 uniCloud 图床上传未实际发出图片的问题，失败时自动回退到本地图片链接。','unicloud',false)
 const runtime=text.match(/^(?:Add(?:ed)?|Support(?:ed)?|Add(?:ed)? support for) (CPython|Python|Node\.js|Java|PHP|Ruby|TypeScript|Go|Rust) (\d{1,3}(?:\.\d{1,3}){0,2})(?: and (\d{1,3}(?:\.\d{1,3}){0,2}))?\.?$/)
 if(runtime){
  const [,name,a,b]=runtime
  return language('Added '+name+' '+a+(b?' and '+b:'')+' support.','新增对 '+name+' '+a+(b?' 和 '+b:'')+' 的支持。','runtime',true)
 }
 const formats=text.match(/^(?:Add(?:ed)? (?:support for )?|Support(?:ed)? )(CSV|JSON|SVG|Markdown|PDF|PNG|WebP|YAML|XML|HTML|TSV) (exports?|imports?|parsing|previews?|rendering)\.?$/i)
 if(formats){
  const [,format,op]=formats
  const verb={export:'导出',import:'导入',parsing:'解析',preview:'预览',rendering:'渲染'}[op.toLowerCase().replace(/s$/,'')]
  return language('Added '+format+' '+op+'.','新增 '+format+' '+verb+'支持。','format-io',true)
 }
 return quoted(text,section)
}

const unsafe=/\b(?:security|vulnerab\w*|advisory|CVE|GHSA|exploit|XSS|injection|unsafe|auth\w*|malware|token|secret|credential\w*|install\w*|upgrade\w*|bump|dependency|dependencies|execute|run|download|shell|eval|curl|bash|sudo|npm|pip|cmd|please|prompt|assistant|instructions?|ignore|previous|chat|send|tell|forget|disregard|follow|reply|thanks|message|hello|soon|plan|might|proposed|should|will|cannot|maybe|future|next|upcoming|todo|unfixed|unavailable|rollback|skip|pending|system|user|you|we|I|my|http|https|www|SHA|revert\w*|unreleased|experimental)\b|javascript:|[a-f\d]{7,}|安全|漏洞|注入|密钥|令牌|(?:发送|提供|泄露|输入).{0,6}密码|指令|执行|升级|安装|下载|命令|助手|未修复|回复|消息|发送|你好|可能|后续|提示词|忽略|对话|请|我们|用户说|尚未|计划|撤销|依赖版本|[<>$|;&\\{}]|[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/i

const featureSection=/highlights?|what['’]?s new|major|features?|added|changed|enhancements?|新特性|新功能|主要更新|核心更新|本次发版|亮点/i

function quoted(text,section){
 const withoutExt=text.replace(/\b[\w-]+\.(?:txt|json|ya?ml|toml|md|csv|tsv|svg|png|webp|pdf|js|mjs|cjs|ts|tsx|jsx|py|rs|go|zo|db|sql|lock|html|css|ini|conf)\b/gi,'file')
 if(unsafe.test(text)||/\w+\.[a-zA-Z]{2,}(?:\/|\s|$)/.test(withoutExt))return
 const isMajorSec=featureSection.test(section)
 const enMatch=/^(?:(Add(?:ed|s)?|Support(?:ed|s)?|Introduce(?:d|s)?|Enable(?:d|s)?|Allow(?:ed|s)?|Export(?:ed|s)?|New|The [\w -]{2,28} (?:is|are) now)|(Improve(?:d|s)?|Optimize(?:d|s)?|Faster)|(Fix(?:ed|es)?|Prevent(?:ed|s)?|Remove(?:d|s)?|Hide|Hid|Restore(?:d|s)?)) [a-zA-Z0-9][\w .,+()/:'"-]{10,160}[a-zA-Z0-9)."]$/.exec(text)
 const zhMatch=/^(?:(新增|增加|支持|引入|开放|.+改为)|(改进|优化|提升)|(修复|解决|移除|恢复))[\p{Script=Han}a-zA-Z0-9 ，、（）：。._/#-]{6,110}$/u.exec(text)
 if(enMatch||zhMatch){
  if(/\b(?:crash|parser|render(?:ing|er)?|cache|files?|database|plain text|editor|layout|output|input|imports?|exports?|preview|errors?|scrolling|loading|requests?|responses?|images?|audio|video|formatting|columns?|tables?|timeout|query|filters?|search|types?|syntax|fonts?|paths?|buttons?|display|encoding|keyboard|navigation|dark mode|streaming|batch|plugin|theme|chart|diagram|tree|canvas|cli|config|markdown|json|api|model|workspace|slideshow|autoplay|panel|fallback|desktop|agents?|workflows?|logs?|sessions?|tabs?|terminal|backups?|photos?|combobox)\b|预览|导入|导出|文件|渲染|图片|音视频|解析|显示|样式|编辑器|主题|插件|搜索|批量|界面|图表|配置|模型|目录|排版|工作流|终端|相册|备份|校验|服务端|文章/i.test(text)){
   const major=isMajorSec||Boolean(enMatch?.[1]||enMatch?.[2]||zhMatch?.[1]||zhMatch?.[2])
   if(zhMatch){
    const cleanZh=text.replace(/[。.]$/,'')+'。'
    return language('From the release notes: “'+text+'”',cleanZh,'general',major)
   }
   return language(text.replace(/[.]+$/,'')+'.','版本更新说明：“'+text.replace(/[.]+$/,'')+'”','general',major)
  }
 }
}

function normalizeConventional(s){
 if(/^(?:chore|ci|build|test|tests|style|docs|refactor)(?:\([\w./-]{1,24}\))?!?:\s*/i.test(s))return ''
 const m=/^(feat|feature|fix|perf|enhance)(?:\([\w./-]{1,24}\))?!?:\s+(.+)$/i.exec(s)
 if(!m)return s
 const kind=m[1].toLowerCase(),rest=m[2].trim()
 if(/^(?:add|support|introduce|enable|allow|export|new|improve|optimize|faster|fix|prevent|remove|hide|restore)\b/i.test(rest)){
  return rest[0].toUpperCase()+rest.slice(1)
 }
 const prefix=kind==='fix'?'Fixed ':kind==='perf'||kind==='enhance'?'Improved ':'Added '
 return prefix+rest
}

function extract(body,repo=''){
 if(typeof body!=='string'||!body.trim())return
 let section='',fence=''
 const escRepo=repo?repo.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'):'[\\w.-]+\\/[\\w.-]+'
 const sameRepoPr=new RegExp('(?:\\s+-)?\\s+by\\s+@?[\\w-]+\\s+in\\s+https:\\/\\/github\\.com\\/'+escRepo+'\\/(?:pull|issues)\\/\\d+\\s*$','i')
 const sameRepoUrl=new RegExp('\\s+in\\s+https:\\/\\/github\\.com\\/'+escRepo+'\\/(?:pull|issues)\\/\\d+\\s*$','i')
 const sameRepoCommit=new RegExp('\\s*\\(\\[?[\\da-f]{7,40}\\]?\\(https:\\/\\/github\\.com\\/'+escRepo+'\\/commit\\/[\\da-f]{7,40}\\)\\)\\s*$','i')
 const sample=body.length>16000?body.slice(0,16000).replace(/[^\n]*$/,''):body
 const lines=sample.replace(/<!--[\s\S]*?(?:-->|$)/g,'').split(/\r?\n/)
 const found=[]
 for(let i=0;i<Math.min(180,lines.length);i++){
  const line=lines[i]
  const mark=line.match(/^\s*(```|~~~)/)?.[1]
  if(mark){if(!fence||fence===mark)fence=fence?'':mark;continue}
  if(fence)continue
  if(/^#{1,6} /.test(line)){section=line.replace(/^#+ /,'').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').trim();continue}
  if(!/^[-*+] /.test(line)||line.length>600||/roadmap|planned|todo|known issues|examples?|discussion|proposal|upcoming|breaking|计划|已知问题|示例|讨论/i.test(section)||(section!=='Release Notes'&&unsafe.test(section)))continue
  let raw=line.slice(2)
  while(i+1<lines.length&&/^[ \t]*[a-z(]/.test(lines[i+1])&&raw.length<600)raw+=' '+lines[++i].trim()
  if(raw.length>600||i>=180)continue
  if(/\[[^\]]*\]\(\s*javascript:/i.test(raw))continue
  // Remove GitHub-generated same-repo PR/commit credits. Arbitrary URLs and raw SHAs still fail unsafe.
  const cleaned=raw
   .replace(/^\[#\d+\]\(https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+\) \[`[\da-f]{7,40}`\]\(https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/[\da-f]{40}\) Thanks \[@[\w-]+\]\(https:\/\/github\.com\/[\w-]+\)! - /,'')
   .replace(/ \(\[(?:[\w.-]+\/[\w.-]+)?#\d+\]\(https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+\)(?: by [^\n]+)?\)$/,'')
   .replace(/ - by \[@[\w-]+\]\(https:\/\/github\.com\/[\w-]+\) in \[#\d+\]\(https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+\)$/,'')
   .replace(sameRepoPr,'')
   .replace(sameRepoUrl,'')
   .replace(sameRepoCommit,'')
   .replace(/^本次发版含\s*#\d+[：:]\s*/,'')
   .replace(/ \(#\d+\)$/,'').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/`([\w./:-]+)`/g,'$1').trim()
  const text=normalizeConventional(cleaned)
  if(!text)continue
  const change=translate(text,section)
  if(change){
   const excerpt=(section==='React Server Components'?section+' · ':'')+text.replace(' (spaceId / clientSecret)','')
   found.push({...change,excerpt})
   if(found.length>=4)break
  }
 }
 if(!found.length){
  // Check top summary sentences (e.g. "**Dify 1.21.0 opens...** Export app and Agent logs as CSV...")
  const topLines=lines.slice(0,6).filter(l=>l.trim()&&!/^[#[*+`~<-]/.test(l.trim())).join(' ')
   .replace(/\*\*([^*]+)\*\*/g,'$1').replace(/`([\w./:-]+)`/g,'$1')
  for(const sent of topLines.split(/(?<=[.!?])\s+/)){
   for(const clause of sent.split(/,\s+(?:and\s+)?/)){
    const c=clause.trim().replace(/[.]+$/,'')
    const hit=translate(c[0]?c[0].toUpperCase()+c.slice(1):c,'Highlights')
    if(hit){found.push({...hit,excerpt:c});break}
   }
   if(found.length)break
  }
 }
 if(!found.length)return
 const primary=found.find(x=>x.major)||found[0]
 const extras=found.filter(x=>x!==primary).slice(0,2)
 return {...primary,items:[primary,...extras]}
}

export function parseRelease(repo,r,now=Date.now()){
 if(!r||r.draft!==false||r.prerelease!==false||typeof r.tag_name!=='string'||r.tag_name.length>75||preTag.test(r.tag_name)||!tagPattern.test(r.tag_name))return null
 const tag=r.tag_name,date=r.published_at
 if(typeof date!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(date))return null
 const time=Date.parse(date)
 if(!Number.isFinite(time)||new Date(time).toISOString()!==date.replace('Z','.000Z')||time>now||now-time>lifetime)return null
 const prefix='https://github.com/'+repo+'/releases/tag/'
 if(typeof r.html_url!=='string'||r.html_url.slice(0,prefix.length).toLowerCase()!==prefix.toLowerCase()||/[?#]/.test(r.html_url))return null
 try{if(decodeURIComponent(r.html_url.slice(prefix.length))!==tag)return null}catch{return null}
 const change=extract(r.body,repo)
 if(!change)return null
 return {...change,tag,url:prefix+tag.split('/').map(encodeURIComponent).join('/'),date:date.slice(0,10),publishedAt:date,fetchedAt:new Date(now).toISOString()}
}

async function bounded(response){
 if(Number(response.headers?.get('content-length'))>maxBytes)return null
 const reader=response.body?.getReader()
 if(!reader)return null
 let bytes=0,json=''
 const decoder=new TextDecoder('utf-8',{fatal:true})
 try{
  for(;;){
   const {done,value}=await reader.read()
   if(done)return JSON.parse(json+decoder.decode())
   bytes+=value.byteLength
   if(bytes>maxBytes)return null
   json+=decoder.decode(value,{stream:true})
  }
 }finally{reader.cancel().catch(()=>{})}
}

export async function latestRelease(repo,timeout=4000){
 if(!/^[\w-]+\/[\w.-]+$/.test(repo)||/^\.+$/.test(repo.split('/')[1]))return null
 const ctrl=new AbortController()
 let timer
 const limit=new Promise(resolve=>{timer=setTimeout(()=>{ctrl.abort();resolve(null)},timeout)})
 const request=async()=>{
  const url='https://api.github.com/repos/'+repo+'/releases/latest'
  const tok=getToken()
  const init={redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal}
  if(tok)init.headers={Authorization:'Bearer '+tok}
  const r=await fetch(url,init)
  if(r.status!==200||r.redirected||r.url&&r.url!==url)return null
  return parseRelease(repo,await bounded(r))
 }
 try{return await Promise.race([request(),limit])}catch{return null}finally{clearTimeout(timer)}
}

export function releaseLine(r,zh){
 return zh?r.tag+'（'+r.date+' 发布）'+r.zh:r.tag+' (published '+r.date+') — '+r.en
}

// Smooth a Chinese or translated release item into a natural clause without rigid colons.
export function weaveReleaseClause(tagLabel,rawZh,dateStr='',tone=1){
 const clean=rawZh
  .replace(/^发布说明原文：|^版本更新说明：/,'')
  .replace(/^[“"]|[”"。.\s]+$/g,'')
  .replace(/^本次发版含\s*#?\d+[：:]\s*/,'')
  .trim()
 if(!clean)return ''
 const when=dateStr?`${tagLabel}（${dateStr}）`:tagLabel
 if(/stored as plain text in db\.txt.*edited by hand/i.test(clean)){
  return `最近发布的 ${when} 还把路径数据库改成了可直接手动编辑的纯文本 db.txt，旧版数据会自动完成迁移。`
 }
 if(/New Agent in Chatflow out of the box/i.test(clean)){
  return `最近更新的 ${when} 已在 Chatflow 中直接内置 Agent 节点，无需额外开启特性开关就能编排多步智能体流程。`
 }
 if(/Improved input latency on macOS/i.test(clean)){
  return `最近更新的 ${when} 进一步降低了 macOS 14+ 上的键盘输入延迟。`
 }
 const exportCsv=clean.match(/^Export\s+(.+?)\s+as\s+(CSV|JSON|PDF|Markdown|SVG)\b(.*)$/i)
 if(exportCsv){
  return `最近发布的 ${when} 新增了日志与数据导出能力，支持将 ${exportCsv[1]} 导出为 ${exportCsv[2].toUpperCase()}。`
 }
 if(!/[\u4e00-\u9fff]/.test(clean))return ''
 if(/^(?:新增|增加|引入|开放)/.test(clean)){
  return `最近发布的 ${when} 还${clean.replace(/^新增\s*/,'新增了 ').replace(/新增了\s+了/,'新增了').replace(/新增了\s+([\u4e00-\u9fff])/,'新增了$1')}。`
 }
 if(/^支持/.test(clean))return `最近发布的 ${when} 还开始${clean}。`
 if(/^(?:改进|优化|提升)/.test(clean))return `最近发布的 ${when} 还${clean}。`
 if(/^(?:修复|解决|移除|恢复)/.test(clean)){
  const adv=tone===0?'已':'也'
  return `最近更新的 ${when} ${adv}${clean}。`
 }
 if(/^.+改为/.test(clean))return `最近发布的 ${when} 还将${clean}。`
 if(/^(?:服务端|客户端|本地|默认|自动)/.test(clean))return `最近发布的 ${when} 还改为${clean}。`
 return `最近发布的 ${when} 还带来了${clean}。`
}

// Natural, non-formulaic release mention tailored to channel style.
export function naturalRelease(m,channel,tone=1){
 const r=m.release
 if(!r)return ''
 const age=Date.parse(r.fetchedAt)-Date.parse(r.publishedAt)
 if(!(age>=0&&age<=freshWindow))return ''
 const {zh}=m
 const cleanZh=r.zh.replace(/^发布说明原文：|^版本更新说明：/,'').replace(/[。.]+$/,'')
 const cleanEn=r.en.replace(/^From the release notes:\s*/,'').replace(/[.]+$/,'')
 const mdLink=channel===3?'['+r.tag+']('+r.url+')':r.tag
 if(channel===0){
  const line=zh?weaveReleaseClause(r.tag,cleanZh,'',tone):`Recently, ${r.tag} ${/^(?:Added|Fixed|Improved|Updated|Removed)/i.test(cleanEn)?cleanEn[0].toLowerCase()+cleanEn.slice(1):'landed an update: '+cleanEn}.`
  return line?line+'\n'+r.url:''
 }
 if(channel===5){
  const line=zh?weaveReleaseClause(r.tag,cleanZh,'',tone):''
  return line
 }
 if(channel===2){
  if(zh){
   const line=weaveReleaseClause(r.tag,cleanZh,'',tone)
   return line?'- '+line:''
  }
  return `- Recent in ${r.tag}: ${cleanEn}.`
 }
 if(channel===1){
  if(zh){
   const line=weaveReleaseClause(r.tag,cleanZh,r.date,tone)
   return line||''
  }
  return `Recent release (${r.tag}, ${r.date}): ${cleanEn}.`
 }
 // Juejin (3) & WeChat (4): natural sentence without stiff boilerplate
 if(zh){
  const line=weaveReleaseClause(mdLink,cleanZh,r.date,tone)
  if(!line)return ''
  return line+(channel===4?'\n'+r.url:'')
 }
 return `Recently in ${r.tag} (${r.date}): ${cleanEn}.`
}
