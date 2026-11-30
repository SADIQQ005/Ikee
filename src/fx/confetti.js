// A tiny canvas particle engine: confetti bursts, confetti rain and fireworks.

const COLORS = ['#ff6fa5', '#ffd36e', '#c9a7ff', '#7ee0d2', '#ffffff', '#ff9a76']
const FIREWORK_SETS = [
  ['#ff6fa5', '#ffc2da', '#ffffff'],
  ['#ffd36e', '#fff1c2', '#ffffff'],
  ['#c9a7ff', '#e9dcff', '#ffffff'],
  ['#7ee0d2', '#d1fff8', '#ffffff'],
  ['#ff9a76', '#ffd36e', '#ff6fa5'],
]
const MAX_PARTICLES = 1100

let canvas = null
let ctx = null
let w = 0
let h = 0
let particles = []
let rockets = []
let running = false

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[(Math.random() * arr.length) | 0]

function resize() {
  if (!canvas) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = window.innerWidth
  h = window.innerHeight
  canvas.width = w * dpr
  canvas.height = h * dpr
  canvas.style.width = w + 'px'
  canvas.style.height = h + 'px'
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

export function mountFx(el) {
  canvas = el
  ctx = el.getContext('2d')
  resize()
  window.addEventListener('resize', resize)
  return () => window.removeEventListener('resize', resize)
}

function add(p) {
  if (particles.length < MAX_PARTICLES) particles.push(p)
}

function start() {
  if (!running && ctx) {
    running = true
    requestAnimationFrame(loop)
  }
}

export function burst(x, y, opts = {}) {
  const {
    count = 80,
    spread = Math.PI * 2,
    angle = -Math.PI / 2,
    power = 9,
    shapes = ['rect', 'circle', 'heart'],
    colors = COLORS,
    gravity = 0.2,
  } = opts
  for (let i = 0; i < count; i++) {
    const a = angle + rand(-spread / 2, spread / 2)
    const v = rand(power * 0.3, power)
    add({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      g: gravity,
      drag: 0.982,
      size: rand(6, 11),
      color: pick(colors),
      shape: pick(shapes),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.25, 0.25),
      tilt: rand(0, Math.PI * 2),
      vt: rand(0.05, 0.2),
      life: 0,
      max: rand(100, 170),
    })
  }
  start()
}

export function rain(count = 150) {
  for (let i = 0; i < count; i++) {
    add({
      x: rand(0, w),
      y: rand(-h * 0.6, -20),
      vx: rand(-1, 1),
      vy: rand(1.5, 3.5),
      g: 0.03,
      drag: 0.997,
      size: rand(6, 11),
      color: pick(COLORS),
      shape: pick(['rect', 'rect', 'circle', 'heart']),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.15, 0.15),
      tilt: rand(0, Math.PI * 2),
      vt: rand(0.05, 0.15),
      life: 0,
      max: rand(260, 380),
    })
  }
  start()
}

export function firework(x, y) {
  const tx = x ?? rand(w * 0.15, w * 0.85)
  const ty = y ?? rand(h * 0.12, h * 0.42)
  const sx = tx + rand(-40, 40)
  rockets.push({ x: sx, y: h + 10, sx, sy: h + 10, tx, ty, t: 0, dur: rand(42, 58), colors: pick(FIREWORK_SETS) })
  start()
}

let pending = []

export function fireworkShow(n = 5, gap = 450) {
  for (let i = 0; i < n; i++) {
    const t = setTimeout(() => {
      pending = pending.filter((x) => x !== t)
      firework()
    }, i * gap)
    pending.push(t)
  }
}

// Quickly fade out everything on screen (used when moving to the next scene).
export function clearFx() {
  pending.forEach(clearTimeout)
  pending = []
  rockets = []
  for (const p of particles) {
    const left = p.max - p.life
    if (left > 22) {
      p.max = p.life + 22
    }
  }
}

function explode(r) {
  const n = 90
  const ring = Math.random() < 0.35
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05)
    const v = ring ? rand(4.6, 5.2) : rand(1, 6)
    add({
      x: r.tx, y: r.ty,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      g: 0.055,
      drag: 0.965,
      size: rand(1.6, 2.8),
      color: pick(r.colors),
      shape: 'spark',
      rot: 0, vr: 0, tilt: 0, vt: 0,
      life: 0,
      max: rand(70, 105),
    })
  }
  // a few slow hearts drifting out of every firework
  for (let i = 0; i < 6; i++) {
    const a = rand(0, Math.PI * 2)
    add({
      x: r.tx, y: r.ty, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2 - 1,
      g: 0.03, drag: 0.98, size: rand(9, 13), color: r.colors[0], shape: 'heart',
      rot: rand(-0.4, 0.4), vr: 0, tilt: 0, vt: 0.08, life: 0, max: 120,
    })
  }
}

function drawHeart(s) {
  ctx.beginPath()
  ctx.moveTo(0, -s * 0.2)
  ctx.bezierCurveTo(0, -s * 0.5, -s * 0.5, -s * 0.5, -s * 0.5, -s * 0.2)
  ctx.bezierCurveTo(-s * 0.5, s * 0.1, 0, s * 0.3, 0, s * 0.5)
  ctx.bezierCurveTo(0, s * 0.3, s * 0.5, s * 0.1, s * 0.5, -s * 0.2)
  ctx.bezierCurveTo(s * 0.5, -s * 0.5, 0, -s * 0.5, 0, -s * 0.2)
  ctx.fill()
}

function loop() {
  ctx.clearRect(0, 0, w, h)

  // rockets
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i]
    r.t++
    const k = r.t / r.dur
    const e = 1 - Math.pow(1 - k, 3)
    r.x = r.sx + (r.tx - r.sx) * e
    r.y = r.sy + (r.ty - r.sy) * e
    ctx.globalCompositeOperation = 'lighter'
    for (let j = 0; j < 6; j++) {
      const back = j * 0.018
      const ke = 1 - Math.pow(1 - Math.max(0, k - back), 3)
      ctx.globalAlpha = 0.9 - j * 0.14
      ctx.fillStyle = '#fff3d6'
      ctx.beginPath()
      ctx.arc(r.sx + (r.tx - r.sx) * ke, r.sy + (r.ty - r.sy) * ke, 2.2 - j * 0.25, 0, Math.PI * 2)
      ctx.fill()
    }
    if (r.t >= r.dur) {
      explode(r)
      rockets.splice(i, 1)
    }
  }

  // particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.life++
    p.vx *= p.drag
    p.vy = p.vy * p.drag + p.g
    p.x += p.vx
    p.y += p.vy
    p.rot += p.vr
    p.tilt += p.vt
    const fadeStart = p.max * 0.65
    const alpha = p.life < fadeStart ? 1 : Math.max(0, 1 - (p.life - fadeStart) / (p.max - fadeStart))
    if (p.life >= p.max || p.y > h + 40) {
      particles.splice(i, 1)
      continue
    }
    ctx.globalAlpha = alpha
    if (p.shape === 'spark') {
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = alpha * 0.25
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2)
      ctx.fill()
      continue
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.scale(1, Math.cos(p.tilt) * 0.8 + 0.2 * Math.sign(Math.cos(p.tilt) || 1))
    ctx.fillStyle = p.color
    if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
    else if (p.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(0, 0, p.size / 2.6, 0, Math.PI * 2)
      ctx.fill()
    } else drawHeart(p.size * 1.3)
    ctx.restore()
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'

  if (particles.length || rockets.length) requestAnimationFrame(loop)
  else {
    ctx.clearRect(0, 0, w, h)
    running = false
  }
}
