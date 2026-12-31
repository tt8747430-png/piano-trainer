import { expect, it } from 'vitest'
import { playersOf, playerStaves, type LayoutWords, type PieceMusic } from '@/entities/piece'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'
import { readSong } from '../testing/read-song'

const PIANO = (number: number) => ({ en: `Piano ${number}`, ru: `Фортепиано ${number}` })

const words: LayoutWords = {
  name: (name) => (typeof name === 'string' ? name : name.en),
  kind: () => '',
  to: (name) => name,
  divisi: 'div.',
  unison: 'unis.',
}

const twoPianos: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/4', lh: 'C3/4' },
  staves: [
    { name: PIANO(1), notes: 'E5/4' },
    { name: PIANO(1), clef: 'bass', notes: 'E3/4' },
  ],
  players: [
    {
      id: 'first',
      name: PIANO(1),
      kind: 'solo',
      instruments: [{ instrument: 'piano', staves: ['staff0', 'staff1'] }],
    },
    {
      id: 'piano',
      name: PIANO(2),
      kind: 'solo',
      instruments: [{ instrument: 'piano', staves: ['treble', 'bass'] }],
    },
  ],
}

it('keeps two pianos, each with its own name and two staves, through a MusicXML file', () => {
  const file = musicXmlOf(twoPianos, {
    title: 'Duet',
    headings: [],
    staffNames: ['Piano 1', 'Piano 1'],
    piano: 'Piano',
    words,
  })
  const { music } = readSong(songOfMusicXml(file, 'duet.musicxml')).song
  expect(playersOf(music).map((player) => [player.name, playerStaves(player)])).toEqual([
    ['Piano 1', ['staff0', 'staff1']],
    ['Piano 2', ['treble', 'bass']],
  ])
  expect(file.match(/<part-name[^>]*>[^<]*/g)?.map((tag) => tag.replace(/<[^>]*>/, ''))).toEqual([
    'Piano 1',
    'Piano 2',
  ])
})

it('keeps the players below the piano through a MusicXML file', () => {
  const quartet: PieceMusic = {
    ...twoPianos,
    pianoAt: 1,
    players: [],
    staves: [
      { name: 'Flute', notes: 'E5/4' },
      { name: 'Violin', notes: 'G4/4' },
      { name: 'Cello', clef: 'bass', notes: 'C3/4' },
    ],
  }
  const file = musicXmlOf(quartet, {
    title: 'Quartet',
    headings: [],
    staffNames: ['Flute', 'Violin', 'Cello'],
    piano: 'Piano',
    words,
  })
  const { music } = readSong(songOfMusicXml(file, 'quartet.musicxml')).song
  expect(music.pianoAt).toBe(1)
  expect(playersOf(music).flatMap(playerStaves)).toEqual([
    'staff0',
    'treble',
    'bass',
    'staff1',
    'staff2',
  ])
})
