import { describe, expect, it } from 'vitest'
import type { PerformanceNote } from '@piano/music/arrangement'
import {
  buildChord,
  CHORD_QUALITIES,
  chordInversions,
  handsReach,
  midi,
  note,
  noteParam,
  partsOfKind,
  placeChord,
  placedFingering,
  TWO_HANDS_FROM_TONES,
  voiceChord,
  voicingBar,
  VOICINGS,
} from '@piano/music'
import { choreograph, handPose, standsApart, standsOf } from './choreography'
import type { KeyMark } from '../piano-keyboard/key-look'
import { POSE_TABLE } from './pose-table'

const ROOTS = [
  note('C'),
  note('D', -1),
  note('D'),
  note('E', -1),
  note('E'),
  note('F'),
  note('F', 1),
  note('G'),
  note('A', -1),
  note('A'),
  note('B', -1),
  note('B'),
]
const LONG = 1_000_000
const REACHED = POSE_TABLE.from + POSE_TABLE.step * (POSE_TABLE.count - 1) + 1e-9

function* everyPlacedChord() {
  for (const quality of CHORD_QUALITIES)
    for (const root of ROOTS) {
      const { tones } = buildChord(root, partsOfKind(quality))
      for (const voicing of VOICINGS) {
        if (voicingBar(tones, voicing)) continue
        for (const inversion of chordInversions(tones))
          for (const bothHands of [false, true])
            yield {
              name: `${noteParam(root)}${quality} ${voicing} ${inversion} ${bothHands ? 'both' : 'one'}`,
              placed:
                voicing === 'close'
                  ? placeChord(tones, {
                      inversion,
                      bothHands: bothHands || tones.length >= TWO_HANDS_FROM_TONES,
                    })
                  : voiceChord(tones, voicing, inversion),
            }
      }
    }
}

describe('the hands at a held chord', () => {
  it('stand so that every finger reaches its key, for every chord a hand can hold', () => {
    const faults: string[] = []
    for (const { name, placed } of everyPlacedChord()) {
      const keys = { rh: placed.rh.map((key) => key.midi), lh: placed.lh.map((key) => key.midi) }
      if (!handsReach(keys).fits) continue
      const fingers = placedFingering(placed)
      const notes: PerformanceNote[] = (['lh', 'rh'] as const).flatMap((hand) =>
        placed[hand].map((key, at) => ({
          midi: key.midi,
          spelled: key.tone.note,
          hand,
          startTick: 0,
          durationTicks: LONG,
          velocity: 80,
          finger: fingers[hand][at] ?? 3,
        })),
      )
      const part = choreograph(notes)
      for (const hand of ['rh', 'lh'] as const) {
        const music = part[hand]
        if (!music) continue
        const pose = handPose(music, LONG / 2, 960)
        const held = new Set(placed[hand].map((key) => key.midi))
        for (const [i, finger] of pose.fingers.entries())
          if (finger.key !== null && held.has(finger.key) && Math.abs(finger.dx) > REACHED)
            faults.push(`${name} ${hand} finger ${i + 1}: ${(finger.dx * 1000).toFixed(0)} mm off`)
        const pressed = [...pose.keys.keys()].sort((a, b) => a - b)
        if (pressed.join() !== [...held].sort((a, b) => a - b).join())
          faults.push(`${name} ${hand}: presses ${pressed.join()} not ${[...held].join()}`)
      }
    }
    expect(faults.slice(0, 12)).toEqual([])
  }, 300_000)

  it('puts the left hand fifth finger on C and thumb on G in a C-G fifth', () => {
    const notes: PerformanceNote[] = [48, 55].map((key) => ({
      midi: midi(key),
      spelled: note(key === 48 ? 'C' : 'G'),
      hand: 'lh',
      startTick: 0,
      durationTicks: 480,
      velocity: 80,
    }))
    const part = choreograph(notes).lh
    const played = part?.fingers.flatMap(({ finger, notes }) =>
      notes.map((each) => ({ key: each.key, finger })),
    )
    expect(played).toHaveLength(2)
    expect(played).toContainEqual({ key: 55, finger: 1 })
    expect(played?.find((each) => each.key === 48)?.finger).toBeGreaterThan(2)
  })
})

describe('a hand that moves through a piece', () => {
  it('stands for the keys it still holds, and is free when the longest of them ends', () => {
    const line = (
      [
        [60, 0, 960],
        [64, 240, 240],
        [65, 480, 240],
        [72, 1200, 0],
        [72, 1440, 240],
      ] as const
    ).map(([key, startTick, durationTicks]): PerformanceNote => ({
      midi: midi(key),
      spelled: note('C'),
      hand: 'rh',
      startTick,
      durationTicks,
      velocity: 80,
      finger: key === 60 ? 1 : 3,
    }))
    const { rh, lh, apart } = choreograph(line)
    expect(lh).toBeNull()
    expect(apart).toBe(0)
    expect(rh?.places.map(({ tick, freeFrom }) => [tick, freeFrom])).toEqual([
      [0, 960],
      [240, 960],
      [480, 960],
      [1200, 1200],
      [1440, 1680],
    ])
  })
})

describe('hands that stand on marked keys', () => {
  const marked = (keys: readonly (readonly [number, KeyMark['finger'], KeyMark['state']?])[]) =>
    new Map(
      keys.map(([key, finger, state]): [ReturnType<typeof midi>, KeyMark] => [
        midi(key),
        { tone: 'scale', ...(finger ? { finger } : {}), ...(state ? { state } : {}) },
      ]),
    )
  const right = (number: 1 | 2 | 3) => ({ hand: 'rh', number }) as const

  it('move on where the thumb passes under, and leave keys not yet played', () => {
    const scale = marked([
      [60, right(1)],
      [62, right(2)],
      [64, right(3)],
      [65, right(1)],
      [67, right(2), 'missing'],
      [69, undefined],
    ])
    expect(standsOf(scale, 'rh').map((stand) => stand.map(({ key }) => key))).toEqual([
      [60, 62, 64],
      [65],
    ])
    expect(standsOf(scale, 'lh')).toEqual([])
  })

  it('count a melody on a staff of its own, over the hands', () => {
    const played = (
      key: number,
      hand: PerformanceNote['hand'],
      finger: 1 | 5,
    ): PerformanceNote => ({
      midi: midi(key),
      spelled: note('C'),
      hand,
      startTick: 0,
      durationTicks: 960,
      velocity: 80,
      finger,
    })
    const hands = [played(36, 'lh', 5), played(55, 'rh', 1)]
    const { apart } = choreograph(hands)
    expect(choreograph([...hands, played(79, 'staff', 1)]).apart).toBeGreaterThan(apart)
    expect(choreograph([...hands, { ...played(79, 'staff', 1), silent: true }]).apart).toBe(apart)
    expect(choreograph([...hands, played(50, 'staff', 1)]).apart).toBe(apart)
  })

  it('are as far apart as their keys, and not at all when only one stands', () => {
    const lh = [{ key: midi(36), finger: 5 }] as const
    const near = standsApart({ lh, rh: [{ key: midi(60), finger: 1 }] })
    expect(standsApart({ lh, rh: [{ key: midi(72), finger: 1 }] })).toBeGreaterThan(near)
    expect(standsApart({ lh })).toBe(0)
  })
})
