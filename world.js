import {heading} from './contact.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {overlook} from './overlook.js'
const V=T.Vector3, clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>T.MathUtils.smoothstep(x,0,1)
const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,16,12)
function shape(parent,geometry,color,x,y,z,w,h,d){
 const m=new T.Mesh(geometry,color.isMaterial?color:new T.MeshStandardMaterial({color}))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true
 parent.add(m);return m
}
function traveler(scene){
 const body=new T.Group();scene.add(body)
 const red=0xa4190c, leather=0x45261a
 shape(body,ball,leather,0,1,0,.28,.43,.18)
 shape(body,ball,red,0,1.31,0,.37,.18,.25)
 const wool=new T.MeshStandardMaterial({color:0x851709,roughness:.91,side:T.DoubleSide})
 const hood=new T.SphereGeometry(1,48,32)
 const hp=hood.attributes.position
 for(let i=0;i<hp.count;i++){
  const v=new V().fromBufferAttribute(hp,i)
  const fold=1+.036*Math.sin(Math.atan2(v.z,v.x)*13+v.y*3)
  hp.setXYZ(i,v.x*fold*(1-.12*v.y),v.y,v.z*fold-.22*v.y)
 }
 hood.computeVertexNormals()
 shape(body,hood,wool,0,1.56,0,.187,.261,.225)
 shape(body,ball,0x230f0a,0,1.56,-.168,.147,.192,.09)
 for(let j=0;j<4;j++){
  const fold=shape(body,new T.TorusGeometry(.23,.044,8,36),j%2?red:wool,0,1.29+j*.033,.012,1.24-j*.09,1,.62)
  fold.rotation.x=Math.PI/2+.11*j
  fold.rotation.y=.1
 }
 const limbs=[]
 for(const s of [-1,1]){
  const leg=new T.Group(),arm=new T.Group(),shin=new T.Group()
  body.add(leg,arm);leg.add(shin)
  leg.position.set(s*.13,.82,0);shin.position.y=-.38
  arm.position.set(s*.298,1.26,0)
  shape(leg,ball,0x2d2924,0,-.2,0,.114,.26,.12)
  shape(shin,ball,leather,0,-.18,0,.092,.24,.1)
  shape(shin,ball,0x231916,0,-.36,-.055,.111,.09,.17)
  shape(arm,ball,red,0,-.18,0,.105,.24,.123)
  shape(arm,ball,leather,0,-.46,-.04,.09,.18,.09)
  shape(arm,ball,0x9c5636,0,-.62,-.08,.075,.105,.08)
  limbs.push({leg,shin,arm,s})
 }
 const cloth=new T.PlaneGeometry(1,1,20,24)
 const cape=shape(body,cloth,new T.MeshStandardMaterial({color:0xb81d0c,side:T.DoubleSide}),0,1.36,.14,1,1,1)
 const pouch=new RoundedBoxGeometry(1,1,1,3,.19)
 shape(body,pouch,0x52321f,0,1.055,.34,.4,.48,.22)
 shape(body,pouch,0x845931,0,1.17,.436,.42,.21,.085)
 shape(body,pouch,0x724323,0,.94,.46,.29,.145,.06)
 shape(body,new T.CylinderGeometry(.062,.062,.48,24),0x987748,0,1.288,.398,1,1,1).rotation.z=Math.PI/2
 for(const side of [-1,1]){
  shape(body,cube,leather,.13*side,1.11,.483,.034,.37,.025)
  shape(body,cube,0xe6b76a,.13*side,1.1,.499,.052,.051,.014)
  shape(body,new T.TorusGeometry(.064,.01,8,24),leather,.13*side,1.288,.398,1,1,1).rotation.y=Math.PI/2
 }
 return {body,walk(dist,speed,t,air=0,impact=0,wind=0){
  const phase=dist*4.7
  for(const {leg,shin,arm,s} of limbs){
   leg.rotation.x=s*Math.sin(phase)*.56*speed+.8*impact+air*(.32+s*.24)
   shin.rotation.x=-Math.max(0,s*Math.cos(phase))*.88*speed-1.55*impact-.65*air
   arm.rotation.z=s*(air*1.32+impact*.32)
   arm.rotation.x=-leg.rotation.x*.82
  }
  body.position.y=.024+speed*.052*Math.abs(Math.sin(phase))-.22*impact
  const pos=cape.geometry.attributes.position
  for(let j=0;j<=24;j++)for(let i=0;i<=20;i++){
   const u=i/20-.5,v=j/24
   const gust=wind*(.65+.13*Math.sin(3*t-5*v)+.07*Math.cos(7*t-9*v))
   const wave=Math.sin(u*18+v*4+t*2)
   pos.setXYZ(j*21+i,u*(.57+.63*v)-v*v*(.2+.17*Math.sin(t*3-v*5)+gust+air*.77),
    -v*(1.11-.16*speed)+v*v*(.055*Math.sin(9*u+t*4)+gust*(.47-.53*u)+air*1.37),
    v*(.45+speed*.41+air*.59)+(.09+.09*wind)*wave*v-.23*u*u)
  }
  pos.needsUpdate=true;cloth.computeVertexNormals()
 }}
}
export function journey(stops,reduced){
 const el=id=>document.getElementById(id),section=el('journey'),canvas=el('world')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.07,210)
 scene.fog=new T.FogExp2(0xffe3cd,.019)
 scene.add(new T.HemisphereLight(0xfff6ef,0x977762,1.19))
 const sun=new T.DirectionalLight(0xffe5be,3.95)
 sun.position.set(-39,26,-25);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:110})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.0004
 scene.add(sun)
 let seed=313
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function paint(n,draw){
  const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
 }
 function texture(id){
  const image=el(id),map=new T.Texture(image)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  if(image.complete)map.needsUpdate=true
  else image.addEventListener('load',()=>map.needsUpdate=true)
  return map
 }
 const rock=texture('stone')
 section.style.setProperty('--cloud','url('+el('cloud').src+')')
 const halo=paint(128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.26,'#fff7');g.addColorStop(1,'#fff0')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const cloud=texture('cloud')
 function sprite(tex,x,y,z,w,h,color,opacity){
  const m=new T.Sprite(new T.SpriteMaterial({map:tex,color,opacity,transparent:true,depthWrite:false,fog:false}))
  m.position.set(x,y,z);m.scale.set(w,h,1);scene.add(m);return m
 }
 const vapor=[]
 for(let i=0;i<55;i++){
  const a=i*2.4,r=34+rand()*16
  vapor.push(sprite(cloud,Math.cos(a)*r,-6+rand()*5,Math.sin(a)*r,31,14,0xfff3e7,.67))
 }
 for(let i=0;i<22;i++)vapor.push(sprite(cloud,rand()*46-23,8+rand()*11,29+rand()*36,27,14,0xfff6ef,.68))
 // A connected grid of passages. The marked route shares its cells with free exploration.
 const unit=2.7,tiles=new Set(),key=(x,z)=>x+','+z
 const points=[[0,9],[0,7],[3,7],[3,3],[-3,3],[-3,-3],[2,-3],[2,-7],[0,-7],[0,-9]]
 const route=[]
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i],last=route.at(-1)
  if(!last)route.push(new V(x,0,z))
  else{
   const dir=new V(x,0,z).sub(last).normalize()
   while(route.at(-1).x!==x||route.at(-1).z!==z)route.push(route.at(-1).clone().add(dir))
  }
 }
 const gates=[3,7,12,18,24,29,39]
 for(const p of route)tiles.add(key(p.x,p.z))
 const fringe=route.slice()
 while(fringe.length){
  const index=Math.floor(rand()*fringe.length),p=fringe[index]
  const options=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,z])=>new V(p.x+x,0,p.z+z)).filter(({x,z})=>Math.abs(x)<9&&Math.abs(z)<9&&!tiles.has(key(x,z))&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>tiles.has(key(x+a,z+b))).length===1)
  if(!options.length)fringe.splice(index,1)
  else{const q=options[Math.floor(rand()*options.length)];tiles.add(key(q.x,q.z));fringe.push(q)}
 }
 // Continue out over the edge without changing the seeded maze.
 for(let z=-10;z>=-14;z--){route.push(new V(0,0,z));tiles.add(key(0,z))}
 for(const p of route)p.multiplyScalar(unit)
 const max=route.length-1
 const blocks=[],grass=[],moss=[]
 for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++){
  const X=x*unit,Z=z*unit
  blocks.push([X,-.16,Z,unit,.32,unit,.68+rand()*.21])
  if(tiles.has(key(x,z)))continue
  const h=1.44+rand()*.25
  blocks.push([X,h/2,Z,unit-.014,h,unit-.014,.68+rand()*.28,Math.floor(rand()*4)*Math.PI/2])
  for(let k=0;k<rand()*4;k++){
   const a=X+(rand()-.5)*2.18,b=Z+(rand()-.5)*2.18
   moss.push([a,h-.035,b,.2+rand()*.44,.05+rand()*.06,.18+rand()*.29,.4+rand()*.56,rand()*6])
   for(let j=0;j<35;j++)grass.push([a+rand()*.57-.28,h+.095,b+rand()*.44-.22,.011,.14+rand()*.36,.013,.5+rand()*.67,rand()*6])
  }
 }
 function batch(geometry,material,list){
  const mesh=new T.InstancedMesh(geometry,material,list.length),o=new T.Object3D()
  list.forEach(([x,y,z,w,h,d,b,angle=0],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix()
   mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(b,b,b))
  })
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh
 }
 // The descent looks north. Draw near masonry first for early depth rejection.
 blocks.sort((a,b)=>b[2]-a[2]||b[1]-a[1])
 const walls=batch(new RoundedBoxGeometry(1,1,1,1,.027),new T.MeshStandardMaterial({map:rock,bumpMap:rock,bumpScale:.12}),blocks)
 const foliage=batch(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({map:rock,color:0x808539}),moss)
 const blades=batch(new T.ConeGeometry(1,1,3).rotateZ(.29),new T.MeshStandardMaterial({color:0xceac54,side:T.DoubleSide}),grass)
 // Lower foreground masonry along the sight line, without changing collision boundaries.
 const focus={value:new V()}
 for(const material of [walls.material,foliage.material,blades.material]){
  material.onBeforeCompile=shader=>{
   shader.uniforms.focus=focus
   shader.vertexShader='uniform vec3 focus;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec4 world = instanceMatrix * vec4(transformed,1.);
    vec2 behind = normalize(cameraPosition.xz-focus.xz);
    vec2 offset = instanceMatrix[3].xz-focus.xz;
    float d=dot(offset,behind);
    float flatten=smoothstep(.1,1.,d)*(1.-smoothstep(1.55,2.5,length(offset-behind*d)))*(1.-smoothstep(4.,6.,d));
    world.y*=1.-flatten*.91;
    vec4 mvPosition=modelViewMatrix*world;
    gl_Position=projectionMatrix*mvPosition;
   `)
  }
 }
 shape(scene,cube,0x685746,0,-6,0,51.3,11.6,51.3)
 batch(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x78624b,flatShading:true}),Array.from({length:190},(_,i)=>{
  const a=i*1.97
  return [25*Math.cos(a)/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a))),-8,25*Math.sin(a)/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a))),1+rand()*3,6+rand()*3,1+rand()*3,.5+rand()*.6,a]
 }))
 const line=new T.MeshBasicMaterial({color:0xffed9b})
 const glow=new T.MeshBasicMaterial({color:0xff710b})
 const railStone=new T.MeshStandardMaterial({map:rock,color:0xcfb697})
 const bridgeStone=[],strips=[[],[]],markers=[]
 for(let j=0;j<20;j++){
  const z=-9.5*unit-(j+.5)*unit/4
  bridgeStone.push([0,-.24,z,2.7,.48,unit/4-.012,1])
  for(const side of [-1,1]){
   strips[0].push([side*1.29,.024,z,.045,.045,unit/4,1])
   if(j%4===0){
    bridgeStone.push([side*1.28,.32,z,.23,.76,.23,1])
    markers.push([side*1.28,.79,z,.09,.09,.09,1])
    sprite(halo,side*1.28,.79,z,.86,.86,0xffb34c,.9)
   }
  }
 }
 batch(cube,railStone,bridgeStone)
 route.forEach((p,i)=>{
  if(i){
   const q=route[i-1]
   for(const [list,width,y] of [[strips[0],.155,.016],[strips[1],.065,.024]])
    list.push([(p.x+q.x)/2,y,(p.z+q.z)/2,Math.abs(q.x-p.x)+width,.012,Math.abs(q.z-p.z)+width,1])
  }
  markers.push([p.x,.045,p.z,.13,.062,.13,1])
  sprite(halo,p.x,.1,p.z,1.3,.68,0xff7e15,.72)
 })
 batch(cube,glow,strips[0])
 batch(cube,line,strips[1])
 batch(ball,line,markers)
 const doors=gates.map((idx,i)=>{
  const g=new T.Group();scene.add(g);g.position.copy(route[idx])
  const horizontal=route[idx-1].x!==route[idx].x
  if(horizontal)g.rotation.y=Math.PI/2
  const tint=0xffa13b,rim=new T.MeshBasicMaterial({color:tint})
  const basalt=new T.MeshStandardMaterial({map:rock,bumpMap:rock,bumpScale:.09,color:0x564434})
  for(const side of [-1,1]){
   shape(g,cube,basalt,side*1.19,1.9,0,.42,3.8,.69)
   shape(g,cube,rim,side*.97,1.74,.36,.045,3.48,.05)
  }
  shape(g,cube,basalt,0,3.66,0,2.8,.55,.7)
  shape(g,cube,rim,0,3.4,.36,2,.065,.05)
  if(i===gates.length-1){
   const gold=new T.MeshBasicMaterial({color:0xffe7a0})
   for(const radius of [2.44,2.57]){
    const ring=shape(g,new T.TorusGeometry(radius,.024,8,96),gold,0,1.88,-.45,1,1,1)
    ring.castShadow=false
   }
   const sign=paint(512,c=>{
    c.fillStyle='#fff3c4';c.textAlign='center';c.font='bold 70px Georgia'
    c.fillText('E X I T',256,281)
   })
   shape(g,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:sign,transparent:true,depthWrite:false}),0,3.66,.365,2.35,2.35,1).castShadow=false
   sprite(halo,0,2,-14*unit-1,12,12,0xffd488,.85)
  }

  const veil=shape(g,cube,new T.MeshBasicMaterial({color:tint,transparent:true}),0,1.7,0,2,3.4,.02)
  const aura=sprite(halo,g.position.x,1.75,g.position.z+.42,5,7,tint,.7)
  const v=new V(),eye=new V(),cross=new V()
  return d=>{
   const k=smooth((d-.5)/2.4)
   veil.scale.y=Math.max(.001,3.4*k);veil.position.y=3.4-veil.scale.y/2;veil.material.opacity=k*.85;aura.material.opacity=k*.72
   v.subVectors(route[idx],pos);eye.subVectors(camera.position,pos)
   g.visible=!(v.dot(eye)>0&&v.lengthSq()<36&&cross.crossVectors(v,eye.normalize()).lengthSq()<3.7**2)
   aura.visible=g.visible
  }
 })

 const actor=traveler(scene),pos=actor.body.position
 pos.copy(route[0])
 const keys=new Set(),pad=document.querySelector('.pad')
 let free=false,drag=null,yaw=0,pitch=0,step=0,progress=0,last=0,walking=0,active=false
 
 const height=()=>section.offsetHeight-canvas.clientHeight
 let travelHeight=height()
 const fraction=()=>clamp(-section.getBoundingClientRect().top/travelHeight)
 
 function mode(value){
  free=value;keys.clear();pad.hidden=!free
  el('mode').textContent=free?'Resume path':'Explore freely'
  if(!free){yaw=0;pitch=0}
 }
 el('mode').onclick=()=>mode(!free)
 function press(k){
  if(!free)mode(true)
  keys.add(k)
 }
 const inView=()=>section.getBoundingClientRect().top<=5&&section.getBoundingClientRect().bottom>=canvas.clientHeight-5
 window.addEventListener('keydown',e=>{
  if(activeStop||!el('quick').hidden||e.target.closest?.('.reach'))return
  if(progress<.09||!inView()||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Escape')mode(false)
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
   e.preventDefault();press(e.code)
  }
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>keys.clear())
 for(const b of pad.children){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]-(e.clientX-drag[0])*.007
  pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.01,-1.5,5)
 }
 canvas.onlostpointercapture=()=>drag=null
 function clear(x,z){
  for(const dx of [-.39,.39])for(const dz of [-.39,.39])
   if(!tiles.has(key(Math.round((x+dx)/unit),Math.round((z+dz)/unit))))return false
  for(const i of gates){
   const dx=Math.abs(x-route[i].x),dz=Math.abs(z-route[i].z)
   if(route[i-1].x===route[i].x?dz<.64&&dx>.67:dx<.64&&dz>.67)return false
  }
  return true
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(2100000/(w*h)))
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
   renderer.setDrawingBufferSize(w,h,ratio)
  camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 section.hidden=false;resize()
 new ResizeObserver(resize).observe(canvas)
 const start=new V(-1,14,48),end=new V(),look=new V(),up=new V(0,1,0)
 const hero=el('home'),theater=canvas.parentElement
 const animateHome=overlook(hero,traveler,reduced)
 const veil=document.createElement('div')
 veil.className='flight-cloud'
 theater.append(veil)
 const prev=new V(),delta=new V(),distances=new Float64Array(gates.length)
 const actions=el('actions'),chapter=actions.closest('.chapter')
 // Paint the maze interface under the opaque landing scene before the flight.
 // Keep the preview header out of navigation and remove it on first use.
 const preview=document.createElement('div')
 preview.className='inside maze-preview'
 preview.inert=true
 preview.setAttribute('aria-hidden','true')
 const bar=document.querySelector('header').cloneNode(true)
 for(const item of bar.querySelectorAll('[id]')){
  item.classList.add('preview-'+item.id)
  item.removeAttribute('id')
 }
 preview.append(bar)
 theater.append(preview)
 const hud=theater.querySelector('.hud')
 hud.inert=chapter.inert=true
 const span=.9/stops.length
 let current=-2,activeStop=false,flight=null,ready=true
 const slot='odyssey:'+location.pathname
 let saved=history.state?.odyssey
 if(performance.getEntriesByType('navigation')[0]?.type==='reload'){
  try{saved=JSON.parse(sessionStorage.getItem(slot))||saved}catch{}
 }
 history.scrollRestoration='manual'
 let restoredTop=saved?.panel||0
 function remember(){
  const state={progress, panel:chapter.scrollTop, direct:!el('quick').hidden, quick:el('quick').scrollTop}
  try{sessionStorage.setItem(slot,JSON.stringify(state))}catch{}
  if(!document.hidden)history.replaceState({...history.state,odyssey:state},'')
 }
 window.addEventListener('pagehide',remember)
 document.addEventListener('click',e=>{if(e.target.closest('a[target="_blank"]'))remember()},true)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)remember()
  last=performance.now()
 })
 if(saved){
  progress=saved.progress
  ready=progress===0
  setScroll(progress)
  if(saved.direct){
   el('skip').click()
   el('quick').scrollTop=saved.quick
  }
 }

 function setScroll(t){window.scrollTo({top:t*travelHeight,behavior:'instant'})}
 function begin(){
  if(reduced){setScroll(.1);return}
  if(flight!==null)return
  ready=false;flight=0;last=performance.now()
 }
 function navigate(id){
  const i=stops.findIndex(s=>s[0]===id)
  if(i<0&&id!=='home')return
  mode(false);flight=null;ready=i<0;restoredTop=0
  progress=i<0?0:.1+(i+.78)*span
  setScroll(progress)
 }
 if(location.hash)navigate(location.hash.slice(1))
 let shownFree=false
 function present(i,arrived){
  if(current===i&&activeStop===arrived&&shownFree===free)return
  current=i;activeStop=arrived;shownFree=free
  const [id,title,body,content='']=stops[i]
  const last=i===stops.length-1
  el('stage').textContent=last?'':(arrived?'Milestone ':'Next · ')+'0'+(i+1)+' / '+String(stops.length-1).padStart(2,'0')
  el('landmark').textContent=arrived&&last?heading:title
  el('hint').innerHTML=arrived?'<p>'+body+'</p>'+content:free?
   (matchMedia('(pointer: coarse)').matches?'Use the arrows to walk · Drag to look around':'Walk with WASD or the arrows. Drag to look around.'):
   'Scroll to walk · Drag to look around'
  actions.innerHTML=last&&arrived?'<a href="#home">Back to start ↑</a>':''
  chapter.classList.toggle('reading',arrived)
  chapter.scrollTop=restoredTop;restoredTop=0
  chapter.dataset.section=id
  document.querySelectorAll('#chapters a,#primary a').forEach(a=>a.classList.toggle('current',a.hash==='#'+id))
 }
 const light=new T.PointLight(0xffa044,13,6)
 scene.add(light)
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1500},(_,i)=>i%3===1?rand()*5:rand()*43-21.5),3))
 const dust=new T.Points(motes,new T.PointsMaterial({size:.095,color:0xffe9a8,map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(dust)
 const shade=shape(scene,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:halo,color:0x1e1007,transparent:true,depthWrite:false,opacity:.85}),0,.039,0,1.65,1.28,1)
 shade.rotation.x=-Math.PI/2;shade.castShadow=false
 // Geometry batches never move. Their material uniforms still follow the camera.
 scene.traverse(object=>{
  if(object.isInstancedMesh){
   object.updateMatrixWorld(true)
   object.matrixAutoUpdate=false
   object.matrixWorldAutoUpdate=false
  }
 })
 // Compile in parallel with image loading. Upload textures before the descent.
 camera.position.copy(start)
 camera.lookAt(0,0,0)
 let prepared=false
 const textures=[rock,cloud].map(async map=>{
  await map.image.decode()
  renderer.initTexture(map)
 })
 Promise.allSettled([renderer.compileAsync(scene,camera),...textures]).then(()=>{
  if(!progress && !document.hidden && el('quick').hidden)renderer.render(scene,camera)
 }).finally(()=>{prepared=true;last=performance.now()})
 if(!saved && !location.hash)present(0,false)
 // Crossfade at peak cloud cover. The full 7.2 second camera timeline stays
 // continuous, but the two WebGL scenes overlap for less than one second.
 const blendStart=.028,blendEnd=.041
 let lastUI=-1,lastOffset=NaN
 function frame(now){
  if(!active)return
  requestAnimationFrame(frame)
  // Keep the same point on the path when rotation changes the scroll range.
  const range=height()
  if(range>0&&Math.abs(range-travelHeight)>1){
   travelHeight=range
   setScroll(flight===null?progress:0)
  }
  if(!el("quick").hidden){last=now;return}
  const previous=last
  const dt=Math.max(0,Math.min(.09,(now-last)/1000));last=now
  const target=fraction()
  if(ready&&target>0&&!reduced)begin()
  if(flight!==null){
   if(!prepared){if(target>0)setScroll(0);animateHome(now);return}
   // Time the first descent independently of wheel/touch momentum.
   flight+=Math.max(0,Math.min(.16,(now-previous)/1000))
   const elapsed=clamp(flight/7.2)
   progress=.102*elapsed
   // The camera owns the descent. Sync the document once at the handoff.
   if(elapsed===1){setScroll(progress);flight=null}
   else if(target>0)setScroll(0)
  }else{
   if(free&&Math.abs(progress-target)>.015)mode(false)
   if(!free){
    progress=reduced?target:T.MathUtils.damp(progress,target,10,dt)
    if(Math.abs(progress-target)<.0002)progress=target
   }
   if(target===0&&progress===0)ready=true
  }
  const ui=Math.min(progress,.1)
  if(ui!==lastUI){
   lastUI=ui
   const fade=smooth((progress-.004)/.061)
   hero.style.opacity=1-smooth((progress-blendStart)/(blendEnd-blendStart))
   if(hero.inert!==(fade>.55))hero.inert=fade>.55
   veil.style.opacity=reduced||fade===1?0:Math.max(.001,Math.sin(fade*Math.PI)*.94)
   theater.style.setProperty('--ui',smooth((progress-.06)/.04))
   const entered=progress>.075
   if(hud.inert===entered)hud.inert=chapter.inert=!entered
   theater.classList.toggle('entered',entered)
   if(progress>.044 && preview.isConnected)preview.remove()
   document.body.classList.toggle('inside',progress>.044)
  }
  if(progress<blendEnd)animateHome(now)
  if(progress<=blendStart){theater.classList.remove('at-gate');return}
  const time=clamp((progress-.1)/.9)*stops.length
  let index=Math.min(stops.length-1,Math.floor(time))
  const phase=time-index
  const from=gates[index-1]||0
  let arrived=phase>=.57
  prev.copy(pos);prev.y=0;pos.y=0
  if(free){
   const input=k=>Number(keys.has('Arrow'+k)||keys.has('Key'+({Up:'W',Left:'A',Right:'D',Down:'S'})[k]))
   const dir=new V(input('Right')-input('Left'),0,input('Down')-input('Up')).normalize().applyAxisAngle(up,yaw).multiplyScalar(dt*4.8)
   if(clear(pos.x+dir.x,pos.z))pos.x+=dir.x
   if(clear(pos.x,pos.z+dir.z))pos.z+=dir.z
  }else{
   step=T.MathUtils.lerp(from,gates[index],smooth(phase/.57))
   const n=Math.min(max-1,Math.floor(step))
   pos.lerpVectors(route[n],route[n+1],step-n)
  }
  const distance=delta.subVectors(pos,prev).length()
  walking+=Math.min(distance,dt*6)
  if(distance>.0001){
   const a=Math.atan2(-delta.x,-delta.z)-actor.body.rotation.y
   actor.body.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*13)
  }
  for(let i=0;i<gates.length;i++)distances[i]=route[gates[i]].distanceTo(pos)
  if(free){
   index=distances.indexOf(Math.min(...distances));arrived=distances[index]<2.4
  }
  if(free&&arrived){mode(false);progress=.1+(index+.78)*span;setScroll(progress)}
  theater.classList.toggle('at-gate',arrived)
  present(index,arrived)
  const fly=free||reduced?1:smooth((progress-.018)/.084)
  // Accelerate into a short landing compression before handing off to walking.
  const fall=reduced||free?1:clamp((progress-.047)/.044)
  const altitude=12*(1-fall*fall)
  const impact=Math.sin(Math.PI*clamp((progress-.091)/.008))
  const mobile=camera.aspect<1
  // Blend the direction of neighboring segments before each bend.
  let heading=0
  for(let i=1;i<=max;i++){
   const angle=-Math.sign(route[i].x-route[i-1].x)*Math.PI/2
   heading=T.MathUtils.lerp(heading,angle,smooth((step-i+1.95)/1.72))
  }
  const bearing=yaw+(free?0:heading*.93+.14*Math.sin(step*.55))
  // Pull back on the open bridge so the arch clears the fixed phone header.
  const bridge=mobile&&!free?smooth((step-34)/3):0
  const follow=5.9+bridge*2.6
  end.set(Math.sin(bearing)*follow,3.28+pitch+bridge*.6,Math.cos(bearing)*follow).add(pos)
  camera.position.lerpVectors(start,end,fly)
  camera.position.y+=altitude*.58
  camera.position.x+=Math.sin(fly*Math.PI)*(mobile?.7:3)
  focus.value.copy(pos)
  for(let i=0;i<doors.length;i++)doors[i](distances[i])
  look.set(pos.x-Math.sin(bearing)*1.6,mobile?.12+bridge*1.08:1.05,pos.z-Math.cos(bearing)*1.6)
  look.z-=(1-fly)*17
  look.y+=altitude*.97
  camera.lookAt(look)
  const offset=mobile?0:-canvas.width*.143*fly
  if(offset!==lastOffset||camera.view?.fullWidth!==canvas.width||camera.view?.fullHeight!==canvas.height){
   camera.setViewOffset(canvas.width,canvas.height,offset,0,canvas.width,canvas.height)
   lastOffset=offset
  }
  shade.position.set(pos.x,.038,pos.z)
  light.position.copy(route[gates[index]]);light.position.y=1.6
  shade.material.opacity=.85*(1-smooth(altitude/6))
  actor.walk(walking,clamp(distance/(dt*2||1)),reduced?0:now*.001,smooth(altitude/1.8),impact)
  pos.y+=altitude
  if(!reduced)dust.position.y=Math.sin(now*.00048)*.54
  for(const [i,m] of vapor.entries()){
   if(!reduced)m.position.x+=dt*.35*Math.sin(now*.0002+i)
   if(i>=55){
    m.material.opacity=.72*smooth((camera.position.distanceTo(m.position)-2)/9)*(1-fly)
    m.visible=m.material.opacity>0
   }
  }
  if(progress>.075)el('trail').style.setProperty('--progress',progress*100+'%')
  if(!arrived)renderer.render(scene,camera)
 }
 new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&!active){active=true;last=performance.now();requestAnimationFrame(frame)}
  else if(!entry.isIntersecting)active=false
 }).observe(canvas)
 return {navigate,begin}
}
