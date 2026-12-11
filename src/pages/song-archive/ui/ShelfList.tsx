import type { LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FolderTile, useFolderName, type ShelvedEntry } from '@/entities/library'
import { entryTitles, PieceLink, useRepertoire, type Entry } from '@/entities/piece'
import { useLocale } from '@/shared/i18n'
import { cn, daySaid, flipped, matchesQuery, useMediaQuery, useNow, LAPTOP } from '@/shared/lib'
import {
  BackButton,
  CheckMark,
  MoreMenu,
  RowFace,
  ScreenHeader,
  SearchField,
  SelectAct,
  SelectDock,
  type MenuAction,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { PieceMark } from '@/widgets/piece-cover'
import { useEntryFace } from '@/widgets/piece-list'
import { PLACE_COLUMN, PlaceBar } from '@/widgets/song-library'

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
      face={{ mark: <PieceMark entry={song} />, title: face.title, line: face.detail ?? '' }}
    />
  )
}

function FolderShelfRow({
  folder,
  ...row
}: RowProps & { folder: Extract<ShelvedEntry, { kind: 'folder' }>['folder'] }) {
  const { t } = useTranslation('songs')
  const nameOf = useFolderName()
  return (
    <ShelfRow
      {...row}
      song={undefined}
      face={{
        mark: <FolderTile look={folder} large />,
        title: nameOf(folder),
        line: t('shelf.playlistLine', {
          songs: t('folder.songCount', { count: folder.songs.length }),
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
  if (entry.kind === 'folder') return <FolderShelfRow {...props} folder={entry.folder} />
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
      ? 'gap-4 [&_[data-slot=row-tile]]:size-10 [&_[data-slot=row-tile]]:rounded-thumb'
      : 'min-h-12 gap-3 py-2 [&_[data-slot=row-tile]]:size-11 [&_[data-slot=row-tile]]:rounded-control **:data-[slot=row-detail]:leading-[normal] **:data-[slot=row-title]:leading-[normal]',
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
      <MoreMenu on="row" label={t('library.moreOf', { name: title })} actions={item.actions} />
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
    readonly run: (keys: readonly string[]) => void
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
  const { t } = useTranslation('songs')
  const locale = useLocale()
  const repertoire = useRepertoire()
  const nameOf = useFolderName()
  const laptop = useMediaQuery(LAPTOP)
  const [selecting, setSelecting] = useState(false)
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const [query, setQuery] = useState('')
  const nameOfEntry = (entry: ShelvedEntry) => {
    if (entry.kind === 'folder') return nameOf(entry.folder)
    const song = repertoire.entry(entry.id)
    return song ? entryTitles(song, locale).primary : ''
  }
  const shown = items.filter((item) => matchesQuery([nameOfEntry(item.entry)], query))
  const picked = [...chosen].filter((key) => items.some((item) => item.key === key))
  const target = picked.length > 0 ? picked : items.map((item) => item.key)
  const stop = () => {
    setSelecting(false)
    setChosen(new Set())
  }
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
      <SearchField value={query} onChange={setQuery} label={search} hint={search} screen={title} />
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
    <div className={cn('flex flex-col gap-4 pb-28', laptop && PLACE_COLUMN)}>
      {laptop ? (
        <PlaceBar
          title={heading}
          count={selecting ? undefined : count}
          acts={selectButton}
          search={field}
        />
      ) : (
        <ScreenHeader title={heading} back={back ?? <BackButton />} tools={selectButton} />
      )}
      {items.length === 0 ? (
        <div className={cn(!laptop && '-mt-2')}>{empty}</div>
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
        <ul
          aria-label={title}
          className={cn(
            "card flex flex-col overflow-hidden [&>li+li]:relative [&>li+li]:before:absolute [&>li+li]:before:top-0 [&>li+li]:before:right-0 [&>li+li]:before:h-px [&>li+li]:before:bg-border [&>li+li]:before:content-['']",
            selecting ? '[&>li+li]:before:left-29' : '[&>li+li]:before:left-19',
            '-mt-2',
          )}
        >
          {rows}
        </ul>
      )}
      {selecting && items.length > 0 ? (
        <SelectDock label={t('select.actions')}>
          <SelectAct
            label={few ? t('shelf.restore') : t('shelf.restoreAll')}
            icon={Restore}
            onClick={() => {
              acts.restore(target)
              stop()
            }}
          />
          {loss ? (
            <SelectAct
              label={few ? loss.label : loss.allLabel}
              icon={loss.icon}
              destructive
              disabled={!loss.can(target)}
              onClick={() => {
                loss.run(target)
                stop()
              }}
            />
          ) : null}
        </SelectDock>
      ) : null}
    </div>
  )
}
