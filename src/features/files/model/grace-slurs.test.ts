import { expect, it } from 'vitest'
import type { PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { readSong } from '../testing/read-song'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const SONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  hands: { rh: 'C5/2[app:D5] E5/2[gr:F5+G5] | C5/2[gr:D5] F5/2', lh: 'C3/4 | C3/4' },
  handSpans: {
    rh: [
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '0' }, grace: 0 },
      { kind: 'slur', from: { bar: 1, beat: '2' }, to: { bar: 1, beat: '2' }, grace: 0 },
      { kind: 'slur', from: { bar: 2, beat: '0' }, to: { bar: 2, beat: '2' }, grace: 0 },
    ],
  },
}

it('keeps the slurs that start on a grace note through a MuseScore file', () => {
  const mscx = musicXmlToMscx(
    musicXmlOf(SONG, { title: 'Grace', headings: [], staffNames: [], piano: 'Piano' }),
  )
  expect(mscx.replace(/>\s+</g, '><')).toContain(
    '<prev><location><grace>0</grace></location></prev>',
  )
  const { music } = readSong(songOfMusicXml(mscxToMusicXml(mscx), 'again.musicxml')).song
  expect(music.handSpans).toEqual(SONG.handSpans)
  expect(music.hands?.rh).toBe(SONG.hands?.rh)
})
