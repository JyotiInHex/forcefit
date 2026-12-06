// Synthesized cues via Web Audio (no audio files, so nothing extra to cache or load).
// Browsers require a user gesture before audio can start: call unlockAudio() from a click.

let ctx = null
let muted = false
try { muted = localStorage.getItem('ff-muted') === '1' } catch { /* storage blocked */ }

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  return ctx
}

export function unlockAudio() {
  const c = getCtx()
  if (c && c.state === 'suspended') c.resume()
}

export const isMuted = () => muted
export function setMuted(v) {
  muted = v
  try { localStorage.setItem('ff-muted', v ? '1' : '0') } catch { /* ignore */ }
}

function tone(freq, { at = 0, dur = 0.15, type = 'sine', gain = 0.25 } = {}) {
  const c = getCtx()
  if (!c || muted) return
  const t = c.currentTime + at
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g).connect(c.destination)
  osc.start(t)
  osc.stop(t + dur + 0.05)
}

// Final 3-2-1 ticks.
export const tick = () => tone(880, { dur: 0.1, type: 'square', gain: 0.12 })
// Exercise finished.
export const endBeep = () => tone(1320, { dur: 0.45, type: 'square', gain: 0.14 })
// Exercise starting.
export const startBeep = () => {
  tone(660, { dur: 0.08, gain: 0.2 })
  tone(990, { at: 0.1, dur: 0.12, gain: 0.2 })
}
// Session complete: a struck-gong from inharmonic partials with long decay.
export function gong() {
  const base = 98
  ;[[1, 0.35], [2.0, 0.2], [2.76, 0.16], [5.4, 0.08], [8.93, 0.04]].forEach(([m, g], i) =>
    tone(base * m, { dur: 3.2 - i * 0.35, gain: g })
  )
}

// Haptics (Android/Chromium; iOS Safari ignores vibrate).
const buzz = (p) => { try { navigator.vibrate?.(p) } catch { /* unsupported */ } }
export const haptics = {
  start: () => buzz(40),
  complete: () => buzz([120, 60, 120]),
  pause: () => buzz(20),
  finish: () => buzz([200, 100, 200, 100, 500]),
}
