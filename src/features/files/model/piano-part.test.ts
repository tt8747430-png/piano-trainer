import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { readSong } from '../testing/read-song'
import { songOfMusicXml } from './song-of-music-xml'

interface TwoStaves {
  readonly name: string
  readonly step: string
  readonly clefs: readonly [upper: string, lower: string]
}

const PIANO_CLEFS = [
  '<clef number="1"><sign>G</sign><line>2</line></clef>',
  '<clef number="2"><sign>F</sign><line>4</line></clef>',
] as const
const TWO_TREBLES = [
  '<clef number="1"><sign>G</sign><line>2</line></clef>',
  '<clef number="2"><sign>G</sign><line>2</line></clef>',
] as const

const whole = (step: string, staff: number) =>
  `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>4</duration><voice>${staff}</voice><type>whole</type><staff>${staff}</staff></note>`

const scoreOf = (parts: readonly TwoStaves[]) =>
  `<score-partwise version="4.0"><part-list>${parts
    .map(({ name }, i) => `<score-part id="P${i}"><part-name>${name}</part-name></score-part>`)
    .join('')}</part-list>${parts
    .map(
      ({ step, clefs }, i) =>
        `<part id="P${i}"><measure number="1"><attributes><divisions>1</divisions><staves>2</staves>${clefs.join('')}</attributes>${whole(step, 1)}<backup><duration>4</duration></backup>${whole(step, 2)}</measure></part>`,
    )
    .join('')}</score-partwise>`

const piano = { name: 'Piano', step: 'C', clefs: PIANO_CLEFS }
const harp = { name: 'Harp', step: 'D', clefs: PIANO_CLEFS }
const organ = { name: 'Organ', step: 'E', clefs: PIANO_CLEFS }
const violins = { name: 'Violins', step: 'F', clefs: TWO_TREBLES }
const unnamed = { name: '', step: 'G', clefs: PIANO_CLEFS }

it.each([
  ['a piano above a harp', [piano, harp], 'C'],
  ['a piano above an organ', [piano, organ], 'C'],
  ['an organ above a harp', [organ, harp], 'E'],
  ['a part with the piano’s clefs above violins', [unnamed, violins], 'G'],
  ['the last of two alike', [harp, unnamed], 'G'],
])('takes for the hands %s', (_, parts, step) => {
  const { music } = readSong(songOfMusicXml(scoreOf(parts), 'song.musicxml')).song
  expect(readDraft(music).hands.rh.map((n) => n.spelled.letter)).toEqual([step])
})
