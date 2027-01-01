import { isRedirect } from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { createViewsStore } from '@/entities/views'
import { createMemoryStorage, START_PLAYING } from '@/shared/lib'
import type { Raw } from './read-search'
import { restoreView } from './remember'

const RUN = '/play/exercise/hanon'

function opened(
  state: { readonly starts?: true },
  {
    cause = 'enter',
    from,
    search = { root: 'Eb' },
  }: { cause?: 'enter' | 'stay'; from?: string; search?: Raw } = {},
) {
  const views = createViewsStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  views.setState({ views: { [RUN]: { mode: 'wait', hands: 'lh', swing: 60 } } })
  try {
    restoreView(
      (raw: Raw) => raw,
      ['mode', 'hands', 'swing'],
    )({
      cause,
      location: { pathname: RUN, search, state },
      context: { views, openedPath: () => from },
      search,
    })
  } catch (thrown) {
    if (isRedirect(thrown)) return thrown.options
    throw thrown
  }
  return null
}

it('opens a page as it was left', () => {
  expect(opened({})).toMatchObject({ href: `${RUN}?mode=wait&hands=lh&swing=60&root=Eb` })
})

it('starts a run as its page set it up, not as the last run was left', () => {
  expect(opened(START_PLAYING)).toMatchObject({
    href: `${RUN}?swing=60&root=Eb`,
    state: START_PLAYING,
  })
})

it('opens the next song as it was left, and leaves a change on the same page alone', () => {
  expect(opened({}, { cause: 'stay', from: '/play/exercise/scale' })).toMatchObject({
    href: `${RUN}?mode=wait&hands=lh&swing=60&root=Eb`,
  })
  expect(opened({}, { cause: 'stay', from: RUN })).toBeNull()
})

it('goes on listening from song to song', () => {
  expect(opened({}, { search: { through: true } })).toMatchObject({
    href: `${RUN}?swing=60&through=true`,
  })
})
