import { useTranslation } from 'react-i18next'
import type { JamBar, JamChord, JamSetup } from '@/features/jam'
import { useKeyName } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { degreeNumeral, jamNumeral, jamSymbol } from '../model/jam-names'

const BEATS = [1, 2, 3, 4] as const

const LONG_LINE = 10

const lineClass = (line: string) =>
  cn(
    'font-display text-5xl/[1.05] large-text:text-[8.5vw]/[1.05] font-bold whitespace-nowrap lg:text-[4rem]/[1.05]',
    line.length > LONG_LINE && 'max-sm:text-[min(3rem,8vw)]/[1.05]',
  )

export function JamCard({
  setup,
  prompt,
  last,
  first,
  beat,
}: {
  setup: JamSetup
  prompt: JamChord | null
  last: JamBar | null
  first: boolean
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
      className="flex h-58 large-text:h-auto large-text:min-h-58 flex-col items-center justify-center gap-2 rounded-keys bg-card px-4 py-6 text-center ring-1 ring-border landscape-phone:h-35 low-phone:h-28 landscape-phone:gap-1 low-phone:gap-0.5 landscape-phone:py-2 low-phone:py-1 lg:h-75 short-window:h-44 short-window:gap-1 short-window:py-3"
    >
      <span className="text-subhead font-semibold text-muted-foreground">
        {first ? t('jam.ready') : t('jam.next')}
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
          <span className="font-display text-[4rem]/[1.05] landscape-phone:text-5xl/[1.05] low-phone:text-4xl/[1.05] large-text:text-[17vw]/[1.05] font-bold whitespace-nowrap lg:text-[6rem]/[1.05] short-window:text-[4rem]/[1.05]">
            {jamSymbol(prompt)}
          </span>
          <span className="font-display text-2xl/[1.05] low-phone:text-xl/[1.05] font-semibold text-muted-foreground lg:text-3xl/[1.05]">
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
        className={cn('mt-2 low-phone:mt-1 flex gap-3', ready && 'invisible')}
      >
        {BEATS.map((each) => (
          <span
            key={each}
            aria-hidden
            className={cn('size-3 rounded-pill', each <= beat ? 'bg-foreground' : 'bg-border')}
          />
        ))}
      </span>
    </section>
  )
}
