// No network. Exercise the same analyzer, editable fields and assembled text as the app.
import assert from 'node:assert/strict'
import {analyze,copyFor,draft,headlines,weight} from '../dist/editor.js'
import samples from '../dist/examples.js'

const intro = [
 'Panel is a JavaScript library for building user interfaces.',
 'Build components that manage their own state.',
 'Update affected components when your data changes.',
 'It is designed for gradual adoption.'
].join('\n')
const jsx = [
 '```jsx',
 'function Greeting({ person }) { return <b>{person}</b> }',
 "const root = createRoot(document.getElementById('container'));",
 'root.render(<Greeting person="never-copy-me" />);',
 '```'
].join('\n')
let count=0,max=0
function check(m){
 const hooks=headlines(m,0)
 assert.equal(new Set(hooks).size,3)
 for(let a=0;a<3;a++){
  const versions=new Set()
  for(let t=0;t<3;t++){
   const {heading,body}=copyFor(m,t,0,a)
   const post=draft(m,t,0,a)
   assert.equal(heading,hooks[a])
   assert.equal(post,[heading,body].filter(Boolean).join('\n\n'))
   assert.equal(post,draft(m,t,0,a,'detail'))
   assert(post.endsWith('https://github.com/'+m.repo))
   assert.equal(post.match(/https:\/\//g)?.length,1)
   assert.doesNotMatch(post,/never-copy-me|undefined|Use it to |Work on a single interaction first|我最近|今天发布|可以用它来|[0-9]+[x×] faster/i)
   assert(weight(post)<=280,post)
   max=Math.max(max,weight(post));count++
   versions.add(post)
  }
  assert.equal(versions.size,3)
 }
}
for(const zh of [false,true]){
 for(const row of samples)check(analyze(...row,zh))
 for(const repo of ['facebook/react','react/react','example/panel']){
  const m=analyze(repo,[],intro+'\n'+jsx,zh)
  check(m)
  assert.match(draft(m,1,0,0),/createRoot/)
  assert.match(draft(m,1,0,0),zh?/小计/:/subtotal/)
  assert.equal(headlines(m,0).filter(h=>/[?？]$/.test(h)).length,1)
  for(const raw of [intro,intro+'\n'+jsx.replace('root.render','other.render'),intro+'\n<!--'+jsx+'-->']){
   const limited=analyze(repo,[],raw,zh)
   check(limited)
   for(let a=0;a<3;a++)assert.doesNotMatch(draft(limited,1,0,a),/createRoot|Greeting/)
  }
 }
 const weak=analyze('react/react',[],'Hello World!',zh)
 assert(weak.needs);assert.equal(draft(weak,1,0,0),'')
 const note=zh?'将课堂笔记按学科归档。':'Organize class notes by subject.'
 assert(draft(analyze('demo/empty',[],'',zh,note),1,0,0).includes(note))
 const ui=analyze('demo/ui',[],'A library for building user interfaces.',zh)
 check(ui);assert.doesNotMatch(draft(ui,1,0,0),/createRoot|React/)
 const formatter=analyze(...samples[0],zh)
 assert.match(draft(formatter,1,0,0),/diff/)
 assert.doesNotMatch(draft(formatter,1,0,2),/四个参数|Four arguments/)
 const nameOnly=analyze('prettier/prettier',[],'Hello World!',zh)
 assert(!draft(nameOnly,1,0,0))
 const markdown=analyze('demo/marked',[],'Parsing Markdown. Does not sanitize the output HTML.',zh)
 check(markdown)
 const packages=analyze('astral-sh/uv',[],'A Python package and project manager.',zh)
 check(packages);assert.doesNotMatch(draft(packages,1,0,0),/cache|缓存|faster|倍/)
}
console.log('X:',count,'drafts, maximum weight:',max,'including the opener and project link.')


const first=analyze(...samples[0])
const opener='Where’s the one-line fix in all those formatting changes?'
const paragraph='The first pass with Prettier can undo hand-aligned spacing. Keep it in its own commit so the actual fix is easy to spot.'
const before=[opener,paragraph,'https://github.com/prettier/prettier'].join('\n\n')
assert.equal(opener.length,57)
assert.equal(weight(opener),58) // v11 deliberately conservative for ’
assert.equal(weight(paragraph),120)
assert.equal(weight(before),205)
const after=draft(first,0,0,0)
assert(after.startsWith(opener+'\n\n'+paragraph+' Run git show'))
assert.equal(weight(after),266)
assert.equal(weight('中A\nhttps://example.org/a。'),29)
assert.equal(weight('https://a.com https://example.org/b!'),48)
assert.equal(weight('cafe\u0301'),4)
for(const zh of [false,true]){
 const m=analyze(...samples[0],zh)
 for(let tone=0;tone<3;tone++){
  const n=weight(draft(m,tone,0,0))
  assert(n>=230&&n<=270,n)
 }
 const md=analyze('doocs/md',[],'一款提供 Markdown 文档自动即时渲染为微信图文的工具，用于公众号排版。代码块提供多种高亮主题。支持 Mermaid 图表，可自定义主题色与 CSS 样式。',zh)
 check(md)
 const extra=analyze('o/long',[],'用于'+'超'.repeat(144)+'。',zh)
 assert(weight(draft(extra,0,0,0))<=280)
}
console.log('Screenshot, conservative estimate, URL, multilingual length and evidence checks passed.')
