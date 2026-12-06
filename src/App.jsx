import { useEffect, useState } from 'react'
import { useStore, isDoneToday } from './store'
import Onboarding from './components/Onboarding'
import DailyCheckpoint from './components/DailyCheckpoint'
import WorkoutSession from './components/WorkoutSession'
import Dashboard from './components/Dashboard'
import { maybeNotify } from './lib/notifications'
import InstallBanner from './components/InstallBanner'

export default function App() {
  const profile = useStore((s) => s.profile)
  const doneToday = useStore(isDoneToday)
  const applyDailyDecay = useStore((s) => s.applyDailyDecay)
  const completeOnboarding = useStore((s) => s.completeOnboarding)
  const updateProfile = useStore((s) => s.updateProfile)
  const [inSession, setInSession] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    applyDailyDecay()
  }, [applyDailyDecay])

  useEffect(() => {
    if (profile && !doneToday) maybeNotify()
  }, [profile, doneToday])

  return (
    <main className="mx-auto min-h-screen max-w-md bg-paper p-4 text-ink">
      {!inSession && !editing && <InstallBanner />}
      {!profile ? (
        <Onboarding onDone={completeOnboarding} />
      ) : editing ? (
        <Onboarding
          initial={profile}
          onDone={(p) => { updateProfile(p); setEditing(false) }}
          onCancel={() => setEditing(false)}
        />
      ) : inSession ? (
        <WorkoutSession onExit={() => setInSession(false)} />
      ) : !doneToday ? (
        // The lock: nothing else is reachable until today's workout is logged.
        <DailyCheckpoint onStart={() => setInSession(true)} />
      ) : (
        <Dashboard onEditProfile={() => setEditing(true)} />
      )}
    </main>
  )
}
