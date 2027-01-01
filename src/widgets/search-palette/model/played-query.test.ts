import { expect, it } from 'vitest'
import { withChord, withoutLast, type SearchQuery } from './played-query'

const typed = (text: string): SearchQuery => ({ text, played: false })
const played = (text: string): SearchQuery => ({ text, played: true })

it.each([
  ['the first chord', typed(''), 'G', 'G'],
  ['the next chord', played('G'), 'D', 'G D'],
  ['a chord after typed words', typed('bach'), 'C', 'C'],
  ['a chord after the line was taken back', played(''), 'C', 'C'],
])('writes %s', (_, query, symbol, text) => {
  expect(withChord(query, symbol)).toEqual(played(text))
})

it.each([
  ['the last chord played', played('G D'), played('G')],
  ['the only chord played', played('G'), played('')],
  ['nothing of what was typed', typed('bach prelude'), typed('bach prelude')],
])('takes back %s', (_, query, left) => {
  expect(withoutLast(query)).toEqual(left)
})
