import { formatPercent } from '../lib/format-number'
import { useLocale } from '../lib/use-locale'
import { Slider, SliderLabel } from '../primitives/slider'

const PERCENT = { style: 'unit', unit: 'percent' } as const
const VOLUME_STEP = 5

export function VolumeSlider({
  label,
  setting,
  value,
  onChange,
  bare = false,
}: {
  label: string
  bare?: boolean
  setting: string
  value: number
  onChange: (percent: number) => void
}) {
  const locale = useLocale()
  const percent = formatPercent(locale, value)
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
        className={bare ? 'flex min-h-10 items-center gap-3 pe-2' : 'flex flex-col gap-2 pb-2.5'}
      >
        {bare ? (
          <>
            <SliderLabel className="sr-only">{label}</SliderLabel>
            <span className="order-1 w-10 shrink-0 text-end text-sm tabular-nums">{percent}</span>
          </>
        ) : (
          <div className="flex justify-between gap-3 text-base">
            <SliderLabel>{label}</SliderLabel>
            <span className="text-muted-foreground tabular-nums">{percent}</span>
          </div>
        )}
      </Slider>
    </div>
  )
}
