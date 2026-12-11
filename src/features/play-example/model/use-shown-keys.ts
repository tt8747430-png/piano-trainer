import { useState } from 'react'
import type { ShownKeys } from '@/shared/ui'

export function useShownKeys(
  context: string,
  fallback: ShownKeys,
): readonly [ShownKeys, (shown: ShownKeys) => void] {
  const [played, setPlayed] = useState<ShownKeys | null>(null)
  const [shownIn, setShownIn] = useState(context)
  if (shownIn !== context) {
    setShownIn(context)
    setPlayed(null)
  }
  return [played ?? fallback, setPlayed]
}
