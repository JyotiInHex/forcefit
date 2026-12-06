import { useState } from 'react'
import { useInstall } from '../hooks/useInstall'

export default function InstallBanner() {
  const { canPrompt, showIosHelp, promptInstall } = useInstall()
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem('ff-install-dismissed') === '1' } catch { return false }
  })

  if (dismissed || (!canPrompt && !showIosHelp)) return null

  const dismiss = () => {
    setDismissed(true)
    try { sessionStorage.setItem('ff-install-dismissed', '1') } catch { /* ignore */ }
  }

  return (
    <div className="mb-4 flex items-center gap-3 rounded-3xl bg-ink p-4 text-white">
      <div className="flex-1 text-sm">
        <p className="font-bold text-volt">Install ForceFit</p>
        {canPrompt ? (
          <p className="text-white/60">Add it to your home screen. Works offline, opens full screen.</p>
        ) : (
          <p className="text-white/60">
            Tap <span className="font-semibold text-white">Share</span>, then{' '}
            <span className="font-semibold text-white">Add to Home Screen</span>.
          </p>
        )}
      </div>
      {canPrompt && (
        <button onClick={promptInstall} className="rounded-full bg-volt px-4 py-2 text-sm font-bold text-ink">
          Install
        </button>
      )}
      <button onClick={dismiss} aria-label="Dismiss" className="px-1 text-white/40">✕</button>
    </div>
  )
}
