import { Clock } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMoments, useHistory, useHistoryStoreApi, usePiecesStoreApi } from '@/entities/piece'
import { restoreMoment } from '@/features/edit-piece'
import { say } from '@/shared/ui'
import { useMomentSaid, VersionHistory } from './VersionHistory'

/** A song's Version history: when it was last saved, how to open it, and its view, mounted once. */
export interface SongHistory {
  /** When it was last saved ("Today at 13:42"). */
  readonly when: string
  open(): void
  /** The history's view over the screen, to mount where the screen keeps its layers. */
  readonly layer: ReactNode
}

/**
 * A song's Version history (the boards' HISTVIEW; Flat's Version history): its moments, opened from the
 * laptop band's clock or the phone's ☰; none for a song never saved. Restore brings a moment back at
 * once, Undo in its toast (CLAUDE.md, a loss that can be undone).
 */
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

/**
 * The band's clock (the boards' HISTBTN; Flat's "Last save" in its band): when the song was last
 * saved, opening its Version history; on a band under 1280 the clock alone.
 */
export function HistoryPill({ history }: { history: SongHistory }) {
  const { t } = useTranslation('player')
  return (
    <>
      <button
        type="button"
        aria-label={t('history.open', { when: history.when })}
        title={t('history.title')}
        onClick={history.open}
        className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill pr-4 pl-3 text-sm font-medium whitespace-nowrap text-on-band shadow-[inset_0_0_0_1px_var(--color-on-band-ring)] transition-colors duration-150 ease-out hover:bg-on-band/10"
      >
        <Clock aria-hidden className="size-4.5" strokeWidth={2} />
        <span className="hidden xl:inline">{t('history.saved', { when: history.when })}</span>
      </button>
      {history.layer}
    </>
  )
}
