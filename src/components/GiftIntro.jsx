import { useRef, useState } from 'react'
import SplitText from './SplitText.jsx'
import { burst } from '../fx/confetti.js'
import { chime, startMusic } from '../fx/audio.js'
import { HER_NAME } from '../content.js'

export default function GiftIntro({ onOpen }) {
  const [opened, setOpened] = useState(false)
  const giftRef = useRef(null)

  const open = () => {
    if (opened) return
    setOpened(true)
    startMusic()
    const r = giftRef.current.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height * 0.35
    setTimeout(() => {
      chime()
      burst(x, y, { count: 170, power: 15, spread: Math.PI * 1.1 })
      burst(x, y, { count: 40, power: 8, shapes: ['heart'], colors: ['#ff6fa5', '#ffc2da', '#ffffff'] })
    }, 380)
    setTimeout(onOpen, 2300)
  }

  return (
    <div className={`intro ${opened ? 'is-open' : ''}`}>
      <p className="intro-kicker">
        <SplitText text={`Psst… ${HER_NAME}.`} delay={0.3} step={0.07} />
      </p>
      <h1 className="intro-title">Someone left a little something here for you</h1>

      <button ref={giftRef} className="gift" onClick={open} aria-label="Open your gift">
        <span className="gift-rays" />
        <span className="gift-wiggle">
          <span className="gift-lid">
            <span className="bow">
              <i className="loop l" />
              <i className="loop r" />
              <i className="tail l" />
              <i className="tail r" />
              <i className="knot" />
            </span>
          </span>
          <span className="gift-box">
            <span className="gift-light" />
          </span>
        </span>
        <span className="gift-shadow" />
      </button>

      <p className="hint">{opened ? 'Here we go…' : 'Tap the gift'}</p>
      <p className="sound-note">🔊 Sound on for the full surprise</p>
    </div>
  )
}
