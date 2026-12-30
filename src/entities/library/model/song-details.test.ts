import { expect, it } from 'vitest'
import { isEmptyDetails, NO_DETAILS, sanitiseSongDetails } from './song-details'

it('keeps a song marked as instrumental apart from one whose language is not set', () => {
  const instrumental = sanitiseSongDetails({ language: 'instrumental' })
  expect(instrumental.language).toBe('instrumental')
  expect(isEmptyDetails(instrumental)).toBe(false)
  expect(sanitiseSongDetails({ language: 'klingon' })).toEqual(NO_DETAILS)
})
