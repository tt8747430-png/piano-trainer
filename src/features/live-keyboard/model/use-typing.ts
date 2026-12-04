import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import {
  moveTypingOctave,
  OCTAVE_DOWN,
  OCTAVE_UP,
  TYPING_START,
  typedKey,
  typingLetters,
  usePresses,
} from '@/shared/lib'
import { rangeOf, type KeyRange, type Midi } from '@/shared/lib/music'
import { inPopUp, isTyping } from '@/shared/lib/shortcuts'

const sameRange = (a: KeyRange | undefined, b: KeyRange | undefined) =>
  a?.from === b?.from && a?.to === b?.to

const NONE: ReadonlySet<Midi> = new Set()

export function useTyping({
  enabled,
  onKey,
  onKeyUp,
  inView,
}: {
  enabled: boolean
  onKey: (key: Midi) => void
  onKeyUp?: ((key: Midi) => void) | undefined
  inView: KeyRange | undefined
}): {
  letters: ReadonlyMap<Midi, string> | undefined
  inView: KeyRange | undefined
  held: ReadonlySet<Midi>
} {
  const [typingC, setTypingC] = useState(TYPING_START)
  const [typedOn, setTypedOn] = useState(false)
  const { keys: held, press, release, releaseAll } = usePresses<string>()
  const [movedOver, setMovedOver] = useState<{ readonly view: KeyRange | undefined } | null>(null)
  const playing = useRef(new Map<string, Midi>())
  const letGo = useEffectEvent((code: string) => {
    const key = playing.current.get(code)
    if (key === undefined) return
    playing.current.delete(code)
    release(code)
    onKeyUp?.(key)
  })
  const letAllGo = useEffectEvent(() => {
    for (const code of [...playing.current.keys()]) letGo(code)
    releaseAll()
  })
  const typed = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (isTyping(event.target) || inPopUp(event.target)) return
    if (event.code === OCTAVE_DOWN || event.code === OCTAVE_UP) {
      event.preventDefault()
      const by = event.code === OCTAVE_UP ? 1 : -1
      setTypingC((c) => moveTypingOctave(c, by))
      setMovedOver({ view: inView })
      setTypedOn(true)
      return
    }
    const key = typedKey(event.code, typingC)
    if (key === null) return
    event.preventDefault()
    letGo(event.code)
    playing.current.set(event.code, key)
    press(event.code, key)
    setTypedOn(true)
    onKey(key)
  })

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (event: KeyboardEvent) => typed(event)
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Meta') letAllGo()
      else letGo(event.code)
    }
    const onBlur = () => letAllGo()
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      letAllGo()
    }
  }, [enabled])

  const letters = useMemo(() => typingLetters(typingC), [typingC])
  const followsTyping = enabled && movedOver !== null && sameRange(movedOver.view, inView)
  return {
    letters: enabled && typedOn ? letters : undefined,
    inView: followsTyping ? rangeOf([...letters.keys()]) : inView,
    held: enabled ? held : NONE,
  }
}
