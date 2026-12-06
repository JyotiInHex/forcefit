import Dexie from 'dexie'

// Offline workout history. Each row is one completed WorkoutSession.
export const db = new Dexie('forcefit')

db.version(1).stores({
  sessions: '++id, date', // date = 'YYYY-MM-DD' (local)
})

/**
 * WorkoutSession shape:
 * {
 *   id, date, intensity, avgRpe, durationSec,
 *   exercises: [{ exercise_name, duration, reps, description, muscle_group, rpe }]
 * }
 */
export async function saveSession(session) {
  return db.sessions.add(session)
}

export async function recentSessions(limit = 5) {
  return db.sessions.orderBy('date').reverse().limit(limit).toArray()
}
