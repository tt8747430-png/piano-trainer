import { useCallback, useEffect, useRef } from 'react'
import type { Midi } from '@piano/music'
import { useLiveVoice } from '@/shared/lib/services'

const HEARD_MS = 750

export function useHeardChord(): (keys: readonly Midi[]) => void {
  const voice = useLiveVoice()
  const letGo = useRef<(() => void) | null>(null)
  useEffect(() => () => letGo.current?.(), [])
  return useCallback(
    (keys) => {
      letGo.current?.()
      const [first] = keys
      if (first === undefined) return
      voice.down(first, keys)
      const timer = window.setTimeout(() => letGo.current?.(), HEARD_MS)
      letGo.current = () => {
        window.clearTimeout(timer)
        letGo.current = null
        voice.up(first)
      }
    },
    [voice],
  )
}
