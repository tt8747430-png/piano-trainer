import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'
import { circleSearch } from './tool-search'

const searchOf = (address: string) => {
  const root = createRootRoute()
  const circle = createRoute({ getParentRoute: () => root, path: '/circle', ...circleSearch })
  const router = createRouter({
    routeTree: root.addChildren([circle]),
    history: createMemoryHistory({ initialEntries: [address] }),
  })
  return router.matchRoutes(router.latestLocation).at(-1)?.search
}

describe('what a page is given from its address', () => {
  it('is the key', () => {
    expect(searchOf('/circle?key=Ebm')).toEqual({ key: 'Ebm' })
  })

  it.each(['e-flat-minor', 'H', '3'])('is not %s, which is not a key', (key) => {
    expect(searchOf(`/circle?key=${key}`)).toEqual({})
  })
})
