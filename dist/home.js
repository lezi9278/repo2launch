// Localize the first screen before the larger editor modules finish loading.
import {localize,icons} from './lang.js'
export const prefKey='repo2launch.prefs.v4'
function readPrefs(){
 let v={}
 try{v=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
 const lang=['zh','en'].includes(v.lang)?v.lang:/^zh\b/i.test(navigator.language)?'zh':'en'
 return {lang,length:['short','detail','auto'].includes(v.length)?v.length:'auto',output:['zh','en','auto'].includes(v.output)?v.output:'auto',tone:[0,1,2].includes(v.tone)?v.tone:1,reduce:v.reduce===true}
}

export const initialPrefs=readPrefs()
document.body.classList.toggle('paused',initialPrefs.reduce)
icons()
localize(initialPrefs.lang==='zh')

// An early Enter must not trigger a native page reload while app.js loads.
const form=document.querySelector('#home form')
form.onsubmit=function waitForEditor(event){
 event.preventDefault()
 if(form.getAttribute('aria-busy')==='true')return
 form.setAttribute('aria-busy','true')
 document.addEventListener('DOMContentLoaded',()=>{
  form.removeAttribute('aria-busy')
  if(form.onsubmit===waitForEditor||!document.body.classList.contains('welcome'))return
  form.requestSubmit()
 },{once:true})
}

const gull=document.querySelector('#gull'),greeting=document.querySelector('#greeting')
let timer
export function resetGull(){
 clearTimeout(timer)
 gull.classList.remove('flying','happy')
 gull.removeAttribute('aria-disabled')
 greeting.textContent=''
}
gull.onclick=()=>{
 if(gull.hasAttribute('aria-disabled'))return
 const zh=document.documentElement.lang.startsWith('zh')
 const still=document.body.classList.contains('paused')||window.matchMedia('(prefers-reduced-motion: reduce)').matches
 gull.setAttribute('aria-disabled','true')
 gull.classList.add(still?'happy':'flying')
 greeting.textContent=still?(zh?'海鸥向你问好！':'The gull says hello!'):(zh?'海鸥飞出去兜风了。':'The gull takes flight.')
 // A timer also releases the button if animations are disabled by a user stylesheet.
 timer=setTimeout(resetGull,still?2000:5000)
}
gull.addEventListener('animationend',event=>{
 if(event.animationName!=='flight')return
 resetGull()
 greeting.textContent=document.documentElement.lang.startsWith('zh')?'海鸥回来了。':'The gull is back.'
 timer=setTimeout(resetGull,1800)
})
