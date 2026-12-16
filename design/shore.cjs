// Pixel scenery drawn on a 600 × 180 grid. Build with @napi-rs/canvas.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs')
const c=createCanvas(600,180),g=c.getContext('2d')
let seed=688
const rand=n=>Math.floor(n*((seed=seed*16807%2147483647)/2147483647))
function r(x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function oval(x,y,w,h,color){
 for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/h/h));r(x-a,y+j,2*a+1,1,color)}
}
const ink='#263f54',sun='#fff6cf',white='#fffdef',shade='#c6dfdf',red='#ed5339',ruby='#b83a32'
const sky=g.createLinearGradient(0,0,0,145)
sky.addColorStop(0,'#d8f0ff');sky.addColorStop(.64,'#cfedff');sky.addColorStop(1,'#fff3ca')
r(0,0,600,180,sky)
oval(513,57,23,23,'#fff6ca');oval(513,57,20,20,'#ffdd83')
function cloud(x,y,w){
 for(let k=0;k<2;k++){
 let col=k?white:'#e1f2f5',yy=y-k*3
 for(let i=0;i<w;i+=5){
 let h=Math.round((Math.sin(i/w*Math.PI)*.22*w+Math.cos(i*.25)*2)*.5)
 r(x+i,yy-h,6,h+1,col)
 }
 }
 for(let i=0;i<4;i++)r(x+rand(w),y+2+rand(4),rand(w/3),1,white)
}
for(let p of [[-22,67,93],[51,54,70],[108,67,31],[468,83,55],[508,79,113],[-17,112,152],[103,114,79],[410,118,127],[545,103,120],[50,26,39],[430,35,24]])cloud(...p)
for(let i=0;i<600;i++){
 let h=Math.max(0,Math.floor(10*Math.sin(i/51+4)+3*Math.cos(i/9)+2*Math.sin(i/4)+4))
 r(i,136-h,1,h,'#9acdd4')
}
r(0,136,600,44,'#61bed3');r(0,136,600,1,'#479eb8')
for(let i=0;i<490;i++)r(rand(600),137+rand(43),1+rand(10),1,['#b4ebed','#89dce3','#469fbe','#fffadb'][rand(4)])
for(let i=0;i<55;i++)r(506+rand(19)-rand(20),136+rand(44),rand(12),1,'#fff3bd')
function trees(x,y,h){
 r(x-1,y-h,2,h,ink)
 for(let i=1;i<h-3;i++){
 let w=Math.floor(i*.29)-i%5*.55
 r(x-w,y-h+i,2*w+1,1,'#215955');r(x-w,y-h+i,w,1,'#347860')
 }
}
for(let j=0;j<2;j++){
 for(let i=0;i<160;i++){
 let x=j?599-i:i,y=Math.floor((j?126:117)+.24*i+Math.sin(i/8)*3+Math.max(0,i-85)*.6)
 r(x,y,1,180-y,'#345363')
 r(x,y,1,6+rand(9),'#547472')
 r(x,y,1,4+rand(4),'#398367');r(x,y,1,2+rand(2),'#83b949')
 if(i<110&&rand(5)===0)trees(x,y+2,7+rand(19))
 }
}
function house(x,y){
 r(x,y,25,14,ink);r(x+1,y+1,23,12,sun);r(x+17,y+1,7,12,'#c1cab9')
 r(x+19,y-9,3,8,ink)
 for(let i=0;i<8;i++){r(x+4-i,y-8+i,16+i*2,1,ink);r(x+5-i,y-7+i,14+i*2,1,i>5?ruby:red)}
 r(x+4,y+5,4,8,ink);r(x+11,y+4,4,4,ink);r(x+12,y+5,2,2,'#ffda70')
}
house(67,119)
for(let i=0;i<54;i++){
 const w=8+Math.floor(i/10),col=i>15&&i<30||i>43
 r(52-w,81+i,w*2,1,ink);r(53-w,81+i,w*2-2,1,col?red:white);r(52+Math.floor(w*.28),81+i,Math.floor(w*.72)-1,1,col?ruby:shade)
}
for(let y of [88,103,118])r(49,y,3,5,ink)
r(51,50,1,14,ink);r(52,51,10,4,red);r(61,52,5,3,ruby)
r(43,67,18,14,ink);r(45,68,14,10,'#ffbc59');r(47,68,6,10,sun);r(50,68,1,10,ink);r(56,68,1,10,ink)
for(let i=0;i<9;i++){r(51-i,59+i,2*i+2,1,ink);r(52-i,60+i,i*2,1,i<6?red:ruby)}
r(38,80,28,3,ink);r(38,74,28,1,ink);for(let i=38;i<67;i+=3)r(i,75,1,6,ink)
for(let j=0;j<2;j++)for(let i=0;i<176;i++){
 let x=j?599-i:i,y=Math.round((j?134:140)+i*.17+Math.sin(i*.05)*3+Math.max(0,i-92)*.45)
 r(x,y,1,50,'#418760');r(x,y,1,rand(20)+9,'#76b846');r(x,y,1,rand(6)+1,'#bcdc59')
}
for(let x of [6,17,583,599])trees(x,147,35+rand(28))
for(let i=0;i<200;i++){
 let x=rand(127),y=145+rand(34)
 if(y<146+x*.2)continue
 if(i%2)x=599-x
 r(x,y,1,4,'#286755');r(x-1,y,3,1,i%3?white:'#ffad38');r(x,y-1,1,3,i%3?'#ffde63':red)
}
// Postbox and a gull
r(543,116,7,34,ink);r(544,116,3,33,'#cd8952');r(527,99,39,22,ink)
oval(537,99,10,10,ink);oval(555,99,10,10,ink);r(537,89,19,16,ink)
r(528,99,37,20,red);r(537,90,19,13,red);oval(555,99,9,9,red);r(538,91,20,3,'#ff9670')
oval(537,99,9,9,ruby);r(528,99,19,20,ruby);r(530,100,14,3,ink);r(531,102,12,6,white);r(531,106,12,2,shade)
r(552,96,2,13,ink);r(553,95,8,5,sun);r(551,107,4,3,ink)
r(545,84,1,5,ruby);r(549,84,1,5,ruby);oval(547,81,8,5,ink);oval(547,81,7,4,white)
oval(542,76,5,5,ink);oval(542,76,4,4,white);r(540,75,2,2,ink);r(533,78,6,2,'#ff9b2e')
r(546,80,12,3,'#7296aa');r(554,79,6,2,ink)
for(let [x,y] of [[100,81],[113,75],[121,86],[476,55],[464,60]]){
 for(let j=0;j<4;j++){r(x+j,y+j*.55,2,1,ink);r(x+7-j,y+j*.55,2,1,ink)}
}
fs.writeFileSync('dist/shore.png',c.toBuffer('image/png'))
// Keep both landmarks in a narrow sky without squeezing their pixel grid.
const phone=createCanvas(360,180),pg=phone.getContext('2d')
pg.imageSmoothingEnabled=false
pg.drawImage(c,0,0,164,180,0,0,164,180)
pg.drawImage(c,250,0,32,180,164,0,32,180)
pg.drawImage(c,436,0,164,180,196,0,164,180)
for(let i=0;i<71;i++){let h=Math.floor(3+Math.sin(i/70*Math.PI)*11);pg.fillStyle="#fffdef";pg.fillRect(145+i,116-h,1,h)}
fs.writeFileSync('dist/bay.png',phone.toBuffer('image/png'))
