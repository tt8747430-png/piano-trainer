import { Link } from '@tanstack/react-router'
import { Music } from 'lucide-react'
import { useDeferredValue, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PieceCover, placeIn, usePlaylistName, type LibraryLayout } from '@/entities/library'
import type { Entry, PieceId } from '@/entities/piece'
import { useLibraryActs } from '@/features/manage-items'
import { Group, Row, ReservedHeight, SearchBox, StatusMessage, Dialog, Button } from '@piano/ui'
import { SLIDE_ROW_HOOK, useRangeChoice, useSlideChoice } from '@piano/ui/lib'
import { withChosen } from '@/shared/lib'
import { useEntryFace } from '@/widgets/collection'
import { NO_FILTER } from '../model/songs-filter'
import { useLibraryPage, type AddTo } from '../model/use-library-page'

const BY_TITLE = { sort: 'title', direction: 'ascending' } as const
const SONG_SHOWS = { key: false, chords: false, progress: false } as const

const heldBy = (layout: LibraryLayout, id: PieceId) => {
  const place = placeIn(layout, id)
  return place === null || place === 'archived' ? null : place.playlist
}

export function AddSongsSheet({ to, onClose }: { to: AddTo | null; onClose: () => void }) {
  const { t } = useTranslation(['songs', 'common'])
  const acts = useLibraryActs()
  const page = useLibraryPage(null, NO_FILTER)
  const nameOf = usePlaylistName()
  const [chosen, setChosen] = useState<ReadonlySet<PieceId>>(new Set())
  const playlist = page.layout.playlists.find((each) => each.id === to)
  const place = playlist ? nameOf(playlist) : t('places.favourites')
  const moves = playlist !== undefined && [...chosen].some((id) => heldBy(page.layout, id) !== null)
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
    <Dialog
      open={to !== null}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={t('adding.title', { place })}
      submit={{
        label:
          chosen.size === 0
            ? t('adding.none')
            : t(moves ? 'adding.move' : 'adding.add', { count: chosen.size }),
        reason: chosen.size === 0 ? t('common:notYet.select') : undefined,
        onSubmit: add,
      }}
    >
      {to ? <SongsToAdd to={to} chosen={chosen} onChoose={setChosen} /> : null}
    </Dialog>
  )
}

function SongsToAdd({
  to,
  chosen,
  onChoose,
}: {
  to: AddTo
  chosen: ReadonlySet<PieceId>
  onChoose: (chosen: ReadonlySet<PieceId>) => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  const [query, setQuery] = useState('')
  const q = useDeferredValue(query)
  const nameOf = usePlaylistName()
  const page = useLibraryPage(null, { ...NO_FILTER, q }, { tree: true, order: BY_TITLE })
  const found = page.view.songs
  const songs = found.filter(({ id }) =>
    to === 'favourites' ? !page.favourites.includes(id) : heldBy(page.layout, id) !== to,
  )
  const ids = songs.map(({ id }) => id)
  const list = useRef<HTMLDivElement>(null)
  const choose = useRangeChoice(ids, {
    has: (id) => chosen.has(id),
    choose: (some, on) => onChoose(withChosen(chosen, some, on)),
  })
  useSlideChoice(list, { on: songs.length > 0, ids, chosen, onChoose })
  const whereNow = (id: PieceId) => {
    const playlist = page.layout.playlists.find((each) => each.id === heldBy(page.layout, id))
    return to === 'favourites' || !playlist ? undefined : nameOf(playlist)
  }
  if (found.length === 0 && !page.view.filtering)
    return (
      <StatusMessage
        icon={Music}
        title={t('homeEmpty.title')}
        description={t('homeEmpty.description')}
        action={
          <Button
            tone="outline"
            render={<Link to="/songs" search={{ view: 'explore' }} />}
            size="large"
          >
            {t('homeEmpty.explore')}
          </Button>
        }
      />
    )
  return (
    <div ref={list} className="flex flex-col gap-3">
      <SearchBox value={query} onChange={setQuery} label={t('all.search')} />
      <ReservedHeight held={q.trim() !== ''}>
        {songs.length > 0 ? (
          <Group list>
            {songs.map((entry) => (
              <SongToAdd
                key={entry.id}
                entry={entry}
                now={whereNow(entry.id)}
                checked={chosen.has(entry.id)}
                onToggle={(range) => choose(entry.id, range)}
              />
            ))}
          </Group>
        ) : q.trim() ? (
          <StatusMessage
            kind="no-match"
            title={t('emptyQuery', { query: q.trim() })}
            action={
              <Button tone="outline" onClick={() => setQuery('')} size="large">
                {t('common:clearSearch')}
              </Button>
            }
          />
        ) : (
          <p role="status" className="px-2 py-6 text-center text-balance text-muted-foreground">
            {t('adding.allHere')}
          </p>
        )}
      </ReservedHeight>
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
  onToggle: (range: boolean) => void
}) {
  const { t } = useTranslation('songs')
  const { face } = useEntryFace(entry, SONG_SHOWS)
  return (
    <li {...SLIDE_ROW_HOOK.on(entry.id)}>
      <Row
        as="check"
        size="place"
        lead={<PieceCover entry={entry} size="card" />}
        title={face.title}
        detail={now ? t('adding.now', { place: now }) : face.detail}
        checked={checked}
        onCheckedChange={(_, range) => onToggle(range)}
      />
    </li>
  )
}
