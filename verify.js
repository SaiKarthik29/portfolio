import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
for(const [width,height] of [[1366,768],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>console.error(e))
 await p.goto(server.resolvedUrls.local[0])
 await p.evaluate(()=>document.fonts.ready)
 const shot=name=>p.screenshot({path:'check-'+width+name+'.png'})
 await shot('home')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))

 assert((await p.request.get(new URL(await p.locator('#resume').getAttribute('href'),p.url()).href)).headers()['content-type'].includes('pdf'))
 await p.click('#skip')
 assert.equal(await p.locator('#quick-projects .project').count(),5)
 assert.match(await p.innerText('#quick-experience'),/GyanNidhi Innovations/)
 assert.equal(await p.locator('#quick-experience li').count(),7)
 await shot('quick')
 await p.click('#skip')
 for(const [i,id] of ['about','skills','projects','experience','achievements','education','contact'].entries()){
  if(width<870)await p.click('#indexToggle')
  await p.click((width<870?'#chapters':'#primary')+' [href="#'+id+'"]')
  await p.waitForSelector('.reading[data-section='+id+']')
  if(id==='experience'){
  assert.match(await p.innerText('#hint'),/Frontend Developer Intern[\s\S]*GyanNidhi Innovations[\s\S]*August 2026 – Present[\s\S]*Secunderabad/)
  assert.equal(await p.locator('#hint li').count(),7)
  assert(await p.evaluate(()=>document.querySelector('.reading').scrollWidth<=innerWidth))
   assert.match(await p.textContent('#stage'),/04 \/ 06/)
   await shot('experience')
  }
  if(id==='achievements'||id==='education'){
   assert(await p.evaluate(()=>document.querySelector('.reading').scrollWidth<=innerWidth))
   assert.equal(await p.locator('#hint .records article').count(),id==='achievements'?4:3)
   await shot(id)
  }
  if(id==='achievements'){
   assert.match(await p.innerText('#hint'),/400\+[\s\S]*WJARR-2026-0797/)
   assert.equal(await p.locator('#hint .certs dt').count(),7)
  }
  if(id==='education')assert.match(await p.innerText('#hint'),/8.06[\s\S]*89.4%[\s\S]*Completed in 2021[\s\S]*10 \/ 10 CGPA/)
  assert.equal(await p.locator('#hint a:not([target="_blank"])').count(),0)
  if(id!=='contact')assert.equal(await p.locator('#actions a').count(),0)
  if(id==='achievements')assert(await p.locator('#hint .certs').isVisible())
  if(i===2){
   assert.equal(await p.locator('#hint .project').count(),5)
   await p.waitForFunction(()=>[...document.querySelectorAll('#hint img')].every(img=>img.naturalWidth>0))
   assert(await p.evaluate(()=>document.querySelector('.reading').scrollWidth<=innerWidth))
   await shot('projects')
   const outbound=p.locator('#hint a').first()
   await outbound.scrollIntoViewIfNeeded()
   const before=await p.locator('.reading').evaluate(e=>e.scrollTop)
   const [tab]=await Promise.all([p.waitForEvent('popup'),outbound.click()])
   await tab.close()
   assert.equal(await p.locator('.reading').evaluate(e=>e.scrollTop),before)
   await p.reload()
   await p.waitForTimeout(700)
   console.log(await p.evaluate(()=>[scrollY,history.state,document.querySelector('.chapter').scrollTop,document.querySelector('#landmark').textContent]))
   await p.waitForSelector('.reading[data-section="projects"]')
   assert(Math.abs(await p.locator('.reading').evaluate(e=>e.scrollTop)-before)<3)
  }
 }
 await shot('exit')
 assert(await p.evaluate(()=>document.querySelector('.reading').scrollWidth<=innerWidth))
 let requests=0
 await p.route('https://api.web3forms.com/submit',route=>{
  requests++
  const payload=route.request().postDataJSON()
  assert.equal(payload.message,'Hello & welcome!')
  assert.equal(payload.email,'ada@example.com')
  return route.fulfill({status:requests===1?503:200,json:{success:requests===2}})
 })
 await p.locator('#hint input[name=sender]').pressSequentially('Ada Shaw')
 await p.fill('#hint input[name=email]','ada@example.com')
 await p.fill('#hint textarea','Hello & welcome!')
 await p.click('#hint button[type=submit]')
 const status=p.locator('#hint form output')
 await p.waitForFunction(()=>!document.querySelector('#hint button[type=submit]').disabled)
 assert.equal(await p.inputValue('#hint textarea'),'Hello & welcome!')
 if(requests){
  assert.match(await status.innerText(),/confirm delivery/)
  await p.click('#hint button[type=submit]')
  await p.waitForFunction(()=>document.querySelector('#hint form output').textContent.includes('was sent'))
  assert.equal(requests,2)
  assert.equal(await p.inputValue('#hint textarea'),'')
 }else{
  assert.match(await status.innerText(),/not set up/)
  assert(!process.env.REQUIRE_CONTACT_TEST)
 }
 await p.click('#hint .mail button')
 await p.waitForFunction(()=>document.querySelector('#hint aside output').textContent.length>0)
 await p.click('#actions a:last-child')
 await p.waitForSelector('#home:not([inert])')
 console.log(width,'ok')
}
}finally{await browser.close();await server.close()}
