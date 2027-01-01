import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
function data(file,mime){
 return 'data:'+mime+';base64,'+readFileSync(file).toString('base64')
}
const html=read('dist/index.html')
const css=read('dist/'+html.match(/href="\/(assets\/[^"]+\.css)"/)[1])
 .replace(/url\(["']?\/(assets\/[^"')]+\.woff2)["']?\)/g,(_,file)=>'url('+data('dist/'+file,'font/woff2')+')')
 .replace(/url\(["']?\/assets\/landscape[^)]+\)/g,'var(--landscape)')
 .replace(/url\(["']?\/assets\/sky-[^)]+\)/g,()=> 'url('+data('sky.webp','image/webp')+')')
const js=read('dist/'+html.match(/src="\/(assets\/[^"]+\.js)"/)[1])
 .replace(/\/assets\/(preview[12])-[\w-]+\.jpg/g,(_,name)=>data(name+'.jpg','image/jpeg'))
 .replace(/\/assets\/(medscope|smartform|attention)-[\w-]+\.png/g,(_,name)=>data(name+'.png','image/png'))
writeFileSync('Odyssey.html',html.replace(/<script[^>]+><\/script>/,'')
 .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
 .replace(/src="\/assets\/landscape[^"]+"/,'src="'+data('landscape.webp','image/webp')+'"')
 .replace(/src="\/assets\/(cloud|stone)-[^"]+"/g,(_,name)=>'src="'+data(name+'.webp','image/webp')+'"')
 .replace('</body>',()=>`<script type="module">
 document.body.style.setProperty('--landscape','url('+document.images[0].src+')')
 document.querySelector('#resume').href=URL.createObjectURL(new Blob([Uint8Array.from(atob('${readFileSync('public/Sai-Karthik.pdf').toString('base64')}'),c=>c.charCodeAt(0))],{type:'application/pdf'}))
 ;${js.replaceAll('</script','<\\/script')}
 </script></body>`))
