import { describe, expect, it } from 'vitest'
import { readMusicXml } from '@/shared/lib/musicxml'
import { MIDI_DIVISION, noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { readSong } from '../testing/read-song'
import { readMidiFile } from '@/shared/lib/read-midi-file'
import { songOfMidi } from './song-of-midi'

const QUARTER = MIDI_DIVISION

const verseThenChorus = () => {
  const starts = [
    ...Array.from({ length: 6 }, (_, bar) => bar * 3),
    ...Array.from({ length: 2 }, (_, bar) => 18 + bar * 4),
  ]
  const notes = starts.map((start) => ({
    key: 72,
    on: start * QUARTER,
    off: (start + 3) * QUARTER,
    velocity: 80,
  }))
  return readSong(
    songOfMidi(
      readMidiFile(
        standardMidiFile([
          {
            events: [
              { kind: 'time', count: 3, unit: 4, click: 24, tick: 0 },
              { kind: 'time', count: 4, unit: 4, click: 24, tick: 18 * QUARTER },
              ...noteEvents(notes, 0),
            ],
            end: 26 * QUARTER,
          },
        ]),
      ),
      'song.mid',
    ),
  ).song.music
}

const names = (overrides: Partial<SongFileNames> = {}): SongFileNames => ({
  title: 'Morning Hymn',
  headings: [],
  staffNames: [],
  piano: 'Piano',
  ...overrides,
})

describe('musicXmlOf', () => {
  it('writes the title and every credit', () => {
    const file = readMusicXml(
      musicXmlOf(
        verseThenChorus(),
        names({
          subtitle: 'For four hands',
          composer: 'J. Composer',
          lyricist: 'W. Poet',
          arranger: 'A. Arranger',
          translator: 'T. Translator',
          rights: '© 2026',
          source: 'Hymnal, 12',
        }),
      ),
    )

    expect(file).toMatchObject({
      title: 'Morning Hymn',
      subtitle: 'For four hands',
      composer: 'J. Composer',
      lyricist: 'W. Poet',
      arranger: 'A. Arranger',
      translator: 'T. Translator',
      rights: '© 2026',
      source: 'Hymnal, 12',
    })
  })

  it('heads each section at its first bar', () => {
    const file = readMusicXml(
      musicXmlOf(verseThenChorus(), names({ headings: ['Verse', 'Chorus'] })),
    )

    expect(file.bars.map((bar) => bar.rehearsal)).toEqual([
      'Verse',
      ...Array(5).fill(undefined),
      'Chorus',
      undefined,
    ])
  })

  it('writes no heading for a song of one section', () => {
    const oneSection = readSong(
      songOfMidi(
        readMidiFile(
          standardMidiFile([
            {
              events: noteEvents([{ key: 72, on: 0, off: 4 * QUARTER, velocity: 80 }], 0),
              end: 4 * QUARTER,
            },
          ]),
        ),
        'song.mid',
      ),
    ).song.music
    const file = readMusicXml(musicXmlOf(oneSection, names({ headings: ['Verse'] })))

    expect(file.bars.some((bar) => bar.rehearsal !== undefined)).toBe(false)
  })

  it('writes no heading the song does not have', () => {
    const file = readMusicXml(musicXmlOf(verseThenChorus(), names({ headings: ['', ''] })))

    expect(file.bars.some((bar) => bar.rehearsal !== undefined)).toBe(false)
  })

  it('starts a new line of music where each line and each section of the song starts', () => {
    const file = readMusicXml(musicXmlOf(verseThenChorus(), names()))

    expect(file.bars.flatMap((bar, index) => (bar.systemStart ? [index] : []))).toEqual([4, 6])
  })
})
