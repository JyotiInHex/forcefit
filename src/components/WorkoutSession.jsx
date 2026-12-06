import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { generateWorkout } from '../lib/workoutEngine'
import { recentSessions, saveSession } from '../db'
import { toDateKey } from '../lib/dates'
import { useAudio } from '../hooks/useAudio'
import CountdownRing from './CountdownRing'
import ExerciseVisualizer from './ExerciseVisualizer'
import SessionSummary from './SessionSummary'

export default function WorkoutSession({ onExit }) {
  const { profile, intensity, todayWorkout, setTodayWorkout, logWorkout } = useStore()
  const { muted, toggleMute, startBeep, endBeep, gong, haptics } = useAudio()
  const [exercises, setExercises] = useState(
    todayWorkout?.date === toDateKey() ? todayWorkout.exercises : null
  )
  const [source, setSource] = useState(null)
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState('work') // 'work' | 'rpe'
  const [rpe, setRpe] = useState(7)
  const [results, setResults] = useState([])
  const [saving, setSaving] = useState(false)
  const [summary, setSummary] = useState(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    if (exercises) return
    let cancelled = false
    ;(async () => {
      const history = await recentSessions(3)
      const out = await generateWorkout({ profile, history, intensity })
      if (cancelled) return
      setExercises(out.exercises)
      setSource(out.source)
      setTodayWorkout(out.exercises)
    })()
    return () => { cancelled = true }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Start cue for each exercise.
  const ready = !!exercises
  useEffect(() => {
    if (!ready) return
    startBeep()
    haptics.start()
  }, [ready, idx]) // eslint-disable-line react-hooks/exhaustive-deps

  // Stable so the memoized CountdownRing isn't re-rendered by parent updates.
  const onTimerDone = useCallback(() => {
    endBeep()
    haptics.complete()
    setPhase('rpe')
  }, [endBeep, haptics])

  if (!exercises) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink text-white/60">
        Your coach is building today's circuit…
      </div>
    )
  }

  if (summary) {
    // `intensity` from the store has already been updated by logWorkout: that's tomorrow's value.
    return <SessionSummary summary={summary} tomorrow={intensity} onDone={onExit} />
  }

  const ex = exercises[idx]
  const timed = ex.duration > 0 && ex.reps === 0
  const last = idx + 1 >= exercises.length

  const submitRpe = async () => {
    if (saving) return
    setSaving(true)
    const next = [...results, { ...ex, rpe }]
    setResults(next)
    if (!last) {
      setIdx(idx + 1)
      setPhase('work')
      setRpe(7)
      setSaving(false)
      return
    }
    const avgRpe = next.reduce((a, e) => a + e.rpe, 0) / next.length
    try {
      // Await the write before touching the store so history and streak never disagree.
      await saveSession({
        date: toDateKey(),
        intensity,
        avgRpe,
        durationSec: Math.round((Date.now() - startedAt.current) / 1000),
        exercises: next,
      })
    } catch {
      // Storage failure (private mode, quota): history is lost but the user's streak still counts.
    }
    logWorkout(avgRpe)
    gong()
    haptics.finish()
    setSummary({
      exercises: next,
      avgRpe,
      intensity,
      durationSec: Math.round((Date.now() - startedAt.current) / 1000),
    })
  }

  // Focus Mode: no nav, just the exercise and the clock.
  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-ink text-white">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-6 py-4">
        <div className="flex items-center gap-1">
          {exercises.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded ${i < idx || (i === idx && phase === 'rpe') ? 'bg-volt' : i === idx ? 'bg-white/60' : 'bg-white/15'}`} />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-white/40">
          <span>{source === 'fallback' ? 'Offline circuit' : source === 'nim' ? 'AI coach' : ''}</span>
          <button onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className="px-2 py-1 text-base">
            {muted ? '🔇' : '🔊'}
          </button>
        </div>

        <div key={`${idx}-${phase}`} className="ff-enter flex flex-1 flex-col items-center justify-center gap-4 py-2 text-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-volt">{ex.muscle_group}</p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">{ex.exercise_name}</h2>
            <p className="mx-auto mt-1 max-w-xs text-sm text-white/60">{ex.description}</p>
          </div>

          {phase === 'work' && <ExerciseVisualizer name={ex.exercise_name} />}

          {phase === 'work' && timed && (
            <CountdownRing key={idx} totalSeconds={ex.duration} onComplete={onTimerDone} />
          )}

          {phase === 'work' && !timed && (
            <div className="w-full space-y-4">
              <p className="text-6xl font-black text-volt">{ex.reps}<span className="text-2xl text-white/50"> reps</span></p>
              <button
                onClick={() => { endBeep(); haptics.complete(); setPhase('rpe') }}
                className="w-full rounded-full bg-volt px-12 py-4 font-bold text-ink"
              >
                Set done
              </button>
            </div>
          )}

          {phase === 'rpe' && (
            <div className="w-full space-y-5">
              <p className="text-lg font-bold">
                How hard was that? RPE <span className="text-volt">{rpe}</span>/10
              </p>
              <input
                type="range" min="1" max="10" value={rpe}
                onChange={(e) => setRpe(Number(e.target.value))}
                className="w-full accent-lime-300"
              />
              <div className="flex justify-between text-xs text-white/40"><span>Easy</span><span>Max effort</span></div>
              <button
                onClick={submitRpe}
                disabled={saving}
                className="w-full rounded-full bg-volt py-4 font-bold text-ink disabled:opacity-50"
              >
                {last ? 'Finish workout' : 'Next exercise'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
