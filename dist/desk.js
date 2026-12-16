// Longer posts are composed from independent, evidence-gated paragraphs.
// Slots distinguish a practical walkthrough, a reader use case and a caveat.
// Examples are recommendations, never attributed to a release or a benchmark.
const sections={
 components:[
  ['use',[/without rewriting existing code|designed for gradual adoption/i,/components that manage their own state/i],
   '拿购物车里的数量选择器来说，点一次加号，数量和小计都要变；减到只剩一件时，减号还得变灰。如果分别用几段脚本改数字、改价格、改按钮，换一种操作顺序就可能漏掉其中一项。',
   'Consider a quantity picker. One click changes the count and subtotal. At one item, the minus button should also turn off. Keeping three separate updates in sync is easy to get wrong.'],
  ['how',[/views for each state/i,/update.{0,60}components when (?:your )?data changes/i],
   '可以只把商品数量记为状态，让组件根据数量和单价算出小计，再用数量是否等于一来决定减号能不能点。这样无论用户点加减号还是直接输入数量，两种操作都能沿用同一套显示规则。',
   'Store the quantity and derive the subtotal and disabled state from it. Typing a count and clicking a button can then use the same rendering rules.'],
  ['decision',[/gradual adoption/i,/existing project/i],
   '接入旧页面时，可以先给数量选择器留一个独立的位置，商品图片和详情仍由原来的代码显示。先测试加购、减少和清空，再决定要不要把整行商品也改成组件。',
   'Give the picker its own container and leave product images and descriptions alone. Test adding and removing items before deciding whether to convert the whole row.'],
  ['limit',[/JSX is not required/i,/HTML-like syntax/i],
   '长得像 HTML 的写法叫 JSX。它能把显示内容和变量放在一起读，但并非必需。要在已有工程里照着示例写，先确认构建工具能处理 JSX。',
   'JSX is optional. Before using this HTML-like syntax in an existing project, check that your build supports it.']
 ],
 voice:[
  ['use',[/multilingual speech recognition/i,/language identification/i],
   '整理多语言访谈时，可以先挑一段包含两位说话人的录音，把转写结果和原声放在一起看。先核对说话内容，再检查专有名词和数字，确认后再把关键句放进文章。',
   'For an interview, compare a short transcript with the original recording. Verify the wording, names and numbers before using a quotation.'],
  ['decision',[/speech translation/i],
   '模型也支持语音翻译。要保留原话时先转写，需要跨语言理解时再看译文。做公开引用时，建议保留对应的原始片段以便核对。',
   'Speech translation is also supported. Use transcription when the original wording matters and retain the clip for checking quotes.']
 ],
 sketch:[
  ['example',[/wireframes/i,/collaborative/i],
   '评审页面流程时，先用几个方框标出用户会经过的页面，再给成功和失败两种结果分别连线。大家在同一张白板上直接调整顺序，比单独发几张不同版本的截图更容易确认改动。',
   'For a design review, sketch the screens for both success and failure paths. Reorder them on the shared board so everyone sees the same draft.'],
  ['decision',[/\.excalidraw.{0,12}JSON file/i,/PNG, SVG/i],
   '确认流程后，PNG 可以配进评审说明，SVG 适合需要缩放的图。后续如果还要改箭头、文字或布局，记得把原始画板另存为 .excalidraw 文件。',
   'Use a PNG in review notes or SVG when the graphic needs to scale. Keep the .excalidraw file for future changes to text, arrows and layout.'],
  ['how',[/React component/i,/embed the editor/i],
   '希望在自己的应用里保留绘图功能，还可以通过 React 组件嵌入编辑器。动手接入前，先明确哪些人能改图，以及改完以后在哪里保存。',
   'A React component lets apps embed the editor. Decide who can edit and where changes should be saved before integrating it.']
 ],
 search:[
  ['example',[/regex pattern/i,/recursively searches/i],
   '例如，准备重命名一个函数时，可以先从项目根目录搜索函数名，把匹配的定义和调用位置列出来。只需要找特定写法时，再用正则缩小范围。文本匹配也可能包含注释，修改前要逐条确认。',
   'Before renaming a function, search for its name from the project root. Narrow the matches with a regular expression and review comments separately from call sites.'],
  ['how',[/gitignore rules/i,/hidden files/i,/binary files/i],
   '默认过滤会影响结果范围。日常查源码时，忽略构建目录可以少看很多无关匹配。如果目标是配置文件或生成的内容，就得先确认那些文件有没有被排除。',
   'Default filtering keeps ignored build output out of routine searches. If you need a generated file or hidden configuration, first check what the filter excluded.']
 ],
 compute:[
  ['use',[/LLM inference in C\/C\+\+/i,/locally and in the cloud/i],
   '准备把模型接进应用时，可以在候选环境里使用相同模型、输入和生成长度，分别记录首次响应时间、连续生成速度和内存占用。这样得到的数字才方便比较，也能看出自己的任务更受哪项资源限制。',
   'Compare candidate environments with the same model, prompt and output length. Record time to first response, generation speed and peak memory for your workload.'],
  ['decision',[/wide range of hardware/i],
   '本地试验先看设备能否装下模型，线上服务还要考虑并发请求。单条短输入的结果不能代表多个人同时使用时的表现，选部署方案前最好再测一次真实请求长度。',
   'For local use, check model size against available memory. For a service, test concurrent requests at realistic input lengths before choosing a deployment.']
 ],
 api:[
  ['example',[/type hints/i,/interactive.{0,16}documentation/i],
   '比如给商品查询接口加一个整数参数，先在交互文档里提交正常编号，再试一次类型不符的输入。调用方能直接对照参数定义检查请求，开发者也能据此补充示例和错误说明。',
   'Try an integer product ID in the interactive docs, then send a value of the wrong type. Use the results to improve examples and error descriptions.']
 ],
 build:[
  ['example',[/\bHMR\b|hot module replacement/i,/optimized build/i],
   '开发服务器让你在电脑上预览正在修改的页面。打包后，用本地静态服务器打开生成的网页，点一下按钮，检查跳转的页面能不能打开，图标和字体能不能正常加载。',
   'During development, check which edits appear immediately. Before release, open the production output and check routing, asset paths and styles again.']
 ],
 format:[
  ['how',[/parsing your code/i,/maximum line length/i,/wrapping code/i],
   '排版时先解析代码，再参考期望行宽选择换行位置。比如希望每行约 80 个字符，实际排出的行可能更短，也可能更长。',
   'The formatter parses the code and prints it again with line length in mind. A long call can split across lines as arguments are added, without anyone manually moving the closing parenthesis.'],
  ['example',[/reallyLongArg\(\)/,/omgSoManyParameters\(\)/,/IShouldRefactorThis\(\)/,/isThereSeriouslyAnotherOne\(\)/],
   '比如计算订单总价，要把商品金额、运费、税费和优惠金额传给同一个函数。这四个参数原来挤在一行，排版后可以各占一行。数值和顺序都没变，找运费时却容易多了。',
   'A line of code that calculates an order total can put four inputs on separate lines. The price, shipping, tax and discount stay in order, and shipping is easier to spot.'],
  ['use',[/JavaScript/i,/TypeScript/i,/JSON/i,/Markdown/i],
   '这对同时维护前端代码、配置文件和项目文档的团队尤其有用。JavaScript、TypeScript、JSON 和 Markdown 都在支持列表里。可以先把一种文件接入工作流，确认效果后再扩大范围。',
   'A team working across JavaScript, TypeScript, JSON and Markdown can use the same tool for all four. Start with one file type and review the changes before expanding coverage.'],
  ['decision',[/on-save/i,/pre-commit/i,/CI environments/i],
   '要在保存时看到结果，先在编辑器中选好格式化工具，开启「保存时格式化」。团队还可以在提交前统一排版，或者在合并代码前自动检查格式。',
   'Choose the formatter in your editor and enable format on save. Teams can also format before committing or check formatting automatically before merging.'],
  ['limit',[/opinionated code formatter/i],
   '已有项目建议把第一次批量格式化和功能修改分开提交。这样评审者可以单独确认排版变化，再看真正改了哪些行为。格式检查也替代不了测试，尤其是修改了分支条件或返回值时。',
   'Separate the initial formatting pass from feature work. Reviewers can then check behavior changes on their own. Formatting still leaves correctness to tests.']
 ],
 wechat:[
  ['use',[/即时渲染为微信图文/,/Mermaid 图表/],
   '写一篇接口教程，正文里通常有几个小标题、一段请求示例和一张流程图。用同一份 Markdown 保存这些内容，改了步骤顺序，就在原稿里同步改图和说明。预览时可以直接检查每段解释是否还紧挨着对应的代码。',
   'A tutorial might include headings, a request example and a flowchart. Keep them together in the same draft. When the steps change, update both the explanation and the diagram and check their placement in the preview.'],
  ['how',[/数学公式（KaTeX）/i,/Mermaid 图表/i,/PlantUML/i],
   '流程图可以用 Mermaid 描述，已有的 PlantUML 图也能用。写算法文章时，数学公式可以交给 KaTeX 渲染。这样修改一个变量名或一条流程分支时，就能直接改源文本，再对照预览检查结果。',
   'Write a flowchart in Mermaid, use a PlantUML diagram, or typeset formulas with KaTeX. Edit a variable name or a branch in the source text and check the updated preview.'],
  ['example',[/代码块提供多种高亮主题/,/可自定义主题色与 CSS/],
   '选高亮主题时，建议先贴一段包含函数名、字符串和注释的真实代码。重点看浅色背景上的注释能不能读清，再检查最长一行。常用配色可以通过主题色和 CSS 调整，给同一系列的文章保留一致的样式。',
   'Compare themes on a real snippet with comments and strings. Check contrast and line wrapping first. Custom colors and CSS can keep a series of articles visually consistent.'],
  ['decision',[/内置本地草稿管理/,/内容自动保存/,/登录账户后可同步编辑器偏好/],
   '写到一半离开也没关系，草稿会自动保存在本地。换电脑时要注意，登录后可同步的是编辑器偏好。重要稿件建议另外导出一份，再到另一台设备上确认内容完整。',
   'Local drafts save automatically. Sign-in syncs editor preferences, so export important drafts before moving to another computer.'],
  ['limit',[/支持文件导入与导出/,/支持多种图床/],
   '如果已经在别处写好了文章，可以先导入一篇试排。带截图的教程还要检查图床配置和图片能否打开。最后用手机读一遍，确认公式、代码和图注没有超出屏幕。',
   'Import an existing post to test the workflow. Check hosted images and preview the final layout on a phone, especially wide formulas and code.']
 ],
 wsgi:[
  ['example',[/save this as app\.py/i,/flask run/i,/def hello\(\)/,/Hello, World!/],
   '把示例程序存为 app.py。要在本机启动它，运行 flask run，再打开首页，就能看到「Hello, World!」。把 hello 函数的返回值换成项目名称，再次访问这个路径，就能观察到响应内容的变化。',
   'Save the example in app.py and start the server with flask run. Visiting the home page returns Hello, World! Change the return value of hello and check the response again.'],
  ['how',[/@app\.route/,/Python web/i],
   '装饰器指定处理哪个地址，函数决定访问这个地址时给用户看什么。可以给原型再加一个 /about 页面，分别访问两个路径，看看它们怎样对应到不同的函数。',
   'The decorator selects the URL and the function supplies the response. Add an /about page to the prototype and compare the two paths.'],
  ['decision',[/doesn.t enforce any dependencies or project layout/i,/extensions provided by the community/i],
   '做内部小工具时，可以先写出能用的页面，等确定需要哪些功能后再选社区扩展。项目没有固定的目录布局要求，也意味着团队最好提前约定路由、配置和测试放在哪里，避免每增加一个接口就重新讨论一次。',
   'For a small internal tool, build a working page before choosing community extensions. With no enforced project layout, teams should agree on where routes, configuration and tests belong.']
 ],
 route:[
  ['example',[/app\.get\(/i,/res\.send\(/i],
   '例如，给一个小工具加一个状态页，可以用 GET /status 返回一行状态说明。把路径和返回值放在一起，调试时就能分别检查请求是否进了正确的路由、响应是不是预期内容。',
   'For a status page, try returning a short message from GET /status. Check that the request reaches the right handler and that the response matches your expectation.'],
  ['decision',[/middleware/i,/routing/i],
   '加入更多接口后，再看哪些逻辑需要复用。比如每条路由都需要记录请求信息，就可以考虑放进中间件，把各个处理函数留给具体业务。',
   'When several routes need request logging, consider shared middleware so that each handler stays focused on its own response.']
 ],
 markdown:[
  ['example',[/parsing markdown/i,/does not sanitize.{0,20}output HTML/i],
   '比如给评论区做预览，可以先用一段包含标题和列表的 Markdown 检查渲染结果。接着单独验证不可信内容有没有经过过滤。预览排版正确，只能说明解析成功，无法证明输出适合直接插入页面。',
   'For a comment preview, check that headings and lists render correctly. Test the sanitization step separately before displaying posts from other people.']
 ]
}
// Keep article-only evidence out of the short platform formats.
const articleSections={
 'Python dependencies':[
  ['use',[/manages project dependencies and environments/i,/lockfiles/i,/workspaces/i],
   '一个 Python 项目交给同事时，光发一份依赖名清单，很难说明当时具体装了哪些版本。uv 可以管理项目依赖和运行环境，也提供锁文件和工作区支持。前者记录解析结果，后者适合把关联的项目放在一起管理。',
   'uv manages project dependencies and environments with lockfiles and workspaces. Compare the declared packages with the resolved versions.'],
  ['example',[/uv init example/i,/uv add ruff/i,/uv run ruff check/i,/uv lock/i,/uv sync/i],
   '先在一个练习项目中安装代码检查工具 Ruff，命令是 uv add ruff。要让它按项目环境检查代码，运行 uv run ruff check。检查报告里如果列出了文件名和行号，就可以回到对应位置查看问题。打开项目声明和锁文件，分别找出允许安装的版本范围和实际选定的版本。',
   'In a practice project, add the Ruff code checker, run its check in the project environment and compare the declared requirements with the lockfile.'],
  ['how',[/uv lock/i,/uv sync/i,/manages project dependencies and environments/i],
   '再试一次交接。把项目声明和锁文件一起放到另一份练习目录，用 uv sync 同步环境，然后对同一份源码执行相同的检查。若两边结果有差异，先核对 Python 版本和锁文件，再比较检查工具自身的配置。',
   'Use uv sync in another working copy and repeat the same check. Compare Python versions, lockfiles and tool configuration if results differ.'],
  ['decision',[/uv python pin 3\.11/i,/manages dependencies and environments for single-file scripts/i,/uv run example\.py/i],
   '只有一个小脚本时，可以把依赖写进脚本并单独运行。多人维护、需要约定解释器版本的项目，则可以参考 uv python pin 的例子，先把选用的 Python 版本写清楚。',
   'A standalone script can carry its dependencies. For a shared project, choose a specific Python version.'],
  ['limit',[/uvx/i,/ephemeral environment/i,/uv tool run/i],
   '临时试用命令行工具又是另一种需求。uvx 可以在临时环境中运行工具。如果一次检查会成为每次提交都要做的步骤，就值得把它纳入项目依赖，让团队其他人也能看到版本约定。',
   'uvx runs a tool in an ephemeral environment. For a recurring project check, consider declaring the tool in the project.']
 ],
 components:[
  ['platform',[/render on the server using Node/i,/power mobile apps using React Native/i],
   '项目介绍还列出了 Node 服务端渲染和 React Native 移动应用。浏览器示例里的页面容器属于网页环境。',
   'For other platforms, consider server rendering with Node or mobile apps with React Native. The example on this page targets the browser.']
 ],
 voice:[
  ['example',[/model\.transcribe\(/i,/sliding 30-second window/i,/transcribe\(\) method reads the entire file/i],
   '在 Python 中，负责把录音转成文字的方法叫 model.transcribe。它会读入整个文件，再以每段 30 秒的方式向前移动，逐段处理。可以挑一段在半分钟附近恰好有人说话的访谈，听听跨过这个位置的句子，核对文字里有没有漏掉半句或重复的词。',
   'The Python transcribe example reads the whole file and uses a sliding 30-second window. Check a sentence that crosses the first window against the recording.'],
  ['how',[/translate.{0,40}speech into English/i,/task translate/i,/turbo.{0,30}not trained for translation/i],
   '如果交付的是英文译稿，要先分清转写和翻译。例如把日语录音译成英文，注意名为 turbo 的模型没有针对翻译任务训练。可以先选一句知道原意的话，检查输出语言，再决定是否处理整段访谈。',
   'For an English translation, first check the output language on a familiar sentence. The turbo model was not trained for translation.'],
  ['limit',[/performance varies widely depending on the language/i],
   '项目说明指出，不同语言上的表现有差异。挑选测试录音时，最好覆盖实际采访中会出现的口音、语速和背景声，分别记录听错的人名、金额和日期。只有一个平均分，很难判断哪一种错误最值得优先复核。',
   'Accuracy varies by language. Include the accents and background sounds in your own recordings, and track name and number errors separately.']
 ],
 search:[
  ['use',[/search specific types of files/i,/rg -tpy foo/i,/limits your search to Python files/i],
   '要只找 Python 文件里的待办标记，运行 rg -tpy TODO。再运行 rg TODO，对照哪些结果来自文档。',
   'To find reminders only in Python files, run rg -tpy TODO. Compare with rg TODO to see which matches were in documentation.'],
  ['decision',[/search specific types of files/i,/rg -Tjs/i,/JavaScript/i],
   '也可以从相反方向缩小范围。只想排除 JavaScript 文件时，可加上 -Tjs。两种方式适合不同问题：只改 Python 实现时，可以只看这一类；要检查其他语言和文档里的用法时，可以先排除已经核对过的 JavaScript 文件。',
   'Use -Tjs to exclude JavaScript files. Excluding a reviewed file type leaves other languages and documentation in view.'],
  ['limit',[/recursively searches/i,/regex pattern/i,/gitignore rules/i],
   '结果是空的，可以先把搜索词缩成一小段确定存在的普通文字，确认自己站在正确的目录，再逐步加回表达式和文件类型限制。每次只改一个条件，才能知道是哪一层筛掉了目标文件。',
   'Start with a known literal in the intended folder. Restore the pattern and file filters one at a time to find which condition removed the match.']
 ],
 format:[
  ['check',[/re-printing/i,/wrapping code/i,/pre-commit/i],
   '有个小实验能帮团队定位配置差异。先用编辑器格式化同一个文件，再用项目约定的提交前检查处理一次。第二次如果还出现换行变化，就先核对两处使用的版本和配置，免得每次保存都把上一步的排版改回去。',
   'Format one file in the editor and compare it with the pre-commit result. If wrapping changes again, check versions and configuration.']
 ],
 wechat:[
  ['check',[/Mermaid 图表/,/代码块提供多种高亮主题/],
   '比如写一个登录教程，把「验证失败」这条线从首页改回输入框，顺手对照代码示例中的失败处理。如果插图已经画成重试，文字却还在说进入首页，读者照着操作就会走错。发稿前把图和代码放在一起读一遍，能发现这种漏改。',
   'For a sign-in tutorial, reroute a failed attempt to the form. Compare the arrow with the code and the explanation before publishing.']
 ],
 wsgi:[
  ['use',[/save this as app\.py/i,/flask run/i,/return [\x22']Hello, World!/i],
   '可以把示例改成一个店铺介绍页。先在首页返回店名，另外加一条路径显示营业时间。分别打开两个地址，再修改其中一个函数的返回值，重启后回到两个页面，核对哪一处应该变化、哪一处应该保持原样。',
   'Show a store name on the home page and opening hours on another route. Change one return value and verify the other page stays the same.'],
  ['limit',[/doesn.t enforce any dependencies or project layout/i,/extensions provided by the community/i],
   '等到需要修改店名时，再列出必须持久化的字段。可以用店铺改名的例子检查流程：改完以后刷新页面，新店名应该还在。这个要求需要额外的数据存储，最初返回固定文字的示例还做不到。',
   'A fixed string cannot store changes to the store name. Check whether the new name survives a reload once you add persistence.']
 ],
 route:[
  ['how',[/app\.listen\(3000/i,/app\.get\(\s*['"]\/['"]/i,/res\.send\(['"]Hello World/i],
   '这个示例在本地使用 3000 端口。启动示例后，在浏览器打开 http://localhost:3000/，应该能看到 Hello World。先保留首页路径，只改 res.send 的内容，重启后刷新。接着保留返回内容，把路径改为 /hello，再比较两个地址各能看到什么。',
   'The example listens on port 3000. Change the greeting and reload the root after restarting. Next move the handler to /hello and compare both URLs.'],
  ['use',[/HTTP helpers/i,/redirection, caching/i],
   '路由以外，项目还提供重定向和缓存相关的 HTTP 辅助功能。比如状态页换了地址，可以先约定旧链接要去哪里，检查浏览器最终打开的页面，再查看第一次请求返回的状态和目标地址。只看最后一屏，容易把跳转和原地返回混为一谈。',
   'HTTP helpers cover redirection and caching. If a status page moves, inspect the first response as well as the final URL.'],
  ['limit',[/does not force you to use any specific ORM or template engine/i,/View system supporting/i],
   '要把一行文字做成完整页面，模板引擎由项目自行选择，数据访问层也没有被绑定到特定的 ORM。团队可以先用一个固定值跑通页面，等字段和错误状态确定下来，再决定怎样接数据库和渲染模板。',
   'The project leaves the ORM and template engine open. Try a fixed value first, then decide how to fetch and render data.']
 ]
}
// Use a single fenced example. Never publish attribute values, JSX, or an
// arbitrary code block: only the matched identifiers and safe call signatures.
function componentExample(source,zh,evidence){
 for(const [,block] of source.matchAll(/^```(?:jsx?|tsx?|javascript)[ \t]*\r?\n([\s\S]*?)^```[ \t]*\r?$/gm)){
  if(block.length>3000)continue
  const mount=block.match(/^[ \t]*const (\w{1,24})\s*=\s*createRoot\(document\.getElementById\(['"][\w-]{1,32}['"]\)\)/m)
  const signature=block.match(/^[ \t]*function ([A-Z][a-zA-Z0-9]{1,24})\(\{\s*([a-z][a-zA-Z0-9]{0,20})\s*\}\)/m)
  const render=block.match(/^[ \t]*(\w{1,24})\.render\(\s*<([A-Z][a-zA-Z0-9]{1,24})\s+([a-z][a-zA-Z0-9]{0,20})=\S/m)
  if(!mount||!signature||!render||mount.index>=render.index||mount[1]!==render[1]||signature[1]!==render[2]||signature[2]!==render[3])continue
  const [,component,prop]=signature
  if(/token|password|credential|secret|apikey|ignore|prompt/i.test(signature[0]+mount[0]))continue
  evidence.push(mount[0],signature[0])
  const greeting=/^(HelloMessage|Greeting)$/.test(component)&&/^(name|person)$/.test(prop)
  const what=zh?(greeting?'要在页面上显示一句问候语，可以给一个小组件传入名字。':'先给页面上的一个小组件传入数据。'):
   (greeting?'To display a greeting, pass a name to a small part of the page called a component. ':'Pass a value to a small part of the page called a component. ')
  const summary=what+(zh?'示例里的组件叫 '+component+'，通过 '+prop+' 接收'+(greeting?'名字':'数据')+'。用 createRoot 指定它要显示在哪个位置。':
   component+' receives '+(greeting?'the name':'the value')+' through '+prop+'. Use createRoot to choose where it appears.')
  return {
   role:'example',summary,
   text:summary+(zh?'再调用 render 显示组件。改变传入的值，看看这块区域如何更新。':' Call render to display it. Change the input and compare the result.')
  }
 }
}
export function expand(model,body,prose,source=''){
 const extra=[]
 if(model.kind==='components'){
  const example=componentExample(source,model.zh,model.evidence)
  if(example)extra.push(example)
 }
 const category=model.category||model.kind
 for(const group of [sections,articleSections])for(const [role,patterns,cn,en] of group[category]||[]){
  if(!patterns.every(r=>r.test(body)))continue
  extra.push({role,text:model.zh?cn:en,articleOnly:group===articleSections})
  for(const re of patterns){
   const line=prose.find(s=>re.test(s))||body.match(re)[0]
   if(!model.evidence.some(item=>item.includes(line)))model.evidence.push(line)
  }
 }
 return {...model,extra}
}
