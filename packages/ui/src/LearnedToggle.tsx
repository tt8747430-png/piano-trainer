import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Toggle } from './primitives/toggle'

const CHECK =
  'grid size-5 place-items-center rounded-full border border-current group-aria-pressed/toggle:border-transparent group-aria-pressed/toggle:bg-success group-aria-pressed/toggle:text-success-foreground'

const LOOKS = {
  plain: 'gap-2 text-muted-foreground',
  bar: 'h-11 gap-2 rounded-control border border-border bg-card px-4 text-subhead font-semibold text-foreground large-text:text-[4.5vw] hover:bg-muted max-lg:in-screen-bar:border-transparent max-lg:in-screen-bar:bg-transparent aria-pressed:border-transparent aria-pressed:bg-success-soft! aria-pressed:text-success-text!',
} as const

export function LearnedToggle({
  learned,
  onToggle,
  look = 'plain',
  className,
}: {
  learned: boolean
  onToggle: () => void
  look?: keyof typeof LOOKS
  className?: string
}) {
  const { t } = useTranslation('common')
  return (
    <Toggle pressed={learned} onPressedChange={onToggle} className={cn(LOOKS[look], className)}>
      {look === 'plain' ? (
        <span aria-hidden className={CHECK}>
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      ) : learned ? (
        <Check aria-hidden className="size-4" strokeWidth={2.75} />
      ) : null}
      {t('learned.done')}
    </Toggle>
  )
}
