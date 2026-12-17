// Keep technical terms intact in mixed-language headlines.
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'word'}):null
export function titleTokens(text){
 return text.split(/(自动|统一|微信公众号|公众号|代码高亮|代码评审|代码格式|格式化|流程图|大模型|热更新|命令行|(?:[\p{Script=Latin}0-9_./@+-]\p{M}*)+)/gu)
  .flatMap((part,i)=>i%2?[part]:segmenter?[...segmenter.segment(part)].map(x=>x.segment):[...part])
}
const clip=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join('')+'…':s
const clusters=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
const glyphs=s=>clusters?[...clusters.segment(s)].map(x=>x.segment):[...s]
const sans='DM, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
const book='Fraunces, "Songti SC", "Noto Serif CJK SC", serif'
const closing=/^[、，。：；？！）】」』》…,.!?;:)}\]]/u
const opening=/[（【「『《({\[]$/u

// Keep words together unless even a single token is wider than the column.
// Punctuation belongs to its neighbour, including at the edge of the canvas.
function units(text){
 const result=[]
 for(const token of titleTokens(text.trim().replace(/\s+/g,' '))){
  for(const v of token.split(/(?<=[_\-/])/)){
   if(!v)continue
   if(result.length&&(closing.test(v)||opening.test(result.at(-1))||/^\p{M}/u.test(v)))result[result.length-1]+=v
   else result.push(v)
  }
 }
 return result
}
function linesAt(g,words,width){
 const measure=v=>g.measureText(v).width
 const lines=[]
 let line=''
 for(const word of words){
  const parts=measure(word)>width?glyphs(word):[word]
  for(const piece of parts){
   if(!line&&!piece.trim())continue
   if(line&&measure((line+piece).trimEnd())>width){
    let carry=''
    if(closing.test(piece)||opening.test(line)){
     const chars=glyphs(line.trimEnd())
     carry=chars.pop();line=chars.join('')
    }
    if(line.trim())lines.push(line.trimEnd())
    line=carry+piece.trimStart()
   }else line+=piece
  }
 }
 if(line.trim())lines.push(line.trim())
 return lines
}
// Fit a measured text block, then tighten the column to balance short tails.
export function fitBlock(g,text,width,height,maxSize,face,leading){
 const words=units(text)
 const font=size=>face.replace('@',size+'px')
 let lo=16,hi=maxSize,best
 while(lo<=hi){
  const size=(lo+hi)>>1
  g.font=font(size)
  const lines=linesAt(g,words,width)
  const step=Math.ceil(size*leading),h=size+(lines.length-1)*step
  if(h<=height){
   best={size,lines,step,h,font:g.font}
   lo=size+1
  }else hi=size-1
 }
 if(!best){
  g.font=font(16)
  const step=Math.ceil(16*leading),n=Math.floor((height-16)/step)+1
  const lines=linesAt(g,words,width).slice(0,n)
  const last=glyphs(lines.at(-1))
  while(last.length&&g.measureText(last.join('')+'…').width>width)last.pop()
  lines[n-1]=last.join('')+'…'
  best={size:16,lines,step,h:16+(n-1)*step,font:g.font}
 }
 g.font=best.font
 if(best.lines.length>1){
  const longest=Math.max(...words.map(v=>g.measureText(v).width))
  for(let w=width*.95;w>=width*.58;w-=width*.05){
   if(longest<=width&&longest>w)break
   const trial=linesAt(g,words,w)
   if(trial.length!==best.lines.length)break
   if(g.measureText(trial.at(-1)).width>=g.measureText(best.lines.at(-1)).width)best.lines=trial
  }
 }
 return best
}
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
 const block=(layout,x,top,color)=>{
  g.font=layout.font;g.fillStyle=color
  layout.lines.forEach((v,i)=>g.fillText(v,x,Math.round(top+layout.size*.81+i*layout.step)))
 }
 const mono=(s,x,y,size,color,w)=>label(s,x,y,size,color,w,500,'Plex')
 const signal=style===1,sketch=style===3
 const x=[64,60,50,62][style],width=[524,680,482,598][style]
 function overlay(){
  const face=sketch?'italic 690 @ '+book:(signal?'670':'795')+' @ '+sans
  // Limit name splitting for human-sized words and allow multi-line slugs.
  g.font=face.replace('@','64px')
  const widest=Math.max(...units(name).map(v=>g.measureText(v).width))
  const cap=Math.max(46,Math.floor(width*64/Math.max(1,widest)))
  const brand=fitBlock(g,name,width,signal?124:174,Math.min(cap,[110,99,96,106][style]),face,1.1)
  const cjk=/[\u3400-\u9fff]/u.test(headline)
  const title=fitBlock(g,headline,signal?1076:width,signal?115:Math.min(212,366-brand.h),
   Math.min(cjk?41:46,Math.max(28,Math.floor(brand.size*.72))),
   (cjk?'500':'530')+' @ '+sans,cjk?1.38:1.24)
  if(signal){
   block(brand,x,91,'#ffffff')
   block(title,x,577-title.h,'#edf4ff')
  }else{
   const gap=sketch?52:34
   const start=322-(brand.h+gap+title.h)/2
   block(brand,x,start,'#132431')
   if(sketch){
    const end=x+Math.min(width,Math.max(138,g.measureText(brand.lines.at(-1)).width))
    g.beginPath();g.moveTo(x,start+brand.h+18)
    g.quadraticCurveTo((x+end)/2,start+brand.h+8,end,start+brand.h+14)
    g.lineWidth=8;g.lineCap='round';g.strokeStyle=['#ec7856','#42b68c','#9483ed'][variant];g.stroke()
   }
   block(title,x,start+brand.h+gap,style===2?'#1e3940':'#354955')
  }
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
  const shade=g.createLinearGradient(0,115,0,271)
  shade.addColorStop(0,'#080b20');shade.addColorStop(.6,'#080b20e6');shade.addColorStop(1,'#080b2000')
  rect(0,0,1200,271,shade)
  mono(clip(repo,55),60,63,21,'#c6cfff',670)
  mono(clip(topic,30).toUpperCase(),790,63,20,'#d5e9ff',360)
  const fade=g.createLinearGradient(0,370,0,470);fade.addColorStop(0,'transparent');fade.addColorStop(1,'#080b20')
  rect(0,370,1200,260,fade)
  
 }else{
  const pop=(kind==='format'?['#96d6ff','#ffba91','#afeab7']:kind==='wsgi'?['#ffd784','#b6c6ff','#91e2d5']:['#d9fb62','#ffbc64','#84ece9'])[variant]
  rect(0,0,1200,630,pop)
  for(let i=0;i<1200;i+=24)for(let j=0;j<630;j+=24)rect(i,j,2,2,'#18241028')
  rect(48,46,52,52,ink,12);mono('>_',57,79,27,pop,38)
  mono(clip(repo,48),117,80,23,ink,630)
  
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
    block(fitBlock(g,topic,447,91,38,'700 @ '+sans,1.2),-236,-53,ink)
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
