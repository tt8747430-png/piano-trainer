import { Group } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { selectHistory, useProgress } from '@/entities/progress'
import { useHistoryDay, useRunLines } from '../model/runs'
import { RunRow, useToday } from '@/widgets/practice-days'
import { ProfileEmpty } from './ProfileEmpty'
import { ProfileSection } from './ProfileSection'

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
