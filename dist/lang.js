export function message(key,zh){
 const msgs={
 blank:['Enter a public GitHub repository URL, such as https://github.com/owner/repo.','请粘贴公开的 GitHub 仓库链接，例如 https://github.com/作者/仓库名。'],
 host:['Enter a repository URL on github.com (or owner/repo).','请输入 github.com 上的公开仓库地址（或 作者/仓库名）。'],
 owner:['Add the repository name: https://github.com/owner/repo.','缺少仓库名，请填写为 https://github.com/作者/仓库名。'],
 url:['Enter a valid GitHub repository address such as https://github.com/owner/repo.','请填写有效的 GitHub 仓库地址，例如 https://github.com/作者/仓库名。'],
 moved:['This link redirects. Paste the current GitHub repository URL.','这个地址会跳转，请粘贴仓库当前的 GitHub 地址。'],
 token:['GitHub rejected the API token. Check or clear it in Settings.','GitHub 令牌无效或已过期，请在偏好设置中核对或清空。'],
 limited:['GitHub limited anonymous requests. Try later, add a token in Settings, or use a sample.','GitHub 暂时限制了匿名请求。可稍后重试、在设置中填入令牌，或先试用样稿。'],
 denied:['GitHub denied access. Check that the repository is public, or try a sample.','GitHub 拒绝访问，请确认仓库已公开，或先试用样例。'],
 missing:['Not found or private. If the repository moved, paste its current public URL.','未找到仓库或目录，也可能是私有的。如果仓库已改名或迁移，请粘贴当前公开地址。'],
 timeout:['GitHub took too long. Retry later or try a saved sample.','GitHub 响应超时，请稍后重试或先试用内置样稿。'],
 empty:['No entries found. Try a repository with files.','没有可读取的文件，请试试有内容的仓库。'],
 busy:['Reading public files from GitHub…','正在读取 GitHub 公开资料…'],
 github:['Could not read GitHub. Check your connection or try a sample.','暂时无法读取 GitHub，请检查网络或试用样例。']
 }
 return (msgs[key]||msgs.github)[Number(zh)]
}

const strokes={
 scope:'M19 13a8 8 0 1 1-8-8 M15 13a4 4 0 1 1-4-4 M11 13l6-6V4l3-3v3h3l-3 3h-3',
 picture:'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M16 8a1 1 0 1 0 .1 0',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
 settings:'M4 7h4m5 0h7m-16 10h8m5 0h3 M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 sliders:'M3 7h9m5 0h4M3 17h3m5 0h10M12 5h5v4h-5zM6 15h5v4H6z',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6 6-6-6 6-6',down:'m6 9 6 6 6-6',
 check:'m4 13 5 5L20 6',close:'m6 6 12 12M6 18 18 6',
 repo:'M6 8v8M18 8v2a3 3 0 0 1-3 3H9a3 3 0 0 0-3 3M9 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7',
 box:'M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
 pen:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',
 shuffle:'M3 6h2c6 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 4-3h3m-3-3 3 3-3 3',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2M16 5q0-2-2-2H5q-2 0-2 2v9q0 2 2 2',
 colors:'M12 3a9 9 0 1 0 0 18c3 0-2-5 3-5h2c7 0 5-13-5-13M7 13h.1M9 8h.1M14 7h.1M17 11h.1',
 stamp:'M3 20h18M4 16c0-5 6-3 6-6s-2-3-2-5c0-4 8-4 8 0 0 2-2 3-2 5s6 1 6 6z',
 book:'M12 6C8 3 4 4 2 4v14q6-1 10 2 4-3 10-2V4q-6-1-10 2v14',
 map:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
 reset:'M4 12a8 8 0 1 0 2.3-5.6L4 8.5M4 4v4.5h4.5',
 external:'M14 4h6v6M20 4l-9 9M17 13v6H5V7h6'
}
export function icons(){
 for(const el of document.querySelectorAll('[data-icon]')){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d',strokes[el.dataset.icon]);svg.append(path);el.append(svg)
 }
}
export function labels(zh,root=document){
 for(const e of root.querySelectorAll('[data-i]'))e.textContent=e.dataset.i.split('|')[Number(zh)]
 for(const el of root.querySelectorAll('.close'))el.setAttribute('aria-label',zh?'关闭':'Close')
}
export function localize(zh){
 const t=(a,b)=>zh?b:a
 document.documentElement.lang=t('en','zh-CN')
 document.title=t('Repo2Launch · GitHub launch posts and covers','Repo2Launch · 项目文案与分享封面')
 labels(zh)
 for(const id of ['back','resetdraft','settings']){
  const button=document.getElementById(id)
  if(button)button.title=button.querySelector('span').textContent
 }
 const toggle=document.querySelector('#langtoggle')
 if(toggle){
  toggle.textContent=t('中文','EN')
  toggle.setAttribute('aria-label',t('Switch interface to Chinese','切换界面为英文'))
 }
 for(const [selector,en,cn] of [
  ['#gull','Say hello to the seagull','和海鸥打招呼'],
  ['#url','Public GitHub repository URL','公开 GitHub 仓库链接'],
  ['.post','Post drafts','发布稿'],['#channels','Channel','发布渠道'],['#platforms','Choose a channel','选择发布平台'],
  ['#posttitle','Post headline','稿件标题'],['#copytext','Post body','正文']
 ])document.querySelector(selector)?.setAttribute('aria-label',t(en,cn))
}
