const address='mail2sriramsaikarthik@gmail.com'
const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const envelope=icon('M2 5h20v14H2z M2 6l10 7 10-7')
const copy=icon('M9 9h12v12H9z M5 15H3V3h12v2')
const send=icon('M22 2L2 10l8 4 4 8z M10 14L22 2')
const accessKey=(import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim()
export const heading='Let’s connect.'
export const contact=`
<div class="reach">
 <aside>

  <div class="mail"><a href="mailto:${address}">${envelope}<span>${address}</span></a><button type="button" aria-label="Copy email address" title="Copy email address">${copy}</button></div>
  <output aria-live="polite"></output>

  <div class="social">
   <a href="https://github.com/SaiKarthik29" aria-label="GitHub" title="GitHub"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.07c-3.06.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.57 1.2 3.2.92.1-.71.38-1.19.7-1.46-2.44-.28-5-1.22-5-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .93-.3 3.03 1.12a10.5 10.5 0 0 1 5.52 0c2.1-1.42 3.02-1.12 3.02-1.12.6 1.51.23 2.63.12 2.91.7.77 1.13 1.75 1.13 2.95 0 4.22-2.57 5.15-5.02 5.42.4.34.75 1.01.75 2.04v3.03c0 .29.2.63.76.53A11 11 0 0 0 12 1Z"/></svg></a>
   <a href="https://www.linkedin.com/in/sai-karthik-sriram-6a4285278/" aria-label="LinkedIn" title="LinkedIn"><b>in</b></a>
   <a download="Sai-Karthik.pdf" href="${document.querySelector('#resume').href}">Résumé ↓</a>
  </div>
 </aside>
 <form>
  <input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off">
  <label>Name<input autocomplete="name" name="sender" required maxlength="100" pattern=".*\\S.*" placeholder="Your name"></label>
  <label>Email<input type="email" autocomplete="email" name="email" required maxlength="254" placeholder="you@example.com"></label>
  <label>Message<textarea name="message" required maxlength="1500" placeholder="What are you building?"></textarea></label>
  <button type="submit">${send} Send message</button>
  <output aria-live="polite"></output>
 </form>
</div>`
document.addEventListener('submit',async e=>{
 const form=e.target
 if(!form.closest('.reach'))return
 e.preventDefault()
 const data=new FormData(form)
 const name=data.get('sender').trim(),email=data.get('email'),message=data.get('message').trim()
 const status=form.querySelector('output')
 if(!message){status.textContent='Please enter a message.';form.elements.message.focus();return}
 const submit=form.querySelector('[type="submit"]')
 if(submit.disabled||data.has('botcheck'))return
 if(!accessKey){
  status.textContent='Message delivery is not set up yet. Please use the email address above.'
  return
 }
 submit.disabled=true
 status.textContent='Sending…'
 try{
  const response=await fetch('https://api.web3forms.com/submit',{
   method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({access_key:accessKey,subject:'New portfolio inquiry',name,email,message}),
   signal:AbortSignal.timeout(18000)
  })
  const result=await response.json()
  if(!response.ok||result.success!==true)throw Error('Submission rejected')
  form.reset()
  status.textContent='Thanks for getting in touch. Your message was sent.'
 }catch{
  status.textContent='Couldn’t confirm delivery. Please try again or email me directly.'
 }finally{submit.disabled=false}
})
document.addEventListener('click',async e=>{
 const button=e.target.closest('.mail button')
 if(!button)return
 const aside=button.closest('aside'),status=aside.querySelector('output')
 try{
  await navigator.clipboard.writeText(address)
  status.textContent='Email address copied'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(aside.querySelector('.mail span'))
  const selection=getSelection()
  selection.removeAllRanges();selection.addRange(range)
  status.textContent='Email selected. Use Copy to save it.'
 }
})
