// Dependency-free SVG line chart of average RPE per session, drawn from IndexedDB data (works offline).
const W = 320
const H = 170
const PAD = { l: 28, r: 12, t: 12, b: 26 }

export default function RpeChart({ sessions }) {
  // sessions arrive newest-first; chart oldest -> newest
  const data = [...(sessions ?? [])].reverse().slice(-14)

  if (data.length < 2) {
    return (
      <div className="rounded-4xl bg-white p-5 text-ink">
        <h3 className="font-black">RPE trend</h3>
        <p className="mt-2 text-sm text-ink/60">Finish 2 sessions to see your exertion trend.</p>
      </div>
    )
  }

  const x = (i) => PAD.l + (i * (W - PAD.l - PAD.r)) / (data.length - 1)
  const y = (v) => PAD.t + ((10 - v) * (H - PAD.t - PAD.b)) / 9 // domain 1..10
  const pts = data.map((s, i) => [x(i), y(s.avgRpe)])
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ')
  const label = (d) => d.slice(5) // MM-DD

  return (
    <div className="rounded-4xl bg-white p-5 text-ink">
      <div className="flex items-baseline justify-between">
        <h3 className="font-black">RPE trend</h3>
        <span className="text-xs text-ink/60">Target zone 7–8</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Average RPE per session">
        {/* target band */}
        <rect x={PAD.l} y={y(8)} width={W - PAD.l - PAD.r} height={y(7) - y(8)} fill="#c8f94a" opacity="0.55" />
        {[1, 4, 7, 10].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#0f120e" strokeOpacity="0.12" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#0f120e" fillOpacity="0.7">{v}</text>
          </g>
        ))}
        <path d={line} fill="none" stroke="#0f120e" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r="4.5" fill="#c8f94a" stroke="#0f120e" strokeWidth="2" />
        ))}
        <text x={x(0)} y={H - 6} fontSize="10" fill="#0f120e" fillOpacity="0.7" textAnchor="start">{label(data[0].date)}</text>
        <text x={x(data.length - 1)} y={H - 6} fontSize="10" fill="#0f120e" fillOpacity="0.7" textAnchor="end">{label(data[data.length - 1].date)}</text>
      </svg>
    </div>
  )
}
