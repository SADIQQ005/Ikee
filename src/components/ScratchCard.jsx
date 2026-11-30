import { useEffect, useRef, useState } from 'react'
import { burst, fireworkShow } from '../fx/confetti.js'
import { chime } from '../fx/audio.js'
import { HER_NAME, PRIZE } from '../content.js'

const BRUSH = 22

export default function ScratchCard() {
  const cardRef = useRef(null)
  const canvasRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const [started, setStarted] = useState(false)
  const st = useRef({ drawing: false, last: null, moves: 0, done: false })

  useEffect(() => {
    let cancelled = false
    const paint = () => {
      if (cancelled) return
      const canvas = canvasRef.current
      const rect = cardRef.current.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const w = rect.width
      const h = rect.height

      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#f6d77c')
      g.addColorStop(0.35, '#fff1c1')
      g.addColorStop(0.55, '#d9a93a')
      g.addColorStop(0.8, '#f8e09a')
      g.addColorStop(1, '#c48e22')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      // glitter
      for (let i = 0; i < 260; i++) {
        ctx.globalAlpha = Math.random() * 0.5 + 0.2
        ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#b07a12'
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6)
      }
      ctx.globalAlpha = 1
      ctx.textAlign = 'center'
      ctx.fillStyle = 'rgba(90, 58, 6, 0.85)'
      ctx.font = '700 22px Quicksand, system-ui, sans-serif'
      ctx.fillText('✦  Scratch me  ✦', w / 2, h / 2 + 2)
      ctx.font = 'italic 600 15px Fraunces, Georgia, serif'
      ctx.fillStyle = 'rgba(90, 58, 6, 0.6)'
      ctx.fillText(`a gift for ${HER_NAME}`, w / 2, h / 2 + 28)
    }
    ;(document.fonts?.ready ?? Promise.resolve()).then(paint)
    return () => {
      cancelled = true
    }
  }, [])

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const scratch = (p) => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = BRUSH * 2
    ctx.beginPath()
    const from = st.current.last || p
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(p.x + 0.01, p.y)
    ctx.stroke()
    ctx.globalCompositeOperation = 'source-over'
    st.current.last = p
    if (++st.current.moves % 8 === 0) check()
  }

  const check = () => {
    const c = canvasRef.current
    const data = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data
    let clear = 0
    let total = 0
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++
      if (data[i] < 40) clear++
    }
    if (clear / total > 0.5 && !st.current.done) {
      st.current.done = true
      setRevealed(true)
      chime()
      const r = cardRef.current.getBoundingClientRect()
      burst(r.left + r.width / 2, r.top + r.height / 2, { count: 160, power: 13 })
      setTimeout(() => fireworkShow(3, 400), 500)
    }
  }

  const onDown = (e) => {
    if (st.current.done) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    st.current.drawing = true
    st.current.last = null
    setStarted(true)
    scratch(pos(e))
  }
  const onMove = (e) => {
    if (st.current.drawing && !st.current.done) scratch(pos(e))
  }
  const onUp = () => {
    st.current.drawing = false
    st.current.last = null
    if (!st.current.done) check()
  }

  return (
    <div className="scratch-scene">
      <div className="scene-head">
        <h2 className="scene-title">{revealed ? 'It’s yours ♥' : 'A little gift'}</h2>
        <p className="scene-sub">
          {revealed ? 'Screenshot this. It’s officially valid.' : 'Scratch away the gold with your finger.'}
        </p>
      </div>

      <div ref={cardRef} className={`scratch-card ${revealed ? 'revealed' : ''}`}>
        <div className="prize">
          <span className="prize-kicker">{PRIZE.kicker}</span>
          <h3>{PRIZE.title}</h3>
          <p>{PRIZE.text}</p>
          <span className="prize-stamp">VALID FOREVER</span>
        </div>
        <canvas
          ref={canvasRef}
          className="scratch-canvas"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        {!started && <span className="finger-hint" aria-hidden="true">👆</span>}
      </div>
    </div>
  )
}
