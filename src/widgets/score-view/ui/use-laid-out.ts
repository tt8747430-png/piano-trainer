import { useMemo } from 'react'
import {
  layoutOf,
  notationLayoutOf,
  useLayoutWords,
  type LaidOut,
  type LayoutRef,
} from '@/entities/piece'

export function useLaidOut(music: LaidOut, ref: LayoutRef) {
  const words = useLayoutWords()
  return useMemo(() => {
    const resolved = layoutOf(music, ref)
    return { format: resolved.format, laidOut: notationLayoutOf(resolved, words) }
  }, [music, ref, words])
}
