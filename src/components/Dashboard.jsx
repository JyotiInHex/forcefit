import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { useStore } from '../store'
import ShieldBar from './ShieldBar'
import StreakMomentum from './StreakMomentum'
import RpeChart from './RpeChart'

function Tile({ label, value, accent }) {
  return (
    <div className={`rounded-4xl p-5 ${accent ? 'bg-volt text-ink' : 'bg-white text-ink'}`}>
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-6 text-3xl font-black">{value}</p>
    </div>
  )
}

export default function Dashboard({ onEditProfile }) {
  const { streak, shield, intensity, reset, profile } = useStore()
  const sessions = useLiveQuery(() => db.sessions.orderBy('date').reverse().limit(14).toArray(), [])
  const last = sessions?.[0]

  return (
    <div className="space-y-4 pt-6">
      <header className="rounded-4xl bg-ink p-7 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-volt">Unlocked</p>
        <h1 className="mt-2 text-3xl font-black">
          {profile?.name ? `Done for today, ${profile.name}.` : 'Done for today.'}
        </h1>
        <p className="mt-1 text-sm text-white/60 capitalize">
          Goal: {profile?.goal} · {profile?.sessionMinutes} min sessions
        </p>
        <p className="mt-1 text-white/50">Tomorrow's intensity: {intensity}/10</p>
      </header>

      <StreakMomentum streak={streak} sessions={sessions} />
      <RpeChart sessions={sessions} />

      <div className="grid grid-cols-2 gap-3">
        <Tile label="Intensity" value={`${intensity}/10`} accent />
        <Tile label="Last RPE" value={last ? last.avgRpe.toFixed(1) : '–'} />
        <Tile label="Sessions" value={sessions?.length ?? 0} />
        <Tile label="Shield" value={`${shield}%`} />
      </div>

      <ShieldBar shield={shield} streak={streak} dark />

      <section>
        <h2 className="mb-2 mt-4 text-lg font-black text-ink">History</h2>
        {!sessions?.length && <p className="text-sm text-ink/50">No sessions yet.</p>}
        <ul className="space-y-2">
          {sessions?.slice(0, 10).map((s) => (
            <li key={s.id} className="rounded-3xl bg-white p-4 text-sm text-ink">
              <div className="flex justify-between">
                <span className="font-bold">{s.date}</span>
                <span className="text-ink/50">RPE {s.avgRpe.toFixed(1)} · L{s.intensity}</span>
              </div>
              <p className="mt-1 text-ink/50">{s.exercises.map((e) => e.exercise_name).join(' · ')}</p>
            </li>
          ))}
        </ul>
      </section>

      <button onClick={onEditProfile} className="mr-4 text-xs text-ink/60 underline">
        Edit profile
      </button>
      <button
        onClick={() => confirm('Erase profile and streak on this device?') && reset()}
        className="text-xs text-ink/40 underline"
      >
        Reset app
      </button>
    </div>
  )
}
