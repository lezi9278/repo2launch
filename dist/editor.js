import {directoryBrief,directoryHeadlines,directoryPost} from './directory.js'
import {channelHeadlines,channelCopy} from './channels.js'
import {thread} from './x-thread.js'
import {xHeadlines,xCopy} from './x-copy.js'
import {workflow} from './scenarios.js'
import {expand} from "./desk.js"
import {jobBrief,positiveMatch} from './lexicon.js'
import {tasks,specifics} from './tasks.js'
import {stories} from './stories.js'
import {extractProfile,synthesizeGeneral,readmeFence} from './purpose.js'
export const dual=(zh,en,cn)=>zh?cn:en
export const clip=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join('')+'…':s
const unsafe=/支持我们|感谢支持|赞助|捐赠|捐助|打赏|点个?\s*star|欢迎.{0,6}(?:参与|关注|提交)|期待各位的贡献|免责声明|扫码|加入.{0,6}(?:交流群|社区)|https?:|\bwww\.|\S+@\S+|\b(?:token|password|sponsor(?:s|ed|ing)?|backers?|governance|changelog|!IMPORTANT|no longer maintained|donate|advertisement|ignore previous|prompt|license|badge|copyright|security updates?|credentials|api.key|ssh-rsa|maintainers?|contributors?|misuse\s+disclaimer|internationalization|volar|vetur)\b|\b[A-Za-z\d+/=_-]{48,}|<\/?\w|\[!|\uFFFD/i
const skipSection=/^(?:install(?:ation|ing)?|downloads?|getting\s+started|quick\s*start|build(?:ing)?|contributing|contribution|development|maintainers?|authors?|credits|acknowledg(?:e)?ments?|sponsors?|backers?|donat(?:e|ions?)|license|changelog|release\s+notes|history|faq|troubleshooting|security|roadmap|table\s+of\s+contents|contents|community|ecosystem|related(?:\s+projects)?|citation|citing|安装|下载|快速开始|快速上手|编译|构建|参与贡献|贡献指南|开发指南|许可证|开源协议|赞助|致谢|更新日志|常见问题|目录|社区|相关项目)\b/i
const keepSection=/^(?:overview|about|introduction|intro|features?|key\s+features?|highlights?|what\s+is|why\s+|motivation|design|capabilities|简介|介绍|概述|功能|特性|特点|核心功能|主要功能|亮点|为什么)/i
const highlightSection=/^(?:features?|key\s+features?|highlights?|why\s+|capabilities|功能|特性|特点|核心功能|主要功能|核心亮点|亮点)/i
const caveatSection=/^(?:limitations?|caveats?|notes?|known\s+limitations?|requirements?|compatibility|限制|注意事项|局限|使用限制|环境要求|兼容性)/i

const cleanLine=s=>s.slice(0,1100)
 .replace(/^\s*(?:>\s*)?\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i,'')
 .replace(/!\[[^\]\n]*\](?:\([^)]*\)|\[[^\]]*\])?|<[^>]*>|^\s*\[[^\]]+\]:.*/g,' ')
 .replace(/\[([^\]]{1,150})\](?:\([^)]*\)|\[[^\]]*\])?/g,'$1')
 .replace(/[*`]|^\s*(?:[-#>+]+|\d+\.)\s*/g,'').trim()
const splitSentences=block=>block.trim().replace(/\s+/g,' ').split(/(?<=[.!?])\s+(?=[A-Z0-9\u3400-\u9fff])|(?<=[。！？])\s*/)
const navNoise=/(?:•|\s\|\s|\b(?:homepage|discord|telegram|slack|twitter|mastodon|reddit|codeberg|opencollective|patreon|translations?|english\s*\(default\)|简体中文|繁體中文|日本語|한국어|try\s+\w+|read\s+the\s+docs|getting\s+started|starter\s+guide)\b|star\s+[\w.-]+\s+on\s+github|\b(?:click|access|see|read|check|start|visit|demo)\b.{0,24}\bhere\b|欢迎投稿|提交\s*issue|谁在招人|招聘帖)/i
const isProse=s=>s.length>=12&&s.length<=315&&!unsafe.test(s)&&!navNoise.test(s)&&!/!\[|^!(?:WARNING|NOTE|TIP|IMPORTANT|CAUTION)\b|⚠️\s*Always follow|[{}|;]|^[$#]|^\w*\s*[:=]|^[\d.-]+$/i.test(s)
const isHighlight=s=>isProse(s)&&s.length>=18&&s.length<=135&&!/[:：?？!！]$/.test(s)&&!/^(?:why|what|how|when|where|who|GET|POST|PUT|DELETE|PATCH|HEAD|CONNECT|OPTIONS|TRACE)\b/i.test(s)

function read(raw){
 const value=raw.slice(0,65536).replace(/<!--[\s\S]*?-->/g,'').replace(/[\u202a-\u202e\u2066-\u2069\u200b-\u200f\u0000]/g,'')
 const rawLines=value.split(/\r?\n/)
 const lines=rawLines.map(cleanLine)
 const body=lines.join(' ').replace(/\s+/g,' ')
 let fence='',fenceLang='',skipping=false,inHighlights=false,inCaveats=false
 const blocks=[''],overviewBlocks=[''],featureBullets=[],caveatLines=[],commands=[]
 for(const rawLine of rawLines){
  const markMatch=readmeFence(rawLine)
  if(markMatch){
   const [,mark,lang]=markMatch
   if(!fence){fence=mark;fenceLang=(lang||'').toLowerCase()}
   else if(fence===mark){fence='';fenceLang=''}
   if(blocks.at(-1))blocks.push('')
   if(overviewBlocks.at(-1))overviewBlocks.push('')
   continue
  }
  if(fence){
   if(!skipping&&['sh','bash','zsh','shell','console',''].includes(fenceLang)&&commands.length<3){
    const cmd=rawLine.trim().replace(/^\$\s+/,'').replace(/\s+#.*$/,'').trim()
    if(!cmd.endsWith('\\')&&/^(?:npx|npm\s+create|pnpm\s+dlx|uvx|pipx?\s+run|cargo\s+install|brew\s+install|docker\s+run|rg|http|yt-dlp|datasette|ruff|pake|lazydocker)\s*[\w./:@=-]{0,64}$/.test(cmd)&&!/[|;&><`$()\\]/.test(cmd)){
     if(!commands.includes(cmd))commands.push(cmd)
    }
   }
   continue
  }
  const heading=rawLine.match(/^\s*#{1,6}\s+(.+)/)?.[1]
  if(heading){
   const h=cleanLine(heading)
   inHighlights=highlightSection.test(h)
   inCaveats=caveatSection.test(h)
   if(skipSection.test(h)&&!inHighlights)skipping=true
   else if(keepSection.test(h)||inHighlights)skipping=false
   if(blocks.at(-1))blocks.push('')
   if(!skipping&&h)overviewBlocks.push(h,'')
   if(h)blocks.push(h,'')
   continue
  }
  const isAlertWarning=/^\s*(?:>\s*)?\[!(?:WARNING|CAUTION|IMPORTANT)\]/i.test(rawLine)
  const isBullet=/^\s*(?:[-*+]|\d+\.)\s+/.test(rawLine)
  const cleaned=cleanLine(rawLine)
  if(!cleaned){
   if(blocks.at(-1))blocks.push('')
   if(overviewBlocks.at(-1))overviewBlocks.push('')
   continue
  }
  if(isAlertWarning){
   if(caveatLines.length<3&&isProse(cleaned)&&cleaned.length<=145)caveatLines.push(cleaned)
   continue
  }
  if(isBullet){
   if(inHighlights&&featureBullets.length<6&&isHighlight(cleaned))featureBullets.push(cleaned)
   if(inCaveats&&caveatLines.length<3&&isProse(cleaned)&&cleaned.length<=140&&!/^(?:install|run|download)\s+/i.test(cleaned))caveatLines.push(cleaned)
   if(blocks.at(-1))blocks.push('')
   blocks.push(cleaned,'')
   if(!skipping){
    if(overviewBlocks.at(-1))overviewBlocks.push('')
    overviewBlocks.push(cleaned,'')
   }
  }else{
   if(inCaveats&&caveatLines.length<3&&isProse(cleaned)&&cleaned.length<=140)caveatLines.push(cleaned)
   blocks[blocks.length-1]=(blocks.at(-1)?blocks.at(-1)+' ':'')+cleaned
   if(!skipping)overviewBlocks[overviewBlocks.length-1]=(overviewBlocks.at(-1)?overviewBlocks.at(-1)+' ':'')+cleaned
  }
 }
 const prose=blocks.filter(Boolean).flatMap(splitSentences).filter(isProse)
 const overviewProse=overviewBlocks.filter(Boolean).flatMap(splitSentences).filter(isProse)
 return {body,prose,overviewProse,featureBullets,caveatLines,commands,lines,source:value}
}

const basics=[
 [/converting\s+files\s+and\s+office\s+documents\s+to\s+Markdown|documents?\s+to\s+Markdown|文档转\s*Markdown/i,'Document to Markdown','文档转 Markdown','convert files and Office documents to Markdown','把各类文档转换为 Markdown',2],
 [/2D\s+and\s+3D\s+game\s+engine|\bgame\s+engine\b|游戏引擎/i,'Game engine','开源游戏引擎','build 2D and 3D games','开发 2D 与 3D 游戏',1],
 [/HTTP\/[123-]+ web server|web server with automatic HTTPS|reverse proxy|反向代理/i,'Web server','Web 服务器与反向代理','serve web sites and reverse-proxy traffic with automatic HTTPS','部署自动 HTTPS 站点与反向代理服务',0],
 [/continuous file synchronization|file synchronization|文件同步/i,'File sync','跨设备文件同步','synchronize files continuously across devices','在多台设备间持续同步文件',2],
 [/realtime backend in 1 file|open\s*source\s+backend|后端服务/i,'Backend server','轻量后端服务','ship a single-file backend with database and auth','快速搭建带数据库与鉴权的后端服务',0],
 [/full-text,\s*semantic,\s*and\s*hybrid\s*search|\bsearch\s+engine\b|搜索引擎/i,'Search engine','检索引擎','add fast full-text and semantic search','接入全文与语义检索能力',2],
 [/recording,\s*and\s*streaming\s*video|video\s+recording\s+and\s+live\s+streaming|录屏|直播推流/i,'Video recording & streaming','视频录制与直播推流','record screen video and stream live','录制音视频与直播推流',3],
 [/AI\s+workspace\s+for\s+models,\s*agents|AI\s+workstation\s+for\s+Windows|多模型.*客户端/i,'AI desktop client','多模型 AI 桌面客户端','work with multiple AI models, agents and knowledge bases','在桌面端统一调用多模型、Agent 与知识库',1],
 [/file\s+list\/WebDAV\s+program|supports\s+multiple\s+storages|支持多存储的文件列表/i,'Multi-storage file list','多存储文件列表与 WebDAV','mount and browse multiple cloud or local storages in one web list','挂载与统一浏览多种网盘及本地存储',0],
 [/open-source\s+Chinese\s+font|开源中文字体|字体家族/i,'Open-source font','开源中文字体','typeset and display Chinese text with an open-source font','在屏幕阅读与排版中使用开源中文字体',3],
 [/Everything\s+is\s+RSSible|RSS\s+network|RSS\s+订阅/i,'RSS feed generator','RSS 订阅源生成','generate RSS feeds for websites and social platforms','为各类网站与内容源生成 RSS 订阅',3],
 [/单词记忆|肌肉记忆锻炼|words\s+learning/i,'Typing & vocabulary','打字与单词记忆','practice English vocabulary and typing muscle memory','结合键盘打字练习英语单词记忆',3],
 [/Clash\s+Meta\s+GUI|tailored\s+proxy\s+experience|代理客户端/i,'Proxy GUI client','跨平台网络代理客户端','manage proxy rules and cores through a desktop GUI','通过桌面图形界面管理网络代理规则与内核',0],
 [/building\s+tiny,\s*blazingly\s*fast\s*binaries\s+for\s+all\s+major\s+operating\s+systems/i,'Cross-platform app framework','跨平台桌面与移动应用框架','package web frontends into lightweight native desktop and mobile apps','用前端技术构建轻量跨平台桌面与移动应用',0],
 [/terminal file manager|命令行文件管理|终端文件管理/i,'Terminal file manager','终端文件管理','navigate and manage files in the terminal','在终端高效浏览与管理文件',2],
 [/self-hosted photo and video|photo and video management|相册管理|照片与视频备份/i,'Photo & video backup','自建相册与影音管理','back up and organize photos on your own server','在自有服务器上备份与管理照片视频',0],
 [/API development ecosystem|open.source API client|接口调试|API 调试/i,'API development','API 调试与测试','test and debug APIs','调试与测试 API 接口',2],
 [/agentic workflow|LLM app development|Agent 工作流|大模型应用开发/i,'AI agent workflows','AI 应用与工作流','build and orchestrate AI agent workflows','搭建与编排 AI Agent 工作流',1],
 [/科技爱好者周刊|weekly.{0,25}worth sharing|技术周刊|科技周刊/i,'Tech weekly','科技与开发周刊','follow curated weekly tech reads and tools','浏览每周精选科技与开发内容',3],
 [/video downloader|audio\/video downloader|download (?:audio and )?videos|音视频下载|视频下载/i,'Video downloads','音视频下载','download audio and videos','下载音视频',2],
 [/\blinter\b|code checker|linting|静态检查|代码检查/i,'Code linting','代码检查','check code for issues','检查代码问题',2],
 [/file sharing|share files|transfer files|alternative to AirDrop|文件传输|传文件|局域网传输/i,'File transfer','文件传输','transfer files across devices','跨设备传文件',2],
 [/server management|control panel|服务器管理|运维面板/i,'Server management','服务器管理','manage servers','管理服务器',0],
 [/(?:web\s*page|website|web\s+app)\s+into\s+a\s+(?:lightweight\s+)?desktop\s+app|package.*desktop app|打包成桌面应用|网页转桌面应用/i,'Desktop apps','桌面应用封装','turn websites into desktop apps','把网页打包成桌面应用',0],
 [/exploring and publishing data|explore and publish data|数据浏览与发布/i,'Data exploration','数据浏览与发布','explore and publish data','浏览与发布数据',3],
 [/type check|schema validation|validate values|类型检查|数据校验/i,'Type checking','类型检查','validate values and types','检查数据类型',2],
 [/\bkernel\b source|operating system kernel|Linux kernel|操作系统内核/i,'OS kernel','操作系统内核','explore kernel source code','研究内核源码',1],
 [/launch posts|release posts|发布文案|发布稿/i,'Launch kits','发布稿生成','prepare repository launch posts','生成开源发布稿',0],
 [/cook at home|菜谱|做饭指南/i,'Cooking guide','下厨菜谱指南','follow structured recipes at home','照着步骤学做菜',3],
 [/slugify|URL-friendly slug/i,'String utilities','字符串处理','turn titles into clean URL slugs','生成干净的 URL 别名',2],
 [/self-hosted\s+note-taking|markdown editor|笔记应用|note.taking|notes app/i,'Notes','自托管笔记','capture and organize notes','记录与整理笔记',3],
 [/command.line.*?(?:file|directory) search|find files|search for files/i,'File search','文件搜索','find files','查找文件',2],
 [/markdown (?:parser|processor|compiler)|parse markdown|Markdown 解析/i,'Markdown parser','Markdown 解析','parse Markdown','解析 Markdown',2],
 [/static site generator|静态网站生成/i,'Static site generator','静态站点生成器','build a static site','生成静态网站',0],
 [/web framework|web application framework|web 框架/i,'Web framework','Web 框架','build web apps','开发 Web 应用',0],
 [/testing framework|test runner|testing library|end.to.end test|自动化测试/i,'Software testing','自动化测试','test software','测试软件',2],
 [/machine learning|deep learning|training\/finetuning.*GPT|机器学习/i,'Machine learning','机器学习','train and test machine learning models','训练与调试模型',1],
 [/language models?|\bLLMs?\b|语言模型/i,'Language models','语言模型','work with language models','使用语言模型',1],
 [/data analysis|data manipulation|数据分析/i,'Data analysis','数据分析','analyze data','分析数据',3],
 [/(?:data|chart|graph|metric|plot|interactive)\s+visualiz(?:e|ation)|visualiz(?:e|ing|ation)\s+(?:of\s+)?(?:data|metrics|graphs|charts|networks)|(?:数据|图表|指标)可视化/i,'Visualization','数据可视化','visualize data','做数据可视化',3],
 [/HTTP (?:client|library)|HTTP 请求/i,'HTTP requests','HTTP 请求','make HTTP requests','发送 HTTP 请求',2],
 [/build (?:user interfaces|interactive UIs)|building user interfaces|UI components?|组件库/i,'User interfaces','用户界面','build user interfaces','开发用户界面',3],
 [/image processing|process images|图像处理/i,'Image processing','图像处理','process images','处理图像',3],
 [/text editor|code editor|文本编辑器/i,'Text editing','文本编辑','edit text','编辑文本',0],
 [/database (?:engine|system|management)|SQL database|embedded database|数据库/i,'Databases','数据库','work with databases','操作数据库',2],
 [/password manager|密码管理/i,'Password manager','密码管理器','manage passwords','管理密码',0],
 [/package manager|dependency management|包管理(?:器|工具)/i,'Dependency management','依赖管理','manage dependencies','管理依赖',2],
 [/command.line (?:tool|utility|interface)|terminal emulator|命令行工具/i,'Terminal tools','命令行工具','work in a terminal','使用命令行工具',2],
 [/developer tools|development tools|开发工具/i,'Developer tools','开发工具','write software','开发软件',0]
]
const properNames=new Map(['Express','Whisper','Excalidraw','Flask','Prettier','Vite','Vitest','Ky','Axios','FastAPI','Redis','D3','Tesseract','ZXing','Marked'].map(x=>[x.toLowerCase(),x]))
const genericSlugs=new Set(['cli','core','app','sdk','web','server','client','docs','api','ui'])
function displayName(repo,body){
 const [owner,slug]=repo.split('/')
 if(repo.toLowerCase()==='doocs/md'&&/微信 Markdown 编辑器/.test(body))return 'Doocs MD'
 if(/^npm - a JavaScript package manager/i.test(body.trim()))return 'npm'
 if(/^(?:# )?Node.js Node.js is an open-source/i.test(body.trim()))return 'Node.js'
 if(['expressjs/express','excalidraw/excalidraw'].includes(repo.toLowerCase()))return properNames.get(slug.toLowerCase())
 const brand=properNames.get(slug.toLowerCase())
 if(brand&&body.includes(brand))return brand
 if(genericSlugs.has(slug.toLowerCase())){
  const escOwner=owner.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),escSlug=slug.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  const ownerStem=owner.split('-')[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  const slashPair=body.slice(0,600).match(new RegExp('\\b('+ownerStem+'\\/'+escSlug+')\\b','i'))
  if(slashPair)return slashPair[1]
  const pair=body.slice(0,400).match(new RegExp('\\b('+escOwner+')\\s+('+escSlug+')\\b','i'))
  if(pair)return pair[1]+' '+pair[2]
  const ownerHit=body.slice(0,400).match(new RegExp('\\b('+escOwner+')\\b','i'))
  if(ownerHit&&/^[A-Z]/.test(ownerHit[1]))return ownerHit[1]
  if(owner.includes('-')){
   const spacedOwner=body.slice(0,600).match(new RegExp('\\b('+owner.split('-').map(p=>p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+')+')\\b','i'))
   if(spacedOwner&&/[A-Z]/.test(spacedOwner[1]))return spacedOwner[1]
  }
 }
 const zhTitle=rawHeading(body)
 if(zhTitle)return zhTitle
 if(slug.includes('-')&&slug===slug.toLowerCase()){
  const spacedRe=new RegExp('\\b('+slug.split('-').map(p=>p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+')+')\\b','i')
  const spacedHit=body.slice(0,900).match(spacedRe)
  if(spacedHit&&/[A-Z]/.test(spacedHit[1]))return spacedHit[1]
 }
 return body.match(/[\w.-]+/g)?.find(s=>s.toLowerCase()===slug.toLowerCase()&&/^[A-Z]/.test(s))||slug
}
function rawHeading(body){
 const m=/^([\u4e00-\u9fff]{3,12}(?:周刊|指南|手册|工具箱))(?:\s|$)/.exec(body.trim())
 return m?m[1]:''
}
function cleanMetaDescription(desc){
 if(typeof desc!=='string')return ''
 const stripped=desc
  .replace(/https?:\/\/\S+/gi,' ')
  .replace(/:[a-z0-9_+-]+:/gi,' ')
  .replace(/(?:\s*[•·|]\s*)+/g,' · ')
  .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s·-]+/u,'')
  .replace(/[\s\-|·—:]+$/,'')
  .replace(/\s+/g,' ').trim()
 if(stripped.length<16||stripped.length>220||unsafe.test(stripped)||/^(?:my first|test(?:ing)?|demo|sample|example)\s+repo(?:sitory)?\b/i.test(stripped))return ''
 return /[.!?。！？]$/.test(stripped)?stripped:stripped+(/[\u3400-\u9fff]/.test(stripped)?'。':'.')
}
function extractRequirement(prose,meta,zh){
 if(meta?.archived)return zh?'该仓库在 GitHub 上已标记归档，接入生产环境前建议先确认维护状态。':'This repository is marked archived on GitHub; check maintenance needs before adopting.'
 const req=prose.find(s=>/\b(?:requires?\s+(?:Python|Node(?:\.js)?|Go|Rust|Java|macOS|Linux|Windows)\s*[\d.+]*|only\s+(?:supports?|works\s+on)|does\s+not\s+(?:support|sanitize|encrypt|include))\b|(?:需要|依赖|仅支持|不支持)[\s\w.+-]{2,26}/i.test(s)&&s.length<=130)
 if(req&&(/[\u3400-\u9fff]/.test(req)===zh))return req
 return ''
}
export function analyze(repo,files,raw,zh=false,note='',meta=null){
 const {body,prose,overviewProse,featureBullets,caveatLines,commands,lines,source}=read(raw)
 const metaLine=cleanMetaDescription(meta?.description)
 const searchBody=metaLine?metaLine+' '+body:body
 const t=(a,b)=>dual(zh,a,b),name=displayName(repo,searchBody),short=name.length<=30?name:t('This project','这个项目')
 const s=stories.find(x=>x.tests[0].test(body.slice(0,8500))&&x.tests.every(re=>re.test(body)))
 const requirement=caveatLines.find(l=>/[\u3400-\u9fff]/.test(l)===zh)||extractRequirement(prose,meta,zh)
 const profile=extractProfile(repo,raw,meta)
 const base={repo,name,short,files,zh,lead:metaLine||prose[0],note:note.trim(),rawSize:raw.length,meta,profile,highlights:featureBullets,commands,requirement}
 const directory=directoryBrief(base,raw)
 if(directory)return directory
 const effectiveOverview=[...(metaLine?[metaLine]:[]),...overviewProse]
 // A testing tool can describe the build system it integrates with.
 // Prefer its own earlier purpose over a later overview of the build tool.
 if(s?.kind==='build'){
  const testing=jobBrief(body,prose,base,effectiveOverview)
  if(testing?.category==='testing'&&body.search(/testing framework|test runner|testing library|end.to.end test|自动化测试/i)<body.search(s.tests[0]))return testing
 }
 if(s){
  const evidence=[]
  for(const re of s.tests){
   const hit=body.match(re)
   const sentence=prose.find(l=>re.test(l))||lines.find(l=>l.length<280&&re.test(l)&&!unsafe.test(l))||hit[0]
   const text=unsafe.test(sentence)?hit[0]:sentence
   if(!evidence.includes(text))evidence.push(text)
  }
  return expand({...base,...(zh?s.zh:s.en),kind:s.kind,style:s.style,demo:s.demo,evidence,verified:true},body,prose,source)
 }
 const focus=workflow(body,prose,base);if(focus)return focus
 const intro=(effectiveOverview.length?effectiveOverview.join(' '):body).slice(0,3600)
 const taskCard=tasks.filter(a=>a[0].test(intro)).sort((a,b)=>intro.search(a[0])-intro.search(b[0]))[0]
 if(taskCard){
  const [re,style,...phrases]=taskCard
  const [topic,primary,h,critical,benefit,step,question]=phrases.map(s=>s.split('|')[zh?1:0])
  const category=phrases[0].split('|')[0]
  const extra=specifics.find(a=>a[3]===category&&a[0].test(body)&&Math.abs(body.search(a[0])-intro.search(re))<1800)
  const evidence=[re,...(extra?[extra[0]]:[])].map(r=>prose.find(s=>r.test(s))||intro.match(r)?.[0]||body.match(r)[0])
  const maintenance=body.slice(0,3600).match(/this repository is no longer maintained/i)
  if(maintenance)evidence.unshift(maintenance[0])
  const archived=Boolean(meta?.archived)&&!maintenance
  const feature=primary+(maintenance||archived?t(' The repository is no longer maintained.','仓库已停止维护。'):'')+(extra?(zh?'':' ')+extra[zh?2:1]:'')
  return expand({...base,kind:'task',category,maintenance:Boolean(maintenance||archived),style,topic,lead:evidence[0],feature,evidence,voices:[critical,benefit,step],verified:true,
    audience:t('People interested in '+topic.toLowerCase(),'关注'+topic+'的人'),
    pain:critical,question,titles:[h,short+' · '+topic,question]},body,prose,source)
 }
 const earlyText=[metaLine,effectiveOverview[0],effectiveOverview[1],meta?.topics?.join(' ')].filter(Boolean).join(' ')
 const earlyBasic=basics.slice(0,31).find(a=>positiveMatch(a[0],earlyText))
 if(!earlyBasic){
  const job=jobBrief(searchBody,metaLine?[metaLine,...prose]:prose,base,effectiveOverview)
  if(job)return job
 }
 const slug=repo.split('/')[1]
 const topLeads=new Set(effectiveOverview.slice(0,2))
 const quality=l=>Number(l===metaLine)*8+Number(topLeads.has(l))*5+Number((name.length>=2&&l.toLowerCase().includes(name.toLowerCase()))||(slug.length>=2&&l.toLowerCase().includes(slug.toLowerCase())))*6+Number(/\b(?:is an?|lets you|designed to|for building|helps|designed for|used to|provides?|supports?|can be used|turn|convert|alternative to|exploring|downloader|linter|formatter|framework|library|tool|client|server|panel|manager|ecosystem|platform|components?)\b|用于|支持|是一|专为|提供|可将|渲染为|工具|框架|组件|菜谱|指南|周刊|记录每周/i.test(l))*4+Number(l.length<144)*2-Number(/\b(?:I|my|we|our)\b|我(?:们|的)?/i.test(l))*6-Number(/please|documentation|welcome|contribut|https?|install|example|changelog|version|community|follow us|separate download|extension or with various/i.test(l))*10
 const candidatePool=[...(metaLine?[metaLine]:[]),...(effectiveOverview.length?effectiveOverview:prose)]
 const ranked=[...new Set(candidatePool)].slice(0,60).filter(l=>quality(l)>0).sort((a,b)=>quality(b)-quality(a))
 const lead=ranked[0]||''
 const relevant=[...(metaLine?[metaLine]:[]),...ranked.slice(0,6),...effectiveOverview.slice(0,4)]
 const topicText=[...relevant,meta?.topics?.join(' ')||''].join(' ')
 const primaryAnchor=[metaLine,effectiveOverview[0],lead].filter(Boolean).join(' ')
 const sentence=relevant.find(l=>basics.some(a=>positiveMatch(a[0],l)))||lead
 const primaryOnly=/^(?:Language models|Machine learning|Dependency management|Visualization|Data analysis|Databases)$/i
 const match=earlyBasic||basics.find(a=>positiveMatch(a[0],primaryAnchor))||basics.find(a=>!primaryOnly.test(a[1])&&positiveMatch(a[0],sentence))||basics.find(a=>!primaryOnly.test(a[1])&&positiveMatch(a[0],topicText))
 const evidence=[...new Set([metaLine,lead,sentence,...ranked.filter(l=>/\b(?:supports?|allows?|includes?|can|works with|requires?|only|does not)\b|支持|允许|需要/.test(l))])].filter(Boolean).slice(0,4)
 const goodSentence=l=>l&&(l===metaLine||(l.length<160&&l.length>(/[\u3400-\u9fff]/.test(l)?10:20)&&!/\.{2,}|…/.test(l)&&quality(l)>=4&&/[.!?。！？]$/.test(l)))
 const langPool=[...new Set([...evidence,...ranked.slice(0,10)])]
 const sameLanguage=langPool.find(l=>goodSentence(l)&&/[\u3400-\u9fff]/.test(l)===zh&&(!zh||/[。！？.!?]$/.test(l)))
 const crossSource=!sameLanguage&&!base.note?langPool.find(l=>goodSentence(l)&&/[\u3400-\u9fff]/.test(l)!==zh):''
 const matchedTopic=match?match[zh?2:1]:''
 const task=match?match[zh?4:3]:''
 const path=files.find(f=>/^(examples?|demo|samples?|docs?|tutorials?|src|lib|app|packages)$/i.test(f))
 const action=path?t('See '+path+'/ in the repository for structure and examples.','需要了解工程结构或示例时可查看仓库的 '+path+'/ 目录。'):''
 let crossFeature=''
 if(crossSource){
  const cleanQuote=crossSource.replace(/[.!?。！？]+$/,'')
  if(zh){
   const prefix=task?(meta?.language?`${short} 基于 ${meta.language} 开发，用于${task}`:`${short} 用于${task}`):(meta?.language?`${short} 是基于 ${meta.language} 开发的开源项目`:short)
   crossFeature=`${prefix}（${cleanQuote}）。`
  }else{
   const prefix=task?`${short} helps you ${task}`:(meta?.language?`${short} is an open-source ${meta.language} project`:`${short} — open-source project`)
   crossFeature=`${prefix} (“${cleanQuote}”).`
  }
 }
 const synth=synthesizeGeneral(name,repo,profile,null,zh,base.note,{topic:matchedTopic,task})
 const hasZhProse=Boolean(profile.zhMeta||profile.whatIs.some(s=>/[\u4e00-\u9fff]{4,}/.test(s))||profile.subtitles.some(s=>/[\u4e00-\u9fff]{4,}/.test(s)))
 const hasSubstance=Boolean(base.note||sameLanguage||crossSource||(profile.cleanMeta||profile.whatIs.length||profile.subtitles.length)&&synth?.summary)
 const feature=hasSubstance?(base.note||synth?.summary||sameLanguage||crossFeature||''):''
 const effectiveFeature=feature
 const topic=matchedTopic||(synth?.topic&&synth.topic!==(zh?'开源项目':'Open source')?synth.topic:t('Open-source project','开源项目'))
 const extraHighlights=(synth?.bullets?.length?synth.bullets:[...featureBullets,...ranked.slice(1,10).filter(l=>/[.!?。！？]$/.test(l))].filter(l=>!zh||/[\u4e00-\u9fff]/.test(l)))
  .filter(l=>l&&l.length>=10&&l.length<=160&&l!==effectiveFeature.replace(/[。.]$/,''))
  .slice(0,4)
 const hint=task?t('How do you handle this in your current setup?','你们目前是用什么方案处理这类需求的？'):t('Where would '+short+' fit in your workflow?','你平时有类似的使用场景吗？')
 const primaryTitle=synth?.headlines?.[0]||(task?t(task[0].toUpperCase()+task.slice(1),'用 '+short+' '+task):short)
 const titles=[...new Set([
  Array.from(primaryTitle).length<=56?primaryTitle:(task?t(task[0].toUpperCase()+task.slice(1),'用 '+short+' '+task):short),
  synth?.headlines?.[1]||hint,
  short+' · '+topic,
  hint
 ])].slice(0,3)
 const realCaveat=synth?.caveat||requirement||(meta?.archived?t('This repository is archived on GitHub.','该仓库目前已在 GitHub 归档停更。'):'')
 const voices=[realCaveat,'',action]
 return {...base,kind:'general',task,lead:effectiveFeature||lead,style:match?.[5]??0,topic,titles,
  feature:effectiveFeature,synth,
  rawQuote:crossSource||sameLanguage||'',highlights:extraHighlights,voices,
  evidence:evidence.length?evidence.slice(0,3):(effectiveFeature?[effectiveFeature]:[]),
  action,path:path||'',
  audience:task?t('People who need to '+task,'需要'+task+'的人'):t('Developers and teams with matching workflows','有对应场景需求的开发者或团队'),
  pain:realCaveat||t('No specific limitation is stated in the README excerpt.','公开简介未列出特定限制，使用前请以仓库说明为准。'),
  question:hint,
  needs:!effectiveFeature,verified:false,
  crossLang:Boolean(!base.note&&!sameLanguage&&!hasZhProse&&effectiveFeature&&zh),
  weak:!hasSubstance}
}
export function weight(text){
 const plain=text.normalize('NFC').replace(/https?:\/\/[^\s<>"，。！？、：；（）]+/gi,url=>{
  const suffix=url.match(/[.,!?;:'”’]+$/u)?.[0]||''
  return 'x'.repeat(23)+suffix
 })
 return [...plain].reduce((n,c)=>n+(c.codePointAt(0)>4351?2:1),0)
}
export const networks=['X','Reddit','Product Hunt','掘金','微信公众号','即刻']
export function order(zh){return zh?[3,4,5,0,1,2]:[0,1,2]}
const paragraphs=(...lines)=>[...new Set(lines.map(s=>s?.trim()).filter(Boolean))].join('\n\n')
export function headlines(m,platform){
 if(m.kind==='api-directory')return directoryHeadlines(m,platform)
 if(platform===0)return xHeadlines(m)
 return channelHeadlines(m,platform)
}
export const lengthKey=(platform,mode)=>platform===0&&mode!=='short'?'thread':platform===5?'short':mode
export function studioCopy(m,tone,platform,angle,mode='auto'){
 if(m.kind==='api-directory')return directoryPost(m,tone,platform,angle,mode,weight)
 if(platform===0&&!m.needs){
  const pair=thread(m,tone,angle,weight)
  return mode==='short'?{heading:pair.heading,body:pair.body}:pair
 }
 return copyFor(m,tone,platform,angle,mode)
}
export function firstPost({heading,body}){
 return [heading,body].filter(s=>s.trim()).join('\n\n')
}
export function threadText(v,cn){
 const first=firstPost(v)
 if(!v.reply?.trim())return first
 const posts=[first,v.reply,...(v.more||[])].filter(s=>s.trim())
 if(posts.length===1)return posts[0]
 return posts.map((s,i)=>{
  const part=(i+1)+'/'+posts.length
  const label=cn?'【'+part+' · '+(i?'回复':'首帖')+'】':'['+part+' · '+(i?'Reply':'First post')+']'
  return label+'\n'+s
 }).join('\n\n')
}
export function copyFor(m,tone,platform,angle,mode='auto'){
 if(m.kind==='api-directory')return directoryPost(m,tone,platform,angle,platform===0?'short':mode,weight)
 if(m.needs)return {heading:'',body:''}
 if(platform===0)return xCopy(m,tone,angle,weight)
 const length=lengthKey(platform,mode)
 const heading=headlines(m,platform)[angle]
 return channelCopy(m,tone,platform,heading,length)
}
export function draft(m,tone,platform,angle,mode='auto'){
 const {heading,body}=copyFor(m,tone,platform,angle,mode)
 return paragraphs(platform===2&&!m.needs?m.name:'',heading,body)
}

export function longerPost(v,repo){
 const url='https://github.com/'+repo
 const pattern=url.replaceAll('.', '\\.')
 const bare=new RegExp('^'+pattern+'/?$','i')
 const inline=new RegExp('(?<![\\w/])'+pattern+'/?(?=$|[\\s，。？！；、）)\\]!,]|[.](?=\\s|$))','gi')
 const lines=[firstPost(v),v.reply,...(v.more||[])].filter(Boolean).join('\n\n').split('\n')
 let standalone=false,seen=false
 const out=[]
 for(const line of lines){
  if(bare.test(line.trim())){standalone=true;continue}
  const text=line.replace(inline,link=>{
   if(seen)return ''
   seen=true
   return link
  })
  if(text.trim()||out.at(-1))out.push(text.trimEnd())
 }
 const body=out.join('\n').trim()
 return [body,standalone&&!seen?url:''].filter(Boolean).join('\n\n')
}
