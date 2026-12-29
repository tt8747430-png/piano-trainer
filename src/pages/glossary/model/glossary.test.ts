import { describe, expect, it } from 'vitest'
import snapshot from '@/shared/api/content/snapshot.json'
import { glossaryLetters } from './glossary'

const PAGE = import.meta.glob<string>('/index.html', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const sections = [
  {
    id: 'tie',
    heading: { en: 'Tie', ru: 'Залигованные ноты' },
    text: { en: 'Hold for both.', ru: 'Держать обе.' },
  },
  { id: 'accent', heading: { en: 'Accent', ru: 'Акцент' }, text: { en: 'Louder.', ru: 'Громче.' } },
  { id: 'tempo', heading: { en: 'Tempo', ru: 'Темп' }, text: { en: 'How fast.', ru: 'Скорость.' } },
]

describe('glossaryLetters', () => {
  it('sorts the terms by the reader’s language and groups them by first letter', () => {
    expect(glossaryLetters(sections, 'en', '').map((each) => each.letter)).toEqual(['A', 'T'])
    expect(glossaryLetters(sections, 'ru', '').map((each) => each.letter)).toEqual(['А', 'З', 'Т'])
  })

  it('finds a term by its name in either language or by its meaning', () => {
    expect(glossaryLetters(sections, 'en', 'темп')[0]?.terms[0]?.id).toBe('tempo')
    expect(glossaryLetters(sections, 'en', 'louder')[0]?.terms[0]?.id).toBe('accent')
  })
})

it('shares no term’s address with an element of the app’s own page, so a link reaches the term', () => {
  const taken = [...(PAGE['/index.html'] ?? '').matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)
  const terms = JSON.stringify(snapshot)
  expect(taken.length).toBeGreaterThan(0)
  expect(taken.filter((id) => terms.includes(`"id":"${id}"`))).toEqual([])
})
