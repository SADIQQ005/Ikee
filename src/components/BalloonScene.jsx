import { useEffect, useRef, useState } from 'react'
import SplitText from './SplitText.jsx'
import { burst, fireworkShow, rain } from '../fx/confetti.js'
import { pop as popSound, chime } from '../fx/audio.js'
import { AGE, AGE_WORDS, HER_NAME } from '../content.js'

const PALETTE = [
  ['#ff8dbb', '#d93a7a'],
  ['#ffd978', '#de9a14'],
  ['#c3a6ff', '#7a50e6'],
  ['#86eadb', '#24a58e'],
  ['#ffab86', '#e25b33'],
  ['#fff3f8', '#e6bfd3'],
]
const rand = (a, b) => a + Math.random() * (b - a)

function makeBalloon(id) {
  return {
    id,
    left: rand(2, 80),
    size: rand(54, 80),
    dur: rand(9, 14),
    sway: rand(2.4, 4.2),
    color: PALETTE[(Math.random() * PALETTE.length) | 0],
  }
}

export default function BalloonScene() {
  const [balloons, setBalloons] = useState([])
  const [pops, setPops] = useState(0)
  const idRef = useRef(0)

  useEffect(() => {
    rain(170)
    const fw = setTimeout(() => fireworkShow(4, 520), 700)
    const spawn = () =>
      setBalloons((b) => (b.length >= 12 ? b : [...b, makeBalloon(idRef.current++)]))
    const first = [0, 1, 2, 3, 4].map((i) => setTimeout(spawn, i * 260))
    const iv = setInterval(spawn, 850)
    return () => {
      clearTimeout(fw)
      first.forEach(clearTimeout)
      clearInterval(iv)
    }
  }, [])

  const remove = (id) => setBalloons((b) => b.filter((x) => x.id !== id))

  const pop = (e, b) => {
    const r = e.currentTarget.querySelector('.balloon').getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + r.height / 2, {
      count: 46,
      power: 7,
      colors: [b.color[0], b.color[1], '#ffffff'],
      gravity: 0.16,
    })
    popSound()
    remove(b.id)
    const n = pops + 1
    setPops(n)
    if (n === AGE) {
      chime()
      fireworkShow(7, 330)
      rain(220)
    }
  }

  return (
    <div className="celebrate">
      <div className="balloon-layer">
        {balloons.map((b) => (
          <button
            key={b.id}
            className="balloon-wrap"
            aria-label="Pop balloon"
            style={{
              left: b.left + '%',
              '--dur': b.dur + 's',
              '--sway': b.sway + 's',
              '--size': b.size + 'px',
              '--c1': b.color[0],
              '--c2': b.color[1],
            }}
            onPointerDown={(e) => pop(e, b)}
            onAnimationEnd={(e) => e.target === e.currentTarget && remove(b.id)}
          >
            <span className="balloon-sway">
              <span className="balloon" />
              <svg className="string" width="20" height="74" viewBox="0 0 20 74">
                <path d="M10 0 C 3 16, 17 30, 10 46 S 5 64, 10 74" />
              </svg>
            </span>
          </button>
        ))}
      </div>

      <div className="celebrate-copy">
        <SplitText as="p" className="hb" text="Happy Birthday" delay={0.2} step={0.055} />
        <h1 className="name-shimmer">{HER_NAME}</h1>
        <div className="big-age" aria-label={`${AGE}`}>
          {[...String(AGE)].map((d, i) => (
            <span key={i} style={{ animationDelay: `${0.9 + i * 0.18}s, ${i * 0.6}s` }}>
              {d}
            </span>
          ))}
        </div>
        <p className="sub">{AGE_WORDS} years of you. The world got lucky.</p>
      </div>

      <div className={`pop-counter ${pops >= AGE ? 'won' : ''}`}>
        {pops >= AGE ? `${AGE} pops for ${AGE} years ✨` : `Pop the balloons · ${pops}/${AGE}`}
      </div>
    </div>
  )
}
