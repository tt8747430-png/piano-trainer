import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'

const STEPS = [-10, -1, 1, 10] as const

export function TempoStepper({
  bpm,
  mark,
  size = 'large',
  onStep,
}: {
  bpm: number
  mark?: string | undefined
  size?: 'large' | 'small'
  onStep: (step: number) => void
}) {
  const { t } = useTranslation('practice')
  const step = (by: number) => {
    const name = by < 0 ? t('metronome.slower', { step: -by }) : t('metronome.faster', { step: by })
    return (
      <button
        key={by}
        type="button"
        aria-label={name}
        title={name}
        onClick={() => onStep(by)}
        className="h-11 w-13 min-w-9 large-text:w-auto large-text:flex-1 shrink rounded-control bg-muted text-subhead font-semibold tabular-nums transition-colors hover:bg-muted-foreground/15"
      >
        {by < 0 ? `−${-by}` : `+${by}`}
      </button>
    )
  }
  return (
    <div className="flex w-full flex-col items-center gap-0.5">
      <p aria-hidden className="text-subhead/[normal] text-muted-foreground">
        {mark ? `${mark} · ${t('metronome.bpm')}` : t('metronome.bpm')}
      </p>
      <div className="flex w-full items-center justify-between gap-1.5 narrow-phone:gap-1 large-text:flex-wrap min-[25rem]:gap-2">
        {STEPS.slice(0, 2).map(step)}
        <p
          className={cn(
            'min-w-[1.75em] narrow-phone:min-w-0 large-text:order-first large-text:basis-full shrink-0 text-center font-bold tracking-figures tabular-nums',
            size === 'large'
              ? 'text-[4.5rem]/natural narrow-phone:text-[3.75rem]/natural lg:text-[7.5rem]/natural'
              : 'text-[2.5rem]/natural',
          )}
        >
          <span className="sr-only">{t('metronome.tempo', { bpm })}</span>
          <span aria-hidden>{bpm}</span>
        </p>
        {STEPS.slice(2).map(step)}
      </div>
    </div>
  )
}
