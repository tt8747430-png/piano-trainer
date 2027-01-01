import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { selectAllAnswers, selectExercised, selectHistory, useProgress } from '@/entities/progress'
import { useFold } from '@/features/preferences'
import { SkillDrillLink } from '@/features/trainer'
import { useQualityName, useScaleKindName, useScaleName } from '@/shared/i18n'
import { PRACTICE_PAGES, usePageWords } from '@/shared/practice-pages'
import { useToday } from '@/widgets/practice-days'
import { noteParam, skillOf } from '@piano/music'
import { Group, Row } from '@piano/ui'
import { PAGE_TILES } from '@piano/ui/music'
import { todaysPractice } from '../model/todays-practice'

export function TodaysPractice() {
  const { t } = useTranslation('practice')
  const words = usePageWords()
  const scaleName = useScaleName()
  const scaleKindName = useScaleKindName()
  const qualityName = useQualityName()
  const fold = useFold('practice.today')
  const today = useToday()
  const answers = useProgress(selectAllAnswers)
  const history = useProgress(selectHistory)
  const exercised = useProgress(selectExercised)
  const { scale, weak, reading } = useMemo(
    () => todaysPractice({ answers, history, exercised }, today),
    [answers, history, exercised, today],
  )
  const kind = scale.key.minor ? 'natural' : 'major'
  const missed = weak && skillOf(weak)
  return (
    <Group
      level="section"
      surface="bare"
      title={t('today.title')}
      info={t('today.info')}
      fold={fold}
    >
      <Group list surface="columns">
        <li className="min-w-0">
          <Row
            as="link"
            size="place"
            {...PAGE_TILES.scales}
            title={scaleName(scale.key.tonic, kind)}
            detail={scale.done ? t('exercisePage.doneToday') : t('today.scale')}
            done={scale.done}
            render={
              <Link
                to="/play/exercise/$exerciseId"
                params={{ exerciseId: 'scale' }}
                search={{ root: noteParam(scale.key.tonic), kind }}
              />
            }
          />
        </li>
        {weak && missed ? (
          <li className="min-w-0">
            <Row
              as="link"
              size="place"
              {...(missed.kind === 'chord' ? PAGE_TILES.chords : PAGE_TILES.scales)}
              title={
                missed.kind === 'chord' ? qualityName(missed.quality) : scaleKindName(missed.scale)
              }
              detail={t('today.weak')}
              render={<SkillDrillLink skill={weak} />}
            />
          </li>
        ) : null}
        <li className="min-w-0">
          <Row
            as="link"
            size="place"
            {...PAGE_TILES.sightReading}
            title={words('sightReading').title}
            detail={reading.done ? t('exercisePage.doneToday') : t('today.reading')}
            done={reading.done}
            render={<Link to={PRACTICE_PAGES.sightReading.to} />}
          />
        </li>
      </Group>
    </Group>
  )
}
