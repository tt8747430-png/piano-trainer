import { readMidiFile } from '@/shared/lib/read-midi-file'
import { writeZip } from '@/shared/lib/zip'
import { describe, expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { musicXmlToMscx, writeMscz, writeMxl } from '@/shared/lib/musicxml'
import { noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { readSongFiles } from './read-song-files'

const encode = (text: string) => new TextEncoder().encode(text)

const utf16 = (text: string) =>
  Uint8Array.from([
    0xff,
    0xfe,
    ...[...text].flatMap((c) => [c.charCodeAt(0) & 0xff, c.charCodeAt(0) >> 8]),
  ])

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
  it.each([
    ['what-a-friend-we-have-in-jesus.musicxml', 'What a friend we have in jesus'],
    ['bwv_846__prelude.musicxml', 'Bwv 846 prelude'],
    ['тихая_ночь.musicxml', 'Тихая ночь'],
    ['Saint-Saëns The Swan.musicxml', 'Saint-Saëns The Swan'],
  ])('names a song without a title by its file, as words: %s', async (file, title) => {
    expect((await importedSong(file, encode(score()))).title).toBe(title)
  })

  it('keeps the title written in the score as it is', async () => {
    const named = encode(score({ title: 'Ave-Maria' }))
    expect((await importedSong('x.musicxml', named)).title).toBe('Ave-Maria')
  })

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

  it.each([
    ['1', '1.14', 'old-musescore'],
    ['2', '2.06', 'old-musescore'],
    ['3', '3.02', undefined],
  ])('tells a MuseScore %s file by its version', async (_, version, problem) => {
    const mscx = `<museScore version="${version}"><Score><Part><Staff id="1"/></Part><Staff id="1"><Measure><voice><Chord><durationType>whole</durationType><Note><pitch>60</pitch><tpc>14</tpc></Note></Chord></voice></Measure></Staff></Score></museScore>`
    const read = await readSongFiles([fileOf('old.mscx', encode(mscx))])

    expect('problem' in read ? read.problem : undefined).toBe(problem)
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

    expect(await readSongFiles([fileOf('song.txt', bytes)])).toEqual({
      ok: 'midi',
      name: 'song.txt',
      file: readMidiFile(bytes),
    })
  })

  it('calls a MIDI file in a .zip by its own name', async () => {
    const data = standardMidiFile([
      { events: noteEvents([{ key: 60, on: 0, off: 480, velocity: 80 }], 0), end: 480 },
    ])
    const zip = await writeZip([{ name: 'songs/nocturne.mid', data }])

    expect(await readSongFiles([fileOf('download.zip', zip)])).toMatchObject({
      ok: 'midi',
      name: 'nocturne.mid',
    })
  })

  it('names a MIDI file that holds no notes before asking how to import it', async () => {
    const cut = standardMidiFile([]).slice(0, 14)
    expect(await readSongFiles([fileOf('cut.mid', cut)])).toEqual({
      ok: false,
      problem: 'not-a-score',
    })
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

  it.each([
    [
      'a note on staff 1,000,000,000',
      '<type>whole</type>',
      '<type>whole</type><staff>1000000000</staff>',
    ],
    [
      'a part of 1,000,000,000 staves',
      '<divisions>1</divisions>',
      '<divisions>1</divisions><staves>1000000000</staves>',
    ],
    ['a character that does not exist', '<part-name>Piano', '<part-name>Piano&#99999999;'],
  ])('reads the notes of a damaged score: %s', async (_, sound, damaged) => {
    const song = await importedSong('damaged.musicxml', encode(score().replace(sound, damaged)))
    expect(song.notes).toEqual([72])
  })

  it('names a score with a note 1,000,000,000 beats long as broken', async () => {
    const damaged = score().replace('<duration>4<', '<duration>1000000000<')
    expect(await readSongFiles([fileOf('damaged.musicxml', encode(damaged))])).toEqual({
      ok: false,
      problem: 'broken',
    })
  })

  it.each([
    ['UTF-16', 'utf-16', (text: string) => utf16(text)],
    ['Latin-1', 'iso-8859-1', (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0))],
  ])('reads a score written in %s', async (_, encoding, written) => {
    const text = score({ title: 'Für Elise' }).replace('UTF-8', encoding)
    const song = await importedSong('finale.xml', written(text))
    expect(song).toEqual({ title: 'Für Elise', notes: [72] })
  })

  it('names a MuseScore file with an impossible length as broken', async () => {
    const mscx = musicXmlToMscx(score())
    const damaged = mscx.replace(
      /<durationType>\w+<\/durationType>/,
      '<durationType>half</durationType><dots>1000000000</dots>',
    )
    const read = await readSongFiles([fileOf('damaged.mscx', encode(damaged))])
    expect(read.ok === false ? read.problem : read.ok).toBe('broken')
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
