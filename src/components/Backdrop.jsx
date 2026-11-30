import { useEffect, useRef } from 'react'

// Twinkling stars, the odd shooting star, and slow drifting colour clouds.
export default function Backdrop({ warm = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w, h, stars, raf
    let shooting = null
    let nextShoot = performance.now() + 2500

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round((w * h) / 5200)
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.3,
        p: Math.random() * Math.PI * 2,
        s: Math.random() * 0.002 + 0.0008,
      }))
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.s + s.p))
        ctx.globalAlpha = a
        ctx.fillStyle = '#fff6fb'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!shooting && t > nextShoot) {
        shooting = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, life: 0 }
        nextShoot = t + 4000 + Math.random() * 5000
      }
      if (shooting) {
        shooting.life++
        const k = shooting.life / 50
        const x = shooting.x - k * 260
        const y = shooting.y + k * 130
        const grad = ctx.createLinearGradient(x, y, x + 90, y - 45)
        grad.addColorStop(0, 'rgba(255,255,255,0.95)')
        grad.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.globalAlpha = 1 - k
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + 90, y - 45)
        ctx.stroke()
        if (shooting.life > 50) shooting = null
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className={`backdrop ${warm ? 'warm' : ''}`} aria-hidden="true">
      <span className="blob b1" />
      <span className="blob b2" />
      <span className="blob b3" />
      <canvas ref={ref} className="stars" />
    </div>
  )
}
