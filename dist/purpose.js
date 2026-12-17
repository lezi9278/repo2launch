// Extract and synthesize precise, concrete project purpose summaries, natural
// implementation details, capabilities, real boundaries, and notable release changes.
// Zero clichés, zero generic filler, and project-appropriate emoji restraint.

import {weaveReleaseClause} from './release.js'

const sponsorBlock=/^(?:[\s\S]{0,1200}?(?:special thanks to|sponsored by|sponsors?:)[\s\S]{0,2600}?<\/table>\s*(?:<hr\s*\/?>)?)/i
const badgeOrNav=/^(?:!\[[^\]]*\]|\[\!\[|(?:<a\b[^>]*>\s*<img\b[^>]*>\s*<\/a>\s*)+|(?:Languages?:?\s*)?(?:中文|English|简体中文|繁體中文|日本語|한국어|Español|Français|Deutsch|Русский|Docs?|Documentation|Demo|Website|Official\s+Site|Roadmap|Blog|FAQ|Feedback|Development|Discord|Telegram|Twitter|Screenshots?|Structure|Build|Docker|Binary\s+Downloads?|Nightly\s+Builds?|Wiki|Releases?|Changelog|License|Server|Table\s+of\s+Contents|Contents|Downloads?|Install(?:ation)?|截图|编译|构建|结构|服务器|下载|安装|目录)(?:\s*[|·•/]\s*(?:中文|English|简体中文|繁體中文|日本語|한국어|Español|Français|Deutsch|Русский|Docs?|Documentation|Demo|Website|Official\s+Site|Roadmap|Blog|FAQ|Feedback|Development|Discord|Telegram|Twitter|Screenshots?|Structure|Build|Docker|Binary\s+Downloads?|Nightly\s+Builds?|Wiki|Releases?|Changelog|License|Server|讨论区|在线预览|开始搭建|主题全览|用户作品|文档站|截图|编译|构建|结构|服务器|下载|安装|目录))*)$/i
const ctaNoise=/(?:\b(?:click|access|see|read|check|start|visit|try)\b.{0,28}\bhere\b|^(?:check\s+out|visit)\s+[\w.-]+\.(?:io|com|org|dev|app)\b|^check\s+out\s+the\s+(?:user\s+guide|getting\s+started|contribution)\b|^more\s+information\s+about\s+this\s+(?:crate|package|project)\b|^thanks\s+for\s+checking\s+it\s+out\b|^tool\s+sponsors?\b|reporting\s+bugs:|submit\s+a\s+bug\s+report|welcome\s+issues\s+and\s+pull\s+requests|contribution\s+guide|^please\s+note:|responsibly\s+disclose|found\s+a\s+security\s+issue|security@|main\s+branch\s+may\s+be\s+in\s+an\s+unstable|for\s+stable\s+versions,\s+see\s+releases|frequently\s+asked\s+questions|^screenshot\s+of\b|^this\s+readme\s+(?:is|provides)\b|^watch\s+a\s+video\b|^i\s+\([A-Z]\w+\)\s+(?:co-)?founded\b|\b(?:gold|silver|platinum|bronze|diamond)\s+sponsors?\b|\bopen\s+collective\b|\bpatreon\b|\bgithub\s+sponsors?\b|\bwww\.[a-z0-9-]+\.[a-z]{2,}\b|\bstarting\s+at\s+only\s+\$|\bbuy\s+real\b|play\s+with\s+our\s+public\s+demo|show\s+your\s+love\s+for|t-shirts?|mugs?|stickers?|follow\s+the\s+instruction\s+below|approvers\s+and\s+authors|^learn\s+more\s+about\b|github\s+issues\s+for\s+bug\s+report|^deploy\s+to\s+|github\s+issue\s+tracker|github\s+discussions|official\s+website\s+has\s+a|refer\s+to\s+the\s+contributing\s+guide|mailing\s+list\s+for\s+help|issues\s+actively\s+triaged|see\s+the\s+.+wiki\s+page|live\s+in\s+the\s+wiki|check\s+it\s+before\s+filing|read\s+the\s+online\s+user\s+guide|discussion\s+forum|managed\s+service\b|\(paid\)$|star\s+[\w.-]+\s+on\s+github|give\s+it\s+a\s+star|follow\s+(?:us|@[\w.-]+)\s+on|join\s+(?:us\s+on|our)?\s*(?:discord|slack|telegram|matrix|gitter|qq|community)|chat\s+(?:&|and)\s+community|chat\s+with\s+us|questions?\s*(?:&|and)\s*help|stack\s*overflow|community\s+forum|watch\s+"?releases"?|get\s+notified\s+of|try\s+out\s+.+hosted\s+version|this\s+is\s+just\s+a\s+highlight|there['’]s\s+much\s+more|thanks\s+to\s+(?:the\s+)?(?:generous\s+)?(?:folks|team|sponsors?)\s+at|full\s+list\s+of\s+features.*documentation|demo\s+is\s+available\s+at|using\s+login\s+demo|running\s+the\s+following\s+command|^\(optional\)\s+|help\s+(?:us\s+)?(?:to\s+)?translate|translate\s+this\s+readme|welcomes?\s+contribution|check\s+out\s+our\s+(?:CI|wiki|docs|discord)|see\s+CONTRIBUTING|we['’]re\s+launching\s+.+on\s+product\s+hunt|check\s+us\s+out\s+on\s+product\s+hunt|download\s+desktop\s*[·|]\s*getting\s+started|is\s+now\s+available\s+for\s+iOS\s+and\s+Android|\b(?:please\s+create\s+an?\s+(?:issue|pull\s+request)|if\s+you\s+find\s+a\s+bug|how\s+to\s+contribute)\b|^video\s+tutorial$|^continuation\s+of\b|^android\s+\d+|\barmv7\b|^background:\s*goodbye\b|https?:\/\/|img\.shields\.io|^[a-z_][a-z0-9_-]*:\s+https?|(?:来源于|由)\s*@[A-Za-z0-9_-]{2,}|@[A-Za-z0-9_-]{3,}$|全球趋势榜|全站推荐项目|摘星计划|最有价值开源项目|\bGVP\b|欢迎投稿|欢迎社区贡献|期待各位的贡献|如何参与开发|与我们交流|提交\s*issue|不要另开议题|加字反馈|谁在招人|招聘帖|点个?\s*star|赞助|捐赠|捐助|打赏|支持我们|感谢支持|对你有帮助|持续维护|非常欢迎大家贡献|公众号|交流群|部分商户倒卖|单独出售|法务部门|主题商店|历史版本的\s*Release|有关.+更多信息，请参阅|在线演示可以访问|开始免费试用)/i
const diaryNoise=/(?:(?:^|[，,。\s])(?:我(?:们|偶尔|计划|希望|自己|决定|准备)|本人开始)|^(?:所以|因此|但是|不过|同样|鉴于此)[，,]|^\*\*第[一二三]\*\*)/
const placeholderLine=/^(?:hello[,!]?\s*world!?|hi(?:\s+there)?!?|welcome!?|todo|wip|coming\s+soon|test(?:ing)?|my\s+first\s+repo(?:sitory)?!?)$/i
const nonTechWarn=/not\s+our\s+official\s+website|beware\s+of\s+fake|official\s+domain|misuse\s+disclaimer|legal\s+disclaimer|unethical\s+or\s+illegal|no\s+warranty|at\s+your\s+own\s+risk|免责声明|概不负责|不纵容或支持|后果自负|仅供学习交流|部分商户倒卖|单独出售|不要另开议题/i
const buildStepNoise=/^(?:install|run|prepare|download|clone|build|compile|execute|set\s+\w+\s+env|configure\s+your|export\s+\w+=|cd\s+|git\s+|cargo\s+|npm\s+|pnpm\s+|yarn\s+|pip\s+|apt(?:-get)?\s+|brew\s+|sudo\s+|cmake\s+|make\b|vcpkg\s+|windows:|linux(?:\/macos)?:|macos:)\b|^(?:请?准备|安装\s*[\w`]|运行\s*[\w`]|下载\s*[\w`]|执行\s*[\w`]|克隆|编译|配置环境)|\b(?:volar|vetur|vscode|eslint|prettier\s+plugin|internationalization|translate\s+this)\b/i

function isLinkOnlyLine(raw){
 if(!/(?:<a\b|<img\b|\]\()/i.test(raw))return false
 const withoutLinks=raw
  .replace(/<img\b[^>]*>/gi,' ')
  .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi,' ')
  .replace(/!\[[^\]\n]*\]\([^)]*\)/g,' ')
  .replace(/\[[^\]\n]*\]\([^)]*\)/g,' ')
  .replace(/<\/?(?:p|div|span|br|b|strong|em|i|center|small|sub|sup|hr)\b[^>]*>/gi,' ')
 // If the line has Chinese prose outside links, it is a real sentence, not a nav/badge bar
 if(/[\u4e00-\u9fff]/.test(withoutLinks))return false
 const residual=withoutLinks.replace(/[\[\]()|*•·•/\\_,.:;!?~`#\-—–\s]/g,'')
 return residual.length<=3
}

function isSubstantiveSent(sent){
 if(!sent||badgeOrNav.test(sent)||ctaNoise.test(sent)||diaryNoise.test(sent)||placeholderLine.test(sent)||buildStepNoise.test(sent))return false
 if(/[:：]\s*$/.test(sent))return false
 if(/\[[^\]\s]{1,40}\.?$/.test(sent))return false
 if(/^\s*\(/.test(sent))return false
 const han=(sent.match(/[\u4e00-\u9fff]/g)||[]).length
 if(han>0){
  return sent.length>=8&&sent.length<=210&&(han>=6||(han>=4&&/[A-Za-z0-9]{2,}/.test(sent)))
 }
 if(sent.length<18||sent.length>220)return false
 const words=(sent.match(/[A-Za-z0-9][A-Za-z0-9.+#/-]*/g)||[]).length
 if(words<4)return false
 if(/^(?:or|and|but|also|then|note:|tip:|please\s+(?:download|see|read|check|visit)|check\s+out\s+our|see\s+[A-Z]|click\s+here|visit\s+our|for\s+more\s+information)\b/i.test(sent))return false
 if(/\b(?:if\s+you\s+have\s+general|in\s+order\s+to|officially\s+supported\s+common|,\s*like|,\s*(?:a|an|the))\.?$/i.test(sent))return false
 return true
}

function stripInlineNoise(s){
 return s
  .replace(/^\s*(?:>\s*)?\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i,'')
  .replace(/!\[[^\]\n]*\](?:\([^)]*\)|\[[^\]]*\])?/g,' ')
  .replace(/~~[^~]*~~/g,'')
  .replace(/<[^>]+>/g,' ')
  .replace(/\[([^\]]{1,160})\](?:\([^)]*\)|\[[^\]]*\])?/g,'$1')
  .replace(/(^|[\s(])_([^_\s][^_\n]*?)_(?=$|[\s.,;:!?)])/g,'$1$2')
  .replace(/[\[(/]?[ˈˌ][a-zæɑɒɔəɛɜɪʊʌʃʒθðŋɡɾː\s]{2,20}[\])\/]?[，,\s]*/g,' ')
  .replace(/,?\s*(?:click|see|check)\s+here\s+for\s+[^,.!?;。)）]+/gi,'')
  .replace(/[*`~]/g,'')
  .replace(/^\s*(?:[-#>+•]+|\d+\.)\s*(?:\[[xX ]\]\s*)?/,'')
  .replace(/^\s*\[[xX ]\]\s+/,'')
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+/gu,'')
  .replace(/[；;]+$/,'')
  .replace(/\s+/g,' ')
  .trim()
}

function normId(s){
 return String(s||'').toLowerCase().replace(/[\s\-_.]+/g,'')
}

export function isHardcoreProject(m){
 const text=[m.kind,m.category,m.topic,m.meta?.language,...(m.meta?.topics||[]),m.feature].filter(Boolean).join(' ')
 if(m.kind==='sketch')return false
 if(/菜谱|做饭|美食|手绘|白板|小游戏|桌宠|音乐播放|表情包|壁纸|背单词|单词记忆|字体|cooking|recipe|whiteboard|hand-drawn|wallpaper/i.test(text)&&!/kernel|compiler|linter|terminal|cli|monitoring|docker|database|protocol|framework|server/i.test(text))return false
 return true
}

function normalizeRstAndSetext(src){
 // Convert Setext / reStructuredText underlined headings ("Title\n=====" -> "# Title", "Sub\n-----" -> "## Sub")
 // and strip RST image/option directives (".. image:: ...", "   :alt: ..."), substitutions ("|Build Status|"), and anonymous inline links.
 return src
  .replace(/\|[A-Za-z0-9 _-]{2,28}\|/g,' ')
  .replace(/^([A-Za-z0-9\u4e00-\u9fff][^\r\n]{1,120}?)(?:\s*<https?:\/\/[^>\r\n]+>)?\r?\n={4,}\s*$/gm,'# $1')
  .replace(/^([A-Za-z0-9\u4e00-\u9fff][^\r\n]{1,120}?)\r?\n-{4,}\s*$/gm,'## $1')
  .replace(/^\s*[=~-]{5,}\s*$/gm,'')
  .replace(/^\s*\.\.\s+[\w-]+::.*$/gm,'')
  .replace(/^\s*:[a-zA-Z][\w-]*:\s+.*$/gm,'')
  .replace(/`([^`<>\r\n]{1,80})\s+<https?:\/\/[^>\r\n]+>`__?/g,'$1')
  .replace(/\b(\w+)__/g,'$1')
  .replace(/\s+__(?=[\s.,;:!?]|$)/g,'')
}

// Split bilingual GitHub descriptions like:
// "A file list/WebDAV program... / 一个支持多存储的文件列表..." or "An open-source Chinese font... 一款开源中文字体..."
function splitBilingualMeta(cleanMeta){
 if(!cleanMeta)return {zhMeta:'',enMeta:''}
 const hasHan=/[\u4e00-\u9fff]{4,}/.test(cleanMeta)
 const hasEn=/[A-Za-z]{3,}\s+[A-Za-z]{2,}/.test(cleanMeta)
 if(!hasHan)return {zhMeta:'',enMeta:cleanMeta}
 if(!hasEn)return {zhMeta:cleanMeta,enMeta:''}

 const slashParts=cleanMeta.split(/\s+[/|｜]\s+/).map(s=>s.trim()).filter(Boolean)
 if(slashParts.length>=2){
  const zhPart=slashParts.find(p=>isChineseSentence(p))||''
  const enPart=slashParts.find(p=>!isChineseSentence(p)&&/[A-Za-z]{4,}/.test(p))||''
  if(zhPart||enPart)return {zhMeta:zhPart,enMeta:enPart}
 }
 const sentMatch=cleanMeta.match(/^([A-Za-z0-9][^。！？\u4e00-\u9fff]+?[.!?])\s*([\u4e00-\u9fff].+)$/)
 if(sentMatch)return {enMeta:sentMatch[1].trim(),zhMeta:sentMatch[2].trim()}
 const spaceSplit=cleanMeta.match(/^([A-Za-z0-9][^。！？\u4e00-\u9fff]{14,}?)\s+([\u4e00-\u9fff].{8,})$/)
 if(spaceSplit)return {enMeta:spaceSplit[1].trim(),zhMeta:spaceSplit[2].trim()}
 const revMatch=cleanMeta.match(/^([\u4e00-\u9fff].+?[。！？]?)\s+([A-Z][A-Za-z0-9\s,'-]+[.!?]?)$/)
 if(revMatch)return {zhMeta:revMatch[1].trim(),enMeta:revMatch[2].trim()}
 return isChineseSentence(cleanMeta)?{zhMeta:cleanMeta,enMeta:''}:{zhMeta:'',enMeta:cleanMeta}
}

// README option definitions can start with a closed inline code span.
// Such a span neither opens a block nor closes an example already in progress.
export function readmeFence(line){
 if(/^\s*`{3}[\w.-]{1,48}`{3}\s+[-–—:：]\s+\S/.test(line))return null
 return line.match(/^\s*(```|~~~)\s*([\w+-]*)/)
}

export function extractProfile(repo,raw,meta=null){
 const [owner,slug]=repo.split('/')
 const slugNorm=normId(slug),repoNorm=normId(repo)
 let cleaned=normalizeRstAndSetext(String(raw||'').slice(0,65536))
  .replace(/<!--[\s\S]*?-->/g,'')
  .replace(/<(?:svg|style|script|picture)\b[\s\S]*?<\/(?:svg|style|script|picture)>/gi,'')
  .replace(/<(?:img|source)\b[^>]*>/gi,'')
  .replace(/&mdash;/gi,' — ')
  .replace(/&ndash;/gi,' – ')
  .replace(/&nbsp;/gi,' ')
  .replace(/&amp;/gi,'&')
  .replace(/&quot;/gi,'"')
  .replace(/&#39;/gi,"'")
  .replace(/[\u202a-\u202e\u2066-\u2069\u200b-\u200f\u0000]/g,'')

 const h1Pos=cleaned.search(/^\s*#\s+\S|<h1[\s>]/im)
 if(h1Pos>0&&sponsorBlock.test(cleaned.slice(0,h1Pos+200))){
  cleaned=cleaned.replace(sponsorBlock,'')
 }

 const rawLines=cleaned.split(/\r?\n/)
 let fence='',fenceLang='',section='top',seenH1=false,skipDepth=0,featDepth=0,subFeatTitle='',paraBuf=''
 const subtitles=[],whatIs=[],whyBullets=[],featureBullets=[],warnings=[],commands=[]

 const defHeading=/^(?:[^\w\u4e00-\u9fff]*(?:what\s+is\b|about\b|overview\b|introduction\b|purpose\b|goal\b|motivation\b|.+是什么[？?]?$|简介$|项目简介$|项目介绍$|概述$|目的$|目标$|项目目标$|设计思想$))/i
 const featHeading=/^(?:[^\w\u4e00-\u9fff]*(?:features?|key\s+features?|highlights?|capabilities|why\s+\S+|为什么选择.*|核心功能|主要功能|功能列表|功能介绍|功能概览|功能特性|特性|特点|亮点|字符集.*))$/i
 const skipHeading=/^(?:[^\w\u4e00-\u9fff]*(?:install(?:ation|ing)?(?:\s+.*)?|how\s+to\s+(?:install|build|compile|run|contribute|use)\b.*|(?:raw\s+)?steps\s+to\s+(?:build|install)\b.*|downloads?(?:\s+.*)?|dependencies(?:\s+.*)?|requirements?|prerequisites?|recommended\s+ide(?:\s+.*)?|ide\s+setup|editor\s+setup|project\s+setup|development(?:\s+.*)?|build(?:ing)?(?:\s+(?:from\s+source|with|on|instructions?|guide|steps).*)?|compil(?:e|ing|ation)(?:\s+.*)?|run(?:ning)?\s+(?:project|locally|tests?).*|file\s+structure|project\s+structure|directory\s+structure|folder\s+structure|screenshots?|screen\s+shots?|gallery|translations?|localization|internationalization|troubleshooting|known\s+issues?|security|contributing(?:\s+.*)?|code\s+of\s+conduct|sponsors?(?:\s+.*)?|backers?|donat(?:e|ions?)|license(?:\s+.*)?|pricing|commercial(?:\s+.*)?|changelog|release\s+notes?|credits|acknowledg(?:e)?ments?|awards?|star\s+history|community|support|contact|chat|faq|related\s+projects?|quick\s+links?|preview|roadmap|benchmarks?|table\s+of\s+contents|contents|安装.*|下载.*|依赖|环境依赖|环境要求|运行项目|本地运行|本地开发|本地构建|.*构建步骤|如何构建.*|构建|.*编译.*|文件结构|项目结构|目录结构|截图|屏幕截图|界面预览|效果预览|在线访问|镜像.*|荣誉.*|奖项.*|开发.*|安全|参与贡献|贡献.*|翻译.*|免责声明|商业版本.*|定价.*|赞助.*|致谢|许可证|开源协议|更新日志|常见问题|相关项目|字体预览|预览|门禁|交流.*|联系.*))$/i
 const deployHeading=/^(?:[^\w\u4e00-\u9fff]*(?:getting\s+started|quick\s*start|\d+\s*分钟.*部署.*|快速部署|deploy(?:ment)?|usage|快速开始|快速上手|部署.*))$/i

 const flushPara=()=>{
  if(!paraBuf)return
  // Also strip markdown links that originally wrapped across line breaks
  const text=paraBuf.replace(/\[([^\]]{1,160})\]\([^)\s]+\)/g,'$1').replace(/\s+/g,' ').trim()
  paraBuf=''
  if(!text||text.length<6||text.length>1800||badgeOrNav.test(text)||ctaNoise.test(text)||diaryNoise.test(text)||placeholderLine.test(text))return
  if(/^[|·•]|(?:\s[|·•])$/.test(text))return
  const tNorm=normId(text)
  if(tNorm===slugNorm||tNorm===repoNorm)return
  if((section==='top'||section==='afterH1')&&subtitles.length<5){
   for(const sent of splitProse(text)){
    if(isSubstantiveSent(sent)&&normId(sent)!==slugNorm){
     if(subtitles.length<5)subtitles.push(sent)
    }
   }
  }else if(section==='whatIs'&&whatIs.length<5){
   for(const sent of splitProse(text)){
    if(isSubstantiveSent(sent)&&!/distributed\s+under\s+the\s+.*license/i.test(sent)){
     if(whatIs.length<5)whatIs.push(sent)
    }
   }
  }else if(section==='features'&&featureBullets.length<6){
   const firstSent=splitProse(text).find(s=>isSubstantiveSent(s)&&s.length<=155)
   if(firstSent){
    const sep=/[\u4e00-\u9fff]/.test(subFeatTitle+firstSent)?'：':': '
    const item=subFeatTitle&&!firstSent.includes(subFeatTitle.slice(0,4))?`${subFeatTitle}${sep}${firstSent}`:firstSent
    featureBullets.push(item)
   }
  }
 }

 for(let i=0;i<rawLines.length;i++){
  const line=rawLines[i]
  const fMatch=readmeFence(line)
  if(fMatch){
   flushPara()
   if(!fence){fence=fMatch[1];fenceLang=(fMatch[2]||'').toLowerCase()}
   else if(fence===fMatch[1]){fence='';fenceLang=''}
   continue
  }
  if(fence){
   if(section!=='skip'&&['sh','bash','zsh','shell','console',''].includes(fenceLang)&&commands.length<5){
    const cmd=line.trim().replace(/^\$\s+/,'').replace(/\s+#.*$/,'').trim()
    if(!cmd.endsWith('\\')&&!/[|;&><`$\\]/.test(cmd)&&!/generate-.*-keys|web-push\b|openssl\b/i.test(cmd)&&/^(?:npx|uvx|rg|fd|bat|eza|http|yt-dlp|datasette|ruff|docker\s+compose\s+up\s+-d|docker\s+run\b.+|lazydocker)\b.{0,70}$/.test(cmd)){
     if(!commands.includes(cmd))commands.push(cmd)
    }
   }
   continue
  }

  if(!line.trim()){flushPara();continue}

  if(/<h1[\s>]/i.test(line)){flushPara();seenH1=true;section='top';skipDepth=0;continue}
  if(/<\/h1>/i.test(line)){flushPara();seenH1=true;section='afterH1';skipDepth=0;continue}

  const hMatch=line.match(/^\s*(#{1,4})\s+(.+)/)
  if(hMatch){
   flushPara()
   const level=hMatch[1].length
   const hText=stripInlineNoise(hMatch[2])
   const isOpeningTitle=(level===1&&(!seenH1||normId(hText)===slugNorm||hText.toLowerCase().includes(slug.toLowerCase())))
    ||(!seenH1&&level<=3&&(normId(hText).startsWith(slugNorm)||hText.toLowerCase().includes(slug.toLowerCase())))
   if(isOpeningTitle){
    seenH1=true;section='afterH1';skipDepth=0;featDepth=0;subFeatTitle=''
    if(/[\u4e00-\u9fff]{4,}/.test(hText)&&normId(hText)!==slugNorm&&!hText.includes('/'))subtitles.push(hText)
    continue
   }
   if(skipDepth&&level>skipDepth){
    section='skip';continue
   }
   if(featDepth&&level>featDepth){
    if(skipHeading.test(hText)){section='skip';skipDepth=level;continue}
    section='features';subFeatTitle=hText.length<=18?hText:'';continue
   }
   skipDepth=0;featDepth=0;subFeatTitle=''
   if(defHeading.test(hText))section='whatIs'
   else if(featHeading.test(hText)){section='features';featDepth=level}
   else if(deployHeading.test(hText))section='deploy'
   else if(skipHeading.test(hText)){section='skip';skipDepth=level}
   else section='other'
   continue
  }

  if(/^\s*\|.*\|\s*$/.test(line)){flushPara();continue}

  // Consume entire GitHub alert blockquotes (> [!WARNING] / [!CAUTION] / [!IMPORTANT] / [!NOTE] / [!TIP])
  if(/^\s*(?:>\s*)?\[!(?:WARNING|CAUTION|IMPORTANT|NOTE|TIP)\]/i.test(line)){
   flushPara()
   const isWarn=/\[!(?:WARNING|CAUTION)\]/i.test(line)
   let warnText=stripInlineNoise(line)
   while(i+1<rawLines.length&&/^\s*>/.test(rawLines[i+1])){
    const nextPart=stripInlineNoise(rawLines[++i])
    if(nextPart)warnText=(warnText?warnText+' ':'')+nextPart
   }
   if(isWarn&&warnText.length>=16&&warnText.length<=170&&!nonTechWarn.test(warnText)&&!ctaNoise.test(warnText)){
    warnings.push(warnText)
   }
   continue
  }

  const isBullet=/^\s*(?:[-*+]|\d+\.)\s+/.test(line)
  if(!isBullet&&isLinkOnlyLine(line)){flushPara();continue}
  const rawStripped=line.replace(/<[^>]+>/g,' ').trim()
  if(/^[|·•]|(?:\s[|·•]\s*)$/.test(rawStripped)||(rawStripped.match(/\s[|·•]\s/g)||[]).length>=2){
   flushPara();continue
  }

  const text=stripInlineNoise(line)
  if(!text||text.length<6||badgeOrNav.test(text)||ctaNoise.test(text)||diaryNoise.test(text)||placeholderLine.test(text)){
   flushPara();continue
  }
  if(/^(?:https?:\/\/|\[!|\|)/.test(text)){flushPara();continue}
  if(section==='skip')continue

  if(isBullet){
   flushPara()
   if(/^(?:在命令行中执行|执行\s*(?:yarn|npm|pnpm|git\s+clone))/i.test(text)||buildStepNoise.test(text))continue
   const enWords=(text.match(/[A-Za-z0-9][A-Za-z0-9.+#/-]*/g)||[]).length
   if(section==='features'&&text.length>=6&&text.length<=220)featureBullets.push(text)
   else if(section==='other'&&whyBullets.length<5&&text.length>=16&&text.length<=160&&isSubstantiveSent(text)&&(/[\u4e00-\u9fff]/.test(text)||enWords>=5))whyBullets.push(text)
   continue
  }

  if(section==='top'||section==='afterH1'||section==='whatIs'||section==='features'){
   if(paraBuf){
    const joinNoSpace=/[\u4e00-\u9fff，。、；：！？）》】]$/.test(paraBuf)&&/^[\u4e00-\u9fff（《【]/.test(text)
    paraBuf=joinNoSpace?(paraBuf+text):(paraBuf+' '+text)
   }else{
    paraBuf=text
   }
  }
 }
 flushPara()

 const cleanMeta=cleanDescription(meta?.description)
 const {zhMeta,enMeta}=splitBilingualMeta(cleanMeta)
 return {
  owner,slug,cleanMeta,zhMeta,enMeta,subtitles,whatIs,
  features:featureBullets.length?featureBullets:whyBullets,
  warnings,commands,
  language:meta?.language||'',
  license:meta?.license||'',
  topics:meta?.topics||[],
  archived:Boolean(meta?.archived)
 }
}

function splitProse(block){
 return block.split(/(?<=[.!?])\s+(?=[A-Z0-9\u3400-\u9fff])|(?<=[。！？])\s*/).map(s=>s.trim()).filter(Boolean)
}

function cleanDescription(desc){
 if(typeof desc!=='string')return ''
 const s=desc
  .replace(/\s*\.?\s*Contribute\s+to\s+[\w.-]+\/[\w.-]+\s+development\s+by\s+creating\s+an\s+account\s+on\s+GitHub\.?/gi,'')
  .replace(/\b(?:download\s+link|homepage|docs?|website|demo|roadmap|mirror|source)\s*:\s*https?:\/\/\S+/gi,' ')
  .replace(/https?:\/\/\S+/gi,' ')
  .replace(/:[a-z0-9_+-]+:/gi,' ')
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+/gu,' ')
  .replace(/,\s*\.{2,}\s*\)/g,')')
  .replace(/,\s*\.{2,}\s*$/,'')
  .replace(/\.{2,}/g,'')
  .replace(/(?:\s*[•·]\s*)+/g,' · ')
  .replace(/^[\s·-]+/,'')
  .replace(/[\s\-|·—:,;]+$/,'')
  .replace(/\s+/g,' ')
  .trim()
 if(s.length<12||s.length>260||/^(?:my first|test(?:ing)?|demo|sample)\s+repo/i.test(s))return ''
 return s
}

function smoothBullet(b){
 return b
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+/gu,'')
  .replace(/^[^：:]{2,10}[：:]\s*/,'')
  .replace(/^[xX]\s+(?=[\u4e00-\u9fff])/,'')
  .replace(/[.。；;]+$/,'')
  .replace(/\s+/g,' ')
  .trim()
}

function isChineseSentence(s){
 if(/^[A-Za-z]{3,}\s+[a-z]{2,}\b/.test(s.trim()))return false
 const han=(s.match(/[\u4e00-\u9fff]/g)||[]).length
 const nonSpace=s.replace(/\s+/g,'').length||1
 return (han>=5&&han/nonSpace>=0.16)||(han>=4&&han/nonSpace>=0.25)
}

// Detect framework/stack accurately without picking unrelated ecosystem mentions or self-references.
function detectStack(primaryText,allText,metaLang,selfName=''){
 const selfNorm=normId(selfName)
 const stripComparison=t=>String(t||'').replace(/\b(?:drop-in\s+)?(?:replacement\s+for|alternative\s+to|compatible\s+with|migrate\s+from|instead\s+of)\s+[A-Za-z0-9.+#-]+(?:\s+(?:and|or|\/)\s+[A-Za-z0-9.+#-]+)?/gi,' ')
 const cleanPrimary=stripComparison(primaryText)
 const cleanAll=stripComparison(allText)
 const found=[]
 const primaryPatterns=[
  [/\bNext\.js\s*\+\s*Notion\s*API\b/i,'Next.js + Notion API'],
  [/\bNext\.js\b/i,'Next.js'],
  [/\bNotion\s*API\b/i,'Notion API'],
  [/\bGin\s+and\s+Solid\.?js\b/i,'Go (Gin) + SolidJS'],
  [/\bNuxt(?:\.js)?\b/i,'Nuxt'],
  [/\bSvelteKit\b/i,'SvelteKit'],
  [/\bSpring\s*Boot\b/i,'Spring Boot'],
  [/\bFastAPI\b/i,'FastAPI'],
  [/\bPyTorch\b/i,'PyTorch'],
  [/\bTauri(?:\s*2)?\b/i,'Tauri'],
  [/\bElectron\b/i,'Electron'],
  [/\bFlutter\b/i,'Flutter'],
  [/\bReact\b/i,'React'],
  [/\bNode\.js\b/i,'Node.js'],
  [/\bRust\b/i,'Rust'],
  [/\bGo(?:lang)?\b/,'Go']
 ]
 const add=label=>{
  if(normId(label)===selfNorm)return
  if(!found.some(x=>x.toLowerCase().includes(label.toLowerCase())||label.toLowerCase().includes(x.toLowerCase()))){
   found.push(label)
  }
 }
 for(const [re,label] of primaryPatterns){
  if(re.test(cleanPrimary))add(label)
  if(found.length>=2)break
 }
 if(!found.length&&metaLang&&normId(metaLang)!==selfNorm)add(metaLang)
 // Only enrich from fullText if compatible with metaLang
 if(found.length<2){
  if((!metaLang||/JavaScript|TypeScript/i.test(metaLang))&&/\bNext\.js\b/i.test(cleanAll))add('Next.js')
  if((!metaLang||/Rust|TypeScript/i.test(metaLang))&&/\bTauri\b/i.test(cleanAll))add('Tauri')
  if(metaLang==='Dart'&&/\bFlutter\b/i.test(cleanAll))add('Flutter')
  if((!metaLang||metaLang==='Python')&&/\bPyTorch\b/i.test(cleanAll))add('PyTorch')
 }
 if(metaLang==='Rust'&&!found.includes('Rust'))add('Rust')
 return found.slice(0,2)
}

function summarizeEnglishToChinese(name,profile){
 const {cleanMeta,enMeta,subtitles,whatIs,features,warnings,language,topics}=profile
 const baseMeta=enMeta||cleanMeta
 const corpus=[baseMeta,...subtitles,...whatIs].filter(Boolean).join('. ')
 const full=[corpus,...features.slice(0,8),topics.join(' ')].join('\n')

 // 1. Smarter cd / directory jumper
 if(/\bsmarter\s+cd\s+command\b|\bautojump\b/i.test(corpus)){
  const hasFzf=/\bfzf\b|\bzi\b/i.test(full)
  const allShells=/all\s+major\s+shells/i.test(full)
  return {
   headline:`${name}：替代传统 cd 的命令行目录快速跳转工具`,
   altHeadlines:[
    `${name}：记住高频路径的智能 cd 命令，敲几个字母直达深层目录`,
    `告别反复敲长路径：命令行目录快速跳转工具 ${name}`
   ],
   summary:`它会按访问频率记住你常进出的目录，平时输几个路径片段就能直接跳过去${allShells?'，支持 Bash、Zsh、Fish、PowerShell、Nushell 等主流 Shell':''}。`,
   detail:[
    language==='Rust'?'底层用 Rust 编写，常规相对路径、返回上级和回到上一目录的习惯与原生 cd 保持一致':'兼容常规 cd 相对路径跳转习惯',
    hasFzf?'搭配 fzf 还可以用 zi 打开交互式列表筛选目标目录':''
   ].filter(Boolean).join('；')+'。',
   topic:'命令行目录跳转'
  }
 }

 // 2. Self-hosted uptime / service monitoring
 if(/self-hosted\s+monitoring\s+tool|uptime[- ]monitoring/i.test(full)){
  const protos=['HTTP(s)','TCP','Ping','DNS','WebSocket','Docker'].filter(p=>new RegExp(p.replace('(s)','\\(?s\\)?'),'i').test(full))
  const notifCount=full.match(/\b(\d+\+?)\s+notification\s+services/i)?.[1]
  const interval=full.match(/\b(\d+)-second\s+intervals?\b/i)?.[1]
  const statusPages=/status\s+pages?/i.test(full)
  const nfsWarn=warnings.find(w=>/\bNFS\b/i.test(w))
  return {
   headline:`${name}：自托管的服务可用性与运行状态监控面板`,
   altHeadlines:[
    `${name}：自己部署的服务在线监控与多渠道告警系统`,
    `实时盯住网站、接口与容器状态：开源自建监控工具 ${name}`
   ],
   summary:`部署在自己服务器上即可监控 ${protos.slice(0,5).join('、')||'网站与服务接口'} 的在线状态${interval?`，最短支持 ${interval} 秒轮询`:''}${notifCount?`，异常时可通过 Telegram、Slack、邮件等 ${notifCount} 种渠道推送告警`:''}。`,
   detail:[
    `支持用 Docker 一键拉起可视化面板${statusPages?'，能对外生成可绑定独立域名的状态页':''}`,
    /certificate\s+info/i.test(full)?'并附带延迟图表、SSL 证书信息与两步验证':''
   ].filter(Boolean).join('，')+'。',
   caveat:nfsWarn?'部署时注意它不支持将数据目录挂载在 NFS 网络文件系统上，需映射到宿主机本地目录或卷。':'',
   topic:'自建服务监控'
  }
 }

 // 3. Notion-powered website / blog system
 if(/Notion\s+workspace\s+into\s+a\s+.*website|Next\.js\s*\+\s*Notion\s*API/i.test(full)){
  return {
   headline:`${name}：把 Notion 内容直接发布成可访问、可搜索、可运营的独立网站`,
   altHeadlines:[
    `${name}：继续在 Notion 写作，一键生成博客、知识库或产品官网`,
    `用 Notion 管理内容、自动生成独立站点：${name}`
   ],
   summary:`文章、分类和页面照常留在 Notion 里维护，站点端负责渲染展示，并补齐独立域名、SEO、RSS、评论与搜索等长期运营能力。`,
   detail:`它基于 Next.js 和 Notion API 构建，无需自建服务器即可在 Vercel 等平台部署。`,
   topic:'独立站与内容发布'
  }
 }

 // 4. Static blog / site framework (e.g. Hexo)
 if(/\bblog(?:ging)?\s+framework\b|\bstatic\s+site\s+generator\b/i.test(corpus)){
  const powered=(corpus.match(/powered\s+by\s+([A-Za-z][\w.]*\w)/i)?.[1]||language||'').replace(/\.+$/,'')
  const md=/\bMarkdown\b/i.test(full)
  const themes=/\bthemes?\b/i.test(full),plugins=/\bplugins?\b/i.test(full)
  const oneCmdDeploy=/one-command\s+deploy/i.test(full)
  return {
   headline:`${name}：${powered?`基于 ${powered} 的`:''}静态博客与网站生成框架`,
   altHeadlines:[
    `${name}：用 Markdown 写作并快速生成静态博客站点`,
    `把本地文章编译成可一键部署的静态网站：${name}`
   ],
   summary:`${md?'支持用 Markdown 撰写文章，':''}可在几秒内将文稿渲染成完整的静态网页，直接托管到各类静态站点服务。`,
   detail:[
    powered?`基于 ${powered} 运行`:'',
    themes&&plugins?'提供丰富的主题与插件生态来扩展版式、搜索和部署流程':(themes?'支持切换多种站点主题':'')
   ].filter(Boolean).join('，')+'。',
   zhBullets:[
    /GitHub\s+Flavored\s+Markdown/i.test(full)&&'兼容 GitHub Flavored Markdown 语法与常用扩展插件',
    oneCmdDeploy&&'支持通过一条命令将生成的静态页面发布到 GitHub Pages 等托管平台'
   ].filter(Boolean),
   topic:'静态博客框架'
  }
 }

 // 5. Self-hosted application / server homepage & dashboard
 if(/\b(?:application|service|server)\s+dashboard\b|\bmodern.*homepage\b.*docker/i.test(full)){
  const integrations=full.match(/\b(\d+\+?)\s+(?:service\s+)?integrations?\b/i)?.[1]
  const docker=/\bdocker\b/i.test(full)
  const yaml=/\bYAML\b/i.test(full)
  return {
   headline:`${name}：自托管的服务导航与容器状态聚合面板`,
   altHeadlines:[
    `${name}：把自建服务入口、运行状态与书签收进同一个起始页`,
    `面向家庭实验室与自建服务器的聚合导航面板：${name}`
   ],
   summary:`把分散在各端口的自建应用、常用书签与系统资源状态集中在一张面板里展示${integrations?`，内置 ${integrations} 种第三方服务状态集成`:''}。`,
   detail:[
    docker?'支持直接对接 Docker 容器标签自动发现服务':'',
    yaml?'日常通过 YAML 文件即可配置分组与状态小组件':'提供多类服务状态与系统监控小组件'
   ].filter(Boolean).join('，')+'。',
   topic:'自建服务导航面板'
  }
 }

 // 6. PDF manipulation / toolkit
 if(/\bPDF\b.{0,40}\b(?:operations?|manipulation|toolkit|application|merge|split|convert)\b|\boperations\s+on\s+PDF\s+files\b/i.test(full)){
  const local=/locally\s+hosted|self-hosted|docker/i.test(full)
  const ops=[
   /merge|split/i.test(full)&&'合并拆分',
   /convert/i.test(full)&&'格式互转',
   /\bOCR\b/i.test(full)&&'OCR 文字识别',
   /compress/i.test(full)&&'压缩',
   /watermark|sign|redact/i.test(full)&&'水印与签名脱敏'
  ].filter(Boolean)
  const stacks=detectStack(corpus,full,language,name).filter(s=>!/^Docker$/i.test(s))
  return {
   headline:`${name}：${local?'可本地私有部署的':'开源'}全功能 PDF 处理工具箱`,
   altHeadlines:[
    `${name}：在浏览器里完成 PDF ${ops.slice(0,3).join('、')||'编辑与转换'}，文件不必上传第三方`,
    `自托管的一站式 PDF 拆分、转换与处理服务：${name}`
   ],
   summary:`提供网页端图形界面和接口来处理各类 PDF 文档需求${ops.length?`，覆盖${ops.join('、')}等常用操作`:''}，文件留在本地或自有服务器处理，兼顾隐私安全。`,
   detail:[
    /docker/i.test(full)?'支持通过 Docker 快速部署到内网或个人电脑':'',
    stacks.length?`结合 ${stacks.join(' + ')} 构建`:'',
    /batch|api|pipelines/i.test(full)?'也可配合批量流水线或 API 自动化调用':''
   ].filter(Boolean).join('，')+'。',
   topic:'PDF 处理工具'
  }
 }

 // 7. Terminal UI for Docker
 if(/terminal\s+UI\s+for\s+(?:both\s+)?docker|lazier\s+way\s+to\s+manage\s+everything\s+docker/i.test(full)){
  return {
   headline:`${name}：在终端里可视化管理 Docker 容器与 Compose 服务的交互界面`,
   altHeadlines:[
    `${name}：不用反复敲冗长 docker 命令的终端容器管理面板`,
    `一眼看清容器状态、日志与资源占用：终端工具 ${name}`
   ],
   summary:`把容器启停、实时日志流、镜像清理和资源占用图表收进同一个终端窗口里，用键盘快捷键或鼠标点击就能操作 Docker 与 docker-compose。`,
   detail:`用 ${language||'Go'} 编写，省去频繁拼接多条命令查容器 ID 和翻看日志的麻烦。`,
   topic:'Docker 终端管理'
  }
 }

 // 8. Terminal file manager
 if(/terminal\s+file\s+manager/i.test(corpus)){
  const asyncIo=/async\s+I\/O/i.test(full)
  return {
   headline:`${name}：基于${language?' '+language+' 与':''}${asyncIo?'异步 I/O 的':'高性能'}终端文件管理器`,
   altHeadlines:[
    `${name}：在命令行里实现多标签浏览、文件预览与批量操作`,
    `流畅不卡顿的终端文件管理工具：${name}`
   ],
   summary:`在终端内提供高效的文件目录浏览、预览与批量管理体验${asyncIo?'，底层采用非阻塞异步 I/O，打开大目录依然保持流畅响应':''}。`,
   detail:/heavy\s+development|breaking\s+changes/i.test(full)?'项目目前迭代较快，升级版本时建议留意配置项变动。':'',
   topic:'终端文件管理'
  }
 }

 // 9. Self-hosted photo & video backup
 if(/self-hosted\s+photo\s+and\s+video/i.test(corpus)){
  const backupWarn=warnings.find(w=>/3-2-1\s+backup/i.test(w))
  return {
   headline:`${name}：自托管的照片与视频自动备份与相册管理系统`,
   altHeadlines:[
    `${name}：在自有服务器上搭建手机相册自动备份与检索服务`,
    `把家庭照片和视频留在自己硬盘里的私有云相册：${name}`
   ],
   summary:`支持将手机和电脑上的照片、视频自动备份到自建服务器，提供时间线浏览、多端访问与相册整理能力。`,
   detail:`结合 ${detectStack(corpus,full,language,name).join('、')||'现代 Web 与移动端技术'} 构建${backupWarn?'；存储珍贵照片时仍建议遵循 3-2-1 异地多副本备份原则':''}。`,
   topic:'自建相册管理'
  }
 }

 // 10. Python linter & formatter
 if(/Python\s+linter(?:\s+and\s+code\s+formatter)?/i.test(corpus)){
  return {
   headline:`${name}：用 ${language||'Rust'} 编写的高速 Python 代码检查与格式化工具`,
   altHeadlines:[
    `${name}：把多套 Python 静态检查与代码排版合进同一个命令行工具`,
    `大幅缩短 Python 项目 Lint 与格式化耗时的工具：${name}`
   ],
   summary:`单个工具即可替代 Flake8、Black、isort 等多个分散插件，既做静态规则检查又管代码格式化，在大中型 Python 仓库中响应迅速。`,
   detail:`可挂进 pre-commit 提交钩子或直接安装编辑器扩展实时提示问题。`,
   topic:'Python 代码检查'
  }
 }

 // 11. Composable UI components
 if(/components?.{0,50}build\s+your\s+own\s+component\s+library|copy\s+and\s+paste\s+into\s+your\s+apps/i.test(full)){
  return {
   headline:`${name}：源码直接拷进项目的可定制无障碍 UI 组件集`,
   altHeadlines:[
    `${name}：不把样式锁死在黑盒依赖里，按需取用并搭建自己的组件库`,
    `带合理默认样式又方便深度改源码的前端组件方案：${name}`
   ],
   summary:`不同于传统封装固定的 npm 组件包，它把无障碍组件源码直接放进你的工程目录，样式和交互细节可按业务需要直接修改。`,
   detail:`基于 ${detectStack(corpus,full,language,name).join(' + ')||'TypeScript'} 构建，适合作为团队自建设计系统与组件库的起点。`,
   topic:'可定制 UI 组件'
  }
 }

 // 12. API development / client (Hoppscotch-style full web/CLI/WS ecosystem)
 if(/API\s+development\s+ecosystem/i.test(full)){
  return {
   headline:`${name}：轻量开源的 API 接口调试与协作测试平台`,
   altHeadlines:[
    `${name}：打开网页或客户端就能发请求调接口，可自托管替代 Postman`,
    `支持离线、私有部署与团队协作的开源 API 调试工具：${name}`
   ],
   summary:`覆盖 Web、桌面端与 CLI，无需繁重初始化就能调试 HTTP、REST、GraphQL、WebSocket 等接口请求，支持云端使用或内网私有化部署。`,
   detail:`基于 ${detectStack(corpus,full,language,name).join(' + ')||'TypeScript'} 开发，兼顾个人轻量试接口与团队共享接口集合。`,
   topic:'API 调试与测试'
  }
 }

 // 13. Agentic workflow / LLM app platform
 if(/Agentic\s+workflows?.{0,40}RAG\s+pipelines|LLM\s+app\s+development\s+platform/i.test(full)){
  return {
   headline:`${name}：集 Agent 工作流编排与 RAG 检索于一体的开源 AI 应用开发平台`,
   altHeadlines:[
    `${name}：在可视化工作区里搭建、调试并私有部署大模型应用`,
    `从原型验证到生产部署的开源 AI Agent 与知识库平台：${name}`
   ],
   summary:`在统一工作区里串联大模型调用、RAG 知识库管线与外部工具，支持云端、VPC 或完全自托管部署，省去从原型到上线重复搭底座的成本。`,
   detail:`围绕 ${language||'Python / TypeScript'} 构建，方便接入主流模型与外部工具链。`,
   topic:'AI 应用与工作流'
  }
 }

 // 14. High-performance code editor
 if(/high-performance,\s*multiplayer\s+code\s+editor|code\s+editor\s+from\s+the\s+creators/i.test(full)){
  return {
   headline:`${name}：用 ${language||'Rust'} 从底层打造的低延迟多人协作代码编辑器`,
   altHeadlines:[
    `${name}：追求启动与输入响应速度的原生代码编辑器`,
    `兼顾高速编辑体验与实时协作的开源编辑器：${name}`
   ],
   summary:`专注编辑器的启动速度与按键响应延迟，原生内置多人实时协作与语法树级代码导航，打开大工程依然轻快跟手。`,
   detail:`基于 ${language||'Rust'} 编写，适合看重键盘输入流畅度与轻量原生体验的开发者。`,
   topic:'代码编辑器'
  }
 }

 // 15. Audio / video downloader (CLI or self-hosted Web UI)
 if(/audio\/video\s+downloader|video\s+downloader/i.test(full)){
  const cli=/command[- ]line|\bCLI\b/i.test(corpus)
  const webUI=/\bweb\s*ui\b|\bweb\s+interface\b|\bself-hosted\b/i.test(corpus)
  const sites=/thousands\s+of\s+sites/i.test(full)
  if(webUI&&!cli){
   return {
    headline:`${name}：支持自托管的网页端在线音视频下载工具`,
    altHeadlines:[
     `${name}：在浏览器粘贴链接即可把视频下载到自有服务器`,
     `基于 yt-dlp 封装的开源自建音视频下载 Web 界面：${name}`
    ],
    summary:`部署到自有服务器或 NAS 后，在浏览器里粘贴 YouTube 等常见视频网站链接即可直接解析并下载音视频文件到本地目录。`,
    detail:`采用 Web 界面封装常见下载参数${language?`，后端基于 ${language} 构建`:''}，省去每次手敲下载命令的步骤。`,
    topic:'音视频下载'
   }
  }
  return {
   headline:`${name}：${sites?'支持上千个站点的':''}${cli?'命令行':'开源'}音视频下载工具`,
   altHeadlines:[
    `${name}：在终端按格式、画质与字幕批量下载在线音视频`,
    `支持多站点解析与格式筛选的音视频下载工具：${name}`
   ],
   summary:`通过命令行直接解析并下载${sites?'上千个网站的':''}在线音视频资源，支持自由选择清晰度、音频轨道、字幕与输出封装格式。`,
   detail:`基于 ${language||'Python'} 维护，适合脚本批处理、播放列表归档与离线素材整理。`,
   topic:'音视频下载'
  }
 }

 // 16. Local-network cross-device file transfer
 if(/share\s+files.{0,40}local\s+network|alternative\s+to\s+AirDrop/i.test(full)){
  return {
   headline:`${name}：无需互联网即可在局域网跨设备互传文件与文本的开源工具`,
   altHeadlines:[
    `${name}：跨 Windows、macOS、Linux、Android 与 iOS 的局域网传输方案`,
    `不经第三方云端中转的跨平台局域网文件互传应用：${name}`
   ],
   summary:`同一局域网下的手机与电脑无需登录账号或经过外网服务器，就能点对点加密直传文件、照片和剪贴板文本，可作为跨平台版 AirDrop 使用。`,
   detail:`客户端基于 ${detectStack(corpus,full,language,name).join(' + ')||'Flutter'} 构建，覆盖主流桌面与移动系统。`,
   topic:'局域网文件传输'
  }
 }

 // 17. Linux server / container web panel
 if(/Linux\s+server\s+management\s+panel|server\s+control\s+panel/i.test(full)){
  return {
   headline:`${name}：通过 Web 图形界面管理 Linux 服务器、容器与站点的运维面板`,
   altHeadlines:[
    `${name}：集成主机监控、容器编排、建站与防火墙管理的开源服务器面板`,
    `降低 Linux 主机日常部署与维护门槛的开源运维面板：${name}`
   ],
   summary:`提供直观的网页后台来集中管理 Linux 主机状态、Docker 容器、网站反向代理、数据库、SSL 证书与定时备份任务。`,
   detail:`后端基于 ${language||'Go'} 构建，部署轻量，适合个人服务器与中小团队日常运维。`,
   topic:'服务器运维面板'
  }
 }

 // 18. Webpage-to-desktop packager
 if(/(?:webpage|website|web\s+app)\s+into\s+a\s+(?:lightweight\s+)?desktop\s+app/i.test(full)){
  return {
   headline:`${name}：用 ${language||'Rust'} 把常用网页打包成轻量跨平台桌面应用的工具`,
   altHeadlines:[
    `${name}：告别臃肿安装包，将 Web 站点封装为独立桌面窗口`,
    `支持快捷键定制与原生窗口体验的网页转桌面应用工具：${name}`
   ],
   summary:`无需携带完整的浏览器内核安装包，即可把任意网页应用封装成体积小巧、启动迅速的 macOS、Windows 或 Linux 独立桌面程序。`,
   detail:`底层基于 ${detectStack(corpus,full,language,name).join(' + ')||'Rust'} 实现，适合把高频使用的在线工具固定为独立桌面窗口。`,
   topic:'桌面应用封装'
  }
 }

 // 19. Data exploration & publishing
 if(/exploring\s+and\s+publishing\s+data/i.test(full)){
  return {
   headline:`${name}：将结构化数据与 SQLite 数据库转换为可交互浏览、查询并发布的 Web 界面`,
   altHeadlines:[
    `${name}：在浏览器里筛选、分析并对外提供只读 JSON API 的数据探索工具`,
    `面向数据集检索、可视化切片与在线发布的开源工具：${name}`
   ],
   summary:`针对任意规模的表格式数据或 SQLite 文件自动生成网页端筛选界面与只读查询 API，方便团队检索分析或将数据集公开上线。`,
   detail:`基于 ${language||'Python'} 开发，可通过插件扩展全文检索、地图展示与容器部署。`,
   topic:'数据浏览与发布'
  }
 }

 // 20. Launch kit / repo release post generator
 if(/GitHub\s+repository\s+into\s+editable\s+launch\s+posts/i.test(full)){
  return {
   headline:`${name}：把公开 GitHub 仓库转换成多平台发布文案、分享封面与代码结构图的工具`,
   altHeadlines:[
    `${name}：粘贴仓库链接即可生成多渠道开源宣发草稿与 1200×630 封面图`,
    `在浏览器端读取仓库简介并生成可编辑发布物料的静态工具：${name}`
   ],
   summary:`输入公开的 GitHub 仓库地址，即可提取项目信息并生成适配不同社区语境的可编辑发布初稿、分享封面图与目录结构概览。`,
   detail:`纯前端构建且不执行目标仓库代码，所有文案与封面标题均可在页面内实时微调并打包下载。`,
   topic:'开源发布物料生成'
  }
 }

 // 21. CLI HTTP client
 if(/human-friendly\s+HTTP\s+client|command[- ]line\s+HTTP\s+client/i.test(full)){
  return {
   headline:`${name}：语法直观、自带格式化高亮输出的命令行 HTTP 接口调试客户端`,
   altHeadlines:[
    `${name}：在终端用简洁命令发送 JSON 请求并查看高亮响应头与正文`,
    `面向 API 开发与接口联调的终端 HTTP 请求工具：${name}`
   ],
   summary:`在命令行中用简洁直观的参数语法发送 HTTP 与 REST 接口请求，默认对 JSON 参数序列化并对返回的响应内容做语法高亮排版。`,
   detail:`基于 ${language||'Python'} 编写，省去手拼冗长请求头参数与管道格式化输出的步骤。`,
   topic:'命令行 HTTP 调试'
  }
 }

 // 22. Minimal GPT training / finetuning
 if(/training\/finetuning\s+.*GPTs?/i.test(full)){
  return {
   headline:`${name}：代码结构精简、用于从零训练或微调中等规模 GPT 语言模型的参考实现`,
   altHeadlines:[
    `${name}：几百行可读 Python 代码跑通 GPT 模型预训练、微调与文本采样`,
    `不依赖繁重框架封装的轻量 GPT 训练与微调代码库：${name}`
   ],
   summary:`用两个核心 Python 文件清晰实现 GPT 模型定义与训练循环，既支持基于预训练权重做领域微调，也能在单机或多卡上从头训练语言模型。`,
   detail:`基于 PyTorch 构建，代码可读性高，方便直接阅读并按研究需求修改底层模型与训练细节。`,
   topic:'GPT 训练与微调'
  }
 }

 // 23. URL-friendly string slugifier
 if(/\bslugify\s+a\s+string\b|URL-friendly\s+slug/i.test(full)){
  return {
   headline:`${name}：将文章标题或任意字符串转换为规范 URL 路径别名（slug）的工具库`,
   altHeadlines:[
    `${name}：自动处理空格、标点与多语种字符转写，生成可读的 URL 别名`,
    `轻量好接入的 JavaScript 字符串转 URL Slug 工具：${name}`
   ],
   summary:`把包含空格、大小写、特殊符号或多语言字符的标题字符串清洗转换为干净、可读、适合用在网址路径与文件名里的 slug 标识。`,
   detail:`基于 ${language||'JavaScript'} 编写，支持自定义分隔符、大小写保留与自定义字符替换规则。`,
   topic:'URL 字符串处理'
  }
 }

 // 24. Multi-model AI desktop workstation / client (e.g. Cherry Studio, Chatbox)
 if(/AI\s+work(?:space|station)\s+for\s+(?:Windows|models)|Chat\s+with\s+multiple\s+models/i.test(full)){
  const kb=/knowledge\s+bases?/i.test(full)
  const agents=/agents?/i.test(full)
  return {
   headline:`${name}：支持多模型对话${agents?'、智能体':''}${kb?'与本地知识库':''}的跨平台 AI 桌面客户端`,
   altHeadlines:[
    `${name}：在桌面端统一接入主流云端与本地大模型的 AI 工作台`,
    `覆盖 Windows、macOS 与 Linux 的多模型 AI 客户端：${name}`
   ],
   summary:`在同一个桌面应用里统一接入与切换多种大模型服务，集成多模型对话${agents?'、Agent 助手':''}${kb?'、知识库检索':''}与日常自动化工作流。`,
   detail:`基于 ${detectStack(corpus,full,language,name).join(' + ')||'TypeScript'} 开发，支持跨平台桌面环境开箱即用。`,
   topic:'多模型 AI 桌面客户端'
  }
 }

 // 25. File / Office document-to-Markdown converter (e.g. MarkItDown)
 if(/converting\s+files\s+and\s+office\s+documents\s+to\s+Markdown|convert.+documents\s+to\s+Markdown/i.test(corpus)){
  const formats=['PDF','Word','Excel','PowerPoint','HTML','ZIP'].filter(f=>new RegExp('\\b'+f+'\\b','i').test(full))
  return {
   headline:`${name}：将 ${formats.slice(0,3).join('、')||'Office 文档与 PDF'} 等各类文件批量转换为 Markdown 的工具`,
   altHeadlines:[
    `${name}：保留标题、列表与表格结构，把多格式办公文档转为干净 Markdown`,
    `面向文档预处理与归档的 ${language||'Python'} 文件转 Markdown 工具：${name}`
   ],
   summary:`支持把 ${formats.join('、')||'PDF、Word、Excel、PPT 等常见办公文件'} 直接提取并转换为结构清晰的 Markdown 文本，方便后续检索、归档或交由大模型处理。`,
   detail:`基于 ${language||'Python'} 构建，既可通过命令行直接转换单个文件，也能作为库集成进文档处理流水线。`,
   topic:'文档转 Markdown'
  }
 }

 // 26. 2D / 3D game engine (e.g. Godot)
 if(/\b(?:2D\s+and\s+3D\s+)?game\s+engine\b/i.test(corpus)){
  const twoThree=/2D\s+and\s+3D/i.test(corpus)
  return {
   headline:`${name}：开源跨平台的${twoThree?' 2D 与 3D ':''}游戏引擎`,
   altHeadlines:[
    `${name}：内置场景编辑器、物理与渲染管线的开源游戏开发引擎`,
    `支持多端导出与独立发行的跨平台游戏引擎：${name}`
   ],
   summary:`提供完整的${twoThree?' 2D 与 3D ':''}游戏开发编辑器、节点化场景系统与多平台导出能力，可用于开发桌面、移动端、主机与网页游戏。`,
   detail:`核心引擎采用 ${language||'C++'} 编写，体积轻量且无商业分成限制。`,
   topic:'开源游戏引擎'
  }
 }

 // 27. Automatic-HTTPS web server & reverse proxy (e.g. Caddy)
 if(/web\s+server\s+with\s+automatic\s+HTTPS|HTTP\/1-2-3\s+web\s+server/i.test(corpus)){
  return {
   headline:`${name}：默认自动签发与续期 HTTPS 证书的跨平台 Web 服务器与反向代理`,
   altHeadlines:[
    `${name}：支持 HTTP/1-2-3、配置简洁的 Go 语言 Web 服务器`,
    `省去手动维护 TLS 证书配置的高扩展性反向代理服务：${name}`
   ],
   summary:`开箱默认启用 HTTPS 并自动完成 TLS 证书申请与续期，同时支持 HTTP/1.1、HTTP/2 与 HTTP/3 静态站点托管及反向代理转发。`,
   detail:`采用 ${language||'Go'} 编写，打包为无外部运行时依赖的单一可执行文件，适合快速部署站点与网关。`,
   topic:'Web 服务器与反向代理'
  }
 }

 // 28. Continuous cross-device file synchronization (e.g. Syncthing)
 if(/continuous\s+file\s+synchronization/i.test(corpus)){
  return {
   headline:`${name}：不经第三方云盘中转的开源跨设备点对点文件持续同步工具`,
   altHeadlines:[
    `${name}：在多台电脑、NAS 与移动设备之间加密实时同步文件夹`,
    `数据只保存在自有设备上的持续文件同步方案：${name}`
   ],
   summary:`在两台或多台设备之间直接建立加密连接并实时同步指定目录，无需把私人文件上传到第三方中心化网盘服务器。`,
   detail:`底层采用 ${language||'Go'} 编写，自带网页端管理界面，支持跨操作系统与局域网/公网自动发现。`,
   topic:'跨设备文件同步'
  }
 }

 // 29. Single-file / realtime backend (e.g. PocketBase)
 if(/realtime\s+backend\s+in\s+1\s+file/i.test(corpus)){
  return {
   headline:`${name}：单文件集成数据库、用户鉴权与管理后台的开源实时后端`,
   altHeadlines:[
    `${name}：一个可执行文件拉起嵌入式数据库、REST 接口与实时订阅服务`,
    `面向独立应用与中小型项目的轻量 Go 后端底座：${name}`
   ],
   summary:`单个可执行文件即内置嵌入式 SQLite 数据库、实时数据订阅、用户身份鉴权、文件存储与可视化管理后台，无需编排多套后端组件。`,
   detail:`基于 ${language||'Go'} 构建，既可直接独立运行提供 API，也能作为 Go 框架按业务需求扩展自定义代码。`,
   topic:'轻量后端服务'
  }
 }

 // 30. Self-hosted note-taking / memo app (e.g. Memos)
 if(/self-hosted\s+note-taking\s+app/i.test(corpus)){
  return {
   headline:`${name}：轻量自托管的个人闪念笔记与时间线记录服务`,
   altHeadlines:[
    `${name}：数据留在自有服务器上的开源 Markdown 笔记与知识卡片应用`,
    `支持私有记录与按需公开分享的自建轻量笔记系统：${name}`
   ],
   summary:`部署在自有服务器上，以轻量时间线形式随时记录日常想法、代码片段与待办笔记，所有数据完全自主掌控，支持私密保存或按条分享。`,
   detail:`后端基于 ${language||'Go'} 构建，支持 Markdown 书写与容器化快速部署，资源占用低。`,
   topic:'自托管笔记'
  }
 }

 // 31. Cross-platform tiny native binary framework (e.g. Tauri)
 if(/framework\s+for\s+building\s+tiny,\s*blazingly\s*fast\s*binaries/i.test(corpus)){
  return {
   headline:`${name}：用 Web 前端技术与 Rust 构建轻量跨平台桌面与移动应用的框架`,
   altHeadlines:[
    `${name}：复用系统原生 WebView，打包出小体积、低内存占用的跨平台客户端`,
    `面向 Windows、macOS、Linux 与移动端的轻量应用开发框架：${name}`
   ],
   summary:`允许开发者使用熟悉的前端技术编写界面、搭配 Rust 处理底层系统能力，构建出安装包小巧、内存占用低的跨平台原生应用。`,
   detail:`底层核心由 Rust 驱动，无需像传统方案那样随安装包捆绑整套浏览器内核。`,
   topic:'跨平台应用框架'
  }
 }

 // 32. Full-text / semantic / hybrid search engine (e.g. Meilisearch)
 if(/search\s+engine\s+for\s+fast,\s*relevant\s+full-text,\s*semantic,\s*and\s*hybrid\s*search|lightning-fast\s+search\s+engine/i.test(full)){
  return {
   headline:`${name}：支持全文检索、语义检索与混合搜索的开源低延迟搜索引擎`,
   altHeadlines:[
    `${name}：为网站与应用快速接入即输即搜与容错全文检索能力`,
    `开箱即用、可自托管的全文与向量混合检索引擎：${name}`
   ],
   summary:`面向应用与网站场景提供毫秒级响应的全文搜索、向量语义搜索与混合检索接口，内置拼写容错、筛选排序与自定义相关性规则。`,
   detail:`支持通过 REST API 快速接入各类前后端工程，既可基于 MIT 协议完全自托管部署，也便于在容器环境中水平扩展。`,
   topic:'检索引擎'
  }
 }

 // 33. Video recording & live streaming software (e.g. OBS Studio)
 if(/capturing,\s*compositing,\s*encoding,\s*recording,\s*and\s*streaming\s*video/i.test(full)){
  return {
   headline:`${name}：开源跨平台的屏幕采集、音视频录制与直播推流软件`,
   altHeadlines:[
    `${name}：支持多画面场景编排、实时混音与硬件编码的录屏直播工具`,
    `面向教程录制与多平台直播推流的开源音视频工作站：${name}`
   ],
   summary:`提供高帧率的屏幕窗口采集、摄像头与多音轨实时合成、编码录制以及多协议直播推流能力，覆盖 Windows、macOS 与 Linux。`,
   detail:`支持灵活的场景切换、滤镜处理与插件扩展，采用 GPLv2+ 协议开源且无水印或时长限制。`,
   topic:'视频录制与直播推流'
  }
 }

 // 34. RSS network / route generator (e.g. RSSHub)
 if(/Everything\s+is\s+RSSible|world['’]s\s+largest\s+RSS\s+network/i.test(full)){
  return {
   headline:`${name}：为各类网站、社交媒体与动态内容生成标准 RSS 订阅源的开源服务`,
   altHeadlines:[
    `${name}：把原本不提供 RSS 的网页与平台更新转化为统一可订阅源`,
    `支持自建实例与丰富社区路由规则的 RSS 聚合生成工具：${name}`
   ],
   summary:`通过社区维护的海量路由适配器，为原本未提供订阅接口的网站、技术社区、音视频与社交平台生成标准化的 RSS 订阅源。`,
   detail:`基于 ${language||'TypeScript'}（Node.js）构建，支持使用 Docker 自托管私人实例并配合任意 RSS 阅读器聚合阅读。`,
   topic:'RSS 订阅源生成'
  }
 }

 return null
}

export function naturalReleaseSentence(release,zh,withUrl=false){
 if(!release)return ''
 const age=Date.parse(release.fetchedAt)-Date.parse(release.publishedAt)
 if(!(age>=0&&age<=120*86400000))return ''
 const raw=(zh?release.zh:release.en)
  .replace(/^发布说明原文：|^版本更新说明：|^From the release notes:\s*/,'')
  .replace(/^[“"]|[”".。]+$/g,'')
  .trim()
 if(!raw)return ''

 let sentence=''
 if(zh){
  sentence=weaveReleaseClause(release.tag,raw,'',1)
  if(!sentence)return ''
 }else{
  sentence=`Recently, ${release.tag} ${/^(?:Added|Fixed|Improved|Updated|Removed)/i.test(raw)?raw[0].toLowerCase()+raw.slice(1):'landed a notable update: '+raw}.`
 }
 return withUrl?`${sentence}\n${release.url}`:sentence
}

function detectFormNoun(primaryDef,allText,zh=true){
 const src=primaryDef||allText
 if(/\bremote\s+desktop\b/i.test(src))return zh?'远程桌面软件':'remote desktop app'
 if(/\b(?:git\s+hosting|self-hosted\s+git|git\s+service|all-in-one\s+software\s+development\s+service)\b/i.test(src))return zh?'自托管 Git 与研发协作平台':'self-hosted Git service'
 if(/\b(?:design\s+platform|design\s+tool|prototyping)\b/i.test(src))return zh?'开源设计与原型协作平台':'design platform'
 if(/\b(?:scheduling\s+infrastructure|scheduling\s+platform)\b/i.test(src))return zh?'日程预约与排期平台':'scheduling platform'
 if(/\b(?:web\s+(?:and\s+product\s+)?analytics|product\s+analytics)\b/i.test(src))return zh?'网站与产品数据分析平台':'web analytics platform'
 if(/\bPaaS\b|\bdeploy(?:ing)?\s+(?:static\s+sites|applications|full-stack|services)\b/i.test(src))return zh?'自托管应用部署平台（PaaS）':'self-hosting PaaS platform'
 if(/\b(?:postgres\s+development\s+platform|BaaS|backend[- ]as[- ]a[- ]service)\b/i.test(src))return zh?'开源后端开发平台（BaaS）':'backend development platform'
 if(/\b(?:shell\s+history)\b/i.test(src))return zh?'终端历史记录同步与检索工具':'shell history tool'
 if(/\b(?:business\s+intelligence|embedded\s+analytics|\bBI\b\s+(?:and|tool|platform))\b/i.test(src))return zh?'BI 数据分析与可视化平台':'BI & analytics platform'
 if(/\b(?:document\s+management|scan,\s*index\s+and\s+archive)\b/i.test(src))return zh?'文档管理与归档系统':'document management system'
 if(/\b(?:file\s+manag(?:er|ing)\s+interface|web\s+file\s+manager)\b/i.test(src))return zh?'Web 文件管理工具':'web file manager'
 if(/\b(?:no-code\s+platform)\b/i.test(src))return zh?'无代码数据库与应用平台':'no-code platform'
 if(/\b(?:diagram\s+editor|entity[- ]relationship|ERD\b|flowchart\s+editor|database\s+diagram)\b/i.test(src))return zh?'数据库图表与 SQL 编辑器':'diagram editor'
 if(/\b(?:personal\s+finance|budget(?:ing)?\s+(?:app|tool|software))\b/i.test(src))return zh?'个人财务与预算管理软件':'personal finance app'
 if(/\b(?:media\s+server|RTSP|RTMP|WebRTC\s+server)\b/i.test(src))return zh?'流媒体服务器':'media server'
 if(/\b(?:workflow\s+automation|automation\s+platform)\b/i.test(src))return zh?'自动化工作流平台':'workflow automation platform'
 if(/\b(?:bootable\s+USB|USB\s+drive)\b/i.test(src))return zh?'启动盘制作工具':'bootable USB tool'
 if(/\b(?:online\s+tools?\s+for\s+developers|developer\s+tools?|dev\s*tools?)\b/i.test(src))return zh?'开发者工具箱':'developer toolkit'
 if(/\b(?:password\s+manager|bitwarden\s+compatible\s+server)\b/i.test(src))return zh?'密码管理服务':'password manager server'
 if(/\b(?:bookmark\s+manager|read[- ]it[- ]later)\b/i.test(src))return zh?'书签与阅读管理工具':'bookmark manager'
 if(/\b(?:knowledge\s+base|wiki|collaborative\s+workspace)\b/i.test(src))return zh?'协作知识库与文档平台':'knowledge base'
 if(/\b(?:issue\s+tracker|project\s+management)\b/i.test(src))return zh?'项目管理工具':'project management tool'
 if(/\b(?:observability|monitoring|metrics|log\s+management)\b/i.test(src))return zh?'监控与可观测性工具':'monitoring tool'
 if(/\b(?:VPN|proxy|tunnel|mesh\s+network|reverse\s+proxy)\b/i.test(src))return zh?'网络代理与组网工具':'networking tool'
 if(/\b(?:web\s*ui|chat\s+(?:interface|app|client)|AI\s+interface)\b/i.test(src))return zh?'Web 交互界面':'web interface'
 if(/\b(?:CMS|content\s+management)\b/i.test(src))return zh?'内容管理系统':'CMS'
 if(/\b(?:identity\s+and\s+access\s+management|\bOIDC\b|\bOAuth\s*2\.0\s+provider\b)\b/i.test(src))return zh?'身份认证与访问管理平台':'identity & access platform'
 if(/\b(?:infrastructure\s+(?:safely|as\s+code)|codifies\s+APIs\s+into\s+declarative)\b/i.test(src))return zh?'基础设施即代码（IaC）工具':'infrastructure-as-code tool'
 if(/\b(?:terminal\s+emulator)\b/i.test(src))return zh?'跨平台终端模拟器':'terminal emulator'
 if(/\b(?:messaging\s+system|communications\s+system)\b/i.test(src))return zh?'高性能消息通信系统':'messaging system'
 if(/\b(?:Matrix\s+(?:web|collaboration)\s+client)\b/i.test(src))return zh?'Matrix 即时通讯客户端':'Matrix client'
 if(/\b(?:event\s+streaming\s+platform)\b/i.test(src))return zh?'分布式事件流平台':'event streaming platform'
 if(/\b(?:key-value\s+store)\b/i.test(src))return zh?'分布式键值存储系统':'key-value store'
 if(/\b(?:secrets\s+management)\b/i.test(src))return zh?'密钥与访问安全管理工具':'secrets management tool'
 if(/\b(?:SQL|database)\b.*\b(?:engine|client|GUI|management|server|system)\b|\b(?:analytical|key-value|distributed|in-memory|embedded|relational|vector|time-series|graph|document)\s+database\b|\bdatabase$/i.test(src))return zh?'数据库系统':'database'
 if(/\bgame\s+engine\b/i.test(src))return zh?'开源游戏引擎':'game engine'
 if(/\bsearch\s+engine\b/i.test(src))return zh?'开源搜索引擎':'search engine'
 if(/\b(?:GUI\s+client|desktop\s+client|desktop\s+app(?:lication)?|AI\s+workstation|AI\s+workspace)\b/i.test(src))return zh?'桌面客户端':'desktop app'
 if(/\b(?:web\s+app(?:lication)?)\b/i.test(src))return zh?'Web 应用':'web app'
 if(/\b(?:mobile\s+app(?:lication)?)\b/i.test(src))return zh?'移动应用':'mobile app'
 if(/\b(?:web\s+server)\b/i.test(src))return zh?'Web 服务器':'web server'
 if(/\b(?:CLI|command[- ]line|terminal\s+UI|TUI)\b/i.test(src))return zh?'命令行工具':'CLI tool'
 if(/\b(?:dashboard|panel|homepage)\b/i.test(src))return zh?'可视化管理面板':'dashboard'
 if(/\b(?:framework)\b/i.test(src))return zh?'开发框架':'framework'
 if(/\b(?:note-taking\s+app|notes?\s+app)\b/i.test(src))return zh?'自托管笔记应用':'note-taking app'
 if(/\b(?:font)\b/i.test(src))return zh?'开源字体':'open-source font'
 if(/\b(?:backend|server|daemon|broker)\b/i.test(src))return zh?'服务端程序':'server'
 if(/\b(?:editor|IDE)\b/i.test(src))return zh?'编辑器':'editor'
 if(/\b(?:newsletter|mailing\s+list|modern\s+publishing|memberships,\s*subscriptions)\b/i.test(src))return zh?'出版与邮件订阅平台':'publishing & newsletter platform'
 if(/\b(?:object\s+stor(?:e|age)|S3\s+compatible)\b/i.test(src))return zh?'高性能对象存储系统':'object storage system'
 if(/\b(?:home\s+automation)\b/i.test(src))return zh?'开源智能家居自动化平台':'home automation platform'
 if(/\b(?:library|SDK|toolkit|module)\b|\b(?:npm|python|go|rust|js)\s+package\b/i.test(src))return zh?'开源工具库':'library'
 return zh?'开源工具':'open-source tool'
}

function extractUniversalTraits(primaryText,allText){
 const altTo=primaryText.match(/\balternative\s+to\s+['"]?([A-Za-z][A-Za-z0-9.+-]{1,24}(?:\s*(?:\/|,|\band\b|\bor\b)\s*[A-Z][A-Za-z0-9.+-]{1,24})?)['"]?/i)
 const altPre=primaryText.match(/\b(?:open[- ]source|free|self-host(?:ed|able)|lightweight|leading|cookie-free)\s+(?:open[- ]source\s+)?([A-Z][A-Za-z0-9.+-]{1,20}(?:\s+[A-Z][A-Za-z0-9.+-]{2,20})?)\s+alternative\b/)
 const altRaw=(altTo?.[1]||altPre?.[1]||'').replace(/[,.;:'"]+$/,'').replace(/\s+(?:and|or)\s+/gi,' / ').trim()
 const alternativeTo=altRaw&&!/^(?:the|this|that|your|our|other|existing|traditional|native|standard|free|open|source|modern|simple|fast|better|great|popular)$/i.test(altRaw)?altRaw:''

 const traitRules=[
  [/\b(?:self-host(?:ed|ing|able)?|own\s+(?:server|rendezvous\/relay\s+server)|host\s+your\s+own)\b/i,'支持自托管部署'],
  [/\b(?:out\s+of\s+the\s+box|zero[- ]config(?:uration)?|no\s+configuration\s+required)\b/i,'开箱即用、无需繁琐配置'],
  [/\b(?:local[- ]first|works?\s+offline|offline[- ]first)\b/i,'支持本地优先与离线运行'],
  [/\b(?:full\s+control\s+of\s+your\s+data|without\s+losing\s+control\s+of\s+your\s+data|privacy[- ]first|privacy[- ]focused|end[- ]to[- ]end\s+encrypt(?:ed|ion))\b/i,'注重数据自主可控与隐私安全'],
  [/\b(?:cross[- ]platform)\b|(?:windows.{0,24}macos.{0,24}linux)/i,'支持跨平台运行'],
  [/\b(?:in\s+your\s+browser|browser[- ]based|web[- ]based|online\s+[\w\s]{0,20}editor)\b/i,'打开浏览器即可直接使用'],
  [/\b(?:no\s+sign[- ]?up|no\s+account|without\s+(?:an?\s+)?account)\b/i,'无需注册账号即可上手'],
  [/\b(?:docker(?:\s+compose)?)\b/i,'支持 Docker 容器部署'],
  [/\b(?:plugin(?:s|\s+system)|extensible|extensions?)\b/i,'支持插件扩展'],
  [/\b(?:REST\s+API|GraphQL|WebSocket|gRPC)\b/i,'提供标准接口便于集成']
 ]
 const traitsZh=[]
 for(const [re,label] of traitRules){
  if(re.test(primaryText)||re.test(allText)){
   if(!traitsZh.includes(label))traitsZh.push(label)
  }
  if(traitsZh.length>=4)break
 }
 return {alternativeTo,traitsZh}
}

function trimEnHeadline(name,raw,maxLen=78){
 const esc=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const spacedEsc=name.replace(/[-_]+/g,'[\\s_-]+')
 let clean=raw
  .replace(new RegExp('^(?:'+esc+'|'+spacedEsc+')\\s*(?:,?\\s*or\\s+[A-Za-z0-9\\s.-]{2,24},?\\s+)?(?:is\\s+(?:an?|the)\\s+|—\\s*|:\\s*|-\\s*)?','i'),'')
  .replace(/^(?:An?\s+)(?=[a-z])/i,'')
  .replace(/\s+:\s+/g,': ')
  .replace(/[.!]+$/,'')
  .trim()
 if(!clean)return name
 const titled=clean[0].toUpperCase()+clean.slice(1)
 const full=`${name} — ${titled}`
 if(Array.from(full).length<=maxLen)return full
 // First try dropping trailing parenthetical "(...)" if that makes it fit cleanly
 const noParen=titled.replace(/\s*\([^)]*\)\s*$/,'').replace(/[,;:\s]+$/,'').trim()
 if(noParen&&noParen!==titled){
  const cand=`${name} — ${noParen}`
  if(Array.from(cand).length>=24&&Array.from(cand).length<=maxLen)return cand
 }
 // Try splitting at a sentence boundary first (e.g. ". Combine...")
 const firstSent=titled.split(/\.\s+/)[0].replace(/[,;:\s.]+$/,'')
 if(firstSent&&firstSent!==titled){
  const cand=`${name} — ${firstSent}`
  if(Array.from(cand).length>=24&&Array.from(cand).length<=maxLen)return cand
 }
 const danglingAdj=/(?::\s+(?:an?|the)\s+\w+|(?:is|are)\s+(?:an?|the)\s+[\w-]+|[\w]+-(?:powered|driven|based|ready|grade|first|hosted|friendly|native)|(?:open[\s-]source|high[- ]performance|blazing[- ]fast|cookie-free|free|fast|simple|lightweight|modern|scalable|flexible|powerful|building|changing|creating|managing|documenting|testing))$/i
 // Prefer breaking cleanly at a natural clause boundary (avoiding incomplete ": an ..." or adjective-list tails)
 const parts=titled.split(/,\s+(?:as\s+an?\s+|with\s+|featuring\s+|built\s+|written\s+|powered\s+|and\s+|or\s+)|\s+[—–-]\s+|;\s+/)
 if(parts.length>1){
  const left=parts[0].replace(/[,;:\s]+$/,'')
  const leftWords=(left.match(/[A-Za-z0-9-]+/g)||[]).length
  if(leftWords>=4&&!danglingAdj.test(left)){
   const firstClause=`${name} — ${left}`
   if(Array.from(firstClause).length>=28&&Array.from(firstClause).length<=maxLen)return firstClause
  }
 }
 const subClause=titled.split(/,\s+/)[0].replace(/[,;:\s]+$/,'')
 const subWords=(subClause.match(/[A-Za-z0-9-]+/g)||[]).length
 if(subClause!==titled&&subWords>=4&&!danglingAdj.test(subClause)&&!subClause.includes('(')&&!/,\s+\w+ing$/.test(subClause)){
  const cand=`${name} — ${subClause}`
  if(Array.from(cand).length>=28&&Array.from(cand).length<=maxLen)return cand
 }
 let cut=Array.from(full).slice(0,maxLen-1).join('')
 // Never leave an unclosed "(" or trailing punctuation/preposition before "…"
 if(cut.lastIndexOf('(')>cut.lastIndexOf(')'))cut=cut.slice(0,cut.lastIndexOf('(')).trim()
 cut=cut.replace(/\s+\S*$/,'').replace(/\s+(?:for|to|with|and|or|of|in|on|at|as|the|a|an)$/i,'').replace(/[,;:.\/\s-]+$/,'')
 return cut+'…'
}

export function synthesizeGeneral(name,repo,profile,release,zh,note='',hints={}){
 const {cleanMeta,zhMeta,enMeta,subtitles,whatIs,features,warnings,commands,language,license}=profile
 const primaryText=[cleanMeta,...subtitles,...whatIs].join('\n')
 const allText=[primaryText,...features.slice(0,6)].join('\n')
 const stacks=detectStack(primaryText,allText,language,name)

 // 1. User manually supplied a custom 1-line positioning
 if(note){
  const cleanNote=note.replace(/[。.!?！？]+$/,'')
  const h=zh?`${name}：${cleanNote}`:`${name} — ${cleanNote}`
  return {
   headlines:zh?[h,`${name} · ${cleanNote}`,`了解 ${name}：${cleanNote}`]:[h,`${name}: ${cleanNote}`,`About ${name}`],
   summary:note,
   detail:stacks.length?(zh?`它基于 ${stacks.join(' + ')} 构建${license?`，采用 ${license} 协议开源`:''}。`:`Built with ${stacks.join(' + ')}${license?` under the ${license} license`:''}.`):'',
   bullets:features.slice(0,3).map(smoothBullet),
   caveat:warnings[0]||'',
   releaseText:naturalReleaseSentence(release,zh,false),
   topic:zh?'开源项目':'Open source'
  }
 }

 // 2. Chinese output
 if(zh){
  const zhWhatIs=[...(zhMeta?[zhMeta]:[]),...whatIs.filter(isChineseSentence)]
  const zhSubs=subtitles.filter(isChineseSentence).filter(s=>normId(s)!==normId(name)&&!/^[A-Za-z0-9\s._-]+\/\s*[\u4e00-\u9fff]+$/.test(s))
  const zhFeats=features.filter(isChineseSentence)

  // Also check if an English archetype matches cleanly when README is mixed/bilingual without clear zhWhatIs
  const arch=(!zhWhatIs.length&&!zhSubs.length)?summarizeEnglishToChinese(name,profile):null
  if(arch){
   const zhOnlyBullets=arch.zhBullets||zhFeats.slice(0,3).map(smoothBullet)
   return {
    headlines:[arch.headline,...arch.altHeadlines].slice(0,3),
    summary:arch.summary,
    detail:arch.detail||'',
    bullets:zhOnlyBullets,
    caveat:arch.caveat||warnings.find(isChineseSentence)||'',
    releaseText:naturalReleaseSentence(release,true,false),
    topic:arch.topic
   }
  }

  if(zhWhatIs.length||zhSubs.length||zhFeats.length>=2){
   const smoothedFeats=zhFeats.map(smoothBullet).filter(s=>s.length>=8)
   const actionSent=[...zhWhatIs,...zhSubs].find(s=>/负责把|发布为|发布成|转换成|渲染成|打包成|帮助你|让你可以|一键/.test(s))
   const identitySent=[...zhWhatIs,...zhSubs].find(s=>/是一个|是一款|是一套|是一份|有着.+风格/.test(s))
   const shortSub=zhSubs.find(s=>s.length>=6&&s.length<=38)

   const nameNorm=normId(name)
   const startsWithName=s=>normId(s.slice(0,name.length+5)).startsWith(nameNorm)
   const cleanLeadingName=s=>{
    const m=s.match(new RegExp('^'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[-_]+/g,'[\\s_-]+')+'\\s*(?:[—–:-]|\\s+)?','i'))
    return m?s.slice(m[0].length).replace(/^[：:—–\-\s]+/,'').trim():s
   }
   const prefixZhHead=s=>{
    const cleaned=s.replace(/\s+[：:]\s+/g,'：').replace(/[。！!]+$/,'').trim()
    if(startsWithName(cleaned)){
     const rest=cleanLeadingName(cleaned)
     return rest?`${name}：${rest}`:cleaned
    }
    return `${name}：${cleaned}`
   }

   let primaryHead=''
   if(actionSent){
    const twoClause=actionSent.match(/^(?:你继续|你可以)?([^，,。]{4,40})[，,]\s*(?:[\w.-]+\s*)?负责(把.+)$/)
    if(twoClause){
     let pre=twoClause[1].trim()
     if((pre.match(/、/g)||[]).length>=2)pre=pre.replace(/管理.+$/,'管理内容')
     if(!/^继续|^用|^在|^通过/.test(pre))pre='继续'+pre
     const post=twoClause[2].replace(/[。！!]+$/,'').replace('把这些内容','直接').replace('把它们','直接')
     primaryHead=`${name}：${pre}，${post}`
    }else{
     const ClauseMatch=actionSent.match(/负责(把.+)$/)
     if(ClauseMatch&&shortSub&&!ClauseMatch[1].includes(shortSub.slice(-2))){
      primaryHead=`${name}：${cleanLeadingName(shortSub)}，${ClauseMatch[1].replace(/[。！!]+$/,'').replace('这些内容','内容')}`
     }else{
      const concise=actionSent.replace(/^你继续|^你可以/,'继续').replace(new RegExp(name+'\\s*负责'),'直接').replace(/[。！!]+$/,'')
      primaryHead=prefixZhHead(concise)
     }
    }
   }else if(zhMeta){
    const cleanZhMeta=zhMeta.replace(/[。！!]+$/,'').replace(/^(?:一个|一款|一套)/,'')
    primaryHead=prefixZhHead(cleanZhMeta)
   }else if(shortSub){
    primaryHead=prefixZhHead(shortSub)
   }else if(zhWhatIs[0]||zhSubs[0]){
    const best=(zhWhatIs[0]||zhSubs[0]).replace(/[。！!]+$/,'')
    primaryHead=prefixZhHead(best)
   }else{
    // zhFeats-only repo (e.g. clash-verge-rev: English description + Chinese feature bullets)
    const form=detectFormNoun(enMeta||cleanMeta,allText,true)
    const coreFeat=smoothedFeats.find(f=>/内置|支持|管理|代理|界面/.test(f)&&!/^基于/.test(f))||smoothedFeats[0]||form
    primaryHead=stacks.length?`${name}：基于 ${stacks.join(' + ')} 的${hints?.topic&&hints.topic!=='开源项目'?hints.topic:form}`:`${name}：${coreFeat.slice(0,34)}`
   }
   if(Array.from(primaryHead).length>62){
    primaryHead=shortSub?prefixZhHead(shortSub):Array.from(primaryHead).slice(0,60).join('')+'…'
   }

   const altSub=zhSubs.find(s=>s!==shortSub&&s.length<=44)?.replace(/[。！!]+$/,'')
   const alt1=altSub?prefixZhHead(altSub):(shortSub&&!primaryHead.includes(cleanLeadingName(shortSub))?prefixZhHead(shortSub):`${name} · 功能定位与实现方式`)
   const alt2=identitySent?`${name}：${cleanLeadingName(identitySent).replace(/^(?:是一个|是一款|是一套|这是一款|这是一个|一款|一个)/,'').replace(/[。！!]+$/,'')}`:`了解 ${name} 的工作方式与适用场景`

   // First-post body: NEVER empty! Always provide concrete substance complementing headline.
   const sameAsHead=s=>{
    const stripped=cleanLeadingName(s).replace(/^(?:一个|一款|一套|这是一款|这是一个)/,'').replace(/[。！!]+$/,'')
    return primaryHead.includes(stripped.slice(0,10))
   }
   const unusedSubs=zhSubs.filter(s=>s.length>=14&&!sameAsHead(s))
   const scopeSub=unusedSubs[0]?.replace(/[。]+$/,'')
   const nextSub=unusedSubs[1]?.replace(/[。]+$/,'')
   const capFeat=smoothedFeats.find(s=>/支持独立域名|内置|支持|覆盖|补完|词库|无需|不用/.test(s)&&!sameAsHead(s)&&(!scopeSub||!scopeSub.includes(s.slice(0,8))))
   let summary=''
   if(scopeSub&&capFeat&&scopeSub.length+capFeat.length<=86){
    summary=`${scopeSub}，${capFeat}。`
   }else if(scopeSub&&scopeSub.length<24&&nextSub&&scopeSub.length+nextSub.length<=78){
    summary=`${scopeSub}。${nextSub}。`
   }else{
    const summaryCandidates=[
     scopeSub?scopeSub+'。':'',
     actionSent&&!primaryHead.includes(actionSent.slice(-14,-2))?actionSent:'',
     identitySent&&!sameAsHead(identitySent)?identitySent:'',
     capFeat?capFeat+'。':'',
     zhWhatIs.find(s=>!sameAsHead(s)&&!/^\d{4}\s*年/.test(s))||'',
     smoothedFeats.find(s=>!sameAsHead(s))||''
    ].filter(Boolean)
    summary=summaryCandidates[0]||''
   }
   // If summary is a single short feature bullet (< 22 chars), enrich with 1-2 more concise bullets so Post 1 is substantive
   if(summary&&summary.length<22&&smoothedFeats.length>=2){
    const extras=smoothedFeats.filter(f=>!sameAsHead(f)&&!summary.includes(f.slice(0,8))&&f.length<=36)
    const combined=[summary.replace(/[。！!]+$/,'')]
    for(const ex of extras){
     if(combined.join('，').length+ex.length>68)break
     combined.push(ex)
    }
    if(combined.length>1)summary=combined.join('，')+'。'
   }
   // If primaryHead consumed the ONLY Chinese sentence in the repo (e.g. qwerty-learner), synthesize a meaningful complement!
   if(!summary){
    const baseDesc=(zhMeta||shortSub||zhWhatIs[0]||'').replace(/[。！!]+$/,'')
    const sublines=subtitles.filter(s=>isChineseSentence(s)&&s!==shortSub)
    if(sublines[0]){
     summary=sublines[0]
    }else if(stacks.length){
     summary=`基于 ${stacks.join(' + ')} 构建${hints?.task?`，帮助用户${hints.task}`:(baseDesc?`，专注于${baseDesc.replace(/^为.+设计的/,'')}`:'')}${license?`，采用 ${license} 协议开源`:''}。`
    }else{
     summary=`${baseDesc||'提供开箱即用的开源实现'}${license?`，采用 ${license} 协议开源`:''}。`
    }
   }

   // Second-post / detail narrative: natural connected sentences
   const detailParts=[]
   const alreadyHasStack=/基于\s*[A-Za-z]/.test(summary)
   if(!alreadyHasStack){
    const featWithStack=smoothedFeats.find(f=>/^基于/.test(f))
    if(featWithStack){
     detailParts.push(featWithStack)
    }else if(identitySent&&identitySent!==summary&&/基于/.test(identitySent)){
     const stackInId=identitySent.match(/基于\s*([^的，,。]+)\s*的([^，,。]+)/)
     if(stackInId)detailParts.push(`它基于 ${stackInId[1].trim()} 构建`)
    }else if(stacks.length&&!/字体|font/i.test(primaryHead+summary)){
     detailParts.push(`它基于 ${stacks.join(' + ')} 构建`)
    }
   }
   const unusedFeats=smoothedFeats.filter(f=>!detailParts.includes(f)&&!summary.includes(f.slice(0,10))&&!primaryHead.includes(f.slice(0,10)))
   const unusedProse=[...zhWhatIs,...zhSubs]
    .map(s=>s.replace(/[。！!]+$/,'').trim())
    .filter(s=>s.length>=10&&s.length<=72&&!detailParts.includes(s)&&!summary.includes(s.slice(0,10))&&!primaryHead.includes(s.slice(0,10))&&!/^\d{4}\s*年/.test(s))
   const themeOrArch=unusedFeats.find(f=>/内置|提供|采用|主题|插件|实时|离线|补完|字重/.test(f))
   const deployOrUse=unusedFeats.find(f=>f!==themeOrArch&&/部署|上线|Docker|Vercel|命令行|导出|跨平台|简洁/.test(f))
   for(const f of [themeOrArch,deployOrUse,...unusedFeats,...unusedProse]){
    if(!f||detailParts.includes(f))continue
    if(detailParts.some(p=>p.length>=12&&f.length>=12&&p.replace(/\s*\([^)]+\)$/,'').slice(-10)===f.replace(/\s*\([^)]+\)$/,'').slice(-10)))continue
    let clause=f.replace(/^默认主题之外，还/,'')
    if(detailParts.some(p=>/支持/.test(p))&&/^支持/.test(clause)){
     clause='也可通过 '+clause.slice(2).replace(/^通过\s*/,'')
    }
    if(detailParts.join('，').length+clause.length>118)continue
    detailParts.push(clause)
   }
   if(!detailParts.length&&license&&!summary.includes(license)){
    detailParts.push(`采用 ${license} 协议开源`)
   }
   const detail=detailParts.length?detailParts.join('，').replace(/[；;，,]+，/g,'，').replace(/，，+/g,'，').replace(/[，,、；;]+$/,'')+'。':''

   const conciseTopic=(()=>{
    if(hints?.topic&&hints.topic!=='开源项目')return hints.topic
    if(shortSub){
     const headPart=cleanLeadingName(shortSub).split(/[，,。；;：:]/)[0].replace(/^(?:一款|一个|一套)/,'').trim()
     if(headPart.length>=3&&headPart.length<=12&&/[\u4e00-\u9fffA-Za-z]{2,}/.test(headPart))return headPart
    }
    return detectFormNoun(enMeta||cleanMeta,allText,true)
   })()

   return {
    headlines:[...new Set([primaryHead,alt1,alt2])].slice(0,3),
    summary:/[。！？.!?]$/.test(summary)?summary:summary+'。',
    detail,
    bullets:smoothedFeats.slice(0,4),
    caveat:warnings.find(isChineseSentence)||'',
    releaseText:naturalReleaseSentence(release,true,false),
    topic:conciseTopic
   }
  }

  // English README -> Chinese output: use semantic archetype synthesizer first!
  const enArch=summarizeEnglishToChinese(name,profile)
  if(enArch){
   const zhOnlyBullets=enArch.zhBullets||zhFeats.slice(0,3).map(smoothBullet)
   return {
    headlines:[enArch.headline,...enArch.altHeadlines].slice(0,3),
    summary:enArch.summary,
    detail:enArch.detail||'',
    bullets:zhOnlyBullets,
    caveat:enArch.caveat||warnings.find(isChineseSentence)||'',
    releaseText:naturalReleaseSentence(release,true,false),
    topic:enArch.topic
   }
  }

  // Clean grammatical compositional fallback for completely novel English repos
  const cjkGap=s=>s.replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g,'$1 $2').replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g,'$1 $2')
  const rawDef=(enMeta||cleanMeta||whatIs[0]||subtitles[0]||'').replace(/[.]+$/,'')
  const secondaryEn=[...whatIs,...subtitles].find(s=>s&&!isChineseSentence(s)&&s.replace(/[.]+$/,'')!==rawDef&&!/^(?:yet\s+)?another\b/i.test(s)&&!rawDef.includes(s.slice(0,18)))||''
  const formZh=detectFormNoun(rawDef,allText,true)
  const openForm=/^开源/.test(formZh)?formZh:'开源'+formZh
  const stackClause=stacks.length?`基于 ${stacks.join(' + ')} 的`:''
  const {alternativeTo,traitsZh}=extractUniversalTraits([rawDef,...whatIs,...subtitles].join(' '),allText)
  const zhOnlyBullets=zhFeats.slice(0,3).map(smoothBullet)
  const traitInHead=traitsZh[0]&&!formZh.includes(traitsZh[0].slice(2,5))?traitsZh[0]:''

  // Verified Chinese task/job/workflow hints (e.g. fd, jq, grafana, neovim, lazygit) take priority over raw English fallback
  if(hints?.verifiedFeature&&isChineseSentence(hints.verifiedFeature)){
   const vFeat=hints.verifiedFeature.replace(/^可以用它来/,'主要用于').replace(/[。.]+$/,'')
   const vTitle=(hints.verifiedTitle||'').replace(/[。.]+$/,'')
   const vBenefit=(hints.verifiedBenefit||'').replace(/[。.]+$/,'')
   const vCaveat=(hints.verifiedCaveat||'').trim()
   const h0=cjkGap(vTitle&&vTitle.length>=8&&vTitle.length<=48?`${name}：${vTitle}`:(alternativeTo?`${name}：可替代 ${alternativeTo} 的${openForm}`:`${name}：${stackClause}${hints.topic&&hints.topic!=='开源项目'?hints.topic:openForm}`))
   const h1=cjkGap(alternativeTo?`${name}：可替代 ${alternativeTo} 的${openForm}`:`${name}：${stackClause}${openForm}`)
   const h2=cjkGap(`${name} · ${hints.topic||formZh}使用方式`)
   const extraTraits=traitsZh.filter(tr=>!h0.includes(tr)&&!vFeat.includes(tr.slice(2,5))).slice(0,2)
   const bodyCore=vFeat.length<22&&vBenefit&&!vFeat.includes(vBenefit.slice(0,6))?`${vFeat}，${vBenefit}`:vFeat
   const vSummary=cjkGap(`${bodyCore}${extraTraits.length?'，'+extraTraits.join('，'):''}${alternativeTo&&!h0.includes(alternativeTo)?`，可替代 ${alternativeTo}`:''}。`)
   const vDetailBits=[
    stacks.length?`它基于 ${stacks.join(' + ')} 构建`:'',
    vBenefit&&!bodyCore.includes(vBenefit.slice(0,6))?vBenefit:'',
    commands[0]?`可通过 \`${commands[0]}\` 运行体验`:'',
    license?`采用 ${license} 协议开源`:''
   ].filter(Boolean)
   if((!vDetailBits.length||(vDetailBits.length===1&&/^采用/.test(vDetailBits[0])))&&rawDef&&rawDef.length<=130)vDetailBits.push(`原项目简介为“${rawDef}”`)
   return {
    headlines:[...new Set([h0,h1,h2])].slice(0,3),
    summary:vSummary,
    detail:vDetailBits.length?cjkGap(vDetailBits.join('，'))+'。':'',
    bullets:zhOnlyBullets,
    caveat:warnings.find(isChineseSentence)||vCaveat,
    releaseText:naturalReleaseSentence(release,true,false),
    topic:hints.topic||formZh
   }
  }

  if(hints?.task){
   const baseLabel=hints.topic&&hints.topic!==formZh?hints.topic:openForm
   const taskOverlaps=hints.task.includes(baseLabel)||baseLabel.includes(hints.task.replace(/^做|^使用/,'').slice(0,3))
   const h0=cjkGap(alternativeTo
    ?`${name}：可替代 ${alternativeTo} 的${openForm}`
    :(taskOverlaps?`${name}：${stackClause}${openForm}`:`${name}：${stackClause}${baseLabel}，用于${hints.task}`))
   const h1=cjkGap(alternativeTo?`${name}：${stackClause}${openForm}`:`${name}：围绕${hints.topic||hints.task}场景设计的${formZh}`)
   const h2=cjkGap(`了解 ${name}：${stackClause}${hints.topic||openForm}`)
   const summaryParts=[
    alternativeTo&&!h0.includes(alternativeTo)?`定位为 ${alternativeTo} 的开源替代方案`:(!taskOverlaps?`主要用于${hints.task}`:''),
    ...traitsZh.filter(tr=>!h0.includes(tr)).slice(0,2)
   ].filter(Boolean)
   const detailBits=[
    stacks.length?`基于 ${stacks.join(' + ')} 构建`:'',
    ...traitsZh.filter(tr=>!h0.includes(tr)&&!summaryParts.includes(tr)).slice(0,2),
    license?`采用 ${license} 协议开源`:'',
    commands[0]?`可通过 \`${commands[0]}\` 运行体验`:''
   ].filter(Boolean)
   return {
    headlines:[...new Set([h0,h1,h2])].slice(0,3),
    summary:summaryParts.length?cjkGap(`${summaryParts.join('，')}${rawDef?`（原简介：${rawDef}）`:''}。`):(rawDef?`原项目简介为“${rawDef}”。`:''),
    detail:detailBits.length?cjkGap(detailBits.join('，'))+'。':'',
    bullets:zhOnlyBullets,
    caveat:warnings.find(isChineseSentence)||'',
    releaseText:naturalReleaseSentence(release,true,false),
    topic:hints.topic||formZh
   }
  }

  const headPrimary=cjkGap(alternativeTo
   ?`${name}：可替代 ${alternativeTo} 的${openForm}`
   :(traitInHead?`${name}：${stackClause}${openForm}，${traitInHead}`:`${name}：${stackClause}${openForm}`))
  const headAlt1=cjkGap(traitInHead&&!headPrimary.includes(traitInHead)
   ?`${name}：${stackClause}${openForm}（${traitInHead}）`
   :`${name} · 功能定位与部署方式`)
  const headAlt2=cjkGap(stacks.length?`${name}：基于 ${stacks.join(' + ')} 实现的${formZh}`:`了解${openForm} ${name}`)

  const leadTraits=traitsZh.filter(tr=>!headPrimary.includes(tr)).slice(0,2)
  const summaryLead=alternativeTo&&!headPrimary.includes(alternativeTo)
   ?`定位为 ${alternativeTo} 的开源替代方案${leadTraits.length?'，'+leadTraits.join('，'):''}`
   :(leadTraits.length?`该项目${leadTraits.join('，')}`:'')
  const fallbackSummary=rawDef
   ?(summaryLead?cjkGap(`${summaryLead}（原简介：${rawDef}）。`):`原项目简介为“${rawDef}”。`)
   :(summaryLead?cjkGap(`${summaryLead}。`):'')

  const remainingTraits=traitsZh.filter(tr=>!headPrimary.includes(tr)&&!summaryLead.includes(tr))
  const detailBits=[
   stacks.length?`它基于 ${stacks.join(' + ')} 构建`:'',
   ...remainingTraits.slice(0,2),
   commands[0]?`可通过 \`${commands[0]}\` 运行体验`:'',
   license?`采用 ${license} 协议开源`:''
  ].filter(Boolean)
  if(detailBits.length<=1&&secondaryEn){
   detailBits.push(`README 补充说明：“${secondaryEn.replace(/[.]+$/,'')}”`)
  }

  return {
   headlines:[...new Set([headPrimary,headAlt1,headAlt2])].slice(0,3),
   summary:fallbackSummary,
   detail:detailBits.length?cjkGap(detailBits.join('，'))+'。':'',
   bullets:zhOnlyBullets,
   caveat:warnings.find(isChineseSentence)||'',
   releaseText:naturalReleaseSentence(release,true,false),
   topic:formZh
  }
 }

 // 3. English output
 const cleanEnSent=s=>s.replace(/,\s*\.{2,}\s*\)/g,')').replace(/\.{2,}/g,'').replace(/[.!:,;]+$/,'').trim()
 const isCompleteEn=s=>s&&/^[A-Z`0-9]/.test(s)&&!/(?:\bincluding|\bfollowing|\bsuch\s+as|\bas\s+follows)$/i.test(s)&&(s.match(/[A-Za-z0-9][A-Za-z0-9.+#/-]*/g)||[]).length>=5
 const enDefs=[enMeta||cleanMeta,...whatIs,...subtitles].filter(s=>s&&!isChineseSentence(s)&&!/(?:\bincluding|\bfollowing|\bsuch\s+as|\bas\s+follows)\s*:\s*$/i.test(s)).map(cleanEnSent).filter(Boolean)
 const metaEnClean=enDefs[0]&&cleanMeta&&enDefs[0]===cleanEnSent(enMeta||cleanMeta)?enDefs[0]:''
 const primaryDef=(metaEnClean&&metaEnClean.length>=18&&!/^(?:yet\s+)?another\b/i.test(metaEnClean))
  ?metaEnClean
  :(enDefs.find(s=>/\b(?:turn|convert|publish|smarter|self-hosted|self-hosting|remote\s+desktop|framework|dashboard|editor|linter|manager|platform|toolkit|monitor|jump|engine|server|sync|backend|recording|workstation|client|application|app|automation|database|browser|provider|CMS)\b/i.test(s)&&!/^(?:yet\s+)?another\b|^there\s+are\s+other\b|^unlike\s+other\b|^(?:it|this|they)\s+/i.test(s))||enDefs[0]||'')
 const formEn=detectFormNoun(primaryDef,allText,false)
 const openFormEn=/^open-source\b/i.test(formEn)?formEn:`Open-source ${formEn}`
 const head0=primaryDef
  ?trimEnHeadline(name,primaryDef,76)
  :(hints?.verifiedTitle?`${name} — ${hints.verifiedTitle.replace(/[.!]+$/,'')}`:`${name} — ${stacks[0]?`${stacks[0]} ${formEn}`:openFormEn}`)
 const remainingDefs=enDefs
  .filter(s=>s&&s!==primaryDef&&!primaryDef.toLowerCase().includes(s.slice(0,22).toLowerCase())&&!s.toLowerCase().includes(primaryDef.slice(0,22).toLowerCase()))
 const concreteDefs=[
  ...remainingDefs.filter(s=>!/^(?:yet\s+)?another\b/i.test(s)),
  ...remainingDefs.filter(s=>/^(?:yet\s+)?another\b/i.test(s))
 ]
 const smoothedEnFeats=features
  .filter(f=>!isChineseSentence(f))
  .map(smoothBullet)
  .map(cleanEnSent)
  .filter(s=>s.length>=20&&!buildStepNoise.test(s)&&isCompleteEn(s))

 let enSummary=''
 const usedSummarySents=[]
 if(concreteDefs.length){
  usedSummarySents.push(concreteDefs[0])
  if(concreteDefs[1]&&concreteDefs[0].length<78&&(concreteDefs[0].length+concreteDefs[1].length)<=165){
   usedSummarySents.push(concreteDefs[1])
  }
  enSummary=usedSummarySents.map(s=>s+'.').join(' ')
 }else if(smoothedEnFeats[0]){
  enSummary=smoothedEnFeats[0]+'.'
 }else if(primaryDef){
  enSummary=primaryDef+'.'
 }

 const unusedEnDef=concreteDefs.find(s=>!usedSummarySents.includes(s)&&s.length<=150&&isCompleteEn(s))||''
 const detailBits=[]
 if(stacks.length)detailBits.push(`Built with ${stacks.join(' + ')}${license?` (${license})`:''}.`)
 else if(license)detailBits.push(`Released under the ${license} license.`)
 if(unusedEnDef)detailBits.push(unusedEnDef+'.')
 else if(smoothedEnFeats[0]&&!enSummary.includes(smoothedEnFeats[0].slice(0,16)))detailBits.push(smoothedEnFeats[0]+'.')
 else if(smoothedEnFeats[1])detailBits.push(smoothedEnFeats[1]+'.')
 if(commands[0])detailBits.push(`Run \`${commands[0]}\` to try it directly.`)

 return {
  headlines:[...new Set([head0,`${name}: ${stacks[0]?`${stacks[0]} ${formEn}`:openFormEn} & workflow`,`How ${name} fits into your workflow`])].slice(0,3),
  summary:enSummary,
  detail:detailBits.join(' '),
  bullets:smoothedEnFeats.slice(0,4),
  caveat:warnings[0]||'',
  releaseText:naturalReleaseSentence(release,false,false),
  topic:stacks[0]||'Open source'
 }
}
