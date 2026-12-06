import { useCallback, useState } from 'react'
import { isMuted, setMuted, tick, endBeep, startBeep, gong, haptics, unlockAudio } from '../utils/audio'

export function useAudio() {
  const [muted, setMutedState] = useState(isMuted())
  const toggleMute = useCallback(() => {
    setMuted(!isMuted())
    setMutedState(isMuted())
  }, [])
  return { muted, toggleMute, tick, endBeep, startBeep, gong, haptics, unlockAudio }
}
