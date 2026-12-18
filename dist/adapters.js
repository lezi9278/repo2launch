function geminiOutput(data){
 if(data.promptFeedback?.blockReason)return {error:'G-REFUSED'}
 if(!Array.isArray(data.candidates))return {error:'G-SHAPE'}
 if(!data.candidates.length)return {error:'G-EMPTY'}
 const [c]=data.candidates
 if(!c||data.candidates.length!==1||typeof c.finishReason!=='string')return {error:'G-SHAPE'}
 if(['SAFETY','RECITATION','BLOCKLIST','PROHIBITED_CONTENT','SPII','IMAGE_SAFETY','MODEL_ARMOR'].includes(c.finishReason))return {error:'G-REFUSED'}
 if(c.finishReason!=='STOP')return {error:c.finishReason==='MAX_TOKENS'?'G-MAX':'G-STOP'}
 const parts=c.content?.parts
 if(!Array.isArray(parts)||parts.some(p=>!p||typeof p.text!=='string'||p.functionCall))return {error:'G-SHAPE'}
 return {output:parts.filter(p=>!p.thought).map(p=>p.text).join('')}
}

function chatOutput(data){
 if(!Array.isArray(data.choices))return {error:'G-SHAPE'}
 if(!data.choices.length)return {error:'G-EMPTY'}
 const [c]=data.choices
 if(!c||data.choices.length!==1||typeof c.finish_reason!=='string')return {error:'G-SHAPE'}
 if(c.finish_reason==='content_filter'||c.message?.refusal)return {error:'G-REFUSED'}
 if(c.finish_reason!=='stop')return {error:c.finish_reason==='length'?'G-MAX':'G-STOP'}
 const m=c.message
 if(!m||m.role!=='assistant'||m.tool_calls?.length||m.function_call)return {error:'G-SHAPE'}
 if(m.content===null)return {error:'G-EMPTY'}
 // Compatible chat gateways can split a single message into plain text
 // blocks. Refuse mixed content, calls, refusals and unfinished messages.
 if(Array.isArray(m.content)){
  if(!m.content.length)return {error:'G-EMPTY'}
  if(m.content.some(b=>b?.type==='refusal'))return {error:'G-REFUSED'}
  if(m.content.some(b=>b?.type!=='text'||typeof b.text!=='string'||Object.keys(b).some(k=>k!=='type'&&k!=='text')))return {error:'G-SHAPE'}
  return {output:m.content.map(b=>b.text).join('')}
 }
 return typeof m.content==='string'?{output:m.content}:{error:'G-SHAPE'}
}

export function candidateText(id,data){
 if(data.error)return {error:'G-SHAPE'}
 return id==='gemini'?geminiOutput(data):chatOutput(data)
}

// Read only a bounded error envelope. Never relay status text, provider
// messages, response headers or user-supplied values to the editor.
export async function upstreamError(res,bounded){
 const n=res.status
 if(n>=300&&n<400){res.body?.cancel().catch(()=>{});return ['G-REDIRECT',502]}
 let code,type,region=false
 if([400,403,429].includes(n)){
  try{
   const e=JSON.parse(await bounded(res.body,16384))?.error
   code=e?.code;type=e?.type
   region=/user location is not supported|unsupported (?:country|region)|not (?:available|supported) in (?:your|this) (?:region|country|location)/i.test(e?.message||'')
   if(e?.details?.some?.(d=>d?.reason==='BILLING_DISABLED'))return ['G-BILLING',402]
  }catch{}
 }else res.body?.cancel().catch(()=>{})
 if(n===402||[code,type].some(k=>['credit_balance_exhausted','insufficient_quota','billing_hard_limit_reached','organization_spend_limit_exceeded','project_spend_limit_exceeded','api_key_spend_limit_exceeded','organization_usage_limit_exceeded'].includes(k)))return ['G-BILLING',402]
 if(region||[code,type].some(k=>['unsupported_country_region_territory','region_not_supported'].includes(k)))return ['G-REGION',403]
 if(n===401||n===403||n===429)return ['G-'+n,n]
 if(n===408||n===504)return ['G-TIME',504]
 if(n===400||n===404||n===422)return ['G-'+n,502]
 return [n>=500&&n<600?'G-5XX':'G-HTTP',502]
}
