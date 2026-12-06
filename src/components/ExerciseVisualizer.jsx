import { memo, useEffect, useMemo, useState } from 'react'
import { MOVES, resolveMove, segmentsFor } from '../lib/poses'

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const on = (e) => setReduced(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

const SPLINE = { calcMode: 'spline', keyTimes: '0;0.5;1', keySplines: '.4 0 .6 1;.4 0 .6 1' }

function ExerciseVisualizer({ name }) {
  const key = resolveMove(name)
  const move = MOVES[key]
  const reduced = useReducedMotion()

  const { segA, segB } = useMemo(
    () => ({ segA: segmentsFor(move.a), segB: segmentsFor(move.b) }),
    [move]
  )

  if (reduced) {
    // Static pose from the precached sprite.
    return (
      <svg viewBox="0 0 100 100" className="h-36 w-36 text-volt" role="img" aria-label={move.label}>
        <use href={`/assets/moves.svg#${key}`} />
      </svg>
    )
  }

  const anim = (attr, from, to) => (
    <animate attributeName={attr} values={`${from};${to};${from}`} dur={`${move.dur}s`} repeatCount="indefinite" {...SPLINE} />
  )

  return (
    <svg viewBox="0 0 100 100" className="h-36 w-36 text-volt" role="img" aria-label={`${move.label} form guide`}>
      <line x1="2" y1="93" x2="98" y2="93" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none">
        {segA.map((s, i) => {
          const t = segB[i]
          return (
            <line key={s.key} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}>
              {anim('x1', s.x1, t.x1)}{anim('y1', s.y1, t.y1)}
              {anim('x2', s.x2, t.x2)}{anim('y2', s.y2, t.y2)}
            </line>
          )
        })}
        <circle cx={move.a.head[0]} cy={move.a.head[1]} r="6.5">
          {anim('cx', move.a.head[0], move.b.head[0])}
          {anim('cy', move.a.head[1], move.b.head[1])}
        </circle>
      </g>
    </svg>
  )
}

export default memo(ExerciseVisualizer)
