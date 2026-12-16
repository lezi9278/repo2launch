import {longArticle} from './articles.js'
import {naturalRelease} from './release.js'
import {synthesizeGeneral,isHardcoreProject} from './purpose.js'

const paras=(...p)=>[...new Set(p.map(s=>s&&s.trim()).filter(Boolean))].join('\n\n')
const fits=(s,n)=>[...s].length<=n
const clip=(s,n)=>clipWords(s,n)
function clipTagline(s,n){
 if(Array.from(s).length<=n)return s
 const cut=Array.from(s).slice(0,n-1).join('')
 const sp=cut.lastIndexOf(' ')
 let out=(!/[\u4e00-\u9fff]/.test(cut)&&sp>n*0.45?cut.slice(0,sp):cut)
 out=out.replace(/\s+(?:for|to|with|and|or|of|in|on|at|as|the|a|an)$/i,'').replace(/[,;:.\u3002，；：！？\-\s]+$/,'')
 return out+'…'
}
function clipWords(s,n){
 if(Array.from(s).length<=n)return s
 const cut=Array.from(s).slice(0,n-1).join('')
 const sp=cut.lastIndexOf(' ')
 let out=(sp>n*0.55?cut.slice(0,sp):cut).replace(/[,;:.\u3002，；：！？\s]+$/,'')
 if(out.lastIndexOf('(')>out.lastIndexOf(')'))out=out.slice(0,out.lastIndexOf('(')).replace(/[,;:.\u3002，；：\s]+$/,'')
 const openZhParen=out.lastIndexOf('（')>out.lastIndexOf('）')
 const openQuotes=(out.match(/“/g)||[]).length>(out.match(/”/g)||[]).length
 if(openZhParen)return out+'…）。'
 if(openQuotes)return out+'…”。'
 return out+'…'
}
const cjkSpace=s=>s.replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g,'$1 $2').replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g,'$1 $2')
const subject=(m,s)=>m.name+(m.zh?'：':': ')+s

export function guide(m){
 const {name:n,zh,kind,category}=m
 const card=(titles,intro,example,voices,question)=>({titles,intro,example,voices,question})
 switch(kind){
 case 'format':return zh?card(
  ['自动统一代码排版，把缩进和换行争论留在提交前','保存即自动格式化代码，统一团队缩进与折行风格','自动重排代码版式，让代码评审聚焦真实逻辑改动'],
  `${n} 是自动代码格式化工具，能统一接管整个项目的缩进、空格与长表达式换行。`,
  '比如业务里一行同时传入商品金额、运费和优惠金额的长调用，保存时会自动按期望行宽拆成清晰的多行排列，求值顺序不变，核对参数却直观很多。',
  [
   '老项目首次接入建议把纯格式化单独提一个 commit，不要和业务修复混在同一份 diff 里增加审阅负担。',
   '在编辑器里开启「保存时格式化」，写完保存时括号与缩进自动对齐，省去手动敲空格调整版式的时间。',
   '可以先挑一个常改的文件试开保存自动排版，对照 diff 看清缩进与折行规则后再推广到全仓。'
  ],
  '给存量老项目统一代码格式时，你们习惯一次性全仓格式化，还是按修改到的模块逐步推进？'
 ):card(
  ['Format code automatically on save across every editor','End whitespace debates with automatic code formatting','Keep formatting commits separate from real bug fixes'],
  `${n} is an opinionated code formatter that standardizes indentation, spacing and line breaks automatically.`,
  'A dense call calculating a total from price, shipping and discounts wraps cleanly across lines while keeping values and evaluation order intact.',
  [
   'Always commit the initial formatting pass separately so reviewers don’t hunt for a 1-line fix inside whitespace noise.',
   'Enable format-on-save in your editor and let brackets and indentation settle automatically as you edit.',
   'Try formatting one unevenly indented file first and compare the diff—no more nudging closing parens by hand.'
  ],
  'When introducing a formatter to a legacy repo, do you reformat everything at once or roll it out folder by folder?'
 )
 case 'components':return zh?card(
  ['用独立组件搭建交互网页，数据变化时视图自动同步','无需推倒重写，在存量网页局部按需挂载交互组件','将页面状态收拢为单一数据源，省去手动修改 DOM'],
  `${n} 将复杂的用户界面拆成各自管理状态的独立组件，数据更新时关联视图会自动同步。`,
  '拿购物车控件来说，把数量、加减按钮和小计封装成一个可复用组件：单价 20 元的商品数量切到 2，小计自动算出 40 元，不必由多处脚本分别改节点。',
  [
   '往旧网页局部接入时，记得停掉原本同时修改同一容器的旧脚本，避免两套逻辑写入冲突。',
   '无论点击加号还是键盘直接输入数字，都只维护同一份数量状态，小计与按钮禁用态顺着数据统一推算。',
   '可以先拿页面上一小块交互（如数量选择器）试跑，确认从 2 减回 1 时小计与减号状态同步恢复，再逐步扩展。'
  ],
  '在维护历史较久的老页面时，你们通常按什么标准决定哪块交互值得先抽成独立组件？'
 ):card(
  ['Build reactive web UIs from self-contained components','Drop interactive components into existing web pages','Keep UI state in sync without manual DOM juggling'],
  `${n} lets you build interactive user interfaces out of reusable components that update automatically as state changes.`,
  'Wrap a cart item’s count, buttons and subtotal into one component: two $20 items automatically render a $40 subtotal from a single count.',
  [
   'When mounting into an older page, retire legacy scripts mutating that same DOM container so updates don’t collide.',
   'Drive both button clicks and direct typing from one quantity state so subtotals and disabled buttons never drift.',
   'Start with one self-contained widget—drop the count from 2 back to 1 and watch subtotal and minus button update together.'
  ],
  'When modernizing an existing web page incrementally, which UI boundary do you usually componentize first?'
 )
 case 'wechat':return zh?card(
  ['用 Markdown 实时生成微信公众号排版，兼顾代码高亮与流程图','在同一份 Markdown 原稿里完成公众号正文、代码块与图表排版','面向微信公众号写作的 Markdown 实时预览与排版工具'],
  `${n} 是面向微信公众号的 Markdown 实时排版编辑器，支持正文主题定制、多配色代码高亮与 Mermaid 流程图渲染。`,
  '写登录教程时直接用几行文本描述流程图，比如把输错密码后的分支从「首页」改回「登录页」，右侧微信图文预览里的连线会同步更新。',
  [
   '发稿前建议切到手机窄屏检查最宽的一行代码，过长的表达式仍需手动拆行以避免横向截断。',
   '流程图与正文维护在同一份 Markdown 原稿里，流程调整时改一行文本即可，省去反复重画、截图和上传图床的步骤。',
   '把写好的 Markdown 贴入编辑器选好代码主题，边改流程图连线边对照右侧预览核对正文细节，排版流程紧凑清晰。'
  ],
  '平时给公众号排技术文章时，最耗费精力的是代码块宽度适配、画流程图，还是调整段落样式？'
 ):card(
  ['Format WeChat articles in Markdown with live Mermaid previews','Write WeChat tutorials with highlighted code and text diagrams','Live Markdown layout and code themes tailored for WeChat'],
  `${n} renders Markdown directly into WeChat-ready article layouts with code highlighting and live Mermaid flowcharts.`,
  'Sketch a sign-in flow in plain text—point a wrong-password branch back to login and watch the arrow update live in the preview.',
  [
   'Always preview your widest code block on a phone width before publishing; themes won’t save clipped horizontal lines.',
   'Keeping diagrams as text right beside your prose means zero screenshot redraws when a tutorial step changes.',
   'Tweak one flowchart connection and compare the live mobile preview against your sample code in seconds.'
  ],
  'Which part of formatting technical tutorials for mobile readers usually eats up most of your time?'
 )
 case 'search':return zh?card(
  ['递归检索大型代码库，默认自动跳过 .gitignore 中的构建目录','一条命令检索多层目录源码，不被编译产物刷屏','面向大型代码库的命令行递归搜索工具，自动过滤无关文件'],
  `${n}（常用命令 \`rg\`）是面向代码库检索的命令行递归搜索工具，检索速度快且默认跳过忽略目录与二进制文件。`,
  '排查遗留待办时，在仓库根目录执行 `rg TODO` 即可列出各层源码里的匹配行，而已写入 `.gitignore` 的打包目录与隐藏文件会自动跳过。',
  [
   '如果记得写过某项配置却没在结果里出现，先检查目标文件是不是以点开头的隐藏文件或落进了 `.gitignore`。',
   '构建输出目录只要列入忽略规则，全局搜关键词就不会混入大量打包副本，输出只保留源码命中。',
   '可以在源码目录和已忽略的构建目录各放一条测试标记搜一次，直观对比默认过滤规则的范围。'
  ],
  '日常在终端搜代码时，哪一类默认被跳过的文件（如 `.env` 模板或构建产物）是你最常需要显式放开过滤去查的？'
 ):card(
  ['Search large codebases fast while skipping .gitignore clutter','Find source matches across folders without build-artifact noise','Fast recursive CLI code search with smart default filtering'],
  `${n} (\`rg\`) is a fast recursive command-line search tool that respects your \`.gitignore\` rules out of the box.`,
  'Run `rg TODO` from your project root to surface unfinished work across source files while skipping ignored build folders, hidden files and binaries.',
  [
   'If an expected match doesn’t show up, check first whether the target lives in a hidden file or a gitignored path.',
   'Keeping generated folders in `.gitignore` means project-wide searches stay clean without extra exclude flags.',
   'Drop a test marker in both `src/` and an ignored build folder, run one search, and see how clean the output stays.'
  ],
  'Which ignored or hidden files do you most frequently end up un-filtering during debugging?'
 )
 case 'build':return zh?card(
  ['本地开发保存即热更新，发版前打包输出优化静态资源','兼顾本地模块热更新预览与生产打包的前端构建工具','前端本地开发服务器与生产环境静态资源构建方案'],
  `${n} 将支持模块热替换（HMR）的本地前端开发服务器与生产环境静态资源打包整合在同一套流程里。`,
  '日常开发时启动本地服务，把按钮配色从蓝改成绿，保存样式后浏览器直接局部更新；准备上线时再把页面与静态资源打包为部署产物。',
  [
   '本地开发服务器运行正常不等于上线无误，发版前建议用静态服务加载打包后的目录，实测静态资源路径与路由跳转。',
   '调试样式时通过局部热更新生效，不必每次整页刷新重新填写页面里的测试表单。',
   '改动完成后可以把本地预览和打包产物的实际渲染并排核对一遍，确认样式与静态资源引用一致。'
  ],
  '你们在前端发版前，最常在生产构建产物里排查出哪类本地开发时没暴露的问题？'
 ):card(
  ['Instant HMR dev server paired with clean production builds','Preview web edits live and bundle optimized assets','Fast frontend dev server and production bundler'],
  `${n} combines a responsive local dev server with hot module updates and optimized production asset bundling.`,
  'Start the dev server, flip a button from blue to green in CSS for instant live feedback, and bundle clean static files when ready to deploy.',
  [
   'Never trust dev-server success alone—always serve and test the final production bundle to catch broken asset paths.',
   'Hot style updates preserve your current page state so you don’t re-enter form inputs on every tweak.',
   'Compare your component side by side in the local dev preview and the built bundle before shipping.'
  ],
  'What’s the subtlest bug you’ve caught only after testing the final production bundle?'
 )
 case 'route':
 case 'wsgi':{
  const py=kind==='wsgi',language=py?'Python':'Node.js'
  return zh?card(
   [`几行 ${language} 定义 Web 路由与接口响应，不强绑固定目录结构`,`按需扩展的轻量 ${language} Web 框架，从单文件原型平滑演进`,`结构透明克制的 ${language} Web 开发框架，让路由职责清晰隔离`],
   `${n} 是轻量级 ${language} Web 开发框架，通过直观的函数映射处理不同 URL 请求，不预设繁琐的目录模板。`,
   '比如给门店搭服务，根路径返回欢迎语，另一个路径返回营业时间——每条路由绑定各自的处理函数，互不干扰。',
   [
    '几行代码跑通响应只是起点，接入真实外部请求时需自行补齐入参校验与数据持久化，多人协作前也应先约定目录分层。',
    '不同路径对应各自独立的处理函数，修改首页返回内容不会波及相邻接口，维护边界清楚。',
    '可以先在单文件里写两条路由本地验证独立响应，后续随业务规模增长再按模块拆分目录。'
   ],
   `使用这类不限制目录结构的轻量 ${language} 框架时，你们通常在什么阶段开始拆分路由、配置与数据层？`
  ):card(
   [`Spin up clean ${language} web routes and APIs without heavy boilerplate`,`Lightweight ${language} web routing that scales with your project`,`Map URLs straight to ${language} functions with minimal ceremony`],
   `${n} is a minimal, unopinionated ${language} web framework that maps URLs cleanly to handler functions without enforcing a rigid layout.`,
   'Serve a welcome message at the root path and opening hours at a second route—each endpoint stays isolated in its own handler.',
   [
    'Minimalism cuts both ways: input validation, persistence and folder conventions are on your team to define early.',
    'Keeping routes in separate handlers lets you iterate on one endpoint without unintended side effects elsewhere.',
    'Start in a single file with two simple routes, verify each response independently, and split modules only when needed.'
   ],
   `When starting a service in a minimal ${language} framework, at what point do you split a single file into structured modules?`
  )
 }
 case 'voice':return zh?card(
  ['自动识别语种并将长录音转写为可检索文本，省去盲拖音频进度条','集语种检测、多语言语音转写与英文翻译于一体的开源语音模型','将访谈与会议录音转为可搜索文字稿，快速定位关键发言段落'],
  `${n} 是开源的多语种语音识别模型，能自动判断录音语种并转写成文字，同时支持将外语语音翻译成英文。`,
  '整理长访谈时想找聊到金额的那几句，直接在转写稿里搜「预算」，结合前后两句看清上下文，再跳回对应时间戳核对原声。',
  [
   '机器转写不能替代终审复核，涉及人名、专有术语以及「十五万 / 五十万」这类易混数字，正式引用前务必回听原声。',
   '只记得受访者提过某几个词时，转成文字后直接搜关键词即可定位到对应片段，省去从头倍速重听整段录音的时间。',
   '初次测试可以先挑一段熟悉原话的短录音试跑，观察语种识别以及专有名词、数字在分段边界处的准确度。'
  ],
  '日常用语音转写工具整理访谈或会议记录时，哪类词汇或录音环境最让你坚持回听原声核对？'
 ):card(
  ['Detect languages and transcribe recordings to searchable text','Find exact interview quotes fast with speech-to-text','Open-source speech recognition and translation'],
  `${n} is a multilingual speech recognition model that detects spoken languages, transcribes audio to text and supports speech translation.`,
  'Instead of scrubbing an hour of audio for a figure, search the transcript for “budget”, read the surrounding lines and jump straight to that timestamp.',
  [
   'Never publish machine transcripts unchecked—always verify proper nouns and look-alike numbers like 15 vs. 50 against the audio.',
   'Remembering just two or three spoken words is enough to search the text and pinpoint the exact clip in seconds.',
   'Test a short, familiar audio clip first to see how cleanly it handles names, accents and numbers.'
  ],
  'What kinds of terms or audio conditions always make you double-check the raw recording before quoting a transcript?'
 )
 case 'sketch':return zh?card(
  ['打开浏览器即可多人同屏绘制手绘风流程图与白板，支持导出 PNG / SVG','用共享在线白板实时推敲系统流程，避免在群里来回传多版旧截图','开源手绘风在线协作白板，适合梳理页面线框与架构草图'],
  `${n} 是开源的手绘风在线协作白板，适合团队同屏梳理页面线框与架构流程，并支持导出 PNG 或矢量 SVG。`,
  '评审登录流程时画好「登录页」和「首页」两个框，验证通过指向首页、密码错误指回登录页，讨论时直接拖动箭头就能当场对齐分支。',
  [
   '注意贴进文档里的 PNG 或 SVG 只是静态导出快照，后续在白板上修改了连线流向后，记得重新导出一版替换旧图。',
   '几个人对着同一块画板实时改连线，定稿后直接导出 SVG 放入方案文档，比在聊天群里来回传多版截图清晰得多。',
   '开会前花两分钟画出核心节点和正反分支，拉同事进来顺着箭头走一遍，讨论方案很直观 🌱'
  ],
  '团队平时做方案评审时，更习惯直接在协作白板上改图，还是用文本绘图工具随代码库一起维护？'
 ):card(
  ['Sketch hand-drawn diagrams live and export PNG or SVG','Align on system flows together on a shared whiteboard','Sketch wireframes and architecture flows live with your team'],
  `${n} is an open-source virtual whiteboard for sketching hand-drawn diagrams collaboratively and exporting clean PNG or SVG files.`,
  'Map out sign-in and home screens together—point valid logins home and errors back to retry so everyone sees the exact flow.',
  [
   'Exported PNGs and SVGs don’t auto-update—remember to re-export whenever someone tweaks an arrow on the shared board.',
   'Editing arrows live on one shared canvas beats trading five slightly different screenshots in chat.',
   'Trace both happy-path and retry arrows live with a teammate before dropping the finished graphic into your spec.'
  ],
  'For architecture and UX reviews, does your team gravitate toward freeform whiteboards or text-as-diagram tools?'
 )
 case 'compute':return zh?card(
  ['纯 C/C++ 实现的大语言模型推理引擎，支持本地电脑与云端服务器运行','不依赖厚重运行时封装，在消费级硬件与服务器上运行开放大模型','轻量跨平台的 C/C++ 大模型本地与云端推理方案'],
  `${n} 基于 C/C++ 实现低开销的大语言模型推理，支持在个人电脑或云端服务器上灵活部署运行。`,
  '做硬件对比时，可以固定同一个模型对同一段文本做摘要，在本地与云端各跑一轮，分别记录首字响应延迟与完整输出耗时。',
  [
   '规划本地推理前先核对内存与显存容量是否装得下模型权重，同时注意单人短输入跑得顺不代表能承受线上并发负载。',
   '测试时把首次加载模型耗时单独拆开记录，再去对比持续生成阶段的速度，能更客观地看出不同硬件的差异。',
   '可以先挑一个本机内存余量充足的小规格模型试跑短文摘要，再换长上下文对比响应速度的变化。'
  ],
  '在评估把大模型推理放在本地硬件还是云端机器时，你最优先考量首字延迟、持续吞吐还是显存成本？'
 ):card(
  ['Run C/C++ LLM inference locally or in the cloud','Run open language models across laptops and servers','Portable C/C++ LLM runtime built for diverse hardware'],
  `${n} delivers lean C/C++ inference for large language models across local machines and cloud hardware.`,
  'Run the exact same summarization prompt locally and in the cloud, timing both time-to-first-token and full completion.',
  [
   'Check RAM/VRAM capacity before planning local deployments—and benchmark realistic prompt lengths rather than toy one-liners.',
   'Separate one-time model load time from steady token generation speed to get an honest hardware comparison.',
   'Start with a model sized comfortably for your machine, time a short summary, then test again with longer context.'
  ],
  'When evaluating hardware for LLM inference, what weighs heaviest for your use case: first-token latency, throughput or memory ceiling?'
 )
 case 'charts':return zh?card(
  ['基于原生 Web 标准，用 JavaScript 将数据直接映射为定制可视化图表','不受固定图表模板限制，由数据集直接控制每一处图形尺寸与配色','支持精细控制图形与数据映射的底层 JavaScript 可视化工具库'],
  `${n} 基于原生 Web 标准提供底层 JavaScript 数据可视化能力，允许按数据规则直接控制图形尺寸、位置与色彩。`,
  '比如把 3、6、9 映射成三根柱高，并设置规则将严格大于 6 的数值染成橙色，第三根超出阈值的柱子便会醒目区分出来。',
  [
   '底层控制灵活的同时，比例尺与边界判断需要自己写严谨——例如高亮「大于 6」的数据时，刚好等于 6 的柱子应保持原色。',
   '不必受限于现成图表库的预设配置，想按业务阈值调整图形尺寸或色彩映射时可以直接由数据表达式驱动。',
   '可以先拿三五个数字试写柱高与阈值变色逻辑，改动中间数值观察图形与配色的联动规律。'
  ],
  '做业务数据展示时，什么需求会让你放弃现成图表模板、改用底层可视化库定制绘制？'
 ):card(
  ['Bind data straight to web standards for custom JS charts','Control every shape, scale and color from your dataset','Low-level JavaScript data visuals without rigid presets'],
  `${n} gives you low-level, web-standards JavaScript primitives to turn raw datasets into custom interactive visuals.`,
  'Map 3, 6 and 9 to bar heights and color values strictly above 6 orange—only the 9 bar lights up, making thresholds unmistakable.',
  [
   'Low-level control means scales and exact boundary checks (like `> 6` vs. `>= 6`) are your responsibility to test.',
   'Direct data-to-color mapping makes outliers stand out clearly without fighting opinionated chart presets.',
   'Experiment with three bars first—change the middle value from 6 to 7 and verify both height and highlight color.'
  ],
  'What kind of visual requirement usually pushes you past off-the-shelf chart libraries toward low-level drawing tools?'
 )
 }
 if(category==='Python dependencies'&&!m.maintenance&&m.extra?.some(x=>x.role==='example'))return zh?card(
  ['一套命令行工具统管 Python 装包、虚拟环境与锁文件，跨机器对齐版本','整合 Python 包安装、虚拟环境与精确版本锁定的项目管理工具','通过提交精确锁文件，在不同机器间一致复现 Python 项目运行环境'],
  `${n} 将 Python 包安装、虚拟环境管理与精确版本锁文件整合进同一套命令行工作流。`,
  '比如团队统一接入代码检查工具 Ruff，添加依赖后把项目声明和记录精确版本的锁文件一并提交，同事拉取代码即可按原版本同步环境。',
  [
   '如果两边按锁文件同步后运行检查结果仍有出入，记得进一步核对两台机器的 Python 解释器小版本与工具本地配置。',
   '团队接手项目不必逐个核对依赖版本，执行一条同步命令即可按锁文件还原整套依赖树。',
   '可以在新目录里试跑一次环境同步与代码检查，验证不同目录下生成的运行环境与输出是否完全一致。'
  ],
  '在多人协作的 Python 项目中，换机器或跑 CI 时哪类环境差异最常给你们带来排查成本？'
 ):card(
  ['Manage Python packages, venvs and lockfiles in one tool','Install Python packages and sync versions across machines','Reproduce Python environments reliably from one lockfile'],
  `${n} unifies Python dependency resolution, virtual environments and lockfiles into one cohesive CLI workflow.`,
  'Add a tool like Ruff to your project and commit both the manifest and lockfile so every machine runs identical versions.',
  [
   'If lint or test output still diverges across machines, compare Python interpreter versions and local tool configs next.',
   'Syncing straight from a committed lockfile eliminates manual “which package version do you have?” debugging.',
   'Clone into a fresh folder, sync from the lockfile, and verify that checks produce the exact same report.'
  ],
  'Which Python environment mismatch causes the most headaches when onboarding teammates or setting up CI?'
 )
 if(category==='user interfaces')return zh?card(
  ['构建状态反馈清晰的按钮与表单交互控件，兼顾视觉与键盘操作','为应用搭建状态明确的交互界面，让加载中与失败重试一目了然','专注于可操作交互控件的用户界面库，细化按钮与表单状态流转'],
  `${n} 用于构建按钮、表单等交互式用户界面控件，让点击、加载与异常重试状态保持清晰反馈。`,
  '拿表单保存按钮来说：点击提交后立即切换为「保存中」，若接口报错则变为「重试」，避免用户因状态不明重复点击。',
  [
   '验证界面时别只看鼠标点击样式，记得测试纯键盘 Tab 聚焦与回车触发，并在请求未返回前拦住重复提交。',
   '把加载态和失败重试直接体现在按钮文案与禁用态上，比弹出打断操作的警告框更直观。',
   '可以先从一个包含「保存 / 保存中 / 重试」三态切换的按钮写起，模拟一次请求失败走通交互闭环。'
  ],
  '当表单提交请求尚未返回时，你们习惯直接禁用按钮，还是提供显式的取消重发入口？'
 ):card(
  ['Build responsive buttons, forms and interactive UIs','Design clear loading and retry states across UI controls','Create accessible UI controls with clear state feedback'],
  `${n} helps you build interactive UI controls like buttons and forms with clear feedback across every state.`,
  'Switch a form button from Save to Saving while a request is in flight, and surface Retry clearly if the call fails.',
  [
   'Visual polish isn’t enough—verify full keyboard navigation and guard against double-submits while requests are pending.',
   'Clear stateful button labels tell users exactly whether to wait or retry without noisy alert popups.',
   'Prototype one button with idle, saving and retry states first, then simulate a network failure to test the loop.'
  ],
  'While a save request is still in flight, do you prefer locking the submit button or offering an explicit cancel/retry?'
 )
 if(category==='testing')return zh?card(
  ['代码修改后快速运行自动化测试断言，及时拦截回归问题','为关键业务逻辑配置自动化校验，每次重构自动比对预期返回值','响应轻快的自动化测试运行工具，直观对比预期与实际输出'],
  `${n} 提供自动化测试运行与断言能力，帮助在每次修改代码后快速验证实际输出与预期是否一致。`,
  '比如给计算订单小计的函数写一条测试，断言「单价 20 元 × 数量 2」返回 40 元——一旦改动误把公式写成加法返回 22，用例会立即报错定位。',
  [
   '只覆盖一组正常输入还不够，建议同步补上数量为 1、0 或异常输入的边界用例，才能有效拦住回归缺陷。',
   '修复问题后重跑同一组自动化用例即可确认逻辑恢复，重构存量代码时不必靠人工反复点页面核对。',
   '可以先挑一个核心计算函数写两条断言，人为改错一次运算符确认它能准确捕获偏差，再逐步补齐关键路径。'
  ],
  '给核心业务函数补充自动化测试时，除了常规输入，你最习惯优先覆盖哪几类边界条件？'
 ):card(
  ['Catch regressions fast with automated test assertions','Verify code changes immediately before bugs reach prod','Run clean, repeatable automated checks across core logic'],
  `${n} runs automated tests that check your code’s actual behavior against expected results on every change.`,
  'Write a subtotal test asserting two $20 items return $40—if a refactor accidentally returns $20 or $22, the suite flags it immediately.',
  [
   'One happy-path assertion isn’t a safety net—add boundary quantities like 1 and 0 so edge-case regressions can’t hide.',
   'Re-running the exact same test after a fix gives instant confidence that the math is back to $40.',
   'Try swapping multiplication for addition on purpose once—watching the test catch $22 immediately proves the guard works.'
  ],
  'Beyond the standard happy path, what edge-case inputs do you always write first when testing calculation logic?'
 )
}

function stripNamePrefix(h,name,short){
 const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 return h
  .replace(new RegExp('^(?:'+esc(name)+'|'+esc(short)+')\\s*(?:[：:—·-]|\\([^)]+\\)\\s*[：:]?)\\s*','i'),'')
  .replace(new RegExp('[：:]\\s*(?:'+esc(name)+'|'+esc(short)+')$','i'),'')
  .trim()
}

function ensureNamed(h,name,zh){
 if(h.toLowerCase().includes(name.toLowerCase()))return h
 return `${name}${zh?'：':' — '}${h}`
}

function generalHeadlines(m,channel){
 const {name,short,zh,topic,task,note,profile}=m
 const synth=profile?synthesizeGeneral(name,m.repo,profile,m.release,zh,note,{topic,task,verifiedFeature:m.verified?m.feature:'',verifiedTitle:m.verified?m.titles?.[0]||'':'',verifiedBenefit:m.verified?m.voices?.[1]||'':'',verifiedCaveat:m.verified?m.voices?.[0]||'':''}):m.synth
 const rawHeads=(synth?.headlines||[]).filter(Boolean)

 if(channel===2){
  // Product Hunt taglines (<= 60 chars, product name is rendered separately above tagline)
  const stripped=rawHeads.map(h=>stripNamePrefix(h,name,short)).filter(s=>s.length>=6)
  const fallbacks=zh?[
   note?note.replace(/[。.!?！？]+$/,''):(task?`用于${task}的${topic}`:`面向${topic}场景的开源工具`),
   `围绕${topic}工作流设计的开源方案`,
   task?`简化${task}流程的开源实现`:`结构清晰的${topic}`
  ]:[
   note?note.replace(/[.!?]+$/,''):(task?`Open-source tool to ${task}`:`Open-source ${topic.toLowerCase()}`),
   `Focused workflow for ${topic.toLowerCase()}`,
   task?`Streamline how you ${task}`:`Practical open-source ${topic.toLowerCase()}`
  ]
  return [...new Set([...stripped,...fallbacks].map(s=>clipTagline(s,60)))].slice(0,3)
 }

 const named=rawHeads.map(h=>ensureNamed(h,name,zh))
 const fallbacks=zh?[
  note?`${name}：${note.replace(/[。.!?！？]+$/,'')}`:(task?`${name}：用于${task}的${topic}`:`${name}：${topic}`),
  `${name} · 功能定位与实现机制`,
  task?`${name} 如何处理${task}？`:`${name} 的适用场景与用法`
 ]:[
  note?`${name} — ${note.replace(/[.!?]+$/,'')}`:(task?`${name} — open-source tool to ${task}`:`${name} — ${topic}`),
  `${name} · Architecture & key capabilities`,
  task?`How ${name} handles ${task}`:`${name} in daily workflows`
 ]
 const uniq=[...new Set([...named,...fallbacks])]
 const first=({1:1,3:0,4:1,5:0})[channel]||0
 return [...uniq.slice(first),...uniq.slice(0,first)].slice(0,3)
}

function alternatives(m,channel){
 if(m.kind==='general')return generalHeadlines(m,channel)
 const {titles,zh,topic}=m
 const primary=titles[0]
 const short=guide(m)?.titles||[
  primary,
  ...titles.slice(1).filter(t=>!/[？?]$/.test(t)),
  zh?primary+' · 实现方式与注意事项':primary+' — implementation & practical notes',
  zh?'结合实际场景看 '+primary:primary+' in daily workflows'
 ]
 const list=[...short,...titles,topic,zh?topic+'方案解析':'Practical '+topic,zh?topic+'使用思路':'Exploring '+topic]
 const named=channel===2?list.filter(t=>fits(t,60)):list.map(t=>t.startsWith(m.name+' ')||t.startsWith(m.name+'：')||t.startsWith(m.name+':')?t:subject(m,t))
 return [...new Set(named)].slice(0,3)
}

export function channelHeadlines(m,channel){
 const h=alternatives(m,channel)
 if(m.zh&&channel===3&&m.kind==='format'&&m.extra?.some(x=>x.role==='example')){
  h[0]=subject(m,'把代码排版争论留在提交之前，长参数调用一眼看清')
 }
 if(m.kind==='general')return h
 const first=({1:1,4:1,5:2})[channel]||0
 return [...h.slice(first),...h.slice(0,first)]
}

function composeGeneral(m,tone,channel,heading,length){
 const {name:n,zh,topic,task,feature,highlights=[],meta,commands=[],path,question,profile,note}=m
 const url='https://github.com/'+m.repo
 const synth=profile?synthesizeGeneral(n,m.repo,profile,m.release,zh,note,{topic,task,verifiedFeature:m.verified?m.feature:'',verifiedTitle:m.verified?m.titles?.[0]||'':'',verifiedBenefit:m.verified?m.voices?.[1]||'':'',verifiedCaveat:m.verified?m.voices?.[0]||'':''}):m.synth
 const hardcore=isHardcoreProject(m)
 const lightMark=(!hardcore&&tone===2)?' 🌱':''
 const rel=naturalRelease(m,channel,tone)
 const brief=length==='short'

 const core=(synth?.summary||feature||'').trim().replace(/[。.]+$/,'')
 const coreSent=core?(core+(zh?'。':'.')):''
 const detailSent=(synth?.detail||'').trim()
 const realCaveat=(synth?.caveat||m.voices?.[0]||'').trim()
 const isMostlyChinese=s=>{
  if(/^[A-Za-z]{3,}\s+[a-z]{2,}\b/.test(s.trim()))return false
  const han=(s.match(/[\u4e00-\u9fff]/g)||[]).length
  return han>=4&&han/((s.replace(/\s+/g,'').length)||1)>=0.25
 }
 const extraBullets=(synth?synth.bullets:highlights)
  .filter(b=>b&&(!zh||isMostlyChinese(b))&&!coreSent.includes(b.slice(0,10))&&!detailSent.includes(b.slice(0,10)))
 const licenseBit=meta?.license&&!detailSent.includes(meta.license)&&!coreSent.includes(meta.license)
  ?(zh?`项目采用 ${meta.license} 协议开源。`:`Released under the ${meta.license} license.`):''
 const isInstallCmd=commands[0]&&/^(?:brew|cargo|pipx?|npm|pnpm)\s+(?:install|i|add)\b/.test(commands[0])
 const cmdSentence=commands[0]&&!detailSent.includes(commands[0])
  ?(isInstallCmd
   ?(zh?`环境里可通过 \`${commands[0]}\` 直接安装。`:`You can install it directly with \`${commands[0]}\`.`)
   :(zh?`本地运行 \`${commands[0]}\` 即可直接体验。`:`You can run \`${commands[0]}\` to test it directly.`)):''

 // Channel 5: Jike (concise, concrete discovery post < 210 chars total, 3 distinct voices)
 if(channel===5){
  const voiceCore=zh?[
   `${coreSent}省去自己从头搭工具链的成本。`,
   coreSent,
   `有对应需求可以试试 ${n}：${coreSent}`
  ][tone]:[
   `${coreSent} Skips maintaining custom glue scripts.`,
   coreSent,
   `Worth trying if this fits your stack: ${coreSent}`
  ][tone]
  const toneTail=zh?[
   realCaveat&&realCaveat.length<=42?realCaveat:detailSent,
   detailSent||(commands[0]?`跑 \`${commands[0]}\` 即可直接体验。`:'部署和接入流程都很直接。'),
   (detailSent?detailSent.replace(/。$/,'')+lightMark+'。':`配置直观，上手门槛不高${lightMark}。`).replace(' 🌱。',' 🌱')
  ][tone]:[
   realCaveat&&realCaveat.length<=56?realCaveat:detailSent,
   detailSent||(commands[0]?`Try it with \`${commands[0]}\`.` :'Straightforward to wire into daily work.'),
   detailSent||'Easy to spin up on a small task right away.'
  ][tone]

  const shortVoice=zh?[
   `${coreSent}减少重复维护成本。`,
   coreSent,
   `${coreSent}接入很顺手${lightMark}。`.replace(' 🌱。',' 🌱')
  ][tone]:[
   `${coreSent} Focused scope without extra ceremony.`,
   coreSent,
   `${coreSent} Easy to adopt.`
  ][tone]

  const candidates=[
   cjkSpace([voiceCore,toneTail,rel].filter(Boolean).join(zh?'':' ')),
   cjkSpace([voiceCore,toneTail].filter(Boolean).join(zh?'':' ')),
   cjkSpace(voiceCore),
   cjkSpace(shortVoice)
  ].filter(Boolean)
  let bodyText=candidates.find(s=>fits(paras(heading,s,url),208))
  if(!bodyText){
   const prefix=zh?['定位聚焦：','','可以试试：'][tone]:['Focused scope: ','','Worth a look: '][tone]
   const budget=Math.max(32,204-[...paras(heading,url)].length-prefix.length)
   bodyText=cjkSpace(prefix+clipWords(coreSent,budget))
  }
  return {heading,body:paras(bodyText,url)}
 }

 // Channel 2: Product Hunt (Maker/curator pitch + clean highlight bullets, body <= 500 chars with URL)
 if(channel===2){
  const phLead=zh?[
   `${coreSent}把这一类场景下的关键环节直接跑通，省去引入复杂重型方案的维护成本。`,
   `${coreSent}${detailSent||'开箱即可接入现有工作流。'}`,
   `${coreSent}配置直观，几分钟内就能在本地或自有环境跑通完整链路${lightMark}。`.replace(' 🌱。',' 🌱')
  ][tone]:[
   `${coreSent} Solves the core workflow directly without pulling in bloated dependencies.`,
   `${coreSent} ${detailSent||'Integrates cleanly into existing setups.'}`,
   `${coreSent} Straightforward configuration so you can verify the workflow in minutes.`
  ][tone]

  const bullets=[]
  if(detailSent&&tone!==1)bullets.push('- '+clipWords(detailSent.replace(/[。.]+$/,''),120))
  for(const b of extraBullets.slice(0,brief?1:2)){
   bullets.push('- '+clipWords(b,115))
  }
  if(commands[0])bullets.push(isInstallCmd?(zh?`- 安装命令：\`${commands[0]}\``:`- Install: \`${commands[0]}\``):(zh?`- 快速体验：\`${commands[0]}\``:`- Quick try: \`${commands[0]}\``))
  else if(licenseBit)bullets.push('- '+licenseBit.replace(/[。.]+$/,''))
  if(rel&&!brief)bullets.push(clipWords(rel,115))
  if(realCaveat&&tone===0&&!brief)bullets.push('- '+clipWords(realCaveat,110))

  const shortPhLead=zh?[
   `定位聚焦：${clipWords(coreSent,180)}`,
   clipWords(coreSent,180),
   `值得试试：${clipWords(coreSent,180)}`
  ][tone]:[
   `Focused scope: ${clipWords(coreSent,190)}`,
   clipWords(coreSent,190),
   `Quick setup: ${clipWords(coreSent,190)}`
  ][tone]
  const bulletBlock=bullets.join('\n')
  const compactBullets=bullets.slice(0,2).join('\n')
  const candidates=[
   paras(phLead,bulletBlock),
   paras(phLead,compactBullets),
   paras(shortPhLead,compactBullets),
   paras(shortPhLead,bullets[0]||''),
   phLead,
   shortPhLead,
   clip(coreSent,420)
  ].filter(Boolean)
  const picked=candidates.find(s=>fits(paras(s,url),500))||clip(shortPhLead,420)
  return {heading,body:paras(picked,url)}
 }

 // Channel 1: Reddit (Grounded engineering share, zero emojis, natural prose + open discussion question)
 if(channel===1){
  const hasName=coreSent.toLowerCase().includes(n.toLowerCase())
  const leadVariants=zh?[
   hasName?coreSent:`${n} 主要解决一个具体问题：${coreSent}`,
   hasName?coreSent:`${n} 的功能定位：${coreSent}`,
   hasName?coreSent:`分享一下开源项目 ${n}：${coreSent}`
  ]:[
   hasName?coreSent:`${n} targets a specific problem: ${coreSent}`,
   hasName?coreSent:`What ${n} does: ${coreSent}`,
   hasName?coreSent:`Sharing ${n}, an open-source project: ${coreSent}`
  ]
  const implPara=[
   detailSent,
   !brief&&extraBullets[0]?(extraBullets[0].replace(/[。.]+$/,'')+(zh?'。':'.')):'',
   !brief?cmdSentence:'',
   !brief?licenseBit:''
  ].filter(Boolean).join(zh?'':' ')
  const updateAndCaveat=[
   !brief?rel:'',
   realCaveat?(/[.!?。！？]$/.test(realCaveat)?realCaveat:realCaveat+(zh?'。':'.')):''
  ].filter(Boolean).join(zh?'':' ')

  const askVariants=zh?[
   realCaveat&&brief?`${realCaveat} ${question}`:(path?`代码与文档结构可以查看仓库的 \`${path}/\` 目录。${question}`:`在已有环境里接入时，你们最看重哪项能力或兼容性？`),
   question,
   commands[0]&&brief?`${cmdSentence} ${question}`:`如果日常刚好有类似需求，你们目前习惯用什么方案处理？`
  ]:[
   realCaveat&&brief?`${realCaveat} ${question}`:(path?`Source and docs live under \`${path}/\` in the repo. ${question}`:`What trade-offs or compatibility details matter most for this in your setup?`),
   question,
   commands[0]&&brief?`${cmdSentence} ${question}`:`If your workflow overlaps, what are you currently using for this?`
  ]

  const body=brief
   ?paras(leadVariants[tone],askVariants[tone],url)
   :paras(leadVariants[tone],implPara,updateAndCaveat,askVariants[tone],url)
  return {heading,body}
 }

 // Channel 3 (掘金) & Channel 4 (微信公众号): Natural, well-structured prose without stiff slot labels or clichés
 const tech=channel===3
 const sec=title=>tech?'### '+title:'▍'+title
 const hasNameInCore=coreSent.toLowerCase().includes(n.toLowerCase())
 const hasRealTopic=topic&&topic!==(zh?'开源项目':'Open-source project')&&!coreSent.includes(topic)

 // Opening paragraph: directly states what the project IS and DOES, zero repetitive filler tails
 const neutralLead=hasNameInCore
  ?`${coreSent}${detailSent&&brief?detailSent:''}`
  :(hasRealTopic
   ?`${n} 是围绕「${topic}」构建的开源项目：${coreSent}${detailSent&&brief?detailSent:''}`
   :`${n}：${coreSent}${detailSent&&brief?detailSent:''}`)
 const casualLead=hasRealTopic
  ?`如果有「${topic}」相关的需求，可以了解一下 ${n}：${coreSent}${!hardcore&&!tech?'整体结构清晰直观，上手门槛不高 🌱':''}`
  :`如果日常有类似需求，可以了解一下 ${n}：${coreSent}${!hardcore&&!tech?'整体结构清晰直观，上手门槛不高 🌱':''}`
 const opening=cjkSpace(zh?[
  `${hasNameInCore?coreSent:`${n} 的功能定位很明确：${coreSent}`}${realCaveat&&brief?realCaveat:'它把这一处具体需求收拢成独立方案，不额外捆绑无关模块。'}`,
  neutralLead,
  casualLead
 ][tone]:[
  `${hasNameInCore?coreSent:`${n} focuses on a concrete job: ${coreSent}`} Keeps this workflow self-contained without bundling unrelated layers.`,
  hasNameInCore?`${coreSent}${detailSent&&brief?' '+detailSent:''}`:`${n} is an open-source project built for ${hasRealTopic?topic.toLowerCase():'this workflow'}: ${coreSent}${detailSent&&brief?' '+detailSent:''}`,
  `If this matches your daily needs, ${n} offers a direct approach: ${coreSent}`
 ][tone])

 if(brief){
  const shortSecond=[!opening.includes(detailSent)&&detailSent,cmdSentence,realCaveat&&!opening.includes(realCaveat)&&realCaveat].filter(Boolean).join(zh?'':' ')
  return {heading,body:paras(opening,shortSecond,url)}
 }

 // Body paragraph 1: Implementation, stack, and capabilities woven into flowing prose
 const implSentences=[]
 if(detailSent)implSentences.push(detailSent)
 if(extraBullets.length){
  if(zh){
   const joinedBullets=extraBullets.slice(0,3).map(b=>b.replace(/[。.]+$/,'')).join('；')
   implSentences.push(`在具体功能上，它还覆盖了几个实用细节：${joinedBullets}。`)
  }else{
   const joinedBullets=extraBullets.slice(0,3).map(b=>b.replace(/[.]+$/,'')).join('; ')
   implSentences.push(`Beyond the basics, it also covers practical details: ${joinedBullets}.`)
  }
 }
 if(licenseBit)implSentences.push(licenseBit)
 const implText=cjkSpace(implSentences.join(zh?'':' '))

 // Body paragraph 2: Usage / deployment / recent notable release / real caveats (only when real!)
 const closingSentences=[]
 if(cmdSentence)closingSentences.push(cmdSentence)
 else if(!rel&&!realCaveat&&path&&/^(?:examples?|demo|samples?|tutorials?)$/i.test(path)){
  closingSentences.push(zh?`仓库中的 \`${path}/\` 目录附带了可直接参考的用法示例。`:`The \`${path}/\` directory in the repository includes concrete usage examples.`)
 }
 if(rel)closingSentences.push(rel)
 if(realCaveat)closingSentences.push(/[.!?。！？]$/.test(realCaveat)?realCaveat:realCaveat+(zh?'。':'.'))
 const closingText=cjkSpace(closingSentences.join(zh?'':' '))

 const useSubhead=Boolean(implText&&closingText&&(implText.length+closingText.length>140))
 if(useSubhead){
  return {
   heading,
   body:paras(
    opening,
    sec(zh?'实现方式与功能细节':'Architecture & capabilities'),
    implText,
    closingText,
    url
   )
  }
 }
 return {heading,body:paras(opening,implText,closingText,url)}
}

export function channelCopy(m,tone,channel,heading,length){
 if(m.kind==='general')return composeGeneral(m,tone,channel,heading,length)
 const {zh,extra=[]}=m
 const url='https://github.com/'+m.repo
 const g=guide(m)
 if(!g&&!extra.length&&(m.meta?.description||m.highlights?.length)){
  return composeGeneral(m,tone,channel,heading,length)
 }
 const article=channel===3||channel===4
 const detail=length==='detail'||(length==='auto'&&article&&extra.length>=3)
 const brief=length==='short'
 const rawFact=m.feature.replace(/^Use it to ([a-z])/,(s,c)=>c.toUpperCase()).replace(/^可以用它来/,'主要用于')
 const fact=g?g.intro:(zh?`${m.name}：${rawFact}`:`${m.name} — ${rawFact}`)
 const available=extra.filter(x=>article||!x.articleOnly)
 const get=role=>available.find(x=>x.role===role)
 const e=get('example')
 const demo=e?.summary||(m.kind==='format'&&e?e.text:g?.example||e?.text||'')
 const voice=(g||m).voices[tone]
 const ask=(g||m).question
 const join=(...p)=>[...new Set(p.filter(Boolean))].join(zh?'':' ')
 const component=e?.summary&&m.kind==='components'
 const bridge=zh?'放到实际业务里（如商品购物车），传给组件的就是单价与初始件数，小计随状态自动推算。':'In a real cart widget, pass in unit price and derive the subtotal automatically from state.'
 const introAndDemo=component?(brief||channel===5?join(fact,g.example):paras(fact,join(demo,bridge))):
  g?join(fact,demo):join(fact,demo)
 const update=naturalRelease(m,channel,tone)
 const walkthrough=zh&&detail&&article&&longArticle(m,channel,tone,update)

 let text
 if(walkthrough)text=walkthrough
 else if(channel===5){
  // Jike: concise feed share (< 210 chars total)
  const jikeOpen=g?g.intro:fact
  const jikeExample=g?.example||''
  const candidates=[
   join(jikeOpen,jikeExample,voice),
   join(jikeOpen,voice,update),
   join(jikeOpen,voice),
   join(jikeExample,voice),
   voice
  ].filter(Boolean)
  text=candidates.find(s=>fits(paras(heading,s,url),208))||clip(join(jikeOpen,voice),140)
 }else if(channel===1){
  // Reddit: grounded developer tone, strip any emoji cleanly, clear caveat + discussion question
  const cleanReddit=s=>{
   if(!s)return ''
   const punct=zh?'。':'.'
   return s
    .replace(/([^\s.!?。！？，、；：,:;\n])\s*[\p{Extended_Pictographic}\uFE0F\u200D]+(?=\s|$)/gu,'$1'+punct+' ')
    .replace(/\s*[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu,' ')
    .replace(/\.\s+([a-z])/g,(_,c)=>'. '+c)
    .replace(/([。！？])\s+/g,'$1')
    .replace(/\s+/g,' ').trim()
  }
  const rIntro=cleanReddit(introAndDemo)
  const rHow=cleanReddit(detail&&get('how')?.text)
  const rVoice=cleanReddit(voice)
  const rCaveat=tone!==0?cleanReddit((g||m).voices[0]):''
  const rUpdate=cleanReddit(update)
  text=brief?join(rIntro,rVoice,ask):paras(rIntro,rHow,rUpdate,rVoice,rCaveat,ask)
 }else if(channel===2){
  // Product Hunt: concise hook + clean highlight bullets (<= 500 chars with URL)
  const phHook=g?g.intro:fact
  const demoLine=demo?('- '+demo.replace(/\s+/g,' ').trim()):''
  const fallbackDemo=g?.example&&g.example!==demo?('- '+g.example):''
  const howLine=detail&&get('how')?.text?('- '+get('how').text):''
  const voiceLine='- '+voice
  const candidates=[
   paras(phHook,[demoLine,howLine,update,voiceLine].filter(Boolean).join('\n')),
   paras(phHook,[demoLine,update,voiceLine].filter(Boolean).join('\n')),
   paras(phHook,[demoLine,voiceLine].filter(Boolean).join('\n')),
   fallbackDemo&&paras(phHook,[fallbackDemo,voiceLine].filter(Boolean).join('\n')),
   paras(phHook,demoLine),
   paras(phHook,voiceLine),
   phHook,
   voice
  ].filter(Boolean)
  text=candidates.find(s=>fits(paras(s,url),500))||clip(phHook,420)
 }else if(brief){
  text=paras(introAndDemo,voice)
 }else{
  const tech=channel===3
  const sec=label=>tech?'### '+label:'▍'+label
  const roles=detail?['use','example','how','check','decision','limit']:['example','how','decision']
  const sections=roles.map(role=>get(role)).filter(x=>x&&!introAndDemo.includes(x.text)&&!x.summary)
  const labels=zh?{use:'适用场景',example:'具体用法与示例',how:'实现机制与效果',check:'配置与细节核对',decision:'工程接入建议',limit:'使用边界与注意'}:
   {use:'Where it fits',example:'Concrete walkthrough',how:'How it works',check:'Settings & checks',decision:'Integration notes',limit:'Boundaries & caveats'}
  const paragraphs=sections.map(({role,text:bodyText})=>sec(labels[role])+'\n\n'+bodyText)
  const voiceLead=zh?[
   `在日常处理「${m.topic}」需求时，工具的边界越清晰，后期维护负担越小。`,
   `结合实际场景来看看 ${m.name} 在「${m.topic}」中是如何工作的。`,
   `如果想让日常「${m.topic}」流程更顺畅，可以先从核心用法了解起。`
  ][tone]:[
   `Most ${m.topic.toLowerCase()} workflows benefit from keeping tool boundaries explicit.`,
   `Here is how ${m.name} approaches ${m.topic.toLowerCase()} in day-to-day work.`,
   `A practical look at streamlining ${m.topic.toLowerCase()} with ${m.name}.`
  ][tone]
  const componentBlock=component?(sec(zh?'从局部挂载看组件渲染':'Render a component on the page')+'\n\n'+join(demo,bridge)):null
  text=paras(
   join(voiceLead,component?fact:introAndDemo),
   componentBlock,
   ...paragraphs,
   update,
   voice
  )
 }
 return {heading,body:paras(text,url)}
}
