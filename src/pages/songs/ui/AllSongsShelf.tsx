import { useLocale, unbroken } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { entryTitles, PieceLink, type Entry } from '@/entities/piece'
import { Group, ProgressBar, Shelf, ShelfItem } from '@piano/ui'
import { PieceCover } from '@/entities/library'
import { useSongStanding } from '@/widgets/collection'

const SHOWN = 8

function ShelvedSong({ entry }: { entry: Entry }) {
  const locale = useLocale()
  const { status, stopped } = useSongStanding(entry)
  return (
    <PieceLink
      entry={entry}
      className="flex flex-col gap-2 rounded-inner text-foreground focus-visible:outline-offset-2"
    >
      <PieceCover entry={entry} size="wide" />
      <span className="line-clamp-3 text-sm leading-tight font-semibold wrap-break-word">
        {unbroken(entryTitles(entry, locale).primary)}
      </span>
      {stopped ? (
        <ProgressBar tone="blue" done={stopped.at} total={stopped.bars} className="flex-none" />
      ) : null}
      <span className="-mt-0.5 text-sm text-muted-foreground">{status}</span>
    </PieceLink>
  )
}

export function AllSongsShelf({ songs }: { songs: readonly Entry[] }) {
  const { t } = useTranslation('songs')
  if (songs.length === 0) return null
  return (
    <Group
      level="section"
      surface="bare"
      title={t('all.title')}
      action={{ label: t('all.seeAll'), render: <Link to="/songs/all" /> }}
    >
      <Shelf>
        {songs.slice(0, SHOWN).map((entry) => (
          <ShelfItem key={entry.id} className="w-33">
            <ShelvedSong entry={entry} />
          </ShelfItem>
        ))}
      </Shelf>
    </Group>
  )
}
