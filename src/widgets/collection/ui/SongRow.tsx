import { memo } from 'react'
import { barOf, useSettings } from '@/entities/settings'
import { useTranslation } from 'react-i18next'
import { PieceLink, type Entry } from '@/entities/piece'
import { useLongPress } from '@/shared/lib'
import { Row, RowFace, swipeOf, type RowAction, type RowFaceProps, ActionMenu } from '@piano/ui'
import { PieceCover } from '@/entities/library'
import { useEntryFace } from './use-entry-face'
import { useSongStatus } from './use-song-status'

const SONG_SHOWS = { key: true, chords: false, progress: false } as const

function useSongFace(entry: Entry, place: string | undefined): RowFaceProps & { title: string } {
  const { face } = useEntryFace(entry, SONG_SHOWS)
  const status = useSongStatus(entry)
  return {
    ...face,
    size: 'place',
    lead: <PieceCover entry={entry} size="card" />,
    children: (
      <>
        {face.children}
        <span
          data-slot="row-status"
          className="mt-1 block truncate text-sm leading-tight text-muted-foreground tabular-nums"
        >
          {place ? `${status} · ${place}` : status}
        </span>
      </>
    ),
  }
}

export const SongCardFace = memo(function SongCardFace({
  entry,
  place,
}: {
  entry: Entry
  place?: string | undefined
}) {
  return <RowFace {...useSongFace(entry, place)} />
})

export function SongRow({
  entry,
  place,
  actions,
  onSelect,
}: {
  entry: Entry
  place?: string | undefined
  actions: readonly RowAction[]
  onSelect?: () => void
}) {
  const { t } = useTranslation('common')
  const leading = useSettings((state) => barOf(state.bars, 'swipe.songs.leading'))
  const trailing = useSettings((state) => barOf(state.bars, 'swipe.songs.trailing'))
  const face = useSongFace(entry, place)
  const press = useLongPress({ onLongPress: () => onSelect?.() })
  return (
    <li className="min-w-0">
      <Row
        as="link"
        {...face}
        opens={false}
        render={<PieceLink entry={entry} />}
        press={onSelect ? press : undefined}
        swipe={{ leading: swipeOf(actions, leading), trailing: swipeOf(actions, trailing) }}
        controls={
          <ActionMenu label={t('library.moreOf', { name: face.title })} actions={actions} />
        }
      />
    </li>
  )
}
