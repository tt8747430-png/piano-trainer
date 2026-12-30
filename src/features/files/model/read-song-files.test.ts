import { describe, expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { musicXmlToMscx, writeMscz, writeMxl } from '@/shared/lib/musicxml'
import { noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { readSongFiles } from './read-song-files'

const encode = (text: string) => new TextEncoder().encode(text)

const fileOf = (name: string, bytes: Uint8Array) => ({
  name,
  size: bytes.length,
  arrayBuffer: async () => bytes.slice().buffer,
})

const score = ({
  title,
  notes = 1,
  part = 'Piano',
}: { title?: string; notes?: number; part?: string } = {}) =>
  '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0">' +
  (title ? `<work><work-title>${title}</work-title></work>` : '') +
  `<part-list><score-part id="P1"><part-name>${part}</part-name></score-part></part-list><part id="P1">` +
  Array.from(
    { length: notes },
    (_, bar) =>
      `<measure number="${bar + 1}">` +
      (bar === 0
        ? '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>'
        : '') +
      '<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note></measure>',
  ).join('') +
  '</part></score-partwise>'

const importedSong = async (name: string, bytes: Uint8Array) => {
  const read = await readSongFiles([fileOf(name, bytes)])
  if (read.ok !== true) throw new Error(`${name} did not import: ${JSON.stringify(read)}`)
  const draft = readDraft(read.song.music)
  const notes = [
    ...draft.staves.flatMap((staff) => staff.notes),
    ...draft.hands.rh,
    ...draft.hands.lh,
  ]
  return { title: read.song.title, notes: notes.map((n) => n.midi) }
}

describe('readSongFiles', () => {
  it('refuses a file over 20 MB without reading it', async () => {
    const huge = {
      name: 'huge.musicxml',
      size: 20 * 1024 * 1024 + 1,
      arrayBuffer: () => Promise.reject(new Error('read')),
    }

    expect(await readSongFiles([huge])).toEqual({ ok: false, problem: 'too-large' })
  })

  it.each([
    ['damaged', fileOf('bad.musicxml', encode('<nope')), 'broken'],
    ['no score', fileOf('bad.musicxml', encode('Dear all')), 'not-a-score'],
    ['too large', { ...fileOf('bad.musicxml', encode('')), size: 21 * 1024 * 1024 }, 'too-large'],
  ])('names the one file of several that is %s', async (_, bad, problem) => {
    const good = ['a.musicxml', 'c.musicxml'].map((name) => fileOf(name, encode(score())))

    expect(await readSongFiles([...good, bad])).toMatchObject({ problem, file: 'bad.musicxml' })
  })

  it('says a file the browser cannot read was not read', async () => {
    const gone = {
      name: 'moved.musicxml',
      size: 10,
      arrayBuffer: () => Promise.reject(new DOMException('The file was moved', 'NotReadableError')),
    }

    expect(await readSongFiles([gone])).toEqual({ ok: false, problem: 'not-read' })
  })

  it('names a broken archive as broken', async () => {
    const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3, 4])

    expect(await readSongFiles([fileOf('song.mxl', zip)])).toEqual({ ok: false, problem: 'broken' })
  })

  it('names a file that holds no score', async () => {
    expect(await readSongFiles([fileOf('notes.txt', encode('Remember the milk'))])).toEqual({
      ok: false,
      problem: 'not-a-score',
    })
  })

  it('knows a MIDI file by its bytes, whatever it is called', async () => {
    const bytes = standardMidiFile([
      { events: noteEvents([{ key: 60, on: 0, off: 480, velocity: 80 }], 0), end: 480 },
    ])

    expect(await readSongFiles([fileOf('song.txt', bytes)])).toEqual({ ok: 'midi', bytes })
  })

  it('reads MusicXML that starts with a byte-order mark and blank lines', async () => {
    const song = await importedSong('song.musicxml', encode(`\uFEFF\n\n  ${score()}`))

    expect(song.notes).toEqual([72])
  })

  it('reads compressed MusicXML', async () => {
    expect((await importedSong('song.mxl', await writeMxl(score()))).notes).toEqual([72])
  })

  it('reads a zipped MuseScore score', async () => {
    const bytes = await writeMscz(musicXmlToMscx(score({ title: 'Evening' })))

    expect(await importedSong('song.mscz', bytes)).toEqual({ title: 'Evening', notes: [72] })
  })

  it('keeps the title written in the score', async () => {
    expect(
      (await importedSong('file name.musicxml', encode(score({ title: 'Evening' })))).title,
    ).toBe('Evening')
  })

  it('titles a score that has none after its file name, without the extension', async () => {
    expect((await importedSong('Morning Hymn.musicxml', encode(score()))).title).toBe(
      'Morning Hymn',
    )
  })

  it('asks how to read a part named for a transposing instrument', async () => {
    const read = await readSongFiles([
      fileOf('duet.musicxml', encode(score({ part: 'Clarinet in B♭' }))),
    ])

    expect(read).toMatchObject({ ok: 'printed', named: [{ part: 0, name: 'Clarinet in B♭' }] })
  })

  it('refuses a score with more than 20,000 notes', async () => {
    expect(
      await readSongFiles([fileOf('long.musicxml', encode(score({ notes: 20_001 })))]),
    ).toEqual({
      ok: false,
      problem: 'too-large',
    })
  }, 30_000)
})
