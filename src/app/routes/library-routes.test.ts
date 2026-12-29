import { describe, expect, it } from 'vitest'
import { practiceRoutes } from './practice-routes'
import { PRACTICE_LIBRARY_KEPT } from './practice-search'

const { exercisesRoute, progressionsRoute, accompanimentRoute } = practiceRoutes.shell

describe('the practice libraries', () => {
  it.each([
    ['Exercises', exercisesRoute.options.staticData],
    ['Progressions', progressionsRoute.options.staticData],
    ['Accompaniment', accompanimentRoute.options.staticData],
  ])('%s remembers its filters and waits as a library', (_, staticData) => {
    expect(staticData).toEqual({ pending: 'library', remembered: PRACTICE_LIBRARY_KEPT })
  })
})
