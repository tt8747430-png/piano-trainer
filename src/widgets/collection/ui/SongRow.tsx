import { memo } from 'react'
import { barOf, useSettings } from '@/entities/settings'
import { useTranslation } from 'react-i18next'
import { PieceLink, type Entry } from '@/entities/piece'
import { useLongPress } from '@/shared/lib'
import {
  menuOf,
  Row,
  RowFace,
  swipeOf,
  type RowAction,
  type RowFaceProps,
  ActionMenu,
} from '@piano/ui'
import { PieceCover } from '@/entities/library'
import { useEntryFace } from './use-entry-face'
import { useSongStatus } from './use-song-status'

const SONG_SHOWS = { key: true, chords: false, progress: false } as const

function useSongFace(entry: Entry): RowFaceProps & { title: string } {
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
          className="mt-0.5 block truncate text-sm leading-natural text-muted-foreground tabular-nums"
        >
          {status}
        </span>
      </>
    ),
  }
}

export const SongCardFace = memo(function SongCardFace({ entry }: { entry: Entry }) {
  return <RowFace {...useSongFace(entry)} />
})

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
  const face = useSongFace(entry)
  const press = useLongPress({ onLongPress: onSelect })
  return (
    <li className="min-w-0">
      <Row
        as="link"
        {...face}
        opens={false}
        render={<PieceLink entry={entry} />}
        press={press}
        swipe={{ leading: swipeOf(actions, leading), trailing: swipeOf(actions, trailing) }}
        controls={
          <ActionMenu
            on="row"
            label={t('library.moreOf', { name: face.title })}
            actions={menuOf(actions)}
          />
        }
      />
    </li>
  )
}
