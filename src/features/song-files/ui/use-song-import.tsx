import { useNavigate } from '@tanstack/react-router'
import { useRef, useState, type ReactNode } from 'react'
import { useLibraryStoreApi, type FolderId } from '@/entities/library'
import { usePiecesStoreApi, type OwnSongId } from '@/entities/piece'
import { importSong } from '../import-song'
import { readSongFile, SONG_FILE_TYPES } from '../model/read-song-file'
import { ImportSheet, type ImportState } from './ImportSheet'

export function useSongImport(folder: FolderId | null): {
  choose: () => void
  importFile: (file: File) => void
  view: ReactNode
} {
  const pieces = usePiecesStoreApi()
  const library = useLibraryStoreApi()
  const navigate = useNavigate()
  const picker = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<ImportState>({ kind: 'idle' })
  const [made, setMade] = useState<OwnSongId | null>(null)
  const reading = useRef(0)
  const openSong = (id: OwnSongId) =>
    void navigate({ to: '/songs/$pieceId', params: { pieceId: id } })
  const importFile = (file: File) => {
    const ticket = (reading.current += 1)
    setState({ kind: 'reading', name: file.name })
    void readSongFile(file).then((read) => {
      if (ticket !== reading.current) return
      if (!read.ok) {
        setState({ kind: 'failed', name: file.name, problem: read.problem })
        return
      }
      const id = importSong(pieces, library, read.song, folder)
      setMade(id)
      setState({ kind: 'done', title: read.song.title, leftOut: read.leftOut })
    })
  }
  const pick = () => picker.current?.click()
  const choose = () => setState({ kind: 'choosing' })
  const view = (
    <>
      <input
        ref={picker}
        type="file"
        accept={SONG_FILE_TYPES}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const [file] = event.target.files ?? []
          event.target.value = ''
          if (file) importFile(file)
        }}
      />
      <ImportSheet
        state={state}
        onChoose={pick}
        onClose={() => {
          reading.current += 1
          setState({ kind: 'idle' })
        }}
        onOpen={() => {
          setState({ kind: 'idle' })
          if (made) openSong(made)
        }}
      />
    </>
  )
  return { choose, importFile, view }
}
