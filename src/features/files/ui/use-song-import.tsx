import { useNavigate } from '@tanstack/react-router'
import { useRef, useState, type ReactNode } from 'react'
import {
  flowCasts,
  useSongsRepository,
  type Entry,
  type PieceId,
  type SharedSong,
} from '@/entities/piece'
import { createVisitState } from '@/shared/lib'
import { LAPTOP, useFileChooser, useHeldWhile, useMediaQuery, useReportError } from '@piano/ui/lib'
import {
  readSongFiles,
  songOfSources,
  SONG_FILE_TYPES,
  type SongFile,
} from '../model/read-song-files'
import { MIDI_IMPORT, songOfMidi, type MidiImportChoice } from '../model/song-of-midi'
import type { SongFileResult } from '../model/song-of-music-xml'
import { ImportSheet, type ImportState } from './ImportSheet'
import { PasteSheet } from './PasteSheet'

interface Pasting {
  readonly open: boolean
  readonly text: string
  readonly name: string | null
}

const NOT_PASTING: Pasting = { open: false, text: '', name: null }

const usePasting = createVisitState<Pasting>()

interface FileImport {
  readonly choose: () => void
  readonly importFiles: (files: readonly SongFile[]) => void
  readonly view: ReactNode
}

interface Landed {
  readonly song: Entry | undefined
  readonly open: () => void
}

export function useSongImport(keep: (song: SharedSong) => PieceId | null): FileImport {
  const navigate = useNavigate()
  const songs = useSongsRepository()
  return useFileImport('song', (song) => {
    const id = keep(song)
    return {
      song: id === null ? undefined : songs.item(id),
      open: () => {
        if (id !== null) void navigate({ to: '/songs/$pieceId', params: { pieceId: id } })
      },
    }
  })
}

export function useFileImport(
  into: 'song' | 'version',
  land: (song: SharedSong) => Landed,
): FileImport {
  const report = useReportError()
  const [state, setState] = useState<ImportState>({ kind: 'idle' })
  const [made, setMade] = useState<Landed | null>(null)
  const [pasting, setPasting] = usePasting(into, NOT_PASTING)
  const laptop = useHeldWhile(pasting.open, useMediaQuery(LAPTOP))
  const reading = useRef(0)
  const importFiles = (files: readonly SongFile[]) => {
    if (files.length === 0) return
    const name = files.map((file) => file.name).join(', ')
    const ticket = (reading.current += 1)
    setState({ kind: 'reading', name })
    void readSongFiles(files).then((read) => {
      if (ticket !== reading.current) return
      if (read.ok === 'midi') {
        setState({ kind: 'midi', name, source: read.name, file: read.file, choice: MIDI_IMPORT })
        return
      }
      if (read.ok === 'printed') {
        setState({
          kind: 'printed',
          name,
          ...(read.title ? { title: read.title } : {}),
          sources: read.sources,
          named: read.named,
          concert: new Set(),
        })
        return
      }
      finish(name, read)
    })
  }
  const finish = (name: string, read: SongFileResult) => {
    if (!read.ok) {
      if ('thrown' in read) report(read.thrown, window.location.pathname)
      setState({ kind: 'failed', name: read.file ?? name, problem: read.problem })
      return
    }
    const landed = land(read.song)
    setMade(landed)
    setState({
      kind: 'done',
      song: landed.song,
      title: read.song.title,
      movements: flowCasts(read.song.music).length,
      leftOut: read.leftOut,
    })
  }
  const chooseMidi = (choice: MidiImportChoice) =>
    setState((now) => (now.kind === 'midi' ? { ...now, choice } : now))
  const importMidi = () => {
    if (state.kind !== 'midi') return
    finish(state.name, songOfMidi(state.file, state.source, state.choice))
  }
  const choosePrinted = (part: number, concert: boolean) =>
    setState((now) => {
      if (now.kind !== 'printed') return now
      const next = new Set(now.concert)
      if (concert) next.add(part)
      else next.delete(part)
      return { ...now, concert: next }
    })
  const importPrinted = () => {
    if (state.kind !== 'printed') return
    finish(state.name, songOfSources(state, state.concert))
  }
  const picker = useFileChooser({ accept: SONG_FILE_TYPES, several: true, onChoose: importFiles })
  const choose = () => setState({ kind: 'choosing' })
  const view = (
    <>
      {picker.input}
      <ImportSheet
        into={into}
        state={state}
        onChoose={picker.open}
        onPaste={() => {
          setState({ kind: 'idle' })
          setPasting((now) => ({ ...now, open: true }))
        }}
        onMidiChoice={chooseMidi}
        onImportMidi={importMidi}
        onPrinted={choosePrinted}
        onImportPrinted={importPrinted}
        onClose={() => {
          reading.current += 1
          setState({ kind: 'idle' })
        }}
        onOpen={() => {
          setState({ kind: 'idle' })
          made?.open()
        }}
      />
      <PasteSheet
        open={pasting.open}
        text={pasting.text}
        name={pasting.name}
        wide={laptop}
        onText={(text) => setPasting((now) => ({ ...now, text }))}
        onName={(name) => setPasting((now) => ({ ...now, name }))}
        onBack={() => {
          setPasting((now) => ({ ...now, open: false }))
          setState({ kind: 'choosing' })
        }}
        onClose={() => setPasting((now) => ({ ...now, open: false }))}
        onCreate={({ song }) => {
          const { open } = land(song)
          setPasting(NOT_PASTING)
          open()
        }}
      />
    </>
  )
  return { choose, importFiles, view }
}
