import { useEffect, useRef, useState } from 'react'
import FloatingHearts from './FloatingHearts.jsx'
import SplitText from './SplitText.jsx'
import { burst, fireworkShow } from '../fx/confetti.js'
import { chime } from '../fx/audio.js'
import { FROM, LETTER, LETTER_GREETING, SIGN_OFF, HER_NAME, AGE, FINALE } from '../content.js'

const SPEED = 24 // ms per character

function Typewriter({ paragraphs, skip, onDone, scrollRef }) {
  const full = paragraphs.join('\n')
  const [n, setN] = useState(0)
  const done = n >= full.length

  useEffect(() => {
    if (skip) setN(full.length)
  }, [skip, full.length])

  useEffect(() => {
    const el = scrollRef.current
    if (el && !skip) el.scrollTop = el.scrollHeight
  }, [n]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (done) {
      onDone()
      return
    }
    const ch = full[n]
    const pause = ch === '\n' ? 420 : /[.,—!?]/.test(ch) ? 160 : SPEED
    const t = setTimeout(() => setN((x) => x + 1), pause)
    return () => clearTimeout(t)
  }, [n, done]) // eslint-disable-line react-hooks/exhaustive-deps

  const shown = full.slice(0, n).split('\n')
  return (
    <>
      {shown.map((p, i) => (
        <p key={i} className="letter-p">
          {p}
          {i === shown.length - 1 && !done && <span className="caret" />}
        </p>
      ))}
    </>
  )
}

export default function LoveLetter({ onReplay }) {
  const [phase, setPhase] = useState('sealed') // sealed | opening | reading
  const [skip, setSkip] = useState(false)
  const [done, setDone] = useState(false)
  const showTimer = useRef(null)
  const paperRef = useRef(null)

  useEffect(() => () => clearInterval(showTimer.current), [])

  const open = () => {
    if (phase !== 'sealed') return
    setPhase('opening')
    chime()
    setTimeout(() => setPhase('reading'), 1900)
  }

  const finish = () => {
    if (done) return
    setDone(true)
    chime()
    setTimeout(() => {
      const el = paperRef.current
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }, 150)
    setTimeout(() => {
      burst(window.innerWidth / 2, window.innerHeight * 0.55, {
        count: 90,
        power: 12,
        shapes: ['heart'],
        colors: ['#ff6fa5', '#ff9ec4', '#e8336f', '#ffffff'],
      })
      fireworkShow(6, 420)
    }, 900)
    let k = 0
    showTimer.current = setInterval(() => {
      fireworkShow(2, 500)
      if (++k > 5) clearInterval(showTimer.current)
    }, 3800)
  }

  return (
    <div className={`letter-scene ${phase}`}>
      {phase !== 'reading' && (
        <>
          <div className="scene-head">
            <h2 className="scene-title">One last thing</h2>
            <p className="scene-sub">Open it whenever you’re ready.</p>
          </div>
          <button className={`envelope ${phase}`} onClick={open} aria-label="Open the letter">
            <span className="env-back" />
            <span className="env-paper">
              <span className="env-paper-text">
                For {HER_NAME},<br />on your {AGE}th
              </span>
            </span>
            <span className="env-front" />
            <span className="env-flap" />
            <span className="seal">♥</span>
          </button>
          <p className="hint">{phase === 'sealed' ? 'Tap to break the seal' : ''}</p>
        </>
      )}

      {phase === 'reading' && (
        <>
          <FloatingHearts />
          <div ref={paperRef} className="letter-paper" onClick={() => setSkip(true)}>
            <p className="letter-greet">{LETTER_GREETING}</p>
            <Typewriter paragraphs={LETTER} skip={skip} onDone={finish} scrollRef={paperRef} />
            {done && (
              <div className="iloveyou" aria-label={FINALE}>
                <SplitText text={FINALE} delay={0.5} step={0.09} />
                <span className="beat-heart" aria-hidden="true">♥</span>
              </div>
            )}
            <p className={`signoff ${done ? 'show' : ''}`}>
              {SIGN_OFF}
              <br />
              <span>{FROM}</span>
            </p>
            {!done && <span className="skip-hint">tap to show it all</span>}
          </div>
          {done && (
            <button className="btn primary replay" onClick={onReplay}>
              ↺ Play it again
            </button>
          )}
        </>
      )}
    </div>
  )
}
