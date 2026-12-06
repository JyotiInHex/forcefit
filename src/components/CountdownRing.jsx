import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { tick, haptics } from '../utils/audio'

const R = 108
const C = 2 * Math.PI * R

// Deadline-based countdown (no drift when the tab is throttled).
// Mount with a `key` per exercise so the timer resets for each one.
function CountdownRing({ totalSeconds, onComplete }) {
  const [remaining, setRemaining] = useState(totalSeconds)
  const [paused, setPaused] = useState(false)
  const endAt = useRef(Date.now() + totalSeconds * 1000)
  const doneRef = useRef(false)
  const lastTick = useRef(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    if (paused) return
    endAt.current = Date.now() + remaining * 1000
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000))
      setRemaining((prev) => (prev === left ? prev : left)) // skip no-op renders
      if (left === 0 && !doneRef.current) {
        doneRef.current = true
        clearInterval(id)
        onCompleteRef.current() // hands off to the RPE prompt
      }
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused])

  // Final 3-2-1 bleeps, once per second.
  useEffect(() => {
    if (remaining >= 1 && remaining <= 3 && lastTick.current !== remaining) {
      lastTick.current = remaining
      tick()
    }
  }, [remaining])

  const togglePause = useCallback(() => {
    haptics.pause()
    setPaused((p) => !p)
  }, [])

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')
  const urgent = remaining > 0 && remaining < 10
  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="relative aspect-square w-full max-w-[12rem] sm:max-w-[15rem]">
        <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90">
          <circle cx="120" cy="120" r={R} fill="none" stroke="#2a2f27" strokeWidth="12" />
          <circle
            cx="120" cy="120" r={R} fill="none"
            stroke={urgent ? '#ef4444' : '#c8f94a'} strokeWidth="12" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 0.3s linear, stroke 0.3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-mono text-5xl font-black tabular-nums sm:text-6xl ${urgent ? 'animate-pulse text-red-500' : 'text-white'}`}>
            {mm}:{ss}
          </span>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded bg-slate-700">
        <div className="h-full rounded bg-volt" style={{ width: `${progress * 100}%`, transition: 'width 0.3s linear' }} />
      </div>

      <button
        onClick={togglePause}
        className="rounded-full border border-white/20 px-6 py-2 text-sm font-semibold text-white/80"
      >
        {paused ? 'Resume' : 'Pause'}
      </button>
    </div>
  )
}

export default memo(CountdownRing)
