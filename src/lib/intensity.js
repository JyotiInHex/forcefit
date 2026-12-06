export const MIN_INTENSITY = 1
export const MAX_INTENSITY = 10

/**
 * Feedback loop: target RPE is 7-8.
 * Too easy -> push harder. Too hard -> back off. In the zone -> hold.
 */
export function nextIntensity(current, avgRpe) {
  let next = current
  if (avgRpe <= 5) next = current + 1
  else if (avgRpe >= 9) next = current - 1
  return Math.min(MAX_INTENSITY, Math.max(MIN_INTENSITY, next))
}

export function startingIntensity(level) {
  return { beginner: 3, intermediate: 5, advanced: 7 }[level] ?? 4
}
