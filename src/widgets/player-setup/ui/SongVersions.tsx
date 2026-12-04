import { useTranslation } from 'react-i18next'
import {
  isBuiltInVersion,
  isLeadSheet,
  selectSongVersions,
  usePieces,
  usePiecesStoreApi,
  VERSION_NAME_MAX,
  type BuiltInVersion,
  type Piece,
  type SavedVersion,
  type VersionParams,
} from '@/entities/piece'
import {
  addSongVersion,
  deleteSongVersion,
  renameSongVersion,
  setDefaultSongVersion,
} from '@/features/song-versions'
import { say, sayUndo } from '@/shared/ui'
import { VersionsPanel, type VersionRow } from './VersionsPanel'

const levelOf = (saved: SavedVersion): BuiltInVersion =>
  isBuiltInVersion(saved.params.version) ? saved.params.version : 'original'

export type OpenedVersion =
  | { readonly id: BuiltInVersion; readonly saved: null }
  | { readonly id: string; readonly saved: SavedVersion }

export function useBuiltInName(pieceId: string, level: BuiltInVersion) {
  const { t } = useTranslation('player')
  const names = usePieces((state) => selectSongVersions(state, pieceId).names)
  return names[level] ?? t(`version.level.${level}`)
}

export function useSongVersions(piece: Piece, levels: readonly BuiltInVersion[]) {
  const { t } = useTranslation('player')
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
    ...versions.list.map((saved) => ({
      id: saved.id,
      name: saved.name,
      sub:
        saved.params.pattern === undefined
          ? t(`version.level.${levelOf(saved)}`)
          : t('versions.withAccompaniment'),
      builtIn: false,
    })),
  ]
  return {
    rows,
    list: versions.list,
    opens: versions.opens,
    nameOf: (id: string) => rows.find((row) => row.id === id)?.name ?? '',
  }
}

export function SongVersions({
  piece,
  levels,
  current,
  kept,
  onOpen,
}: {
  piece: Piece
  levels: readonly BuiltInVersion[]
  current: string
  kept: VersionParams
  onOpen: (version: OpenedVersion) => void
}) {
  const { t } = useTranslation('player')
  const pieces = usePiecesStoreApi()
  const { rows, list, opens, nameOf } = useSongVersions(piece, levels)
  const open = (id: string) => {
    const saved = list.find((each) => each.id === id)
    if (saved) onOpen({ id, saved })
    else if (isBuiltInVersion(id)) onOpen({ id, saved: null })
  }
  return (
    <VersionsPanel
      rows={rows}
      current={current}
      opens={opens}
      maxName={VERSION_NAME_MAX}
      onPick={open}
      onNew={() => {
        const base = nameOf(current)
        const taken = new Set(rows.map((row) => row.name))
        let n = 2
        while (taken.has(t('versions.copyName', { name: base, n }))) n += 1
        const id = addSongVersion(pieces, piece.id, t('versions.copyName', { name: base, n }), kept)
        if (!id) return
        onOpen({ id, saved: { id, name: t('versions.copyName', { name: base, n }), params: kept } })
        say(t('versions.made', { name: base }))
      }}
      onRename={(id, name) => {
        if (!renameSongVersion(pieces, piece.id, id, name)) return false
        say(t('versions.renamed', { name: name.trim() }))
        return true
      }}
      onSetDefault={(id) => {
        setDefaultSongVersion(pieces, piece.id, id)
        say(t('versions.opensFirst', { name: nameOf(id) }))
      }}
      onDelete={(id) => {
        const name = nameOf(id)
        const undo = deleteSongVersion(pieces, piece.id, id)
        if (!undo) return
        if (current === id) onOpen({ id: 'original', saved: null })
        sayUndo(t('versions.deleted', { name }), undo)
      }}
    />
  )
}
