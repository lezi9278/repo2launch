// One immutable catalogue for display and direct requests.
// Only the identifier can be selected. No URL, model or header override.
export const providers=Object.freeze({
 gemini:Object.freeze({name:'Gemini',model:'gemini-3.5-flash-lite',endpoint:'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'}),
 deepseek:Object.freeze({name:'DeepSeek',model:'deepseek-flash',endpoint:'https://api.deepseek.com/chat/completions'}),
 openai:Object.freeze({name:'OpenAI',model:'gpt-6-luna',endpoint:'https://api.openai.com/v1/chat/completions'})
})
export const eligible=id=>Object.hasOwn(providers,id)
export const validKey=s=>/^[A-Za-z0-9._~+/-]{12,510}={0,2}$/.test(s)
