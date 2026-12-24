export function handout({id,stage3d,quiz,LESSONS,hasMarks,inkKey,finishInk}){
const {max,min}=Math,T=Math.PI*2,mint='#75f4c8',white='#edf6ff'
const [main,stage,gl,panel,content,overlay,slate,paper,prints,pdfBox,pdfLink,pdfStatus,scopeInfo,withSteps,printAction,fallback]=
'main stage gl panel content overlay slate paper prints pdfBox pdfLink pdfStatus scopeInfo withSteps printAction fallback'.split(' ').map(id)
const frames=new Map(),history=new Map()
function record(page,force=false){
 if(!force&&!hasMarks(inkKey())&&main.dataset.mode!=="note"&&!content.querySelector(".solstep.revealed")){if(history.get(page)?.mode===main.dataset.mode)history.delete(page);if(frames.get(page)?.mode===main.dataset.mode)frames.delete(page);return}
 try{capture(page);const v=frames.get(page);if(v.ink)history.set(page,v);else if(history.get(page)?.mode===v.mode)history.delete(page)}catch(e){console.error(e);frames.set(page,{error:true})}
}
function capture(page){
 const base=main.getBoundingClientRect(),ops=[],W=base.width,H=base.height,rect=el=>el.getBoundingClientRect()
 const mode=main.dataset.mode,includeSteps=mode==='guide',panels=[]
 let optional=false
 const op=(name,...args)=>ops.push([optional,name,args])
 const box=(el,color,radius=0,edge=null)=>{
  const r=rect(el)
  if(r.width&&r.height)op('box',r.x,r.y,r.width,r.height,color,radius,edge)
 }
 function grid(el,dots=false){
  const r=rect(el)
  if(r.width&&r.height)op('grid',r.x,r.y,r.width,r.height,dots)
 }
 function photo(el,src=el.toDataURL()){
  const r=rect(el)
  if(r.width&&r.height)op('image',src,r.x,r.y,r.width,r.height)
 }
 function glyphs(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),range=document.createRange()
  for(let node;node=walker.nextNode();){
   const el=node.parentElement
   if(!node.data.trim()||el.closest('svg,[hidden],.solstep:not(.revealed),.step-lock,.steps-head,.solstepbar,.q-feedback,.q-actions,.opt-mark,.btn-origin,.sliders,.qbtns,.qtip,.quizscore,.nethint,.rot-ctrl,.eval-actions,#lens,#example55 button,.katex-mathml'))continue
   optional=!!el.closest(".steps-card");const s=getComputedStyle(el)
   if(!el.getClientRects().length||s.visibility==='hidden'||el.closest('.steps-card')&&!includeSteps)continue
   range.selectNodeContents(node)
   const font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily
   const paint=str=>{
    const a=range.getBoundingClientRect()
    if(a.width&&a.height)op('text',str,font,el.closest('.sstag,.q-badge,.tag,.solidname')?mint:el.closest('.opt-list')?(el.closest('b')?mint:white):s.color,a.x,a.y+a.height/2,a.width,!!el.closest('.vlabel,.solidname'))
   }
   if(range.getClientRects().length<=1)paint(node.data)
   else for(let i=0;i<node.length;){const t=String.fromCodePoint(node.data.codePointAt(i));range.setStart(node,i);i+=t.length;range.setEnd(node,i);paint(t)}
  }
  for(const el of root.querySelectorAll('.frac-line,.overline-line,.underline-line')){
   optional=!!el.closest(".steps-card");const r=rect(el)
   if(r.width)op('box',r.x,r.y,r.width,max(1,r.height),getComputedStyle(el).color,0)
  }
  for(const el of root.querySelectorAll('svg path,svg circle,svg line,svg text,svg polygon,svg rect,svg polyline')){
   const s=getComputedStyle(el),m=el.getScreenCTM()
   if(!m||s.display==='none'||!el.getClientRects().length)continue
   optional=!!el.closest(".steps-card");const a=el.closest('.hide-tail')||el.closest('svg'),r=rect(a)
   const val=k=>+el.getAttribute(k)
   let path
   if(el.closest('.solstep:not(.revealed),.btn-origin,.q-actions,.sliders')||el.closest('.steps-card')&&!includeSteps)continue
   if(el.localName==='rect'){path=new Path2D();path.rect(val('x'),val('y'),val('width'),val('height'))}
   if(el.localName==='polygon'||el.localName==='polyline')path=new Path2D('M'+el.getAttribute('points')+(el.localName==='polygon'?'Z':''))
   if(el.localName==='path')path=new Path2D(el.getAttribute('d'))
   if(el.localName==='circle'){path=new Path2D();path.arc(val('cx'),val('cy'),val('r'),0,T)}
   if(el.localName==='line'){path=new Path2D();path.moveTo(val('x1'),val('y1'));path.lineTo(val('x2'),val('y2'))}
   op('svg',[r.x,r.y,r.width,r.height],[m.a,m.b,m.c,m.d,m.e,m.f],path,el.closest('.katex')?s.color:s.fill,s.stroke,parseFloat(s.strokeWidth),el.textContent,val('x'),val('y'),s.fontSize+' '+s.fontFamily)
  }
 }

 box(panel,'#101c2a')
 glyphs(id('panelhead'))
 grid(paper,true)
 const a=rect(content)
 // Wide typesetting for long explanations. Preserve live coordinates on marked pages.
 let body=content
 if(!hasMarks(inkKey())&&content.querySelector('.steps-card,.sliders')){
  body=content.cloneNode(true)
  body.removeAttribute('id')
  body.querySelectorAll('.solstep:not(.revealed),.steps-head,.solstepbar,.q-actions,.q-feedback,.sliders,.eval-actions').forEach(el=>el.remove())
  if(!includeSteps||!body.querySelector('.solstep.revealed'))body.querySelector('.steps-card')?.remove()
  body.classList.add('paperCopy')
  body.style.cssText='position:fixed;left:-5000px;top:0;pointer-events:none;overflow:visible;max-height:none!important;height:auto!important;width:'+a.width+'px'
  panel.append(body)
 }
 try{
 if(body!==content){
  for(let i=1;i<=8&&body.scrollHeight>a.height*(1+.18*i);i++)body.style.width=a.width*(1+.18*i)+'px'
 }
 const origin=rect(body)
 const factor=min(1,a.height/body.scrollHeight,a.width/body.scrollWidth)
 if(body===content&&(factor<.999||content.scrollTop))panels.push([a.x,a.y,a.width,a.height,factor,content.scrollLeft,content.scrollTop,false])
 op('save');op('clipBox',a.x,a.y,a.width,a.height);op('translate',a.x,a.y);op('scale',factor,factor);op('translate',body.scrollLeft-origin.x,body.scrollTop-origin.y)
 for(const el of body.querySelectorAll('.defbox,.duocard,.opt-btn,.fcard,.prop,.qcard,.hl,.tag,.q-badge,.solstep.revealed')){
  optional=!!el.closest('.steps-card')
  box(el,el.matches('.hl')?'#645327':'#15283a',8,'#29445b')
 }
 optional=false
 for(const img of body.querySelectorAll('img'))photo(img,img.src)
 glyphs(body);optional=false
 op('restore')
 }finally{if(body!==content)body.remove()}
 if(mode==='black')grid(slate,true)
 else if(!main.classList.contains('wide')){
  if(stage.classList.contains('nostage')){
   quiz.tick(0)
   const boxEl=id('quizbox'),b=rect(boxEl),z=min(1,b.height/boxEl.scrollHeight,b.width/boxEl.scrollWidth)
   const offset=(b.width-boxEl.scrollWidth*z)/2
   op('save');op('translate',b.x+offset,b.y);op('scale',z,z);op('translate',boxEl.scrollLeft-b.x,boxEl.scrollTop-b.y)
   panels.push([b.x,b.y,b.width,b.height,z,boxEl.scrollLeft,boxEl.scrollTop,false,offset])
   for(const el of boxEl.querySelectorAll('.qcell'))box(el,'#101f2d',12,'#36516a')
   for(const cv of main.querySelectorAll('canvas.mini'))photo(cv)
   glyphs(boxEl);op('restore')
  }else{
   const r=rect(stage)
   grid(stage)
   op('save');op('clipBox',r.x,r.y,r.width,r.height)
   // Refresh the WebGL drawing buffer immediately before readback.
   stage3d.capture();photo(gl);glyphs(id('labels'))
   const hud=id('hud-telemetry')
   if(!hud.hidden){box(hud,'#091825ef',12,'#2b4860');glyphs(hud)}
   op('restore')
   if(id('netbox').classList.contains('on')){box(id('netbox'),'#0d1d2c');glyphs(id('netbox'))}
  }
 }
 if(hasMarks(inkKey()))op('handwriting',overlay.toDataURL(),base.x,base.y,W,H,false,panels)
 frames.set(page,{ops,W,H,mode,ink:hasMarks(inkKey()),note:mode==='note',steps:includeSteps&&!!content.querySelector('.solstep.revealed'),left:base.x,top:base.y})
}
async function composite(frame,include){
 const {ops,W,H,left,top}=frame
 const canvas=document.createElement('canvas'),ratio=min(2.5,3200/max(W,H))
 const w=canvas.width=Math.round(max(W,H)*ratio),h=canvas.height=Math.round(H*ratio)
 try{
 const c=canvas.getContext('2d',{alpha:false})
 c.fillStyle='#080f19';c.fillRect(0,0,w,h);c.scale(ratio,ratio);c.translate((max(W,H)-W)/2-left,-top)
 function clipBox(x,y,w,h){c.beginPath();c.rect(x,y,w,h);c.clip()}
 const actions={
  clipBox,
  box(x,y,w,h,color,r,edge){
   c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
   c.fillStyle=color;c.fill()
   if(edge){c.strokeStyle=edge;c.stroke()}
  },
  grid(x,y,w,h,dots){
   c.save();clipBox(x,y,w,h);c.translate(x+w/2,y+h/2)
   const grd=c.createRadialGradient(0,-h*.08,0,0,0,max(w,h)*.6)
   grd.addColorStop(0,'#173551');grd.addColorStop(1,'#070d16')
   c.fillStyle=dots?'#0b1621':grd;c.fillRect(-w/2,-h/2,w,h)
   c.fillStyle=dots?'#34485a':'#8dbcea1c'
   const d=dots?24:28
   for(let i=d/2-Math.ceil(w/(2*d))*d;i<w/2;i+=d){
    if(dots){for(let j=-h/2;j<h/2;j+=d)c.fillRect(i,j,2,2)}
    else c.fillRect(i,-h/2,1,h)
   }
   if(!dots)for(let j=14-Math.ceil(h/56)*28;j<h/2;j+=28)c.fillRect(-w/2,j,w,1)
   c.restore()
  },
  text(str,font,color,x,y,width,halo){
   c.save();c.font=font;c.fillStyle=color;c.textBaseline='alphabetic'
   const m=c.measureText(str)
   const baseline=y+((m.fontBoundingBoxAscent||parseFloat(font.split(' ')[2])*.8)-(m.fontBoundingBoxDescent||0))/2
   if(halo){c.strokeStyle='#071625';c.lineWidth=3;c.strokeText(str,x,baseline,width)}
   c.fillText(str,x,baseline,width);c.restore()
  },
  svg(bounds,m,path,fill,stroke,width,str,x,y,font){
   c.save();clipBox(...bounds);c.transform(...m)
   c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=width
   if(path){if(fill!=='none')c.fill(path);if(stroke!=='none')c.stroke(path)}
   else{c.font=font;c.textAlign='center';c.fillText(str,x,y)}
   c.restore()
  },
  async image(src,x,y,w,h,invert,panels=[]){
   const img=new Image()
   await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=src})
   c.save()
   if(invert){
    const f=min(w/img.width,h/img.height)
    x+=(w-img.width*f)/2;y+=(h-img.height*f)/2;w=img.width*f;h=img.height*f
    c.filter='invert(1)';c.globalCompositeOperation='screen'
   }
   c.save()
   c.beginPath();c.rect(x,y,w,h)
   for(const [l,t,a,b,f,sx,sy,opt,offset=0] of panels)if(!opt||include)c.rect(l,t,a,b)
   c.clip('evenodd');c.drawImage(img,x,y,w,h);c.restore()
   for(const [l,t,a,b,f,sx,sy,opt,offset=0] of panels){
    if(opt&&!include)continue
    c.save();c.translate(l+offset,t);c.scale(f,f);c.translate(sx-l,sy-t)
    clipBox(l,t,a,b);c.drawImage(img,x,y,w,h);c.restore()
   }
   c.restore();img.removeAttribute('src')
  }
 }
 for(const [opt,name,args] of ops){
  if(opt&&!include)continue
  if(name==='handwriting'){if(overlay.style.opacity!=='0')await actions.image(...args);continue}
  if(name==='image')await actions.image(...args)
  else if(actions[name])actions[name](...args)
  else c[name](...args)
 }
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.96))
 if(!blob)throw Error('画布空间不足')
 return {w,h,blob}
 }finally{canvas.width=canvas.height=0}
}
// PDF 1.4, one JPEG XObject per page. Count bytes, including binary streams.
function makePDF(images){
 const parts=[],offsets=[0],enc=new TextEncoder()
 let size=0
 const push=v=>{const b=typeof v==='string'?enc.encode(v):v;size+=b.size??b.length;parts.push(b)}
 const obj=(i,s)=>{offsets[i]=size;push(i+' 0 obj\n'+s)}
 push('%PDF-1.4\n%âãÏÓ\n')
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>\nendobj\n')
 images.forEach(({w,h,blob},i)=>{
  const id=3+i*3,H=Math.round(1000*h/w),cmd='q\n1000 0 0 '+H+' 0 0 cm\n/P Do\nQ\n'
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1000 '+H+'] /Resources << /XObject << /P '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>\nendobj\n')
  obj(id+1,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream\nendobj\n')
  obj(id+2,'<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Width '+w+' /Height '+h+' /Filter /DCTDecode /Length '+blob.size+' >>\nstream\n')
  push(blob);push('\nendstream\nendobj\n')
 })
 const pos=size
 push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const v of offsets.slice(1))push(String(v).padStart(10,'0')+' 00000 n \n')
 push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
function clearPrint(){
 for(const img of prints.children)URL.revokeObjectURL(img.src)
 prints.replaceChildren()
}
window.addEventListener('afterprint',clearPrint)

const current=()=>window.__course.state.frame.lesson.id
const all=pdfBox.querySelector('[value=used]'),one=pdfBox.querySelector('[value=single]')
function used(){
 return LESSONS.map(l=>l.id).filter(key=>{
  const v=frames.get(key)
  return history.has(key)||v&&(v.error||v.ink||history.has(key)||v.note||withSteps.checked&&v.steps)
 })
}
function update(){
 const n=used().length
 scopeInfo.textContent='已记录 '+n+' 页 · '+id('ltitle').textContent
 all.disabled=!n
 if(!n)one.checked=true
}
withSteps.onchange=update
id('exportBtn').onclick=()=>{
 finishInk();pdfBox.showModal();pdfStatus.textContent='';pdfLink.hidden=true
 record(current(),true);update();if(!all.disabled)all.checked=true
}

pdfBox.querySelector('nav button').onclick=()=>pdfBox.close()
printAction.onclick=()=>download(false)
fallback.onclick=()=>download(true)
async function download(backup){
 if(printAction.disabled)return
 printAction.disabled=fallback.disabled=true
 pdfLink.hidden=true
 try{
  await document.fonts.ready
  await Promise.all([...content.querySelectorAll('img')].map(img=>img.decode()))
  record(current(),true)
  const images=[],include=withSteps.checked,ids=one.checked?[current()]:used()
  if(!ids.length)throw Error('请先选择仅当前页')
  for(const key of ids){
   const latest=frames.get(key),frame=!one.checked&&!latest?.ink&&history.has(key)?history.get(key):latest
   if(!frame||frame.error)throw Error('请重新打开 '+key+' 后再试')
   pdfStatus.textContent='合成中 '+(images.length+1)+' / '+ids.length
   await new Promise(r=>setTimeout(r,15))
   images.push(await composite(frame,include))
  }
  if(backup){
   clearPrint()
   for(const {blob} of images){const img=new Image();img.src=URL.createObjectURL(blob);prints.append(img);await img.decode()}
   pdfBox.close();window.print()
  }else{
   if(pdfLink.href)URL.revokeObjectURL(pdfLink.href)
   const link=document.createElement('a')
   link.href=pdfLink.href=URL.createObjectURL(makePDF(images))
   link.download='空间几何体中的多面体-课堂板书.pdf';link.target='_blank';document.body.append(link);link.click();link.remove()
   pdfStatus.textContent='已生成 '+images.length+' 页。未自动下载时请点下方链接。';pdfLink.hidden=false
  }
 }catch(e){console.error(e);pdfStatus.textContent='导出未完成，'+(e.message||'请检查图片加载后重试')}
 finally{printAction.disabled=fallback.disabled=false}
}
return {record}
}