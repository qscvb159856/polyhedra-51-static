import {handout} from './handout.js?v=desk51'
export function createDesk({stage3d,quiz,state,ui,LESSONS,pause}){
const id=v=>document.getElementById(v)
const [main,stage,plot,overlay,paper,slate,nib,pencil,rub,penOnly,sizes,colors,undoInk,modes,content]=
 'main stage gl overlay paper slate nib pencil rub penOnly sizes colors undoInk modes content'.split(' ').map(id)
const {min,max,hypot,abs}=Math,clamp=(x,l,h)=>min(h,max(l,x))
let page=null,hasLab=false,freeMode=false,zoomLab=1
const saved=new Map(),inkKey=()=>page+'-'+main.dataset.mode
function hasMarks(key){
 const h=layers.get(key)||[]
 return h.slice(h.map(i=>!!i.clear).lastIndexOf(true)+1).some(i=>!i.erase)
}
let resumeSpin=false
main.addEventListener("pointerdown",e=>{if([slate,paper,overlay].includes(e.target))resumeSpin=false},true)
document.addEventListener("click",e=>{if(e.target.closest("#btn-spin,.rot-ctrl")){resumeSpin=true;freeze()}})
const frozen=()=>writing||!!stroke||id('pdfBox').open
function freeze(){
 if(frozen()||hasMarks(inkKey())&&!resumeSpin)stage.dataset.paused='yes'
 else delete stage.dataset.paused
}
const layers=new Map(),tone=['#ffca68','#75f4c8','#fb7185','#f1f6ff']
let writing=false,erasing=false,color=0,stroke=null
const ctxInk=overlay.getContext('2d')
let onlyPen=/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
try{const stored=localStorage.getItem('poly51.penOnly');if(stored!==null)onlyPen=stored==='1'}catch{}
let diameter=36
function selectRadius(d){
 diameter=d;nib.style.width=nib.style.height=d+'px'
 for(const b of sizes.children)b.setAttribute('aria-pressed',Number(b.dataset.size)===d)
}
for(const b of sizes.children)b.onclick=()=>selectRadius(Number(b.dataset.size))
selectRadius(36)
penOnly.setAttribute('aria-pressed',onlyPen)
penOnly.onclick=()=>{
 finishInk();onlyPen=!onlyPen;penOnly.setAttribute('aria-pressed',onlyPen)
 try{localStorage.setItem('poly51.penOnly',onlyPen?'1':'0')}catch{}
}
const accepted=e=>!onlyPen||e.pointerType==='pen'||e.pointerType==='mouse'
function buttonsInk(){
 sizes.hidden=!erasing
 for(const [b,active] of [[pencil,writing&&!erasing],[rub,erasing]]){
  b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)
 }
 pencil.textContent=writing&&!erasing?'结束手写':'画笔'
 rub.textContent=erasing?'结束擦除':'橡皮'
 Array.from(colors.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===color&&!erasing))
 undoInk.disabled=!layers.get(inkKey())?.length
}
function toggleInk(active,erase=false){
 finishInk();writing=active;erasing=active&&erase;nib.hidden=true
 if(active)pause();freeze()
 overlay.style.pointerEvents=active?'auto':'none'
 overlay.style.cursor=erasing?'none':'crosshair'
 buttonsInk()
}
function repaint(){
 const ratio=devicePixelRatio||1,w=Math.round(overlay.clientWidth*ratio),h=Math.round(overlay.clientHeight*ratio)
 if(!w||!h)return
 if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
 ctxInk.clearRect(0,0,w,h)
 for(const s of layers.get(inkKey())||[])if(s.clear)ctxInk.clearRect(0,0,w,h);else replayInk(s)
 buttonsInk();freeze()
}
// Draw only the newly sampled segment, joining at midpoints. Replay in original coordinates.
function trace(s,from,end,c=ctxInk){
 const p=s.p,n=p.length
 c.save();c.scale(c.canvas.width/s.w,c.canvas.height/s.h)
 c.globalCompositeOperation=s.erase?'destination-out':'source-over'
 c.lineCap=c.lineJoin='round';c.lineWidth=s.erase?s.diameter:3;c.fillStyle=c.strokeStyle=s.c
 const mid=i=>[(p[i][0]+p[i-1][0])/2,(p[i][1]+p[i-1][1])/2]
 if(!from){c.beginPath();c.arc(...p[0],c.lineWidth/2,0,Math.PI*2);c.fill()}
 c.beginPath();c.moveTo(...(from>1?mid(from-1):p[0]))
 for(let i=Math.max(1,from);i<n;i++)c.quadraticCurveTo(...p[i-1],...mid(i))
 if(end&&n>1)c.quadraticCurveTo(...p[n-1],...p[n-1])
 c.stroke();c.restore()
}
function finishInk(){
 if(stroke){trace(stroke,stroke.p.length,true);stroke=null}
 nib.hidden=true
}
function clearInk(){
 finishInk()
 const history=layers.get(inkKey())
 if(history?.length&&!history.at(-1).clear)history.push({clear:true})
 repaint()
}
for(const el of [paper,overlay,slate]){
 function sample(e,end=false){
  if(!accepted(e)||!stroke||stroke.id!==e.pointerId||stroke.el!==el)return
  const r=overlay.getBoundingClientRect(),s=stroke,p=s.p,start=p.length
  const samples=e.getCoalescedEvents?.()||[]
  for(const v of [...samples,e]){
   const x=(v.clientX-r.left)*s.w/r.width,y=(v.clientY-r.top)*s.h/r.height
   const last=p[p.length-1]
   if(!last||Math.hypot(x-last[0],y-last[1])>.42)p.push([x,y])
  }
  if(s.erase){nib.hidden=false;nib.style.left=e.clientX-r.left+'px';nib.style.top=e.clientY-r.top+'px'}
  if(p.length>start||end)trace(s,start,end)
  if(end){stroke=null;nib.hidden=true;freeze()}
 }
 el.onpointerdown=e=>{
  if(!accepted(e))return
  if(!e.isPrimary||e.button!==0||stroke)return
  pause();stage.dataset.paused="1";e.preventDefault();el.setPointerCapture(e.pointerId)
  if(!layers.has(inkKey()))layers.set(inkKey(),[])
  stroke={camera:camera(),el,diameter,id:e.pointerId,w:overlay.clientWidth,h:overlay.clientHeight,p:[],erase:erasing,c:tone[color]}
  layers.get(inkKey()).push(stroke);sample(e);buttonsInk()
 }
 el.onpointermove=e=>{
  if(erasing&&accepted(e)&&!stroke&&el===overlay){
   const r=overlay.getBoundingClientRect();nib.hidden=false;nib.style.left=e.clientX-r.left+'px';nib.style.top=e.clientY-r.top+'px'
  }
  sample(e)
 }
 el.onpointerleave=()=>{if(!stroke)nib.hidden=true}
 el.onpointerup=e=>sample(e,true)
 el.onlostpointercapture=el.onpointercancel=e=>{if(stroke?.id===e.pointerId)finishInk()}
 el.oncontextmenu=e=>e.preventDefault()
}

tone.forEach((t,i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--tone',t);b.title=['琥珀金','薄荷青','珊瑚红','柔雪白'][i]
 b.setAttribute('aria-label',b.title)
 b.onclick=()=>{color=i;toggleInk(true)}
 colors.append(b)
})
pencil.onclick=()=>toggleInk(!writing||erasing)
rub.onclick=()=>toggleInk(!erasing,true)
undoInk.onclick=()=>{finishInk();layers.get(inkKey())?.pop();repaint()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleInk(false)})

let panX=0,panY=0
const lensBar=document.createElement('div')
lensBar.id='lens'
lensBar.innerHTML='<button aria-label="缩小">−</button><input aria-label="图形缩放百分比" type="range" min="30" max="300" value="100"><button aria-label="放大">＋</button><output>100%</output><button title="缩放复位" aria-label="缩放复位">⟲</button>'
id('hud-topright').append(lensBar)
const [smaller,magnify,larger,percent,homeLens]=lensBar.children
function syncCamera(){
 const value=Math.round(100*zoomLab)
 if(percent.textContent!==value+'%'){percent.textContent=value+'%';magnify.value=value}
}
function camera(){
 if(!hasLab||freeMode||!plot.clientWidth)return null
 const a=plot.getBoundingClientRect(),b=overlay.getBoundingClientRect()
 return {l:a.left-b.left,t:a.top-b.top,w:a.width,h:a.height,z:zoomLab*Math.min(a.width,a.height),cx:a.left-b.left+a.width*(.5+panX),cy:a.top-b.top+a.height*(.5+panY)}
}
// Split every original stroke at the viewport boundary. Only its plot portion moves.
function replayInk(s){
 const a=s.camera,b=camera(),c=ctxInk
 if(!a||!b)return trace(s,0,s!==stroke)
 const sx=c.canvas.width/s.w,sy=c.canvas.height/s.h
 c.save();c.beginPath();c.rect(0,0,c.canvas.width,c.canvas.height);c.rect(a.l*sx,a.t*sy,a.w*sx,a.h*sy);c.clip('evenodd')
 trace(s,0,s!==stroke);c.restore()
 c.save();c.scale(c.canvas.width/overlay.clientWidth,c.canvas.height/overlay.clientHeight)
 c.beginPath();c.rect(b.l,b.t,b.w,b.h);c.clip()
 c.translate(b.cx,b.cy);c.scale(b.z/a.z,b.z/a.z);c.translate(-a.cx,-a.cy)
 c.beginPath();c.rect(a.l,a.t,a.w,a.h);c.clip()
 c.scale(1/sx,1/sy);trace(s,0,s!==stroke);c.restore()
}
function lensMove(z,X=0,Y=0,dx=0,dy=0){
 if(stroke||!plot.clientWidth)return
 const nextZoom=clamp(z,.3,3),r=nextZoom/zoomLab
 panX=clamp(panX*r+(X*(1-r)+dx)/plot.clientWidth,-nextZoom*.48,nextZoom*.48)
 panY=clamp(panY*r+(Y*(1-r)+dy)/plot.clientHeight,-nextZoom*.48,nextZoom*.48)
 zoomLab=nextZoom;draw();repaint()
}
smaller.onclick=()=>lensMove(zoomLab-.1)
larger.onclick=()=>lensMove(zoomLab+.1)
magnify.oninput=()=>lensMove(+magnify.value/100)
homeLens.onclick=()=>{panX=panY=0;lensMove(1)}
function localPoint(e){
 const r=plot.getBoundingClientRect()
 return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}
}

id('wipe').onclick=clearInk
function draw(){
 syncCamera()
 const w=plot.clientWidth,h=plot.clientHeight
 if(!w||!h)return
 const c=stage3d.camera
 c.setViewOffset(w,h,w*(.5-(.5+panX)/zoomLab),h*(.5-(.5+panY)/zoomLab),w/zoomLab,h/zoomLab)
 if(hasLab)stage3d.capture()
}
function position(e){
 const r=plot.getBoundingClientRect()
 return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}
}
function onGraph(e){
 if(!hasLab||freeMode||![plot,overlay].includes(e.target))return false
 const p=position(e)
 return abs(p.x)<=plot.clientWidth/2&&abs(p.y)<=plot.clientHeight/2
}
main.addEventListener('wheel',e=>{
 if(!onGraph(e))return
 e.preventDefault();e.stopPropagation()
 const p=position(e)
 lensMove(zoomLab*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-200,200)*.0016),p.x,p.y)
},{capture:true,passive:false})
// OrbitControls retains single pointer rotation; the second touch transfers to our viewport.
const fingers=new Map()
function pair(){
 const [a,b]=fingers.values()
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:max(1,hypot(a.x-b.x,a.y-b.y))}
}
for(const name of ['touchstart','touchmove','touchend'])plot.addEventListener(name,e=>e.stopImmediatePropagation(),{capture:true,passive:true})
main.addEventListener('pointerdown',e=>{
 if(!onGraph(e)||stroke||writing&&!(onlyPen&&e.pointerType==='touch'))return
 if(fingers.size>=2){e.stopPropagation();return}
 const p=position(e)
 p.pan=e.shiftKey||e.button===2
 fingers.set(e.pointerId,p)
 if(p.pan||fingers.size>1||writing){
  e.stopPropagation();e.preventDefault();e.target.setPointerCapture(e.pointerId)
  if(fingers.size===2)for(const q of fingers.values())q.pinched=true
 }
},true)
main.addEventListener('pointermove',e=>{
 const a=fingers.get(e.pointerId)
 if(!a)return
 const p=position(e),prev=fingers.size===2&&pair()
 Object.assign(a,{x:p.x,y:p.y,x0:a.x,y0:a.y})
 if(prev){
  const now=pair()
  lensMove(zoomLab*now.d/prev.d,prev.x,prev.y,now.x-prev.x,now.y-prev.y)
 }else if(a.pan)lensMove(zoomLab,0,0,a.x-a.x0,a.y-a.y0)
 else if(!a.pinched&&!writing)return
 e.stopPropagation()
},true)
for(const name of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(name,e=>fingers.delete(e.pointerId),true)
window.addEventListener('blur',()=>fingers.clear())
id('btn-reset').addEventListener('click',()=>homeLens.click())
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&!id('pdfBox').open)homeLens.click()})
const pdf=handout({id,stage3d,quiz,LESSONS,hasMarks,inkKey,pause:()=>{finishInk();pause()},freeze})
function setMode(mode,remember=true){
 if(remember){finishInk();pause();pdf.record(page)}
 resumeSpin=false;freeMode=mode==='black';main.dataset.mode=mode
 for(const b of modes.children)b.setAttribute('aria-pressed',b.dataset.mode===mode)
 toggleInk(false)
 if(remember){stage3d.resize();draw();repaint()}
}
for(const b of modes.children)b.onclick=()=>setMode(b.dataset.mode)
function leave(){
 if(!page)return
 finishInk();fingers.clear()
 pdf.record(page)
 const s=stage3d.controls.state
 saved.set(page,{zoomLab,panX,panY,mode:main.dataset.mode,params:{...state.frame.params},theta:s.theta,phi:s.phi,scroll:content.scrollTop,step:ui.getActiveStepIdx(),all:!!content.querySelector('.sollist.all'),shown:[...content.querySelectorAll('.solstep.revealed')].map(e=>+e.dataset.k)})
 stage3d.camera.clearViewOffset()
}
function enter(f){
 page=f.lesson.id
 hasLab=f.kind!=='quiz'&&!main.classList.contains('wide')
 const v=saved.get(page)
 zoomLab=v?.zoomLab??1;panX=v?.panX??0;panY=v?.panY??0
 setMode(v?.mode||'guide',false)
 for(const k of v?.shown||[])ui.syncSteps(v.step,k)
 if(v)ui.syncSteps(v.step,null);if(v?.all){content.querySelector(".sollist")?.classList.add("all");const b=content.querySelector(".sbtn.toggle");if(b){b.classList.add("on");b.textContent="收起全部"}}
 return v?state.set(v.params):f
}
function restore(){
 const v=saved.get(page)
 stage3d.resize()
 if(v){
  const s=stage3d.controls.state
  s.theta=s.tTheta=v.theta;s.phi=s.tPhi=v.phi
  stage3d.controls.update();content.scrollTop=v.scroll
 }
 draw();repaint()
}
new ResizeObserver(()=>{if(page){stage3d.resize();draw();repaint()}}).observe(stage)
new ResizeObserver(repaint).observe(overlay)
return {leave,enter,restore,frozen,get lens(){return [zoomLab,panX,panY]},get marks(){return hasMarks(inkKey())}}
}