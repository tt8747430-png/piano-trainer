import { barOf, useSettings } from '@/entities/settings'
import { useTranslation } from 'react-i18next'
import { PieceLink, type Entry } from '@/entities/piece'
import { cn, useLongPress } from '@/shared/lib'
import {
  menuOf,
  MoreMenu,
  ROW_BODY,
  ROW_FLAT,
  ROW_LIBRARY_FACE,
  RowFace,
  swipeOf,
  SwipeRow,
  type RowAction,
} from '@/shared/ui'
import { PieceMark } from '@/widgets/piece-cover'
import { useEntryFace } from '@/widgets/piece-list'
import { useSongStatus } from './use-song-status'

export const SONG_FACE =
  'gap-4 py-3 pl-3 [&_[data-slot=row-tile]]:size-14 [&_[data-slot=row-tile]]:rounded-control **:data-[slot=row-title]:leading-5 **:data-[slot=row-detail]:mt-0.5 **:data-[slot=row-detail]:leading-[normal] **:data-[slot=row-status]:mt-0.5 **:data-[slot=row-status]:leading-[normal]'

const SONG_SHOWS = { key: true, chords: false, progress: false } as const

export function SongCardFace({ entry }: { entry: Entry }) {
  const { face } = useEntryFace(entry, SONG_SHOWS)
  const status = useSongStatus(entry)
  return (
    <>
      <PieceMark entry={entry} />
      <RowFace {...face}>
        {face.children}
        <span
          data-slot="row-status"
          className="block truncate text-sm text-muted-foreground tabular-nums"
        >
          {status}
        </span>
      </RowFace>
    </>
  )
}

export function SongRow({
  entry,
  actions,
  onSelect,
}: {
  entry: Entry
  actions: readonly RowAction[]
  onSelect: () => void
}) {
  const { t } = useTranslation('common')
  const leading = useSettings((state) => barOf(state.bars, 'swipe.songs.leading'))
  const trailing = useSettings((state) => barOf(state.bars, 'swipe.songs.trailing'))
  const { face } = useEntryFace(entry, SONG_SHOWS)
  const press = useLongPress({ onLongPress: onSelect })
  return (
    <li className="min-w-0">
      <SwipeRow
        leading={swipeOf(actions, leading)}
        trailing={swipeOf(actions, trailing)}
        className="h-full"
      >
        <div className={cn(cn(ROW_FLAT, 'min-h-22'), 'has-[>a:hover]:bg-muted')}>
          <PieceLink entry={entry} className={cn(ROW_BODY, ROW_LIBRARY_FACE, SONG_FACE)} {...press}>
            <SongCardFace entry={entry} />
          </PieceLink>
          <MoreMenu
            on="row"
            label={t('library.moreOf', { name: face.title })}
            actions={menuOf(actions)}
          />
        </div>
      </SwipeRow>
    </li>
  )
}
