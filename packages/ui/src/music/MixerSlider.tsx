import { useTranslation } from 'react-i18next'
import { formatPercent } from '../lib/format-number'
import { useLocale } from '../lib/use-locale'
import { Slider, SliderLabel } from '../primitives/slider'

const PERCENT = { style: 'unit', unit: 'percent' } as const

const KINDS = {
  volume: { min: 0, max: 100, step: 5, format: PERCENT },
  pan: { min: -100, max: 100, step: 10 },
} as const

type MixerKind = keyof typeof KINDS

function useSaid(kind: MixerKind, value: number): string {
  const { t } = useTranslation('common')
  const locale = useLocale()
  if (kind === 'volume') return formatPercent(locale, value)
  if (value === 0) return t('pan.centre')
  return t(value < 0 ? 'pan.left' : 'pan.right', { amount: Math.abs(value) })
}

export function MixerSlider({
  kind,
  label,
  setting,
  value,
  onChange,
  look = 'stacked',
}: {
  kind: MixerKind
  label: string
  setting: string
  value: number
  onChange: (value: number) => void
  look?: 'row' | 'stacked'
}) {
  const { t } = useTranslation('common')
  const locale = useLocale()
  const said = useSaid(kind, value)
  const row = look === 'row'
  return (
    <div data-setting={setting}>
      <Slider
        {...KINDS[kind]}
        value={value}
        onValueChange={onChange}
        locale={locale}
        className={row ? 'flex min-h-10 items-center gap-3 pe-2' : 'flex flex-col gap-2 pb-2.5'}
      >
        {row ? (
          <>
            {kind === 'pan' ? (
              <SliderLabel className="order-first w-7 shrink-0 text-footnote text-muted-foreground">
                <span aria-hidden>{t('pan.label')}</span>
                <span className="sr-only">{label}</span>
              </SliderLabel>
            ) : (
              <SliderLabel className="sr-only">{label}</SliderLabel>
            )}
            <span aria-hidden className="order-1 w-10 shrink-0 text-end text-sm tabular-nums">
              {said}
            </span>
          </>
        ) : (
          <div className="flex justify-between gap-3 text-base">
            <SliderLabel>{label}</SliderLabel>
            <span aria-hidden className="text-muted-foreground tabular-nums">
              {said}
            </span>
          </div>
        )}
      </Slider>
    </div>
  )
}
