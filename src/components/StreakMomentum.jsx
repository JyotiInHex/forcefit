import { toDateKey } from '../lib/dates'

// Colour escalates with consistency: grey -> amber -> lime -> hot.
function tier(streak) {
  if (streak >= 14) return { name: 'Unstoppable', bg: 'bg-volt', text: 'text-ink', dot: 'bg-ink' }
  if (streak >= 7) return { name: 'On fire', bg: 'bg-ink', text: 'text-volt', dot: 'bg-volt' }
  if (streak >= 3) return { name: 'Building', bg: 'bg-amber-400', text: 'text-ink', dot: 'bg-ink' }
  return { name: 'Get moving', bg: 'bg-white', text: 'text-ink', dot: 'bg-ink' }
}

export default function StreakMomentum({ streak, sessions }) {
  const t = tier(streak)
  const done = new Set((sessions ?? []).map((s) => s.date))
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return { key: toDateKey(d), letter: 'SMTWTFS'[d.getDay()] }
  })

  return (
    <div className={`rounded-4xl p-6 ${t.bg} ${t.text}`}>
      <p className="text-xs font-bold uppercase tracking-widest opacity-70">{t.name}</p>
      <p className="mt-1 text-5xl font-black tabular-nums">
        🔥 {streak}<span className="ml-1 text-lg font-bold opacity-70">day streak</span>
      </p>
      <div className="mt-5 flex justify-between">
        {days.map((d, i) => (
          <div key={d.key} className="flex flex-col items-center gap-1">
            <div
              className={`h-7 w-7 rounded-full border-2 border-current ${done.has(d.key) ? t.dot : 'opacity-30'}`}
              aria-label={`${d.key} ${done.has(d.key) ? 'done' : 'not done'}`}
            />
            <span className={`text-[10px] font-bold ${i === 6 ? '' : 'opacity-70'}`}>{d.letter}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
