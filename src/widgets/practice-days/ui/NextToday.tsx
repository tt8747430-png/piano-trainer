import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useScaleName } from '@/shared/i18n'
import { PRACTICE_PAGES, usePageWords } from '@/shared/practice-pages'
import { Group, Row } from '@piano/ui'
import { scaleKindOf } from '../model/todays-practice'
import { useTodaysPractice } from '../model/use-todays-practice'
import { ScaleOfDayLink } from './ScaleOfDayLink'

export function NextToday() {
  const { t } = useTranslation('practice')
  const words = usePageWords()
  const scaleName = useScaleName()
  const { scale, reading } = useTodaysPractice()
  if (scale.done && reading.done) return null
  const title = t('today.next')
  return (
    <Group>
      {scale.done ? (
        <Row
          as="link"
          opens
          title={title}
          detail={words('sightReading').title}
          render={<Link to={PRACTICE_PAGES.sightReading.to} replace />}
        />
      ) : (
        <Row
          as="link"
          opens
          title={title}
          detail={scaleName(scale.key.tonic, scaleKindOf(scale.key))}
          render={<ScaleOfDayLink scale={scale.key} replace />}
        />
      )}
    </Group>
  )
}
