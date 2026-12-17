import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectHistory, useProgress } from '@/entities/progress'
import { Row } from '@/shared/ui'
import { useRunLines, type RunLine } from '../model/runs'
import { ProfileList } from './ProfileList'
import { ProfileSection } from './ProfileSection'

export function RunRow({ id, name, detail, accuracy }: RunLine) {
  return (
    <Row
      as="link"
      mark={
        <span className="grid h-11 w-13 shrink-0 place-items-center rounded-control bg-muted text-subhead font-bold tabular-nums">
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
  return (
    <div className="flex flex-col items-start gap-1 px-4 pt-4 pb-2">
      <p className="text-subhead leading-[1.45] text-pretty text-muted-foreground">
        {t('profile.history.none')}
      </p>
      <Link
        to="/practice"
        className="flex h-11 items-center rounded-control text-subhead font-semibold text-link"
      >
        {t('profile.history.open')}
      </Link>
    </div>
  )
}

export function HistoryPreview() {
  const { t } = useTranslation('account')
  const lines = useRunLines()(useProgress(selectHistory).slice(0, 3))
  return (
    <ProfileSection
      fold="history"
      title={t('profile.history.title')}
      to={lines.length > 0 ? '/profile/history' : undefined}
    >
      <ProfileList>
        {lines.length === 0 ? (
          <NoHistory />
        ) : (
          lines.map((line) => <RunRow key={line.id} {...line} />)
        )}
      </ProfileList>
    </ProfileSection>
  )
}
