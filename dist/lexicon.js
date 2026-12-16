const negClause=/(?:\b(?:no|not|never|without|neither|nor|non|none|zero|avoid(?:s|ed|ing)?|don['’]?t|doesn['’]?t|didn['’]?t|isn['’]?t|aren['’]?t|wasn['’]?t|cannot|can['’]?t|won['’]?t|shouldn['’]?t)\b[\s\w-]{0,38}|(?:不|没|无|无需|不用|不必|并非|不是|不含|禁止|拒绝|避免)[^，。！？；,.!?;:\n]{0,18})$/i
const installPkgPrefix=/(?:\b(?:from|via|using|with|through|by|in|any|system|os|third-party|built-in|plugin)\s+(?:(?:a|an|the|your|any|system|os|third-party|built-in|plugin)\s+){0,2})$/i
export function positiveIndex(re,text){
 if(!text)return -1
 const flags=re.flags.includes('g')?re.flags:re.flags+'g'
 const rx=new RegExp(re.source,flags)
 let m
 while((m=rx.exec(text))!==null){
  const start=Math.max(0,m.index-52)
  const before=text.slice(start,m.index)
  const clause=before.split(/[.!?。！？;；,\n]/).at(-1)||''
  const installPkg=/^package manager/i.test(m[0])&&installPkgPrefix.test(before)
  if(!negClause.test(clause)&&!installPkg)return m.index
  if(!m[0].length)rx.lastIndex++
 }
 return -1
}
export const positiveMatch=(re,text)=>positiveIndex(re,text)>=0

export const jobs=[
 [/store for Vue|state.management (?:solution|for)|state management librar|flexible state management|状态管理/i, 0, "state management", "共享状态", "manage application state", "管理应用里的共享状态", "Share application state between components", "在组件间共享应用状态", "Local state can stay local.", "只有一个组件用的数据没必要全局管理。", "Let multiple components use the same value.", "多个组件能共用同一份状态。", "Start with two components that need one value.", "先选两个要显示同一项数据的组件。"],
 [/HTTP (?:request )?(?:library|client)|HTTP 请求/i, 2, "HTTP requests", "HTTP 请求", "send HTTP requests", "发送 HTTP 请求", "Make HTTP requests from an app", "从应用发起 HTTP 请求", "Test failed requests too.", "别只测试请求成功的情况。", "Connect an app to an API.", "适合接入外部数据接口。", "Inspect one response first.", "先看看一次请求的返回内容。"],
 [/full.stack web applications|web application framework|web framework|Web 框架/i, 0, "web apps", "Web 应用", "build web applications", "开发 Web 应用", "Build a web application", "开发 Web 应用", "Check the features your project needs first.", "选框架前先看项目真正需要哪些功能。", "Start with a small prototype.", "可以从最小的应用原型开始。", "Try a page with a single line of text.", "先试着做一个只展示文字的页面。"],
 [/package manager|dependency management|包管理(?:器|工具)/i, 2, "dependencies", "依赖管理", "manage software packages", "管理软件包", "Manage project dependencies", "管理项目依赖", "Check constraints before updating packages.", "升级之前先检查版本约束。", "Manage packages for the whole project.", "把项目依赖放在一起管理。", "Try a project with a few dependencies.", "从一个依赖少的项目开始。"],
 [/managing containerized applications|container orchestration|容器编排/i, 1, "container orchestration", "容器编排", "manage containerized applications", "管理容器化应用", "Manage containerized applications", "管理容器化应用", "Consider the operational overhead first.", "小项目先评估运维成本。", "Coordinate a group of containerized services.", "适合统一管理多项容器服务。", "Trace a single deployment.", "先看一项服务是怎么部署的。"],
 [/code edit(?:ing|or)|text editor|代码编辑器/i, 0, "code editing", "代码编辑", "edit code", "编辑代码", "Edit project source code", "在编辑器中修改代码", "Check your daily workflow before switching.", "换编辑器前，先试最常用的操作。", "Work on source files in an editor.", "适合日常查看和修改源码。", "Start with a familiar project.", "打开一个熟悉的项目，试着定位一处定义。"],
 [/monitoring and observability|query, visualize, alert|可观测性/i, 3, "monitoring", "监控", "monitor systems", "监控系统", "Monitor system behavior", "监控系统运行状况", "Decide who will investigate problems.", "只收集指标，没人处理异常也没用。", "Review system health over time.", "可以持续查看运行情况。", "Choose one metric that matters to users.", "先选一个与用户体验有关的指标。"],
 [/contains the compiler|programming language compiler|编译器/i, 1, "compiler internals", "编译器源码", "explore compiler code", "研究编译器实现", "Explore compiler source code", "读懂编译器源码", "Check the version you are reading.", "先确认正在读的版本。", "Study the implementation behind compilation.", "可以沿着实际实现了解编译过程。", "Start with a short input program.", "从一段短程序的编译过程开始。"],
 [/\btesting framework|test runner|testing library|end.to.end test|自动化测试/i, 2, "testing", "自动化测试", "run automated tests", "运行自动化测试", "Automate software tests", "自动运行软件测试", "Coverage gaps still matter.", "用例没覆盖到的问题不会自己暴露。", "Repeat the same checks after each change.", "同一项检查可以反复执行。", "Test one common action first.", "先为一个常用操作写用例。"],
 [/database engine|SQL database|embedded database|数据库引擎/i, 2, "data storage", "数据存储", "work with databases", "操作数据库", "Work with a database", "用数据库管理数据", "Check recovery requirements first.", "先确认读写需求和恢复方案。", "Store and retrieve application data.", "可以把数据集中存取。", "Start with a single record.", "从写入和读回一条记录开始。"],
 [/machine learning|deep learning|机器学习|训练模型/i, 1, "machine learning", "机器学习", "work with machine learning models", "使用机器学习模型", "Work with machine learning models", "使用机器学习模型", "Validate results on your own data.", "效果要用自己的数据验证。", "Try a small modeling experiment.", "适合做小规模模型试验。", "Start with examples you can check.", "先找一组已知答案的输入。"],
 [/\bLLMs?\b|language models?|语言模型/i, 1, "language models", "语言模型", "work with language models", "使用语言模型", "Work with language models", "使用语言模型处理文本", "Verify generated text before publishing.", "生成结果仍需核对。", "Evaluate model output on your own text.", "可以用自己的文本试验模型表现。", "Try a passage you can check.", "从一段容易核对的文字开始。"],
 [/UI components?|user interfaces|组件库/i, 3, "user interfaces", "界面开发", "build interfaces such as buttons and forms", "制作按钮、表单等用户界面", "Build user interfaces", "开发用户界面", "Check keyboard access too.", "界面能显示还不够，要检查键盘操作。", "Work on a single interaction first.", "可以从一个交互组件开始开发。", "Try the different states of one button.", "先试一个按钮的不同状态。"]
]
export const qualifiers=[
 [/type safe.{0,32}Store for Vue/i, "A type-safe store for Vue.", "给 Vue 提供类型安全的状态仓库。", "state management"],
 [/no providers are needed/i, "The hook works without a provider.", "使用这个 Hook 不必再套 Provider。", "state management"],
 [/HTTP request library for Node.js/i, "Make requests from Node.js.", "可以从 Node.js 发起请求。", "HTTP requests"],
 [/extending the latest React features/i, "Build on React for a full-stack app.", "在 React 的基础上搭建全栈应用。", "web apps"],
 [/Python web framework/i, "Write the web app in Python.", "能用 Python 写 Web 应用。", "web apps"],
 [/JavaScript package manager/i, "It manages JavaScript packages.", "用来管理 JavaScript 项目里的软件包。", "dependencies"],
 [/across multiple hosts.{0,130}scaling/i, "Deploy and scale across multiple hosts.", "可以跨多台主机部署和扩缩应用。", "container orchestration"],
 [/code editing, navigation.{0,85}debugging/i, "Move between editing, navigation and debugging.", "可以在编辑、导航和调试之间切换。", "code editing"],
 [/query, visualize, alert on/i, "Query metrics, visualize them and set alerts.", "可以查指标、画图表、设告警。", "monitoring"],
 [/contains the compiler, .{0,16}standard library/i, "The compiler and standard library live together.", "编译器和标准库放在同一仓库里。", "compiler internals"]
]
export function jobBrief(body,prose,base,overviewProse=prose){
 const {zh,short}=base,idx=zh?1:0
 // Only classify primary project identity from the opening 1-3 overview sentences, never deep sub-feature bullets.
 const pool=(overviewProse?.length?overviewProse:prose).slice(0,3)
 const intro=pool.join(' ').slice(0,520)
 if(!intro)return
 const primaryOnlyJob=new Set(['language models','dependencies'])
 const job=jobs
  .map(j=>{
   const scope=primaryOnlyJob.has(j[2])?(pool[0]||''):intro
   if(j[2]==='language models'&&/\b(?:multi-LLM|LLM\s+(?:support|gateway|routing|proxy))\b/i.test(scope))return {j,pos:-1,line:''}
   return {j,pos:positiveIndex(j[0],scope),line:(primaryOnlyJob.has(j[2])?pool.slice(0,1):pool).find(l=>positiveMatch(j[0],l))}
  })
  .filter(x=>x.pos>=0&&x.line)
  .sort((a,b)=>a.pos-b.pos)[0]?.j
 if(!job)return
 const [re,style,...phrases]=job
 const [topic,task,headline,...voices]=phrases.filter((x,i)=>i%2===idx)
 const fullIntro=body.slice(0,2200)
 const hitPos=positiveIndex(re,fullIntro)
 const q=qualifiers.find(([r,,,type])=>type===phrases[0]&&r.test(fullIntro)&&(hitPos<0||Math.abs(fullIntro.search(r)-hitPos)<260))
 const primaryEvidence=pool.find(l=>positiveMatch(re,l))||prose.find(l=>positiveMatch(re,l))
 if(!primaryEvidence)return
 const qEvidence=q&&(prose.find(l=>rTest(q[0],l))||fullIntro.match(q[0])?.[0])
 const evidence=[...new Set([primaryEvidence,qEvidence].filter(Boolean))]
 const feature=q?q[idx+1]:zh?'可以用它来'+task+'。':'Use it to '+task+'.'
 const question=zh?'你在'+task+'时，最想简化哪一步？':'What would simplify how you '+task+'?'
 const specific=q&&[
  ['Type-safe shared state for Vue','在 Vue 中共享类型安全的状态'],
  ['Share state without a provider','无需 Provider 就能共享状态'],
  ['Send HTTP requests from Node.js','从 Node.js 发起 HTTP 请求'],
  ['Build full-stack apps with React','用 React 开发全栈应用'],
  ['Build web apps in Python','用 Python 开发 Web 应用'],
  ['Manage JavaScript packages','管理 JavaScript 软件包'],
  ['Deploy and scale apps across hosts','跨主机部署和扩缩应用'],
  ['Edit, navigate and debug code','在同一编辑器中查找、修改和调试代码'],
  ['Query metrics and set alerts','查询指标、绘制图表和设置告警'],
  ['Read compiler and standard library source','查看编译器与标准库源码']
 ][qualifiers.indexOf(q)]?.[idx]
 return {...base,kind:'job',category:phrases[0],style,topic,voices,feature,evidence,verified:true,
  audience:zh?'需要'+task+'的人':'People who '+task,pain:voices[0],
  titles:[specific||headline,short+' · '+topic,question],question}
}
const rTest=(r,s)=>r.test(s)
