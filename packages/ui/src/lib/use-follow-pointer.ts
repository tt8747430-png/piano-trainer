import { useCallback, useEffect, useRef } from 'react'
import { followPointer } from './follow-pointer'

export function useFollowPointer(): (
  press: { readonly pointerId: number },
  onMove: (event: PointerEvent) => void,
  onEnd: (event: PointerEvent) => void,
  onLetGo?: () => void,
) => () => void {
  const followed = useRef(new Set<() => void>())
  useEffect(() => {
    const held = followed.current
    return () => {
      for (const letGo of held) letGo()
    }
  }, [])
  return useCallback((press, onMove, onEnd, onLetGo) => {
    const letGo = () => {
      if (!followed.current.delete(letGo)) return
      stop()
      onLetGo?.()
    }
    const stop = followPointer(press, onMove, (event) => {
      letGo()
      onEnd(event)
    })
    followed.current.add(letGo)
    return letGo
  }, [])
}
