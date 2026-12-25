import { useTranslation } from 'react-i18next'
import { PieceMark } from '@/entities/library'
import { entryTitles, PieceLink, useRepertoire } from '@/entities/piece'
import { byLastOpened, selectPractised, useProgress } from '@/entities/progress'
import { useFold } from '@/features/preferences'
import { useLocale } from '@/shared/i18n'
import { SIDEBAR_ROW, SidebarSection } from './SidebarSection'

const RECENTS = 5

export function SidebarRecents({ onGo }: { onGo?: (() => void) | undefined }) {
  const { t } = useTranslation('common')
  const locale = useLocale()
  const practised = useProgress(selectPractised)
  const repertoire = useRepertoire()
  const fold = useFold('sidebar.recents')
  const recent = byLastOpened(practised)
    .flatMap((pieceId) => {
      const entry = repertoire.entry(pieceId)
      return entry ? [entry] : []
    })
    .slice(0, RECENTS)
  if (recent.length === 0) return null
  return (
    <SidebarSection title={t('nav.recents')} fold={fold}>
      {recent.map((entry) => (
        <li key={entry.id}>
          <PieceLink entry={entry} onClick={onGo} className={SIDEBAR_ROW}>
            <span
              aria-hidden
              className="shrink-0 [&_[data-slot=row-tile]]:size-7 [&_[data-slot=row-tile]]:rounded-mark"
            >
              <PieceMark entry={entry} />
            </span>
            <span className="min-w-0 truncate">{entryTitles(entry, locale).primary}</span>
          </PieceLink>
        </li>
      ))}
    </SidebarSection>
  )
}
