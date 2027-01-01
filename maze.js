const size=21, entry=19*size+9, exit=size+11
const cells=new Set([entry])
let seed=6
const random=()=> (seed=seed*16807%2147483647)/2147483647
const dirs=[1,-size,-1,size]
function carve(p){
 const steps=[...dirs]
 while(steps.length){
  const d=steps.splice(Math.floor(random()*steps.length),1)[0],q=p+d*2
  if(q<size||q>=size*20||Math.abs(q%size-p%size)>2||cells.has(q)) continue
  cells.add(p+d)
  cells.add(q)
  carve(q)
 }
}
carve(entry)
for(let y=2;y<19;y+=2)for(let x=1;x<20;x+=2)if(random()<.27)cells.add(y*size+x)
export function search(method){
 const queue=[entry],seen=new Set(),cost={[entry]:0},parent={}
 const score=p=>cost[p]+Math.abs(p%size-11)+Math.abs(Math.floor(p/size)-1)
 while(queue.length){
  if(method===2)queue.sort((a,b)=>score(a)-score(b)||cost[b]-cost[a])
  const p=method===1?queue.pop():queue.shift()
  if(seen.has(p))continue
  seen.add(p)
  if(p===exit)break
  for(const d of dirs){
   const q=p+d
   if(!cells.has(q)||seen.has(q)||cost[q]!==undefined&&(method!==2||cost[q]<=cost[p]+1))continue
   parent[q]=p
   cost[q]=cost[p]+1
   queue.push(q)
  }
 }
 const route=[]
 for(let p=exit;p!==undefined;p=parent[p])route.unshift(p)
 return {seen:[...seen],route}
}
export function start(section,reduced){
 const canvas=section.querySelector('canvas'),ctx=canvas.getContext('2d')
 const buttons=[...section.querySelectorAll('#choices button')]
 const stats=section.querySelector('#stats')
 let selected,run,began,frame
 function play(i){
  selected=i
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  section.querySelector('#explain').textContent=[
   'Breadth-first search explores one layer at a time. It finds a shortest path when each step costs the same.',
   'Depth-first search follows one branch before backtracking. Its first route can take a detour.',
   'A* combines distance traveled with an estimate of the steps left to the gate.'
  ][i]
  run=search(i)
  began=performance.now()
  schedule()
 }
 buttons.forEach((b,i)=>b.onclick=()=>play(i))
 section.querySelector('#again').onclick=()=>play(selected)
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0
  const rect=section.getBoundingClientRect()
  if(rect.top>innerHeight||rect.bottom<0)return
  if(rect.top>innerHeight*.4)began=now
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,w,h)
  const scroll=Math.min(1,Math.max(0,-rect.top/(rect.height-section.firstElementChild.offsetHeight)))
  const time=reduced?1:Math.max(Math.min(1,(now-began)/4000),scroll*.85*(began<now-1200?1:0))
  const tilt=reduced?1:.56+.44*scroll
  const unit=Math.min(w,h/tilt)*.037
  function project(x,y,z=0){
   const depth=1/(1-(y-10.5)*.021*(1.1-tilt))
   return [w/2+(x-10.5)*unit*depth,h*.47+((y-10.5)*tilt-z*Math.sqrt(1-tilt*tilt))*unit*depth]
  }
  function poly(color,...points){
    ctx.fillStyle=color;ctx.beginPath()
    for(const p of points)ctx.lineTo(...project(...p))
    ctx.closePath();ctx.fill()
  }
  const count=Math.min(run.seen.length,Math.floor(time*1.5*run.seen.length))
  const visited=new Set(run.seen.slice(0,count))
  const path=run.route.slice(0,Math.max(0,Math.ceil((time*3-2)*run.route.length)))
  stats.textContent=count+' explored  /  '+(path.length?path.length-1+' steps':'Searching…')
  poly('#14201b',[0,0],[21,0],[21,21],[0,21])
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const p=y*size+x
   if(cells.has(p)){
    if(visited.has(p))poly('#52877a',[x,y],[x+1,y],[x+1,y+1],[x,y+1])
    continue
   }
   const z=.54
   poly('#947960',[x,y+1,z],[x+1,y+1,z],[x+1,y+1],[x,y+1])
   poly('#baa386',[x,y,z],[x,y+1,z],[x,y+1],[x,y])
   poly('#baa386',[x+1,y,z],[x+1,y+1,z],[x+1,y+1],[x+1,y])
   poly('#ead8b8',[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z])
  }
  ctx.lineJoin='round';ctx.lineCap='round'
  ctx.strokeStyle='#ffca69';ctx.shadowColor='#ff6600';ctx.shadowBlur=10;ctx.lineWidth=unit*.31
  ctx.beginPath()
  const center=p=>project(p%size+.5,Math.floor(p/size)+.5)
  for(const p of path)ctx.lineTo(...center(p))
  ctx.stroke()
  for(const p of [entry,exit]){
   ctx.fillStyle='#fff2bb';ctx.beginPath();ctx.arc(...center(p),unit*.46,0,7);ctx.fill()
  }
  ctx.shadowBlur=0
  if(scroll>.76&&time===1){
   ctx.globalAlpha=(scroll-.76)/.24
   ctx.fillStyle='#122218bb';ctx.fillRect(0,0,w,h)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffebbd'
   ctx.font='600 '+unit*10+'px "Bodoni Moda",serif';ctx.fillText('SK',w/2,h/2)
   ctx.globalAlpha=1
  }
  if(time<1&&rect.top<=innerHeight*.4)schedule()
 }
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 play(0)
}

