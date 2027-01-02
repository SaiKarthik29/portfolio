import * as T from 'three'

// Start the CSS clouds with the landscape, independently of GPU setup.
export function drift(scene){
 const layers=document.createElement('div')
 layers.className='weather sky-drift'
 layers.setAttribute('aria-hidden','true')
 for(const [x,y,w,h,seconds,opacity] of [[-22,28,56,22,47,.48],[56,24,75,27,55,.52],[-35,55,56,55,23,.85],[69,70,64,42,29,.85],[18,32,54,13,38,.23]]){
  const fog=document.createElement('div')
  fog.className='drifting'
  Object.assign(fog.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%',opacity,animationDuration:seconds+'s',animationDelay:-seconds*.37+'s'})
  layers.append(fog)
 }
 scene.insertBefore(layers,scene.querySelector('svg'))
}

// Cover the original silhouette before the landscape can paint, even when
// WebGL is still initializing or the browser has no 3D support.
export function composeLandscape(photo){
 const scene=photo.parentElement
 const ledge=document.createElement('canvas')
 ledge.width=252;ledge.height=300
 Object.assign(ledge.style,{position:'absolute',left:522/13.66+'%',top:568/7.68+'%',width:126/13.66+'%',height:150/7.68+'%'})
 const c=ledge.getContext('2d')
 c.scale(2,2);c.translate(-522,-568)
 const tile=(sx,sy,x,y,w,h)=>{
  c.drawImage(photo,sx*photo.naturalWidth/1366,sy*photo.naturalHeight/768,w*photo.naturalWidth/1366,h*photo.naturalHeight/768,x,y,w,h)
 }
 c.save()
 c.beginPath()
 for(const [x,y] of [[590,578],[626,578],[640,651],[621,661],[578,686],[537,653],[587,629]])c.lineTo(x,y)
 c.closePath();c.clip()
 tile(711,571,529,571,113,88)
 tile(642,655,529,655,113,39)
 c.restore()
 tile(642,660,595,660,34,49)
 const shadow=c.createRadialGradient(612,707,0,612,707,24)
 shadow.addColorStop(0,'#180f04c9');shadow.addColorStop(1,'#180f0400')
 c.save();c.translate(0,707*.65);c.scale(1,.35);c.fillStyle=shadow;c.fillRect(580,680,64,52);c.restore()
 photo.after(ledge)
 scene.classList.add('composed')
}

// All scenic layers share the landscape's coordinates, including the portrait crop.
export function overlook(home,traveler,reduced){
 const scene=home.querySelector('.scene')
 const layers=document.createElement('div')
 layers.className='weather'
 layers.setAttribute('aria-hidden','true')
 function layer(x,y,w,h,scale=2){
  const c=document.createElement('canvas')
  c.width=w*scale;c.height=h*scale
  Object.assign(c.style,{position:'absolute',left:x/13.66+'%',top:y/7.68+'%',width:w/13.66+'%',height:h/7.68+'%'})
  layers.append(c)
  return c
 }
 // A small independent viewport keeps the full maze asleep while the cape moves.
 const canvas=layer(462,526,300,220)
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
 catch{return ()=>{}}
 const vista=new T.Scene(),camera=new T.OrthographicCamera(-1.875,1.875,1.375,-1.375,.1,30)
 camera.position.set(0,1.68,8);camera.lookAt(0,.91,0)
 const person=traveler(vista)
 person.body.rotation.y=-.16
 let visibleLeft=0
 function fit(){
  const width=scene.clientWidth,height=scene.clientHeight
  visibleLeft=(1-home.clientWidth/width)*683
  person.body.scale.x=height/width*1366/768
 }
 fit()
 new ResizeObserver(fit).observe(scene)
 const sun=new T.DirectionalLight(0xffdfa0,4.8)
 sun.position.set(-4,4,-2)
 vista.add(sun,new T.HemisphereLight(0xfff4e1,0xf3b676,1.72))
 const water=[]
 if(!reduced){
  // Individual streams accelerate over the lip and spread as they fall.
  for(const [x,y,dx,h,width] of [[1045,505,29,215,20],[1090,500,37,233,15],[897,613,23,155,13],[186,509,-21,78,10]]){
   const left=Math.min(x,x+dx)-width*2
   const surface=layer(left,y,Math.abs(dx)+4*width,h)
   const ctx=surface.getContext('2d')
   ctx.scale(2,2)
   ctx.fillStyle='#f0faff'
   const streams=Array.from({length:98},()=>[Math.random(),Math.random()-.5,Math.random()*.52+.8,Math.random()*1.5+.28])
   water.push(t=>{
    if(left>1366-visibleLeft||left+surface.width/2<visibleLeft)return
    ctx.clearRect(0,0,surface.width,surface.height)
    for(const [phase,offset,rate,size] of streams){
     const age=(phase+t*rate*.7)%1
     const u=age*age
     const curve=Math.exp(-age*6)
     const px=x-left+dx*(1-curve)+offset*width*(.67+u)+Math.sin(13*age+offset*31)*u*2
     ctx.globalAlpha=.48*Math.sin(age*Math.PI)*(1-u)
     ctx.beginPath()
     ctx.ellipse(px,h*u,size*.44,1+age*9,-Math.sign(dx)*.72*curve,0,Math.PI*2)
     ctx.fill()
     if(age>.65){
      const mist=(age-.65)/.35
      ctx.globalAlpha=.4*Math.sin(mist*Math.PI)
      ctx.beginPath()
      ctx.arc(x-left+dx+offset*width*(1+mist*2),h*(.72+.28*mist),size*.8,0,Math.PI*2)
      ctx.fill()
     }
    }
   })
  }
 }
 let painted=false
 return now=>{
  if(!scene.classList.contains('composed')||(reduced&&painted))return
  const t=reduced?0:now/1000
  person.walk(0,0,t,0,0,1)
  renderer.render(vista,camera)
  for(const draw of water)draw(t)
  if(!painted){scene.insertBefore(layers,scene.querySelector('.sky-drift,svg'));painted=true}
 }
}
