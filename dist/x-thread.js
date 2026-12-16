// X thread composer:
// Post 1: precise, high-density summary of what the project does & what outcome it delivers + repo link.
// Post 2: natural prose weaving implementation/stack, concrete capabilities, real boundaries, and notable recent changes.
import {guide} from './channels.js'
import {followUp} from './x-copy.js'
import {synthesizeGeneral,naturalReleaseSentence,isHardcoreProject} from './purpose.js'

function recentRelease(m){
 const r=m.release
 if(!r)return null
 const age=Date.parse(r.fetchedAt)-Date.parse(r.publishedAt)
 return age>=0&&age<=120*86400000?r:null
}

function generalThread(m,tone,angle){
 const {name:n,zh,profile,note}=m
 const r=recentRelease(m)
 const synth=profile?synthesizeGeneral(n,m.repo,profile,r,zh,note,{topic:m.topic,task:m.task,verifiedFeature:m.verifiedFeature||'',verifiedTitle:m.verifiedTitle||'',verifiedBenefit:m.verifiedBenefit||'',verifiedCaveat:m.verifiedCaveat||''}):null
 const hardcore=isHardcoreProject(m)
 const mark=(!hardcore&&tone===2)?' 🌱':''

 const headlines=synth?.headlines||[
  zh?`${n}：${m.feature.replace(/[。！!]+$/,'')}`:`${n} — ${m.feature.replace(/[.!]+$/,'')}`,
  `${n} · ${m.topic}`,
  zh?`用 ${n} 处理${m.topic}`:`Using ${n}`
 ]
 const heading=headlines[angle]||headlines[0]
 const coreSummary=(synth?.summary||m.feature||'').trim()

 // Voice-differentiated first-post body: always grounded in actual project purpose, zero empty praise
 let lead=''
 if(note){
  const base=/[.!?。！？]$/.test(note)?note:note+(zh?'。':'.')
  lead=(zh?[
   `${base}定位很聚焦，省去引入复杂全套方案的负担。`,
   `${base}不用自己从头拼脚本，拿来就能直接接进工作流。`,
   `${base}结构轻巧，很适合先拿手头的小场景试跑${mark}`
  ]:[
   `${base} Keeps the scope tight without dragging in heavy dependencies.`,
   `${base} Saves wiring up custom scripts from scratch.`,
   `${base} Lightweight enough to try on a small task right away.`
  ])[tone]
 }else if(coreSummary){
  const cleanCore=/[.!?。！？]$/.test(coreSummary)?coreSummary:coreSummary+(zh?'。':'.')
  if(zh){
   const isContentAsset=/字体|菜谱|做饭|周刊|词库|单词/.test(heading+cleanCore)
   if(tone===1){
    lead=cleanCore
   }else if(tone===0){
    if(synth?.caveat&&cleanCore.length+synth.caveat.length<=105){
     lead=`${cleanCore}${synth.caveat}`
    }else if(isContentAsset){
     lead=profile?.license?`${cleanCore.replace(/。$/,'')}，基于 ${profile.license} 协议开源。`:`定位明确：${cleanCore}`
    }else{
     lead=`${cleanCore.replace(/。$/,'')}，省去手动串接零散工具的步骤。`
    }
   }else{
    const tail=isContentAsset?'日常取用和查阅都很方便':'日常接入和使用门槛不高'
    lead=mark?`${cleanCore.replace(/。$/,'')}，${tail}${mark}`:`${cleanCore.replace(/。$/,'')}，${tail}。`
   }
  }else{
   lead=[
    `${cleanCore.replace(/\.$/,'')}—keeping the workflow direct without extra moving parts.`,
    cleanCore,
    `${cleanCore.replace(/\.$/,'')}, making it straightforward to adopt in daily work.`
   ][tone]
  }
 }

 // Build natural, flowing 2nd post ONLY when genuine secondary material exists
 const hasExtra=Boolean(synth?.detail||synth?.caveat||synth?.releaseText||m.commands?.length||m.highlights?.length)
 if(!hasExtra||note&&!m.rawSize&&!m.meta)return {heading,lead,reply:''}

 const sentences=[]
 if(synth?.detail)sentences.push(synth.detail.replace(/[。.]+$/,'')+(zh?'。':'.'))
 else if(m.highlights?.[0]){
  sentences.push(m.highlights[0].replace(/[。.]+$/,'')+(zh?'。':'.'))
 }
 if(m.commands?.[0]&&!sentences.join('').includes(m.commands[0])){
  const cmd=m.commands[0]
  const isInstall=/^(?:brew|cargo|pipx?|npm|pnpm)\s+(?:install|i|add)\b/.test(cmd)
  sentences.push(isInstall
   ?(zh?`可通过 \`${cmd}\` 直接安装。`:`Install directly via \`${cmd}\`.`)
   :(zh?`本地运行 \`${cmd}\` 即可体验。`:`You can try it directly with \`${cmd}\`.`))
 }
 if(synth?.caveat&&!lead.includes(synth.caveat)&&!sentences.join('').includes(synth.caveat.slice(0,10))){
  sentences.push(/[.!?。！？]$/.test(synth.caveat)?synth.caveat:synth.caveat+(zh?'。':'.'))
 }

 const reply=sentences.join(zh?'':' ').trim()
 const relLine=r?naturalReleaseSentence(r,zh,true):''
 return {heading,lead,reply,change:relLine,isGeneral:true}
}

function story(m,tone,angle){
 if(!m.verified)return generalThread(m,tone,angle)
 const {name:n,zh,kind}=m
 const r=recentRelease(m)
 const has=role=>m.extra?.some(e=>e.role===role)
 const t=(cn,en)=>zh?cn:en
 const voice=(cn,en)=>t(cn,en)[tone]
 const title=(cn,en)=>t(cn,en)[angle]
 const join=(...parts)=>parts.filter(Boolean).join(zh?'':' ')
 const hardcore=isHardcoreProject(m)
 const lightMark=(!hardcore&&tone===2)?' ✨':''

 const releaseTail=(topicFilter=null)=>{
  if(!r||(topicFilter&&r.topic!==topicFilter))return ''
  return naturalReleaseSentence(r,zh,true)
 }

 switch(kind){
 case 'format':{
  const demo=has('example')&&has('how')
  if(angle===0)return {
   heading:t(
    `${n}：自动格式化整个项目的代码缩进、空格与长行折行`,
    `${n} formats code automatically on save so PRs focus on real logic`
   ),
   lead:voice([
    '审代码最烦两行逻辑修复夹在几百行空格改动里。老项目第一次接入，记得先把纯排版单独提一个 commit。',
    '在编辑器开启「保存时格式化」，写完按保存括号和缩进就自动对齐，团队不用再为代码风格来回争论。',
    '在编辑器里配好保存自动排版，写代码时不用再分心手动对齐空格和右括号。'
   ],[
    'A two-line bug fix buried in 300 lines of whitespace changes slows every review down. Commit the first formatting pass separately.',
    'Turn on format-on-save in your editor so indentation and line breaks settle automatically before code review.',
    'Enable format-on-save on a single file first—no more nudging closing brackets into place by hand.'
   ]),
   reply:join(
    t('它先把代码解析成语法树，再按期望行宽重新打印输出，只改版式不动逻辑。','It parses your source into an AST and reprints it from scratch using line width as a soft guide, leaving runtime behavior untouched.'),
    demo?t('挤在一行的多参数长调用会自动拆成每行一项，支持 JS、TS、JSON 和 Markdown。','Long multi-argument calls wrap cleanly to one argument per line across JS, TS, JSON and Markdown.'):
     t('既能在编辑器保存时实时触发，也能挂进提交前钩子或 CI 检查。','Runs on save in your editor or as an automated check in pre-commit and CI.'),
    t('注意它只负责版式统一，改完条件分支依然要靠测试校验业务结果。','Formatting never validates business logic, so keep tests around for behavior changes.')
   ),
   change:releaseTail()
  }
  if(angle===1)return {
   heading:t(
    `${n}：解析语法树自动重排代码格式，长表达式换行与缩进统一处理`,
    `${n} is an opinionated code formatter that standardizes indentation and line breaks`
   ),
   lead:voice([
    '靠手敲空格对齐的列表，别人多加一个参数照样乱，不如直接交给格式化工具统一接管。',
    '给函数多加一个长参数时，连右括号和缩进怎么挪都不用自己算，保存即重排。',
    '拿一段参数挤在一起的长函数试一次保存格式化，版面立刻清楚很多。'
   ],[
    'Hand-aligned columns break the moment someone adds another parameter anyway—let the formatter own layout.',
    'Add an argument to a dense function call without reshuffling closing parentheses yourself.',
    'Try saving one dense function call first to see how cleanly the arguments line up.'
   ]),
   reply:join(
    t(`在编辑器中将 ${n} 设为默认格式化器并开启保存触发即可生效。`,`Set ${n} as your editor’s formatter and enable format on save.`),
    has('how')?t('配置的期望行宽只是折行参考而非硬截断，短调用会收拢在一行，超长字符串也不会被硬劈断。','Configured line width acts as a target rather than a hard cutoff—short calls stay on one line while long strings stay intact.'):null,
    t('存量项目如果原本大量依赖手工空格对齐，首次全量运行前建议先单文件看一眼 diff。','If an older codebase relies on manual column alignment, inspect the diff on one file before running a full sweep.')
   ),
   change:releaseTail()
  }
  return {
   heading:t(
    `团队共用一套 ${n} 规则，不同编辑器提交的代码始终保持同一版式`,
    `${n} keeps code style identical across every editor in your team before commits land`
   ),
   lead:voice([
    '要是本地保存排好版、提交时又被重排了一遍，优先排查编辑器插件和命令行钩子的版本是否不一致。',
    '无论队友用 VS Code 还是终端编辑器，提交到仓库的 diff 都只有真实的业务改动。',
    '搭配提交前钩子一起用，写完顺手保存，合代码时清爽省心。'
   ],[
    'If lines reformat again at commit time, check whether your editor plugin and pre-commit hook are running different versions.',
    'Teammates keep their preferred editors while every pull request lands in the exact same style.',
    'Pair format-on-save with a pre-commit hook so reviews stay focused on what changed.'
   ]),
   reply:join(
    t(`除了日常编辑器保存触发，也可以把 ${n} 放进 Git 提交钩子或 CI 卡点，统一管理 JS、TS、JSON 与 Markdown，特殊语句可用注释标记跳过。`,`Run ${n} on save for instant feedback and enforce it in pre-commit or CI across JS, TS, JSON and Markdown, with ignore comments for exceptions.`),
    r?.topic==='js-export'?t(`最近发布的 ${r.tag} 修复了标记跳过的导出语句末尾多出分号的问题。`,`Recently, ${r.tag} fixed an extra semicolon appearing after ignored export declarations.`):
     t('已有仓库首次引入时，建议把全仓格式化与业务修改拆成两次独立提交。','On existing repositories, keep the initial formatting sweep separate from feature commits.'),
    r?.topic==='js-export'?'\n'+r.url:''
   ),
   change:r?.topic==='js-export'?'':releaseTail()
  }
 }
 case 'components':{
  const mount=m.extra?.some(e=>e.role==='example'&&e.summary)
  return {
   heading:title([
    `${n}：把复杂网页拆成各自管好状态的独立组件，数据变化时自动同步视图`,
    `不用推倒重写旧网页，用 ${n} 按需在局部挂载可复用的交互组件`,
    `${n}：让界面显示直接由状态数据驱动，省去手动查找和修改 DOM`
   ],[
    `${n} — build web pages from self-contained components that update automatically as data changes`,
    `Embed interactive ${n} components into an existing web page without rewriting the stack`,
    `${n} drives UI updates directly from state instead of manual DOM manipulation`
   ]),
   lead:voice([
    '改个购物车数量要同时维护输入框、总价和减号禁用态，靠多段旧脚本各自改 DOM 很容易状态错位；收拢成单一组件状态就稳了。',
    '比如单价 20 元的商品，点加号变成 2 件时小计自动算出 40 元、减号同步启用，所有联动都从同一份数量推算。',
    '可以从旧页面里的一小块交互控件（比如购物车数量选择器）开始试起，周边的静态页面完全不用动。'
   ],[
    'Mutating count, subtotal and disabled buttons from separate scripts invites state drift—derive all three from one state value instead.',
    'Click + on a $20 item: count moves to 2, subtotal updates to $40, and the minus button enables automatically from one source of truth.',
    'Start by mounting one small interactive control like a quantity picker while leaving the rest of your existing page intact.'
   ]),
   reply:join(
    mount?t('在页面留一个空容器节点，用 createRoot 挂载组件就能接管局部区域；支持直观的 JSX 语法（非强制，需构建工具配合）。','Mount a component into any empty DOM container via createRoot; JSX keeps templates readable, though it remains optional.'):
     t('组件内只保存当前数量这一份状态，小计（20 × 2 = 40）和数量为 1 时停用减号都由渲染逻辑自动算出。','Store only the item count in state—both the $40 subtotal for two $20 items and disabling minus at 1 are derived automatically.'),
    t('局部接入老网页时，记得停掉原本同时修改同一块 DOM 节点的旧脚本，避免两边写入冲突。','When adopting incrementally on legacy pages, retire older scripts that mutate the same container.')
   ),
   change:releaseTail()
  }
 }
 case 'wechat':return {
  heading:title([
   `${n}：把 Markdown 实时渲染成微信公众号排版，支持代码高亮与 Mermaid 流程图`,
   `在同一份 Markdown 原稿里完成公众号正文、代码块与文本流程图排版：${n}`,
   `${n}：面向微信公众号写作者的实时 Markdown 排版与主题定制编辑器`
  ],[
   `${n} renders Markdown directly into WeChat article layouts with code themes and Mermaid diagrams`,
   `Write WeChat tutorials with highlighted code and text-based flowcharts in one Markdown draft using ${n}`,
   `${n} — live Markdown preview, custom CSS themes and diagram rendering for WeChat publishing`
  ]),
  lead:voice([
   '写技术教程最怕流程改一步就要重画、重截、重传所有配图；直接用 Mermaid 文本写流程图，改一行字箭头就自动重连。',
   '比如画登录校验流程，把密码错误的分支指回登录页，右侧微信图文预览立刻同步变化，不用来回切画图软件。',
   `贴入 Markdown 挑一套代码高亮主题，就能边写边预览微信公众号里的实际版面${lightMark}。`.replace(' ✨。',' ✨')
  ],[
   'Redrawing and re-uploading diagram screenshots every time a tutorial step changes wastes hours—edit one Mermaid line instead.',
   'Point a failed sign-in branch back to the login form in Mermaid and see the WeChat preview update right next to your prose.',
   'Paste your Markdown, pick a syntax theme, and preview the mobile article layout live as you write.'
  ]),
  reply:join(
   t('它内置多套代码高亮配色、主题色与自定义 CSS，同时支持 KaTeX 数学公式、PlantUML 图表、本地草稿自动保存以及多图床上传。','It includes multiple syntax-highlighting themes, custom CSS, KaTeX math, PlantUML, auto-saved local drafts and multi-host image uploads.'),
   t('发布前建议切到手机窄屏检查最宽的一行代码（过长表达式需手动拆行以防截断），修改流程图后也记得同步核对正文里的示例代码。','Before publishing, check your widest code block at mobile width so long lines don’t clip, and keep sample code aligned when diagrams change.')
  ),
  change:releaseTail()
 }
 case 'search':{
  const paths=r?.topic==='path-list'&&has('use')
  return {
   heading:title([
    `${n} (rg)：命令行递归搜索代码工具，默认自动跳过 .gitignore 与编译产物`,
    `在大仓库里搜源码里的 TODO 不再被构建目录刷屏，${n} 一条命令扫遍子目录`,
    `${n}：面向大型代码库的高速命令行正则文本搜索工具`
   ],[
    `${n} (rg) — fast recursive command-line code search that skips .gitignore paths by default`,
    `Find every TODO across source folders without wading through build artifacts using ${n}`,
    `${n} searches large directory trees from the terminal with smart default filtering`
   ]),
   lead:voice([
    '全项目搜关键词却被打包目录和二进制文件塞满屏幕？它默认遵守 .gitignore 过滤；要是某处配置没搜到，先看是不是落进了隐藏文件。',
    '在仓库根目录运行 `rg TODO`，已经被 Git 忽略的构建产物自动隐身，结果里只留真正要处理的源码行。',
    '不用再一层层点开目录找代码，在根目录跑一条 `rg TODO` 就能把散落在各处的匹配行清楚列出来。'
   ],[
    'Project-wide searches skip .gitignore build noise by default—just check hidden-file rules if a config match seems missing.',
    'Run `rg TODO` at the repository root and get clean source matches with ignored build directories filtered out automatically.',
    'One `rg TODO` at the project root surfaces matches across nested folders right away.'
   ]),
   reply:join(
    t('日常在根目录跑 `rg TODO` 即可递归检索；加 `-tpy` 只查 Python 源码，用 `-Tjs` 则能排除 JavaScript 文件。','Run `rg TODO` for recursive regex search, narrow to Python with `-tpy`, or exclude JavaScript files with `-Tjs`.'),
    t('由于它默认跳过 `.gitignore`、隐藏文件与二进制文件，排查 `.env` 模板或隐藏配置时记得显式加上放开过滤的参数。','Because hidden, binary and gitignored files are skipped by default, pass explicit flags when inspecting hidden configs.')
   ),
   change:paths?t(`最近更新的 ${r.tag} 还新增了 --in 参数，支持直接从文本清单里逐行读取目标路径来批量检索。\n${r.url}`,`Recently, ${r.tag} added an --in flag to read target search paths straight from a line-delimited file.\n${r.url}`):releaseTail()
  }
 }
 case 'sketch':return {
  heading:title([
   `${n}：打开浏览器就能多人协作绘制手绘风流程图与架构白板，支持导出 PNG / SVG`,
   `不用在群里来回传多版流程图截图，用 ${n} 在同一块在线白板上实时改方案`,
   `${n}：开源手绘风在线协作白板，适合梳理线框草图与系统流程`
  ],[
   `${n} — collaborative browser whiteboard for hand-drawn diagrams with PNG and SVG export`,
   `Revise flowcharts live with teammates on one shared canvas instead of trading screenshots in ${n}`,
   `${n} — open-source virtual whiteboard for wireframes and architecture sketches`
  ]),
  lead:voice([
   '注意贴进文档里的 PNG 或 SVG 只是静态导出快照，白板上改了箭头流向后记得重新导出一份，免得实现和文档脱节。',
   '评审登录流程时，验证失败该跳去哪儿，几个人在同一张画板上直接拖动箭头就能当场对齐。',
   `画两个方框加一条连线就能拉同事进来一起理顺流程，手绘风格贴进技术方案也很清晰${lightMark}。`.replace(' ✨。',' ✨')
  ],[
   'Keep in mind that exported PNGs and SVGs are static snapshots—re-export after moving arrows on the board so docs don’t drift.',
   'Working through a sign-in flow? Drag the failure arrow together live on the shared board and settle edge cases in minutes.',
   'Drop two screens and an arrow on the canvas, invite a teammate, and export clean diagrams for your docs.'
  ]),
  reply:join(
   t('支持多人同屏绘图并导出 PNG（适合贴评审记录）或矢量 SVG；保留 `.excalidraw` 源文件方便后续继续改字调布局，也能作为 React 组件嵌入自家应用。','Supports live multiplayer editing with PNG and scalable SVG export; save the `.excalidraw` JSON file for future edits or embed the editor as a React component.'),
   t('如果要把白板组件嵌进自建系统，接入前建议先规划好编辑权限控制与画板数据的持久化存储方案。','Before embedding the React component in your own app, plan out edit permissions and where board state will be stored.')
  ),
  change:releaseTail()
 }
 case 'compute':return {
  heading:title([
   `${n}：纯 C/C++ 实现的大语言模型推理引擎，支持在本地电脑或云端服务器部署运行`,
   `不依赖笨重的运行时环境，用 ${n} 在各类消费级硬件与服务器上运行开放大模型`,
   `${n}：跨平台 C/C++ 大模型本地与云端推理方案`
  ],[
   `${n} — lean C/C++ inference engine for running large language models locally or in the cloud`,
   `Run open language models across laptops and servers without heavy framework dependencies using ${n}`,
   `${n} delivers portable C/C++ LLM inference across a wide range of hardware`
  ]),
  lead:voice([
   '准备本地跑大模型前先算清内存和显存容量，权重装不下一切白搭；而且单人短输入跑得顺不代表扛得住线上并发。',
   '拿同一段文本在本地电脑和云端各跑一次摘要，分别记下首字响应和完整输出耗时，硬件取舍一目了然。',
   '先挑一个本机内存装得下的小模型试跑一段文字摘要，能很直观地摸清当前硬件的推理表现。'
   ],[
   'Check RAM and VRAM headroom before committing to local inference—and remember single-user short prompts don’t reflect production concurrency.',
   'Run the exact same prompt locally and in the cloud, timing first-token latency versus full completion to compare hardware honestly.',
   'Pick a model sized comfortably for your machine and test a short summary locally first.'
  ]),
  reply:join(
   t('它基于 C/C++ 构建以降低运行开销并适配多种硬件架构。做性能对比时建议固定模型、提示词与输出长度，把首次加载耗时与持续生成速度分开记录。','Built in C/C++ for low overhead and broad hardware support. When comparing setups, fix the model and output length and measure initial load time separately from generation speed.'),
   t('若计划用于线上服务，上线前请按真实上下文长度与并发请求量单独压测。','For service deployments, benchmark realistic context lengths under concurrent load before shipping.')
  ),
  change:releaseTail()
 }
 case 'voice':return {
  heading:title([
   `${n}：自动识别多语种录音并转写成可检索文字稿，同时支持语音转英文翻译`,
   `不用靠拖进度条盲听一小时采访录音，${n} 把多语言语音直接转成可搜索文本`,
   `${n}：兼顾语种检测、语音转写与语音翻译的开源语音识别模型`
  ],[
   `${n} — multilingual speech recognition model that detects languages and transcribes audio into searchable text`,
   `Turn hour-long interviews into searchable text instead of scrubbing audio timelines with ${n}`,
   `${n} handles language identification, speech transcription and speech-to-English translation`
  ]),
  lead:voice([
   '机器转写再方便也不能直接闭眼发稿，涉及人名、专有术语以及「十五万 / 五十万」这类数字，正式引用前务必回听原声。',
   '一小时访谈只记得受访者提过「预算」两个字？转成文稿直接搜关键词定位到对应段落，再回听那几秒就够了。',
   '可以先挑一段自己熟悉内容的短录音试跑，看看自动识别出的语种和文字细节准不准。'
  ],[
   'Never quote machine transcripts unchecked—always verify proper names and look-alike numbers like 15 versus 50 against the original audio.',
   'Only remember two words from an hour-long recording? Search the transcript to jump straight to that passage.',
   'Try transcribing a short, familiar clip first to check how accurately it picks up language and names.'
  ]),
  reply:join(
   has('example')?t('底层调用 `model.transcribe` 按 30 秒滑动窗口分段处理音频，既可保留原语种转写字幕，也能将外语语音译成英文工作稿。','It processes audio in 30-second sliding windows via `model.transcribe`, supporting both native-language transcription and translation into English.'):
    t('同一模型支持多语种检测、转写与翻译；按关键词搜到位置后，建议连同前后两句一起阅读以核准语境。','One model covers language detection, transcription and translation—read surrounding sentences around any match to preserve context.'),
   t('注意嘈杂环境与多人抢话会影响识别率，且 `turbo` 规格未针对翻译任务训练，需要语音直译英文时请选用支持翻译的模型规格。','Accuracy varies on noisy crosstalk, and note that the `turbo` model is not trained for speech translation.')
  ),
  change:releaseTail()
 }
 case 'route':
 case 'wsgi':{
  const py=kind==='wsgi'
  const lang=py?'Python':'Node.js'
  return {
   heading:title([
    `${n}：几行 ${lang} 函数即可定义 Web 路由与接口响应，不强绑固定目录结构`,
    `按需扩展的轻量 ${lang} Web 开发框架：用 ${n} 编写网页服务与 HTTP 接口`,
    `${n}：结构透明克制的 ${lang} Web 框架，单文件可起步、后续自由分层`
   ],[
    `${n} — lightweight ${lang} web framework that maps URLs directly to handler functions`,
    `Build ${lang} web endpoints and APIs without rigid directory boilerplate using ${n}`,
    `${n} keeps ${lang} request routing simple from single-file prototypes to modular services`
   ]),
   lead:voice([
    '几行代码跑通 Hello World 只是起点，正式接外部请求必须自己补上入参校验与数据持久化，多人协作前也要先定好目录分层。',
    '每个路径绑定各自的处理函数，修改首页返回内容完全不会波及隔壁接口，职责边界一目了然。',
    '可以从单文件写两条简单路由开始，本地跑起来验证独立响应后，再按业务增长逐步拆分模块。'
   ],[
    'A five-line Hello World is only the starting point—input validation, persistence and folder conventions are on your team to establish early.',
    'Each URL maps cleanly to its own handler function, so updating one route stays isolated from neighboring endpoints.',
    'Start in a single file with two small routes, verify them locally, and split out modules only as the app grows.'
   ]),
   reply:join(
    py?t('在代码中通过 `@app.route("/")` 装饰器将网址绑定到 Python 函数，执行 `flask run` 即可在本地启动服务预览。','Bind URLs straight to Python functions with `@app.route("/")` and launch locally with `flask run`.'):
     t('用 `app.get` 注册路径、`res.send` 返回响应，配合中间件即可在请求到达具体路由前统一处理日志或鉴权逻辑。','Register routes via `app.get`, send responses with `res.send`, and chain middleware cleanly for shared logging or auth.'),
    t('由于核心保持精简不捆绑特定数据库或模板目录，数据存储与工程结构均可按实际体量自由选型。','Because the core avoids enforcing an ORM or folder layout, you choose storage and architecture to match your project.')
   ),
   change:releaseTail()
  }
 }
 }

 if(m.category==='Python dependencies'&&!m.maintenance&&['use','example','how'].every(has))return {
  heading:title([
   `${n}：将 Python 包安装、虚拟环境管理与精确版本锁文件整合进同一套命令行工具`,
   `告别分散的包与环境工具：用 ${n} 统一管理 Python 项目依赖并跨机器同步环境`,
   `${n}：面向团队复现的快速 Python 依赖与运行环境管理工具`
  ],[
   `${n} unifies Python package installation, virtual environments and lockfiles in one fast CLI`,
   `Manage Python project dependencies and reproduce exact environments across machines with ${n}`,
   `${n} — cohesive Python package, environment and version-pinning workflow`
  ]),
  lead:voice([
   '两台机器跑同一套检查结果却不一致，多半是本地依赖小版本漂移了；提交精确锁文件比口头约定版本可靠得多。',
   '把项目声明和锁文件随仓库一起提交，同事拉下代码跑一条同步命令就能对齐全套工具版本。',
   '建项目、加依赖、锁版本和跨目录同步环境都在同一个命令体系下完成，不容易搞乱本机 Python 环境。'
  ],[
   'When checks pass locally but fail on another machine, drifted package versions are usually the culprit—commit the lockfile instead of guessing.',
   'Commit the project manifest and lockfile once so teammates can sync identical dependency versions in one command.',
   'Add dependencies, pin Python versions and sync clean environments without tangling your global setup.'
  ]),
  reply:join(
   t('通过 `uv add ruff` 添加依赖并写入精确锁文件，换机器或进新目录执行 `uv sync` 即可原样复现；同时支持 `uv python pin` 固定解释器版本与 `uvx` 临时运行单次命令行工具。','Add packages via `uv add`, lock exact transitive versions, and reproduce environments anywhere with `uv sync`—plus `uv python pin` and `uvx` for one-off CLI tools.'),
   t('老项目迁移前建议先核对原有版本约束；若同步后运行结果仍有差异，优先比对两边的 Python 小版本与工具配置。','Verify existing version constraints before migrating older projects, and check Python minor versions if tool output still differs.')
  ),
  change:releaseTail()
 }

 if(['build','charts'].includes(kind)||m.category==='testing'){
  const g=guide(m)
  if(m.category==='testing')return {
   heading:title([
    `${n}：在代码修改后快速运行自动化测试断言，及时拦截被改坏的原有逻辑`,
    `给核心业务函数配上 ${n} 自动化校验，每次重构自动比对预期与实际返回值`,
    `${n}：响应轻快的自动化测试运行工具，让局部改动验证更直接`
   ],[
    `${n} — run fast automated test assertions as you edit so changes don’t break existing behavior`,
    `Catch regressions across core logic on every code change with ${n}`,
    `${n} keeps automated testing responsive across iterative code changes`
   ]),
   lead:voice([
    '只测一组正常输入算不上兜底；测了 2 件商品算总价，也得补上数量为 1 或 0 的边界情况。',
    '比如单价 20 元买 2 件断言返回 40 元，一旦有人误把乘法改成了加法算出 22 元，跑一遍测试当场就能抓出来。',
    '先挑一个最核心的计算函数写两条小断言，每次改完顺手跑通，重构起来踏实很多。'
   ],[
    'A single happy-path check leaves edge cases exposed—cover boundary quantities like 1 and 0 alongside standard inputs.',
    'Assert that two $20 items return $40; if a refactor accidentally returns $22, the test suite flags it immediately.',
    'Start with one clear test around a core calculation so every edit gets instant pass/fail feedback.'
   ]),
   reply:join(
    t('测试写法很直观：给函数传入固定单价与数量并断言预期结果，一旦返回值偏离立即定位失败行。','Pass fixed inputs such as unit price and quantity into your function and assert the exact return value so regressions surface right away.'),
    g.voices[tone]
   ),
   change:releaseTail()
  }
  if(kind==='build')return {
   heading:title([
    `${n}：提供支持模块热更新（HMR）的本地前端开发服务器，并打包优化生产静态资源`,
    `本地改样式即时热替换、上线前一键构建部署包：前端构建工具 ${n}`,
    `${n}：兼顾快速本地开发预览与生产资源打包的前端构建方案`
   ],[
    `${n} pairs an HMR local frontend dev server with optimized production asset bundling`,
    `Preview CSS and module edits instantly in development and bundle clean release assets with ${n}`,
    `${n} — fast local frontend dev server and production build tool`
   ]),
   lead:voice([
    '本地开发服务器跑得正常不等于上线稳了——发版前一定要拿打包后的静态目录起服务实测一遍图片、字体和路由。',
    '调整按钮颜色后保存样式即可局部热更新生效，连页面表单里刚填了一半的测试输入都不会被刷新冲掉。',
    '平时开着本地预览边改边看，发版前跑一次生产构建收拢静态资源，开发和上线链路都很清晰。'
   ],[
    'A working dev server doesn’t guarantee a clean release—always serve and test the final production bundle to catch broken asset paths.',
    'Change a button style and watch HMR update it in place without wiping form inputs on the page.',
    'Preview edits live during local development, then bundle optimized static assets cleanly for deployment.'
   ]),
   reply:join(
    t('开发阶段通过本地服务器按需加载并热替换修改的模块，发布阶段则输出优化后的静态部署包；上线前建议在本地静态服务器上完整点检一遍生产产物。','It serves modules on demand with HMR while you edit and outputs optimized static bundles for release—verify routing and assets against the built output before deploying.'),
    g.voices[tone]
   ),
   change:releaseTail()
  }
  return {
   heading:title([
    `${n}：基于原生 Web 标准，用 JavaScript 将数据集直接映射为定制化交互图表`,
    `不受固定图表模板限制，用 ${n} 由数据直接控制每一处图形的尺寸与颜色`,
    `${n}：面向定制数据可视化的底层 JavaScript 图形工具库`
   ],[
    `${n} binds datasets straight to web standards in JavaScript for custom interactive data visualizations`,
    `Control every shape, scale and color directly from your data without rigid chart presets using ${n}`,
    `${n} — low-level JavaScript primitives for bespoke data graphics on the web`
   ]),
   lead:voice([
    '底层自由度高，比例尺和边界条件就得自己写严实——比如高亮「大于 6」的数据时，刚好等于 6 的柱子必须保持原色。',
    '把 3、6、9 映射成三根柱高并让超过 6 的自动变橙色，不用跟现成图表库的死板配置较劲就能突出异常值。',
    '可以先拿三五个数字试着控制图形高度和阈值变色，摸清数据映射规则后就能自由组合出定制图表。'
   ],[
    'Low-level control means scale math and exact boundary checks (like `> 6` versus `>= 6`) are on you to verify.',
    'Map `[3, 6, 9]` to bar heights and color values above 6 orange so threshold outliers stand out immediately.',
    'Start by binding three numbers to bar height and color to see how data-driven styling works.'
   ]),
   reply:join(g.example,g.voices[tone]),
   change:releaseTail()
  }
 }

 // Verified workflow / task / job profiles (also enriched with repo description if present)
 if(m.profile&&(m.meta?.description||m.highlights?.length)&&!m.extra?.length){
  return generalThread({...m,verified:false,verifiedFeature:m.feature,verifiedTitle:m.titles?.[0]||'',verifiedBenefit:m.voices?.[1]||'',verifiedCaveat:m.voices?.[0]||''},tone,angle)
 }
 const feature=m.feature.replace(/^Use it to |^可以用它来/,'').replace(/[。.]+$/,'')
 const hooks=zh?[
  `${n}：${feature}`,
  `${n}（${m.topic}）：${feature}`,
  `用 ${n} 处理${m.topic}：${feature}`
 ]:[
  `${n} — ${feature}`,
  `${n} (${m.topic}): ${feature}`,
  `Using ${n} for ${m.topic.toLowerCase()}: ${feature}`
 ]
 const lead=m.voices[tone]
 const detail=m.extra?.find(e=>e.role==='example'&&!e.articleOnly)?.text||followUp(m,tone,angle)
 const replyParts=[detail,tone!==0&&m.voices[0]].filter(Boolean)
 return {
  heading:hooks[angle],
  lead,
  reply:(m.evidence?.length>=2||m.extra?.length)?[...new Set(replyParts)].join(zh?'':' '):'',
  change:releaseTail()
 }
}

export function thread(m,tone,angle,weight){
 if(m.needs)return
 const url='https://github.com/'+m.repo
 const join=(...parts)=>parts.filter(Boolean).join('\n\n')
 const parts=story(m,tone,angle)
 let {heading,lead,reply,change}=parts
 if(weight(join(heading,lead,url))>280){
  const clipToWeight=(text,maxW)=>{
   const chars=Array.from(text)
   while(chars.length>12&&weight(chars.join('')+'…”。')>maxW)chars.pop()
   let out=chars.join('').replace(/[\s,;:（(]+$/,'')
   if(!m.zh||/[A-Za-z]{2,}$/.test(out))out=out.replace(/\s+[A-Za-z0-9./+-]*$/,'').replace(/\s+(?:for|to|with|and|or|of|in|on|at|as|the|a|an)$/i,'')
   if(out.lastIndexOf('（')>out.lastIndexOf('）')){
    const before=out.slice(0,out.lastIndexOf('（')).trim()
    const inside=out.slice(out.lastIndexOf('（')+1).replace(/\s+\S*$/,'').replace(/[,;:.，；：。！？\s]+$/,'')
    if(before.length<22&&inside.length>=16)return `${before}（${inside}…）。`
    out=before
   }
   if(out.lastIndexOf('(')>out.lastIndexOf(')'))out=out.slice(0,out.lastIndexOf('(')).trim()
   const openQuotes=(out.match(/“/g)||[]).length,closeQuotes=(out.match(/”/g)||[]).length
   if(openQuotes>closeQuotes)return out.replace(/[,;:.，；：。！？\s]+$/,'')+'…”。'
   return out.replace(/[,;:.，；：。！？\s]+$/,'')+'…'
  }
  const budget=Math.max(24,280-weight(join(heading,url))-4)
  if(!m.verified||parts.isGeneral){
   const noParen=lead.replace(/（原简介：[^）]+）/,'').trim()
   if(noParen&&!/^原项目简介为“/.test(noParen)&&noParen.length>=22&&weight(join(heading,noParen,url))<=280){
    lead=noParen
   }else{
    const tonePrefix=m.zh?['定位聚焦：','','可以试试：'][tone]:['Focused scope: ','','Easy to try: '][tone]
    const baseText=lead.replace(/^定位聚焦：|^可以试试：|^Focused scope:\s*|^Easy to try:\s*/,'').trim()
    const compact=tonePrefix+clipToWeight(baseText,Math.max(24,budget-weight(tonePrefix)))
    if(weight(join(heading,compact,url))<=280){
     lead=compact
    }else if(m.feature&&weight(join(heading,m.feature,url))<=280){
     lead=m.feature
    }else{
     const firstClause=lead.split(/[；;。.(（]|，(?=支持|内置|覆盖|异常|最短)/)[0]
     const candidate=firstClause?(firstClause.replace(/[，,\s]+$/,'')+(m.zh?'。':'.')):''
     lead=(candidate&&candidate.length>=12&&weight(join(heading,candidate,url))<=280)?candidate:''
    }
   }
  }else{
   const firstClause=lead.split(/[；;。.(（]|，(?=支持|内置|覆盖|异常|最短)/)[0]
   const candidate=firstClause?(firstClause.replace(/[，,\s]+$/,'')+(m.zh?'。':'.')):''
   lead=(candidate&&candidate.length>=12&&weight(join(heading,candidate,url))<=280)?candidate:''
  }
 }
 if(weight(join(heading,url))>280){
  const chars=Array.from(heading)
  while(chars.length>10&&weight(join(chars.join('')+'…',url))>280)chars.pop()
  heading=chars.length>10?chars.join('')+'…':''
  if(!heading)return {heading:'',body:''}
 }
 const first={heading,body:join(lead,url)}
 if(!reply&&change&&weight(change)<=280)return {...first,reply:change}
 if(!reply||lead===reply)return first
 if(change){
  const full=join(reply,change)
  if(weight(full)<=280)return {...first,reply:full}
  const compactChange=change.split('\n')[0]
  if(compactChange&&weight(join(reply,compactChange))<=280)return {...first,reply:join(reply,compactChange)}
 }
 if(weight(reply)<=280)return {...first,reply}
 const sentences=reply.split(/(?<=[.!?])\s+|(?<=[。！？])/u).filter(Boolean)
 while(sentences.length>1&&weight(sentences.join(m.zh?'':' '))>280)sentences.pop()
 const fitted=sentences.join(m.zh?'':' ')
 return weight(fitted)<=280?{...first,reply:fitted}:first
}
