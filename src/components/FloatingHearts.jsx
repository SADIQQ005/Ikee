import { useEffect, useRef, useState } from 'react'

const COLORS = ['#ff6fa5', '#ff9ec4', '#c9a7ff', '#ffd36e', '#ffffff']
const rand = (a, b) => a + Math.random() * (b - a)

export default function FloatingHearts({ every = 420 }) {
  const [hearts, setHearts] = useState([])
  const id = useRef(0)

  useEffect(() => {
    const iv = setInterval(() => {
      setHearts((h) =>
        h.length > 26
          ? h
          : [
              ...h,
              {
                id: id.current++,
                left: rand(2, 96),
                size: rand(12, 30),
                dur: rand(6, 10),
                sway: rand(2, 3.5),
                color: COLORS[(Math.random() * COLORS.length) | 0],
                op: rand(0.35, 0.85),
              },
            ],
      )
    }, every)
    return () => clearInterval(iv)
  }, [every])

  return (
    <div className="hearts-layer" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="float-heart"
          style={{
            left: h.left + '%',
            fontSize: h.size + 'px',
            color: h.color,
            opacity: h.op,
            '--dur': h.dur + 's',
            '--sway': h.sway + 's',
          }}
          onAnimationEnd={(e) =>
            e.target === e.currentTarget && setHearts((all) => all.filter((x) => x.id !== h.id))
          }
        >
          <span>♥</span>
        </span>
      ))}
    </div>
  )
}
