import { Clock } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMoments, useHistory, useHistoryStoreApi, usePiecesStoreApi } from '@/entities/piece'
import { restoreMoment } from '@/features/edit-piece'
import { say } from '@/shared/ui'
import { useMomentSaid, VersionHistory } from './VersionHistory'

export interface SongHistory {
  readonly when: string
  open(): void
  readonly layer: ReactNode
}

export function useSongHistory(pieceId: string, title: string): SongHistory | null {
  const { t } = useTranslation(['player', 'common'])
  const moments = useHistory(selectMoments(pieceId))
  const pieces = usePiecesStoreApi()
  const history = useHistoryStoreApi()
  const said = useMomentSaid()
  const [shown, setShown] = useState(false)
  const newest = moments[0]
  if (!newest) return null
  return {
    when: said(newest.at, true),
    open: () => setShown(true),
    layer: (
      <VersionHistory
        open={shown}
        onOpenChange={setShown}
        title={title}
        moments={moments}
        onRestore={(moment) => {
          const undo = restoreMoment(pieces, history, pieceId, moment, Date.now())
          setShown(false)
          say(t('history.said', { when: said(moment.at, true) }), {
            label: t('common:undo'),
            onClick: undo,
          })
        }}
      />
    ),
  }
}

export function HistoryPill({ history }: { history: SongHistory }) {
  const { t } = useTranslation('player')
  return (
    <>
      <button
        type="button"
        aria-label={t('history.open', { when: history.when })}
        title={t('history.title')}
        onClick={history.open}
        className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill pr-4 pl-3 text-sm font-medium whitespace-nowrap text-on-band shadow-[inset_0_0_0_1px_var(--color-on-band-ring)] transition-colors duration-150 hover:duration-0 ease-out hover:bg-on-band/10"
      >
        <Clock aria-hidden className="size-4.5" strokeWidth={2} />
        <span className="hidden xl:inline">{t('history.saved', { when: history.when })}</span>
      </button>
      {history.layer}
    </>
  )
}
