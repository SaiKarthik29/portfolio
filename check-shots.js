import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'msedge'})
await Promise.all(['https://stylofit.vercel.app','https://saikarthik29.github.io/currency-converter/'].map(async(url,i)=>{
 const p=await browser.newPage({viewport:{width:1080,height:810}})
 try{
 const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:18000})
 await p.waitForTimeout(i?2000:11000)
 console.log(r.status(),p.url(),await p.title(),(await p.locator('body').innerText()).slice(0,180))
 if(r.ok())await p.screenshot({path:'preview'+(i+1)+'.jpg',quality:90})
 }catch(e){console.log(e.message)}
}))
await browser.close()
