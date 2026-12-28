import { describe, expect, it } from 'vitest'
import { keySymbol, note, parseKey, type Key, type SpelledNote } from '@piano/music'
import { arrange } from './arrange'
import { parseFigure } from './figure'
import type { Chart, EventPattern } from './types'

const PLAIN: EventPattern = {
  id: 'plain',
  rh: { kind: 'events', events: parseFigure('0/16 C') },
  lh: { kind: 'events', events: parseFigure('0/16 1') },
}

const keyNamed = (text: string): Key => {
  const key = parseKey(text)
  if (!key) throw new Error(`not a key: ${text}`)
  return key
}

const chartIn = (opening: string, change?: string): Chart => ({
  key: keyNamed(opening),
  meter: '4/4',
  sections: [
    {
      systems: [
        [
          { beats: 4, chords: [{ root: note('D'), quality: 'min', beats: 4 }] },
          {
            beats: 4,
            chords: [{ root: note('D'), quality: 'min', beats: 4 }],
            ...(change ? { keyChange: keyNamed(change) } : {}),
          },
        ],
      ],
    },
  ],
})

const keysPlayed = (chart: Chart, tonic: SpelledNote) => {
  const { key, bars } = arrange(chart, { tonic, pattern: PLAIN })
  const change = bars[1]?.keyChange
  return [keySymbol(key), change ? keySymbol(change) : null]
}

describe('a chart is played in its own mode, and changes to the mode it writes', () => {
  it.each([
    ['D dorian', undefined, note('D'), ['D dorian', null]],
    ['D dorian', undefined, note('E'), ['E dorian', null]],
    ['Dm', 'D dorian', note('D'), ['Dm', 'D dorian']],
    ['Dm', 'D dorian', note('G'), ['Gm', 'G dorian']],
    ['D dorian', 'Dm', note('D'), ['D dorian', 'Dm']],
    ['C', 'E', note('F', 1), ['F#', 'B♭']],
    ['open', undefined, note('D'), ['open', null]],
  ])('%s then %s, played from %o: %j', (opening, change, tonic, keys) => {
    expect(keysPlayed(chartIn(opening, change), tonic)).toEqual(keys)
  })
})
