import { Clock } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMoments, useHistory, useHistoryStoreApi, usePiecesStoreApi } from '@/entities/piece'
import { restoreMoment } from '@/features/edit-piece'
import { say } from '@/shared/ui'
import { useMomentSaid, VersionHistory } from './VersionHistory'

/**
 * The band's clock (the boards' HISTBTN; Flat's "Last save" in its band): when the song was last
 * saved, opening its Version history; on a band under 1280 the clock alone. None for a song never
 * saved. Restore brings a moment back at once, Undo in its toast (CLAUDE.md, a loss that can be undone).
 */
export function SongHistory({ pieceId, title }: { pieceId: string; title: string }) {
  const { t } = useTranslation(['player', 'common'])
  const moments = useHistory(selectMoments(pieceId))
  const pieces = usePiecesStoreApi()
  const history = useHistoryStoreApi()
  const said = useMomentSaid()
  const [open, setOpen] = useState(false)
  const newest = moments[0]
  if (!newest) return null
  const when = said(newest.at, true)
  return (
    <>
      <button
        type="button"
        aria-label={t('history.open', { when })}
        title={t('history.title')}
        onClick={() => setOpen(true)}
        className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill pr-4 pl-3 text-sm font-medium whitespace-nowrap text-on-band shadow-[inset_0_0_0_1px_var(--color-on-band-ring)] transition-colors duration-150 ease-out hover:bg-on-band/10"
      >
        <Clock aria-hidden className="size-4.5" strokeWidth={2} />
        <span className="hidden xl:inline">{t('history.saved', { when })}</span>
      </button>
      <VersionHistory
        open={open}
        onOpenChange={setOpen}
        title={title}
        moments={moments}
        onRestore={(moment) => {
          const undo = restoreMoment(pieces, history, pieceId, moment, Date.now())
          setOpen(false)
          say(t('history.said', { when: said(moment.at, true) }), {
            label: t('common:undo'),
            onClick: undo,
          })
        }}
      />
    </>
  )
}
