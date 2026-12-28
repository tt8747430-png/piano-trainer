import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Toggle } from './primitives/toggle'

export function LearnedToggle({
  learned,
  onToggle,
  bar = false,
  worded = false,
  className,
}: {
  learned: boolean
  onToggle: () => void
  bar?: boolean
  worded?: boolean
  className?: string
}) {
  const { t } = useTranslation('common')
  if (bar)
    return (
      <Toggle
        pressed={learned}
        onPressedChange={onToggle}
        title={t('learned.done')}
        className={cn(
          'glass max-lg:in-screen-bar:bg-transparent max-lg:in-screen-bar:shadow-none max-lg:in-screen-bar:backdrop-filter-none h-11 min-w-11 gap-2 rounded-pill border-0 px-4 text-subhead large-text:text-[4.5vw] font-semibold text-foreground hover:brightness-97 aria-pressed:bg-paint-grass! aria-pressed:text-on-paint-grass!',
          !worded && 'max-sm:px-0',
        )}
      >
        <Check
          aria-hidden
          className={cn('size-4', !learned && (worded ? 'hidden' : 'sm:hidden'))}
          strokeWidth={2.75}
        />
        <span className={cn(!worded && 'max-sm:sr-only')}>{t('learned.done')}</span>
      </Toggle>
    )
  return (
    <Toggle
      pressed={learned}
      onPressedChange={onToggle}
      className={cn('gap-2 text-muted-foreground', className)}
    >
      <span
        aria-hidden
        className="grid size-5 place-items-center rounded-pill border border-current group-aria-pressed/toggle:border-transparent group-aria-pressed/toggle:bg-learned group-aria-pressed/toggle:text-learned-foreground"
      >
        <Check className="size-3.5" strokeWidth={3} />
      </span>
      {t('learned.done')}
    </Toggle>
  )
}
