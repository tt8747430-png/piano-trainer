import { describe, expect, it } from 'vitest'
import {
  flowCasts,
  flowOf,
  focusFlow,
  playersOf,
  readDraft,
  renameFlow,
  splitFlow,
  type PieceMusic,
} from '@/entities/piece'
import { writeMxl } from '@/shared/lib/musicxml'
import { writeZip } from '@/shared/lib/zip'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { readSongFiles } from './read-song-files'

const encode = (text: string) => new TextEncoder().encode(text)
const fileOf = (name: string, bytes: Uint8Array) => ({
  name,
  size: bytes.length,
  arrayBuffer: async () => bytes.slice().buffer,
})

const NAMES: SongFileNames = { title: 'Suite', headings: [], staffNames: [], piano: 'Piano' }
const piano = (rh: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh, lh: 'C3/1' },
})
const duet = (tune: string): PieceMusic => ({
  ...piano('E5/1'),
  staves: [{ name: 'Flute', notes: tune }],
})
const xml = (music: PieceMusic, names: Partial<SongFileNames> = {}) =>
  encode(musicXmlOf(music, { ...NAMES, ...names }))

const imported = async (...files: ReturnType<typeof fileOf>[]) => {
  const read = await readSongFiles(files)
  if (read.ok !== true) throw new Error(`Not imported: ${JSON.stringify(read)}`)
  return read.song
}
const heard = (music: PieceMusic, id: string) => {
  const draft = readDraft(focusFlow(music, id))
  return {
    staves: draft.staves.map((staff) => staff.notes.map((note) => note.midi)),
    rh: draft.hands.rh.map((note) => note.midi),
  }
}

describe('several files as the movements of one song', () => {
  it('brings back every movement of a song exported as a .zip', async () => {
    const split = splitFlow(
      {
        ...piano('C5/1 | G5/1'),
        lines: ['{verse} C G'],
        hands: { rh: 'C5/1 | G5/1', lh: 'C3/1 | G3/1' },
      },
      1,
    )
    const song = renameFlow(split, flowOf(split).id, 'Finale')
    const zip = await writeZip(
      await Promise.all(
        flowCasts(song).map(async (cast, at) => ({
          name: `Suite ${at + 1}.mxl`,
          data: await writeMxl(
            musicXmlOf(focusFlow(song, cast.id), {
              ...NAMES,
              ...(cast.title ? { movement: cast.title } : {}),
            }),
          ),
        })),
      ),
    )
    const read = await imported(fileOf('Suite.zip', zip))
    expect(read.title).toBe('Suite')
    expect(flowCasts(read.music)).toEqual([{ id: 'f1' }, { id: 'f2', title: 'Finale' }])
    expect(heard(read.music, 'f1').rh).toEqual([72])
    expect(heard(read.music, 'f2').rh).toEqual([79])
  })

  it('puts chosen files in the order of their numbers', async () => {
    const read = await imported(
      fileOf('Suite 10.musicxml', xml(piano('G5/1'), { title: 'Suite 10' })),
      fileOf('Suite 2.musicxml', xml(piano('C5/1'), { title: 'Suite 2' })),
    )
    expect(read.title).toBe('Suite')
    expect(heard(read.music, 'f1').rh).toEqual([72])
    expect(heard(read.music, 'f2').rh).toEqual([79])
  })

  it('follows a MusicXML opus for the order and the title', async () => {
    const opus =
      '<?xml version="1.0"?><opus version="4.0" xmlns:xlink="http://www.w3.org/1999/xlink"><title>Two Pieces</title><score xlink:href="b.musicxml"/><score xlink:href="a%20one.musicxml"/></opus>'
    const zip = await writeZip([
      { name: 'set/a one.musicxml', data: xml(piano('C5/1')) },
      { name: 'set/b.musicxml', data: xml(piano('G5/1')) },
      { name: 'set/opus.xml', data: encode(opus) },
    ])
    const read = await imported(fileOf('pieces.zip', zip))
    expect(read.title).toBe('Two Pieces')
    expect(heard(read.music, 'f1').rh).toEqual([79])
  })

  it('leaves out of a movement the players its file has no part for', async () => {
    const read = await imported(
      fileOf('1.musicxml', xml(piano('C5/1'))),
      fileOf('2.musicxml', xml(duet('A5/1'), { staffNames: ['Flute'] })),
    )
    expect(playersOf(read.music)).toHaveLength(2)
    expect(flowCasts(read.music)[0]?.players).toEqual(['piano'])
    expect(heard(read.music, 'f1')).toEqual({ staves: [[]], rh: [72] })
    expect(heard(read.music, 'f2')).toEqual({ staves: [[81]], rh: [76] })
  })

  it('says so when the files are for different instruments', async () => {
    const choir: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      leadSheet: true,
      staves: ['Soprano', 'Alto', 'Tenor'].map((name) => ({ name, notes: 'C5/1' })),
    }
    const read = await readSongFiles([
      fileOf('1.musicxml', xml(piano('C5/1'))),
      fileOf('2.musicxml', xml(choir, { staffNames: ['Soprano', 'Alto', 'Tenor'] })),
    ])
    expect(read).toEqual({ ok: false, problem: 'different-players' })
  })
})
