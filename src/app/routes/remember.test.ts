import { isRedirect } from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { createViewsStore } from '@/entities/views'
import { createMemoryStorage, START_PLAYING } from '@/shared/lib'
import type { Raw } from './read-search'
import { restoreView } from './remember'

const RUN = '/play/exercise/hanon'

function opened(state: { readonly starts?: true }) {
  const views = createViewsStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  views.setState({ views: { [RUN]: { mode: 'wait', hands: 'lh', swing: 60 } } })
  const search = { root: 'Eb' }
  try {
    restoreView(
      (raw: Raw) => raw,
      ['mode', 'hands', 'swing'],
    )({
      cause: 'enter',
      location: { pathname: RUN, search, state },
      context: { views },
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
