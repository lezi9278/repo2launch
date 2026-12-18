import {enhancedWeight,publishable,xReady} from './drafts.js'
import {packAI,restoreAI,basicOnly,coverage,enhanced,enhancedEdits,enhancedPost,setupEnhancement} from './enhance.js'
import {latestRelease,releaseLine} from './release.js'
import {paint} from './cover.js'
import {analyze,studioCopy,firstPost,threadText,longerPost,headlines,order,networks,weight,lengthKey} from './editor.js'
import {parseInput,importRepo,chineseReadme,getToken,setToken} from './github.js'
import {importRepo as importSnapshot,bindImport,readError} from './snapshot.js'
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
const sessionKey='repo2launch.r4.current',draftKey=(repo,sample=false)=>'repo2launch.r4.'+(sample?'example:':'draft:')+repo.toLowerCase(),recentKey='repo2launch.recent.v1'
function formatStars(n){
 if(!Number.isInteger(n)||n<0)return ''
 return '★ '+(n>=1000?(n/1000).toFixed(n>=10000?1:1).replace(/\.0$/,'')+'k':String(n))
}
function brief(){
 const on=Boolean(enhanced(data))
 put($('#audience').previousElementSibling,on?t('Additional details','项目细节'):t('Who might use this','可能适合'))
 put($('#pain').previousElementSibling,on?t('Limitations','使用限制'):t('Editorial judgment','编辑判断'))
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
 for(const s of model.evidence)if(!model.note||!s.includes(model.note))add(evidence,'p',s)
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
 return !dirty||window.confirm(t('Leave the current edits and switch projects?','要离开当前手稿并切换项目吗？'))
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
  session().setItem(draftKey(data.repo,data.sample),JSON.stringify({
   ai:packAI(data),artDirty:data.artDirty,
   repo:data.repo,entries:data.entries,raw:data.raw,rawZh:data.rawZh||'',sample:data.sample,
   release:data.release||null,meta:data.meta||null,dirty,cover:data.cover,home:!$('#home').hidden,
   zh:packState(data.zh),en:packState(data.en)
  }))
  session().setItem(sessionKey,JSON.stringify({repo:data.repo,sample:data.sample}))
  $('#storagewarn').hidden=true
 }catch{$('#storagewarn').hidden=false}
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
const continuations=()=>[...all('#continuations textarea')]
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
 dirty=data.artDirty=true;state.checked[0]=false;stamp();draw(full);saveSession()
}
$('#auto').onclick=()=>{state.style=model.style;artChange()}
$('#remix').onclick=()=>{state.variant=(state.variant+1)%3;artChange(true);toast(t('Colors changed','已换配色'))}
$('#shuffle').onclick=()=>{state.angle=(state.angle+1)%3;headline.value=state.lines[state.angle];artChange()}
headline.oninput=()=>{
 dirty=data.artDirty=true;state.lines[state.angle]=headline.value;state.checked[0]=false;saveSession();cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>artChange())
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
$('#prefs').addEventListener('close',()=>{$('#ghtoken').value=''})
window.addEventListener('pagehide',()=>{$('#ghtoken').value=''})
$('#language').onchange=settingPreview
$('#confirm').onclick=()=>{
 const token=$('#ghtoken')
 if(!setToken(token.value)){
  token.closest('details').open=true
  token.setCustomValidity(message('token',zh));token.reportValidity();token.setCustomValidity('')
  return
 }
 token.value=''
 prefs={length:$('#length').value,lang:$('#language').value,output:$('#output').value,tone:prefs.tone,reduce:$('#reduce').checked}

 let local=true
 try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{local=false}
 $('#prefs').close();sync();saveSession()
 toast(local?t('Settings saved','设置已保存'):t('Applied for this session only','浏览器限制存储，本次使用有效'),!local)
}
function sync(){
 zh=prefs.lang==='zh';cn=prefs.output==='auto'?zh:prefs.output==='zh';tone=prefs.tone
 localize(zh);motion();renderRecent()
 if(error)put(status,readError(error,t)||message(error.message||error,zh))
 if(busy)put($('#make span'),t('Reading…','读取中…'))
 if(data){render();put($('#resume span'),t('Back to ','返回 ')+data.repo)}
}
function key(i,k=state.selected[i]){return [i,tone,k,lengthKey(i,prefs.length)].join('/')}
function edits(){return enhanced(data)?.[cn?'zh':'en']??state.edits}
function fields(i,k=state.selected[i]){
 const saved=edits().get(key(i,k))
 if(saved)return saved
 if(enhanced(data)){
  const post=enhancedPost(data,cn,i,prefs.length)
  if(post.blocked==='R-X'||post.blocked==='R-LAYOUT'){
   // Let the author edit a too-long channel without changing any other one.
   // Copy and ZIP still require publishable() on the actual edited fields.
   const book=enhanced(data).book,lang=cn?'zh':'en'
   return {heading:book.channels[i][lang],body:[...book.facts.map(f=>f[lang]).filter(Boolean),'https://github.com/'+data.repo].join('\n\n')}
  }
  return post
 }
 if(model.note)return {heading:model.name,body:model.note+'\n\nhttps://github.com/'+data.repo}
 return studioCopy(model,tone,i,k,prefs.length)
}
function current(i){
 const v=fields(i)
 if(v.blocked)return ''
 const text=firstPost(v)
 return i===2&&text?model.name+'\n\n'+text:text
}
function size(){
 if($('article').hidden||$('#writing').hidden)return
 const scroll=$('#message').scrollTop
 for(const e of thread.hidden?[title,edit]:[title,edit,reply,...continuations()]){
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
 if(enhanced(data)||ch===0&&!publishable(fields(0),0)||model.needs||!s.trim()||![0,1].includes(ch)){link.hidden=true;return}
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
 const measure=enhanced(data)?enhancedWeight:weight
 const x=state.channel===0,s=current(state.channel),n=x?measure(s):[...s].length
 const blocked=fields(state.channel).blocked
 const show=x&&!model.needs&&!blocked
 meter.hidden=!show
 $('#count').hidden=show
 if(show){
  const estimate=k=>k+'/280'+(k>280?t(' · Over',' · 超限'):'')
  put($('#total'),estimate(n))
  if(!thread.hidden){
   const k=measure(reply.value)
   put($('#replytotal'),estimate(k))
   $('#replytotal').classList.toggle('warn',k>280)
   const invalid=el=>!xReady(el.value)
   $('#copyreply').disabled=invalid(reply)
   for(const el of continuations()){
    const k=measure(el.value),total=el.nextElementSibling.querySelector('strong')
    put(total,estimate(k));total.classList.toggle('warn',k>280)
    el.nextElementSibling.querySelector('button').disabled=invalid(el)
   }
   $('#copythread').disabled=!xReady(s)||[reply,...continuations()].some(invalid)
   const merged=longerPost(fields(0),model.repo)
   $('#copylong').disabled=!merged
   const length=measure(merged),warning=$('#longwarn')
   warning.hidden=length<=4000
   put(warning,warning.hidden?'':length+t(' estimated. Check the limit in X before posting.',' 字符（估算），请先在 X 核对长帖上限。'))
  }
  meter.classList.toggle('warn',n>280)
  $('#usage').setAttribute('stroke-dasharray',Math.min(n,280)+' 280')
 }else{
  help(false)
  put($('#count'),model.needs?t('Description needed','待补充定位'):n+t(' characters',' 字'))
 }
 $('#copy').disabled=!s.trim()||Boolean(x&&!xReady(s))
 if((enhanced(data)||x)&&!blocked&&!publishable(fields(state.channel),state.channel)){
  if(!x)put($('#count'),t('Invalid or over limit · skipped in ZIP','内容不完整或超限，ZIP 将跳过'))
  if(!x||n>280||!s.trim()||!fields(state.channel).heading.trim()||!fields(state.channel).body.trim())$('#copy').disabled=true
  if(x){$('#copythread').disabled=true;$('#copylong').disabled=true}
 }
 if(blocked)put($('#count'),networks[state.channel]+t(' unavailable',' 暂无可用短稿'))
 if($('#resetdraft'))$('#resetdraft').hidden=!edits().has(key(state.channel))
 const manual=edits().has(key(state.channel))||!!model.note
 if(!enhanced(data))put($('#basis'),manual?t('User text','手写稿'):model.needs?t('Needs description','待补充定位'):model.verified?t('Rule match','规则精编'):t('Excerpt draft','原文摘录'))
 const warn=t('User text · unverified. Sources refer to the original only.','手写内容未经核实，来源只对应原稿。')
 put($('#sourceWarning'),manual||data.artDirty?warn:'')
 put($('#modecopy'),manual?warn:enhanced(data)?[model.notice,t('AI draft · Review before posting','AI 草稿 · 发布前请核对')].filter(Boolean).join(' · '):t('Basic · Local draft','基础版 · 本地生成'))
 $('#toBasic').hidden=!enhanced(data)
 updateLaunchLink(s)
}
function compose(){
 const ch=state.channel,v=fields(ch)
 const pair=ch===0&&v.reply!==undefined
 const details=$('#fullcopy')
 details.hidden=!v.full;details.open=Boolean(v.blocked)
 const issue=v.blocked==='R-FORMAT'?t('Layout unavailable.','本渠道排版失败。'):v.blocked==='R-X'?(prefs.length==='short'?
  t('One post cannot fit the purpose, feature and limits.','单帖放不下用途、功能和限制。'):
  t('A complete statement cannot fit in an X post.','完整表述无法安全放进 280 权重的帖子。')):
  t('Essential facts exceed this channel’s limit.','关键事实超出本渠道篇幅。')
 put(details.querySelector('summary'),v.blocked?
  networks[ch]+t(' · Full draft for review only. ',' · 长稿仅供查看。')+issue+t(' Copy disabled. ZIP skips this channel.',' 不可一键复制或发布，ZIP 跳过此渠道。'):
  t('Shortened for this channel · View full draft','当前为精简稿 · 展开完整稿'))
 put(details.querySelector('p'),v.full||'')
 $('#draft').hidden=Boolean(v.blocked||model.needs)
 thread.hidden=$('#firstlabel').hidden=!pair
 const extra=$('#continuations'),more=v.more||[],num=more.length+2
 extra.replaceChildren()
 put($('#firstlabel span'),'1 / '+num+t(' · First post',' · 首帖'))
 put($('#thread label'),'2 / '+num+t(' · Reply',' · 说明帖'))
 more.forEach((s,i)=>{
  const label=add(extra,'label',(i+3)+' / '+num+t(' · Reply',' · 续帖'))
  const el=add(extra,'textarea'),row=add(extra,'div')
  label.className='postlabel';label.htmlFor=el.id='part'+(i+3)
  el.rows=1;el.value=s;el.lang=cn?'zh-CN':'en';el.oninput=reply.oninput
  row.className='row'
  const total=add(row,'strong'),button=add(row,'button',t('Copy reply','复制续帖'))
  total.id=el.id+'count';el.setAttribute('aria-describedby',total.id)
  button.className='quiet';button.type='button'
  button.onclick=()=>copy(el.value,t('Reply copied','已复制续帖'))
 })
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
  const enCommunity=cn&&(ch===1||ch===2)&&!model.needs&&(!enhanced(data)||enhanced(data).book.facts.some(f=>f.en))
  cnote.hidden=!enCommunity
  if(enCommunity)put($('#channelnotetext'),t(networks[ch]+' posts are usually written in English; showing Chinese draft.',networks[ch]+' 以英文读者为主，当前为中文稿。'))
 }
 $('#product').hidden=ch!==2;put($('#product'),model.name);title.value=v.heading;edit.value=v.body;title.readOnly=edit.readOnly=Boolean(model.needs)
 title.placeholder=model.needs?t('One detail is missing','还差一点信息'):t('Write a headline','写一个标题')
 edit.placeholder=model.needs?t('Add a description above to generate drafts.','请在上方补充一句具体用途。'):t('Write your post','写点正文')
 if(!model.needs&&ch===0&&model.kind==='general'&&!v.body&&!edits().has(key(ch))){
  edit.placeholder=t('The full description exceeds the X limit. Add a shorter line above or write here.','原文超过 X 上限。请在上方补充一句简短用途，或直接在这里写。')
 }
 $('#angles').disabled=model.needs||Boolean(enhanced(data)||model.note)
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
 edits().delete(key(state.channel))
 dirty=Boolean(data.artDirty||enhancedEdits(data)||data.zh?.edits.size||data.en?.edits.size||data.zh?.note||data.en?.note)
 compose();saveSession()
 toast(t('Restored default draft','已恢复默认初稿'))
}
for(const el of [title,edit,reply])el.oninput=()=>{
 const draft={heading:title.value,body:edit.value}
 const previous=fields(state.channel)
 $('#fullcopy').hidden=true
 if(!thread.hidden){
  draft.reply=reply.value
  if(previous.more)draft.more=continuations().map(el=>el.value)
 }
 dirty=true;edits().set(key(state.channel),draft)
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
$('#copythread').onclick=()=>copy(threadText(fields(0),cn),t('Thread copied. Paste separately.','已复制串帖，请逐条发。'))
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
  const manual=order(cn).filter(i=>edits().has(key(i))).map(i=>networks[i])
  const project={...model,manual,artDirty:data.artDirty}
  if(manual.length){
   delete project.fullDraft
   if(enhanced(data)){
    project.evidence=[project.evidence[0],...enhanced(data).book.facts.map(f=>(f.source?f.source+' · '+f.quote:(cn?'出处待核对':'Source not located')))]
   }
  }
  const {style,variant}=state,line=coverLine()
  const filename=kit?baseName()+'-kit.zip':button.dataset.filename
  const checked=[...state.checked]
  const posts=kit?networks.map((_,i)=>order(cn).includes(i)&&(!model.needs&&(i!==0&&!enhanced(data)||publishable(fields(i),i)))?(i===0?threadText(fields(0),cn):current(i)):''):null
  if(fontWait){
   button.disabled=true
   toast(t('Preparing the cover…','正在准备封面…'))
   await fontWait
  }
  let canvas=card
  if(project.repo===model.repo&&project.zh===model.zh&&style===state.style&&variant===state.variant&&line===coverLine()){
   cancelAnimationFrame(frame);draw()
  }else{
   canvas=document.createElement('canvas')
   canvas.width=card.width;canvas.height=card.height
   paint(canvas,project,style,line,variant)
  }
  const uri=canvas.toDataURL('image/png')
  if(kit){
   download(bundle(uri,posts,project,checked,line),'application/zip',filename)
   toast(project.kind==='readme'&&order(project.zh).some(i=>!posts[i])?t('ZIP skips unavailable or over-limit drafts','ZIP 已跳过不可用或超限稿件'):project.needs?t('Cover and notes only. No drafts yet.','已打包封面和手记，暂缺文案。'):t('ZIP sent to downloads','已发起 ZIP 下载'))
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
 const activeBook=enhanced(data)?.book
 cn=prefs.output==='auto'?zh:prefs.output==='zh'
 // If the provider supplied a single language, show that actual draft.
 // Never put a translation label on a fallback or change stored preferences.
 if(activeBook&&!activeBook.facts.some(f=>f[cn?'zh':'en']))cn=!cn
 const id=cn?'zh':'en'
 state=data[id]??={lines:null,angle:0,style:null,variant:0,selected:networks.map(()=>0),edits:new Map(),checked:[false,false,false],note:'',pitch:'',editingPitch:false,channel:order(cn)[0],lastTone:tone}
 if(!order(cn).includes(state.channel))state.channel=order(cn)[0]
 const activeRaw=(cn&&data.rawZh)?data.rawZh:data.raw
 const ai=enhanced(data)
 if(ai){
  const lang=cn?'zh':'en',facts=ai.book.facts.filter(f=>f[lang]),main=facts[0],use=facts.find(f=>f.kind==='feature')
  const r=ai.book.review
  const note=[r?.partial?t('Incomplete translation','译文不全'):'',
   r?.unlocated?t('Some sources need review','部分出处待核对'):'',
   r?.skipped?.length?t('Some sections were unreadable','部分段落未能读取'):''].filter(Boolean).join(' · ')
  const materialNote=[cn?'AI 草稿，事实与译文待核对。':'AI draft. Check facts and translations.',note,coverage(ai.packet,(en,zh)=>cn?zh:en)].filter(Boolean).join('\n')
  const name=data.repo.split('/')[1]
  model={repo:data.repo,name,notice:note,zh:cn,kind:'readme',style:0,topic:'README',feature:main[lang],
   audience:use?.[lang]||t('No additional details.','暂无更多细节。'),pain:facts.filter(f=>f.kind==='limit').map(f=>f[lang]).join('\n')||t('Check against the original.','请核对原文。'),
   titles:[main.brief?.[lang]||main[lang],main[lang],use?.brief?.[lang]||use?.[lang]||name],
   fullDraft:[ai.book.article?ai.book.channels[0][lang]:data.repo,...facts.map(f=>f[lang]),'https://github.com/'+data.repo,materialNote].join('\n\n'),
   evidence:[materialNote,...facts.map(f=>(f.source?f.source+' · '+f.quote:(cn?'出处待核对':'Source not located'))+' → '+f[lang]+(f.brief?(cn?' · 短句 ':' · Short ')+f.brief[lang]:''))]}
  // Keep generated cover text out of the free editor and its persisted state.
  state=ai[lang+'View']??={...state,checked:[false,false,false],lines:null,style:null,angle:0,selected:networks.map(()=>0),edits:new Map()}
  if(!order(cn).includes(state.channel))state.channel=order(cn)[0]
  const available=ai.book.usable?.[lang+(prefs.length==='short'?'short':'detail')]
  if(available&&!available.includes(state.channel)&&!edits().has(key(state.channel)))state.channel=available[0]
 }else{
  model=analyze(data.repo,data.entries.map(x=>x.name),activeRaw,cn,state.note,data.meta)
  model.release=data.release
  if(model.note)model.titles=[model.note,model.name,model.name]
 }
 if(state.lastTone!==tone||state.lastLength!==prefs.length){state.lastLength=prefs.length;state.checked[1]=false;state.lastTone=tone}
 state.style??=model.style;state.lines??=[...model.titles]
 for(const el of [edit,title,headline,$('#hooks'),card,$('#pitch')])el.lang=cn?'zh-CN':'en'
 const [owner,slug]=data.repo.split('/')
 $('#title').replaceChildren()
 add($('#title'),'span',owner+'/')
 $('#title').append(slug);$('#title').title=data.repo;$('#title').setAttribute('aria-label',data.repo)
 const footer=$('article footer')
 if(footer)put(footer,ai?t('Check sources. Edits stay in this tab across reloads. Export before closing.','请复核来源。本标签页刷新可恢复手稿，关闭前请导出。'):footer.dataset.i.split('|')[Number(zh)])
 put($('#source'),data.restored?t('Snapshot','资料快照'):data.sample?t('Saved sample','内置样稿'):t('Live GitHub','实时读取'))
 const basis=$('#basis')
 if(basis){
  basis.className='badge'+(model.needs?' warn':model.verified?'':' general')
  put(basis,model.needs?t('Needs description','待补充定位'):model.note?t('Custom note','自定义定位'):model.verified?t('Rule match','规则精编'):t('Excerpt draft','原文摘录'))
 }
 if(ai)put(basis,ai.name)
 if(ai&&(ai.packet.unavailable.length||ai.packet.documents.some(d=>d.partial||d.masked)))put(basis,basis.textContent+t(' · Partial or masked',' · 部分或已遮盖'))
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
 const supported=!enhanced(data)&&model.kind==='general'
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
 state.lines=prior.map((v,i)=>v??(next?(i?revised.name:next):revised.crossLang||revised.weak||activeRaw.trim().length<200?revised.name:revised.titles[i]))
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
$('#back').onclick=()=>{history.replaceState(null,'',location.pathname);display(true)}
$('#resume').onclick=()=>display(false)
function load(repo,entries,raw,sample=false,release=null,meta=null,rawZh=''){
 if(!sample&&restoreSaved(repo,false,false)){
  error='';put(status,'');pushRecent(repo)
  toast(t('Restored the draft and its saved sources.','已恢复手稿及原资料快照。'))
  return
 }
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
  history.replaceState(null,'',location.pathname)
  input.value='';sample(i)
 })
 pop('#examplesheet')
}
function setBusy(v){
 busy=v;input.readOnly=v;$('#basic').disabled=v;$('#examples').disabled=$('#make').disabled=$('#resume').disabled=v
 $('form').setAttribute('aria-busy',v)
 put($('#make span'),v?t('Reading…','读取中…'):t('Draft with AI','AI 写稿'))
}
input.oninput=()=>{error='';put(status,'');input.removeAttribute('aria-invalid')}
$('#basic').onclick=()=>$('form').onsubmit({preventDefault(){},basic:true})
$('#toBasic').onclick=()=>{basicOnly(data);render();saveSession()}
$('form').onsubmit=async e=>{
 e.preventDefault()
 if(busy)return
 try{
  const requested=parseInput(input.value);setBusy(true);error='busy';put(status,message(error,zh));input.removeAttribute('aria-invalid')
  const basic=e.basic||e.deep
  const record=await (basic?importRepo:importSnapshot)(requested)
  if(basic)record.rawZh=await chineseReadme(record.repo,record.entries,record.raw)
  const {repo,entries,raw,meta,rawZh}=record
  // AI drafting does not consume release notes.
  const release=basic&&raw.trim().length>=80?await latestRelease(repo):null
  error='';put(status,'')
  if(!consent())return
  if($('#prefs').open)$('#prefs').close()
  if($('#help').open)$('#help').close()
  load(repo,entries,raw,false,release,meta,rawZh)
  if(!basic)bindImport(record,data)
  input.value='https://github.com/'+repo
  if(!e.deep)history.replaceState(null,'','?repo='+encodeURIComponent(repo))
  if(e.basic&&enhanced(data))$('#toBasic').click()
  if(!e.basic&&!e.deep)$('#enhance').click()
  if(repo.toLowerCase()!==requested.toLowerCase()){
   toast(t('Using the current GitHub address: ','已切换到仓库当前地址：')+repo)
  }
 }catch(err){
  error=err;put(status,readError(err,t)||message(err.message,zh))
  input.setAttribute('aria-invalid','true');input.focus();reveal(status)
 }finally{setBusy(false)}
}
function restoreOrDeepLink(){
 const params=new URLSearchParams(window.location.search)
 const deepRepo=params.get('repo')
 if(deepRepo){
  input.value=deepRepo
  try{if(restoreSaved(parseInput(deepRepo),false))return}catch{}
  $('form').onsubmit({preventDefault(){},deep:true})
  return
 }
 try{const last=JSON.parse(session().getItem(sessionKey));restoreSaved(last.repo,true,last.sample)}catch{}
}
function restoreSaved(repo,resume,sampleOK=resume){
 if(!repo)return false
 try{
  const saved=JSON.parse(session().getItem(draftKey(repo,sampleOK)))
  if(!sampleOK&&saved?.sample||saved?.repo?.toLowerCase()!==repo.toLowerCase()||!Array.isArray(saved.entries)||typeof saved.raw!=='string')return false
  data={
   restored:true,artDirty:!!saved.artDirty,cover:Boolean(saved.cover),repo:saved.repo,entries:saved.entries,raw:saved.raw,rawZh:typeof saved.rawZh==='string'?saved.rawZh:'',sample:Boolean(saved.sample),
   release:saved.release||null,meta:saved.meta||null,cache:new Map(),
   zh:unpackState(saved.zh),en:unpackState(saved.en)
  }
  restoreAI(data,saved.ai)
  dirty=Boolean(saved.dirty)
  render()
  display(resume&&Boolean(saved.home))
  return true
 }catch{return false}
}
for(const button of all('.baractions button,.links button'))button.disabled=false
setupEnhancement($,()=>data,t,()=>{render();saveSession()})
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
