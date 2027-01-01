import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useStepTitle } from '@/entities/course'
import { levelOfStep, stepAfter } from '@/entities/lesson'
import { StepLink, stepOf, type StepId } from '@/entities/step'
import { LearnedRow } from '@/features/progress'
import { localText } from '@/shared/i18n'
import { Group, Row } from '@piano/ui'

export function LearningStepHeader({ step }: { step: StepId }) {
  const { t } = useTranslation(['practice', 'learn'])
  const stepTitle = useStepTitle()
  const locale = useLocale()
  const placed = stepOf(step)
  if (!placed) return null
  const level = levelOfStep(step)
  const next = stepAfter(step)
  return (
    <section className="flex flex-col gap-3 pb-4">
      <div>
        {level ? (
          <Link
            to="/levels/$levelId"
            params={{ levelId: level.id }}
            className="relative rounded-inner text-sm before:absolute before:inset-x-0 before:-inset-y-3 text-muted-foreground hover:text-foreground"
          >
            {t('stepLevel', { level: localText(level.title, locale) })}
          </Link>
        ) : null}
        <h2 className="part-title">{stepTitle(placed).primary}</h2>
      </div>
      <Group>
        <LearnedRow step={step} />
        <Row
          as="link"
          title={t('checkYourself')}
          render={<Link to="/check" search={{ of: step }} />}
        />
        {next ? (
          <Row
            as="link"
            title={t('learn:journey.continue', { title: stepTitle(next).primary })}
            render={<StepLink step={next} />}
          />
        ) : null}
      </Group>
    </section>
  )
}
