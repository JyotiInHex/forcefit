export default function ShieldBar({ shield, streak, dark = false }) {
  const color = shield > 60 ? 'bg-volt' : shield > 30 ? 'bg-amber-400' : 'bg-red-500'
  return (
    <div className={`rounded-4xl p-5 ${dark ? 'bg-ink text-white' : 'bg-white text-ink'}`}>
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-bold">🔥 {streak}-day streak</span>
        <span className={dark ? 'text-white/50' : 'text-ink/50'}>Shield {shield}%</span>
      </div>
      <div className={`h-2 overflow-hidden rounded ${dark ? 'bg-white/15' : 'bg-ink/10'}`}>
        <div className={`h-full ${color} transition-all`} style={{ width: `${shield}%` }} />
      </div>
    </div>
  )
}
