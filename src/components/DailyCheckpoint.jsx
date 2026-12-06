import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { msUntilMidnight, formatCountdown } from '../lib/dates'
import ShieldBar from './ShieldBar'
import { unlockAudio } from '../utils/audio'

// Gate component: renders instead of the dashboard until today's workout is logged.
export default function DailyCheckpoint({ onStart }) {
  const { streak, shield, intensity, profile } = useStore()
  const [left, setLeft] = useState(msUntilMidnight())

  useEffect(() => {
    const id = setInterval(() => setLeft(msUntilMidnight()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="flex min-h-[90vh] flex-col justify-center gap-4">
      <div className="rounded-4xl bg-ink p-7 text-white shadow-lg">
        <p className="text-xs font-bold uppercase tracking-widest text-volt">Force Mode · Locked</p>
        <h2 className="mt-2 text-2xl font-black">
          {profile?.name ? `${profile.name}'s Force Routine` : 'Daily Force Routine'}
        </h2>
        <p className="mt-6 font-mono text-5xl font-black tabular-nums">{formatCountdown(left)}</p>
        <p className="mt-1 text-sm text-white/50">until the day ends · intensity {intensity}/10</p>
        <button
          onClick={() => { unlockAudio(); onStart() }}
          className="mt-6 w-full rounded-full bg-volt py-3 font-bold text-ink hover:brightness-95"
        >
          Start Forced Session
        </button>
      </div>
      <ShieldBar shield={shield} streak={streak} />
      <p className="text-center text-xs text-ink/40">
        Everything else stays locked until today's workout is logged.
      </p>
    </div>
  )
}
