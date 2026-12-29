import { ItemPicture } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useQualityName, useScaleKindName } from '@/shared/i18n'
import { ratingOf, selectAllAnswers, selectIsLearned, useProgress } from '@/entities/progress'
import type { CheckPlan } from '@/features/trainer'
import { skillOf } from '@piano/music'
import { qualityParams } from '@/shared/lib'
import { Group, Row } from '@piano/ui'

export function CheckGaps({
  plan,
  title,
  newlyLearned,
}: {
  plan: CheckPlan
  title: string
  newlyLearned: boolean
}) {
  const { t } = useTranslation(['quiz', 'music'])
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  const answers = useProgress(selectAllAnswers)
  const learned = useProgress(selectIsLearned(plan.of))
  const gaps = plan.skills.filter((skillId) => ratingOf(answers, skillId) !== 'known')
  const scales = gaps.some((skillId) => skillOf(skillId).kind === 'scale')

  return (
    <>
      {learned && newlyLearned ? (
        <div className="flex items-center gap-3 card p-4">
          <ItemPicture picture={{ kind: 'icon', icon: Check, paint: 'grass' }} size="row" />
          <p className="font-semibold">{t('marked', { title })}</p>
        </div>
      ) : null}
      {gaps.length > 0 ? (
        <Group
          title={scales ? t('openScales') : t('openChords')}
          footnote={scales ? t('scaleFirst') : t('chordsFirst', { count: gaps.length })}
        >
          {gaps.map((skillId) => {
            const skill = skillOf(skillId)
            return skill.kind === 'chord' ? (
              <Row
                key={skillId}
                as="select"
                title={nameQuality(skill.quality)}
                render={<Link to="/practice/chords" search={qualityParams(skill.quality)} />}
              />
            ) : (
              <Row
                key={skillId}
                as="select"
                title={nameScale(skill.scale)}
                render={<Link to="/practice/scales" search={{ kind: skill.scale }} />}
              />
            )
          })}
        </Group>
      ) : null}
    </>
  )
}
