import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { StepId } from '@/entities/step'
import { cn } from '@/shared/lib'
import { Toggle } from '@/shared/ui/primitives/toggle'
import { useLearned } from './use-learned'

export function LearnedButton({
  step,
  bar = false,
  worded = false,
  className,
}: {
  step: StepId
  bar?: boolean
  worded?: boolean
  className?: string
}) {
  const { t } = useTranslation('common')
  const { learned, toggle } = useLearned(step)
  if (bar)
    return (
      <Toggle
        pressed={learned}
        onPressedChange={toggle}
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
      onPressedChange={toggle}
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
