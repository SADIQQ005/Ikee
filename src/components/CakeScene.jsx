import { useEffect, useMemo, useRef, useState } from 'react'
import { fireworkShow, rain } from '../fx/confetti.js'
import { chime } from '../fx/audio.js'
import { AGE, HER_NAME } from '../content.js'
import { seeded } from './seeded.js'

const SPRINKLE_COLORS = ['#ffd36e', '#7ee0d2', '#c9a7ff', '#ffffff', '#ff6fa5']

function useSprinkles(n, seed) {
  return useMemo(() => {
    const r = seeded(seed)
    return Array.from({ length: n }, () => ({
      left: 6 + r() * 88,
      top: 40 + r() * 48,
      rot: r() * 180,
      color: SPRINKLE_COLORS[(r() * SPRINKLE_COLORS.length) | 0],
    }))
  }, [n, seed])
}

function useDrips(n, seed) {
  return useMemo(() => {
    const r = seeded(seed)
    return Array.from({ length: n }, (_, i) => ({
      left: (i + 0.3 + r() * 0.4) * (100 / n),
      h: 10 + r() * 20,
    }))
  }, [n, seed])
}

function Tier({ kind, sprinkles, drips }) {
  return (
    <div className={`tier ${kind}`}>
      <div className="icing">
        {drips.map((d, i) => (
          <span key={i} className="drip" style={{ left: d.left + '%', height: d.h + 'px' }} />
        ))}
      </div>
      {sprinkles.map((s, i) => (
        <span
          key={i}
          className="sprinkle"
          style={{ left: s.left + '%', top: s.top + '%', background: s.color, transform: `rotate(${s.rot}deg)` }}
        />
      ))}
    </div>
  )
}

export default function CakeScene() {
  const [state, setState] = useState('lit') // lit | listening | out
  const [wind, setWind] = useState(0)
  const [micError, setMicError] = useState(false)
  const mic = useRef(null)
  const topSprinkles = useSprinkles(14, 7)
  const bottomSprinkles = useSprinkles(20, 21)
  const topDrips = useDrips(7, 3)
  const bottomDrips = useDrips(9, 11)

  const stopMic = () => {
    const m = mic.current
    if (!m) return
    cancelAnimationFrame(m.raf)
    m.stream.getTracks().forEach((t) => t.stop())
    m.ac.close()
    mic.current = null
  }
  useEffect(() => stopMic, [])

  const blowOut = () => {
    if (state === 'out') return
    stopMic()
    setWind(1)
    setState('out')
    chime()
    setTimeout(() => {
      fireworkShow(7, 380)
      rain(140)
    }, 800)
  }

  const listen = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const AC = window.AudioContext || window.webkitAudioContext
      const ac = new AC()
      const an = ac.createAnalyser()
      an.fftSize = 512
      ac.createMediaStreamSource(stream).connect(an)
      const data = new Uint8Array(an.fftSize)
      let strong = 0
      mic.current = { stream, ac, raf: 0 }
      setState('listening')
      const tick = () => {
        an.getByteTimeDomainData(data)
        let sum = 0
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128
          sum += v * v
        }
        const rms = Math.sqrt(sum / data.length)
        setWind(Math.min(1, rms * 5))
        strong = rms > 0.13 ? strong + 1 : Math.max(0, strong - 1)
        if (strong > 9) {
          blowOutRef.current()
          return
        }
        if (mic.current) mic.current.raf = requestAnimationFrame(tick)
      }
      mic.current.raf = requestAnimationFrame(tick)
    } catch {
      setMicError(true)
    }
  }

  // keep a fresh reference for the mic loop
  const blowOutRef = useRef(blowOut)
  blowOutRef.current = blowOut

  const title = state === 'out' ? 'Wish sent ✨' : `Make a wish, ${HER_NAME}`
  const sub =
    state === 'out'
      ? 'Whatever you wished for — I hope it finds you fast.'
      : state === 'listening'
        ? 'Now blow gently towards your phone…'
        : 'Close your eyes, make your wish, then blow out the candles.'

  return (
    <div className={`cake-scene ${state}`}>
      <div className="scene-head">
        <h2 key={title} className="scene-title">{title}</h2>
        <p key={sub} className="scene-sub">{sub}</p>
      </div>

      <div className="cake-holder">
        <div className="cake" style={{ '--wind': wind }}>
          <div className="candles">
            {[...String(AGE)].map((d, i) => (
              <button key={i} className="candle" onClick={blowOut} aria-label="Blow out candle">
                <span className="glow" />
                <span className="flame-wrap">
                  <span className="flame" style={{ animationDelay: `${i * 0.13}s` }} />
                </span>
                <span className="smoke">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="wick" />
                <span className="digit">{d}</span>
              </button>
            ))}
          </div>
          <Tier kind="top" sprinkles={topSprinkles} drips={topDrips} />
          <Tier kind="bottom" sprinkles={bottomSprinkles} drips={bottomDrips} />
          <div className="plate" />
        </div>
      </div>

      <div className="cake-actions">
        {state === 'lit' && (
          <>
            <button className="btn primary" onClick={listen}>
              🎤 Blow with your mic
            </button>
            <button className="btn ghost" onClick={blowOut}>
              {micError ? 'No mic? Tap here to blow' : 'or tap the candles'}
            </button>
          </>
        )}
        {state === 'listening' && (
          <button className="btn ghost" onClick={blowOut}>
            Not working? Tap to blow
          </button>
        )}
      </div>
    </div>
  )
}
