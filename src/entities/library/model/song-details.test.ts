import { expect, it } from 'vitest'
import { isEmptyDetails, NO_DETAILS, sanitiseSongDetails, tagSuggestions } from './song-details'

it('keeps a song marked as instrumental apart from one whose language is not set', () => {
  const instrumental = sanitiseSongDetails({ language: 'instrumental' })
  expect(instrumental.language).toBe('instrumental')
  expect(isEmptyDetails(instrumental)).toBe(false)
  expect(sanitiseSongDetails({ language: 'klingon' })).toEqual(NO_DETAILS)
})

it('offers a tag used on other songs once, however it is written', () => {
  const details = {
    a: { ...NO_DETAILS, tags: ['jazz', 'Left hand'] },
    b: { ...NO_DETAILS, tags: ['Jazz', 'Choir'] },
  }
  expect(tagSuggestions(details, ['choir'], '')).toEqual(['jazz', 'Left hand'])
  expect(tagSuggestions(details, [], 'LEFT')).toEqual(['Left hand'])
})
