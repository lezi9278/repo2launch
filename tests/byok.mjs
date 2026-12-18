// Offline replay with the same DOM and canvas dependencies as test:studio.
import {replay} from './replay.mjs'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
Object.defineProperty(globalThis.navigator,'language',{value:'en-US',configurable:true})
const require=createRequire(import.meta.url)
const {JSDOM}=require('jsdom'),{createCanvas}=require('@napi-rs/canvas')
const {window:w}=new JSDOM(readFileSync('dist/index.html','utf8'),{pretendToBeVisual:true,url:'https://studio.test/'})
globalThis.history=w.history;globalThis.location=w.location
globalThis.window=w;globalThis.document=w.document
globalThis.requestAnimationFrame=w.requestAnimationFrame.bind(w)
globalThis.cancelAnimationFrame=w.cancelAnimationFrame.bind(w)
w.matchMedia=()=>({matches:false})
w.document.fonts={load:async()=>{}}
w.HTMLCanvasElement.prototype.getContext=function(){if(!this.real){this.real=createCanvas(this.width,this.height);const ctx=this.real.getContext('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(c,...args)=>draw(c.real,...args)}return this.real.getContext('2d')}
w.HTMLCanvasElement.prototype.toDataURL=function(){return this.real.toDataURL()}
w.HTMLElement.prototype.scrollIntoView=function(){}
w.confirm=()=>true
globalThis.localStorage=w.localStorage
globalThis.sessionStorage=w.sessionStorage
w.scrollTo=()=>{}
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
let errors=[]
w.addEventListener('error',e=>errors.push(e.error))
w.HTMLAnchorElement.prototype.click=function(){}

Object.defineProperty(w,'isSecureContext',{value:true})
await import('../dist/app.js')
await replay(process.argv[2],process.argv[3])
assert.deepEqual(errors,[])
