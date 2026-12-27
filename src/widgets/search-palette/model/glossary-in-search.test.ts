import { describe, expect, it } from 'vitest'
import type { DocumentSection } from '@/entities/document'
import { searchIndex, termEntries } from './index-entries'
import { paletteGroups } from './palette-groups'

const SECTIONS: readonly DocumentSection[] = [
  {
    id: 'legato',
    heading: { en: 'Legato', ru: 'Легато' },
    text: { en: 'Smoothly, each note joined to the next.', ru: 'Связно, без перерыва.' },
  },
  {
    id: 'staccato',
    heading: { en: 'Staccato', ru: 'Стаккато' },
    text: { en: 'Short, the opposite of legato.', ru: 'Отрывисто.' },
  },
]
const found = (query: string) =>
  paletteGroups(searchIndex(termEntries(SECTIONS, 'en'), query), query).map(({ id, entries }) => [
    id,
    ...entries.map(({ title }) => title),
  ])

describe('a glossary term looked for in Search', () => {
  it('is found by its name in either language, not by the words of other meanings', () => {
    expect(found('legato')).toEqual([['glossary', 'Legato']])
    expect(found('стаккато')).toEqual([['glossary', 'Staccato']])
  })

  it('opens the glossary at the term', () => {
    expect(termEntries(SECTIONS, 'en')[0]?.target).toEqual({ opens: 'term', term: 'legato' })
  })
})
