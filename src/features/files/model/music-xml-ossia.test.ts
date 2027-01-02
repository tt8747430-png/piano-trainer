import { expect, it } from 'vitest'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES: SongFileNames = { title: 'Ossia', headings: [], staffNames: ['Alto'], piano: 'Piano' }

const BOTH: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  staves: [{ name: 'Alto', clef: 'treble', notes: 'A4/4 | A4/4' }],
  hands: { rh: 'C5/4 | F5/4', lh: 'C3/4 | F3/4' },
  ossia: { rh: '- | F5/1 G5/1 A5/2', lh: 'C3^5/2 E3/2 | -' },
  ossiaSpans: { rh: [{ kind: 'slur', from: { bar: 2, beat: '0' }, to: { bar: 2, beat: '2' } }] },
}

const heard = (music: PieceMusic) => {
  const { ossia, spans, hands, staves } = readDraft(music)
  const notes = (from: typeof hands.rh = []) =>
    from.map((n) => [n.midi, n.startTick, n.durationTicks, n.finger])
  return {
    ossia: [notes([...(ossia?.rh ?? [])]), notes([...(ossia?.lh ?? [])])],
    hands: [notes(hands.rh), notes(hands.lh)],
    staves: staves.map((staff) => staff.notes.length),
    spans: spans.map(({ layer, kind, from, to, ossia: over }) => ({ layer, kind, from, to, over })),
  }
}

it.each([
  ['both hands', BOTH],
  ['the right hand', { ...BOTH, ossia: { rh: '- | F5/1 G5/1 A5/2' } }],
  ['the left hand', { ...BOTH, ossia: { lh: 'C3/2 E3/2 | -' }, ossiaSpans: {} }],
])('keeps an ossia over %s through MusicXML', (_, music: PieceMusic) => {
  const xml = musicXmlOf(music, NAMES)
  expect(xml).toContain('<staff-type>ossia</staff-type>')
  const again = readSong(songOfMusicXml(xml, 'again.musicxml')).song.music
  expect(heard(again)).toEqual(heard(music))
})

it('keeps an ossia through a MuseScore file', () => {
  const xml = mscxToMusicXml(musicXmlToMscx(musicXmlOf(BOTH, NAMES)))
  const again = readSong(songOfMusicXml(xml, 'again.mscz')).song.music
  expect(heard(again)).toEqual(heard(BOTH))
})
