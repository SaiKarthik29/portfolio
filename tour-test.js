import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:960,height:620}})
p.on('pageerror',e=>console.error(e))
p.on('console',e=>{if(e.type()!=='log')console.log(e.text().slice(0,180))})
p.setDefaultTimeout(15000)
await p.goto(new URL('./Odyssey.html',import.meta.url).href)
await p.waitForSelector('#journey')
const go=n=>p.evaluate(n=>{const e=document.querySelector('#journey');scrollTo({top:e.offsetTop+n*(e.offsetHeight-innerHeight),behavior:'instant'})},n)
const shot=async name=>{await p.waitForTimeout(1300);await p.screenshot({path:'check-'+name+'.png'})}


await p.evaluate(()=>scrollTo({top:7000,behavior:'instant'}))
await p.waitForTimeout(1400)
assert(await p.evaluate(()=>scrollY<1200))
await p.waitForTimeout(2200)
assert(await p.evaluate(()=>scrollY<640))
await p.waitForFunction(()=>scrollY>=873)
console.log('after intro',await p.evaluate(()=>scrollY))
await go(.1+.9*(2+.78)/7)
await p.waitForSelector('#hint .project')
assert.equal(await p.locator('#hint .project').count(),5)
await p.waitForFunction(()=>Array.from(document.querySelectorAll('#hint img')).every(img=>img.naturalWidth>0))
await shot('gallery')
await p.click('#primary a:last-child')
await p.waitForSelector('#hint a[download]')
console.log('offline tour ok')
}finally{await b.close()}
