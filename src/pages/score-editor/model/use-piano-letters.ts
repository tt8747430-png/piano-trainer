import { useCallback, useEffect, useRef } from 'react'
import { moveTypingOctave, OCTAVE_DOWN, OCTAVE_UP, TYPING_START, typedKey } from '@/shared/lib'
import type { Midi } from '@/shared/lib/music'
import { useLiveVoice } from '@/shared/lib/services'

export interface PianoLetters {
  readonly typed: (event: KeyboardEvent) => boolean
  readonly keysType: () => () => void
}

export function usePianoLetters(on: boolean, play: (key: Midi) => void): PianoLetters {
  const voice = useLiveVoice()
  const typingC = useRef(TYPING_START)
  const playing = useRef(new Map<string, Midi>())
  const keysTyping = useRef(0)
  const letGo = useCallback(
    (code: string) => {
      const key = playing.current.get(code)
      if (key === undefined) return
      playing.current.delete(code)
      voice.up(key)
    },
    [voice],
  )
  useEffect(() => {
    const held = playing.current
    const onKeyUp = (event: KeyboardEvent) => letGo(event.code)
    const onBlur = () => {
      for (const code of [...held.keys()]) letGo(code)
    }
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      onBlur()
    }
  }, [letGo])
  const typed = (event: KeyboardEvent): boolean => {
    if (!on || keysTyping.current > 0) return false
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return false
    if (event.code === OCTAVE_DOWN || event.code === OCTAVE_UP) {
      event.preventDefault()
      if (!event.repeat)
        typingC.current = moveTypingOctave(typingC.current, event.code === OCTAVE_UP ? 1 : -1)
      return true
    }
    const key = typedKey(event.code, typingC.current)
    if (key === null) return false
    event.preventDefault()
    if (event.repeat) return true
    letGo(event.code)
    playing.current.set(event.code, key)
    voice.down(key, [key])
    play(key)
    return true
  }
  const keysType = useCallback(() => {
    keysTyping.current += 1
    return () => {
      keysTyping.current -= 1
    }
  }, [])
  return { typed, keysType }
}
