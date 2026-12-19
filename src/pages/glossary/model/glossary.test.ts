import { describe, expect, it } from 'vitest'
import { glossaryLetters } from './glossary'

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
