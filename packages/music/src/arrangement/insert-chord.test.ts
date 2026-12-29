import { expect, it } from 'vitest'
import { insertChord, sectionBars, sectionChords } from './chord-sheet'
import { sheetNamed } from './testing'

const only = (text: string) => {
  const section = sheetNamed(`C 4/4; verse: ${text}`).sections[0]
  if (!section) throw new Error(`no section: ${text}`)
  return section
}

const inserted = (text: string, at: number) => {
  const [added] = sectionChords(only('Dm'))
  if (!added) throw new Error('no chord')
  const section = insertChord(only(text), at, added.chord, '4/4')
  return sectionBars(section, '4/4').map(({ pieces }) => pieces.map(({ beats }) => beats))
}

it.each([
  ['before the first bar', 'C | Am | F', 0, [[4], [4], [4], [4]]],
  ['between two bars', 'C | Am | F', 1, [[4], [4], [4], [4]]],
  ['after the last bar', 'C | Am | F', 3, [[4], [4], [4], [4]]],
  ['inside a bar', 'C:2 Am:2 | F', 1, [[2, 1, 1], [4]]],
])('a chord put %s leaves every bar full', (_, text, at, bars) => {
  expect(inserted(text, at)).toEqual(bars)
})
