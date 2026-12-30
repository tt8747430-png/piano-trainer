import { describe, expect, it } from 'vitest'
import {
  CHORD_QUALITIES,
  midi,
  note,
  noteParam,
  handsReach,
  VOICINGS,
  type Finger,
  type Hand,
  type Midi,
} from '@piano/music'
import { qualityParams } from '@/shared/lib'
import { changedView, viewChord, type ChordView } from './chord-view'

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

function* everyChord(): Generator<ChordView> {
  for (const quality of CHORD_QUALITIES)
    for (const root of ROOTS)
      for (const voicing of VOICINGS)
        for (const inversion of [0, 1, 2, 3])
          for (const hands of ['rh', 'lh', 'both'] as const)
            yield changedView(
              {
                root: noteParam(root),
                ...qualityParams(quality),
                voicing,
                inversion,
                hands,
              },
              {},
            )
}

const said = (view: ChordView) =>
  `${view.root} ${view.triad}/${view.size}/${view.seventh}/${view.colour} ${view.voicing} inversion ${view.inversion} ${view.hands}`

function fingeringFault(keys: readonly Midi[], fingers: readonly Finger[], hand: Hand) {
  if (fingers.length !== keys.length) return 'a finger for each note'
  if (new Set(fingers).size !== fingers.length) return 'each finger once'
  for (let i = 1; i < keys.length; i += 1) {
    const higher = (fingers[i] ?? 0) > (fingers[i - 1] ?? 0)
    if (hand === 'rh' ? !higher : higher)
      return hand === 'rh' ? 'thumb lowest in the right hand' : 'thumb highest in the left hand'
  }
  return null
}

const WIDEST_SPAN = 15

describe('the symbol over the staff', () => {
  const symbol = (change: Partial<ChordView>) =>
    viewChord(
      changedView(
        {
          root: noteParam(note('C')),
          ...qualityParams('maj7'),
          voicing: 'close',
          inversion: 0,
          hands: 'rh',
        },
        change,
      ),
    ).symbol

  it.each<[string, Partial<ChordView>, string]>([
    ['root position', {}, 'Cmaj7'],
    ['an inversion', { inversion: 1 }, 'Cmaj7/E'],
    ['an inversion of drop 2', { inversion: 2, voicing: 'drop2' }, 'Cmaj7/G'],
    ['an inversion over the root in the left hand', { inversion: 1, hands: 'both' }, 'Cmaj7'],
    ['a rootless voicing', { inversion: 1, voicing: 'rootlessA' }, 'Cmaj7'],
  ])('names the bass of %s', (_, change, written) => {
    expect(symbol(change)).toBe(written)
  })
})

describe('every chord the chord explorer shows', () => {
  it('numbers the fingers from the thumb outward in each hand, each finger once', () => {
    const faults: string[] = []
    for (const view of everyChord()) {
      const { placed, fingers } = viewChord(view)
      for (const hand of ['rh', 'lh'] as const) {
        const fault = fingeringFault(
          placed[hand].map((key) => key.midi),
          fingers[hand],
          hand,
        )
        if (fault) faults.push(`${said(view)}, ${hand}: ${fault}`)
      }
    }
    expect(faults.slice(0, 10)).toEqual([])
  }, 120_000)

  it('says when a hand cannot reach its notes, and only then', () => {
    const faults: string[] = []
    for (const view of everyChord()) {
      const { placed } = viewChord(view)
      const keys = {
        rh: placed.rh.map((key) => key.midi),
        lh: placed.lh.map((key) => key.midi),
      }
      const reachable = (['rh', 'lh'] as const).every((hand) => {
        const own = keys[hand]
        return (
          own.length <= 5 &&
          (own.length === 0 || Math.max(...own) - Math.min(...own) <= WIDEST_SPAN)
        )
      })
      const reach = handsReach(keys)
      if (reach.fits !== reachable)
        faults.push(`${said(view)}: ${reach.fits ? 'fits' : 'does not fit'}`)
      if (!reach.fits && reach.move.length > 0) {
        const moved = new Set<Midi>(reach.move)
        const kept = keys[reach.hand].filter((key) => !moved.has(key))
        const other = [...keys[reach.hand === 'rh' ? 'lh' : 'rh'], ...reach.move]
        for (const part of [kept, other])
          if (Math.max(...part) - Math.min(...part) > WIDEST_SPAN || part.length > 5)
            faults.push(`${said(view)}: the split still does not fit`)
      }
    }
    expect(faults.slice(0, 10)).toEqual([])
  }, 120_000)
})

describe('handsReach', () => {
  it('fits a C major triad in one hand', () => {
    expect(handsReach({ rh: [60, 64, 67].map(midi), lh: [] })).toEqual({ fits: true })
  })

  it('moves the lowest note of a right hand spanning a 10th and a half to the left hand', () => {
    expect(handsReach({ rh: [60, 64, 67, 77].map(midi), lh: [] })).toEqual({
      fits: false,
      hand: 'rh',
      why: 'wide',
      move: [60],
    })
  })

  it('moves the highest note of a stretched left hand to the right hand', () => {
    expect(handsReach({ rh: [], lh: [48, 52, 55, 65].map(midi) })).toEqual({
      fits: false,
      hand: 'lh',
      why: 'wide',
      move: [65],
    })
  })

  it('counts six notes as more than fingers', () => {
    const reach = handsReach({ rh: [60, 62, 64, 65, 67, 69].map(midi), lh: [] })
    expect(reach).toMatchObject({ fits: false, why: 'many' })
  })
})
