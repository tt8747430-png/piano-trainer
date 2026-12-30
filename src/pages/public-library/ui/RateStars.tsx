import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Link } from '@tanstack/react-router'
import { Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RATED_MIN, type PublicRating } from '@/shared/api/public-library'
import { cn, formatDecimal, useLocale } from '@piano/ui/lib'
import { useAccount, useShownLearner } from '@/shared/lib/account'
import { usePublicLibrary } from '@/shared/lib/public-library'
import { say, Skeleton } from '@piano/ui'

const STARS = [1, 2, 3, 4, 5] as const

export function RateStars({
  itemId,
  rating,
  onRated,
}: {
  itemId: string
  rating: PublicRating | null
  onRated: (rating: PublicRating) => void
}) {
  const { t } = useTranslation('songs')
  const locale = useLocale()
  const library = usePublicLibrary()
  const { account } = useAccount()
  const [mine, setMine] = useState<number | null>(null)
  const signedIn = account !== null
  const guest = useShownLearner() === 'guest'
  useEffect(() => {
    if (!signedIn) return
    let current = true
    void library.myRating(itemId).then((result) => {
      if (current && result.ok) setMine(result.value)
    })
    return () => {
      current = false
    }
  }, [library, itemId, signedIn])
  const rate = (stars: number) => {
    const before = mine
    setMine(stars)
    void library.rate(itemId, stars).then((result) => {
      if (result.ok) return onRated(result.value)
      setMine(before)
      say(t('explore.rateFailed'))
    })
  }
  const count = rating?.count ?? 0
  const average = rating && count >= RATED_MIN ? formatDecimal(locale, rating.average) : null
  return (
    <section
      aria-label={t('explore.yourRating')}
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
    >
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
        {average ? (
          <>
            <Star aria-hidden className="size-4 fill-tint-yellow-solid text-foreground" />
            <span className="font-semibold text-foreground">{average}</span>
            <span aria-hidden>·</span>
          </>
        ) : null}
        {count > 0 ? t('explore.ratings', { count }) : t('explore.noRatings')}
      </p>
      {signedIn ? (
        <RadioGroup
          aria-label={t('explore.yourRating')}
          value={mine ?? 0}
          onValueChange={(stars) => {
            if (typeof stars === 'number' && stars !== mine) rate(stars)
          }}
          className="-mx-2.5 flex"
        >
          {STARS.map((stars) => (
            <Radio.Root
              key={stars}
              value={stars}
              aria-label={t('explore.stars', { count: stars })}
              className="grid size-11 cursor-default place-items-center rounded-control text-muted-foreground reacts focus-visible:-outline-offset-3"
            >
              <Star
                aria-hidden
                className={cn(
                  'size-6',
                  mine !== null && stars <= mine && 'fill-tint-yellow-solid text-foreground',
                )}
              />
            </Radio.Root>
          ))}
        </RadioGroup>
      ) : guest ? (
        <Link
          to="/account/sign-in"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-link underline-offset-4 hover:underline"
        >
          {t('explore.signInToRate')}
        </Link>
      ) : (
        <Skeleton className="h-11 w-50" />
      )}
    </section>
  )
}
