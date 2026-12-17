import { useTranslation } from 'react-i18next'
import {
  harmoniesOf,
  harmonyVersionId,
  isBuiltInVersion,
  isLeadSheet,
  selectSongVersions,
  usePieces,
  type BuiltInVersion,
  type Piece,
  type SavedVersion,
} from '@/entities/piece'
import { localText, useLocale } from '@/shared/i18n'
import type { VersionRow } from './VersionsPanel'

const levelOf = (saved: SavedVersion): BuiltInVersion =>
  isBuiltInVersion(saved.params.version) ? saved.params.version : 'original'

export type OpenedVersion =
  | { readonly id: BuiltInVersion; readonly saved: null; readonly harmony: null }
  | { readonly id: string; readonly saved: null; readonly harmony: string }
  | { readonly id: string; readonly saved: SavedVersion; readonly harmony: null }

export function useBuiltInName(pieceId: string, level: BuiltInVersion) {
  const { t } = useTranslation('player')
  const names = usePieces((state) => selectSongVersions(state, pieceId).names)
  return names[level] ?? t(`version.level.${level}`)
}

export function useSongVersions(piece: Piece, levels: readonly BuiltInVersion[]) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const versions = usePieces((state) => selectSongVersions(state, piece.id))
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
    ...versions.list.map((saved) => {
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
    list: versions.list,
    opens: versions.opens,
    nameOf: (id: string) => rows.find((row) => row.id === id)?.name ?? '',
  }
}
