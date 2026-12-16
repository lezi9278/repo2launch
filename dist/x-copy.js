import {synthesizeGeneral} from './purpose.js'
// X has no headline field. Treat the editable heading as the opening line.
// Profiles depend on the analyzer's matched claims, never the repository slug.
// Examples below are suggestions, not testimonials, releases or benchmark data.
function scene(m){
 const {short:n,zh}=m
 const pick=(en,cn)=>zh?cn:en
 switch(m.kind){
 case 'components':{
  // A mention of createRoot isn't enough: require the validated JSX walkthrough.
  const mount=m.extra?.some(x=>x.role==='example'&&x.summary)
  const start=mount?pick(
   'Mount just the quantity picker with '+n+'’s createRoot.',
   '用 '+n+' 的 createRoot，单独挂载购物车的数量选择器。'
  ):pick('Make the quantity picker a '+n+' component.','用 '+n+' 把数量选择器做成一个组件。')
  return pick([
   ['Click + in a cart. The count changes. What about the subtotal?',
    'A new cart control doesn’t need a new product page.',
    'Go from two items to one. Check the minus button.'],
   [start+' Remove the old script updating that field. At $8 each, going from one item to two should take the subtotal from $8 to $16.',
    start+' Derive the subtotal and minus button state from one count. At $8 each, a minimum of one should show $8 and disable minus.',
    start+' Set a minimum of one. Add an item, then remove it. The subtotal should return to the unit price and minus should switch off.']
  ],[
   ['购物车里点一下「＋」，数量变了，小计呢？',
    '给旧页面加个购物车控件，不用把整页重写一遍。',
    '把两件商品减到一件，留意一下减号。'],
   [start+'商品图和详情照旧。记得把原来改数量、算小计的脚本撤掉，别让两套代码同时改这里。拿单价 8 元的商品试试，加到两件，小计应该是 16 元。',
    start+'只存一个数量，小计该显示多少、减号还能不能点，都根据它来算。比如商品单价 8 元，最少买一件。从两件减到一件，小计应回到 8 元，减号也该停用。',
    start+'假设最少买一件。把数量设成 1，小计就该等于单价，减号也该停用。再加一件，小计应该翻倍。这时点一下减号，确认数量和小计都回到原来的值。']
  ])
 }
 case 'format':{
  const demo=m.extra?.some(x=>x.role==='example')
  return pick([
   ['Where’s the one-line fix in all those formatting changes?',
    'Put formatting and the one-line fix in separate commits.',
    demo?'Four arguments on one line. After formatting, one argument per line.':'What changes the first time you hit Save with a formatter on?'],
   ['The first pass with '+n+' can undo hand-aligned spacing. Keep it in its own commit so the actual fix is easy to spot. Run git show on the fix to check that just one line changed.',
    'Try '+n+' on one file and read the diff. Commit the formatting and save again without edits. If the diff stays clean, make the fix. Reviewers can go straight to commit two.',
    'Pick a file with a long function call. Enable '+n+' on save and check the diff for line breaks and indentation. Commit that pass separately, then make your one-line fix.']
  ],[
   ['只修了一行 bug，怎么半个文件都改了？',
    '修 bug 和改排版，不妨分两次提交。',
    demo?'同一个函数调用，四个参数从挤在一行变成了各占一行。':'第一次开保存时格式化，一个文件会变多少？'],
   [n+' 会重新排版，手动对齐的空格也可能被改掉。把第一次格式化的改动单独提交，再动手修那一行 bug。第二次提交后跑一下 git show，看看 diff 里是不是只剩下真正改逻辑的那一行。',
    '老项目接入 '+n+'，先挑一个文件，开保存时格式化，看看 diff。把纯排版的改动单独提交，原样再保存一次。确认没有新改动，再动手修 bug。这样审代码时直接看第二次提交就能找到改了哪行逻辑。',
    '找个现成的文件，打开 '+n+' 的保存时格式化。挑一段参数很多的函数调用，按一下保存，对照 diff 看看换行和缩进变在哪儿。把这次排版单独提交，再改逻辑，两次改动就能分开审。']
  ])
 }
 case 'search':return pick([
  ['rg TODO','Why didn’t that TODO show up in the search?','Looking for unfinished work, not matches in generated files?'],
  ['A search for TODO with '+n+' skips hidden files, binary files and paths covered by .gitignore by default. If a match is missing, check the path against the ignore rules.',
   'Search for TODO from the project root with '+n+'. It follows .gitignore by default, so build output you’ve already ignored stays out of the results.',
   'Put a TODO in a source file and one in an ignored build folder. Search from the root. By default, '+n+' skips the ignored copy.']
 ],[
  ['rg TODO','明明留了个 TODO，怎么搜不到？','想找源码里没做完的事，不想翻一堆编译产物。'],
  ['用 '+n+' 搜 TODO，默认会跳过隐藏文件、二进制文件和 .gitignore 里忽略的路径。结果是空的，先看看目标文件在不在这几类里。',
   '在项目根目录用 '+n+' 搜 TODO，它会一路往子目录里找。构建目录已经写进 .gitignore 的话，里面那些重复的匹配就不会冒出来。',
   '在源码和被 .gitignore 忽略的构建目录里各写一个 TODO。回到项目根目录搜一下，看看 '+n+' 找到了哪一个。']
 ])
 case 'wechat':return pick([
  ['Change one step in a tutorial and the flowchart is already wrong.',
   'A WeChat tutorial with code and a diagram, all in one Markdown draft.',
   'Can you still read that code sample on a phone?'],
  [n+' previews Markdown and Mermaid diagrams as you type. Check the longest line of code on a phone before posting to WeChat. If it gets cut off, split it and check again.',
   'In '+n+', edit the Mermaid diagram right next to the code sample. Rename a step and follow its outgoing arrow in the live WeChat preview. No need to redraw the screenshot.',
   'Paste a code sample and a Mermaid diagram into '+n+'. Rename a step and change the highlighting theme. Check the longest line and the new label in the WeChat preview.']
 ],[
  ['教程改了一步，配图又得重截一遍？',
   '发公众号，正文、代码和流程图可以写在同一份 Markdown 里。',
   '代码和流程图都排好了，放到手机上还看得清吗？'],
  [n+' 能实时预览 Markdown 和 Mermaid 流程图。发公众号前最好拿手机看一眼，代码太长，换个高亮主题也装不下。试着把最长的表达式拆成两行，再看代码末尾和图里的分支标签能不能读全。',
   '在 '+n+' 里，流程图直接用 Mermaid 写在代码示例旁边。改一条连线，微信图文预览就跟着变，少了重新截图、裁图、贴回去这几步。比如给登录流程补一条「密码错误」分支，顺着箭头看它有没有回到登录页。',
   '把教程里最长的一段代码和一张 Mermaid 流程图放进 '+n+'。换个高亮主题，再改一条连线，直接看微信图文预览。检查两处细节：代码最后一个括号能不能看见，流程图上的分支名有没有跟连线挤在一起。']
 ])
 case 'route':return pick([
  ['GET / → Hello World','What actually sends the text back to the browser?','One route, one line of text in the browser.'],
  ['In the '+n+' example, app.get() handles GET / and res.send() returns Hello World. To isolate the two, move the handler to /hello, restart the server and check which URL now shows the greeting.',
   'In '+n+', app.get() picks the path and res.send() supplies the reply. Change Hello World to your own greeting and reload / to see it.',
   'Find res.send(\'Hello World\') in the '+n+' example. Change just the greeting, restart the server and visit /. Same route, new reply. Now move the handler to /hello and try both paths.']
 ],[
  ['GET / → Hello World','浏览器里那句 Hello World 是哪行代码发回来的？','先写个最小的 Node.js 接口，打开首页就能看见结果。'],
  [n+' 的示例用 app.get() 接收首页请求，res.send() 发回 Hello World。真要接收用户输入，别忘了另外做校验。',
   '看 '+n+' 里的两处就够了：app.get() 决定访问哪个路径，res.send() 决定浏览器收到哪句话。改欢迎语不用动路由。',
   '把 '+n+' 示例里 res.send() 的 Hello World 换成你的名字。重启服务，再打开 /，看看页面上写着谁。']
 ])
 case 'wsgi':return pick([
  ['What puts Hello, World! on the home page?','One Python function, one page in the browser.','@app.route("/")'],
  ['In '+n+', @app.route("/") connects the home page to a Python function. Its return value becomes the response. Change the string, restart the app and reload / to check the result.',
   'In '+n+', the function under @app.route("/") returns the page content. Change its return value and the greeting changes. Try returning the current date and reload the page after restarting.',
   'In the '+n+' example, change the string below @app.route("/") from Hello, World! to your name. Restart the app and open / to see it.']
 ],[
  ['浏览器里的 Hello, World! 是从哪儿来的？','写个只显示一句话的首页，一个 Python 函数就够了。','@app.route("/")'],
  ['在 '+n+' 里，@app.route("/") 把首页请求交给下面的函数，函数返回什么，页面就显示什么。第二条路由写在哪个文件里，得自己定。',
   '看 '+n+' 示例里 @app.route("/") 下面那个函数。想改首页的欢迎语，改它返回的那句话就行，目录结构可以以后再定。',
   '把 '+n+' 示例里 @app.route("/") 下面的 Hello, World! 换成你的名字。重启应用，打开首页，看看显示的是谁。']
 ])
 case 'voice':return pick([
  ['You remember one phrase from an interview. Where was it?',
   'Finding a quote is easier when you can search the recording as text.',
   'How well does a transcript handle a guest’s name?'],
  [n+' can identify the language and transcribe the interview. Search the text to narrow it down, then check the exact words and names against the audio.',
   n+' can identify the language and turn the recording into text. Search for the phrase in the transcript instead of replaying the whole interview.',
   'Give '+n+' a short interview clip with a name you know. Check the language it detects, then compare the spelling in the transcript with the original.']
 ],[
  ['记得采访里有句话特别好，偏偏忘了是第几分钟。',
   '找采访原话，搜文字比来回拖进度条方便。',
   '受访者的名字，转写出来会不会错？'],
  [n+' 可以识别语种，把采访转成文字。搜关键词找到那句话以后，引用前再听一遍原声，尤其是人名和数字。',
   '把录音交给 '+n+' 识别语种、转成文字。记得哪几个词就搜哪几个词，找到上下文，再回去核对原声。',
   '挑一小段带人名的采访，让 '+n+' 识别语种并转写。搜一下这个名字，看拼写和原话对不对。']
 ])
 case 'sketch':return pick([
  ['What happens when sign-in fails? Draw that path too.',
   'The login flow changed again. Which screenshot is current?',
   'Two screens and an arrow can be enough for a design review.'],
  ['Use '+n+' to sketch the login flow together. A PNG or SVG in the spec is a snapshot: export again when the flow changes.',
   'Draw the success and failure paths together in '+n+'. Once the arrows make sense, export that same sketch as PNG or SVG for the spec.',
   'Sketch sign-in and the home screen in '+n+'. Ask a teammate to add the failure path, then export the shared drawing as PNG or SVG.']
 ],[
  ['登录成功去首页，密码错了呢？',
   '群里发了好几版登录流程截图，到底看哪张？',
   '开会前先画两个页面，连一根箭头。'],
  ['用 '+n+' 一起把登录流程画出来。放进文档的 PNG 或 SVG 不会跟着白板变，改完流程记得再导出一次。',
   '在 '+n+' 的同一张白板上，把登录成功、失败两条路都画出来。大家改完箭头，直接导出 PNG 或 SVG 放进文档，不用另画一遍。',
   '在 '+n+' 里画出登录页和首页，让同事补上密码错误的分支。最后把这张白板导出成 PNG 或 SVG。']
 ])
 case 'compute':return pick([
  ['Same model, same prompt. Laptop or cloud?','Which setup gets the first word on screen sooner?','Before picking a machine for an LLM, hold the inputs still.'],
  [n+' runs LLM inference in C++ locally and in the cloud. Check that the model fits in memory before treating a local run as an option.',
   n+' runs LLMs locally and in the cloud. Keep model, prompt and output length fixed and compare time to first token against peak memory use.',
   'Run a short prompt locally and in the cloud with '+n+'. Keep the model and output length fixed. Record how long you wait for the first token on each.']
 ],[
  ['同一个模型，同一句提示词，在电脑上跑还是放到云上？','哪边先出第一个字？','给大模型选机器，先把输入固定下来。'],
  [n+' 能在本地和云端做大模型推理。想在自己的电脑上跑，先看内存装不装得下选好的模型。',
   '用 '+n+' 在本地和云端各跑一次。模型、提示词和输出长度都保持一致，把等到第一个词的时间和内存峰值放在一起看。',
   '选一个两边都装得下的模型，用 '+n+' 在本地和云端输入同一句话，分别记下等到第一个词用了多久。']
 ])
 }
}

// A topic alone cannot justify named APIs or outcomes. Use the task as a
// suggested exercise rather than claiming the example ships with the project.
const prompts={
 'user interfaces':['What happens to the Save button after a click?','点完保存，按钮还让不让再点？'],
 'state management':['Change a quantity in the cart. Does the header count agree?','购物车里加了一件，右上角的数字跟着变了吗？'],
 'HTTP requests':['What does your app show when a request fails?','接口没返回想要的结果，页面上显示什么？'],
 'web apps':['What would it take to put one line of text on the home page?','首页只显示一句话，需要写多少代码？'],
 'dependencies':['What else changes when you update one package?','升级一个包，别的依赖也跟着变了吗？'],
 'container orchestration':['Where did that service end up running?','刚部署的服务，最后跑在哪台机器上？'],
 'code editing':['Open a familiar project and find the line you changed yesterday.','打开一个熟悉的项目，找找上次改过的那行代码。'],
 'monitoring':['If the checkout page slows down, who notices first?','结账页面变慢，谁会先发现？'],
 'compiler internals':['What happens to a one-line program during compilation?','一行代码送进编译器，接下来会发生什么？'],
 'testing':['The bug is fixed. How will you know if it comes back?','刚修好的 bug，下次再出现怎么发现？'],
 'data storage':['Write one record. Can you read it back unchanged?','写进去一条记录，再读回来，还是原样吗？'],
 'machine learning':['How well does a model handle your own examples?','换成自己的数据，模型表现怎么样？'],
 'language models':['Give a model a paragraph with a date and a name. Does the summary keep both?','让模型总结一段话，原文的人名和日期还对吗？']
}
const hooks={
 'Browser automation':['One sign-in flow. Does it still work in all three browsers?','同一个登录流程，换个浏览器还能走通吗？'],
 'Data grouping':['One sales total hides which stores had a bad week.','只看总销售额，哪家店卖少了可看不出来。'],
 'Static publishing':['Does a blog post need rebuilding every time someone opens it?','博客文章写好以后，每次有人来看还得重新生成吗？'],
 'Python dependencies':['New Python project, first dependency. How many tools do you need?','新建一个 Python 项目，再装第一个包，需要几种工具？'],
 'Diagrams from text':['Change one line of text and see which arrow moves.','改一行文字，看看流程图里哪根箭头变了。'],
 'Component development':['How do you preview an error state without breaking a real page?','想看报错时的组件，非得让页面真的出错吗？'],
 'Fuzzy search':['You remember a few letters, not the exact filename.','只记得文件名里的几个字母，能搜到吗？'],
 'CSS utilities':['All you wanted was a little more space inside a button.','只想把按钮里的文字往里挪一点。'],
 'Document conversion':['The text survived the conversion. What about the nested list?','换个文档格式，原来的嵌套列表还在吗？'],
 'Typesetting':['How do headings look after a long paper gets typeset?','长论文改标题样式，能不能少改几遍？'],
 'Git ignore rules':['Before the first commit, check what Git is about to include.','第一次提交前，先看有没有把构建目录也选进去。'],
 regex:['Will that pattern still work if it uses a backreference?','这条正则用到了反向引用，换个库还能跑吗？'],
 markdown:['What happens when a comment contains raw HTML?','评论里的 Markdown 夹着 HTML，可以直接展示吗？'],
 barcode:['Can the same library read the barcode and the QR code on a box?','包装上的条形码和二维码，一套库能不能都读？'],
 api:['An API takes an integer ID. What happens if you send text?','接口要的是整数编号，传一段文字会怎样？'],
 fetch:['What does a 404 do after a redirect?','重定向后返回 404，代码会走哪个分支？'],
 http:['The user has already left the page. Why finish the request?','页面都关了，刚才那条请求还要继续吗？'],
 build:['Change a CSS rule. Does the page have to reload?','只调个按钮颜色，需要整页刷新吗？'],
 json:['The API returned a whole object. You only need the id.','接口返回一大段 JSON，只想看里面的 id。'],
 terminal:['Which lines changed in that file?','终端里打开刚改过的文件，能看出动了哪几行吗？'],
 charts:['What changes on a chart when 4 becomes 40?','把数据里的 4 改成 40，图上哪根柱子会变？'],
 ocr:['You have a photo of a receipt. You need the total as text.','手上只有一张小票照片，想把金额抄进表里。'],
 data:['A player just scored. Who’s in first place now?','最后一秒又拿了一分，榜首换人了吗？']
}
function job(m){
 const {zh,short:n,category:c,feature:f}=m
 const topic=prompts[c]?.[+zh]
 if(!topic)return
 const task=f.replace(/^Use it to |^可以用它来/,'').replace(/[.。]$/,'')
 const broad=task!==f.replace(/[.。]$/,'')
 const action=broad?(zh?'用 '+n+' '+task+' 时，':'When you '+task+' with '+n+', '):n+(zh?'：':': ')+f+(zh?'':' ')
 const steps=c==='user interfaces'?zh?[
  '别只看按钮的颜色。只用键盘也应该能完成保存。',
  '把保存按钮分成「保存」「保存中」「重试」三种状态，请求没结束时别让同一份表单提交两次。',
  '先做一个保存按钮。点一次显示「保存中」，失败时改成「重试」。'
 ]:[
  'check whether the Save button works from the keyboard too.',
  'give Save a “Saving…” state so a second click won’t submit the form again.',
  'start with one button. Show “Saving…” on click and “Retry” if the request fails.'
 ]:m.voices
 const bodies=steps.map(s=>action+(broad&&!zh?s[0].toLowerCase()+s.slice(1):s))
 return [[topic,m.titles[0],m.question],bodies]
}
export function xHeadlines(m){
 if(m.kind==='general'){
  const synth=m.profile?synthesizeGeneral(m.name,m.repo,m.profile,m.release,m.zh,m.note,{topic:m.topic,task:m.task}):null
  if(synth?.headlines?.length===3&&new Set(synth.headlines).size===3)return synth.headlines
  const {name,zh,topic,feature}=m
  const briefFeat=feature?Array.from(feature.replace(/[。！!.]+$/,'')).slice(0,36).join(''):topic
  return [...new Set(zh?[
   `${name}：${briefFeat}`,
   `${name} · ${topic}`,
   `了解 ${name} 的功能定位与用法`
  ]:[
   `${name} — ${briefFeat}`,
   `${name} · ${topic}`,
   `What ${name} does and how it works`
  ])].slice(0,3)
 }
 const card=scene(m)||(m.kind==='job'&&job(m))
 if(card)return card[0]
 const first=hooks[m.kind]?.[+m.zh]||hooks[m.category]?.[+m.zh]||m.voices[2]
 return [...new Set([first,m.question,m.voices[0],...m.titles])].slice(0,3)
}

// Suggestions tied to the matched task. Drop the whole extra step if space is
// tight. Never clip a command, a claim, the selected opener or the project URL.
const checks={
 'JavaScript toolkit':['Compare failures against the old setup.','把原有环境和新环境的测试结果放在一起看，先查只在其中一边失败的用例。'],
 'React data fetching':['Change a value and watch when it replaces the cached one.','试着改一次商品价格，再打开同一页，记录先显示了哪个价格、什么时候才换成新值。'],
 'CLI benchmarking':['Use the same file and separate cold starts.','拿同一个文件做输入，把首次启动和后续运行分开记录，再比较两组数据的中位数。'],
 'Terminal spinner':['Label the download and extraction steps separately.','比如下载和解压都需要等待，分别写上正在处理哪个文件，留意提示是否在切换步骤时更新。'],
 'Git in the terminal':['Edit two files and check which one is staged before committing.','在练习仓库里改两个文件，只暂存其中一个。提交前逐个检查差异，看看另一个文件有没有混进来。'],
 'Vim plugin management':['Disable the plugin and check the same shortcut again.','选一个快捷键，加载插件前后各试一次，再停用插件，确认按键恢复原来的行为。'],
 'Directory listings':['Check whether a folder stands out next to a file of the same color.','把文件和目录放在一起，分别换上深色、浅色背景，看看颜色相近的项目还分不分得清。'],
 'Python command lines':['Check which options appear only on the child command.','把共用参数和子命令独有的参数分开，检查帮助页能不能让第一次使用的人找到各自的写法。'],
 'REST prototyping':['Test the list view with an empty array too.','再把列表换成空数组，检查页面是否显示空状态，别让用户一直等着加载。'],
 'Web tooling':['Fix just the spacing and see which warning remains.','先只改缩进，看看还剩哪条提示。再改可疑的那行代码，对照两次检查结果。'],
 'Data grouping':['Add the store totals back up and check them against the original table.','把各家店的合计数再加起来，和原表总数对照。两边对不上时，先看有没有漏掉店名为空的记录。'],
 'Static publishing':['Change the title, rebuild and check the page and the index.','把文章标题改一次，重新生成后检查正文页和目录页，看看两处标题是否都已更新。'],
 'Open models':['Fix the model and output length. Time the first token separately from the full response.','两次都选同一个模型，限定相同的输出长度。把等到第一个字的时间和等完整段回复的时间分开记，再对比。'],
 'Code runtime':['Add a dependency you use daily and compare the output with your current setup.','挑一个项目里每天都会用到的依赖，在新旧环境中给它传入同一组数据，核对输出和错误信息。'],
 'Typesetting':['Add a long section title near a page break and see where the following paragraph lands.','在接近分页的地方放一个长标题，看看换行后第一段在哪一页，再检查目录里的页码有没有跟着变。'],
 'JavaScript charts':['Leave one date out, then put it back with a value of zero. Check whether the chart makes those two cases look different.','拿一周的数据，先去掉周三的记录，再把周三的数值填成零。对照两张图，看看读者能不能分清当天没有记录和当天数值为零。'],
 'GitHub practice':['Edit the README in your copy and compare it with the original. Check the owner name in each URL.','只在自己的副本里改一行 README，分别打开这两个仓库，核对地址中的用户名，再看哪一个页面上出现了这行改动。'],
 'Vim plugins':['Choose a shortcut you rely on and try it in both editors with the same file. Check the resulting edits side by side.','选一个常用插件，在两个编辑器里打开同一份文件，分别按一次最常用的快捷键。再比较文件内容和光标位置，看看操作习惯能不能保留。'],
 'Module packaging':['Try the loader your app actually uses. Check which name the module exposes before moving it into the full build.','把项目实际用到的加载器放到空白页里，先只加载这一个模块。核对导出的名称，再接回原来的页面，看看调用方式是否需要调整。'],
 'Python HTTP requests':['Compare a known record with a missing one. Check the status and the response body for both.','先请求一条存在的记录，再换成没有对应数据的编号。把两次请求的状态码和响应内容放在一起，看看失败时该如何提示。'],
 'Component compiler':['Change the text on one button, rebuild and compare the generated code. Then try the click handler.','只改按钮上的一个词，重新编译，对照两次生成的代码。再点一下按钮，确认文案变了，原来的点击行为还在。'],
 'JavaScript runtime':['Read a file whose name contains a space on two systems. Check the path and compare the results byte for byte.','选一个名字里带空格的文件，在两种系统上运行相同的读取脚本。分别记录解析出来的完整路径，再逐字节对照两次读取的内容。'],
 'Component development':['Try a long label in the loading state and check that the button keeps its width.','给加载中的按钮换一段长文案，先单独看按钮宽度，再放回表单里检查相邻的输入框有没有被挤开。'],
 'Object storage':['Compare the file size and checksum before upload and after download. Repeat with a key containing spaces.','在测试目录里上传一个文件，下载后比对文件大小和校验值。再给文件名加一个空格，重复一次，检查路径处理有没有变化。'],
 'Fuzzy search':['Use two nearly identical filenames in different folders and compare the first matches.','在两个目录里各放一个名字相近的文件，只输入几个共同的字母。再加一个有区别的字母，看看结果顺序怎么变。'],
 'File search':['Create two files with the same name in separate folders. Check the paths in the result before opening either one.','在两个子目录里放两个同名文件，再从上层目录搜索一次。核对返回的完整路径，确认两份都能找到，也能区分哪份是要打开的文件。'],
 'Python interpreter':['Follow one build command into the source tree. Match its input file with the artifact it produces.','顺着构建说明挑一条命令，回到仓库里找到对应的源文件，再核对生成的文件名和输出位置，看看这一步具体做了什么。'],
 search:['Put a TODO in both a source file and an ignored folder.','可以做个对照：在源码和被忽略的构建目录里各写一个 TODO，再从根目录搜一次，核对结果里的路径。'],
 route:['Move the route to /hello, restart the server and try both paths.','再把路径从 / 改成 /hello，保留原来的返回内容。重启服务，分别访问这两个地址，看看哪一个能收到欢迎语。'],
 wsgi:['Keep the string and change the path to /hi.','再试试保留返回值，只把路径改成 /hi。重启后分别访问首页和 /hi，看欢迎语跟着哪一处改动走。'],
 voice:['Listen to the sentence before it, too.','比如把「十五」听成「五十」，整句话的意思就变了。可以把数字和前后各一句连起来听，再决定怎么引用。'],
 sketch:['Label the retry path and trace it back to sign-in.','再给重试的箭头标上「重新输入」，从报错提示一路走回登录页，看看中间有没有漏掉需要用户操作的步骤。'],
 compute:['Time cold starts separately.','第一次加载模型花的时间单独记。等模型加载完再测几次，把首次启动和后续请求分开比。'],
 regex:['Try a repeated word and two different words as a control.','可以用两个相同的词做正例，再换成两个不同的词做对照，核对匹配位置和结果。'],
 markdown:['Compare the generated HTML with the version you display.','拿一段带加粗标记和原始 HTML 的评论，分别对照转换结果和最终展示内容。'],
 barcode:['Check a flat label and a curved one under the same light.','在同一盏灯下拍一张平整的标签，再拍一张贴在瓶身上的标签，对照识别出的编号。'],
 api:['Send 42 and then abc to the same endpoint. Compare the responses.','给同一个接口先传 42，再传 abc，对照两次返回的状态码和字段提示。'],
 fetch:['Compare a direct 404 with a redirect to that same page.','把直接返回 404 和跳转后返回 404 的两次请求放在一起，看错误处理走了哪个分支。'],
 http:['Start a slow request, switch pages and check for stale results.','发起一个慢请求，马上切换页面，检查旧请求的结果会不会覆盖新页面的内容。'],
 build:['Type into a form, edit a style and see if the input survives.','在表单里填一行字，改一下按钮颜色，回到浏览器看输入的文字还在不在。'],
 json:['Compare a record with a missing id against one with id set to 0.','选两条记录，一条缺少 id，另一条的 id 是 0，看看筛选结果有没有把它们混在一起。'],
 terminal:['Edit one line, then compare the marker with the Git diff.','挑一个已跟踪的文件改一行，再把行旁的标记和 Git 里的差异逐行对照。'],
 charts:['Double one value and check both the bar and its label.','把其中一个数翻倍，固定坐标轴范围，再核对柱子的高度和数值标签有没有一起变。'],
 ocr:['Check the decimal point against the printed total.','对照原图逐位检查金额，尤其留意小数点和字形相近的数字。再换一张有折痕的小票试试。'],
 data:['Give two players the same score and inspect the tie order.','给两名玩家设成相同分数，看看并列时谁排在前面。再给其中一人加一分，检查名次。'],
 'user interfaces':['Press Enter twice and count the requests while the first one is pending.','让第一次请求慢一点，连续按两次回车，检查后台实际收到了几次提交。再模拟一次失败，看看能不能重试。'],
 'state management':['Add two items, remove one and compare the badge with the cart after each click.','先加两件商品，再删掉一件，每次都对照购物车和页头的数量。最后清空购物车，看看页头有没有归零。'],
 'HTTP requests':['Compare a valid ID with a missing one. Log the status and what the user sees in each case.','拿一个存在的编号和一个不存在的编号各发一次请求，对照状态码和页面提示，看看用户能不能分清空结果和请求失败。'],
 'web apps':['Serve a greeting at one path. Open a different path and check how the app handles a missing page.','给首页写一句欢迎语，再打开一个不存在的地址，对照两次返回的状态码和页面内容。'],
 dependencies:['Change one version, review the dependency diff and rerun the tests that use that package.','只改一个版本号，看看依赖清单还有哪些变化，再跑一遍用到这个包的测试，确认原来的调用还能正常工作。'],
 'container orchestration':['Compare the requested replica count with the number actually running after deployment.','先设定两个副本，部署完成后对照实际运行的数量，再看它们分别落在哪台机器上。'],
 'code editing':['Time a small rename across two files. Review the diff for edits to unrelated names.','选两个文件里都用到的变量，试着改名。看一遍差异，找找有没有漏改的引用，或是误改的同名变量。'],
 monitoring:['Replay a slow request in a test setup and compare its timestamp with the spike in latency.','在测试环境里模拟一次慢请求，把发生时间和图上的延迟峰值对照起来，再看告警发给了谁。'],
 'compiler internals':['Change a literal to an unknown name and trace where the compiler reports the error.','把一处常量换成未定义的变量，从报错文案往回找，看看编译器在哪一步发现了这个问题。'],
 testing:['Reproduce the bug in a test, run it before the fix and check that it passes only after the change.','把触发问题的操作写进用例。先在修复前的版本跑一遍，确认能重现失败，再切到修复后的版本检查结果。'],
 'data storage':['Use a record with an empty field and a zero. Check that the two still differ after a round trip.','写一条同时带空值和数字 0 的记录，读回来后逐项核对，看看它们还能不能区分。'],
 'machine learning':['Set aside a few labeled examples before training. Inspect the individual errors behind the score.','训练前先留出几条有标准答案的数据，最后逐条核对预测结果，把同一类错例放在一起看。'],
 'language models':['Remove a date from the source, summarize it again and check whether a date still appears.','删掉原文中的日期，重新生成一次摘要，看看结果里还会不会冒出具体日期。再用人名做一次同样的检查。'],
 'Git ignore rules':['Run git status and check for missing source files.','在新仓库里放一个源文件和一个构建产物，运行 git status，确认源码还在待提交列表里，构建产物已经被排除。'],
 'Python dependencies':['Review the diff after adding a package, then try importing it in a clean environment.','先加一个依赖，看看哪些文件发生了变化。再换一个干净的环境，按照项目记录重新装一遍，检查能不能导入这个包。'],
 'Browser automation':['Check where focus lands after a failed login in each browser.','故意输错一次密码，逐个检查报错提示出现的位置，以及键盘焦点落在哪个输入框。'],
 'Document conversion':['Compare a nested list and its links in both files.','挑一个带链接的二级列表，转换后核对缩进层级和链接地址，再看看编号有没有重排。'],
 'Diagrams from text':['Reverse one arrow and inspect the change in the source diff.','把其中一根箭头反向，核对渲染结果，再看源文件里实际改了几行。'],
 'CSS utilities':['Change the padding and check the label on a narrow screen.','先改按钮的内边距，再把窗口缩到手机宽度，看看较长的按钮文字会不会换行。']
}
export function followUp(m,tone,angle){
 const {zh,kind}=m
 const pick=(a,b)=>zh?b:a
 if(kind==='search'&&tone===2)return pick('Now move the ignored copy into a second source folder and run the same search again.','再把构建目录里的那份移到另一个没有被忽略的源码目录，重新搜索，核对这次多出来的文件路径。')
 if(kind==='route'&&tone!==1&&!zh)return ''
 if(kind==='compute'&&tone===0&&!zh)return 'Use the same prompt and compare time to first token.'
 if(kind==='voice'&&angle===2&&zh)return '再挑一段同名的录音，听一听口音和背景声变了以后，转写出来的名字还对不对。'
 return checks[m.category||kind]?.[+zh]||''
}
export function xCopy(m,tone,angle,weight){
 const url='https://github.com/'+m.repo
 const heading=xHeadlines(m)[angle]
 if(m.kind==='general'){
  const synth=m.profile?synthesizeGeneral(m.name,m.repo,m.profile,m.release,m.zh,m.note,{topic:m.topic,task:m.task}):null
  const baseText=/[.!?。！？]$/.test(m.feature)?m.feature:m.feature+(m.zh?'。':'.')
  const extra=synth?.detail||''
  const tails=m.zh?[
   synth?.caveat||(extra||'聚焦具体需求，结构清晰好维护。'),
   extra||'省去重复搭脚手架的步骤，拿来即可接入现有流程。',
   extra||'上手门槛低，适合先拿一个小任务试跑体验。'
  ]:[
   synth?.caveat||(extra||'Keeps scope focused without unnecessary dependencies.'),
   extra||'Skips repetitive setup so you can integrate it directly.',
   extra||'Straightforward to try on a small task first.'
  ]
  const rich=baseText===tails[tone]?baseText:(baseText+(m.zh?'':' ')+tails[tone])
  const size=(p,h=heading)=>weight([h,p,url].filter(Boolean).join('\n\n'))
  if(!heading.includes(m.feature.slice(0,14))&&size(rich)<=280)return {heading,body:rich+'\n\n'+url}
  if(!heading.includes(m.feature.slice(0,14))&&size(m.feature)<=280)return {heading,body:m.feature+'\n\n'+url}
  if(extra&&size(extra)<=280&&!m.note)return {heading,body:extra+'\n\n'+url}
  if(size(m.feature)<=280)return {heading,body:m.feature+'\n\n'+url}
  if(size(m.feature,'')<=280)return {heading:'',body:m.feature+'\n\n'+url}
  return {heading:'',body:''}
 }
 const card=scene(m)||(m.kind==='job'&&job(m))
 const lead=m.short+(m.zh?'：':': ')+m.feature
 const join=lines=>[...new Set(lines.filter(Boolean))].join(m.zh?'':' ')
 const size=(p,h=heading)=>weight([h,p,url].filter(Boolean).join('\n\n'))
 const line=m.category==='Python dependencies'&&tone===1
  ?(m.zh?'可以从一份只有一个依赖的脚本开始。':'Start small.')
  :m.voices[tone]
 const base=card?.[1]?.[tone]||join([lead,line!==heading&&line])
 const step=followUp(m,tone,angle)
 const extended=step&&step!==heading?join([base,step]):base
 // Prefer the full exercise, then a complete shorter version. Never trim
 // user edits here; this path runs only for a new draft.
 const result=(heading,text)=>({heading,body:text+'\n\n'+url})
 if(size(extended)<=270||size(base)<230&&size(extended)<=280)return result(heading,extended)
 if(size(base)<=280)return result(heading,base)
 if(card){
  const shorter=base.split(/(?<=[.!?])\s+|(?<=[。！？])/u).filter(Boolean)
  while(shorter.length>1){
   shorter.pop()
   const p=join(shorter)
   if(p.includes(m.short)&&size(p)<=280)return result(heading,p)
  }
 }
 for(const text of [lead,m.feature])if(size(text)<=280)return result(heading,text)
 return result('',size(lead,'')<=280?lead:m.feature)
}
