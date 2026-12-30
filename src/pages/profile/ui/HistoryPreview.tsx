import { Row, Group } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectHistory, useProgress } from '@/entities/progress'
import { useHistoryDay, useRunLines, type RunLine } from '../model/runs'
import { useToday } from '@/widgets/practice-days'
import { ProfileEmpty } from './ProfileEmpty'
import { ProfileSection } from './ProfileSection'

export function RunRow({ id, name, detail, accuracy }: RunLine) {
  return (
    <Row
      as="link"
      mark={
        <span className="grid h-11 w-13 shrink-0 place-items-center rounded-control bg-muted text-sm font-semibold tabular-nums">
          {accuracy}
        </span>
      }
      title={name}
      detail={detail}
      render={<Link to="/profile/history/$runId" params={{ runId: id }} />}
    />
  )
}

export function NoHistory() {
  const { t } = useTranslation('account')
  return <ProfileEmpty text={t('profile.history.none')} />
}

export function HistoryPreview() {
  const { t } = useTranslation('account')
  const lines = useRunLines(useHistoryDay(useToday()))(useProgress(selectHistory).slice(0, 3))
  const practised = useProgress((state) => Object.keys(state.seconds).length > 0)
  return (
    <ProfileSection
      fold="history"
      title={t('profile.history.title')}
      to={practised || lines.length > 0 ? '/profile/history' : undefined}
    >
      <Group>
        {lines.length === 0 ? (
          <NoHistory />
        ) : (
          lines.map((line) => <RunRow key={line.id} {...line} />)
        )}
      </Group>
    </ProfileSection>
  )
}
