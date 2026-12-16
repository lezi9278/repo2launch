import {listing,target} from './github.js'
import {message} from './lang.js'
const groups=[
 ['Source','</>','#5531d0',/^(src|lib|app|api|cmd|packages|server|client|core|internal|pkg|web|backend|frontend)$|\.(js|ts|tsx|jsx|go|rs|py|java|rb|cpp|c|php)$/i,'Possible entry points and implementation modules.'],
 ['Testing','✓','#007761',/test|spec|fixture|benchmark/i,'Likely checks, fixtures or benchmarks.'],
 ['Examples','◇','#aa441f',/demo|example|sample/i,'Possible starting points for trying the project.'],
 ['Docs','¶','#235bb9',/^(docs?|license|readme|changelog|history|wiki)|\.md$/i,'Documentation, history or license material.'],
 ['Tooling','{}','#a33776',/^\.|config|lock|package|docker|makefile|requirements|\.toml$|\.json$|\.ya?ml$/i,'Possible build, dependency and workflow settings.'],
 ['Other','+','#625d7a',/.*/,'Unclassified entries. Inspect these in the repository.']
]
const local=[
 ['源码','可能的入口和实现模块。'],['测试','可能包含测试、样本或基准。'],['示例','可以从这里找使用示例。'],['文档','文档、更新记录和许可证。'],['工具','可能包含依赖、构建和流程配置。'],['其他','未能判断用途，请打开原文件核对。']
]
function make(parent,tag,text='',cls=''){
 const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el
}
function link(parent,text,url){
 const el=make(parent,'a',text);el.href=url;el.target='_blank';el.rel='noopener noreferrer';return el
}
export function mapTree(data,model,zh){
 const t=(a,b)=>zh?b:a
 const tree=document.querySelector('#tree'),side=document.querySelector('aside')
 const {repo,entries,cache}=data
 tree.replaceChildren()
 make(tree,'div',model.name).id='root'
 const branches=make(tree,'div')
 function rows(parent,items,level){
  for(const item of items){
   const row=make(parent,'div','','file')
   const expandable=item.type==='dir'&&level<2
   if(expandable){
    const b=make(row,'button',item.name+'/')
    b.setAttribute('aria-expanded','false')
    link(row,t('Open','原址'),target(repo,item)).setAttribute('aria-label',t('Open ','打开 ')+item.path)
    const children=make(row,'div','','children');children.hidden=true
    b.onclick=async()=>{
     children.hidden=!children.hidden
     b.setAttribute('aria-expanded',!children.hidden)
     if(children.hidden||children.dataset.loaded)return
     b.disabled=true
     children.textContent=t('Reading…','读取中…')
     try{
      if(!cache.has(item.path))cache.set(item.path,await listing(repo,item.path))
      children.replaceChildren();rows(children,cache.get(item.path),level+1)
      children.dataset.loaded='yes'
     }catch(e){children.textContent=message(e.message,zh)}
     finally{b.disabled=false}
    }
   }else link(row,item.name+(item.type==='dir'?'/':''),target(repo,item))
  }
 }
 const buckets=groups.map(()=>[])
 for(const entry of entries){
  const i=[1,2,3,4,0,5].find(i=>groups[i][3].test(entry.name)&&!(i===4&&entry.name==='packages'))
  buckets[i].push(entry)
 }
 const picks=[]
 groups.forEach(([label,symbol,color,,desc],i)=>{
  const items=buckets[i];if(!items.length)return
  const branch=make(branches,'div','','branch'),btn=make(branch,'button',zh?local[i][0]:label)
  btn.dataset.symbol=symbol;btn.style.setProperty('--c',color)
  make(btn,'span',items.length)
  btn.onclick=()=>{
   for(const b of picks)b.setAttribute('aria-pressed',btn===b)
   data.group=i
   side.replaceChildren()
   make(side,'h3',zh?local[i][0]:label)
   make(side,'p',zh?local[i][1]:desc)
   make(side,'small',data.sample?t('SAVED ROOT · FOLDERS LOAD LIVE','样例根目录 · 子目录实时读取'):t('GITHUB ROOT','GitHub 实际路径'))
   rows(make(side,'div','','files'),items,0)
   if(model.evidence.length){make(side,'small',t('README · ORIGINAL','README · 原文'));make(side,'p',model.evidence[0])}
  }
  btn.dataset.group=i;picks.push(btn)
 })
 ;(picks.find(b=>Number(b.dataset.group)===data.group)||picks[0]).click()
}
