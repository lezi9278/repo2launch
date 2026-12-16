// Keep technical terms intact in mixed-language headlines.
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'word'}):null
export function titleTokens(text){
 return text.split(/(微信公众号|公众号|代码高亮|代码评审|代码格式|格式化|流程图|大模型|热更新|命令行|[a-zA-Z0-9_./@+-]+)/gu)
  .flatMap((part,i)=>i%2?[part]:segmenter?[...segmenter.segment(part)].map(x=>x.segment):[...part])
}
const clip=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join('')+'…':s
export function paint(c,m,style,headline,variant=0,cache=null){
 const g=c.getContext('2d'),ink='#172327',paper='#f8f7f2'
 const {repo,name,topic,kind}=m
 const t=(en,cn)=>m.zh?cn:en
 let seed=Array.from(repo).reduce((a,b)=>(a*31+b.charCodeAt(0))%9991,19)+variant*37
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const rect=(x,y,w,h,col,r=0)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 const label=(s,x,y,size,color,max=1100,weight=700,font='DM')=>{
  g.fillStyle=color
  do{g.font=weight+' '+size+'px '+font+', "Noto Sans CJK SC", sans-serif';size--}while(size>19&&g.measureText(s).width>max)
  let out=s
  if(g.measureText(out).width>max){
   const chars=Array.from(out)
   while(chars.length>1&&g.measureText(chars.join('')+'…').width>max)chars.pop()
   out=chars.join('')+'…'
  }
  g.fillText(out,x,y)
 }
 const wrap=(s,x,y,w,size,lines,color,weight=600)=>{
  const tokens=titleTokens(s),minSize=24
  let out=[],finalSize=size
  for(let sz=size;sz>=minSize;sz--){
   finalSize=sz
   g.font=weight+' '+sz+'px DM, "Noto Sans CJK SC", sans-serif'
   out=['']
   for(const token of tokens){
    if(g.measureText(token).width>w){
     for(const ch of Array.from(token)){
      const next=out.at(-1)+ch
      if(g.measureText(next).width>w&&out.at(-1))out.push(ch)
      else out[out.length-1]=next
     }
     continue
    }
    const line=out.at(-1)+token
    if(g.measureText(line).width>w&&out.at(-1)&&!/^[，。！？、：；,.!?]/.test(token))out.push(token.trimStart())
    else out[out.length-1]=line
   }
   if(out.length<=lines)break
  }
  if(out.length>lines){
   out=out.slice(0,lines)
   const chars=Array.from(out[lines-1].trimEnd())
   while(chars.length>1&&g.measureText(chars.join('')+'…').width>w)chars.pop()
   out[lines-1]=chars.join('')+'…'
  }else if(out.length>1&&/^[\u3400-\u9fff]/.test(s)){
   const prev=out.at(-2),last=out.at(-1)
   const cut=prev.search(/[，。、？]/)+1
   if(cut>1&&g.measureText(prev.slice(cut)+last).width<=w&&cut>=3){
    out[out.length-2]=prev.slice(0,cut);out[out.length-1]=prev.slice(cut)+last
   }else if(g.measureText(last).width<w*.65){
    const words=titleTokens(prev+last)
    let best=g.measureText(prev).width-g.measureText(last).width
    for(let pos=1;pos<words.length;pos++){
     const a=words.slice(0,pos).join('').trim(),b=words.slice(pos).join('').trim()
     if(!a||!b||/^[，。！？、：；,.!?]/.test(b))continue
     const wa=g.measureText(a).width,wb=g.measureText(b).width
     if(Math.max(wa,wb)<=w&&Math.abs(wa-wb)<best){
      best=Math.abs(wa-wb);out[out.length-2]=a;out[out.length-1]=b
     }
    }
   }
  }
  out.forEach((v,i)=>label(v.trim(),x,y+i*finalSize*1.16,finalSize,color,w,weight))
 }
 const mono=(s,x,y,size,color,w)=>label(s,x,y,size,color,w,500,'Plex')
 function overlay(){
  if(style===0) wrap(headline,65,343,518,46,3,ink,500)
  if(style===3) wrap(headline,62,390,608,56,3,ink,550)
  if(style===1) wrap(headline,60,530,1090,48,2,'#ffffff',500)
  if(style===2) wrap(headline,49,330,480,52,4,ink,700)
 }
 g.save()
 if(cache?.has(style)){
  g.drawImage(cache.get(style),0,0);overlay();g.restore();return
 }
 if(style===0){
  const hue=[14,218,156][variant],tilt=rand()
  const bg=g.createLinearGradient(0,0,1160,500)
  bg.addColorStop(0,'#faf9f5');bg.addColorStop(1,'#e5e2da');rect(0,0,1200,630,bg)
  g.save();g.translate(933,318);g.rotate(-.62+tilt*.22)
  // A fan of individually lit, folded route cards
  for(let i=0;i<44;i++){
   const a=i/43
   g.save();g.translate(0,190-375*a);g.rotate(.26*Math.sin(a*5+variant)+.12)
   g.scale(1,.46);g.rotate(a*1.62+tilt)
   const fill=g.createLinearGradient(-190,-130,180,135)
   let accent=i>16&&i<26
   fill.addColorStop(0,accent?'hsl('+hue+',94%,69%)':'#fffefa')
   fill.addColorStop(.6,accent?'hsl('+hue+',94%,54%)':'#e5e4df')
   fill.addColorStop(1,accent?'hsl('+hue+',85%,34%)':'#8c8985')
   g.shadowColor='rgba(38,27,22,.38)';g.shadowBlur=11*c.width/1200;g.shadowOffsetY=7*c.width/1200
   rect(-188,-136,376,272,fill,45)
   g.shadowColor='transparent';g.strokeStyle='#ffffff9c';g.lineWidth=2;g.stroke();g.restore()
  }
  g.restore()
  rect(63,61,19,19,'hsl('+hue+',92%,52%)',6);mono(clip(repo,45),96,78,22,ink,490)
  label(name,57,270,122,'#151619',540,700)
  
  mono(clip(topic,42).toUpperCase(),65,567,21,'#535653',540)
  if(kind==='route'){
   for(let i=0;i<3;i++){
    const x=666+77*i,y=100+i*188
    rect(x,y,200,46,i===1?'#202326':'#ffffff',23)
    mono(t(['01  REQUEST','02  MIDDLEWARE','03  ROUTE'],['01  请求','02  中间件','03  路由'])[i],x+18,y+30,19,i===1?'white':ink,168)
   }
  }
 }else if(style===3){
  rect(0,0,1200,630,'#fff9e8')
  for(let i=0;i<1200;i+=32)for(let j=0;j<630;j+=32)rect(i,j,2,2,'#3c657644')
  const mark=['#fe8660','#72d3ac','#a89cff'][variant]
  function rough(x,y,a,b,width,color){
   for(let i=0;i<3;i++){
    g.beginPath();g.moveTo(x+rand()*4,y+rand()*4)
    g.quadraticCurveTo((x+a)/2+rand()*8,(y+b)/2+rand()*10,a+rand()*4,b+rand()*4)
    g.lineWidth=width;g.strokeStyle=color;g.stroke()
   }
  }
  g.save();g.translate(916,275);g.rotate(.135)
  rect(-170,-176,330,345,'#18243120',8);rect(-176,-186,330,345,'#fff',8)
  rect(-84,-201,142,42,'#f2d788b0')
  if(kind==='wechat'){
   mono('## Markdown',-139,-116,31,ink,260)
   rect(-139,-83,264,4,mark)
   label(t('In the editor','公众号排版'),-139,-28,34,ink,264)
   for(const [i,width] of [254,196,236].entries())rect(-139,0+i*22,width,7,'#b2c3c6',4)
   rect(-139,76,265,56,'#183343',6)
   mono('const x = 42',-123,114,27,'#f7c775',220)
  }else if(/charts|data grouping|可视化|数据分组|图表|监控|monitoring/i.test(topic)){
   const heights=[60,133,92,185,148]
   heights.forEach((h,i)=>{rect(-134+i*55,88-h,39,h,mark,5);rough(-134+i*55,88-h,-95+i*55,88-h,3,ink)})
   rough(-147,89,130,89,3,ink)
   mono(t('EXAMPLE','示意图'),-128,135,19,ink,225)
  }else{
  rect(-135,-106,122,85,mark,8)
  for(let [x,y] of [[-139,-112],[-5,34]]){
   rough(x,y,x+122,y,3,ink);rough(x,y,x,y+85,3,ink);rough(x+122,y,x+122,y+85,3,ink);rough(x,y+85,x+122,y+85,3,ink)
  }
  rough(-12,-78,60,-78,3,ink);rough(60,-78,60,12,3,ink);rough(60,12,42,-9,3,ink);rough(60,12,79,-11,3,ink)
  }
  g.restore()
  g.save();g.translate(853,560);g.rotate(-.63)
  rect(0,-23,330,46,ink,7);rect(4,-19,320,38,'#ffc23c',4);rect(5,4,318,14,'#f59636');rect(278,-19,19,38,ink);rect(297,-19,27,38,mark)
  g.beginPath();g.moveTo(-55,0);g.lineTo(0,-21);g.lineTo(0,21);g.closePath();g.fillStyle='#ffcc91';g.fill();g.strokeStyle=ink;g.lineWidth=4;g.stroke()
  rough(-56,0,-42,0,7,ink);g.restore()
  mono(clip(repo,46),62,82,23,ink,610)
  label(name,53,268,116,ink,620,800)
  rough(62,294,633,284,9,mark)
  
  mono(clip(topic,43).toUpperCase(),63,564,20,ink,600)
 }else if(style===1){
  const hue=[248,188,314][variant],phase=rand()*6.28
  rect(0,0,1200,630,'#080b20')
  const halo=g.createRadialGradient(760,346,0,760,346,600)
  halo.addColorStop(0,'hsla('+hue+',92%,57%,.48)');halo.addColorStop(1,'transparent');rect(0,0,1200,630,halo)
  for(let i=0;i<520;i++)rect(rand()*1200,rand()*630,1.5,1.5,'#ffffff45')
  if(kind==='compute'||/runtime|运行时|模型|models|compiler|编译器/i.test(topic)){
   g.save();g.translate(900,304);g.scale(1,.68);g.rotate(Math.PI/4)
   for(let i=0;i<4;i++){
    g.rotate(Math.PI/2)
    for(let j=-6;j<=6;j++){
     g.strokeStyle='hsl('+(hue+j*4)+',90%,75%)';g.lineWidth=2
     g.beginPath();g.moveTo(172,j*24);g.lineTo(195,j*24);g.lineTo(235,j*33);g.lineTo(260,j*33);g.stroke()
     rect(256,j*33-4,8,8,'#e8fcff',4)
    }
   }
   for(let i=18;i>=0;i--){
    rect(i-172,i-172,344,344,i===0?'#11162e':'hsl('+hue+',74%,'+(70-2*i)+'%)',25)
   }
   g.strokeStyle='#c1e4ff';g.stroke()
   for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    rect(i*32-13,j*32-13,26,26,'hsla('+(hue+rand()*65)+',100%,74%,'+(.25+rand()*.74)+')',4)
   }
   g.restore()
  }else{
  for(let j=0;j<82;j++){
   const v=j/82
   g.fillStyle='hsla('+(hue+v*90)+',100%,'+(55+v*36)+'%,'+(.35+v*.53)+')'
   for(let i=-4;i<1210;i+=4){
    const x=i/1200,amp=18+Math.exp(-((x-.68)**2)*14)*98
    const y=305+Math.sin(x*9+phase*.3+v*3)*amp+Math.sin(x*21-v*4+phase)*amp*.52+(v-.5)*105
    g.beginPath();g.arc(i,y,.72+v*.58,0,Math.PI*2);g.fill()
   }
  }
  }
  mono(clip(repo,55),60,63,21,'#c6cfff',670)
  label(name,55,183,113,'#fff',660,600)
  mono(clip(topic,30).toUpperCase(),790,63,20,'#d5e9ff',360)
  const fade=g.createLinearGradient(0,385,0,530);fade.addColorStop(0,'transparent');fade.addColorStop(1,'#080b20')
  rect(0,385,1200,245,fade)
  
 }else{
  const pop=(kind==='format'?['#96d6ff','#ffba91','#afeab7']:kind==='wsgi'?['#ffd784','#b6c6ff','#91e2d5']:['#d9fb62','#ffbc64','#84ece9'])[variant]
  rect(0,0,1200,630,pop)
  for(let i=0;i<1200;i+=24)for(let j=0;j<630;j+=24)rect(i,j,2,2,'#18241028')
  rect(48,46,52,52,ink,12);mono('>_',57,79,27,pop,38)
  mono(clip(repo,48),117,80,23,ink,630)
  label(name,44,245,103,ink,495,800)
  
  mono(clip(topic,36).toUpperCase(),50,570,22,ink,482)
  g.save();g.translate(855,322);g.rotate(-.045)
  rect(-267,-199,552,435,'#15211d',24);rect(-278,-212,552,435,paper,24)
  g.lineWidth=4;g.strokeStyle=ink;g.stroke()
  for(let i=0;i<3;i++)rect(-243+i*23,-180,13,13,ink,7)
  const rg=kind==='search'
  mono(rg?t('SEARCH EXAMPLE','搜索示例'):t('ILLUSTRATION','示意图'),18,-167,18,ink,228)
  rect(-277,-139,550,3,ink)
  if(rg){
   mono('$ rg "TODO"',-240,-67,34,ink,468)
   mono('src/main.rs',-239,1,24,'#54665e',438)
   mono('12: //',-245,56,29,ink,110);rect(-131,22,88,45,pop,6);mono('TODO',-122,56,29,ink,72);mono(': ship it',-42,56,29,ink,188)
   rect(-245,103,475,2,'#d0d4ce')
   mono(t('1 match in this example','示例中匹配了 1 行'),-240,163,22,ink,480)
  }else{
   if(kind==='format'){
    mono(t('BEFORE','整理前'),-236,-88,21,'#52685f',298)
    mono('const x={a:1,b:2}',-236,-32,37,ink,468)
    rect(-240,7,477,2,'#b9c9c6')
    mono(t('AFTER','整理后'),-236,64,21,'#52685f',298)
    const parts=['const x',' ','=',' ','{',' ','a:',' ','1,',' ','b:',' ','2',' ','};']
    let x=-236
    for(const part of parts){
     if(part===' ')rect(x+2,94,15,53,pop,3)
     mono(part,x,132,32,ink,part.length*19.2)
     x+=part.length*19.2
    }
   }else if(m.demo){
    const pair=
      ['wsgi','json','regex','markdown','fetch','ocr'].includes(kind)?t(['INPUT','OUTPUT'],['输入','输出']):t(['STEP 01','STEP 02'],['示意 01','示意 02'])
    mono(pair[0],-238,-82,19,'#54665e',435)
    mono(m.demo[0],-238,-20,32,ink,468)
    rect(-239,10,470,2,'#c5cec9')
    mono(pair[1],-238,68,19,'#54665e',435)
    rect(-247,93,490,78,pop,12)
    mono(m.demo[1],-227,144,32,ink,450)
   }else{
    mono(t('FOCUS','用途'),-236,-81,22,'#486051',450)
    wrap(topic,-236,-16,447,40,2,ink,700)
    rect(-241,75,471,86,pop,10)
    mono(name,-225,130,32,ink,430)
   }
  }
  g.restore()
 }
 if(cache){
  const layer=document.createElement('canvas');layer.width=1200;layer.height=630
  layer.getContext('2d').drawImage(c,0,0);cache.set(style,layer)
 }
 overlay()
 g.restore()
}
