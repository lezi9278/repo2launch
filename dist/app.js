import {latestRelease,releaseLine} from './release.js'
import {paint} from './cover.js'
import {analyze,studioCopy,firstPost,threadText,longerPost,headlines,order,networks,weight,lengthKey} from './editor.js'
import {parseInput,importRepo,chineseReadme,getToken,setToken} from './github.js'
import {mapTree} from './map.js'
import {localize,message,labels} from './lang.js'
import {bundle,pngBytes} from './bundle.js'
import {prefKey,initialPrefs,resetGull} from './home.js'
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
let prefs=initialPrefs,zh=false,cn=false,tone=1,data,model,state,dirty=false,frame,error='',busy=false,timer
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
   release:data.release||null,meta:data.meta||null,dirty,cover:data.cover,home:!$('#home').hidden,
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
function motion(){
 if(document.body.classList.toggle('paused',mm.matches||prefs.reduce))resetGull()
}
mm.onchange=motion
const reply=$('#reply'),thread=$('#thread'),meter=$('#meter')
function switchView(cover){
 data.cover=cover
 $('#writing').hidden=cover
 $('#arttools').hidden=!cover
 $('#customize').setAttribute('aria-pressed',cover)
 $('#write').setAttribute('aria-pressed',!cover)
 if(!cover)size()
}
$('#jump').onclick=()=>{
 reply.focus({preventScroll:true})
 const box=$('#message')
 box.scrollTop+=thread.getBoundingClientRect().top-box.getBoundingClientRect().top
}
$('#write').onclick=()=>{switchView(false);saveSession()}
$('#customize').onclick=()=>{
 if(data.cover)return
 switchView(true);draw();saveSession()
}
$('#draftsettings').onclick=$('#options').onclick=()=>$('#settings').click()
function help(open){
 meter.setAttribute('aria-expanded',open)
 $('#counthelp').hidden=!open
}
meter.onclick=()=>help($('#counthelp').hidden)
const layers=new Map()
let lastPreview=''
const scratch=document.createElement('canvas')
scratch.width=card.width;scratch.height=card.height
let looks,thumbs,styleNames
const stems=['fold','signal','demo','paper']
const baseName=()=>data.repo.split('/')[1]+(cn?'-zh':'-en')
function draw(refresh=false){
 if(refresh){layers.clear();lastPreview=''}
 const {style,variant}=state
 select(looks[style])
 $('#auto').setAttribute('aria-pressed',style===model.style)
 const reason=model.kind==='format'?t('Formatting example · before and after','格式化示例 · 对比排版前后'):model.topic
 put($('#reason'),style===model.style?reason+' · '+t('Illustration','示意图'):t('Manual pick. Auto restores ','手选风格。自动匹配可恢复')+styleNames[model.style])
 const line=coverLine()
 paint(card,model,style,line,variant,layers)
 card.setAttribute('aria-label',model.name+' — '+line+' ('+styleNames[style]+')')
 $('#save').dataset.filename=baseName()+'-'+stems[style]+'.png'

 // Share the full-size painted backgrounds across the picker and export.
 if(!$('#arttools').hidden&&line!==lastPreview){
  thumbs.forEach((canvas,i)=>{
   if(i!==style)paint(scratch,model,i,line,variant,layers)
   canvas.getContext('2d').drawImage(i===style?card:scratch,0,0,canvas.width,canvas.height)
  })
  lastPreview=line
 }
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
 dirty=true;state.lines[state.angle]=headline.value;state.checked[0]=false;saveSession();cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>artChange())
}
function coverLine(){
 return state.lines[state.angle]?.trim()||model.titles[state.angle]
}

function toast(s,warn=false){
 const e=$('#toast');clearTimeout(timer);put(e,s);e.classList.toggle('warn',warn)
 e.classList.add('show')
 timer=setTimeout(()=>e.classList.remove('show'),warn?5000:2600)
}
function pop(sel){
 const el=$(sel)
 el.showModal();el.scrollTop=0
}
for(const d of all('dialog')){
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
}
$('#sources').onclick=()=>pop('#brief')
$('#codemap').onclick=()=>{mapTree(data,model,zh);pop('#map')}
$('#about').onclick=()=>pop('#help')
function settingPreview(){
 const cnUI=$('#language').value==='zh'
 labels(cnUI,$('#prefs'));$('#prefs').lang=cnUI?'zh-CN':'en'

}
$('#langtoggle').onclick=()=>{
 prefs={...prefs,lang:zh?'en':'zh'}
 try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{}
 sync();saveSession()
}
$('#settings').onclick=()=>{
 $('#length').value=prefs.length;$('#language').value=prefs.lang;$('#output').value=prefs.output
 if($('#ghtoken'))$('#ghtoken').value=getToken()
 $('#reduce').checked=prefs.reduce;settingPreview();pop('#prefs')
}
$('#language').onchange=settingPreview
$('#confirm').onclick=()=>{
 prefs={length:$('#length').value,lang:$('#language').value,output:$('#output').value,tone:prefs.tone,reduce:$('#reduce').checked}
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
 if($('article').hidden||$('#writing').hidden)return
 const scroll=$('#message').scrollTop
 for(const e of thread.hidden?[title,edit]:[title,edit,reply]){
  e.style.height='auto'
  e.style.height=Math.ceil(e.scrollHeight+2)+'px'
 }
 $('#message').scrollTop=scroll
 fade()
 const group=$('#platforms'),active=group.querySelector('[aria-pressed=true]')
 if(active&&group.scrollWidth>group.clientWidth){
  const x=active.getBoundingClientRect().left-group.getBoundingClientRect().left
  if(x<6||x+active.offsetWidth>group.clientWidth-6)group.scrollLeft+=x-(group.clientWidth-active.offsetWidth)/2
 }
}
function fade(){
 const el=$('#message')
 el.classList.toggle('more',el.scrollHeight-el.clientHeight-el.scrollTop>5)
}
$('#message').onscroll=fade
if(window.ResizeObserver)new window.ResizeObserver(fade).observe($('#message'))
window.addEventListener('resize',size)
// Safari can resize only the visual viewport. Keep the sheet above the
// keyboard, and let the page itself scroll on very short viewports.
function viewport(){
 const v=window.visualViewport
 if(!v||v.scale!==1)return
 const css=document.documentElement.style
 css.setProperty('--visible',Math.round(v.height)+'px')
 css.setProperty('--keyboard',Math.max(0,window.innerHeight-v.height-v.offsetTop)+'px')
}
window.visualViewport?.addEventListener('resize',viewport)
window.visualViewport?.addEventListener('scroll',viewport)
viewport()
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
 edit.rows=pair?1:2
 reply.value=pair?v.reply:''
 reply.lang=cn?'zh-CN':'en'
 put($('#copy span'),pair?t('Copy first','复制首帖'):t('Copy post','复制全文'))
 $('#channels').value=ch
 put($('#destination'),networks[ch]);$('#destination').dataset.channel=ch
 for(const b of all('#platforms button')){
  const active=Number(b.value)===ch
  b.setAttribute('aria-pressed',active)
  b.tabIndex=active?0:-1
 }
 $('#message').scrollTop=0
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
 count();size()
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
 state.checked[1]=false;stamp();count();size();saveSession()
}
function chooseChannel(channel){
 if(channel===state.channel)return
 state.channel=channel;compose();saveSession();reveal($('#draft'))
}
$('#channels').onchange=()=>chooseChannel(Number($('#channels').value))
function platforms(){
 const menu=$('#channels'),group=$('#platforms')
 menu.replaceChildren();group.replaceChildren()
 for(const i of order(cn)){
  add(menu,'option',networks[i]).value=i
  const b=add(group,'button')
  b.type='button';b.value=i;b.title=networks[i];b.setAttribute('aria-label',networks[i])
  add(b,'span',networks[i])
  if(cn&&(i===4||i===2)){
   const short=add(b,'span',i===4?'公众号':'PH')
   short.className='compact';short.setAttribute('aria-hidden','true')
  }
  b.onclick=()=>chooseChannel(i)
 }
}
$('#platforms').onkeydown=e=>{
 const items=all('#platforms button'),i=items.indexOf(e.target),n=items.length
 const index={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key]
 if(index===undefined||e.altKey||e.ctrlKey||e.metaKey)return
 e.preventDefault();items[index].click();items[index].focus({preventScroll:true})
}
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
// Both exports wait for the same redraw. Keep the warm path synchronous
// and preserve the click-time kit even if the user edits while fonts load.
async function exportCover(kit){
 const button=$(kit?'#zip':'#save')
 try{
  const project=model,{style,variant}=state,line=coverLine()
  const filename=kit?baseName()+'-kit.zip':button.dataset.filename
  const checked=[...state.checked]
  const posts=kit?networks.map((_,i)=>order(cn).includes(i)?(i===0?threadText(fields(0),cn):current(i)):''):null
  if(fontWait){
   button.disabled=true
   toast(t('Preparing the cover…','正在准备封面…'))
   await fontWait
  }
  let canvas=card
  if(project===model&&style===state.style&&variant===state.variant&&line===coverLine()){
   cancelAnimationFrame(frame);draw()
  }else{
   canvas=document.createElement('canvas')
   canvas.width=card.width;canvas.height=card.height
   paint(canvas,project,style,line,variant)
  }
  const uri=canvas.toDataURL('image/png')
  if(kit){
   download(bundle(uri,posts,project,checked,line),'application/zip',filename)
   toast(project.needs?t('Cover and notes only. No drafts yet.','已打包封面和手记，暂缺文案。'):t('ZIP sent to downloads','已发起 ZIP 下载'))
  }else{
   download(pngBytes(uri),'image/png',filename)
   toast(t('PNG sent to downloads','已发起 PNG 下载'))
  }
 }catch{
  toast(kit?t('ZIP failed. Save the PNG and copy the posts separately.','打包失败，请分别保存封面和复制文案。'):t('Could not export the cover. Try the kit.','无法导出封面，请尝试打包下载。'),true)
 }finally{button.disabled=false}
}
$('#save').onclick=()=>exportCover(false)
$('#zip').onclick=()=>exportCover(true)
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
 const [owner,slug]=data.repo.split('/')
 $('#title').replaceChildren()
 add($('#title'),'span',owner+'/')
 $('#title').append(slug);$('#title').title=data.repo;$('#title').setAttribute('aria-label',data.repo)
 put($('#source'),data.sample?t('Saved sample','内置样稿'):t('Live GitHub','实时读取'))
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
 updatePitch()
 platforms()
 const length=all('#length option').find(o=>o.value===prefs.length)
 put($('#options span'),[cn?'中文':'EN',prefs.length==='auto'?t('Auto','自动篇幅'):length.textContent].join(' · '))
 switchView(Boolean(data.cover))
 styleNames=t(['Fold','Signal','Demo','Paper'],['折页','信号','演示','手绘'])
 looks=buttons('#styles',styleNames,i=>{state.style=i;artChange()})
 thumbs=looks.map(b=>{const thumb=add(b,'canvas');thumb.width=300;thumb.height=158;b.prepend(thumb);thumb.setAttribute('aria-hidden',true);return thumb})
 headline.value=state.lines[state.angle]
 draw(true);compose();brief();stamp()
}
const sheet=$('#prompt'),pitch=$('#pitch')
let opener=null
function updatePitch(){
 // v18's specialized templates do not consume a user description.
 const supported=model.kind==='general'
 const viewing=Boolean(state.note)&&!state.editingPitch
 const label=model.needs?t('Add intro','补充定位'):state.note?t('Edit intro','修改定位'):
  state.pitch?.trim()?t('Resume intro','继续补充'):t('Add intro','补充定位')
 for(const id of ['#openpitch','#coverpitch']){
  $(id).hidden=!supported
  put($(id+' span'),label)
 }
 $('#draftsettings').hidden=supported
 $('#needs').hidden=!model.needs
 $('#draft').hidden=Boolean(model.needs)
 $('#promptform').hidden=viewing;$('#promptdone').hidden=!viewing
 put($('#pitched'),state.note)
 pitch.value=state.pitch??state.note
 pitch.placeholder=cn?'例如，帮小团队整理会议记录':'For example, organize meeting notes for small teams.'
 $('#clearPitch').hidden=!state.note
 $('#apply').hidden=viewing
 $('#apply').disabled=!pitch.value.trim()
 const hint=viewing?t('This description is in use. You can edit it or restore the original.','正在使用这句定位，可修改或撤回。'):
  model.needs?t('Write in the selected post language to start your draft.','请用文案语言补充一句用途。'):
  model.crossLang?t('The draft quotes the README. Add a line in your post language.','初稿引用了 README 原文。可以用文案语言补充定位。'):
  t('Edits you made to the draft will be kept.','已手动修改的文案会保留。')
 put($('#pitchhint'),hint)
}
for(const b of all('.pitch-open')){
 b.setAttribute('aria-expanded','false')
 b.onclick=()=>{
  opener=b;state.editingPitch=!state.note||state.pitch!==state.note;updatePitch()
  b.setAttribute('aria-expanded','true')
  pop('#prompt')
  if(!state.editingPitch){$('#editpitch').focus();return}
  pitch.focus({preventScroll:true})
  pitch.setSelectionRange(pitch.value.length,pitch.value.length)
 }
}
function returnFocus(){
 if(!opener)return
 opener.setAttribute('aria-expanded','false')
 const target=opener.closest('[hidden]')?$('#openpitch'):opener
 opener=null
 target.focus({preventScroll:true})
}
sheet.addEventListener('close',()=>{
 if(sheet.open||!opener)return
 state.editingPitch=false;updatePitch();saveSession();returnFocus()
})
pitch.oninput=()=>{
 state.pitch=pitch.value;dirty=true;$('#apply').disabled=!pitch.value.trim();saveSession()
}
pitch.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();$('#apply').click()}
}
$('#editpitch').onclick=()=>{state.editingPitch=true;updatePitch();pitch.focus();pitch.select()}
$('#apply').onclick=()=>{
 const next=pitch.value.trim()
 if(next)applyPitch(next)
}
$('#clearPitch').onclick=()=>applyPitch('')
function applyPitch(next){
 const prior=state.lines.map((line,i)=>line===model.titles[i]?null:line)
 state.pitch=next;state.note=next;state.editingPitch=false;state.checked.fill(false);dirty=true
 const activeRaw=(cn&&data.rawZh)?data.rawZh:data.raw
 const revised=analyze(data.repo,data.entries.map(x=>x.name),activeRaw,cn,next,data.meta)
 state.lines=prior.map((v,i)=>v??revised.titles[i])
 if(sheet.open)sheet.close()
 render();saveSession();returnFocus()
 toast(next?t('Description applied','已采用你的定位'):t('Description removed','已撤回定位'))
}
function display(home){
 resetGull()
 document.body.classList.toggle('welcome',home)
 $('#repohead').hidden=home;$('.brand').hidden=!home
 $('meta[name="theme-color"]').content=home?'#d8f0ff':'#faf8f2'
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
 help(false)
 $('.pass').open=false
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
   cover:Boolean(saved.cover),repo:saved.repo,entries:saved.entries,raw:saved.raw,rawZh:typeof saved.rawZh==='string'?saved.rawZh:'',sample:Boolean(saved.sample),
   release:saved.release||null,meta:saved.meta||null,cache:new Map(),
   zh:unpackState(saved.zh),en:unpackState(saved.en)
  }
  dirty=Boolean(saved.dirty)
  render()
  display(Boolean(saved.home))
 }catch{}
}
for(const button of all('.baractions button,.links button'))button.disabled=false
sync();restoreOrDeepLink()
// A failed face settles too. Rebuild the cached artwork and thumbnails
// with the same available fonts the browser will use for the download.
const coverFonts=['italic 700 88px Fraunces','500 24px Plex','700 80px DM','500 40px DM']
let fontWait=Promise.allSettled(coverFonts.map(async f=>document.fonts.load(f)))
 .then(()=>document.fonts?.ready)
 .then(()=>{
  fontWait=null
  if(data){draw(true);size()}
 })
