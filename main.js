import {drift} from './overlook.js'
import {contact,heading} from './contact.js'
import {journey} from './world.js'

const $ = s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
$('svg').setAttribute('preserveAspectRatio','none')
const route=$('#route')
const length=route.getTotalLength()
for(let i=0;i<=14;i++){
  const p=route.getPointAtLength(i*length/14)
  const dot=document.createElementNS('http://www.w3.org/2000/svg','ellipse')
  Object.entries({cx:p.x,cy:p.y,rx:i?7:11,ry:i?5:8,fill:'#fff9bc',stroke:'#ff7e18'}).forEach(([k,v])=>dot.setAttribute(k,v))
  $('#dots').append(dot)
}
// Give the landscape a painted frame before starting the route and its markers.
const landscape=$('.scene img')
$('#journey').style.setProperty('--cloud','url('+$('#cloud').src+')')
if(!reduced)drift($('.scene'))
landscape.decode().then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  $('.scene').classList.add('ready')
  if(!reduced)$('#dots').querySelectorAll('ellipse').forEach((dot,i)=>{
    dot.animate([{opacity:0},{opacity:1}],{duration:200,delay:1550*i/14,fill:'backwards'})
  })
}))).catch(()=>{/* Keep the route hidden if the landscape cannot load. */})
const projects=[
 ['MedScope Research','Python · PyTorch · SimCLR · FastAPI · React','For my major project, I built a research app for exploring chest X-ray models. It brings prediction heatmaps, similar cases and reviewer feedback into one place. I compared self-supervised pretraining with supervised learning on the same 2,000 held-out images across 14 findings. The results are for research only.','',''],
 ['SmartForm AI','TypeScript · React · Vite · Manifest V3 · Chrome Storage','I built a Chrome extension that matches form labels to a saved profile. It recognizes new fields as a page changes, skips completed inputs and lets users choose automatic filling, suggestions or manual control. Profile data stays in the browser.','SmartForm-AI',''],
 ['Attention Guardian AI','JavaScript · React · Node.js · Express · OpenRouter','I built a Chrome extension that replaces ads with study tips and quizzes related to the page. I also built a React dashboard for reviewing past tips and tracking learning activity.','AttentionGuardian-AI',''],
 ['StyloFit','HTML · CSS · JavaScript','I built a responsive store with measurement-based fitting, chatbot assistance, product pages and a shopping cart.','Stylofit','https://stylofit.vercel.app'],
 ['Currency Converter','HTML · CSS · JavaScript','I built a responsive converter with currency selectors, country flags and a rate lookup. Enter an amount and choose two currencies to see the result.','currency-converter','https://saikarthik29.github.io/currency-converter/']
]
const problems=[
 'How much does pretraining help when labeled images are limited?',
 'Forms often ask for the same information using different words.',
 'Ads interrupt study sessions and pull attention away from the lesson.',
 'Online shoppers need a way to judge fit before ordering clothes.',
 'Comparing prices across currencies means repeatedly recalculating amounts.'
]
const previews=[
 '<img decoding="async" src="'+new URL('./medscope.png',import.meta.url).href+'" alt="MedScope image analysis workspace with the X-ray upload panel and analysis overview">',
 '<img decoding="async" src="'+new URL('./smartform.png',import.meta.url).href+'" alt="SmartForm AI dashboard showing autofill settings and profile memory">',
 '<img decoding="async" src="'+new URL('./attention.png',import.meta.url).href+'" alt="Attention Guardian dashboard showing learning progress, topics and recent study tips">',
 '<img decoding="async" src="'+new URL('./preview1.jpg',import.meta.url).href+'" alt="StyloFit storefront with clothing categories and shopping cart">',
 '<img decoding="async" src="'+new URL('./preview2.jpg',import.meta.url).href+'" alt="Currency Converter with USD and INR selected">'
]
const types=['Major project','Chrome extension','Chrome extension','E-commerce','Web application']
const projectList=projects.map(([name,tech,desc,repo,url],i)=>`
 <article class="project">
  <div class="preview">${previews[i]}</div>
  <div class="copy">
   <small>0${i+1} / ${types[i]}</small>
   <h3>${name}</h3>
   <p>${problems[i]} ${desc}</p>
   <ul aria-label="Tech stack">${tech.split(' · ').map(tool=>'<li>'+tool+'</li>').join('')}</ul>
   <div class="links">${repo?'<a href="https://github.com/SaiKarthik29/'+repo+'">GitHub ↗</a>':''}${url?'<a href="'+url+'">Live demo ↗</a>':''}</div>
  </div>
 </article>`).join('')
const skills=[
 ['Languages','Java, Python, C, JavaScript, TypeScript'],
 ['Web interfaces','React, HTML, CSS, Vite'],
 ['Backend','Node.js, Express, FastAPI, REST APIs'],
 ['Databases','MongoDB, MySQL'],
 ['Machine learning','PyTorch, computer vision, self-supervised learning'],
 ['Browser extensions','Chrome Manifest V3, DOM APIs, Chrome Storage'],
 ['Development tools','Git, GitHub, VS Code, Vercel']
]
const stops=[
 ['about','About Me',[
  "I'm Sriram Sai Karthik, a final-year Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning at ACE Engineering College, Hyderabad.",
  "I'm passionate about software engineering, problem-solving and building intelligent applications that solve real-world challenges.",
  "My technical interests include Java, Data Structures and Algorithms, Full-Stack Web Development, Automation and AI-powered applications.",
  "Currently, I'm gaining industry experience as a Frontend Developer Intern at GyanNidhi Innovations Pvt. Ltd., where I contribute to software features, product testing, technical research and implementations.",
  "Beyond academics, I actively practice coding, explore emerging technologies and develop projects that combine creativity with practical engineering.",
  "My goal is to become a skilled Software Development Engineer who builds reliable, scalable and impactful software solutions."
 ].join('</p><p>')],
 ['skills','Skills','', '<dl>'+skills.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'],
 ['projects','Projects','',projectList+'<div class="links"><a href="https://github.com/SaiKarthik29?tab=repositories">More on GitHub ↗</a></div>'],
 ['experience','Experience','Frontend Developer Intern',
 `<div class="internship">
  <strong>GyanNidhi Innovations Pvt. Ltd.</strong>
  <div>August 2026 – Present · Internship</div>
  <div>Secunderabad, Telangana, India</div>
  <h3>Roles and responsibilities</h3>
  <ul>
   <li>Contributing to frontend development and software product improvements.</li>
   <li>Working on Job Pulse, a student dashboard for tracking job opportunities.</li>
   <li>Testing spreadsheet functions and document management features in GlexDrive.</li>
   <li>Researching Nextcloud Office and Collabora Online integrations and compatibility.</li>
   <li>Exploring NotebookLM synchronization and AI-powered marketing email generation workflows.</li>
   <li>Performing functional testing, debugging and technical feasibility analysis.</li>
   <li>Collaborating with team members and presenting product demonstrations.</li>
  </ul>
 </div>`],
 ['achievements','Achievements','',`
 <div class="records">
  <article>
   <h3>400+ LeetCode Problems</h3>
   <p>Consistent coding practice has strengthened my algorithmic thinking, Java programming and problem-solving skills.</p>
   <a href="https://leetcode.com/u/Sai_karthik29/">View LeetCode Profile ↗</a>
  </article>
  <article>
   <h3>Research Paper Publication</h3>
   <p><strong>Attention Guardian AI</strong><br>World Journal of Advanced Research and Reviews (WJARR)</p>
   <div>Manuscript ID: WJARR-2026-0797</div>
  </article>
  <article>
   <h3>3+ Deployed Applications</h3>
   <p>I’ve built and deployed applications across AI, browser extensions and web development.</p>
  </article>
  <article>
   <h3>7+ Professional Certificates</h3>
   <p>I’ve completed technical courses from Microsoft, Cisco, OpenEDG and LinkedIn Learning.</p>
  </article>
 </div>
 <h3 class="cert-title">Certifications</h3>
 <dl class="certs">
  <dt>Programming with Python Professional Certificate</dt><dd>OpenEDG Python Institute · March 2025</dd>
  <dt>Career Essentials in Generative AI</dt><dd>Microsoft &amp; LinkedIn · November 2024</dd>
  <dt>CCNA: Introduction to Networks</dt><dd>Cisco Networking Academy · January 2026</dd>
  <dt>CCNA: Switching, Routing, and Wireless Essentials</dt><dd>Cisco Networking Academy · January 2026</dd>
  <dt>CCNA: Enterprise Networking, Security, and Automation</dt><dd>Cisco Networking Academy · January 2026</dd>
  <dt>CSS Essential Training</dt><dd>LinkedIn Learning · March 2025</dd>
  <dt>HTML Essential Training</dt><dd>LinkedIn Learning · September 2024</dd>
 </dl>`],
 ['education','Education','',`
 <div class="records">
  <article>
   <h3>ACE Engineering College</h3>
   <div>2023 – 2027 (expected) · Ghatkesar, Hyderabad</div>
   <p>Bachelor of Technology (B.Tech)<br>Computer Science and Engineering – Artificial Intelligence &amp; Machine Learning</p>
   <p>Autonomous institution affiliated with JNTUH</p>
   <strong>8.06 / 10 CGPA</strong>
  </article>
  <article>
   <h3>Intermediate Education</h3>
   <div>2021 – 2023</div>
   <p>Mathematics, Physics and Chemistry (MPC)</p>
   <strong>89.4% · 894 / 1000 marks</strong>
  </article>
  <article>
   <h3>Secondary School Education</h3>
   <div>Completed in 2021</div>
   <strong>10 / 10 CGPA</strong>
  </article>
 </div>`],
 ['contact','Contact','I’m open to software engineering internships and full-time roles. Tell me about the team, the work, or a project you have in mind.',contact]
]
const quick=$('#quick'),skip=$('#skip'),menu=$('#chapters'),toggle=$('#indexToggle')
$('#primary').innerHTML=stops.map(([id,title])=>'<a href="#'+id+'">'+title+'</a>').join('')
menu.innerHTML=stops.map(([id,title],i)=>'<a href="#'+id+'">'+(id==='contact'?'Exit':'0'+(i+1))+'　'+title+'</a>').join('')
const quickStops=[stops[2],...stops.filter(([id])=>id!=='projects')]
quick.innerHTML='<small>Sriram Sai Karthik　/　Software Engineer</small>'+quickStops.map(([id,title,body,html=''])=>{
 return '<section id="quick-'+id+'"><h2>'+(id==='contact'?heading:title)+'</h2><p>'+body+'</p>'+html+'</section>'
}).join('').replaceAll('<img ', '<img loading="lazy" ')
function separateLinks(root){
 for(const link of root.querySelectorAll('a:not([href^="#"])')){
  link.target='_blank'
  link.rel='noopener noreferrer'
 }
}
separateLinks(quick)
new MutationObserver(()=>separateLinks($('#hint'))).observe($('#hint'),{childList:true})
function closeMenu(){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
toggle.onclick=()=>{if(!menu.hidden)return closeMenu();menu.hidden=false;toggle.setAttribute('aria-expanded','true')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
let go,failed=false
function startJourney(){
 if(go||failed)return
 try{go=journey(stops,reduced)}
 catch(error){
  console.warn('3D mode unavailable',error);failed=true
  document.body.classList.add('basic')
  window.addEventListener('wheel',e=>{if(e.deltaY>0)viewQuick(true)},{once:true})
 }
}
function viewQuick(show){
 quick.hidden=!show
 $('#journey').inert=show
 document.body.classList.toggle('direct',show)
 skip.textContent=show?'Back to maze':'Skip to Portfolio'
 if(show)quick.scrollTop=0
}
skip.onclick=()=>viewQuick(quick.hidden)
document.addEventListener('click',e=>{
 if(e.target!==toggle)closeMenu()
 const a=e.target.closest('a[href^="#"]')
 if(!a)return
 e.preventDefault()
 const id=a.hash.slice(1)
 if(!quick.hidden&&id!=='home'){
  const section=$('#quick-'+id)
  quick.scrollTop=section.offsetTop-90
 }else{
  viewQuick(false)
  startJourney()
  if(failed){if(id!=='home'){viewQuick(true);quick.scrollTop=$('#quick-'+id).offsetTop-90}return}
  go.navigate(id)
 }
})
// Give the hero a paint before initializing two WebGL contexts. Early input
// starts the journey immediately, including on a slow connection.
$('#scroll').onclick=()=>{startJourney();if(go)go.begin();else viewQuick(true)}
window.addEventListener('scroll',startJourney,{once:true,passive:true})
landscape.decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>requestAnimationFrame(startJourney)))
