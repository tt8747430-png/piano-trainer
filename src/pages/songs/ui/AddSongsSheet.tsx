import { Link } from '@tanstack/react-router'
import { Music } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PieceMark, placeIn, usePlaylistName } from '@/entities/library'
import type { Entry, PieceId } from '@/entities/piece'
import { useLibraryActs } from '@/features/manage-items'
import { Group, MakeSheet, Row, Said, HeldHeight, SearchField } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { useEntryFace } from '@/widgets/collection'
import { NO_FILTER } from '../model/songs-filter'
import { useLibraryPage, type AddTo } from '../model/use-library-page'

const BY_TITLE = { sort: 'title', direction: 'ascending' } as const
const SONG_SHOWS = { key: false, chords: false, progress: false } as const

export function AddSongsSheet({ to, onClose }: { to: AddTo | null; onClose: () => void }) {
  const { t } = useTranslation('songs')
  const acts = useLibraryActs()
  const page = useLibraryPage(null, NO_FILTER)
  const nameOf = usePlaylistName()
  const [chosen, setChosen] = useState<ReadonlySet<PieceId>>(new Set())
  const playlist = page.layout.playlists.find((each) => each.id === to)
  const place = playlist ? nameOf(playlist) : t('places.favourites')
  const close = () => {
    setChosen(new Set())
    onClose()
  }
  const add = () => {
    const songs = [...chosen]
    close()
    if (to === 'favourites') acts.favourite(songs, true)
    else if (to) acts.move({ songs, playlists: [] }, to)
  }
  return (
    <MakeSheet
      open={to !== null}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={t('adding.title', { place })}
      footer={
        <Button size="lg" className="w-full" disabled={chosen.size === 0} onClick={add}>
          {chosen.size === 0 ? t('adding.none') : t('adding.add', { count: chosen.size })}
        </Button>
      }
    >
      {to ? (
        <SongsToAdd
          to={to}
          chosen={chosen}
          onToggle={(id) =>
            setChosen((was) => {
              const next = new Set(was)
              if (!next.delete(id)) next.add(id)
              return next
            })
          }
        />
      ) : null}
    </MakeSheet>
  )
}

function SongsToAdd({
  to,
  chosen,
  onToggle,
}: {
  to: AddTo
  chosen: ReadonlySet<PieceId>
  onToggle: (id: PieceId) => void
}) {
  const { t } = useTranslation('songs')
  const [query, setQuery] = useState('')
  const q = useDeferredValue(query)
  const nameOf = usePlaylistName()
  const page = useLibraryPage(null, { ...NO_FILTER, q }, { tree: true, order: BY_TITLE })
  const playlistOf = (id: PieceId) => {
    const place = placeIn(page.layout, id)
    return place === null || place === 'archived' ? null : place.playlist
  }
  const found = page.view.groups.flatMap((group) => group.entries)
  const songs = found.filter(({ id }) =>
    to === 'favourites' ? !page.favourites.includes(id) : playlistOf(id) !== to,
  )
  const whereNow = (id: PieceId) => {
    const playlist = page.layout.playlists.find((each) => each.id === playlistOf(id))
    return to === 'favourites' || !playlist ? undefined : nameOf(playlist)
  }
  if (found.length === 0 && !page.view.filtering)
    return (
      <Said
        icon={Music}
        title={t('homeEmpty.title')}
        description={t('homeEmpty.description')}
        action={
          <Link to="/songs" search={{ view: 'explore' }}>
            {t('homeEmpty.explore')}
          </Link>
        }
      />
    )
  return (
    <div className="flex flex-col gap-3">
      <SearchField surface="sheet" value={query} onChange={setQuery} label={t('all.search')} />
      <HeldHeight held={q.trim() !== ''}>
        {songs.length > 0 ? (
          <Group list>
            {songs.map((entry) => (
              <SongToAdd
                key={entry.id}
                entry={entry}
                now={whereNow(entry.id)}
                checked={chosen.has(entry.id)}
                onToggle={() => onToggle(entry.id)}
              />
            ))}
          </Group>
        ) : (
          <p role="status" className="px-2 py-6 text-center text-pretty text-muted-foreground">
            {q.trim() ? t('emptyQuery', { query: q.trim() }) : t('adding.allHere')}
          </p>
        )}
      </HeldHeight>
    </div>
  )
}

function SongToAdd({
  entry,
  now,
  checked,
  onToggle,
}: {
  entry: Entry
  now: string | undefined
  checked: boolean
  onToggle: () => void
}) {
  const { t } = useTranslation('songs')
  const { face } = useEntryFace(entry, SONG_SHOWS)
  return (
    <li>
      <Row
        as="check"
        size="place"
        lead={<PieceMark entry={entry} large />}
        title={face.title}
        detail={now ? t('adding.now', { place: now }) : face.detail}
        checked={checked}
        onCheckedChange={onToggle}
      />
    </li>
  )
}
