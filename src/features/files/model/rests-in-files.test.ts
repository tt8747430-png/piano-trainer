import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { musicXmlToMscx, mscxToMusicXml } from '@/shared/lib/musicxml'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES: SongFileNames = { title: 'Rests', headings: [], staffNames: [], piano: 'Piano' }

const hands = (rh: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  hands: { rh, lh: 'C3/4 | C3/4' },
})

const restsOf = (music: PieceMusic) =>
  readDraft(music).rests.map(({ startTick, durationTicks, voice = 1, marks }) => ({
    from: startTick / TICKS_PER_BEAT,
    beats: durationTicks / TICKS_PER_BEAT,
    voice,
    marks,
  }))
const imported = (xml: string) =>
  restsOf(readSong(songOfMusicXml(xml, 'again.musicxml')).song.music)

const FORMATS: readonly [string, (xml: string) => string][] = [
  ['MusicXML', (xml) => xml],
  ['MuseScore', (xml) => mscxToMusicXml(musicXmlToMscx(xml))],
]

describe.each(FORMATS)('rests through a %s file', (_format, through) => {
  it.each([
    ['a fermata on a bar’s rest', 'r/4[ferm] | C5/4'],
    ['a fermata and a dynamic after a note', 'C5/2 r/2[ferm,p] | C5/4'],
    ['a hidden bar’s rest', 'r/4[hide:rest] | C5/4'],
    ['a hidden rest beside a printed one', 'C5/1 r/1[hide:rest] r/2 | C5/4'],
    ['a hidden rest of the second voice', 'C5/4 v2:r/2@1[hide:rest] v2:E4/2@3 | C5/4'],
    ['a dynamic on a hidden rest', 'C5/2 r/2[p,hide:rest] | C5/4'],
    ['words on a rest', 'C5/2 r/2[txt:aside] | C5/4'],
    ['a dynamic on a beat inside a held note', 'C5/4 r/2@3[p] | C5/4'],
    ['words inside a note tied over in its bar', 'C5/1 E5/3 r/1@4[txt:aside] | C5/4'],
    ['a dynamic inside the second voice’s note', 'C5/4 v2:E4/4@1 v2:r/2@3[f] | C5/4'],
    ['a dynamic on a rest of the second voice', 'C5/4 v2:r/2@1[p] v2:E4/2@3 | C5/4'],
  ])('keep %s', (_what, rh) => {
    const music = hands(rh)
    expect(restsOf(music)).toHaveLength(1)
    expect(imported(through(musicXmlOf(music, NAMES)))).toEqual(restsOf(music))
  })
})

const note = (voice: number, step: string, beats: number) =>
  `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>${beats}</duration><voice>${voice}</voice></note>`
const back = '<backup><duration>4</duration></backup>'
const score = (bar: string) =>
  `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${bar}</measure></part></score-partwise>`

describe('what a score leaves blank', () => {
  it('stays blank in a voice under another one', () => {
    const skipped = `${note(1, 'C', 4)}${back}<forward><duration>2</duration></forward>${note(2, 'A', 2)}`
    expect(imported(score(skipped))).toEqual([
      { from: 0, beats: 2, voice: 2, marks: { hidden: ['rest'] } },
    ])
  })

  it('leaves out a voice that is only hidden rests', () => {
    const unseen = '<note print-object="no"><rest/><duration>4</duration><voice>2</voice></note>'
    expect(imported(score(`${note(1, 'C', 4)}${back}${unseen}`))).toEqual([])
  })

  it('prints the rests of a lone voice whose bar is not full', () => {
    expect(imported(score(note(1, 'C', 2)))).toEqual([])
  })
})
