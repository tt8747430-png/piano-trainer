import { expect, it } from 'vitest'
import { searchIndex } from './index-entries'
import { drillEntries, profileEntries } from './place-entries'

const said = (text: string) => ({ title: text, names: [text] })
const profile = (signedIn: boolean) =>
  profileEntries(signedIn, { profile: 'Profile', setting: said }).map(({ target }) =>
    target.opens === 'place' ? target.place.to : undefined,
  )

it('lists the pages of the profile', () => {
  expect(profile(true)).toEqual([
    '/profile',
    '/profile/streak',
    '/profile/history',
    '/profile/achievements',
    '/profile/notifications',
  ])
})

it('finds the achievements by the word badges', () => {
  const entries = profileEntries(true, { profile: 'Profile', setting: said })
  expect(
    searchIndex(entries, 'badges').flatMap(({ entries: found }) => found.map(({ id }) => id)),
  ).toEqual(['profile:/profile/achievements'])
})

it('offers a guest the way to sign in', () => {
  expect(profile(false)).toContain('/account/sign-in')
})

it('finds every drill done by ear as ear training', () => {
  const drills = drillEntries({
    drill: (id) => ({ title: id, names: [id], about: '' }),
    earTraining: ['Ear training'],
  })
  expect(
    searchIndex(drills, 'ear training').flatMap(({ entries }) => entries.map(({ title }) => title)),
  ).toEqual(
    expect.arrayContaining([
      'chords',
      'intervals',
      'scales-by-ear',
      'progressions-by-ear',
      'cadences',
      'chord-role',
    ]),
  )
  expect(searchIndex(drills, 'reading-notes')).toHaveLength(1)
})
