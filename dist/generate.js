import {assemble} from './validate.js'
import {verifyMaterial,bareMaterial} from './documents.js'
import {eligible,validKey} from './providers.js'
import {candidateText,upstreamError} from './adapters.js'
import {upstream,instructions,schema} from './protocol.js'
async function bounded(stream,n){
 if(!stream)throw Error()
 const reader=stream.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
 let s=''
 try{
  for(;;){
   const {value,done}=await reader.read()
   if(done)return s+decoder.decode()
   if((n-=value.byteLength)<0){reader.cancel().catch(()=>{});throw Error()}
   s+=decoder.decode(value,{stream:true})
  }
 }finally{reader.releaseLock()}
}

// This is a browser-only operation. No app server, user-supplied URL,
// redirects, credential persistence or retry loop.
export async function generate(id,key,packet){
 if(!eligible(id))return {error:'P-PROVIDER'}
 if(!validKey(key))return {error:'P-KEY'}
 try{
  verifyMaterial(packet)
  if(JSON.stringify(packet).includes(key))return {error:'P-KEY'}
  if(bareMaterial(packet))return {error:'P-EMPTY'}
 }catch{return {error:'P-EVIDENCE'}}
 const signal=AbortSignal.timeout(45000)
 let stage='G-FETCH'
 try{
   const result=await fetch(...upstream(id,key,instructions(packet.repo,packet),packet,schema(packet.documents),signal))
   if(!result.ok)return {error:(await upstreamError(result,bounded))[0]}
   stage='G-BODY'
   const raw=await bounded(result.body,131072)
   stage='G-JSON'
   const data=JSON.parse(raw)
   if(!data||typeof data!=='object'||Array.isArray(data))return {error:stage}
   const {output,error}=candidateText(id,data)
   if(error)return {error}
   if(!output.trim())return {error:'G-EMPTY'}
   stage='G-TEXT'
   // Accept complete objects or explicitly labelled bilingual copy only.
   const clean=output.trim()
   const fenced=clean.match(/^```(?:json)?[ \t]*\r?\n([\s\S]*)\r?\n```$/i)
   let answer
   try{
    answer=JSON.parse(fenced?fenced[1]:clean)
    if(typeof answer==='string'&&answer.trim().startsWith('{'))answer=JSON.parse(answer)
   }catch{
    // A complete labelled bilingual article is still usable. Do not mine
    // partial JSON, unlabelled provider messages or hidden reasoning.
    const sections=clean.match(/^(?:中文|简体中文|zh)\s*[:：]\s*([^{}\[\]]+?)\n(?:英文|English|en)\s*[:：]\s*([^{}\[\]]+)$/i)
    if(!sections||!sections[1].trim()||!sections[2].trim())return {error:'G-TEXT'}
    answer={opening:{zh:sections[1],en:sections[2]}}
   }
   if(JSON.stringify(answer).includes(key))return {error:'R-SAFE'}
   try{
    const book=assemble(answer,packet)
    // Also check the final form after removing presentation markup.
    if(JSON.stringify(book).includes(key))return {error:'R-SAFE'}
    return {book}
   }catch(e){
    if(e?.message==='R-SAFE'||e?.message==='R-INSUFFICIENT')return {error:e.message}
    return {error:'R-CHECK'}
   }
  }catch{return signal.aborted?{error:'G-TIME'}:{error:stage}}
}
