import { describe, expect, it } from 'vitest'
import { DEFAULT_SHEET_SETTINGS } from '@/entities/chord-sheet'
import { catalogPatterns, styleBook } from '@/entities/pattern'
import { textToSheet } from '@/shared/lib/arrangement'
import { bandMidi, writtenPiano } from './engine'

const sheet = textToSheet('C 4/4; verse: C | Am | F | G; chorus x2: F | G | C | C')
if (!sheet) throw new Error('no sheet')
const style = styleBook(catalogPatterns.items()).styles[0]
if (!style) throw new Error('no style')

describe('a chord sheet played by the band', () => {
  it('writes the piano as it did before the engines were joined', () => {
    expect(
      writtenPiano(sheet, style, false)?.notes.map((note) => [
        note.midi,
        note.startTick,
        note.durationTicks,
      ]),
    ).toMatchSnapshot()
  })

  it('plays piano, bass and drums as it did before', () => {
    const midi = bandMidi(
      { sheet, style, tempo: 100, settings: DEFAULT_SHEET_SETTINGS },
      'Checked',
      { piano: 'Piano', bass: 'Bass', drums: 'Drums' },
    )
    expect(Array.from(midi)).toMatchSnapshot()
  })
})
