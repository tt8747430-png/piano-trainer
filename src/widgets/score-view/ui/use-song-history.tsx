import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectMoments,
  useHistory,
  useHistoryStoreApi,
  usePiecesStoreApi,
  useSongsRepository,
} from '@/entities/piece'
import { restoreMoment } from '@/features/edit-score'
import { say } from '@/shared/ui'
import { useMomentSaid } from '../model/use-moment-said'
import { VersionHistory } from './VersionHistory'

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
  const songs = useSongsRepository()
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
          const undo = restoreMoment({ songs, pieces, history }, pieceId, moment, Date.now())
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
