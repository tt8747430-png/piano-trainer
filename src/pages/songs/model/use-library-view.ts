import { useKeyName, useLocale } from '@piano/ui/lib'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectDirection,
  selectFavourites,
  selectSort,
  useLibrary,
  useLibraryLayout,
  usePlaylistName,
  type LibrarySort,
  type ShelvedPlaylist,
  type SortDirection,
} from '@/entities/library'
import { entryTitles, useCreditNames, useRepertoire, type PieceId } from '@/entities/piece'
import { selectLearned, selectPractised, useProgress } from '@/entities/progress'
import { nameOrder } from '@/shared/lib'
import { parseKey } from '@piano/music'
import { libraryView, type Listed, type ViewLookups } from './library-view'
import type { SongKey, SongsFilter } from './songs-filter'

const STEP = 'piece:'

export interface LibraryViewOptions {
  readonly lists?: Listed
  readonly favouritesOnly?: boolean
  readonly order?: { readonly sort: LibrarySort; readonly direction: SortDirection }
}

export function useLibraryView(
  playlist: ShelvedPlaylist | null,
  { q, key }: SongsFilter,
  { lists = 'level', favouritesOnly = false, order }: LibraryViewOptions = {},
) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const layout = useLibraryLayout()
  const repertoire = useRepertoire()
  const favourites = useLibrary(selectFavourites)
  const savedSort = useLibrary(selectSort)
  const savedDirection = useLibrary(selectDirection)
  const details = useLibrary((state) => state.songDetails)
  const practised = useProgress(selectPractised)
  const learned = useProgress(selectLearned)
  const playlistName = usePlaylistName()
  const said = useCreditNames()
  const nameOfKey = useKeyName()
  const sort = order?.sort ?? (savedSort === 'playlist' && !playlist ? 'played' : savedSort)
  const direction = order?.direction ?? savedDirection
  const place = playlist?.id ?? null
  const keyName = useCallback(
    (key: SongKey) => {
      const parsed = parseKey(key)
      return parsed ? nameOfKey(parsed) : key
    },
    [nameOfKey],
  )
  const titleOf = useCallback(
    (id: PieceId) => {
      const entry = repertoire.entry(id)
      return entry ? entryTitles(entry, locale).primary : id
    },
    [repertoire, locale],
  )
  const lookups = useMemo(
    (): ViewLookups => ({
      entryOf: (id) => repertoire.entry(id),
      titleOf: ({ id }) => titleOf(id),
      playlistName,
      favourites: new Set(favourites),
      learned: new Set(
        Object.keys(learned).flatMap((step) =>
          step.startsWith(STEP) ? [step.slice(STEP.length)] : [],
        ),
      ),
      playedOf: (id) => practised[id] ?? null,
      compare: nameOrder(locale),
      addedOf: (id) => repertoire.entry(id)?.added ?? null,
      detailWords: (id) => {
        const authors = (repertoire.entry(id)?.credits ?? []).flatMap((credit) =>
          credit.role === 'unknown' ? [] : [said(credit.names)],
        )
        const own = details[id]
        if (!own) return authors
        return [...authors, ...own.tags, own.genre ? t(`details.genres.${own.genre}`) : '']
      },
      keyName,
    }),
    [
      repertoire,
      titleOf,
      playlistName,
      favourites,
      learned,
      practised,
      locale,
      said,
      details,
      t,
      keyName,
    ],
  )
  const viewOf = useCallback(
    (filter: SongsFilter) =>
      libraryView(layout, place, filter, sort, direction, lookups, { lists, favouritesOnly }),
    [layout, place, sort, direction, lookups, lists, favouritesOnly],
  )
  const view = useMemo(() => viewOf({ q, key }), [viewOf, q, key])
  return { layout, view, viewOf, sort, direction, favourites, keyName, titleOf, playlistName }
}
