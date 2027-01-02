import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import {
  arrangeStyle,
  bassLine,
  drumSteps,
  type Band,
  type BandBar,
  type StyleParts,
} from './arrange-style'
import { playedBars, sheetToChart } from './chord-sheet'
import { sheetNamed } from './testing'

const PARTS: StyleParts = {
  piano: null,
  bass: bassLine('r...5...r...5...'),
  drums: { kick: drumSteps('X...X...X...X...') },
  fill: { drums: { snare: drumSteps('X.X.X.X.X.X.X.X.') } },
  crash: true,
}

const PLAIN: BandBar = { parts: PARTS, fill: false, break: false, ending: false }

function bandOf(text: string, plays: Partial<BandBar> = {}, swing = false): Band {
  const sheet = sheetNamed(text)
  const bars = playedBars(sheet)
  return arrangeStyle(
    sheetToChart(sheet, bars),
    bars,
    bars.map(() => ({ ...PLAIN, ...plays })),
    { swing },
  )
}

const inBeats = (tick: number) => Math.round((tick / TICKS_PER_BEAT) * 100) / 100

const hitsOf = (band: Band, voice: string) =>
  band.drums.filter((hit) => hit.voice === voice).map((hit) => inBeats(hit.tick))

const bassOf = (band: Band) => band.bass.map((each) => `${each.midi}@${inBeats(each.startTick)}`)

describe('the band plays each bar for its own length', () => {
  it.each([
    [
      'C 4/4; verse: C | F',
      [0, 1, 2, 3, 4, 5, 6, 7],
      ['36@0', '43@1', '36@2', '43@3', '29@4', '36@5', '29@6', '36@7'],
    ],
    ['C 4/4; verse: C:2 | F', [0, 1, 2, 3, 4, 5], ['36@0', '43@1', '29@2', '36@3', '29@4', '36@5']],
    [
      'C 4/4; verse: C:2 | F:8',
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      ['36@0', '43@1', '29@2', '36@3', '29@4', '36@5', '29@6', '36@7', '29@8', '36@9'],
    ],
    ['C 3/4; verse: C', [0, 1, 2], ['36@0', '43@1', '36@2']],
    ['C 4/4; verse: C:3 F:1', [0, 1, 2, 3], ['36@0', '43@1', '36@2', '29@3']],
    ['C 4/4; verse: C:1 F:1 G:2', [0, 1, 2, 3], ['36@0', '29@1', '31@2', '38@3']],
  ])('%s', (text, kicks, bass) => {
    const band = bandOf(text)
    expect(hitsOf(band, 'kick')).toEqual(kicks)
    expect(bassOf(band)).toEqual(bass)
  })

  it('counts six steps to the beat of 6/8', () => {
    expect(hitsOf(bandOf('C 6/8; verse: C:1 | F'), 'kick')).toEqual([0, 0.67, 1, 1.67, 2.33])
  })
})

describe('the bass plays the notes of the chord over the bass it names', () => {
  const walked = (text: string, line: string) => {
    const sheet = sheetNamed(text)
    const bars = playedBars(sheet)
    const plays = { ...PLAIN, parts: { ...PARTS, bass: bassLine(line) } }
    const { bass } = arrangeStyle(
      sheetToChart(sheet, bars),
      bars,
      bars.map(() => plays),
      { swing: false },
    )
    return bass.map((each) => each.midi)
  }

  it.each([
    ['C', [36, 40, 43, 48]],
    ['C/E', [28, 31, 36, 40]],
    ['G/B', [35, 38, 43, 47]],
    ['Am/G', [31, 33, 36, 43]],
    ['D/F#', [30, 33, 38, 42]],
    ['C7/E', [28, 31, 34, 40]],
    ['C/D', [38, 40, 43, 50]],
    ['Csus4', [36, 41, 43, 48]],
    ['C7sus4', [36, 41, 43, 48]],
    ['Csus2', [36, 38, 43, 48]],
    ['C5', [36, 43, 43, 48]],
  ])('%s: root, third, fifth and octave', (chord, keys) => {
    expect(walked(`C 4/4; verse: ${chord}`, 'R...3...5...8...')).toEqual(keys)
  })

  it.each([
    ['C', 'C/E', 39],
    ['C', 'F', 28],
    ['F', 'C', 35],
    ['Am', 'C/A', 40],
  ])(
    'leads from %s into %s a semitone under its bass, or holds the same bass',
    (now, next, key) => {
      expect(walked(`C 4/4; verse: ${now} | ${next}`, 'R...........A...')[1]).toBe(key)
    },
  )

  it('holds a chord note where there is no next chord to approach', () => {
    expect(walked('C 4/4; verse: C/E', 'R.......A.......')).toEqual([28, 36])
  })
})

describe('what the band does with a bar', () => {
  it.each<[string, Partial<BandBar>, string, number[]]>([
    ['a section opens with a crash', {}, 'crash', [0]],
    ['a fill takes over the drums', { fill: true }, 'snare', [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]],
    ['a break strikes once', { break: true }, 'kick', [0]],
    ['an ending strikes once', { ending: true }, 'crash', [0]],
  ])('%s', (_, plays, voice, beats) => {
    expect(hitsOf(bandOf('C 4/4; verse: C', plays), voice)).toEqual(beats)
  })

  it('holds the bass of an ending for the whole bar, and of a break for one beat', () => {
    const held = (plays: Partial<BandBar>) =>
      bandOf('C 4/4; verse: C', plays).bass.map((each) => inBeats(each.durationTicks))
    expect(held({ ending: true })).toEqual([4])
    expect(held({ break: true })).toEqual([1])
  })

  it('swings the off-beat to the last third of the beat', () => {
    const swung = bandOf('C 4/4; verse: C:1', { fill: true }, true)
    expect(hitsOf(swung, 'snare')).toEqual([0, 0.67])
  })
})
