import { useListFormat, useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import {
  FIRST_FLOW,
  flowOf,
  harmoniesOf,
  harmonyVersionId,
  hasFlows,
  hasWrittenStaves,
  isBuiltInVersion,
  isDegreePiece,
  playersOf,
  staffNamesOf,
  publishedVersionMusic,
  publishedVersionOf,
  publishedVersionId,
  publishedVersionsOf,
  selectSongVersions,
  selectVersion,
  selectVersionMusic,
  selectVersionSource,
  usePieces,
  useRepertoire,
  writtenPartOf,
  type BuiltInVersion,
  type FlowId,
  type Piece,
  type PieceMusic,
  type SavedVersion,
} from '@/entities/piece'
import { barsDiffering } from '../model/compare-versions'
import { localText } from '@/shared/i18n'
import type { VersionRow } from './VersionsPanel'

const isName = (name: string | undefined): name is string => name !== undefined

const levelsOf = (song: Piece): readonly BuiltInVersion[] =>
  hasWrittenStaves(song) ? ['original'] : ['original', 'simple', 'easy']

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
  const shown = publishedVersionOf(pieceId, version)
  if (shown) return localText(shown.name, locale)
  return versions.list.find((each) => each.id === version)?.name ?? t('version.level.original')
}

const shownMovement = (piece: Piece): FlowId =>
  isDegreePiece(piece) ? FIRST_FLOW : flowOf(piece).id

export function useSongVersions(piece: Piece, movement: FlowId = shownMovement(piece)) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const list = useListFormat()
  const levels = levelsOf(useRepertoire().piece(piece.id) ?? piece)
  const versions = usePieces((state) => selectSongVersions(state, piece.id))
  const songs = usePieces((state) => state.songs)
  const yourEdit = usePieces((state) => selectVersion(state, piece.id))
  const held = { songs, songVersions: { [piece.id]: versions } }
  const differ = (sub: string, source: PieceMusic | undefined, music: PieceMusic | undefined) => {
    const changed = barsDiffering(source, music, movement)
    if (changed === undefined) return { sub }
    const several = hasFlows(source ?? {}) || hasFlows(music ?? {})
    const compare =
      changed.length === 0
        ? t(several ? 'versions.noDifferenceHere' : 'versions.noDifference')
        : t(several ? 'versions.differHere' : 'versions.differ', { count: changed.length })
    return { sub: sub ? `${sub} · ${compare}` : compare, changed }
  }
  const original = selectVersionSource(held, piece.id, 'original')
  const published: SavedVersion[] = publishedVersionsOf(piece).map((each) => {
    const id = publishedVersionId(each.id)
    const saved = versions.list.find((mine) => mine.id === id)
    return {
      id,
      name: localText(each.name, locale),
      params: {},
      changes: saved?.changes ?? each.changes,
    }
  })
  const edited = new Set(
    versions.list
      .filter((each) => published.some((one) => one.id === each.id))
      .map((each) => each.id),
  )
  const yours = versions.list.filter((each) => !edited.has(each.id))
  const rows: VersionRow[] = [
    ...levels.map((level) => ({
      id: level,
      name: versions.names[level] ?? t(`version.level.${level}`),
      ...(level !== 'original'
        ? { sub: t(`version.plays.${level}`) }
        : yourEdit
          ? { ...differ(t('versions.edited'), original, yourEdit), edited: true }
          : { sub: t(`versions.written.${writtenPartOf(piece)}`) }),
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
      ...(edited.has(saved.id)
        ? differ(
            t('versions.edited'),
            publishedVersionMusic(piece.id, saved.id),
            selectVersionMusic(held, piece.id, saved.id),
          )
        : differ(
            list(
              staffNamesOf(
                playersOf(publishedVersionMusic(piece.id, saved.id) ?? {}),
                locale,
              ).filter(isName),
            ),
            original,
            publishedVersionMusic(piece.id, saved.id),
          )),
      builtIn: true,
      ...(edited.has(saved.id) ? { edited: true } : {}),
    })),
    ...yours.map((saved) => {
      const harmony = harmoniesOf(piece).find((each) => each.id === saved.params.harmony)
      return {
        id: saved.id,
        name: saved.name,
        ...(saved.changes
          ? differ(
              t('versions.yourScore'),
              selectVersionSource(held, piece.id, saved.id),
              selectVersionMusic(held, piece.id, saved.id),
            )
          : {
              sub: harmony
                ? localText(harmony.name, locale)
                : saved.params.pattern === undefined
                  ? t(`version.level.${levelOf(saved)}`)
                  : t('versions.withAccompaniment'),
            }),
        builtIn: false,
      }
    }),
  ]
  return {
    rows,
    list: [...published, ...yours],
    opens: versions.opens,
    changedIn: (id: string) => rows.find((row) => row.id === id)?.changed,
    nameOf: (id: string) => rows.find((row) => row.id === id)?.name ?? '',
  }
}
