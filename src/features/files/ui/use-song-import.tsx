import { useNavigate } from '@tanstack/react-router'
import { useRef, useState, type ReactNode } from 'react'
import type { PieceId, SharedSong } from '@/entities/piece'
import { createVisitState } from '@/shared/lib'
import { LAPTOP, useHeldWhile, useMediaQuery } from '@piano/ui/lib'
import { useReportError } from '@/shared/lib/error-reports'
import { readSongFiles, songOfSources, SONG_FILE_TYPES } from '../model/read-song-files'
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
  readonly importFiles: (files: readonly File[]) => void
  readonly view: ReactNode
}

export function useSongImport(keep: (song: SharedSong) => PieceId | null): FileImport {
  const navigate = useNavigate()
  return useFileImport('song', (song) => {
    const id = keep(song)
    return () => {
      if (id !== null) void navigate({ to: '/songs/$pieceId', params: { pieceId: id } })
    }
  })
}

export function useFileImport(
  into: 'song' | 'version',
  land: (song: SharedSong) => () => void,
): FileImport {
  const report = useReportError()
  const picker = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<ImportState>({ kind: 'idle' })
  const [made, setMade] = useState<{ readonly open: () => void } | null>(null)
  const [pasting, setPasting] = usePasting(into, NOT_PASTING)
  const laptop = useHeldWhile(pasting.open, useMediaQuery(LAPTOP))
  const reading = useRef(0)
  const importFiles = (files: readonly File[]) => {
    if (files.length === 0) return
    const name = files.map((file) => file.name).join(', ')
    const ticket = (reading.current += 1)
    setState({ kind: 'reading', name })
    void readSongFiles(files).then((read) => {
      if (ticket !== reading.current) return
      if (read.ok === 'midi') {
        setState({ kind: 'midi', name, bytes: read.bytes, choice: MIDI_IMPORT })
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
      setState({ kind: 'failed', name, problem: read.problem })
      return
    }
    setMade({ open: land(read.song) })
    setState({ kind: 'done', title: read.song.title, leftOut: read.leftOut })
  }
  const chooseMidi = (choice: MidiImportChoice) =>
    setState((now) => (now.kind === 'midi' ? { ...now, choice } : now))
  const importMidi = () => {
    if (state.kind !== 'midi') return
    finish(state.name, songOfMidi(state.bytes, state.name, state.choice))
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
  const pick = () => picker.current?.click()
  const choose = () => setState({ kind: 'choosing' })
  const view = (
    <>
      <input
        ref={picker}
        type="file"
        multiple
        accept={SONG_FILE_TYPES}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])]
          event.target.value = ''
          importFiles(files)
        }}
      />
      <ImportSheet
        into={into}
        state={state}
        onChoose={pick}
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
          const open = land(song)
          setPasting(NOT_PASTING)
          open()
        }}
      />
    </>
  )
  return { choose, importFiles, view }
}
