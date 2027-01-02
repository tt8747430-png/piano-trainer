import { describe, expect, it } from 'vitest'
import { C_MAJOR, midi, note, TICKS_PER_BEAT, type NoteMarks, type PedalEvent } from '@piano/music'
import type { Performance, PerformanceNote } from '@piano/music/arrangement'
import { glissandoTargets, rollOffsets, tremoloPartners } from './marks'
import { schedule } from './schedule'

const BEAT = TICKS_PER_BEAT

const played = (key: number, at: number, rest: Partial<PerformanceNote> = {}): PerformanceNote => ({
  midi: midi(key),
  spelled: note('C'),
  hand: 'rh',
  startTick: at,
  durationTicks: BEAT,
  velocity: 0.5,
  ...rest,
})

const marked = (marks: NoteMarks) => ({ marks })

describe('a mark that leads to the next note', () => {
  const upper = (marks: NoteMarks) => [
    played(72, 0, { durationTicks: 2 * BEAT, ...marked(marks) }),
    played(60, BEAT, { voice: 2 }),
    played(79, 2 * BEAT),
  ]

  it('slides to the next note of its own voice', () => {
    expect(glissandoTargets(upper({ glissando: 'straight' }))[0]).toBe(79)
  })

  it('trembles with the next note of its own voice', () => {
    expect(tremoloPartners(upper({ twoNoteTremolo: 3 }))[0]).toBe(2)
  })
})

it('rolls the chord of each instrument from its own lowest note', () => {
  const rolled = (key: number, staff: number) =>
    played(key, 0, { hand: 'staff', staff, ...marked({ arpeggio: 'up' }) })
  const offsets = rollOffsets([rolled(48, 1), rolled(52, 1), rolled(60, 0), rolled(64, 0)])
  expect(offsets[2]).toBe(0)
  expect(offsets[3]).toBe(offsets[1])
})

describe('the pedals of a piano beside a singer', () => {
  const performance = (
    notes: readonly PerformanceNote[],
    pedal: readonly PedalEvent[] = [],
  ): Performance => ({
    key: C_MAJOR,
    meter: '4/4',
    chords: [],
    notes,
    pedal,
    bars: [],
    beatGroups: [],
    totalTicks: 4 * BEAT,
  })
  const sounds = (performed: Performance) =>
    schedule(performed, {
      tempo: 60,
      hands: { rh: true, lh: true, staff: true },
      clicks: false,
    }).sounds.flatMap((sound) => (sound.kind === 'note' ? [sound] : []))
  const sung = played(72, 0, { hand: 'staff', staff: 0 })
  const HELD: readonly PedalEvent[] = [
    { tick: 0, kind: 'down' },
    { tick: 4 * BEAT, kind: 'up' },
  ]

  it('hold the piano, not the sung line', () => {
    const [voice, piano] = sounds(performance([sung, played(48, 0)], HELD))
    expect(voice?.held).toBeUndefined()
    expect(piano?.held).toBe(voice?.duration)
  })

  it('hold the line that has no piano beside it', () => {
    expect(sounds(performance([sung], HELD))[0]?.held).toBeDefined()
  })

  it('soften the piano alone', () => {
    const soft: readonly PedalEvent[] = [{ tick: 0, pedal: 'una-corda', kind: 'down' }]
    const [voice, piano] = sounds(performance([sung, played(48, 0)], soft))
    expect((piano?.velocity ?? 0) / (voice?.velocity ?? 1)).toBeCloseTo(0.8)
  })
})
