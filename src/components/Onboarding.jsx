import { useState } from 'react'
import { requestNotifications } from '../lib/notifications'
import {
  ACTIVITY, DEFAULT_PROFILE, EQUIPMENT, GOALS, LEVELS, LIMITATIONS, MINUTES, TARGETS,
  isConservative, normalizeProfile,
} from '../lib/profile'

const STEPS = ['About you', 'Goals', 'Health', 'Setup']

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-sm font-semibold capitalize ${
        active ? 'border-ink bg-ink text-volt' : 'border-ink/10 bg-white text-ink/70'
      }`}
    >
      {children}
    </button>
  )
}

const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

function Field({ title, hint, children }) {
  return (
    <section className="space-y-2">
      <div>
        <h2 className="font-bold">{title}</h2>
        {hint && <p className="text-xs text-ink/50">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

// First-run onboarding, and (with `initial`) the edit-profile screen.
export default function Onboarding({ initial = null, onDone, onCancel }) {
  const editing = !!initial
  const [form, setForm] = useState({ ...DEFAULT_PROFILE, ...(initial ?? {}) })
  const [ageText, setAgeText] = useState(initial?.age ? String(initial.age) : '')
  const [step, setStep] = useState(0)
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const ageNum = ageText === '' ? null : Number(ageText)
  const ageOk = ageNum === null || (Number.isInteger(ageNum) && ageNum >= 13 && ageNum <= 100)
  const nameOk = form.name.trim().length > 0
  const canNext = step === 0 ? nameOk && ageOk : step === 3 ? form.targets.length > 0 : true
  const last = step === STEPS.length - 1

  const submit = async () => {
    if (!editing) await requestNotifications()
    onDone(normalizeProfile({ ...form, age: ageNum }))
  }

  const preview = normalizeProfile({ ...form, age: ageNum })

  return (
    <div className="space-y-6 pt-6">
      <header>
        <h1 className="text-3xl font-black tracking-tight">
          Force<span className="rounded bg-volt px-1">Fit</span> AI
        </h1>
        <p className="mt-1 text-ink/50">
          {editing ? 'Update your profile.' : 'A few quick questions so your workouts fit you.'}
        </p>
      </header>

      <div>
        <div className="flex gap-1" aria-hidden="true">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded ${i <= step ? 'bg-ink' : 'bg-ink/15'}`} />
          ))}
        </div>
        <p className="mt-2 text-xs font-bold uppercase tracking-widest text-ink/50">
          Step {step + 1} of {STEPS.length} · {STEPS[step]}
        </p>
      </div>

      <div key={step} className="ff-enter space-y-6">
        {step === 0 && (
          <>
            <Field title="What should we call you?" hint="Your name stays on this device and is never sent to the AI.">
              <input
                value={form.name}
                onChange={(e) => set({ name: e.target.value })}
                maxLength={40}
                autoComplete="given-name"
                placeholder="Your name"
                className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none focus:border-ink"
              />
            </Field>
            <Field title="Age" hint="Optional. Used to keep exercises age-appropriate (13-100).">
              <input
                value={ageText}
                onChange={(e) => setAgeText(e.target.value.replace(/\D/g, '').slice(0, 3))}
                inputMode="numeric"
                placeholder="e.g. 28"
                className="w-32 rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none focus:border-ink"
              />
              {!ageOk && <p className="text-xs text-red-600">Enter an age between 13 and 100, or leave it blank.</p>}
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field title="Main goal">
              <div className="flex flex-wrap gap-2">
                {GOALS.map((g) => (
                  <Chip key={g.id} active={form.goal === g.id} onClick={() => set({ goal: g.id })}>{g.label}</Chip>
                ))}
              </div>
            </Field>
            <Field title="Fitness level">
              <div className="flex flex-wrap gap-2">
                {LEVELS.map((l) => (
                  <Chip key={l} active={form.level === l} onClick={() => set({ level: l })}>{l}</Chip>
                ))}
              </div>
            </Field>
            <Field title="How often do you exercise now?">
              <div className="flex flex-wrap gap-2">
                {ACTIVITY.map((a) => (
                  <Chip key={a.id} active={form.activity === a.id} onClick={() => set({ activity: a.id })}>{a.label}</Chip>
                ))}
              </div>
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field title="Any injuries or sore spots?" hint="We'll avoid or swap movements that stress them. Pick all that apply.">
              <div className="flex flex-wrap gap-2">
                {LIMITATIONS.map((l) => (
                  <Chip key={l} active={form.limitations.includes(l)} onClick={() => set({ limitations: toggle(form.limitations, l) })}>{l}</Chip>
                ))}
                <Chip active={form.limitations.length === 0} onClick={() => set({ limitations: [] })}>None</Chip>
              </div>
            </Field>
            <Field title="Anything else we should know?" hint="Optional. This note is sent to the AI to tailor your workouts, so keep it non-identifying.">
              <textarea
                value={form.notes}
                onChange={(e) => set({ notes: e.target.value })}
                maxLength={200}
                rows={3}
                placeholder="e.g. small apartment, recovering from a sprain, short on time in the morning"
                className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none focus:border-ink"
              />
            </Field>
            <label className="flex items-start gap-3 rounded-2xl bg-white p-4 text-sm">
              <input
                type="checkbox"
                checked={form.doctorLimited}
                onChange={(e) => set({ doctorLimited: e.target.checked })}
                className="mt-1 h-4 w-4 accent-black"
              />
              <span>A doctor has told me to limit exercise, or I have a medical condition that affects training.</span>
            </label>
            {form.doctorLimited && (
              <p className="rounded-2xl bg-amber-100 p-3 text-xs text-ink">
                We'll keep workouts gentle, but please check with your doctor before starting. ForceFit is not medical advice.
              </p>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <Field title="Time per session">
              <div className="flex flex-wrap gap-2">
                {MINUTES.map((m) => (
                  <Chip key={m} active={form.sessionMinutes === m} onClick={() => set({ sessionMinutes: m })}>{m} min</Chip>
                ))}
              </div>
            </Field>
            <Field title="Strength bands you have">
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT.map((e) => (
                  <Chip key={e} active={form.equipment.includes(e)} onClick={() => set({ equipment: toggle(form.equipment, e) })}>{e}</Chip>
                ))}
              </div>
              <p className="text-xs text-ink/50">Select none for bodyweight only.</p>
            </Field>
            <Field title="Target areas">
              <div className="flex flex-wrap gap-2">
                {TARGETS.map((t) => (
                  <Chip key={t} active={form.targets.includes(t)} onClick={() => set({ targets: toggle(form.targets, t) })}>{t}</Chip>
                ))}
              </div>
            </Field>
            {isConservative(preview) && (
              <p className="text-xs text-ink/60">Based on your answers we'll start at a lower intensity.</p>
            )}
          </>
        )}
      </div>

      <div className="flex gap-3">
        {(step > 0 || editing) && (
          <button
            onClick={() => (step > 0 ? setStep(step - 1) : onCancel?.())}
            className="rounded-full border border-ink/15 px-6 py-4 font-bold"
          >
            {step > 0 ? 'Back' : 'Cancel'}
          </button>
        )}
        <button
          disabled={!canNext}
          onClick={() => (last ? submit() : setStep(step + 1))}
          className="flex-1 rounded-full bg-ink py-4 font-bold text-volt disabled:opacity-40"
        >
          {last ? (editing ? 'Save profile' : 'Commit to the Force') : 'Next'}
        </button>
      </div>
    </div>
  )
}
