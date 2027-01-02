import { describe, expect, it } from 'vitest'
import { beatsToTicks, midi, note } from '@piano/music'
import { lyricsText } from './lyrics-text'
import type { Performance } from './types'

const BEATS = 4
const BAR = beatsToTicks(BEATS)

function sung(systems: readonly (readonly string[])[]): Pick<Performance, 'bars' | 'notes'> {
  const bars = systems.flatMap((system, at) => system.map((words) => ({ system: at, words })))
  return {
    bars: bars.map(({ system }, bar) => ({
      startTick: bar * BAR,
      beats: BEATS,
      section: 0,
      system,
      chords: [],
    })),
    notes: bars.flatMap(({ words }, bar) =>
      words.split(' ').map((text, beat) => ({
        midi: midi(60),
        spelled: note('C'),
        hand: 'staff' as const,
        staff: 0,
        startTick: bar * BAR + beatsToTicks(beat),
        durationTicks: beatsToTicks(1),
        velocity: 80,
        lyrics: [{ text, hyphen: false, held: 0 }],
      })),
    ),
  }
}

describe('the words of a song as text', () => {
  it('begins a line where a phrase starts at a system’s edge', () => {
    expect(
      lyricsText(
        sung([['Silent night,', 'holy night,'], ['All is calm,', 'all is bright'], ['Round yon']]),
      ),
    ).toBe('Silent night, holy night,\nAll is calm, all is bright\nRound yon')
  })

  it('keeps an upbeat with the line it begins', () => {
    expect(
      lyricsText(
        sung([
          ['How sweet', 'the sound, That'],
          ['saved a', 'wretch'],
        ]),
      ),
    ).toBe('How sweet the sound,\nThat saved a wretch')
  })

  it('keeps a phrase’s last word on the line it ends', () => {
    expect(lyricsText(sung([['in the glory'], ['His. No sun']]))).toBe('in the glory His.\nNo sun')
  })

  it('keeps a name inside a line whole', () => {
    expect(lyricsText(sung([['Now oh,', 'Susanna, do', 'not cry', 'for me']]))).toBe(
      'Now oh, Susanna, do not cry for me',
    )
    expect(lyricsText(sung([['Do not'], ['cry Susanna']]))).toBe('Do not cry Susanna')
  })

  it('has the words of a note that is played only the second time', () => {
    const { bars, notes } = sung([['Hail him'], ['Crown him']])
    expect(
      lyricsText({
        bars: bars.map((bar) => ({ ...bar, system: 0, written: 0 })),
        notes: notes.map((n) => {
          const [word = null] = n.lyrics ?? []
          return { ...n, lyrics: n.startTick < BAR ? [word] : [null, word] }
        }),
      }),
    ).toBe('Hail him\n\nCrown him')
  })
})
