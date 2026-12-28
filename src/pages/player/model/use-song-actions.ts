import { useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import {
  asChartPiece,
  isDegreePiece,
  musicOf,
  originalWith,
  useSongEditing,
  type FlowId,
  type Piece,
  type PracticeChoice,
} from '@/entities/piece'
import { selectTakesOf, useTakes } from '@/entities/take'
import { transposedMusic } from '@/features/edit-score'
import { useSongExport } from '@/features/files'
import { useDuplicateSong } from '@/features/manage-items'
import { useShareSong, type SongToShare } from '@/features/share'
import { RECORDINGS_ONLY } from '@/shared/lib'
import { noteFromParam } from '@piano/music'
import type { PlayerSearch } from './player-search'
import type { SongActions } from './use-song-menu'

export type MovedTo = Pick<PlayerSearch, 'transpose' | 'tonic'>

function usePieceInKey(
  piece: Piece,
  movedTo: MovedTo,
  { signature, chordSymbols }: PracticeChoice,
) {
  return useMemo(() => {
    if (!movedTo.transpose && !movedTo.tonic) return piece
    const chart = isDegreePiece(piece) ? asChartPiece(piece) : piece
    const applies = { key: signature, chords: chordSymbols }
    return originalWith(
      chart,
      transposedMusic(
        musicOf(chart),
        movedTo.transpose ?? 0,
        applies,
        movedTo.tonic && noteFromParam(movedTo.tonic),
      ),
    )
  }, [piece, movedTo, signature, chordSymbols])
}

export function useSongActions(
  piece: Piece,
  title: string,
  {
    choice,
    movedTo,
    editAt,
    annotate,
  }: {
    choice: PracticeChoice
    movedTo: MovedTo
    editAt: { readonly bar: number; readonly flow: FlowId | null; readonly ver: string | undefined }
    annotate: () => void
  },
): SongActions {
  const navigate = useNavigate()
  const files = useSongExport(usePieceInKey(piece, movedTo, choice))
  const takes = useTakes(useShallow((state) => selectTakesOf(state, piece.id)))
  const shareSong = useShareSong()
  const editing = useSongEditing(piece.id)
  const sharing: SongToShare | null = !editing
    ? {
        kind: 'piece',
        id: piece.id,
        title,
        played: {
          transpose: movedTo.transpose ?? 0,
          tonic: movedTo.tonic,
          version: choice.version,
        },
      }
    : isDegreePiece(piece)
      ? null
      : { kind: 'music', song: { title, music: musicOf(piece) } }
  const duplicate = useDuplicateSong(piece, title)
  const editor = { to: '/edit/$pieceId', params: { pieceId: piece.id } } as const
  return {
    files,
    recordings: {
      count: takes.length,
      open: () => void navigate({ ...editor, search: { takes: true }, state: RECORDINGS_ONLY }),
    },
    edit: () =>
      void navigate({
        ...editor,
        search: {
          ...(editAt.bar > 0 ? { bar: editAt.bar + 1 } : {}),
          ...(editAt.flow === null ? {} : { flow: editAt.flow }),
          ...(editAt.ver === undefined ? {} : { ver: editAt.ver }),
        },
        replace: true,
      }),
    share: sharing ? () => shareSong(sharing) : undefined,
    duplicate: duplicate ?? undefined,
    annotate,
  }
}
