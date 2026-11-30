import { useMemo, useRef, useState } from 'react'
import { burst } from '../fx/confetti.js'
import { sparkle, chime } from '../fx/audio.js'
import { AGE, HER_NAME, WISHES } from '../content.js'
import { seeded } from './seeded.js'

const NOTE_COLORS = ['#ffc2da', '#ffe7a3', '#dccbff', '#bff3ea', '#ffd0bd']

export default function WishJar() {
  const [count, setCount] = useState(0)
  const [cardKey, setCardKey] = useState(0)
  const jarRef = useRef(null)
  const total = Math.min(AGE, WISHES.length)

  // notes stacked at the bottom of the jar; the top ones come out first
  const notes = useMemo(() => {
    const r = seeded(5)
    const perRow = 5
    return Array.from({ length: total }, (_, i) => {
      const row = Math.floor(i / perRow)
      const col = i % perRow
      return {
        left: 8 + col * 17 + (r() * 6 - 3) + (row % 2 ? 6 : 0),
        bottom: 6 + row * 17 + r() * 5,
        rot: r() * 70 - 35,
        color: NOTE_COLORS[(r() * NOTE_COLORS.length) | 0],
        delay: r() * 3,
      }
    })
  }, [total])

  const pull = () => {
    const r = jarRef.current.getBoundingClientRect()
    jarRef.current.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-7deg) translateY(-4px)' },
        { transform: 'rotate(6deg)' },
        { transform: 'rotate(-3deg)' },
        { transform: 'rotate(0deg)' },
      ],
      { duration: 450, easing: 'ease-out' },
    )
    if (count >= total) {
      burst(r.left + r.width / 2, r.top + 20, { count: 40, power: 8, shapes: ['heart'] })
      return
    }
    const n = count + 1
    setCount(n)
    setCardKey((k) => k + 1)
    sparkle()
    burst(r.left + r.width / 2, r.top + 24, { count: 24, power: 6, shapes: ['circle', 'heart'], gravity: 0.12 })
    if (n === total) {
      setTimeout(() => {
        chime()
        burst(window.innerWidth / 2, window.innerHeight * 0.35, { count: 140, power: 13 })
      }, 500)
    }
  }

  const current = count > 0 ? WISHES[count - 1] : null

  return (
    <div className={`jar-scene ${count > 0 ? 'has-card' : ''}`}>
      <div className="scene-head">
        <h2 className="scene-title">{total} wishes for your {AGE}th</h2>
        <p className="scene-sub">One for every year. Tap the jar to pull one out.</p>
      </div>

      <div className="wish-area">
        {current ? (
          <div key={cardKey} className="wish-card">
            <span className="wish-num">
              Wish {count} of {total}
            </span>
            <p>{current}</p>
          </div>
        ) : (
          <div className="wish-card placeholder">
            <p>Every note in here was written for you.</p>
          </div>
        )}
      </div>

      <button
        ref={jarRef}
        className={`jar ${count >= total ? 'empty' : ''}`}
        onClick={pull}
        aria-label="Pull a wish from the jar"
      >
        <span className="jar-lid" />
        <span className="jar-neck" />
        <span className="jar-tag">for {HER_NAME}</span>
        <span className="jar-body">
          {notes.map((nt, i) => (
            <span
              key={i}
              className={`note ${i >= total - count ? 'gone' : ''}`}
              style={{
                left: nt.left + '%',
                bottom: nt.bottom + '%',
                background: nt.color,
                color: nt.color,
                '--rot': nt.rot + 'deg',
                animationDelay: nt.delay + 's',
              }}
            />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={'f' + i} className={`firefly f${i}`} />
          ))}
          {count >= total && <span className="jar-done">all yours ♥</span>}
        </span>
      </button>
      <p className="hint small">
        {count >= total ? 'Every wish is out — they all came true in my head already.' : `${total - count} left in the jar`}
      </p>
    </div>
  )
}
