import {releaseLine} from './release.js'
import {zipSync,strToU8} from './vendor/fflate.js'
export const pngBytes=uri=>Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0))
export function bundle(uri,posts,m,checked,headline){
 const cn=m.zh
 const files={'cover.png':pngBytes(uri)}
 const names=cn?['X-文案.txt','Reddit-文案.txt','Product-Hunt-文案.txt','掘金.md','微信公众号.txt','即刻.txt']:['X.txt','Reddit.txt','Product-Hunt.txt']
 posts.forEach((s,i)=>{if(s.trim())files[names[i]]=strToU8(s)})
 const labels=cn?['封面','文案','依据']:['Cover','Copy','Sources']
 const meta=m.meta
 const metaLines=meta?[
  meta.description?(cn?'仓库简介：':'Repository description: ')+meta.description:'',
  meta.topics?.length?(cn?'主题标签：':'Topics: ')+meta.topics.join(', '):'',
  [meta.language&&(cn?'主语言：':'Language: ')+meta.language,meta.license&&(cn?'许可证：':'License: ')+meta.license,meta.archived&&(cn?'状态：已归档':'Status: Archived')].filter(Boolean).join(' · ')
 ].filter(Boolean):[]
 const lines=[m.name,'https://github.com/'+m.repo,'',headline,'',
  ...labels.map((s,i)=>(checked[i]?'[x] ':'[ ] ')+s),'',
  cn?'请在发布前核对。插画和示例仅为示意。':'Review before posting. Art and examples are illustrative.',
  m.needs?(cn?'资料不够，请补充定位。':'Add a project description before writing posts.'):m.feature,
  m.note?(cn?'定位由用户补充。':'Positioning supplied by the user.'):'',
  ...(metaLines.length?['',cn?'仓库公开元数据':'Repository metadata',...metaLines]:[]),
  ...(m.release?['',cn?'GitHub 正式发布':'GitHub release',releaseLine(m.release,cn),m.release.url,m.release.excerpt,
   (cn?'发布于 ':'Published ')+m.release.publishedAt,(cn?'读取于 ':'Retrieved ')+m.release.fetchedAt]:[]),
  '',cn?'README 摘录（原文）':'README excerpts (original)',...m.evidence]
 files[cn?'发布护照.txt':'Launch-passport.txt']=strToU8(lines.join('\n'))
 return zipSync(files,{level:0})
}
