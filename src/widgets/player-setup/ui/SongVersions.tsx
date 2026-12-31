import { useTranslation } from 'react-i18next'
import {
  harmonyOfVersion,
  isBuiltInVersion,
  usePiecesStoreApi,
  VERSION_NAME_MAX,
  type FlowId,
  type Piece,
  type VersionParams,
} from '@/entities/piece'
import {
  addMusicVersion,
  addSongVersion,
  deleteSongVersion,
  renameSongVersion,
  resetVersion,
  setDefaultSongVersion,
} from '@/features/edit-score'
import { useFileImport } from '@/features/files'
import { say, sayUndo } from '@piano/ui'
import { VersionsPanel, type ChangedMarking, type HandReachSaid } from './VersionsPanel'
import { useSongVersions, type OpenedVersion } from './use-song-versions'

export function SongVersions({
  piece,
  movement,
  current,
  kept,
  onOpen,
  marking,
  reach,
}: {
  piece: Piece
  movement?: FlowId | undefined
  current: string
  kept: VersionParams
  onOpen: (version: OpenedVersion) => void
  marking?: ChangedMarking | undefined
  reach?: HandReachSaid | null
}) {
  const { t } = useTranslation('player')
  const pieces = usePiecesStoreApi()
  const { rows, list, opens, nameOf } = useSongVersions(piece, movement)
  const fromFile = useFileImport('version', (song) => {
    const id = addMusicVersion(pieces, piece.id, song.title, song.music)
    return {
      song: piece,
      open: () => {
        if (id) onOpen({ id, saved: { id, name: song.title, params: {} }, harmony: null })
      },
    }
  })
  const open = (id: string) => {
    const saved = list.find((each) => each.id === id)
    const harmony = harmonyOfVersion(id)
    if (saved) onOpen({ id, saved, harmony: null })
    else if (harmony) onOpen({ id, saved: null, harmony })
    else if (isBuiltInVersion(id)) onOpen({ id, saved: null, harmony: null })
  }
  return (
    <>
      <VersionsPanel
        rows={rows}
        current={current}
        opens={opens}
        maxName={VERSION_NAME_MAX}
        onPick={open}
        marking={marking}
        reach={reach ?? null}
        onImport={fromFile.choose}
        onNew={() => {
          const base = nameOf(current)
          const taken = new Set(rows.map((row) => row.name))
          let n = 2
          while (taken.has(t('versions.copyName', { name: base, n }))) n += 1
          const id = addSongVersion(
            pieces,
            piece.id,
            t('versions.copyName', { name: base, n }),
            kept,
            current,
          )
          if (!id) return
          onOpen({
            id,
            saved: { id, name: t('versions.copyName', { name: base, n }), params: kept },
            harmony: null,
          })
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
        onRestore={(id) => {
          const name = nameOf(id)
          const undo =
            id === 'original'
              ? resetVersion(pieces, piece.id)
              : deleteSongVersion(pieces, piece.id, id)
          if (undo) sayUndo(t('versions.restored', { name }), undo)
        }}
        onDelete={(id) => {
          const name = nameOf(id)
          const undo = deleteSongVersion(pieces, piece.id, id)
          if (!undo) return
          if (current === id) onOpen({ id: 'original', saved: null, harmony: null })
          sayUndo(t('versions.deleted', { name }), undo)
        }}
      />
      {fromFile.view}
    </>
  )
}
