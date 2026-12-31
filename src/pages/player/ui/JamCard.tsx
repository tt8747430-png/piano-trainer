import { useTranslation } from 'react-i18next'
import type { JamBar, JamChord, JamSetup } from '@/features/jam'
import { cn, useKeyName } from '@piano/ui/lib'
import { degreeNumeral, jamNumeral, jamSymbol } from '../model/jam-names'

const BEATS = [1, 2, 3, 4] as const

const LONG_LINE = 10

const lineClass = (line: string) =>
  cn(
    'text-5xl low-phone:text-4xl large-text:text-[8.5vw]/tight font-semibold whitespace-nowrap lg:text-[4rem]/none',
    line.length > LONG_LINE && 'max-sm:text-[min(3rem,8vw)]/none',
  )

export function JamCard({
  setup,
  prompt,
  last,
  beat,
}: {
  setup: JamSetup
  prompt: JamChord | null
  last: JamBar | null
  beat: number
}) {
  const { t } = useTranslation('player')
  const keyName = useKeyName()
  const ready = beat === 0
  const played = last?.played ?? null
  return (
    <section
      aria-label={t('jam.nextChord')}
      aria-live="polite"
      className="flex h-58 large-text:h-auto large-text:min-h-58 flex-col items-center justify-center gap-2 card px-4 py-6 text-center landscape-phone:h-30 low-phone:h-26 landscape-phone:gap-0 landscape-phone:py-0.5 lg:h-75 short-window:h-44 short-window:gap-1 short-window:py-3"
    >
      <span className="text-sm font-semibold text-muted-foreground">
        {ready ? t('jam.ready') : t('jam.when')}
      </span>
      {ready ? (
        <>
          <span className={lineClass(keyName(setup.key))}>{keyName(setup.key)}</span>
          <span className="text-lg text-muted-foreground">
            {t('jam.chordCount', { count: setup.length })}
          </span>
        </>
      ) : prompt ? (
        <>
          <span className="text-[4rem]/none landscape-phone:text-5xl low-phone:text-4xl large-text:text-[17vw]/tight font-semibold whitespace-nowrap lg:text-[6rem]/tight short-window:text-[4rem]/none">
            {jamSymbol(prompt)}
          </span>
          <span className="text-2xl low-phone:text-xl/tight font-semibold text-muted-foreground lg:text-3xl">
            {jamNumeral(prompt, setup.key)}
          </span>
        </>
      ) : (
        <>
          <span className={lineClass(t('jam.any'))}>{t('jam.any')}</span>
          <span className="text-lg text-muted-foreground">
            {played
              ? t('jam.notAgain', { numeral: degreeNumeral(played.degree, setup.key) })
              : t('jam.inKey', { key: keyName(setup.key) })}
          </span>
        </>
      )}
      <span
        role="img"
        aria-label={t('jam.beat', { beat })}
        className={cn('mt-2 landscape-phone:mt-1 flex gap-3', ready && 'invisible')}
      >
        {BEATS.map((each) => (
          <span
            key={each}
            aria-hidden
            className={cn('size-3 rounded-full', each <= beat ? 'bg-foreground' : 'bg-border')}
          />
        ))}
      </span>
    </section>
  )
}
