import { expect, it } from 'vitest'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES: SongFileNames = { title: 'Prelude', headings: [], staffNames: [], piano: 'Piano' }

const PRELUDE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  hands: { rh: 'C5/4 | D5/4 | E5/4 | F5/4', lh: 'C3/4 | D3/4 | E3/4 | F3/4' },
  staves: [
    {
      clef: 'treble',
      notes: 'r/4 | C6/4',
      extra: { hand: 'rh', side: 'above', bars: [{ first: 1, last: 2 }] },
    },
    {
      clef: 'bass',
      notes: 'r/4 | r/4 | C2/4',
      extra: { hand: 'lh', side: 'above', bars: [{ first: 2, last: 2 }] },
    },
  ],
}

const read = (xml: string) => {
  const { staves, hands, leadSheet } = readDraft(
    readSong(songOfMusicXml(xml, 'again.musicxml')).song.music,
  )
  return {
    leadSheet,
    hands: [hands.rh, hands.lh].map((notes) => notes.map(({ midi }) => midi)),
    staves: staves.map(({ name, clef, extra, notes }) => ({
      name,
      clef,
      extra,
      notes: notes.map(({ midi, startTick }) => [midi, startTick]),
    })),
  }
}

const written = readDraft(PRELUDE)
const kept = {
  leadSheet: false,
  hands: [written.hands.rh, written.hands.lh].map((notes) => notes.map(({ midi }) => midi)),
  staves: written.staves.map(({ clef, extra, notes }) => ({
    name: undefined,
    clef,
    extra,
    notes: notes.map(({ midi, startTick }) => [midi, startTick]),
  })),
}

it('keeps the extra piano staves and their bars through MusicXML, in one part', () => {
  const xml = musicXmlOf(PRELUDE, NAMES)
  expect(xml.match(/<score-part /g)).toHaveLength(1)
  expect(xml).toContain('<staves>4</staves>')
  expect(read(xml)).toEqual(kept)
})

it('hides an extra piano staff where it is empty in a MuseScore file, and reads it back', () => {
  const mscx = musicXmlToMscx(musicXmlOf(PRELUDE, NAMES))
  expect(mscx.match(/<hideWhenEmpty>1/g)).toHaveLength(2)
  const [above, left] = kept.staves
  expect(read(mscxToMusicXml(mscx))).toEqual({
    ...kept,
    staves: [
      { ...above, extra: { hand: 'rh', side: 'above', bars: [{ first: 1, last: 1 }] } },
      left,
    ],
  })
})

it('keeps an extra piano staff that shows in every bar', () => {
  const [above] = PRELUDE.staves ?? []
  if (!above) throw new Error('the prelude has an extra staff')
  const extra = { hand: 'rh', side: 'above', bars: [{ first: 0, last: 3 }] } as const
  const whole: PieceMusic = { ...PRELUDE, staves: [{ ...above, extra }] }
  const again = read(musicXmlOf(whole, NAMES))
  expect(again.hands).toEqual(kept.hands)
  expect(again.staves).toMatchObject([{ extra, notes: [[84, 40320]] }])
})

it('keeps both hands in their place beside an empty extra staff in a MuseScore file', () => {
  const [above] = PRELUDE.staves ?? []
  if (!above) throw new Error('the prelude has an extra staff')
  const extra = { hand: 'rh', side: 'above', bars: [{ first: 0, last: 3 }] } as const
  const empty: PieceMusic = { ...PRELUDE, staves: [{ ...above, notes: 'r/4', extra }] }
  const again = read(mscxToMusicXml(musicXmlToMscx(musicXmlOf(empty, NAMES))))
  expect(again.hands).toEqual(kept.hands)
})

const detailed = (shown: 'yes' | 'no') =>
  `<attributes>${[1, 2].map((number) => `<staff-details number="${number}" print-object="${shown}"/>`).join('')}</attributes>`
const wholes = (...staves: readonly number[]) =>
  staves
    .map(
      (staff) =>
        `<note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><voice>${staff}</voice><staff>${staff}</staff></note>`,
    )
    .join('<backup><duration>4</duration></backup>')
const measured = (...bars: readonly string[]) =>
  bars
    .map(
      (bar, index) =>
        `<measure number="${index + 1}">${index === 0 ? '<attributes><divisions>1</divisions></attributes>' : ''}${bar}</measure>`,
    )
    .join('')

it.each([
  ['a song whose piano hides for its first bar', detailed('yes'), false],
  ['a lead sheet whose piano hides throughout', '', true],
])('reads %s', (_, later, leadSheet) => {
  const xml = `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part><score-part id="P2"><part-name>Piano</part-name></score-part></part-list>
<part id="P1">${measured(wholes(1), wholes(1))}</part>
<part id="P2">${measured('<attributes><staves>2</staves></attributes>' + detailed('no') + wholes(1, 2), later + wholes(1, 2))}</part></score-partwise>`

  expect(read(xml).leadSheet).toBe(leadSheet)
})
