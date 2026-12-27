import { useTranslation } from 'react-i18next'
import { Slider, SliderLabel } from '@piano/ui/primitives/slider'

const PAN_REACH = 100
const PAN_STEP = 10

export function PanSlider({
  label,
  setting,
  value,
  onChange,
}: {
  label: string
  setting: string
  value: number
  onChange: (pan: number) => void
}) {
  const { t } = useTranslation('common')
  const side = (pan: number) =>
    pan === 0 ? t('pan.centre') : t(pan < 0 ? 'pan.left' : 'pan.right', { amount: Math.abs(pan) })
  return (
    <div data-setting={setting}>
      <Slider
        min={-PAN_REACH}
        max={PAN_REACH}
        step={PAN_STEP}
        value={value}
        onValueChange={onChange}
        className="flex min-h-10 items-center gap-3 pe-2"
      >
        <SliderLabel className="order-first w-7 shrink-0 text-footnote text-muted-foreground">
          <span aria-hidden>{t('pan.label')}</span>
          <span className="sr-only">{label}</span>
        </SliderLabel>
        <span aria-hidden className="order-1 w-10 shrink-0 text-end text-sm tabular-nums">
          {side(value)}
        </span>
      </Slider>
    </div>
  )
}
