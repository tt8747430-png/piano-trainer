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
import { MIDI_IMPORT, type MidiImportChoice } from '../model/midi-import'
import type { ReadFilesResult, SongFile } from '../model/read-song-files'
import { SONG_FILE_TYPES } from '../model/song-file-types'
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
  const take = async (name: string, read: () => Promise<ReadFilesResult>) => {
    const ticket = (reading.current += 1)
    setState({ kind: 'reading', name })
    const found = await read().catch((thrown: unknown): ReadFilesResult => {
      report(thrown, window.location.pathname)
      return { ok: false, problem: 'not-read' }
    })
    if (ticket !== reading.current) return
    if (found.ok === 'midi') {
      setState({ kind: 'midi', name, source: found.name, file: found.file, choice: MIDI_IMPORT })
      return
    }
    if (found.ok === 'printed') {
      setState({
        kind: 'printed',
        name,
        ...(found.title ? { title: found.title } : {}),
        sources: found.sources,
        named: found.named,
        concert: new Set(),
      })
      return
    }
    finish(name, found)
  }
  const importFiles = (files: readonly SongFile[]) => {
    if (files.length === 0) return
    void take(files.map((file) => file.name).join(', '), async () => {
      const { readSongFiles } = await import('../model/read-song-files')
      return readSongFiles(files)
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
    const { name, file, source, choice } = state
    void take(name, async () => {
      const { songOfMidi } = await import('../model/song-of-midi')
      return songOfMidi(file, source, choice)
    })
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
    const { name, concert, ...sources } = state
    void take(name, async () => {
      const { songOfSources } = await import('../model/read-song-files')
      return songOfSources(sources, concert)
    })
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
