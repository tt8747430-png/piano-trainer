import { isRedirect } from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { createViewsStore, sameView, viewOf, type RememberedView } from '@/entities/views'
import { rememberView } from '@/features/preferences'
import { createMemoryStorage, OPEN_THIS_MUSIC, START_PLAYING } from '@/shared/lib'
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

const SONG = '/play/suite'
const LEFT = { ver: 'v1', version: 'easy', pattern: 'waltz', flow: 'f2', tempo: 80 }

function songOpened(
  url: Raw,
  state: { readonly thisMusic?: true } = {},
  left: RememberedView = LEFT,
) {
  const views = createViewsStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  views.setState({ views: { [SONG]: left } })
  try {
    restoreView(
      (raw: Raw) => raw,
      ['ver', 'version', 'harmony', 'pattern', 'flow', 'tempo'],
    )({
      cause: 'enter',
      location: { pathname: SONG, search: url, state },
      context: { views, openedPath: () => undefined },
      search: url,
    })
  } catch (thrown) {
    if (isRedirect(thrown)) return thrown.options.href
    throw thrown
  }
  return SONG
}

it.each([
  ['a bar of the first movement', { bar: 5 }, 'ver=v1&version=easy&pattern=waltz&tempo=80&bar=5'],
  ['a loop', { loop: '1-2' }, 'ver=v1&version=easy&pattern=waltz&tempo=80&loop=1-2'],
  ['another arrangement', { version: 'hard' }, 'pattern=waltz&flow=f2&tempo=80&version=hard'],
  ['another harmony', { harmony: 'jazz' }, 'pattern=waltz&flow=f2&tempo=80&harmony=jazz'],
  ['another saved version', { ver: 'v2' }, 'flow=f2&tempo=80&ver=v2'],
  ['the same saved version', { ver: 'v1' }, 'version=easy&pattern=waltz&flow=f2&tempo=80&ver=v1'],
])('opens %s, not the music left there', (_, url, search) => {
  expect(songOpened(url)).toBe(`${SONG}?${search}`)
})

it('practises the movement and version open in the editor', () => {
  expect(songOpened({}, OPEN_THIS_MUSIC)).toBe(`${SONG}?tempo=80`)
  expect(songOpened({ flow: 'f3', ver: 'v1' }, OPEN_THIS_MUSIC)).toBe(
    `${SONG}?version=easy&pattern=waltz&tempo=80&flow=f3&ver=v1`,
  )
  expect(songOpened({}, OPEN_THIS_MUSIC, { version: 'easy', pattern: 'waltz' })).toBe(
    `${SONG}?pattern=waltz`,
  )
})

it('opens a line of chords with its chords', () => {
  const chords = [
    { root: 'C', inversion: 0 },
    { root: 'F', inversion: 1 },
  ]
  const views = createViewsStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  rememberView(views, '/practice/chords', { chords, at: 1 })
  expect(views.getState().views['/practice/chords']).toEqual({ chords, at: 1 })
  expect(viewOf({ chords: [{ root: ['C'] }] })).toEqual({})
  expect(sameView({ chords }, { chords: chords.map((each) => ({ ...each })) })).toBe(true)
  expect(sameView({ chords }, { chords: chords.slice(1) })).toBe(false)
})
