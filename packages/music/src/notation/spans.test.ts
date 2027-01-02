import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type PlacedSpan, type SpelledNote } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

const BEAT = TICKS_PER_BEAT
const C: SpelledNote = { letter: 'C', accidental: 0 }

const note = (beat: number, beats = 1): TimedNote => ({
  midi: midi(72),
  spelled: C,
  hand: 'rh',
  startTick: beat * BEAT,
  durationTicks: beats * BEAT,
})

const music = (notes: readonly TimedNote[], spans: readonly PlacedSpan[]): TimedMusic => ({
  key: { tonic: C, minor: false },
  meter: '4/4',
  bars: [
    { startTick: 0, beats: 4 },
    { startTick: 4 * BEAT, beats: 4 },
  ],
  notes,
  spans,
  chords: [],
})

const meiOf = (notes: readonly TimedNote[], spans: readonly PlacedSpan[]) =>
  scoreToMei(notate(music(notes, spans)))

const elements = (mei: string, name: string) =>
  [...mei.matchAll(new RegExp(`<${name} [^>]*>`, 'g'))].map(([element]) => element)

describe('slurs and hairpins at their positions', () => {
  it('ends a slur on a rest position by its rest', () => {
    const mei = meiOf(
      [note(0), note(1), note(3)],
      [{ kind: 'slur', hand: 'rh', from: 0, to: 2 * BEAT }],
    )
    const [slur] = elements(mei, 'slur')
    expect(slur).toContain('startid="#n-treble-0-1-0"')
    expect(slur).toContain(`endid="#r-treble-${2 * BEAT}-1"`)
  })

  it('joins a note of one hand to a note of the other, and is left out where one hand is shown', () => {
    const low: TimedNote = { ...note(0), midi: midi(48), hand: 'lh' }
    const slur = { kind: 'slur', hand: 'lh', from: 0, to: 2 * BEAT, endsOn: 'above' } as const
    const written = music([low, note(2)], [slur])
    const [drawn] = elements(scoreToMei(notate(written)), 'slur')
    expect(drawn).toContain('staff="2"')
    expect(drawn).toContain('startid="#n-bass-0-1-0"')
    expect(drawn).toContain(`endid="#n-treble-${2 * BEAT}-1-0"`)
    expect(notate(written, { staves: ['bass'] }).spans).toBeUndefined()
  })

  it('joins the notes of two voices', () => {
    const other: TimedNote = { ...note(1), midi: midi(64), voice: 2 }
    const slur = { kind: 'slur', hand: 'rh', from: 0, to: BEAT, endVoice: 2 } as const
    const [drawn] = elements(meiOf([note(0), other], [slur]), 'slur')
    expect(drawn).toContain(`endid="#n-treble-${BEAT}-2-0"`)
  })

  it('starts a slur at a grace note and ends it on the note it leans on', () => {
    const graced: TimedNote = {
      ...note(0),
      marks: { grace: [{ midi: midi(74), spelled: { letter: 'D', accidental: 0 } }] },
    }
    const slur = { kind: 'slur', hand: 'rh', from: 0, to: 0, grace: 0 } as const
    const [drawn] = elements(meiOf([graced, note(1)], [slur]), 'slur')
    expect(drawn).toContain('startid="#g-treble-0-1-0"')
    expect(drawn).toContain('endid="#n-treble-0-1-0"')
    expect(elements(meiOf([note(0), note(1)], [slur]), 'slur')).toEqual([])
  })

  it('curves a phrase begun at a grace note above when its notes have stems down', () => {
    const phrase = (key: number, octaves: SpelledNote): string | undefined => {
      const sung = (beat: number): TimedNote => ({
        ...note(beat),
        midi: midi(key),
        spelled: octaves,
      })
      const graced: TimedNote = {
        ...sung(0),
        marks: { grace: [{ midi: midi(key), spelled: octaves }] },
      }
      return elements(
        meiOf([graced, sung(1)], [{ kind: 'slur', hand: 'rh', from: 0, to: BEAT, grace: 0 }]),
        'slur',
      )[0]
    }
    expect(phrase(76, { letter: 'E', accidental: 0 })).toContain('curvedir="above"')
    expect(phrase(64, { letter: 'E', accidental: 0 })).toContain('curvedir="below"')
  })

  it('draws nested slurs, each between its own notes', () => {
    const mei = meiOf(
      [note(0), note(1), note(2), note(3)],
      [
        { kind: 'slur', hand: 'rh', from: 0, to: 3 * BEAT },
        { kind: 'slur', hand: 'rh', from: BEAT, to: 2 * BEAT, side: 'below' },
      ],
    )
    const slurs = elements(mei, 'slur')
    expect(slurs).toHaveLength(2)
    expect(slurs.some((slur) => slur.includes(`endid="#n-treble-${3 * BEAT}-1-0"`))).toBe(true)
    expect(
      slurs.some(
        (slur) =>
          slur.includes(`startid="#n-treble-${BEAT}-1-0"`) && slur.includes('curvedir="below"'),
      ),
    ).toBe(true)
  })

  it('moves a hairpin and its words sideways as well as up and down', () => {
    const moved = {
      kind: 'hairpin',
      hand: 'rh',
      from: 0,
      to: 2 * BEAT,
      form: 'cresc',
      offset: { hairpin: { x: 6, y: -3 } },
    } as const
    const notes = [note(0), note(1), note(2)]
    const [hairpin] = elements(meiOf(notes, [moved]), 'hairpin')
    expect(hairpin).toContain('vo="-3"')
    expect(hairpin).toContain('ho="6"')
    const [words] = elements(meiOf(notes, [{ ...moved, words: true }]), 'dir')
    expect(words).toContain('vo="-3"')
    expect(words).toContain('ho="6"')
  })

  it('carries a hairpin across the barline to the next bar’s note', () => {
    const mei = meiOf(
      [note(2, 2), note(4), note(5, 3)],
      [{ kind: 'hairpin', hand: 'rh', from: 2 * BEAT, to: 5 * BEAT, form: 'cresc' }],
    )
    const [hairpin] = elements(mei, 'hairpin')
    expect(hairpin).toContain('form="cres"')
    expect(hairpin).toContain(`startid="#n-treble-${2 * BEAT}-1-0"`)
    expect(hairpin).toContain(`endid="#n-treble-${5 * BEAT}-1-0"`)
  })

  it('writes a line that crosses the barline into the bar where it starts', () => {
    const mei = meiOf(
      [{ ...note(3), marks: { glissando: 'straight' } }, note(4), note(5, 3)],
      [
        { kind: 'slur', hand: 'rh', from: 3 * BEAT, to: 5 * BEAT },
        { kind: 'hairpin', hand: 'rh', from: 3 * BEAT, to: 5 * BEAT, form: 'cresc' },
      ],
    )
    const [first = '', second = ''] = mei.split('</measure>')
    for (const name of ['slur', 'hairpin', 'gliss']) {
      expect(elements(first, name)).toHaveLength(1)
      expect(elements(second, name)).toHaveLength(0)
    }
  })

  it('places a hairpin that ends where no note starts by its beat', () => {
    const mei = meiOf(
      [note(0, 4), note(4, 4)],
      [{ kind: 'hairpin', hand: 'rh', from: 0, to: 6 * BEAT, form: 'dim', niente: true }],
    )
    const [hairpin] = elements(mei, 'hairpin')
    expect(hairpin).toContain('startid="#n-treble-0-1-0"')
    expect(hairpin).toContain('tstamp2="1m+3"')
    expect(hairpin).toContain('niente="true"')
  })

  it('draws in one system only the spans that sound in it, cut at its edges', () => {
    const whole = notate(
      music(
        [note(0), note(1), note(4), note(5)],
        [
          { kind: 'slur', hand: 'rh', from: 0, to: BEAT },
          { kind: 'slur', hand: 'rh', from: 4 * BEAT, to: 5 * BEAT },
          { kind: 'hairpin', hand: 'rh', form: 'cresc', from: BEAT, to: 5 * BEAT },
        ],
      ),
    )
    const [first, second] = [0, 1].map((bar) =>
      scoreToMei({ ...whole, measures: whole.measures.slice(bar, bar + 1) }),
    )
    const slurs = (mei = '') => elements(mei, 'slur')
    expect(slurs(first)).toHaveLength(1)
    expect(slurs(first)[0]).toContain('startid="#n-treble-0-1-0"')
    expect(slurs(second)).toHaveLength(1)
    expect(slurs(second)[0]).toContain(`startid="#n-treble-${4 * BEAT}-1-0"`)
    expect(elements(first ?? '', 'hairpin')[0]).toContain('tstamp2="0m+5"')
    expect(elements(second ?? '', 'hairpin')[0]).toContain('tstamp="0"')
  })

  it('ties every pitch two chords share, from the last note of a held one', () => {
    const chord = (beat: number, beats: number, ...keys: number[]) =>
      keys.map((key) => ({ ...note(beat, beats), midi: midi(key) }))
    const mei = meiOf(
      [...chord(0, 5, 72, 76), ...chord(6, 1, 72, 74, 76)],
      [{ kind: 'tie', hand: 'rh', from: 0, to: 6 * BEAT }],
    )
    const long = elements(mei, 'tie').filter((tie) => tie.includes(`-${6 * BEAT}-`))
    expect(long).toHaveLength(2)
    for (const tie of long) expect(tie).toContain(`startid="#n-treble-${4 * BEAT}-1-`)
    expect(new Set(long.map((tie) => /xml:id="([^"]*)"/.exec(tie)?.[1])).size).toBe(2)
  })

  it('finds the notes of a tie without reading the whole song for each', () => {
    const BARS = 40
    const readsPerNote = (tied: boolean) => {
      let reads = 0
      const notes = Array.from({ length: 4 * BARS }, (_, beat): TimedNote => {
        const { startTick, ...own } = note(beat)
        return {
          ...own,
          get startTick() {
            reads += 1
            return startTick
          },
        }
      })
      const ties = notes.slice(1).map((_, beat): PlacedSpan => {
        return { kind: 'tie', hand: 'rh', from: beat * BEAT, to: (beat + 1) * BEAT }
      })
      const score = notate({
        ...music(notes, tied ? ties : []),
        bars: Array.from({ length: BARS }, (_, bar) => ({ startTick: 4 * bar * BEAT, beats: 4 })),
      })
      expect(score.spans?.length ?? 0).toBe(tied ? ties.length : 0)
      return reads / notes.length
    }
    expect(readsPerNote(true) - readsPerNote(false)).toBeLessThan(10)
  })

  it('ties a grace note to its note, and a note to the other hand', () => {
    const graced = { ...note(0), marks: { grace: [{ midi: midi(72), spelled: C }] } }
    const own = meiOf([graced], [{ kind: 'tie', hand: 'rh', from: 0, to: 0, grace: 0 }])
    const [tie] = elements(own, 'tie')
    expect(tie).toContain('startid="#g-treble-0-1-0"')
    expect(tie).toContain('endid="#n-treble-0-1-0"')
    const low: TimedNote = { ...note(0), hand: 'lh' }
    const across = { kind: 'tie', hand: 'lh', from: 0, to: 2 * BEAT, endsOn: 'above' } as const
    const [slanted] = elements(meiOf([low, note(2)], [across]), 'tie')
    expect(slanted).toContain(`endid="#n-treble-${2 * BEAT}-1-0"`)
    expect(slanted).toContain('type="from-')
  })

  it('ends a slur on a tied note at the last note of the tie', () => {
    const mei = meiOf([note(0), note(3, 2)], [{ kind: 'slur', hand: 'rh', from: 0, to: 3 * BEAT }])
    const [slur] = elements(mei, 'slur')
    expect(slur).toContain(`endid="#n-treble-${4 * BEAT}-1-0"`)
  })

  it.each([
    ['a repeated bar', { barRepeat: 1 }, '1m+2', '1m+4'],
    ['a multi-bar rest', { multiRest: 2 }, '1m+1.5', '1m+2.5'],
  ] as const)('ends a slur and a hairpin inside %s', (_, drawn, slurTo, hairpinTo) => {
    const sung = [note(0), note(1), note(2), note(3)]
    const again = 'barRepeat' in drawn ? sung.map((_, beat) => note(beat + 4)) : []
    const written = {
      ...music(
        [...sung, ...again],
        [
          { kind: 'slur', hand: 'rh', from: 0, to: 5 * BEAT },
          { kind: 'hairpin', form: 'cresc', hand: 'rh', from: 2 * BEAT, to: 7 * BEAT },
        ],
      ),
      bars: [0, 1, 2].map((bar) => ({
        startTick: bar * 4 * BEAT,
        beats: 4,
        ...(bar === 1 ? drawn : {}),
      })),
    }
    const mei = scoreToMei(notate(written))
    expect(elements(mei, 'slur')[0]).toContain(`startid="#n-treble-0-1-0" tstamp2="${slurTo}"`)
    expect(elements(mei, 'hairpin')[0]).toContain(
      `startid="#n-treble-${2 * BEAT}-1-0" tstamp2="${hairpinTo}"`,
    )
  })

  it('starts a hairpin inside a multi-bar rest and counts the rest as one bar', () => {
    const written = {
      ...music(
        [note(0), note(12)],
        [{ kind: 'hairpin', form: 'dim', hand: 'rh', from: 8 * BEAT, to: 13 * BEAT }],
      ),
      bars: [0, 1, 2, 3].map((bar) => ({
        startTick: bar * 4 * BEAT,
        beats: 4,
        ...(bar === 1 ? { multiRest: 2 } : {}),
      })),
    }
    const [drawn] = elements(scoreToMei(notate(written)), 'hairpin')
    expect(drawn).toContain(`tstamp="3" endid="#r-treble-${13 * BEAT}-1"`)
  })
})

it('a hairpin inside a silent bar ends at its beat, not at a rest the bar rest stands for', () => {
  const silent: TimedMusic = {
    ...music([], [{ kind: 'hairpin', form: 'dim', hand: 'rh', from: BEAT / 2, to: BEAT }]),
    meter: '3/4',
    bars: [{ startTick: 0, beats: 3 }],
  }
  const [hairpin] = elements(scoreToMei(notate(silent)), 'hairpin')
  expect(hairpin).toContain('tstamp="1.5" tstamp2="0m+2"')
  expect(hairpin).not.toContain('endid')
})
