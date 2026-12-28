import { ItemPicture } from '@piano/ui/music'
import {
  StatusMessage,
  ScreenHeader,
  CheckMark,
  RowFace,
  SearchField,
  useSelectMode,
  type MenuAction,
  BackButton,
  ActionMenu,
  ActionBar,
  ActionBarButton,
} from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, type ShelvedEntry, PieceCover } from '@/entities/library'
import { entryTitles, PieceLink, useRepertoire, type Entry } from '@/entities/piece'
import { cn, LAPTOP, queryMatcher, useMediaQuery, useLocale } from '@piano/ui/lib'
import { daySaid, flipped, useNow, useSetSearch, type QueryView } from '@/shared/lib'
import { Button } from '@piano/ui/primitives/button'
import { useEntryFace } from '@/widgets/collection'

export interface ShelfItem {
  readonly key: string
  readonly entry: ShelvedEntry
  readonly at: number
  readonly actions: readonly MenuAction[]
}

const COLUMNS =
  'grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_7.5rem_2.75rem] items-center gap-4 pr-2 pl-3'

interface Face {
  readonly mark: ReactNode
  readonly title: string
  readonly line: string
}

function SongShelfRow({ song, ...row }: RowProps & { song: Entry }) {
  const { face } = useEntryFace(song, { key: true, chords: false, progress: false })
  return (
    <ShelfRow
      {...row}
      song={song}
      face={{
        mark: <PieceCover entry={song} size={row.laptop ? 'table' : 'row'} />,
        title: face.title,
        line: face.detail ?? '',
      }}
    />
  )
}

function PlaylistShelfRow({
  playlist,
  ...row
}: RowProps & { playlist: Extract<ShelvedEntry, { kind: 'playlist' }>['playlist'] }) {
  const { t } = useTranslation('songs')
  const nameOf = usePlaylistName()
  return (
    <ShelfRow
      {...row}
      song={undefined}
      face={{
        mark: (
          <ItemPicture
            picture={{ kind: 'pages', paint: playlist.look.paint }}
            size={row.laptop ? 'table' : 'row'}
          />
        ),
        title: nameOf(playlist),
        line: t('shelf.playlistLine', {
          songs: t('playlist.songCount', { count: playlist.items.length }),
        }),
      }}
    />
  )
}

interface RowProps {
  readonly item: ShelfItem
  readonly laptop: boolean
  readonly chosen: boolean | null
  readonly onToggle: () => void
}

function ShelfItemRow(props: RowProps) {
  const repertoire = useRepertoire()
  const { entry } = props.item
  if (entry.kind === 'playlist') return <PlaylistShelfRow {...props} playlist={entry.playlist} />
  const song = repertoire.entry(entry.id)
  return song ? <SongShelfRow {...props} song={song} /> : null
}

function useDay(at: number): string {
  const locale = useLocale()
  const now = useNow()
  return at > 0 ? daySaid(at, locale, now) : ''
}

function ShelfRow({
  item,
  laptop,
  chosen,
  onToggle,
  song,
  face: { mark, title, line },
}: RowProps & { song: Entry | undefined; face: Face }) {
  const { t } = useTranslation('common')
  const day = useDay(item.at)
  const face = laptop ? (
    <>
      {mark}
      <span className="truncate text-subhead font-semibold">{title}</span>
    </>
  ) : (
    <>
      {mark}
      <RowFace title={title} detail={line} />
    </>
  )
  const lead = cn(
    'flex min-w-0 flex-1 items-center rounded-control text-left text-foreground',
    laptop
      ? 'gap-4'
      : 'min-h-12 gap-3 py-2 **:data-[slot=row-detail]:leading-natural **:data-[slot=row-title]:leading-natural',
  )
  const body =
    chosen !== null ? (
      <button
        type="button"
        role="checkbox"
        aria-checked={chosen}
        aria-label={title}
        onClick={onToggle}
        className={lead}
      >
        <CheckMark checked={chosen} />
        {face}
      </button>
    ) : song ? (
      <PieceLink entry={song} className={lead}>
        {face}
      </PieceLink>
    ) : (
      <div className={lead}>{face}</div>
    )
  const more =
    chosen !== null ? null : (
      <ActionMenu on="row" label={t('library.moreOf', { name: title })} actions={item.actions} />
    )
  if (laptop)
    return (
      <div role="row" className={`${COLUMNS} min-h-15 border-b border-border`}>
        <span role="cell" className="min-w-0">
          {body}
        </span>
        <span role="cell" className="truncate text-subhead text-muted-foreground">
          {line}
        </span>
        <span role="cell" className="truncate text-subhead text-muted-foreground tabular-nums">
          {day}
        </span>
        <span role="cell" className="flex justify-end">
          {more}
        </span>
      </div>
    )
  return (
    <li className="flex min-h-16 min-w-0 items-center gap-1 pr-1 pl-4">
      {body}
      {more}
    </li>
  )
}

interface ShelfActs {
  readonly restore: (keys: readonly string[]) => void
  readonly loss?: {
    readonly label: string
    readonly allLabel: string
    readonly icon: LucideIcon
    readonly can: (keys: readonly string[]) => boolean
    readonly run: (keys: readonly string[], done: () => void) => void
  }
  readonly restoreIcon: LucideIcon
}

export function ShelfList({
  title,
  when,
  search,
  items,
  count,
  acts,
  empty,
  back,
}: {
  back?: ReactNode
  title: string
  when: string
  search: string
  items: readonly ShelfItem[]
  count: string
  acts: ShelfActs
  empty: ReactNode
}) {
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const repertoire = useRepertoire()
  const nameOf = usePlaylistName()
  const laptop = useMediaQuery(LAPTOP)
  const [selecting, setSelecting] = useState(false)
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const query = useSearch({ strict: false, select: ({ q }) => q ?? '' })
  const show = useSetSearch<QueryView>()
  const nameOfEntry = (entry: ShelvedEntry) => {
    if (entry.kind === 'playlist') return nameOf(entry.playlist)
    const song = repertoire.entry(entry.id)
    return song ? entryTitles(song, locale).primary : ''
  }
  const shown = items.filter(queryMatcher(items, (item) => [nameOfEntry(item.entry)], query))
  const picked = [...chosen].filter((key) => items.some((item) => item.key === key))
  const target = picked.length > 0 ? picked : shown.map((item) => item.key)
  const stop = () => {
    setSelecting(false)
    setChosen(new Set())
  }
  useSelectMode(selecting && items.length > 0, stop)
  const toggle = (key: string) => setChosen((was) => flipped(was, key))
  const heading = selecting
    ? picked.length > 0
      ? t('select.count', { count: picked.length })
      : t('shelf.selectTitle')
    : title
  const selectButton =
    items.length === 0 ? null : (
      <Button variant="bar" onClick={selecting ? stop : () => setSelecting(true)}>
        {t(selecting ? 'select.cancel' : 'select.start')}
      </Button>
    )
  const field =
    items.length === 0 ? null : (
      <SearchField
        value={query}
        onChange={(q) => show({ q })}
        label={search}
        hint={search}
        screen={title}
      />
    )
  const rows = shown.map((item) => (
    <ShelfItemRow
      key={item.key}
      item={item}
      laptop={laptop}
      chosen={selecting ? chosen.has(item.key) : null}
      onToggle={() => toggle(item.key)}
    />
  ))
  const Restore = acts.restoreIcon
  const few = picked.length > 0
  const { loss } = acts
  return (
    <div className="flex flex-col gap-4 pb-28">
      {laptop ? (
        <ScreenHeader
          title={heading}
          back={back ?? <BackButton />}
          count={selecting ? undefined : count}
          tools={selectButton}
          search={field}
        />
      ) : (
        <>
          <ScreenHeader title={heading} back={back ?? <BackButton />} tools={selectButton} />
          {field ? <div className="-mt-2">{field}</div> : null}
        </>
      )}
      {items.length === 0 ? (
        <div className={cn(!laptop && '-mt-2')}>{empty}</div>
      ) : shown.length === 0 ? (
        <StatusMessage
          kind="no-match"
          title={t('found.none', { query: query.trim() })}
          action={
            <Button size="lg" variant="outline" onClick={() => show({ q: '' })}>
              {t('common:clearSearch')}
            </Button>
          }
        />
      ) : laptop ? (
        <div role="table" aria-label={title}>
          <div role="row" className={`${COLUMNS} h-10 border-b border-border`}>
            {[t('table.title'), t('table.composerKind'), when].map((name, index) => (
              <span
                key={name}
                role="columnheader"
                className={cn(
                  'text-footnote font-semibold text-muted-foreground',
                  index === 0 && selecting && 'pl-10',
                )}
              >
                {name}
              </span>
            ))}
            <span role="columnheader" aria-hidden />
          </div>
          {rows}
        </div>
      ) : (
        <ul aria-label={title} className="card flex flex-col overflow-hidden rows-hairline">
          {rows}
        </ul>
      )}
      {selecting && items.length > 0 ? (
        <ActionBar label={t('select.actions')} purpose="selection">
          <ActionBarButton
            label={few ? t('shelf.restore') : t('shelf.restoreAll')}
            icon={Restore}
            disabled={target.length === 0}
            onClick={() => {
              acts.restore(target)
              stop()
            }}
          />
          {loss ? (
            <ActionBarButton
              label={few ? loss.label : loss.allLabel}
              icon={loss.icon}
              destructive
              disabled={!loss.can(target)}
              onClick={() => loss.run(target, stop)}
            />
          ) : null}
        </ActionBar>
      ) : null}
    </div>
  )
}
