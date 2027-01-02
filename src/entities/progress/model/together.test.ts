import { describe, expect, it } from 'vitest'
import { readProgress } from './store'
import { progressTogether } from './together'

const DAY = '2026-12-01'
const song = (times: number, seconds: number, played: number[], both: number, last: string) => ({
  songs: {
    'minuet-g': {
      played,
      at: 0,
      times,
      seconds,
      bars: 32,
      pickup: false,
      last: `${DAY}T${last}:00.000Z`,
      best: { both },
    },
  },
})
const trainer = (runs: number, best: number) => ({
  trainers: {
    'intervals:all': { runs, last: 50, best, bestStreak: 3, fastestClean: best },
  },
})

const base = { seconds: { [DAY]: 600 }, ...song(4, 600, [1], 70, '08:00'), ...trainer(5, 60) }
const mine = {
  seconds: { [DAY]: 900 },
  ...song(6, 900, [1, 2], 80, '10:00'),
  ...trainer(7, 90),
  bestTake: 70,
}
const theirs = {
  seconds: { [DAY]: 720 },
  ...song(5, 720, [1, 3], 75, '09:00'),
  ...trainer(6, 65),
  bestTake: 88,
}

describe('practice done on two devices between two syncs', () => {
  it('adds up the time and the runs, and keeps the best of both', () => {
    const together = readProgress(progressTogether({ merged: mine, mine, theirs, base }))
    expect(together.seconds[DAY]).toBe(1020)
    expect(together.songs['minuet-g']).toMatchObject({
      times: 7,
      seconds: 1020,
      played: [1, 2, 3],
      best: { both: 80 },
      last: `${DAY}T10:00:00.000Z`,
    })
    expect(together.trainers['intervals:all']).toMatchObject({
      runs: 8,
      best: 90,
      fastestClean: 90,
    })
    expect(together.bestTake).toBe(88)
  })

  it('adds up equal figures too, but not the same backup restored on both', () => {
    const equal = { ...base, seconds: { [DAY]: 660 }, ...trainer(6, 60) }
    const other = { ...equal, bestTake: 88 }
    const added = readProgress(
      progressTogether({ merged: equal, mine: equal, theirs: other, base }),
    )
    expect(added.seconds[DAY]).toBe(720)
    expect(added.trainers['intervals:all']?.runs).toBe(7)
    const same = readProgress(progressTogether({ merged: equal, mine: equal, theirs: equal, base }))
    expect(same.seconds[DAY]).toBe(660)
  })

  it('takes the larger figure when a device joins, for both may share a past', () => {
    const together = readProgress(progressTogether({ merged: mine, mine, theirs, base: {} }))
    expect(together.seconds[DAY]).toBe(900)
    expect(together.songs['minuet-g']?.times).toBe(6)
  })

  it('keeps a reset figure reset, unless the other device has since done better', () => {
    const before = { ...base, bestTake: 88 }
    const reset = { ...song(1, 60, [1], 40, '11:00'), ...trainer(1, 30), bestTake: 0 }
    const best = (there: number) => {
      const other = {
        ...song(5, 720, [1, 3], there, '09:00'),
        ...trainer(6, there),
        bestTake: there,
      }
      const start = { ...before, ...song(4, 600, [1], 88, '08:00'), ...trainer(5, 88) }
      const together = readProgress(
        progressTogether({ merged: reset, mine: reset, theirs: other, base: start }),
      )
      return [
        together.bestTake,
        together.songs['minuet-g']?.best.both,
        together.trainers['intervals:all']?.best,
      ]
    }
    expect(best(88)).toEqual([0, 40, 30])
    expect(best(95)).toEqual([95, 95, 95])
  })

  it('leaves out what was taken out on one of them', () => {
    const merged = { ...mine, trainers: {} }
    expect(progressTogether({ merged, mine: merged, theirs, base }).trainers).toEqual({})
  })
})
