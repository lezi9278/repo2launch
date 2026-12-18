import {requestBody} from './protocol.js'
import {inputLimit,material,byteCount} from './documents.js'
import {providers} from './providers.js'

// Local heuristic over the exact serialized body. No tokenizer/API dependency.
export function estimate(id,packet){
 const body=requestBody(id,packet)
 const ascii=body.replace(/[^\x00-\x7f]/gu,'').length
 return Math.ceil(ascii/3.6+([...body].length-ascii)*.68)
}
export function readingPlan(repo,files,unavailable=[]){
 // JSON overhead for thousands of disjoint parts can exceed the raw-byte
 // budget. Re-select locally before preview. Never retry a provider call.
 let cap=inputLimit,expanded
 for(let i=0;i<5;i++){
  try{expanded=material(repo,files,unavailable,cap);break}
  catch(e){if(e.message!=='wire')throw e;cap=Math.floor(cap*.6)}
 }
 if(!expanded)throw Error('size')
 const tokens=p=>Math.max(...Object.keys(providers).map(id=>estimate(id,p)))
 const n=tokens(expanded)
 if(n<=12000)return {standard:expanded}
 let limit=Math.min(cap,files.reduce((a,f)=>a+byteCount(f.raw),0))
 let standard=expanded,k=n
 for(let i=0;i<5&&k>12000;i++){
  limit=Math.floor(limit*9900/k)
  try{standard=material(repo,files,unavailable,limit)}
  catch(e){if(e.message!=='wire')throw e;continue}
  k=tokens(standard)
 }
 if(k>12000)throw Error('size')
 return {standard}
}
