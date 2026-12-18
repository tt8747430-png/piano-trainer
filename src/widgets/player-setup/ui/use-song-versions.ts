import { useTranslation } from 'react-i18next'
import {
  harmoniesOf,
  harmonyVersionId,
  isBuiltInVersion,
  isLeadSheet,
  playersOf,
  staffNamesOf,
  publishedOfVersion,
  publishedVersionId,
  publishedVersionsOf,
  selectSongVersions,
  usePieces,
  versionableEntry,
  type BuiltInVersion,
  type Piece,
  type SavedVersion,
} from '@/entities/piece'
import { localText, useListFormat, useLocale } from '@/shared/i18n'
import type { VersionRow } from './VersionsPanel'

const isName = (name: string | undefined): name is string => name !== undefined

const levelOf = (saved: SavedVersion): BuiltInVersion =>
  isBuiltInVersion(saved.params.version) ? saved.params.version : 'original'

export type OpenedVersion =
  | { readonly id: BuiltInVersion; readonly saved: null; readonly harmony: null }
  | { readonly id: string; readonly saved: null; readonly harmony: string }
  | { readonly id: string; readonly saved: SavedVersion; readonly harmony: null }

export function useVersionName(pieceId: string, version: string | undefined) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const versions = usePieces((state) => selectSongVersions(state, pieceId))
  if (version === undefined) return versions.names.original ?? t('version.level.original')
  const named = versions.names[version]
  if (named) return named
  const published = publishedOfVersion(version)
  const entry = published === null ? undefined : versionableEntry(pieceId)
  const shown =
    entry && entry.kind !== 'listing'
      ? publishedVersionsOf(entry).find((each) => each.id === published)
      : undefined
  if (shown) return localText(shown.name, locale)
  return versions.list.find((each) => each.id === version)?.name ?? t('version.level.original')
}

export function useSongVersions(piece: Piece, levels: readonly BuiltInVersion[]) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const list = useListFormat()
  const versions = usePieces((state) => selectSongVersions(state, piece.id))
  const published: SavedVersion[] = publishedVersionsOf(piece).map((each) => {
    const id = publishedVersionId(each.id)
    const saved = versions.list.find((mine) => mine.id === id)
    return { id, name: localText(each.name, locale), params: {}, music: saved?.music ?? each.music }
  })
  const edited = new Set(
    versions.list
      .filter((each) => published.some((one) => one.id === each.id))
      .map((each) => each.id),
  )
  const own = versions.list.filter((each) => !edited.has(each.id))
  const rows: VersionRow[] = [
    ...levels.map((level) => ({
      id: level,
      name: versions.names[level] ?? t(`version.level.${level}`),
      sub:
        level !== 'original'
          ? t('version.difficulty', { n: level === 'simple' ? 2 : 1 })
          : isLeadSheet(piece)
            ? t('versions.lead')
            : t('versions.asWritten'),
      builtIn: true,
    })),
    ...harmoniesOf(piece).map((harmony) => {
      const id = harmonyVersionId(harmony.id)
      return {
        id,
        name: versions.names[id] ?? localText(harmony.name, locale),
        sub: t('versions.newChords'),
        builtIn: true,
      }
    }),
    ...published.map((saved) => ({
      id: saved.id,
      name: versions.names[saved.id] ?? saved.name,
      sub: edited.has(saved.id)
        ? t('versions.edited')
        : list(staffNamesOf(playersOf(saved.music ?? {}), locale).filter(isName)),
      builtIn: true,
      ...(edited.has(saved.id) ? { edited: true } : {}),
    })),
    ...own.map((saved) => {
      const harmony = harmoniesOf(piece).find((each) => each.id === saved.params.harmony)
      return {
        id: saved.id,
        name: saved.name,
        sub: saved.music
          ? t('versions.ownScore')
          : harmony
            ? localText(harmony.name, locale)
            : saved.params.pattern === undefined
              ? t(`version.level.${levelOf(saved)}`)
              : t('versions.withAccompaniment'),
        builtIn: false,
      }
    }),
  ]
  return {
    rows,
    list: [...published, ...own],
    opens: versions.opens,
    nameOf: (id: string) => rows.find((row) => row.id === id)?.name ?? '',
  }
}
