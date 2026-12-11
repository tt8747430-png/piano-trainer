import { Volume1, Volume2 } from 'lucide-react'
import { formatPercent, useLocale } from '@/shared/i18n'
import { Slider, SliderLabel } from './primitives/slider'

const PERCENT = { style: 'unit', unit: 'percent' } as const
const VOLUME_STEP = 5

export function VolumeSlider({
  label,
  setting,
  value,
  onChange,
  speakers = false,
  bare = false,
}: {
  label: string
  speakers?: boolean
  bare?: boolean
  setting: string
  value: number
  onChange: (percent: number) => void
}) {
  const locale = useLocale()
  if (bare)
    return (
      <div data-setting={setting}>
        <Slider
          min={0}
          max={100}
          step={VOLUME_STEP}
          value={value}
          onValueChange={onChange}
          format={PERCENT}
          locale={locale}
          className="flex min-h-10 items-center gap-3 pe-2"
        >
          <SliderLabel className="sr-only">{label}</SliderLabel>
          <span className="order-1 w-10 shrink-0 text-end text-sm tabular-nums">
            {formatPercent(locale, value)}
          </span>
        </Slider>
      </div>
    )
  if (speakers)
    return (
      <div data-setting={setting}>
        <Slider
          min={0}
          max={100}
          step={VOLUME_STEP}
          value={value}
          onValueChange={onChange}
          format={PERCENT}
          locale={locale}
          className="flex min-h-11 items-center gap-3"
        >
          <SliderLabel className="sr-only">{label}</SliderLabel>
          <Volume1 aria-hidden className="order-first size-4.5 shrink-0 text-muted-foreground" />
          <Volume2 aria-hidden className="order-1 size-4.5 shrink-0 text-muted-foreground" />
          <span className="order-2 w-10 shrink-0 text-end text-sm tabular-nums">
            {formatPercent(locale, value)}
          </span>
        </Slider>
      </div>
    )
  return (
    <div data-setting={setting}>
      <Slider
        min={0}
        max={100}
        step={VOLUME_STEP}
        value={value}
        onValueChange={onChange}
        format={PERCENT}
        locale={locale}
        className="flex flex-col gap-2 pb-2.5"
      >
        <div className="flex justify-between gap-3 text-base">
          <SliderLabel>{label}</SliderLabel>
          <span className="text-muted-foreground tabular-nums">{formatPercent(locale, value)}</span>
        </div>
      </Slider>
    </div>
  )
}
