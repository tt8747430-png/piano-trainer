import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import type { Pass } from './loop'
import {
  recordingPlay,
  recordingShifted,
  syncMap,
  syncMarks,
  type Recording,
  type RecordingPlay,
} from './recording'

const BEAT = TICKS_PER_BEAT
const BARS = [0, 4 * BEAT, 8 * BEAT, 12 * BEAT, 16 * BEAT]

const pass = (change: Partial<Pass> = {}): Pass => {
  const { fromTick = 0, toTick = 20 * BEAT, musicStart = 2, tempo = 60 } = change
  const beats = Array.from({ length: (toTick - fromTick) / BEAT + 1 }, (_, beat) => {
    const at = musicStart + (beat * 60) / tempo
    return { tick: fromTick + beat * BEAT, reached: at, at }
  })
  return {
    sounds: [],
    cues: [],
    counts: [],
    end: beats.at(-1)?.reached ?? musicStart,
    fromTick,
    toTick,
    musicStart,
    start: 100,
    tempo,
    beats,
    ...change,
  }
}

const beatsAt = (times: readonly number[]) =>
  times.map((at, beat) => ({ tick: beat * BEAT, reached: at, at }))

function startAndTempo(start: number, tempo: number, played: Pass): RecordingPlay {
  const rate = played.tempo / tempo
  const first = start + (played.fromTick * 60) / (tempo * TICKS_PER_BEAT)
  const lead = Math.min(played.musicStart, first / rate)
  return {
    legs: [{ at: played.start + played.musicStart - lead, offset: first - lead * rate, rate }],
    until: played.start + played.end,
    semitones: 0,
  }
}

const recording = (sync: Recording['sync']): Recording => ({ id: 'r1', src: 'a.m4a', sync })

function expectSamePlay(actual: RecordingPlay, expected: RecordingPlay) {
  expect(actual.legs).toHaveLength(expected.legs.length)
  actual.legs.forEach((leg, index) => {
    const want = expected.legs[index]
    expect(leg.at).toBeCloseTo(want?.at ?? NaN, 9)
    expect(leg.offset).toBeCloseTo(want?.offset ?? NaN, 9)
    expect(leg.rate).toBeCloseTo(want?.rate ?? NaN, 9)
  })
  expect(actual.until).toBe(expected.until)
  expect(actual.semitones).toBe(expected.semitones)
}

describe('the recording synced by bars', () => {
  it('maps beats to seconds between two points, before the first and after the last', () => {
    const marks = syncMarks(
      [
        { bar: 2, at: 10 },
        { bar: 3, at: 12 },
        { bar: 4, at: 16 },
      ],
      BARS,
    )
    const map = syncMap(marks, 120)
    expect(map.secondsAt(2 * BEAT)).toBeCloseTo(9)
    expect(map.secondsAt(4 * BEAT)).toBeCloseTo(10)
    expect(map.secondsAt(6 * BEAT)).toBeCloseTo(11)
    expect(map.secondsAt(10 * BEAT)).toBeCloseTo(14)
    expect(map.secondsAt(12 * BEAT)).toBeCloseTo(16)
    expect(map.secondsAt(14 * BEAT)).toBeCloseTo(18)
  })

  it('keeps the song’s tempo everywhere when there is one point', () => {
    const map = syncMap(syncMarks([{ bar: 1, at: 3 }], BARS), 60)
    expect(map.secondsAt(-BEAT)).toBeCloseTo(2)
    expect(map.secondsAt(5 * BEAT)).toBeCloseTo(8)
  })

  it('places a point on a beat inside its bar and drops points it cannot place', () => {
    expect(
      syncMarks(
        [
          { bar: 2, beat: 1.5, at: 7 },
          { bar: 9, at: 30 },
          { bar: 1, at: 1 },
          { bar: 3, at: 6 },
        ],
        BARS,
      ),
    ).toEqual([
      { tick: 0, at: 1 },
      { tick: 5.5 * BEAT, at: 7 },
    ])
  })

  it('plays as the start and tempo did when one point sits on the song’s tempo', () => {
    for (const played of [pass(), pass({ fromTick: 6 * BEAT, tempo: 45 })]) {
      expectSamePlay(
        recordingPlay(
          { recording: recording([{ bar: 1, at: 3.26 }]), semitones: 0, tempo: 73, bars: BARS },
          played,
        ),
        startAndTempo(3.26, 73, played),
      )
    }
  })

  it('plays as the start and tempo did when a second point carries a recording’s own tempo', () => {
    const sync = [
      { bar: 1, at: 3.26 },
      { bar: 1, beat: 1, at: 3.26 + 60 / 73 },
    ]
    for (const played of [pass(), pass({ fromTick: 6 * BEAT, tempo: 90 })]) {
      expectSamePlay(
        recordingPlay({ recording: recording(sync), semitones: 0, tempo: 72, bars: BARS }, played),
        startAndTempo(3.26, 73, played),
      )
    }
  })

  it('changes the rate at each point a rubato recording passes', () => {
    const sync = [
      { bar: 1, at: 1 },
      { bar: 2, at: 5 },
      { bar: 3, at: 7 },
    ]
    const play = recordingPlay(
      { recording: recording(sync), semitones: 2, tempo: 60, bars: BARS },
      pass({ musicStart: 0 }),
    )
    expect(play.legs).toEqual([
      { at: 100, offset: 1, rate: 1 },
      { at: 104, offset: 5, rate: 0.5 },
    ])
    expect(play.semitones).toBe(2)
  })

  it('follows the player’s tempo by its rate', () => {
    const play = recordingPlay(
      { recording: recording([{ bar: 1, at: 0 }]), semitones: 0, tempo: 60, bars: BARS },
      pass({ tempo: 90, musicStart: 0 }),
    )
    expect(play.legs[0]?.rate).toBeCloseTo(1.5)
  })

  it('slows with the score, so each beat of a ritardando still meets the recording', () => {
    const play = recordingPlay(
      { recording: recording([{ bar: 1, at: 0 }]), semitones: 0, tempo: 60, bars: BARS },
      pass({ musicStart: 0, toTick: 4 * BEAT, beats: beatsAt([0, 1, 2, 4, 8]) }),
    )
    expect(play.legs).toEqual([
      { at: 100, offset: 0, rate: 1 },
      { at: 102, offset: 2, rate: 0.5 },
      { at: 104, offset: 3, rate: 0.25 },
    ])
  })

  it('plays on through the pause after a final barline, then takes the next bar up in time', () => {
    const beats = [
      { tick: 0, reached: 0, at: 0 },
      { tick: 4 * BEAT, reached: 4, at: 7 },
      { tick: 8 * BEAT, reached: 11, at: 11 },
    ]
    const play = recordingPlay(
      { recording: recording([{ bar: 1, at: 0 }]), semitones: 0, tempo: 60, bars: BARS },
      pass({ musicStart: 0, toTick: 8 * BEAT, beats }),
    )
    expect(play.legs).toEqual([
      { at: 100, offset: 0, rate: 1 },
      { at: 107, offset: 4, rate: 1 },
    ])
  })

  it('meets a marker that falls between two beats', () => {
    const sync = [
      { bar: 1, at: 0 },
      { bar: 1, beat: 1.5, at: 3 },
    ]
    const play = recordingPlay(
      { recording: recording(sync), semitones: 0, tempo: 60, bars: BARS },
      pass({ musicStart: 0, toTick: 2 * BEAT, beats: beatsAt([0, 1, 3]) }),
    )
    expect(play.legs).toEqual([
      { at: 100, offset: 0, rate: 2 },
      { at: 101, offset: 2, rate: 1 },
    ])
  })

  it('moves every point by the listener’s nudge', () => {
    expect(recordingShifted(recording([{ bar: 1, at: 2 }]), 0.25).sync).toEqual([
      { bar: 1, at: 1.75 },
    ])
  })
})
