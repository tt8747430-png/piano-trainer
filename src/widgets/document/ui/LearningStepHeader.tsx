import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useStepTitle } from '@/entities/course'
import { levelOfStep } from '@/entities/lesson'
import { stepOf, type StepId } from '@/entities/step'
import { LearnedButton } from '@/features/progress'
import { localText } from '@/shared/i18n'
import { Button } from '@piano/ui'

export function LearningStepHeader({ step }: { step: StepId }) {
  const { t } = useTranslation('practice')
  const stepTitle = useStepTitle()
  const locale = useLocale()
  const placed = stepOf(step)
  if (!placed) return null
  const level = levelOfStep(step)
  return (
    <section className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-4">
      <div className="min-w-40 flex-1">
        {level ? (
          <Link
            to="/levels/$levelId"
            params={{ levelId: level.id }}
            className="relative rounded-inner text-sm before:absolute before:inset-x-0 before:-inset-y-3 text-muted-foreground hover:text-foreground"
          >
            {t('stepLevel', { level: localText(level.title, locale) })}
          </Link>
        ) : null}
        <h2 className="font-sans text-lg leading-snug font-semibold">
          {stepTitle(placed).primary}
        </h2>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <LearnedButton step={step} />
        <Button tone="outline" render={<Link to="/check" search={{ of: step }} />}>
          {t('checkYourself')}
        </Button>
      </div>
    </section>
  )
}
