import { useEffect, useRef, useState } from 'react'
import { clearFx, mountFx } from './fx/confetti.js'
import { setMuted } from './fx/audio.js'
import Backdrop from './components/Backdrop.jsx'
import GiftIntro from './components/GiftIntro.jsx'
import BalloonScene from './components/BalloonScene.jsx'
import CakeScene from './components/CakeScene.jsx'
import WishJar from './components/WishJar.jsx'
import ScratchCard from './components/ScratchCard.jsx'
import LoveLetter from './components/LoveLetter.jsx'

const SCENES = ['intro', 'celebrate', 'cake', 'jar', 'scratch', 'letter']
const NEXT_LABEL = {
  celebrate: 'Something sweet next',
  cake: 'Open your wish jar',
  jar: 'One more surprise',
  scratch: 'Last one — a letter',
}

export default function App() {
  const fxRef = useRef(null)
  const [scene, setScene] = useState(0)
  const [muted, setMutedState] = useState(false)
  const name = SCENES[scene]

  useEffect(() => mountFx(fxRef.current), [])
  useEffect(() => clearFx(), [scene])

  const next = () => setScene((s) => Math.min(s + 1, SCENES.length - 1))
  const back = () => setScene((s) => Math.max(s - 1, 1))
  const toggleSound = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  return (
    <div className={`app scene-${name}`}>
      <Backdrop warm={name === 'cake'} />

      {scene > 0 && (
        <header className="topbar">
          <button className="icon-btn" onClick={back} disabled={scene <= 1} aria-label="Back">
            ‹
          </button>
          <div className="dots" aria-hidden="true">
            {SCENES.slice(1).map((s, i) => (
              <span key={s} className={i + 1 === scene ? 'on' : i + 1 < scene ? 'done' : ''} />
            ))}
          </div>
          <button className="icon-btn" onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
            {muted ? '♪̸' : '♪'}
          </button>
        </header>
      )}

      <main className="stage">
        <div key={scene} className="scene">
          {name === 'intro' && <GiftIntro onOpen={next} />}
          {name === 'celebrate' && <BalloonScene />}
          {name === 'cake' && <CakeScene />}
          {name === 'jar' && <WishJar />}
          {name === 'scratch' && <ScratchCard />}
          {name === 'letter' && <LoveLetter onReplay={() => setScene(0)} />}
        </div>
      </main>

      {NEXT_LABEL[name] && (
        <button key={'next' + scene} className="next-btn" onClick={next}>
          <span>{NEXT_LABEL[name]}</span>
          <span className="arrow">→</span>
        </button>
      )}

      <canvas ref={fxRef} className="fx-canvas" aria-hidden="true" />
    </div>
  )
}
