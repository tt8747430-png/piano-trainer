import { expect, it } from 'vitest'
import type { Performance } from '@/shared/lib/arrangement'
import { midi, note } from '@/shared/lib/music'
import { lyricsFileText } from './export-lyrics'

const sung = (word: string): Pick<Performance, 'bars' | 'notes'> => ({
  bars: [{ startTick: 0, beats: 4, section: 0, system: 0, chords: [] }],
  notes: [
    {
      midi: midi(60),
      spelled: note('C'),
      hand: 'staff',
      staff: 0,
      startTick: 0,
      durationTicks: 480,
      velocity: 80,
      lyrics: [{ text: word, hyphen: false, held: 0 }],
    },
  ],
})

it('writes the words of every movement under its title', () => {
  expect(
    lyricsFileText(
      'Cantata',
      [],
      [
        { title: 'Chorale', performance: sung('Rise') },
        { title: 'Interlude', performance: { ...sung(''), notes: [] } },
        { performance: sung('Sing') },
      ],
    ),
  ).toBe('Cantata\n\nChorale\n\nRise\n\nSing\n')
})

it('writes the words of a song alone under its title', () => {
  expect(lyricsFileText('Hymn', [], [{ performance: sung('Rise') }])).toBe('Hymn\n\nRise\n')
})

it('names the authors under the title', () => {
  expect(
    lyricsFileText(
      'Hymn',
      ['Words: Fanny Crosby', 'Music: Phoebe Knapp'],
      [{ performance: sung('Rise') }],
    ),
  ).toBe('Hymn\nWords: Fanny Crosby\nMusic: Phoebe Knapp\n\nRise\n')
})
