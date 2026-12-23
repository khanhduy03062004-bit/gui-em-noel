import {connectCard} from './card.mjs'

const elements = Object.fromEntries([...document.querySelectorAll('[id]')].map(el => [el.id, el]))
elements.letterSound.append(elements.sound.firstElementChild.cloneNode(true))
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio: 4/5)')
const art = document.querySelector('.scene')
const heart = new Image()
heart.src = 'heart.svg'
const random = (min, max) => min + Math.random() * (max - min)
let w, h, artWidth, artHeight, flakes, lights, animation, previous, replyTimer
const hearts = []

function resize() {
  const scale = Math.min(2, devicePixelRatio)
  w = canvas.clientWidth
  h = canvas.clientHeight
  canvas.width = w * scale
  canvas.height = h * scale
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  artWidth = art.clientWidth
  artHeight = art.clientHeight
  const ratio = portrait.matches ? 852/1846 : 1672/941
  if (portrait.matches || w/h >= 2) {
    artWidth = Math.max(w, h*ratio)
    artHeight = Math.max(h, w/ratio)
  }
  flakes = Array.from({length: Math.min(190, 50+w*h/8500)}, () => ({
    x:random(0,w), y:random(-8,h), depth:random(.15,1), phase:random(0,7)
  }))
  const points = portrait.matches
    ? [[.871,.625],[.85,.676],[.91,.735],[.812,.75],[.946,.794],[.166,.748],[.075,.792]]
    : [[.869,.291],[.863,.425],[.905,.47],[.827,.493],[.93,.558],[.791,.625],[.87,.638],[.825,.718],[.929,.727],[.178,.65],[.105,.748],[.213,.766]]
  lights = points.map(([x,y],i) => ({
    x:w/2+(x-.5)*artWidth, y:h-(1-y)*artHeight+Math.max(0,artHeight-h)*(portrait.matches?0:.15),
    radius: i===0 ? 34 : 13, phase:random(0,6)
  }))
  for(let i=0; i<w/29; i++) lights.push({x:random(0,w),y:random(0,h*.52),radius:random(2,6),phase:random(0,6)})
}

function frame(time) {
  const dt = Math.min(.05, (time-previous)/1000 || 0)
  previous = time
  ctx.clearRect(0,0,w,h)
  if (reduced.matches || document.hidden) return
  ctx.globalCompositeOperation = 'lighter'
  for(const light of lights) {
    const {x,y,radius,phase} = light
    const a = .5+.5*Math.sin(time*.002+phase)
    const glow = ctx.createRadialGradient(x,y,0,x,y,radius)
    glow.addColorStop(0, 'rgba(255,201,97,' + a*.68 + ')')
    glow.addColorStop(1,'rgba(255,163,53,0)')
    ctx.fillStyle=glow
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius)
  }
  ctx.globalCompositeOperation = 'source-over'
  for(const f of flakes) {
    f.y += (11+f.depth*40)*dt
    f.x += (4+13*Math.sin(time*.001+f.phase))*dt
    if (f.y>h+5) {f.y=-6; f.x=random(0,w)}
    if (f.x>w+5) f.x=-4
    ctx.fillStyle='rgba(255,252,238,'+(.18+.64*f.depth)+')'
    ctx.beginPath()
    ctx.arc(f.x,f.y,.35+2*f.depth*f.depth,0,Math.PI*2)
    ctx.fill()
  }
  for(let i=hearts.length-1;i>=0;i--) {
    const p = hearts[i]
    p.t += dt/p.life
    if(p.t<0) continue
    if(p.t>=1){hearts.splice(i,1);continue}
    const x = w*.5+p.dx*(1-Math.pow(1-p.t,3))+8*Math.sin(p.t*9)
    const y = h*.705-p.dy*p.t
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(p.angle*Math.sin(p.t*6))
    ctx.globalAlpha=Math.min(1,p.t*10,(1-p.t)*3)
    if(p.star) {
      ctx.fillStyle = '#ffdb71'
      ctx.shadowColor = '#ffb444'
      ctx.shadowBlur = 12
      ctx.beginPath()
      for(let j=0;j<10;j++) {
        const radius=p.size*(j%2?.23:.53)
        ctx.lineTo(radius*Math.sin(j*Math.PI/5),-radius*Math.cos(j*Math.PI/5))
      }
      ctx.fill()
    } else if(heart.naturalWidth) ctx.drawImage(heart,-p.size/2,-p.size/2,p.size,p.size)
    ctx.restore()
  }
  animation = requestAnimationFrame(frame)
}
function restart(){
  cancelAnimationFrame(animation)
  hearts.length=0
  resize()
  animation=requestAnimationFrame(frame)
}
function celebrate(kind) {
  const gift = kind==='gift'
  clearTimeout(replyTimer)
  elements.reply.textContent = gift ? 'Tặng em cả trời sao ♥' : reduced.matches ? '♥ ♥ ♥' : ''
  replyTimer = setTimeout(()=> {elements.reply.textContent=''},4000)
  if (reduced.matches) return
  const spread = Math.min(w*.46,h*.56)
  for(let i=0;i<(gift?52:12) && hearts.length<85;i++){
    hearts.push({dx:random(-spread,spread)*(gift?1:.5),dy:random(.23,.66)*h,
      life:random(1.7,3.8),size:random(12,33),angle:random(-.6,.6),t:-random(0,gift?.46:.12),star:gift && i%4!==0})
  }
}
connectCard(elements,celebrate)
new ResizeObserver(restart).observe(canvas)
document.addEventListener('visibilitychange',restart)
reduced.addEventListener('change',restart)
restart()
