import {
  StatusMessage,
  ScreenHeader,
  Group,
  ItemTable,
  Row,
  SearchBox,
  useSelectMode,
  type MenuAction,
  ActionMenu,
  Toolbar,
  Button,
  type WayBack,
} from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { type LucideIcon } from 'lucide-react'
import { useRef, useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, type ShelvedEntry, PieceCover, PlaylistCover } from '@/entities/library'
import { entryTitles, PieceLink, useRepertoire, type Entry } from '@/entities/piece'
import {
  cn,
  LAPTOP,
  queryMatcher,
  SLIDE_ROW_HOOK,
  useMediaQuery,
  useLocale,
  useListChoice,
  withChosen,
} from '@piano/ui/lib'
import { daySaid, useLongPress, useNow, useSetSearch, type QueryView } from '@/shared/lib'
import { SongCredit, useEntryFace, useHoldsLine } from '@/widgets/collection'

type ArchivedPlaylist = Extract<ShelvedEntry, { kind: 'playlist' }>

export interface ShelfItem {
  readonly key: string
  readonly entry: ShelvedEntry
  readonly at: number
  readonly actions: readonly MenuAction[]
}

interface ShelfRow extends ShelfItem {
  readonly id: string
  readonly name: string
}

function SongPicture({ id }: { id: Entry['id'] }) {
  const song = useRepertoire().entry(id)
  return song ? <PieceCover entry={song} size="row" /> : null
}

function ShelfPicture({ entry }: { entry: ShelvedEntry }) {
  return entry.kind === 'playlist' ? (
    <PlaylistCover playlist={entry.playlist} size="row" />
  ) : (
    <SongPicture id={entry.id} />
  )
}

function SongLine({ song }: { song: Entry }) {
  const { face } = useEntryFace(song, { progress: false })
  return <span className="block truncate">{face.detail}</span>
}

function useShelfLink() {
  const repertoire = useRepertoire()
  return ({ entry }: ShelfItem): ReactElement | null => {
    const song = entry.kind === 'playlist' ? undefined : repertoire.entry(entry.id)
    return song ? <PieceLink entry={song} /> : null
  }
}

function PlaylistLine({ playlist, subplaylists }: ArchivedPlaylist) {
  const { t } = useTranslation('songs')
  const holds = useHoldsLine({
    playlists: subplaylists.filter(({ parent }) => parent === playlist.id).length,
    songs: playlist.items.length,
  })
  return <span className="block truncate">{t('shelf.playlistLine', { holds })}</span>
}

function ShelfCredit({ entry }: { entry: ShelvedEntry }) {
  const repertoire = useRepertoire()
  if (entry.kind === 'playlist') return <ShelfLine entry={entry} />
  const song = repertoire.entry(entry.id)
  return song ? <SongCredit entry={song} /> : null
}

function ShelfLine({ entry }: { entry: ShelvedEntry }) {
  const repertoire = useRepertoire()
  if (entry.kind === 'playlist') return <PlaylistLine {...entry} />
  const song = repertoire.entry(entry.id)
  return song ? <SongLine song={song} /> : null
}

function ShelfTable({
  title,
  when,
  rows,
  chosen,
  onChoose,
}: {
  title: string
  when: string
  rows: readonly ShelfRow[]
  chosen: ReadonlySet<string> | null
  onChoose: (keys: readonly string[], on: boolean) => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const now = useNow()
  const linkOf = useShelfLink()
  return (
    <ItemTable<ShelfRow>
      label={title}
      columns={[
        {
          id: 'title',
          label: t('table.title'),
          cell: ({ entry, name }) => (
            <>
              <ShelfPicture entry={entry} />
              <span className="truncate text-sm font-semibold">{name}</span>
            </>
          ),
        },
        {
          id: 'line',
          label: t('table.composerKey'),
          cell: ({ entry }) => <ShelfCredit entry={entry} />,
        },
        {
          id: 'when',
          label: when,
          width: 'w-36',
          cell: ({ at }) => (
            <span className="block truncate tabular-nums">
              {at > 0 ? daySaid(at, locale, now) : ''}
            </span>
          ),
        },
      ]}
      groups={[{ id: 'all', rows }]}
      nameOf={({ name }) => name}
      rowLink={(item) => linkOf(item) ?? <span />}
      {...(chosen ? { selection: { has: (id) => chosen.has(id), choose: onChoose } } : {})}
      rowActions={({ name, actions }) => (
        <ActionMenu label={t('common:library.moreOf', { name })} actions={actions} />
      )}
    />
  )
}

function ShelfItemRow({
  item,
  chosen,
  onToggle,
  onSelect,
}: {
  item: ShelfRow
  chosen: boolean | null
  onToggle: (range: boolean) => void
  onSelect: () => void
}) {
  const { t } = useTranslation('common')
  const press = useLongPress({ onLongPress: onSelect })
  const link = useShelfLink()(item)
  const face = {
    size: 'place',
    title: item.name,
    lead: <ShelfPicture entry={item.entry} />,
    children: (
      <span className="mt-1 block text-sm text-muted-foreground">
        <ShelfLine entry={item.entry} />
      </span>
    ),
  } as const
  const controls = (
    <ActionMenu label={t('library.moreOf', { name: item.name })} actions={item.actions} />
  )
  return (
    <li
      className="min-w-0"
      {...SLIDE_ROW_HOOK.on(item.id)}
      {...(chosen === null ? press : undefined)}
    >
      {chosen !== null ? (
        <Row
          as="check"
          tick="first"
          {...face}
          checked={chosen}
          onCheckedChange={(_, range) => onToggle(range)}
        />
      ) : link ? (
        <Row as="link" {...face} opens={false} render={link} controls={controls} />
      ) : (
        <Row as="static" {...face} controls={controls} />
      )}
    </li>
  )
}

interface ShelfActs {
  readonly restore: (keys: readonly string[]) => void
  readonly loss?: {
    readonly label: string
    readonly allLabel: string
    readonly icon: LucideIcon
    readonly refusal?: (keys: readonly string[]) => string | undefined
    readonly run: (keys: readonly string[], done: () => void) => void
  }
  readonly restoreIcon: LucideIcon
}

export function ShelfList({
  title,
  when,
  search,
  items,
  countOf,
  acts,
  empty,
  back,
}: {
  back?: WayBack
  title: string
  when: string
  search: string
  items: readonly ShelfItem[]
  countOf: (count: number) => string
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
  const kept = items.flatMap((item): ShelfRow[] =>
    item.entry.kind === 'playlist' || repertoire.entry(item.entry.id)
      ? [{ ...item, id: item.key, name: nameOfEntry(item.entry) }]
      : [],
  )
  const rows = kept.filter(queryMatcher(kept, ({ name }) => [name], query))
  const picked = [...chosen].filter((key) => kept.some((row) => row.key === key))
  const target = picked.length > 0 ? picked : rows.map((row) => row.key)
  const stop = () => {
    setSelecting(false)
    setChosen(new Set())
  }
  if (selecting && kept.length === 0) stop()
  useSelectMode(selecting, stop)
  const choose = (keys: readonly string[], on: boolean) =>
    setChosen((was) => withChosen(was, keys, on))
  const heading = selecting
    ? picked.length > 0
      ? t('select.count', { count: picked.length })
      : t('shelf.selectTitle')
    : title
  const selectButton =
    kept.length === 0 ? null : (
      <Button tone="outline" onClick={selecting ? stop : () => setSelecting(true)}>
        {t(selecting ? 'select.cancel' : 'select.start')}
      </Button>
    )
  const field =
    kept.length === 0 ? null : (
      <SearchBox value={query} onChange={(q) => show({ q })} label={search} screen={title} />
    )
  const list = useRef<HTMLDivElement>(null)
  const toggle = useListChoice(list, {
    on: selecting && !laptop,
    ids: rows.map((row) => row.id),
    chosen,
    onChoose: setChosen,
  })
  const Restore = acts.restoreIcon
  const few = picked.length > 0
  const nothing = target.length === 0 ? t('select.noneFound') : undefined
  const { loss } = acts
  return (
    <div className="flex flex-col gap-4 pb-28 print:pb-0">
      {laptop ? (
        <ScreenHeader
          title={heading}
          back={selecting ? undefined : (back ?? true)}
          count={selecting || kept.length === 0 ? undefined : countOf(kept.length)}
          tools={selectButton}
          search={field}
        />
      ) : (
        <>
          <ScreenHeader
            title={heading}
            back={selecting ? undefined : (back ?? true)}
            tools={selectButton}
          />
          {field ? <div className="-mt-2">{field}</div> : null}
        </>
      )}
      {kept.length === 0 ? (
        <div className={cn(!laptop && '-mt-2')}>{empty}</div>
      ) : rows.length === 0 ? (
        <StatusMessage
          kind="no-match"
          title={t('found.none', { query: query.trim() })}
          action={
            <Button tone="outline" onClick={() => show({ q: '' })} size="large">
              {t('common:clearSearch')}
            </Button>
          }
        />
      ) : laptop ? (
        <ShelfTable
          title={title}
          when={when}
          rows={rows}
          chosen={selecting ? chosen : null}
          onChoose={choose}
        />
      ) : (
        <div ref={list}>
          <Group list label={title}>
            {rows.map((item) => (
              <ShelfItemRow
                key={item.id}
                item={item}
                chosen={selecting ? chosen.has(item.id) : null}
                onToggle={(range) => toggle(item.id, range)}
                onSelect={() => {
                  setSelecting(true)
                  setChosen(new Set([item.id]))
                }}
              />
            ))}
          </Group>
        </div>
      )}
      {selecting ? (
        <Toolbar at="selection" label={t('select.actions')}>
          <Button
            icon={Restore}
            reason={nothing}
            onClick={() => {
              acts.restore(target)
              stop()
            }}
          >
            {few ? t('shelf.restore') : t('shelf.restoreAll')}
          </Button>
          {loss ? (
            <Button
              icon={loss.icon}
              reason={nothing ?? loss.refusal?.(target)}
              onClick={() => loss.run(target, stop)}
              tone="destructive-ghost"
            >
              {few ? loss.label : loss.allLabel}
            </Button>
          ) : null}
        </Toolbar>
      ) : null}
    </div>
  )
}
