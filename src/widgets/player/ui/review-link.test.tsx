import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi, note } from '@piano/music'
import type { Question } from '@/features/trainer'
import { ReviewLink } from './ReviewLink'

const C_MAJOR = { tonic: note('C'), minor: false }
const I = { numeral: 'I', root: note('C'), inversion: 0, keys: [] }
const IV = { numeral: 'IV', root: note('F'), inversion: 2, keys: [] }

async function linkOf(question: Question) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <ReviewLink question={question}>Review</ReviewLink>,
    }),
    history: createMemoryHistory(),
  })
  await render(<RouterProvider router={router} />)
  const link = page.getByRole('link', { name: 'Review' })
  await expect.element(link).toBeVisible()
  const href = new URL(link.element().getAttribute('href') ?? '', 'http://app')
  return { path: href.pathname, search: Object.fromEntries(href.searchParams) }
}

it('opens the interval that was missed, not only its starting note', async () => {
  const link = await linkOf({
    mode: 'build-interval',
    interval: 'm2',
    low: midi(65),
    high: midi(66),
    lowNote: note('F'),
    highNote: note('G', -1),
    way: 'up',
  })
  expect(link).toEqual({ path: '/practice/intervals', search: { root: 'F', iv: 'm2', way: 'up' } })
})

it('opens the cadence that was missed, after its tonic', async () => {
  const link = await linkOf({
    mode: 'name-cadence',
    heard: true,
    options: ['plagal', 'half'],
    cadence: 'plagal',
    key: C_MAJOR,
    voicing: { tonic: I, chords: [IV, I] },
  })
  expect(link.search).toMatchObject({ p: 'I IV/5 I' })
})

it('opens an inverted chord of the cadence over its own bass', async () => {
  const V = { numeral: 'V', root: note('G'), inversion: 1, keys: [] }
  const link = await linkOf({
    mode: 'name-cadence',
    heard: true,
    options: ['perfect', 'imperfect'],
    cadence: 'imperfect',
    key: C_MAJOR,
    voicing: { tonic: I, chords: [V, I] },
  })
  expect(link.search).toMatchObject({ p: 'I V/3 I' })
})

it('opens the chord whose place in the key was missed, after its tonic', async () => {
  const link = await linkOf({
    mode: 'chord-role',
    key: C_MAJOR,
    numeral: 'vi',
    tonicKeys: [midi(60)],
    chordKeys: [midi(69)],
    options: ['vi', 'V'],
  })
  expect(link.search).toMatchObject({ p: 'I vi' })
})
