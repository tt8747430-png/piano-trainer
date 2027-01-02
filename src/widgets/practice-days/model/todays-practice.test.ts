import { localDay } from '@/shared/lib'
import { expect, it } from 'vitest'

import { keyParam } from '@piano/music'
import { scaleExercised } from '@/entities/progress'
import { scaleKindOf, scaleOfDay, todaysPractice } from './todays-practice'

const at = (day: number, hour = 12) => new Date(2027, 0, day, hour).toISOString()
const answers = (...correct: boolean[]) => correct.map((right) => ({ correct: right, at: at(19) }))
const TODAY = localDay(new Date(2027, 0, 20))
const NOTHING = { answers: {}, history: [], exercised: {} }

it('goes round the circle, each major key before its relative minor', () => {
  const days = [1, 2, 3, 4].map((day) => keyParam(scaleOfDay(localDay(new Date(1970, 0, day)))))
  expect(days).toEqual(['C', 'Am', 'G', 'Em'])
  expect(
    new Set(
      Array.from({ length: 24 }, (_, i) =>
        keyParam(scaleOfDay(localDay(new Date(2027, 2, 20 + i)))),
      ),
    ).size,
  ).toBe(24)
})

it('offers no drill before something has been missed', () => {
  expect(todaysPractice(NOTHING, TODAY)).toMatchObject({
    weak: undefined,
    scale: { done: false },
    reading: { done: false },
  })
})

it('offers what is missed most, until it goes right', () => {
  const weakOn = (...correct: boolean[]) =>
    todaysPractice(
      {
        ...NOTHING,
        answers: {
          'chord:maj7': answers(...correct),
          'chord:dim': answers(true, false, true, true),
        },
      },
      TODAY,
    ).weak
  expect(weakOn(false, false, true)).toBe('chord:maj7')
  expect(weakOn(true, true, true, true, true)).toBe('chord:dim')
})

it('ticks the scale and the sight-reading played today, not yesterday', () => {
  const read = (day: number) => ({
    kind: 'played' as const,
    id: `read@${day}`,
    key: 'play:practice-sight-reading:0' as const,
    title: '',
    href: '/practice/sight-reading?piece=4',
    tempo: 60,
    steps: [],
    chords: [],
    accuracy: 80,
    at: at(day),
  })
  const scale = scaleOfDay(TODAY)
  const done = (day: number) => {
    const today = todaysPractice(
      {
        answers: {},
        history: [read(day)],
        exercised: {
          [scaleExercised(scale.tonic, scaleKindOf(scale))]: localDay(new Date(2027, 0, day)),
        },
      },
      TODAY,
    )
    return [today.scale.done, today.reading.done]
  }
  expect(done(20)).toEqual([true, true])
  expect(done(19)).toEqual([false, false])
})

it('leaves the scale of the day open when another scale was played', () => {
  const { tonic } = scaleOfDay(TODAY)
  const exercised = { scale: TODAY, [scaleExercised(tonic, 'harmonic')]: TODAY }
  expect(todaysPractice({ ...NOTHING, exercised }, TODAY).scale.done).toBe(false)
})
