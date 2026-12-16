// Synthetic README, no network. Test the same analyzer and channel composer as the studio.
import assert from 'node:assert/strict'
import {analyze,copyFor,draft,headlines,order,weight} from '../dist/editor.js'

const intro=`Panel is a JavaScript library for building user interfaces.
Build small components that manage their own state.
Make views for each state. Update only relevant components when data changes.
Add features without rewriting existing code.
Designed for gradual adoption in an existing project.`
const sample=[
 '~~~jsx',
 'function Greeting({ person }) { return <b>{person}</b> }',
 "const root = createRoot(document.getElementById('app'));",
 'root.render(<Greeting person="never-copy-me" />);',
 '~~~'
].join('\n').replaceAll('~~~','`'.repeat(3))
const fixture = (raw,zh=false)=>analyze('demo/panel',[],raw,zh)
for(const zh of [false,true]){
 const m=fixture(intro+'\n\n'+sample,zh)
 assert.equal(m.kind,'components')
 assert(m.evidence.includes('function Greeting({ person })'))
 assert(m.evidence.some(s=>s.includes('createRoot')))
 assert(!m.evidence.join(' ').includes('never-copy-me'))
 for(const channel of order(zh)){
  assert.equal(new Set(headlines(m,channel)).size,3)
  for(let tone=0;tone<3;tone++)for(let angle=0;angle<3;angle++){
   const auto=draft(m,tone,channel,angle),detail=draft(m,tone,channel,angle,'detail')
   assert(!/never-copy-me|HelloMessage|undefined|<Greeting|release notes/i.test(detail))
   assert(detail.endsWith('https://github.com/demo/panel'))
   if(channel===0||channel===5){
    assert.equal(auto,detail)
    assert.equal(auto,draft(m,tone,channel,angle,'short'))
    if(channel===0)assert(weight(auto)<=280)
   }else{
    for(const d of [auto,detail]){
     assert.match(d,/createRoot/)
     assert.match(d,/Greeting/)
     assert.match(d,/person/)
    }
    if(channel===2)assert([...copyFor(m,tone,channel,angle).heading].length<=60)
    if(channel===3||channel===4)assert.match(detail,/购物车/)
   }
  }
 }
}
for(const raw of [
 intro,
 intro+'\n<!--\n'+sample+'\n-->',
 intro+'\n'+sample.replace('root.render','other.render'),
 intro+'\n'+sample.replace('<Greeting','<Unknown'),
 intro+'\n'+sample.replace('person=','wrong='),
 intro+'\n'+sample.replaceAll('person','secret'),
 intro+'\n'+sample.replace('root.render','//root.render'),
 intro+'\n'+sample.replace('root.render','```\n```jsx\nroot.render')
]){
 const m=fixture(raw,true)
 assert(!/createRoot|Greeting|never-copy-me|HelloMessage|JSX/.test(draft(m,1,4,0,'detail')))
}
assert.notEqual(analyze('react/react',[],'Short notes about user interfaces.').kind,'components')
console.log('Component copy: bilingual channels, matched JSX, missing/unsafe evidence and short limits passed.')
