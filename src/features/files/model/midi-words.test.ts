import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { midiBytes, played, said, tempoAt } from '../testing/midi-bytes'
import { readSong } from '../testing/read-song'
import { readMidiFile } from '@/shared/lib/read-midi-file'
import { songOfMidi } from './song-of-midi'

const QUARTER = 480
const BAR = 4 * QUARTER
const quarters = (key: number, count: number, channel = 0) =>
  Array.from({ length: count }, (_, i) =>
    played(key, i * QUARTER, (i + 1) * QUARTER, channel),
  ).flat()

const imported = (...[division, ...tracks]: Parameters<typeof midiBytes>) => {
  const { song, leftOut } = readSong(
    songOfMidi(readMidiFile(midiBytes(division, ...tracks)), 'ave_maria.mid'),
  )
  return { title: song.title, leftOut, draft: readDraft(song.music) }
}

it.each([
  [
    'the song on a track without notes',
    [[said('name', 0, 'Nocturne')], quarters(60, 4)],
    'Nocturne',
  ],
  ['the song on the only track', [[said('name', 0, 'Nocturne'), ...quarters(60, 4)]], 'Nocturne'],
  [
    'an instrument on the only track',
    [[said('name', 0, 'Grand Piano'), ...quarters(60, 4)]],
    'Ave maria',
  ],
  [
    'an instrument on the first of two tracks',
    [
      [said('name', 0, 'Violin'), ...quarters(72, 4)],
      [said('name', 0, 'Cello'), ...quarters(48, 4, 1)],
    ],
    'Ave maria',
  ],
])('takes the title from a name that is %s', (_, tracks, title) => {
  expect(imported(QUARTER, ...tracks).title).toBe(title)
})

it('puts sung words on the notes they fall on, and counts a word with no note', () => {
  const { draft, leftOut } = imported(
    QUARTER,
    [],
    [
      said('name', 0, 'Voice'),
      ...quarters(72, 4),
      said('lyric', 0, 'Glo'),
      said('lyric', QUARTER, 'ria '),
      said('lyric', 2 * QUARTER, '\rin '),
      said('lyric', 9 * BAR, 'late'),
    ],
    [said('name', 0, 'Piano'), ...quarters(64, 4, 1)],
  )
  expect(draft.staves[0]?.notes.map((n) => n.lyrics)).toEqual([
    [{ text: 'Glo', hyphen: true, held: 0 }],
    [{ text: 'ria', hyphen: false, held: 0 }],
    [{ text: 'in', hyphen: false, held: 0 }],
    undefined,
  ])
  expect(draft.lyricsOn).toBe(0)
  expect(draft.hands.rh.some((n) => n.lyrics)).toBe(false)
  expect(leftOut).toEqual({ words: 1 })
})

it('opens a section at each marker on a bar line, and counts one inside a bar', () => {
  const { draft, leftOut } = imported(
    QUARTER,
    [
      said('marker', 0, 'Verse'),
      said('marker', 2 * BAR, 'Chorus'),
      said('marker', 3 * BAR, 'Piano interlude'),
      said('marker', 3 * BAR + QUARTER, 'here'),
    ],
    quarters(60, 16),
  )
  expect(
    draft.sections.map(({ mark, systems }) => [mark.kind, mark.label, systems.flat().length]),
  ).toEqual([
    ['verse', undefined, 2],
    ['chorus', undefined, 1],
    ['part', 'Piano interlude', 1],
  ])
  expect(leftOut).toEqual({ words: 1 })
})

it.each([96, 120])('keeps thirty-seconds in a file of %i ticks a quarter', (division) => {
  const step = division / 8
  const { draft } = imported(
    division,
    Array.from({ length: 8 }, (_, i) => played(72 + i, i * step, (i + 1) * step)).flat(),
  )
  expect(draft.hands.rh.map((n) => n.startTick)).toEqual(
    Array.from({ length: 8 }, (_, i) => (i * TICKS_PER_BEAT) / 8),
  )
})

it.each([
  ['later in the song', [tempoAt(BAR, 90)], 120, [{ tempo: 90 }]],
  ['twice at the start', [tempoAt(0, 100), tempoAt(0, 90)], 90, undefined],
])('takes a tempo written %s as it plays', (_, tempos, opening, second) => {
  const { draft, leftOut } = imported(QUARTER, tempos, quarters(60, 8))
  expect(draft.tempo).toBe(opening)
  expect(draft.sections.flatMap(({ systems }) => systems.flat())[1]?.tempoChanges).toEqual(second)
  expect(leftOut).toEqual({})
})
