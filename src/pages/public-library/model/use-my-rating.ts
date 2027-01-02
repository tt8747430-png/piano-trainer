import { useEffect, useRef, useState } from 'react'
import type { PublicLibrary, PublicRating } from '@/shared/api/public-library'
import { createInTurn, useBackOnline } from '@/shared/lib'

interface MyRating {
  readonly mine: number | null
  rate(stars: number): void
}

export function useMyRating(
  library: Pick<PublicLibrary, 'myRating' | 'rate'>,
  {
    itemId,
    signedIn,
    onRated,
    onFailed,
  }: {
    itemId: string
    signedIn: boolean
    onRated: (rating: PublicRating) => void
    onFailed: () => void
  },
): MyRating {
  const [mine, setMine] = useState<number | null>(null)
  const kept = useRef<number | null>(null)
  const asked = useRef(0)
  const [inTurn] = useState(createInTurn)
  const [missed, setMissed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useBackOnline(missed, () => {
    setMissed(false)
    setAttempt((count) => count + 1)
  })
  useEffect(() => {
    if (!signedIn) return
    let current = true
    void library.myRating(itemId).then((result) => {
      if (!current) return
      if (!result.ok) return setMissed(true)
      kept.current ??= result.value
      if (asked.current === 0) setMine(kept.current)
    })
    return () => {
      current = false
    }
  }, [library, itemId, signedIn, attempt])
  return {
    mine,
    rate: (stars) => {
      const ask = ++asked.current
      setMine(stars)
      void inTurn(() => library.rate(itemId, stars)).then((result) => {
        if (result.ok) {
          kept.current = stars
          return onRated(result.value)
        }
        if (asked.current !== ask) return
        asked.current = 0
        setMine(kept.current)
        onFailed()
      })
    },
  }
}
