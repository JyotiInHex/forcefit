// User profile model. Stored locally only (Zustand persist -> localStorage).

export const GOALS = [
  { id: 'lose fat', label: 'Lose fat' },
  { id: 'build strength', label: 'Build strength' },
  { id: 'build muscle', label: 'Build muscle' },
  { id: 'improve endurance', label: 'Endurance' },
  { id: 'mobility and posture', label: 'Mobility & posture' },
  { id: 'general fitness', label: 'General fitness' },
]

export const ACTIVITY = [
  { id: 'rarely', label: 'Rarely or never' },
  { id: '1-2 times a week', label: '1-2 / week' },
  { id: '3-4 times a week', label: '3-4 / week' },
  { id: '5+ times a week', label: '5+ / week' },
]

export const LIMITATIONS = ['knees', 'lower back', 'shoulders', 'wrists']
export const LEVELS = ['beginner', 'intermediate', 'advanced']
export const EQUIPMENT = ['light bands', 'medium bands', 'heavy bands', 'door anchor']
export const TARGETS = ['legs', 'glutes', 'chest', 'back', 'shoulders', 'core']
export const MINUTES = [10, 15, 20, 30]

export const DEFAULT_PROFILE = {
  name: '',
  age: null,
  goal: 'general fitness',
  level: 'beginner',
  activity: 'rarely',
  sessionMinutes: 15,
  limitations: [],
  notes: '',
  doctorLimited: false,
  equipment: ['medium bands'],
  targets: ['legs', 'core'],
}

// Free text ends up inside an AI prompt: flatten it and strip prompt-structure characters.
export function sanitizeText(s, max = 200) {
  return String(s ?? '').replace(/[\r\n\t]+/g, ' ').replace(/[{}<>`"]/g, '').trim().slice(0, max)
}

// Fills gaps so profiles saved by older versions of the app keep working.
export function normalizeProfile(p = {}) {
  const age = Number(p.age)
  return {
    ...DEFAULT_PROFILE,
    ...p,
    name: sanitizeText(p.name, 40),
    age: Number.isFinite(age) && age >= 10 && age <= 100 ? Math.round(age) : null,
    notes: sanitizeText(p.notes, 200),
    sessionMinutes: MINUTES.includes(Number(p.sessionMinutes)) ? Number(p.sessionMinutes) : 15,
    limitations: Array.isArray(p.limitations) ? p.limitations.filter((l) => LIMITATIONS.includes(l)) : [],
    equipment: Array.isArray(p.equipment) ? p.equipment : DEFAULT_PROFILE.equipment,
    targets: Array.isArray(p.targets) && p.targets.length ? p.targets : DEFAULT_PROFILE.targets,
    doctorLimited: !!p.doctorLimited,
  }
}

export function exerciseCount(minutes) {
  return Math.min(12, Math.max(4, Math.round(minutes / 2.5)))
}

export const isMinor = (p) => p.age !== null && p.age < 18
export const isConservative = (p) => p.doctorLimited || isMinor(p) || (p.age !== null && p.age >= 60)

export function initialIntensity(p) {
  const base = { beginner: 3, intermediate: 5, advanced: 7 }[p.level] ?? 4
  return Math.max(1, base - (isConservative(p) ? 1 : 0))
}

// Movements to avoid per limitation. Applied to AI output as a second line of defence,
// and to the offline fallback pool.
const AVOID = {
  knees: /jump|lunge|plyo|burpee|squat jump|box|step-up|pistol|wall sit/i,
  'lower back': /deadlift|good morning|superman|russian twist|v-up|sit-up|crunch|bird|windmill/i,
  shoulders: /overhead|press|push-up|pushup|dip|handstand|pike|plank to|bear crawl/i,
  wrists: /push-up|pushup|plank|mountain|burpee|bear crawl|handstand|crab/i,
}

export function isAllowed(exerciseName, limitations = []) {
  return !limitations.some((l) => AVOID[l]?.test(exerciseName))
}

export const GOAL_GUIDANCE = {
  'lose fat': 'higher reps (15-20) or longer timed intervals, minimal rest, full-body compound moves to keep the heart rate up',
  'build strength': 'lower reps (6-10) with slow controlled tempo, harder variations and maximum band tension',
  'build muscle': 'moderate reps (8-15), slow lowering phase, emphasis on time under tension and the focus muscles',
  'improve endurance': 'longer timed intervals (40-60 s), continuous flow with little rest',
  'mobility and posture': 'controlled full-range movements, isometric holds, upper-back and hip work, no fatigue-driven reps',
  'general fitness': 'a balanced mix of push, pull, legs and core at moderate volume',
}
