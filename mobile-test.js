import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
for(const [width,height] of [[320,568],[360,800],[430,932],[768,1024],[844,390],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 await p.goto(new URL('./Odyssey.html',import.meta.url).href)
 await p.evaluate(()=>document.fonts.ready)
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth && document.querySelector('header').scrollWidth<=innerWidth))
 const shot=async n=>p.screenshot({path:'check-touch'+width+n+'.png'})
 await shot('home')
 await p.tap('#scroll')
 await p.waitForSelector('.entered')
 await p.tap('#mode')
 await p.waitForSelector('#hint:text("Use the arrows")')
 const mode=await p.locator('#mode').boundingBox()
 const pad=await p.locator('.pad').boundingBox()
 assert((pad.y>=mode.y+mode.height || pad.x>=mode.x+mode.width) && pad.y+pad.height<=height)
 await shot('maze')
 await p.tap('#mode')
 for(const id of ['skills','projects','experience','achievements','contact']){
 const menu=await p.isVisible('#indexToggle')
 if(menu)await p.tap('#indexToggle')
 await p.tap((menu?'#chapters':'#primary')+' [href="#'+id+'"]')
 await p.waitForSelector('.reading[data-section='+id+']')
 assert(await p.evaluate(()=>document.querySelector('.reading').scrollWidth<=innerWidth+1),id)
 if(id==='projects'&&width===360){
  for(const viewport of [{width:height,height:width},{width,height}]){
   await p.setViewportSize(viewport)
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   assert.equal(await p.locator('.reading').getAttribute('data-section'),'projects')
  }
 }
 }
 await p.close()
 console.log(width,height,'ok')
}
}finally{await b.close()}
