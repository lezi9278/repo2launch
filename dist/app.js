import {latestRelease,releaseLine} from './release.js'
import {paint} from './cover.js'
import {analyze,studioCopy,firstPost,threadText,longerPost,headlines,order,networks,weight,lengthKey} from './editor.js'
import {parseInput,importRepo,chineseReadme,getToken,setToken} from './github.js'
import {mapTree} from './map.js'
import {localize,message,labels,icons} from './lang.js'
import {bundle,pngBytes} from './bundle.js'
import examples from './examples.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const put=(el,value)=>{if(el)el.textContent=value}
function add(el,tag,value=''){
 const node=document.createElement(tag)
 put(node,value);el.append(node);return node
}
function select(btn){
 for(const b of btn.parentElement.querySelectorAll('button')) b.setAttribute('aria-pressed',b===btn)
}
function buttons(id,items,fn){
 const parent=$(id);parent.replaceChildren()
 return items.map((v,i)=>{
  const b=add(parent,'button',v);b.type='button';b.onclick=()=>{select(b);fn(i)}
  return b
 })
}
const session=()=>globalThis.window?.sessionStorage??globalThis.sessionStorage
const sessionKey='repo2launch.session.v1',recentKey='repo2launch.recent.v1'
function formatStars(n){
 if(!Number.isInteger(n)||n<0)return ''
 return '★ '+(n>=1000?(n/1000).toFixed(n>=10000?1:1).replace(/\.0$/,'')+'k':String(n))
}
function brief(){
 for(const field of ['audience','pain','feature'])put($('#'+field),model[field]||t('Needs a description','请补充项目定位'))
 const metaBox=$('#metaevidence')
 if(metaBox){
  metaBox.replaceChildren()
  const meta=data.meta
  const items=[]
  if(meta?.description)items.push(t('Description: ','仓库简介：')+meta.description)
  if(meta?.topics?.length)items.push(t('Topics: ','主题标签：')+meta.topics.join(', '))
  const facts=[meta?.language&&t('Language: ','主语言：')+meta.language,meta?.license&&t('License: ','许可证：')+meta.license,meta?.stars!=null&&formatStars(meta.stars),meta?.archived&&t('Archived repository','仓库已归档')].filter(Boolean)
  if(facts.length)items.push(facts.join(' · '))
  metaBox.hidden=!items.length&&!meta?.homepage
  if(!metaBox.hidden){
   add(metaBox,'h3',t('Repository metadata','仓库公开元数据'))
   for(const line of items)add(metaBox,'p',line)
   if(meta?.homepage){
    const hp=add(metaBox,'a',meta.homepage)
    hp.href=meta.homepage;hp.target='_blank';hp.rel='noopener noreferrer'
   }
  }
 }
 const evidence=$('#evidence');evidence.replaceChildren()
 if(model.note)add(evidence,'strong',t('Your positioning, not a README claim','定位由你补充，未经过 README 核验'))
 for(const s of model.evidence)add(evidence,'p',s)
 if(!model.evidence.length)add(evidence,'p',t('No reliable README excerpt.','未找到可靠的 README 介绍。'))
 if(model.kind==='route'&&data.repo.toLowerCase()==='expressjs/express'){
  const doc=add(evidence,'a',t('Illustrative flow · Express guide','流程示意 · Express 指南'))
  doc.href='https://expressjs.com/en/guide/using-middleware/';doc.target='_blank';doc.rel='noopener noreferrer';add(evidence,'br')
 }
 const block=$('#release')
 block.replaceChildren();block.hidden=!model.release
 if(model.release){
  const r=model.release
  add(block,'h3',t('GitHub release','GitHub 正式发布'))
  add(block,'p',releaseLine(r,zh))
  add(block,'p',r.excerpt)
  const link=add(block,'a',t('Read the release on GitHub','查看 GitHub 发布原文'))
  link.href=r.url;link.target='_blank';link.rel='noopener noreferrer'
  add(block,'small',t('Retrieved ','读取于 ')+r.fetchedAt.slice(0,10)+' UTC')
 }
 $('#github').href='https://github.com/'+data.repo+'#readme'
}
function consent(){
 return !dirty||window.confirm(t('Another kit will clear your edits in both languages. Continue?','加载另一个发布包会清空中英文编辑，确定继续吗？'))
}
const sampleDirs={
 prettier:['.github','.vscode','.yarn','benchmarks','bin','changelog_unreleased','docs','packages','scripts','src','tests','types','vendors','website'],
 express:['.github','examples','lib','test'],
 excalidraw:['.codesandbox','.github','.husky','dev-docs','examples','excalidraw-app','firebase-project','packages','public','scripts'],
 'llama.cpp':['.devops','.gemini','.github','.pi','app','benches','ci','cmake','common','conversion','docs','examples','ggml','gguf-py','grammars','include','licenses','media','models','pocs','requirements','scripts','skills','src','tests','tools','ui','vendor'],
 whisper:['.github','data','notebooks','tests','whisper'],
 ripgrep:['.cargo','.github','benchsuite','ci','crates','fuzz','pkg','scripts','tests']
}
function sample(i){
 const [repo,names,raw]=examples[i]
 const dirs=sampleDirs[repo.split('/')[1]]||[]
 load(repo,names.map(name=>({name,path:name,type:dirs.includes(name)?'dir':'file'})),raw,true)
}
const prefKey='repo2launch.prefs.v4'
function readPrefs(){
 let v={}
 try{v=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
 const lang=['zh','en'].includes(v.lang)?v.lang:/^zh\b/i.test(navigator.language)?'zh':'en'
 return {lang,length:['short','detail','auto'].includes(v.length)?v.length:'auto',output:['zh','en','auto'].includes(v.output)?v.output:'auto',tone:[0,1,2].includes(v.tone)?v.tone:1,reduce:v.reduce===true}
}
let prefs=readPrefs(),zh=false,cn=false,tone=1,data,model,state,dirty=false,frame,error='',busy=false,timer,choice
const t=(a,b)=>zh?b:a
const input=$('#url'),status=$('#status'),title=$('#posttitle'),edit=$('#copytext'),headline=$('#headline'),card=$('#card')
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
function packState(st){
 if(!st)return null
 const {edits,...rest}=st
 return {...rest,edits:[...edits.entries()]}
}
function unpackState(st){
 if(!st)return null
 return {...st,edits:new Map(Array.isArray(st.edits)?st.edits:[])}
}
function saveSession(){
 if(!data)return
 try{
  session()?.setItem(sessionKey,JSON.stringify({
   repo:data.repo,entries:data.entries,raw:data.raw,rawZh:data.rawZh||'',sample:data.sample,
   release:data.release||null,meta:data.meta||null,dirty,home:!$('#home').hidden,
   zh:packState(data.zh),en:packState(data.en)
  }))
 }catch{}
}
function readRecent(){
 try{
  const list=JSON.parse(session()?.getItem(recentKey)||'[]')
  return Array.isArray(list)?list.filter(s=>typeof s==='string'&&/^[\w-]+\/[\w.-]+$/.test(s)).slice(0,5):[]
 }catch{return []}
}
function pushRecent(repo){
 try{
  const next=[repo,...readRecent().filter(x=>x.toLowerCase()!==repo.toLowerCase())].slice(0,5)
  session()?.setItem(recentKey,JSON.stringify(next))
 }catch{}
 renderRecent()
}
function renderRecent(){
 const box=$('#recent')
 if(!box)return
 const list=readRecent()
 box.replaceChildren()
 box.hidden=!list.length
 if(!list.length)return
 add(box,'small',t('Recent:','最近读取：'))
 for(const slug of list){
  const b=add(box,'button',slug);b.type='button'
  b.onclick=()=>{input.value='https://github.com/'+slug;$('form').requestSubmit?($('form').requestSubmit()):$('form').onsubmit({preventDefault(){}})}
 }
}
const mm=window.matchMedia('(prefers-reduced-motion: reduce)')
const motion=()=>document.body.classList.toggle('paused',mm.matches||prefs.reduce)
mm.onchange=motion
const narrow=window.matchMedia('(max-width:760px)')
const reply=$('#reply'),thread=$('#thread')
const fold=$('#fold'),meter=$('#meter')
function showCover(){
 $('#artbody').hidden=narrow.matches&&fold.getAttribute('aria-expanded')!=='true'
}
narrow.onchange=showCover
fold.onclick=()=>{
 fold.setAttribute('aria-expanded',fold.getAttribute('aria-expanded')!=='true')
 showCover()
}
function help(open){
 meter.setAttribute('aria-expanded',open)
 $('#counthelp').hidden=!open
}
meter.onclick=()=>help($('#counthelp').hidden)
const layers=new Map()
let looks,thumbs,styleNames
const stems=['fold','signal','demo','paper']
const baseName=()=>data.repo.split('/')[1]+(cn?'-zh':'-en')
function draw(refresh=false){
 if(refresh)layers.clear()
 const {style,variant,angle,lines}=state
 select(looks[style])
 $('#auto').setAttribute('aria-pressed',style===model.style)
 const reason=model.kind==='format'?t('Formatting example · before and after','格式化示例 · 对比排版前后'):model.topic
 put($('#reason'),style===model.style?reason+' · '+t('Illustration','示意图'):t('Manual pick. Auto restores ','手选风格。自动匹配可恢复')+styleNames[model.style])
 const line=lines[angle]?.trim()||model.titles[angle]
 paint(card,model,style,line,variant,layers)
 const mini=$('#mini')
 mini.getContext('2d').drawImage(card,0,0,mini.width,mini.height)
 card.setAttribute('aria-label',model.name+' — '+line+' ('+styleNames[style]+')')
 $('#save').dataset.filename=baseName()+'-'+stems[style]+'.png'

 if(refresh&&!$('#arttools').hidden)thumbs.forEach((canvas,i)=>{
  const context=canvas.getContext('2d');context.save();context.scale(.25,.25)
  paint(canvas,model,i,model.titles[0],variant);context.restore()
 })
}
function stamp(){
 const count=state.checked.filter(Boolean).length
 put($('#stampcount'),t('Optional review · ','自选盖章 · ')+count+' / 3')
 const labels=t(['Cover checked','Posts checked','Facts checked'],['封面已看','文案已读','依据已核'])
 all('.stamps button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',state.checked[i]);put(b,(state.checked[i]?'✓ ':'○ ')+labels[i])
 })
 put($('#scope'),model.needs?t('Cover and notes only. Add a description for post drafts.','暂含封面和手记。补充定位后可打包文案。'):t('The ZIP includes this cover, the selected draft per channel and source notes. Stamps are optional.','打包含封面、各渠道当前选中的非空稿件和原文摘录。无需集齐印章。'))
}
all('.stamps button').forEach((b,i)=>b.onclick=()=>{state.checked[i]=!state.checked[i];stamp();saveSession()})
function artChange(full=false){
 state.checked[0]=false;stamp();draw(full);saveSession()
}
$('#auto').onclick=()=>{state.style=model.style;artChange()}
$('#remix').onclick=()=>{state.variant=(state.variant+1)%3;artChange(true);toast(t('Colors changed','已换配色'))}
$('#shuffle').onclick=()=>{state.angle=(state.angle+1)%3;headline.value=state.lines[state.angle];artChange()}
headline.oninput=()=>{
 dirty=true;state.lines[state.angle]=headline.value;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>artChange())
}
function png(){
 cancelAnimationFrame(frame);draw()
 return card.toDataURL('image/png')
}

function toast(s,warn=false){
 const e=$('#toast');clearTimeout(timer);put(e,s);e.classList.toggle('warn',warn)
 e.classList.add('show')
 timer=setTimeout(()=>e.classList.remove('show'),warn?5000:2600)
}
function pop(sel){const el=$(sel);el.showModal();el.scrollTop=0}
for(const d of all('dialog')){
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
}
$('#sources').onclick=()=>pop('#brief')
$('#codemap').onclick=()=>{mapTree(data,model,zh);pop('#map')}
$('#about').onclick=()=>pop('#help')
const both=all('#voices button')
function settingPreview(){
 const cnUI=$('#language').value==='zh'
 labels(cnUI,$('#prefs'));$('#prefs').lang=cnUI?'zh-CN':'en'
 select(both[choice])
 put($('#tonehint'),(cnUI?
 ['犀利吐槽常见痛点，顺手把工具的适用边界和硬限制摊开讲清。','轻松有网感，像同行朋友安利好工具一样把爽点和亮点聊透。','温和好上手，没有压迫感地带你跑通第一步。']:
 ['Sharp pain-point hook with candid trade-offs and boundaries.','Lively builder banter highlighting practical wins and features.','Warm, approachable walkthrough that makes the first step effortless.'])[choice])
 if($('#voicenote'))$('#voicenote').hidden=true
}
$('#langtoggle').onclick=()=>{
 prefs={...prefs,lang:zh?'en':'zh'}
 try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{}
 sync();saveSession()
}
$('#settings').onclick=()=>{
 $('#length').value=prefs.length;$('#language').value=prefs.lang;$('#output').value=prefs.output
 if($('#ghtoken'))$('#ghtoken').value=getToken()
 choice=tone;$('#reduce').checked=prefs.reduce;settingPreview();pop('#prefs')
}
$('#language').onchange=settingPreview
both.forEach((btn,i)=>btn.onclick=()=>{choice=i;settingPreview()})
$('#confirm').onclick=()=>{
 prefs={length:$('#length').value,lang:$('#language').value,output:$('#output').value,tone:choice,reduce:$('#reduce').checked}
 if($('#ghtoken'))setToken($('#ghtoken').value)
 let local=true
 try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{local=false}
 $('#prefs').close();sync();saveSession()
 toast(local?t('Settings saved','设置已保存'):t('Applied for this session only','浏览器限制存储，本次使用有效'),!local)
}
function sync(){
 zh=prefs.lang==='zh';cn=prefs.output==='auto'?zh:prefs.output==='zh';tone=prefs.tone
 localize(zh);motion();renderRecent()
 if(error)put(status,message(error,zh))
 if(busy)put($('#make span'),t('Reading…','读取中…'))
 if(data){render();put($('#resume span'),t('Back to ','返回 ')+data.repo)}
}
function key(i,k=state.selected[i]){return [i,tone,k,lengthKey(i,prefs.length)].join('/')}
function fields(i,k=state.selected[i]){return state.edits.get(key(i,k))??studioCopy(model,tone,i,k,prefs.length)}
function current(i){
 const text=firstPost(fields(i))
 return i===2&&text?model.name+'\n\n'+text:text
}
function size(){
 if($('article').hidden)return
 for(const e of thread.hidden?[title,edit]:[title,edit,reply]){
  e.style.height='auto'
  e.style.height=Math.ceil(e.scrollHeight+2)+'px'
 }
}
window.addEventListener('resize',size)
function updateLaunchLink(s){
 const link=$('#launchlink')
 if(!link)return
 const ch=state.channel
 if(model.needs||!s.trim()||![0,1].includes(ch)){link.hidden=true;return}
 link.hidden=false
 if(ch===0){
  link.href='https://x.com/intent/post?text='+encodeURIComponent(s)
  put($('#launchlabel'),t('Open in X','去 X 发帖'))
 }else{
  link.href='https://www.reddit.com/submit?selftext=true&title='+encodeURIComponent(title.value.trim()||model.name)+'&text='+encodeURIComponent(edit.value.trim())
  put($('#launchlabel'),t('Open in Reddit','去 Reddit 发帖'))
 }
}
function count(){
 const x=state.channel===0,s=current(state.channel),n=x?weight(s):[...s].length
 const show=x&&!model.needs
 meter.hidden=!show
 $('#count').hidden=show
 if(show){
  const estimate=k=>k+'/280'+(k>280?t(' · Over',' · 超限'):'')
  put($('#total'),estimate(n))
  if(!thread.hidden){
   const k=weight(reply.value)
   put($('#replytotal'),estimate(k))
   $('#replytotal').classList.toggle('warn',k>280)
   $('#copyreply').disabled=!reply.value.trim()
   $('#copythread').disabled=!s.trim()||!reply.value.trim()
   const merged=longerPost(fields(0),model.repo)
   $('#copylong').disabled=!merged
   const length=weight(merged),warning=$('#longwarn')
   warning.hidden=length<=4000
   put(warning,warning.hidden?'':length+t(' estimated. Check the limit in X before posting.',' 字符（估算），请先在 X 核对长帖上限。'))
  }
  meter.classList.toggle('warn',n>280)
  $('#usage').setAttribute('stroke-dasharray',Math.min(n,280)+' 280')
 }else{
  help(false)
  put($('#count'),model.needs?t('Description needed','待补充定位'):n+t(' characters',' 字'))
 }
 $('#copy').disabled=!s.trim()
 if($('#resetdraft'))$('#resetdraft').hidden=!state.edits.has(key(state.channel))
 updateLaunchLink(s)
}
function compose(){
 const ch=state.channel,v=fields(ch)
 const pair=ch===0&&v.reply!==undefined
 thread.hidden=$('#firstlabel').hidden=!pair
 edit.rows=pair?1:5
 reply.value=pair?v.reply:''
 reply.lang=cn?'zh-CN':'en'
 put($('#copy span'),pair?t('Copy first','复制首帖'):t('Copy post','复制全文'))
 $('#channels').value=ch
 const cnote=$('#channelnote')
 if(cnote){
  const enCommunity=cn&&(ch===1||ch===2)&&!model.needs
  cnote.hidden=!enCommunity
  if(enCommunity)put($('#channelnotetext'),t(networks[ch]+' posts are usually written in English; showing Chinese draft.',networks[ch]+' 以英文读者为主，当前为中文稿。'))
 }
 $('#product').hidden=ch!==2;put($('#product'),model.name);title.value=v.heading;edit.value=v.body;title.readOnly=edit.readOnly=model.needs
 title.placeholder=model.needs?t('One detail is missing','还差一点信息'):t('Write a headline','写一个标题')
 edit.placeholder=model.needs?t('Add a description above to generate drafts.','请在上方补充一句具体用途。'):t('Write your post','写点正文')
 if(!model.needs&&ch===0&&model.kind==='general'&&!v.body&&!state.edits.has(key(ch))){
  edit.placeholder=t('The full description exceeds the X limit. Add a shorter line above or write here.','原文超过 X 上限。请在上方补充一句简短用途，或直接在这里写。')
 }
 $('#angles').disabled=model.needs
 size();count()
}
$('#switchout').onclick=()=>{
 const targetCh=state.channel
 prefs={...prefs,output:'en'}
 try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{}
 sync()
 if(data&&order(cn).includes(targetCh)){state.channel=targetCh;compose()}
 saveSession()
 toast(t('Switched writing language to English','已切换为英文稿'))
}
$('#resetdraft').onclick=()=>{
 state.edits.delete(key(state.channel))
 dirty=Boolean(data.zh?.edits.size||data.en?.edits.size||data.zh?.note||data.en?.note)
 compose();saveSession()
 toast(t('Restored default draft','已恢复默认初稿'))
}
for(const el of [title,edit,reply])el.oninput=()=>{
 const draft={heading:title.value,body:edit.value}
 if(!thread.hidden)draft.reply=reply.value
 dirty=true;state.edits.set(key(state.channel),draft)
 state.checked[1]=false;stamp();size();count();saveSession()
}
$('#channels').onchange=()=>{state.channel=Number($('#channels').value);compose();saveSession();reveal($('#draft'))}
function reveal(el){
 if(!document.body.classList.contains('paused'))el?.animate?.([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'ease-out'})
}
$('#angles').onclick=()=>{
 const i=state.channel
 const list=buttons('#hooks',headlines(model,i).map((h,k)=>fields(i,k).heading||h),k=>{
  state.selected[i]=k;state.checked[1]=false;$('#ideas').close()
  stamp();compose();saveSession()
  requestAnimationFrame(()=>{if(!document.querySelector('dialog[open]')&&!$('article').hidden)title.focus({preventScroll:true})})
 })
 select(list[state.selected[i]]);pop('#ideas')
}
$('#copy').onclick=()=>copy(current(state.channel),thread.hidden?t('Headline and post copied','标题和正文已复制'):t('First post copied','已复制首帖'))
$('#copyreply').onclick=()=>copy(reply.value,t('Reply copied','已复制说明帖'))
$('#copythread').onclick=()=>copy(threadText(fields(0),cn),t('Two posts copied. Paste separately.','已复制两条，请分开发。'))
$('#copylong').onclick=()=>copy(longerPost(fields(0),model.repo),t('Copied as one longer post','已合并复制为一条长帖'))
async function copy(s,message){
 try{
  await navigator.clipboard.writeText(s);toast(message)
  if(s===current(state.channel)){
   $('#copy').classList.add('done');setTimeout(()=>$('#copy').classList.remove('done'),1500)
  }
 }catch{
  const box=$('#manualtext');box.value=s;pop('#manual');box.focus();box.select()
 }
}
function download(bytes,type,name){
 const a=document.createElement('a')
 const uri=URL.createObjectURL(new Blob([bytes],{type}))
 a.href=uri;a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(uri),30000)
}
$('#save').onclick=()=>{
 try{download(pngBytes(png()),'image/png',$('#save').dataset.filename);toast(t('PNG sent to downloads','已发起 PNG 下载'))}
 catch{toast(t('Could not export the cover. Try the kit.','无法导出封面，请尝试打包下载。'),true)}
}
$('#zip').onclick=()=>{
 try{
  const bytes=bundle(png(),networks.map((_,i)=>order(cn).includes(i)?(i===0?threadText(fields(0),cn):current(i)):''),model,state.checked,headline.value.trim()||model.titles[state.angle])
  download(bytes,'application/zip',baseName()+'-kit.zip')
  toast(model.needs?t('Cover and notes only. No drafts yet.','已打包封面和手记，暂缺文案。'):t('ZIP sent to downloads','已发起 ZIP 下载'))
 }catch{toast(t('ZIP failed. Save the PNG and copy the posts separately.','打包失败，请分别保存封面和复制文案。'),true)}
}
$('#customize').onclick=()=>{
 const panel=$('#arttools'),open=panel.hidden
 panel.hidden=!open;$('#customize').setAttribute('aria-expanded',open)
 if(open){draw(true);reveal(panel)}
}
function render(){
 cancelAnimationFrame(frame)
 const id=cn?'zh':'en'
 state=data[id]??={lines:null,angle:0,style:null,variant:0,selected:networks.map(()=>0),edits:new Map(),checked:[false,false,false],note:'',pitch:'',editingPitch:false,channel:order(cn)[0],lastTone:tone}
 if(!order(cn).includes(state.channel))state.channel=order(cn)[0]
 const activeRaw=(cn&&data.rawZh)?data.rawZh:data.raw
 model=analyze(data.repo,data.entries.map(x=>x.name),activeRaw,cn,state.note,data.meta)
 model.release=data.release
 if(state.lastTone!==tone||state.lastLength!==prefs.length){state.lastLength=prefs.length;state.checked[1]=false;state.lastTone=tone}
 state.style??=model.style;state.lines??=[...model.titles]
 for(const el of [edit,title,headline,$('#hooks'),card,$('#pitch')])el.lang=cn?'zh-CN':'en'
 put($('#title'),data.repo);put($('#source'),data.sample?t('Saved sample','内置样稿'):t('Live GitHub','实时读取'))
 const basis=$('#basis')
 if(basis){
  basis.className='badge'+(model.needs?' warn':model.verified?'':' general')
  put(basis,model.needs?t('Needs description','待补充定位'):model.note?t('Custom note','自定义定位'):model.verified?t('Rule match','规则精编'):t('Excerpt draft','原文摘录'))
 }
 const rmeta=$('#repometa')
 if(rmeta){
  const meta=data.meta
  const summary=[meta?.language,formatStars(meta?.stars),meta?.license,meta?.archived?t('Archived','已归档'):''].filter(Boolean).join(' · ')
  rmeta.hidden=!summary;put(rmeta,summary)
 }
 const promptBox=$('#prompt')
 promptBox.hidden=model.kind!=='general'
 const collapsed=!model.needs&&Boolean(state.note)&&!state.editingPitch
 promptBox.classList.toggle('applied',collapsed)
 if($('#promptform'))$('#promptform').hidden=collapsed
 if($('#promptdone')){
  $('#promptdone').hidden=!collapsed
  if(collapsed)put($('#pitched'),t('Custom positioning: “','已采用自定义定位：“')+state.note+'”')
 }
 $('#pitch').value=state.pitch
 $('#pitch').placeholder=cn?'例如，帮小团队整理会议记录。':'For example, organize meeting notes for small teams.'
 const promptHint=model.needs?t('The README is too thin. Add a line in the writing language.','公开资料不足以写稿，请用生成语言补充一句用途。'):
  model.crossLang?t('Drafted from original README excerpt. Add a custom line if you want native wording.','README 为英文，已引用原文简介生成初稿；如需纯中文表达，可在上方补充一句定位。'):
  t('Optional. Add a custom one-line positioning; existing edits are kept.','可选。补充一句自定义定位；已手改的内容会保留。')
 put($('#prompt p'),promptHint)
 $('#prompt p').classList.toggle('warn',model.needs)
 const menu=$('#channels');menu.replaceChildren()
 for(const i of order(cn))add(menu,'option',networks[i]).value=i
 styleNames=t(['Fold','Signal','Demo','Paper'],['折页','信号','演示','手绘'])
 looks=buttons('#styles',styleNames,i=>{state.style=i;artChange()})
 thumbs=looks.map(b=>{const thumb=add(b,'canvas');thumb.width=300;thumb.height=158;b.prepend(thumb);thumb.setAttribute('aria-hidden',true);return thumb})
 headline.value=state.lines[state.angle]
 draw(true);compose();brief();stamp()
}
$('#pitch').oninput=()=>{state.pitch=$('#pitch').value;dirty=true;saveSession()}
$('#editpitch').onclick=()=>{state.editingPitch=true;render();$('#pitch').focus();$('#pitch').select()}
$('#apply').onclick=()=>{
 const next=state.pitch.trim()
 if(!next){$('#pitch').focus();return}
 const prior=state.lines.map((line,i)=>line===model.titles[i]?null:line)
 state.note=next;state.editingPitch=false;state.checked.fill(false);dirty=true
 const activeRaw=(cn&&data.rawZh)?data.rawZh:data.raw
 const revised=analyze(data.repo,data.entries.map(x=>x.name),activeRaw,cn,next,data.meta)
 state.lines=prior.map((v,i)=>v??revised.titles[i]);render();saveSession();toast(t('Description applied','已采用你的定位'))
}
function display(home){
 document.body.classList.toggle('welcome',home)
 $('#home').hidden=!home;$('article').hidden=home
 $('#resume').hidden=!data
 if(data)put($('#resume span'),t('Back to ','返回 ')+data.repo)
 if(!home)size()
 saveSession()
 window.scrollTo(0,0)
 const el=home?input:$('article')
 el.focus({preventScroll:true});reveal(home?$('.landing'):$('.workspace'))
 if(home)input.select()
}
$('#back').onclick=()=>display(true)
$('#resume').onclick=()=>display(false)
function load(repo,entries,raw,sample=false,release=null,meta=null,rawZh=''){
 data={repo,entries,raw,rawZh:rawZh||'',sample,release,meta,cache:new Map()};dirty=false;error=''
 if(!sample)pushRecent(repo)
 put(status,'');input.removeAttribute('aria-invalid')
 fold.setAttribute('aria-expanded','false');showCover();help(false)
 $('.pass').open=false;$('#arttools').hidden=true;$('#customize').setAttribute('aria-expanded','false')
 render();display(false)
}
$('#examples').onclick=()=>{
 buttons('#samples',examples.map(s=>analyze(...s).name),i=>{
  $('#examplesheet').close()
  if(!consent())return
  input.value='';sample(i)
 })
 pop('#examplesheet')
}
function setBusy(v){
 busy=v;input.readOnly=v;$('#examples').disabled=$('#make').disabled=$('#resume').disabled=v
 $('form').setAttribute('aria-busy',v)
 put($('#make span'),v?t('Reading…','读取中…'):t('Create kit','生成发布稿'))
}
input.oninput=()=>{error='';put(status,'');input.removeAttribute('aria-invalid')}
$('form').onsubmit=async e=>{
 e.preventDefault()
 if(busy)return
 try{
  const requested=parseInput(input.value);setBusy(true);error='busy';put(status,message(error,zh));input.removeAttribute('aria-invalid')
  const {repo,entries,raw,meta}=await importRepo(requested)
  const [release,rawZh]=await Promise.all([
   raw.trim().length>=80?latestRelease(repo):null,
   chineseReadme(repo,entries,raw)
  ])
  error='';put(status,'')
  if(!consent())return
  if($('#prefs').open)$('#prefs').close()
  if($('#help').open)$('#help').close()
  load(repo,entries,raw,false,release,meta,rawZh)
  input.value='https://github.com/'+repo
  if(repo.toLowerCase()!==requested.toLowerCase()){
   toast(t('Using the current GitHub address: ','已切换到仓库当前地址：')+repo)
  }
 }catch(err){
  error=err.name==='TimeoutError'?'timeout':err.message;put(status,message(error,zh))
  input.setAttribute('aria-invalid','true');input.focus();reveal(status)
 }finally{setBusy(false)}
}
function restoreOrDeepLink(){
 const params=new URLSearchParams(window.location.search)
 const deepRepo=params.get('repo')
 if(deepRepo){
  input.value=deepRepo
  $('form').onsubmit({preventDefault(){}})
  return
 }
 try{
  const rawSession=session()?.getItem(sessionKey)
  if(!rawSession)return
  const saved=JSON.parse(rawSession)
  if(!saved?.repo||!Array.isArray(saved.entries)||typeof saved.raw!=='string')return
  data={
   repo:saved.repo,entries:saved.entries,raw:saved.raw,rawZh:typeof saved.rawZh==='string'?saved.rawZh:'',sample:Boolean(saved.sample),
   release:saved.release||null,meta:saved.meta||null,cache:new Map(),
   zh:unpackState(saved.zh),en:unpackState(saved.en)
  }
  dirty=Boolean(saved.dirty)
  render()
  display(Boolean(saved.home))
 }catch{}
}
icons();sync();restoreOrDeepLink()
Promise.allSettled(['500 24px Plex','700 80px DM','500 40px DM'].map(f=>document.fonts.load(f))).then(()=>{if(data){draw(true);size()}})
