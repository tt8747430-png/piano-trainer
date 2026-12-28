import { ItemPicture } from '@piano/ui/music'
import { Check, ChevronDown, FolderPlus, Library } from 'lucide-react'
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  childPlaylists,
  placeIn,
  subtreeIds,
  usePlaylistName,
  useLibraryLayout,
  useCollections,
  usePermissions,
  type CollectionId,
  type LibraryLayout,
  type ShelvedPlaylist,
} from '@/entities/library'
import { cn, elementsIn, queryMatcher } from '@piano/ui/lib'
import { hasFinePointer } from '@/shared/lib'
import { ReservedHeight, say, SearchField, Sheet, SheetContent } from '@piano/ui'
import type { Moving } from '../move-to'
import { NewPlaylistSheet } from './NewPlaylistSheet'
import { useLibraryActs } from './use-library-acts'

type Place = CollectionId | null

const FILTER_FROM = 8

const stepRows = (event: KeyboardEvent<HTMLElement>) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const rows = elementsIn(event.currentTarget, 'button[data-row]', HTMLButtonElement)
  if (!rows.length) return
  event.preventDefault()
  const at = rows.findIndex((row) => row === document.activeElement)
  const next = event.key === 'ArrowDown' ? at + 1 : at < 0 ? rows.length - 1 : at - 1
  rows[Math.min(Math.max(next, 0), rows.length - 1)]?.focus()
}

const ROW =
  'flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-control px-2 py-1.5 text-left text-lg leading-snug font-semibold transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3'

export function MoveSheet({
  moving,
  what,
  onOpenChange,
}: {
  moving: Moving | null
  what: string
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('songs')
  const [making, setMaking] = useState<Moving | null>(null)
  const acts = useLibraryActs()
  return (
    <>
      <Sheet laptop="popover" open={moving !== null} onOpenChange={onOpenChange}>
        {moving ? (
          <SheetContent
            title={t(moving.playlists.length > 0 ? 'move.title' : 'library.addToPlaylist')}
            description={what}
          >
            <MovePicker
              moving={moving}
              onPick={(to) => {
                onOpenChange(false)
                acts.move(moving, to)
              }}
              onNewPlaylist={() => {
                onOpenChange(false)
                setMaking(moving)
              }}
            />
          </SheetContent>
        ) : null}
      </Sheet>
      <NewPlaylistFor making={making} onDone={() => setMaking(null)} />
    </>
  )
}

export function MovePlaces({
  moving,
  onDone,
  onNew,
}: {
  moving: Moving
  onDone: () => void
  onNew: () => void
}) {
  const acts = useLibraryActs()
  return (
    <MovePicker
      moving={moving}
      onPick={(to) => {
        onDone()
        acts.move(moving, to)
      }}
      onNewPlaylist={onNew}
    />
  )
}

function NewPlaylistFor({ making, onDone }: { making: Moving | null; onDone: () => void }) {
  const acts = useLibraryActs()
  return (
    <>
      <NewPlaylistSheet
        target={making ? { kind: 'new', parent: null } : null}
        onOpenChange={(open) => {
          if (!open) onDone()
        }}
        onMade={(id) => {
          if (making) acts.move(making, id)
        }}
      />
    </>
  )
}

function hereOf(layout: LibraryLayout, { songs, playlists }: Moving): Place | undefined {
  const places = new Set<Place | undefined>([
    ...songs.map((id) => {
      const place = placeIn(layout, id)
      return place && place !== 'archived' ? place.playlist : undefined
    }),
    ...playlists.map((id) => layout.playlists.find((playlist) => playlist.id === id)?.parent),
  ])
  const [here] = places
  return places.size === 1 ? here : undefined
}

function MovePicker({
  moving,
  onPick,
  onNewPlaylist,
}: {
  moving: Moving
  onPick: (to: Place) => void
  onNewPlaylist: () => void
}) {
  const { t } = useTranslation('songs')
  const layout = useLibraryLayout()
  const nameOf = usePlaylistName()
  const permits = usePermissions()
  const collections = useCollections('songs')
  const here = hereOf(layout, moving)
  const barred = new Set(moving.playlists.flatMap((id) => subtreeIds(layout.playlists, id)))
  const barredWhy = (playlist: ShelvedPlaylist) =>
    barred.has(playlist.id) ? t('move.intoItself') : null
  const offered = layout.playlists.filter(
    ({ id }) =>
      here === id ||
      barred.has(id) ||
      permits('moveIn', { editable: collections.editing(id) !== undefined }),
  )
  const offeredIds = new Set(offered.map(({ id }) => id))
  const places = offered.map((playlist) =>
    playlist.parent === null || offeredIds.has(playlist.parent)
      ? playlist
      : { ...playlist, parent: null },
  )
  const [shut, setShut] = useState<ReadonlySet<CollectionId>>(new Set())
  const [query, setQuery] = useState('')
  const [focusFirst] = useState(hasFinePointer)
  const filtering = places.length >= FILTER_FROM
  const wanted = query.trim()
  const found = wanted
    ? places.filter(queryMatcher(places, (playlist) => [nameOf(playlist)], wanted))
    : []
  const toggle = (id: CollectionId) =>
    setShut((was) => {
      const next = new Set(was)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const playlistRows = (parent: Place, depth: number): ReactNode[] =>
    childPlaylists(places, parent).map((playlist) => {
      const inside = barred.has(playlist.id) ? [] : childPlaylists(places, playlist.id)
      const open = !shut.has(playlist.id)
      return (
        <li key={playlist.id}>
          <PlaceRow
            depth={depth}
            tile={
              <ItemPicture picture={{ kind: 'pages', paint: playlist.look.paint }} size="row" />
            }
            name={nameOf(playlist)}
            here={here === playlist.id}
            barred={barredWhy(playlist)}
            onPick={() => onPick(playlist.id)}
            toggle={
              inside.length > 0
                ? { open, onToggle: () => toggle(playlist.id), playlist }
                : undefined
            }
          />
          {inside.length > 0 && open ? <ul>{playlistRows(playlist.id, depth + 1)}</ul> : null}
        </li>
      )
    })

  const foundRows = found.map((playlist) => (
    <li key={playlist.id}>
      <PlaceRow
        depth={0}
        tile={<ItemPicture picture={{ kind: 'pages', paint: playlist.look.paint }} size="row" />}
        name={nameOf(playlist)}
        here={here === playlist.id}
        barred={barredWhy(playlist)}
        onPick={() => onPick(playlist.id)}
      />
    </li>
  ))
  const pickFirst = () => {
    const first = found.find((playlist) => here !== playlist.id && barredWhy(playlist) === null)
    if (first) onPick(first.id)
  }

  return (
    <div className="flex flex-col gap-3" onKeyDown={stepRows}>
      {filtering ? (
        <SearchField
          value={query}
          onChange={setQuery}
          label={t('move.find')}
          autoFocus={focusFirst}
          onEnter={pickFirst}
        />
      ) : null}
      <ReservedHeight held={wanted !== ''}>
        <ul className="flex flex-col">
          {wanted ? (
            found.length ? (
              foundRows
            ) : (
              <li className="px-2 py-3 text-muted-foreground">{t('move.noMatch', { query })}</li>
            )
          ) : (
            <>
              <li>
                <PlaceRow
                  depth={0}
                  tile={
                    <span
                      aria-hidden
                      className="grid size-11 shrink-0 place-items-center rounded-control bg-muted text-foreground large-text:hidden [&_svg]:size-5"
                    >
                      <Library />
                    </span>
                  }
                  name={t('library.home')}
                  here={here === null}
                  barred={null}
                  onPick={() => onPick(null)}
                />
              </li>
              {playlistRows(null, 0)}
            </>
          )}
          <li>
            <div className="flex items-center">
              <button
                type="button"
                data-row
                onClick={onNewPlaylist}
                className={cn(ROW, 'text-link')}
              >
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-control border border-dashed border-border large-text:hidden [&_svg]:size-5"
                >
                  <FolderPlus />
                </span>
                <span className="min-w-0 flex-1 break-words">{t('move.newPlaylist')}</span>
              </button>
            </div>
          </li>
        </ul>
      </ReservedHeight>
    </div>
  )
}

function PlaceRow({
  depth,
  tile,
  name,
  here,
  barred,
  onPick,
  toggle,
}: {
  depth: number
  tile: ReactNode
  name: string
  here: boolean
  barred: string | null
  onPick: () => void
  toggle?: { open: boolean; onToggle: () => void; playlist: ShelvedPlaylist }
}) {
  const { t } = useTranslation('songs')
  const nameOf = usePlaylistName()
  return (
    <div className="flex items-center" style={{ paddingLeft: `${Math.min(depth, 4) * 1.25}rem` }}>
      <button
        type="button"
        data-row
        aria-disabled={here || barred !== null || undefined}
        title={barred ?? undefined}
        onClick={here ? undefined : barred ? () => say(barred) : onPick}
        className={cn(
          ROW,
          here && 'cursor-default hover:bg-transparent',
          barred && 'cursor-not-allowed opacity-50 hover:bg-transparent',
        )}
      >
        {tile}
        <span className="min-w-0 flex-1 break-words">{name}</span>{' '}
        {here ? (
          <span className="flex shrink-0 items-center gap-1 text-base font-medium text-muted-foreground">
            <Check aria-hidden className="size-4" />
            {t('move.here')}
          </span>
        ) : null}
      </button>
      {toggle ? (
        <button
          type="button"
          aria-expanded={toggle.open}
          aria-label={t(toggle.open ? 'move.collapse' : 'move.expand', {
            name: nameOf(toggle.playlist),
          })}
          onClick={toggle.onToggle}
          className="grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted hover:text-foreground [&_svg]:size-5"
        >
          <ChevronDown
            aria-hidden
            className={cn(
              'transition-transform duration-quick ease-out',
              !toggle.open && '-rotate-90',
            )}
          />
        </button>
      ) : null}
    </div>
  )
}
