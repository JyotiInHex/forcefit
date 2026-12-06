import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { toDateKey, daysBetween } from './lib/dates'
import { nextIntensity } from './lib/intensity'
import { initialIntensity, normalizeProfile } from './lib/profile'

const SHIELD_MAX = 100
const SHIELD_DECAY_PER_MISSED_DAY = 34 // three misses wipe the shield
const SHIELD_RESTORE_ON_WORKOUT = 25

export const useStore = create(
  persist(
    (set, get) => ({
      profile: null, // { level, equipment, targets[] }
      streak: 0,
      shield: SHIELD_MAX,
      intensity: 4,
      lastCompletedDate: null,
      lastCheckedDate: null,
      todayWorkout: null, // { date, exercises } cached so a refresh doesn't regenerate

      completeOnboarding: (input) => {
        const profile = normalizeProfile(input)
        set({
          profile,
          intensity: initialIntensity(profile),
          shield: SHIELD_MAX,
          lastCheckedDate: toDateKey(),
        })
      },

      // Edit-profile: keep streak and earned intensity, drop today's cached circuit so it regenerates.
      updateProfile: (input) => set({ profile: normalizeProfile(input), todayWorkout: null }),

      // Call once per app open. Degrades the Streak Shield for each missed day.
      applyDailyDecay: () => {
        const { lastCompletedDate, lastCheckedDate, shield, streak, profile } = get()
        const today = toDateKey()
        if (!profile || lastCheckedDate === today) return
        // Days strictly between the last check and today are all misses; the last
        // checked day itself is a miss too unless a workout was logged on it.
        const checked = lastCheckedDate ?? today
        const gap = Math.max(0, daysBetween(checked, today) - 1)
        const checkedDayMissed = lastCompletedDate === checked ? 0 : 1
        const newMisses = daysBetween(checked, today) > 0 ? gap + checkedDayMissed : 0
        if (newMisses > 0) {
          const nextShield = Math.max(0, shield - newMisses * SHIELD_DECAY_PER_MISSED_DAY)
          set({
            shield: nextShield,
            streak: nextShield === 0 ? 0 : streak,
            lastCheckedDate: today,
          })
        } else {
          set({ lastCheckedDate: today })
        }
      },

      setTodayWorkout: (exercises) => set({ todayWorkout: { date: toDateKey(), exercises } }),

      // Record a finished session and run the RPE feedback loop.
      logWorkout: (avgRpe) => {
        const { streak, shield, intensity } = get()
        const today = toDateKey()
        set({
          streak: streak + 1,
          shield: Math.min(SHIELD_MAX, shield + SHIELD_RESTORE_ON_WORKOUT),
          intensity: nextIntensity(intensity, avgRpe),
          lastCompletedDate: today,
          lastCheckedDate: today,
          todayWorkout: null,
        })
      },

      reset: () =>
        set({
          profile: null, streak: 0, shield: SHIELD_MAX, intensity: 4,
          lastCompletedDate: null, lastCheckedDate: null, todayWorkout: null,
        }),
    }),
    {
      name: 'forcefit-store',
      version: 2,
      // v1 profiles only had level/equipment/targets: fill in the new fields.
      migrate: (state) => ({ ...state, profile: state.profile ? normalizeProfile(state.profile) : null }),
    }
  )
)

export const isDoneToday = (s) => s.lastCompletedDate === toDateKey()
