// Offline comparisons between channel outputs, using the application's public composer.
import {analyze,copyFor,draft,headlines,order,weight} from '../dist/editor.js'
import fixtures from '../dist/examples.js'
import assert from 'node:assert/strict'

const mFixture=['team/renderer',[],[
 'A JavaScript library for building user interfaces.',
 'Components that manage their own state can update affected components when data changes.',
 'Designed for gradual adoption, without rewriting existing code.',
 '```jsx',
 'function Greeting({ person }) { return <b>{person}</b> }',
 "const root = createRoot(document.getElementById('app'));",
 'root.render(<Greeting person="not-for-copy" />);',
 '```'
].join('\n')]
let passes=0
for(const row of [...fixtures,mFixture,
 ['team/charts',[],'A JavaScript library for visualizing data with a low-level approach, built on web standards.'],
 ['team/docs',[],'一款提供 Markdown 文档自动即时渲染为微信图文的工具，用于公众号排版。代码块提供多种高亮主题。支持 Mermaid 图表，可自定义主题色与 CSS 样式。']
])for(const zh of [false,true]){
 const m=analyze(...row,zh)
 assert(!m.needs,m.repo)
 for(const angle of [0,1,2])for(const mode of ['short','auto','detail']){
  const set=new Set()
  for(const ch of order(zh)){
   assert.equal(new Set(headlines(m,ch)).size,3)
   const variants=[]
   for(const tone of [0,1,2]){
    const {heading,body}=copyFor(m,tone,ch,angle,mode)
    const text=draft(m,tone,ch,angle,mode)
    const url='https://github.com/'+m.repo
    assert.equal(text,[ch===2?m.name:'',heading,body].filter(Boolean).join('\n\n'))
    assert(text.endsWith(url));assert.equal(text.split(url).length-1,1)
    assert.doesNotMatch(text,/not-for-copy|undefined|today we (?:launch|release)|try my tool|求赞|请投票|亲测|我用了|都是怎么编纂/)
    if(ch===0)assert(weight(text)<=280)
    if(ch===1)assert.match(text,/[?？]/)
    if(ch===2){assert([...heading].length<=60);assert([...body].length<=500,body)}
    if(ch===3&&mode==='detail'&&m.kind==='components')assert.match(body,/###.+\n\n.+createRoot/)
    if(ch===4&&m.kind==='components'&&mode!=='short'){
     assert.match(body,/createRoot/);assert.doesNotMatch(body,/###/)
    }
    if(ch===5)assert([...text].length<210,text)
    if(tone===1)set.add(text)
    variants.push(text);passes++
   }
   assert.equal(new Set(variants).size,3)
  }
  assert.equal(set.size,order(zh).length)
 }
}
for(const zh of [true,false]){
 const weak=analyze('react/react',[],'Hello!',zh)
 assert(weak.needs)
 for(const ch of order(zh))assert.equal(draft(weak,0,ch,0,'detail'),'')
 const note=zh?'按课程记录作业日期。':'Track assignments by due date.'
 const supplied=analyze('x/y',[],'',zh,note)
 for(const ch of order(zh))assert(draft(supplied,0,ch,0,'detail').includes(note))
}
console.log('Channels:',passes,'copy variants; editorial scope, limits, evidence and sparse README passed.')

