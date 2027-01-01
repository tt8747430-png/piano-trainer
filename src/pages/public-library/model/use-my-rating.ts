import { useEffect, useRef, useState } from 'react'
import type { PublicLibrary, PublicRating } from '@/shared/api/public-library'
import { createInTurn } from '@/shared/lib'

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
  useEffect(() => {
    if (!signedIn) return
    let current = true
    void library.myRating(itemId).then((result) => {
      if (!current || !result.ok) return
      kept.current ??= result.value
      if (asked.current === 0) setMine(result.value)
    })
    return () => {
      current = false
    }
  }, [library, itemId, signedIn])
  return {
    mine,
    rate: (stars) => {
      const ask = ++asked.current
      setMine(stars)
      void inTurn(() => library.rate(itemId, stars)).then((result) => {
        if (result.ok) kept.current = stars
        if (asked.current !== ask) return
        if (result.ok) return onRated(result.value)
        setMine(kept.current)
        onFailed()
      })
    },
  }
}
