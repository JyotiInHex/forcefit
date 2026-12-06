const fmt = (sec) => `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, '0')}s`

export default function SessionSummary({ summary, tomorrow, onDone }) {
  const { exercises, avgRpe, durationSec, intensity } = summary

  const totalReps = exercises.reduce((a, e) => a + (e.reps || 0), 0)
  const totalHold = exercises.reduce((a, e) => a + (e.duration || 0), 0)

  // Muscle groups hit, with how many exercises and the exertion on them.
  const groups = {}
  exercises.forEach((e) => {
    const g = (e.muscle_group || 'full body').toLowerCase()
    groups[g] = groups[g] || { n: 0, rpe: 0 }
    groups[g].n += 1
    groups[g].rpe += e.rpe
  })
  const groupList = Object.entries(groups).sort((a, b) => b[1].n - a[1].n)
  const maxN = Math.max(...groupList.map(([, v]) => v.n))

  return (
    <div className="ff-enter fixed inset-0 z-20 overflow-y-auto bg-ink text-white">
      <div className="mx-auto max-w-md space-y-5 px-6 py-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-volt">Session complete</p>
          <h1 className="mt-1 text-3xl font-black">Forced and finished.</h1>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            ['Time', fmt(durationSec)],
            ['Avg RPE', avgRpe.toFixed(1)],
            ['Total reps', totalReps],
            ['Hold time', `${totalHold}s`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-3xl bg-white/10 p-4">
              <p className="text-xs text-white/60">{k}</p>
              <p className="mt-1 text-2xl font-black tabular-nums">{v}</p>
            </div>
          ))}
        </div>

        <section className="rounded-3xl bg-white/10 p-4">
          <h2 className="mb-3 text-sm font-bold">Exertion per exercise</h2>
          <ul className="space-y-2">
            {exercises.map((e, i) => (
              <li key={i} className="text-sm">
                <div className="flex justify-between">
                  <span className="truncate pr-2">{e.exercise_name}</span>
                  <span className="font-bold tabular-nums">{e.rpe}</span>
                </div>
                <div className="mt-1 h-2 rounded bg-white/15">
                  <div
                    className={`h-full rounded ${e.rpe >= 9 ? 'bg-red-400' : 'bg-volt'}`}
                    style={{ width: `${e.rpe * 10}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-white/10 p-4">
          <h2 className="mb-3 text-sm font-bold">Muscle groups worked</h2>
          <ul className="space-y-2">
            {groupList.map(([g, v]) => (
              <li key={g} className="flex items-center gap-3 text-sm">
                <span className="w-20 capitalize">{g}</span>
                <div className="h-3 flex-1 rounded bg-white/15">
                  <div className="h-full rounded bg-volt" style={{ width: `${(v.n / maxN) * 100}%` }} />
                </div>
                <span className="w-6 text-right tabular-nums text-white/70">{v.n}</span>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-center text-sm text-white/70">
          Intensity {intensity}/10 today → <span className="font-bold text-volt">{tomorrow}/10</span> tomorrow
        </p>

        <button onClick={onDone} className="w-full rounded-full bg-volt py-4 font-bold text-ink">
          Done
        </button>
      </div>
    </div>
  )
}
