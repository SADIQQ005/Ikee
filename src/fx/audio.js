// All sound is synthesised live with Web Audio — no audio files needed.
// The tune is the (public-domain) "Happy Birthday" melody played as a music box.

let ctx = null
let master = null
let musicBus = null
let loopTimer = null
let musicOn = false
let muted = false

const N = {
  C3: 130.81, F3: 174.61, G3: 196.0,
  G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  C6: 1046.5, E6: 1318.5, G6: 1568.0,
}

// [note, beats]
const SONG = [
  ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
  ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
  ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
  ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
]
const BASS = { 2: 'C3', 5: 'G3', 8: 'G3', 11: 'C3', 14: 'C3', 16: 'F3', 18: 'F3', 21: 'C3', 23: 'G3', 24: 'C3' }
const BEAT = 0.52
const GAP = 2.6

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 0.9
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function bell(freq, t, dur, vol, dest, shimmer = true) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(dest)

  const o1 = ctx.createOscillator()
  o1.type = 'sine'
  o1.frequency.value = freq
  o1.connect(g)
  o1.start(t)
  o1.stop(t + dur + 0.05)

  if (shimmer) {
    const g2 = ctx.createGain()
    g2.gain.value = 0.22
    g2.connect(g)
    const o2 = ctx.createOscillator()
    o2.type = 'sine'
    o2.frequency.value = freq * 2.005
    o2.connect(g2)
    o2.start(t)
    o2.stop(t + dur + 0.05)

    const g3 = ctx.createGain()
    g3.gain.value = 0.07
    g3.connect(g)
    const o3 = ctx.createOscillator()
    o3.type = 'triangle'
    o3.frequency.value = freq * 4.01
    o3.connect(g3)
    o3.start(t)
    o3.stop(t + dur * 0.4)
  }
}

function scheduleSong(t0) {
  let t = t0
  SONG.forEach(([note, beats], i) => {
    bell(N[note], t, Math.max(0.9, beats * BEAT * 2.2), 0.22, musicBus)
    if (BASS[i]) bell(N[BASS[i]], t, 2.2, 0.1, musicBus, false)
    t += beats * BEAT
  })
  const total = t - t0 + GAP
  loopTimer = setTimeout(() => {
    if (musicOn) scheduleSong(ctx.currentTime + 0.05)
  }, total * 1000)
}

export function startMusic() {
  if (!ensure() || musicOn) return
  musicOn = true
  musicBus = ctx.createGain()
  musicBus.gain.setValueAtTime(0.0001, ctx.currentTime)
  musicBus.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 1.2)
  musicBus.connect(master)
  scheduleSong(ctx.currentTime + 0.15)
}

export function stopMusic() {
  if (!ctx || !musicOn) return
  musicOn = false
  clearTimeout(loopTimer)
  const bus = musicBus
  bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2)
  setTimeout(() => bus.disconnect(), 900)
}

export function setMuted(m) {
  muted = m
  if (m) stopMusic()
  else startMusic()
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.1)
}

export function chime() {
  if (!ensure() || muted) return
  const t = ctx.currentTime
  ;[N.C6, N.E6, N.G6].forEach((f, i) => bell(f, t + i * 0.08, 1.4, 0.12, master))
}

export function pop() {
  if (!ensure() || muted) return
  const t = ctx.currentTime
  const len = 0.12
  const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3)
  const src = ctx.createBufferSource()
  src.buffer = buf
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 1400
  bp.Q.value = 0.8
  const g = ctx.createGain()
  g.gain.value = 0.7
  src.connect(bp).connect(g).connect(master)
  src.start(t)

  const o = ctx.createOscillator()
  const og = ctx.createGain()
  o.frequency.setValueAtTime(620, t)
  o.frequency.exponentialRampToValueAtTime(140, t + 0.09)
  og.gain.setValueAtTime(0.25, t)
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1)
  o.connect(og).connect(master)
  o.start(t)
  o.stop(t + 0.12)
}

export function sparkle() {
  if (!ensure() || muted) return
  const t = ctx.currentTime
  ;[N.G6, N.E6, N.C6, N.G5].forEach((f, i) => bell(f * 1.0, t + i * 0.05, 0.6, 0.05, master))
}
