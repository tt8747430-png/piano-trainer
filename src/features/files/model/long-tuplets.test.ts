import { expect, it } from 'vitest'
import { layoutOf, notationLayoutOf, readDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { TICKS_PER_BEAT } from '@piano/music'
import { notate, scoreToMei } from '@piano/music/notation'
import { readSong } from '../testing/read-song'
import { draftMusic } from './draft-music'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const run = (count: number, length: string) =>
  Array.from({ length: count }, () => `C5/${length}`).join(' ')

const TEN = `C5/1:10[ratio:10:8:32] ${run(9, '1:10')}`
const FOURTEEN = `C5/1:14[ratio:14:8:32] ${run(13, '1:14')}`
const FIFTEEN = `C5/4:15[ratio:15:8:16] ${run(13, '2:15')}`

const LONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: `${TEN} ${FOURTEEN} ${FIFTEEN}`, lh: 'C3/4' },
}

const written = musicXmlOf(LONG, { title: 'Long', headings: [], staffNames: [], piano: 'Piano' })
const notesOf = (music: PieceMusic) =>
  readDraft(music).hands.rh.map((n) => [n.startTick, n.durationTicks, n.marks?.ratio])

it('prints tuplets of ten and more as one group each, with the count alone when it is usual', () => {
  const mei = scoreToMei(notate(draftMusic(readDraft(LONG)), notationLayoutOf(layoutOf(LONG))))
  const printed = [...mei.matchAll(/<tuplet [^>]*num="(\d+)" numbase="(\d+)"([^>]*)>/g)]
  expect(printed.map(([, num, numbase, look]) => [num, numbase, look])).toEqual([
    ['10', '8', ''],
    ['14', '8', ''],
    ['15', '8', ''],
  ])
})

it.each([
  ['MusicXML', written],
  ['MuseScore', mscxToMusicXml(musicXmlToMscx(written))],
])('keeps tuplets of ten and more through %s', (_, xml) => {
  const again = readSong(songOfMusicXml(xml, 'long.musicxml')).song.music
  expect(notesOf(again)).toEqual(notesOf(LONG))
})

it('leaves out the ratio of a file’s tuplet of eleven, which the ticks can’t divide', () => {
  const eleven = written.replaceAll('<actual-notes>10<', '<actual-notes>11<')
  const { hands } = readDraft(readSong(songOfMusicXml(eleven, 'eleven.musicxml')).song.music)
  expect(hands.rh[0]?.marks?.ratio).toBeUndefined()
  expect(hands.rh.at(-1)?.startTick).toBeLessThan(4 * TICKS_PER_BEAT)
})
