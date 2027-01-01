import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectMoments,
  useHistory,
  useHistoryStoreApi,
  usePiecesStoreApi,
  useSongsRepository,
} from '@/entities/piece'
import { restoreMoment } from '@/features/edit-score'
import { sayUndo } from '@piano/ui'
import { onSavesHeld, savesHeld } from '@/shared/lib'
import { useMomentSaid } from '../model/use-moment-said'
import { ChangeHistory } from './ChangeHistory'

export interface SongHistory {
  readonly when: string
  readonly held: boolean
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
  const held = useSyncExternalStore(onSavesHeld, savesHeld)
  const [shown, setShown] = useState(false)
  const newest = moments[0]
  if (!newest) return null
  return {
    when: said(newest.at, true),
    held,
    open: () => setShown(true),
    layer: (
      <ChangeHistory
        open={shown}
        onOpenChange={setShown}
        title={title}
        moments={moments}
        onRestore={(moment) => {
          const restored = restoreMoment({ songs, pieces, history }, pieceId, moment, Date.now())
          setShown(false)
          if (!restored) return
          sayUndo(
            t('history.said', { when: said(moment.at, true) }),
            restored.undo,
            restored.changes,
          )
        }}
      />
    ),
  }
}
